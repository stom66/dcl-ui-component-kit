import { Color4 } from '@dcl/sdk/math'
import ReactEcs, { UiEntity, type UiTransformProps } from '@dcl/sdk/react-ecs'

import { getTheme } from '../../styles'
import { alpha } from '../../utils/colors'
import { Text } from '../text'
import { isTooltipVisible, registerTooltipConfig, TOOLTIP_DEFAULT_DELAY, type TooltipConfig, type TooltipPosition } from './tooltip.registry'


export type TooltipProps = {
	/** Unique tooltip id. The trigger points at it with `tooltip="<id>"` (kit) or `getTooltipTriggerProps('<id>')` (raw `UiEntity`). */
	id              : string
	/** Plain text body. */
	text?           : string
	/** Custom body — wins over `text`. Rendered inside the bubble. */
	content?        : () => ReactEcs.JSX.Element
	/** Defaults to `'cursor'`. */
	position?       : TooltipPosition
	/** Hover delay in ms (cursor must be still). Defaults to 800. */
	delay?          : number
	/** Fixed bubble width (px) — text wraps. Omit for a single-line bubble. */
	width?          : number
	/** Gap between trigger edge and bubble (px). Defaults to 6. */
	gap?            : number
	backgroundColor?: Color4
	fontColor?      : Color4
	/** Theme-base px. Defaults to `theme.typography.size.small`. */
	fontSize?       : number
}


// MARK: TooltipBubble
/** The rounded bubble itself. Shared by in-place tooltips and the cursor host. */
export function TooltipBubble({
	config,
	backgroundColor,
	fontColor,
	fontSize,
}: {
	config          : TooltipConfig
	backgroundColor?: Color4
	fontColor?      : Color4
	fontSize?       : number
}) {
	const theme = getTheme()

	return (
		<UiEntity
			uiTransform={{
				width        : config.width ?? 'auto',
				height       : 'auto',
				flexShrink   : 0,
				flexDirection: 'column',
				alignItems   : 'flex-start',
				padding      : { top: 6, right: 10, bottom: 6, left: 10 },
				borderRadius : theme.border.radiusSmall,
				borderWidth  : 1,
				borderColor  : alpha(theme.colors.light, 0.15),
				pointerFilter: 'none',
			}}
			uiBackground={{ color: backgroundColor ?? alpha(theme.colors.dark, 0.95) }}
		>
			{config.content
				? config.content()
				: (
					<Text
						value         = {config.text ?? ''}
						fontSize      = {fontSize ?? theme.typography.size.small}
						fontColor     = {fontColor ?? theme.colors.light}
						textAlign     = "middle-left"
						textWrap      = {config.width !== undefined ? 'wrap' : 'nowrap'}
						width         = {config.width !== undefined ? '100%' : 'auto'}
						pointerFilter = "none"
					/>
				)}
		</UiEntity>
	)
}


/** Width of the invisible above / below anchor box (virtual px) — the widest a bubble can be. */
const ANCHOR_SPAN = 800


// MARK: anchorTransform
/**
 * Absolute box hugging one edge of the trigger. The bubble is centred inside it
 * and may overflow it symmetrically, so no measuring is needed.
 */
function anchorTransform(position: Exclude<TooltipPosition, 'cursor'>, gap: number, visible: boolean): UiTransformProps {
	const base: UiTransformProps = {
		positionType : 'absolute',
		display      : visible ? 'flex' : 'none',
		pointerFilter: 'none',
		zIndex       : 1000,
		alignItems   : 'center',
	}

	switch (position) {
		// A wide box centred on the trigger (left 50% − half its width). Sized to the
		// trigger instead, Yoga squeezes the bubble to the trigger width and the text overflows.
		case 'above': return { ...base, position: { bottom: '100%', left: '50%' }, width: ANCHOR_SPAN, margin: { left: -ANCHOR_SPAN / 2 }, height: 'auto', flexDirection: 'column', justifyContent: 'flex-end', padding: { bottom: gap } }
		case 'below': return { ...base, position: { top: '100%', left: '50%' }, width: ANCHOR_SPAN, margin: { left: -ANCHOR_SPAN / 2 }, height: 'auto', flexDirection: 'column', justifyContent: 'flex-start', padding: { top: gap } }
		case 'left' : return { ...base, position: { top: 0, right: '100%' }, width: 'auto', height: '100%', flexDirection: 'row', justifyContent: 'flex-end', padding: { right: gap } }
		case 'right': return { ...base, position: { top: 0, left: '100%' }, width: 'auto', height: '100%', flexDirection: 'row', justifyContent: 'flex-start', padding: { left: gap } }
	}
}


// MARK: Tooltip
/**
 * Hover tooltip. Place it **inside** the element that triggers it, and point
 * that element at it:
 *
 * ```tsx
 * <ButtonText id="btn_save" textLabel="Save" tooltip="tip_save">
 * 	<Tooltip id="tip_save" text="Save your progress" position="above" />
 * </ButtonText>
 * ```
 *
 * The child renders the bubble; the trigger supplies hover (react-ecs has no
 * event bubbling, so a child cannot see its parent's hover). Timing is handled
 * by one shared system — see `tooltip.registry.ts`.
 *
 * `above` / `below` / `left` / `right` render in place, absolutely positioned
 * outside the trigger (no layout shift). Like any UI element, the bubble draws
 * over content earlier in the tree and under content later in it — see the
 * docs. Never lift the trigger with a changing `zIndex`: the Unity explorer
 * re-sorts siblings by `zIndex`, which moves the trigger in the layout, out from
 * under the cursor (the tooltip then flickers). `cursor` tooltips render in the
 * shared `tooltipHostLayer`, so they always sit on top.
 */
export function Tooltip({
	id,
	text,
	content,
	position = 'cursor',
	delay    = TOOLTIP_DEFAULT_DELAY,
	width,
	gap      = 6,
	backgroundColor,
	fontColor,
	fontSize,
}: TooltipProps) {
	const config: TooltipConfig = { position, delay, text, content, width }
	registerTooltipConfig(id, config)

	if (position === 'cursor') return null

	// Stays mounted (display: none) — tearing UiEntity trees down lets ReactEcs
	// recycle them into other layers.
	const visible = isTooltipVisible(id)

	return (
		<UiEntity key={`tooltip_${id}`} uiTransform={anchorTransform(position, gap, visible)}>
			<TooltipBubble config={config} backgroundColor={backgroundColor} fontColor={fontColor} fontSize={fontSize} />
		</UiEntity>
	)
}
