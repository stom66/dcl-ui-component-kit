import { engine, PrimaryPointerInfo } from '@dcl/sdk/ecs'
import type ReactEcs from '@dcl/sdk/react-ecs'


/**
 * Where a tooltip appears relative to its trigger.
 * - `above` / `below` / `left` / `right` — anchored to the trigger's edge
 * - `cursor` — centred above the cursor; dismissed as soon as the cursor moves
 */
export type TooltipPosition = 'above' | 'below' | 'left' | 'right' | 'cursor'

/** Default hover delay in ms — the cursor must sit still this long before a tooltip shows. */
export const TOOLTIP_DEFAULT_DELAY = 800

/** Cursor travel (screen px) that counts as "moving". Absorbs sub-pixel jitter. */
const MOVE_THRESHOLD = 3


/** Per-tooltip settings, registered by `<Tooltip>` every render. */
export type TooltipConfig = {
	position: TooltipPosition
	/** Hover delay in ms. */
	delay   : number
	text?   : string
	content?: () => ReactEcs.JSX.Element
	/** Fixed bubble width (px). Omit for a single-line, content-sized bubble. */
	width?  : number
}

type Point = { x: number, y: number }


// MARK: state
// One hover state for the whole scene: only one element can be under the cursor.
const configs = new Map<string, TooltipConfig>()

let hoveredId : string | null = null
let visibleId : string | null = null
let stillMs                   = 0
let lastCursor: Point | null  = null
let shownAt   : Point | null  = null


// MARK: readCursor
function readCursor(): Point | null {
	const coords = PrimaryPointerInfo.getOrNull(engine.RootEntity)?.screenCoordinates
	if (!coords) return null
	return { x: coords.x, y: coords.y }
}


// MARK: distance
function distance(a: Point, b: Point): number {
	return Math.hypot(a.x - b.x, a.y - b.y)
}


// MARK: registerTooltipConfig
/** Called by `<Tooltip>` on render so the hover system knows the delay / position. */
export function registerTooltipConfig(id: string, config: TooltipConfig) {
	configs.set(id, config)
}


// MARK: getTooltipConfig
export function getTooltipConfig(id: string): TooltipConfig | undefined {
	return configs.get(id)
}


// MARK: tooltipEnter
/** Pointer entered the trigger for tooltip `id`. Starts a fresh still-timer. */
export function tooltipEnter(id: string) {
	hoveredId  = id
	visibleId  = null
	stillMs    = 0
	lastCursor = readCursor()
	shownAt    = null
}


// MARK: tooltipLeave
/** Pointer left the trigger for tooltip `id`. Hides it. */
export function tooltipLeave(id: string) {
	if (hoveredId !== id) return
	hoveredId = null
	visibleId = null
	stillMs   = 0
	shownAt   = null
}


// MARK: hideTooltip
/** Hides whichever tooltip is showing (e.g. when the trigger is clicked or its panel closes). */
export function hideTooltip() {
	visibleId = null
	stillMs   = 0
	shownAt   = null
}


// MARK: isTooltipVisible
export function isTooltipVisible(id: string): boolean {
	return visibleId === id
}


// MARK: getVisibleTooltip
/** The tooltip currently on screen, its config and the cursor point it was shown at. */
export function getVisibleTooltip(): { id: string, config: TooltipConfig, cursor: Point | null } | null {
	if (!visibleId) return null
	const config = configs.get(visibleId)
	if (!config) return null
	return { id: visibleId, config, cursor: shownAt }
}


// MARK: getTooltipTriggerProps
/**
 * Hover handlers for a trigger element. Kit components do this for you via the
 * `tooltip="<id>"` prop; spread it onto a raw SDK `UiEntity` yourself:
 *
 * ```tsx
 * <UiEntity uiTransform={{ … }} {...getTooltipTriggerProps('tip_gem')}>
 * 	<Tooltip id="tip_gem" text="A shiny gem" position="above" />
 * </UiEntity>
 * ```
 */
export function getTooltipTriggerProps(id: string | undefined): {
	onMouseEnter?: () => void
	onMouseLeave?: () => void
} {
	if (!id) return {}
	return {
		onMouseEnter: () => tooltipEnter(id),
		onMouseLeave: () => tooltipLeave(id),
	}
}


// MARK: sys_tooltipHover
/**
 * The ONE hover timer for every tooltip in the scene. It only ever tracks the
 * single element under the cursor, so do not add a system per tooltip.
 *
 * - The timer counts only while the cursor is still. Any movement past
 *   `MOVE_THRESHOLD` resets it, so sweeping the mouse across a trigger never
 *   pops a tooltip early.
 * - Anchored tooltips (`above` / `below` / `left` / `right`) stay up until the
 *   pointer leaves the trigger.
 * - `cursor` tooltips hide as soon as the cursor moves, then re-arm: stop again
 *   for `delay` ms and the tooltip reappears at the new spot.
 * - No cursor (mobile) → positions are unavailable, so the timer just counts
 *   from enter.
 */
function sys_tooltipHover(dt: number) {
	if (!hoveredId) return

	const config   = configs.get(hoveredId)
	const delay    = config?.delay ?? TOOLTIP_DEFAULT_DELAY
	const position = config?.position ?? 'cursor'
	const cursor   = readCursor()
	const moved    = !!(cursor && lastCursor && distance(cursor, lastCursor) > MOVE_THRESHOLD)
	if (cursor && (moved || !lastCursor)) lastCursor = cursor

	if (visibleId) {
		if (position === 'cursor' && cursor && shownAt && distance(cursor, shownAt) > MOVE_THRESHOLD) {
			visibleId = null
			stillMs   = 0
			shownAt   = null
		}
		return
	}

	if (moved) {
		stillMs = 0
		return
	}

	stillMs += dt * 1000
	if (stillMs >= delay) {
		visibleId = hoveredId
		shownAt   = cursor
	}
}

engine.addSystem(sys_tooltipHover, 100e3 + 257)
