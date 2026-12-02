import { engine } from '@dcl/sdk/ecs'
import { Color4 } from '@dcl/sdk/math'
import { isMobile } from '@dcl/sdk/platform'
import ReactEcs, { type PositionUnit, UiEntity, type UiTransformProps } from '@dcl/sdk/react-ecs'

import { getTheme } from '../../styles'
import { alpha } from '../../utils/colors'
import { easingFunctions, type EasingFn } from '../../utils/tweens'
import { FontAwesome } from '../icons'


type CarouselState = {
	/** Logical index (unbounded when looping — wrap with `count`). */
	target    : number
	/** Animated position in slides. */
	offset    : number
	from      : number
	elapsed   : number
	duration  : number
	animating : boolean
	count     : number
	loop      : boolean
	autoPlay  : number
	autoTimer : number
	easing    : EasingFn
	onChange? : (index: number) => void
}

const carousels  = new Map<string, CarouselState>()
const hoverState = new Map<string, boolean>()


// MARK: wrapIndex
function wrapIndex(i: number, n: number): number {
	if (n <= 0) return 0
	return ((i % n) + n) % n
}


// MARK: getState
function getState(id: string): CarouselState {
	let state = carousels.get(id)
	if (!state) {
		state = {
			target   : 0,
			offset   : 0,
			from     : 0,
			elapsed  : 0,
			duration : 0.4,
			animating: false,
			count    : 0,
			loop     : true,
			autoPlay : 0,
			autoTimer: 0,
			easing   : easingFunctions.easeOutCubic,
		}
		carousels.set(id, state)
	}
	return state
}


// MARK: goTo
function goTo(id: string, target: number, animate: boolean) {
	const state = getState(id)
	const next  = state.loop ? target : Math.max(0, Math.min(state.count - 1, target))
	if (next === state.target && (state.animating || state.offset === next)) return

	const changed = wrapIndex(next, state.count) !== wrapIndex(state.target, state.count)
	state.target    = next
	state.autoTimer = 0
	if (animate && state.duration > 0) {
		state.from      = state.offset
		state.elapsed   = 0
		state.animating = true
	} else {
		state.offset    = next
		state.animating = false
	}
	if (changed) state.onChange?.(wrapIndex(next, state.count))
}


// MARK: carouselNext
/** Advances carousel `id` one slide (wraps when `loop`). */
export function carouselNext(id: string) {
	goTo(id, getState(id).target + 1, true)
}


// MARK: carouselPrev
/** Steps carousel `id` back one slide (wraps when `loop`). */
export function carouselPrev(id: string) {
	goTo(id, getState(id).target - 1, true)
}


// MARK: setCarouselIndex
/** Jumps carousel `id` to slide `index` (0-based). Takes the short way round when looping. */
export function setCarouselIndex(id: string, index: number, animate: boolean = true) {
	const state = getState(id)
	if (!state.loop || state.count <= 0) {
		goTo(id, index, animate)
		return
	}
	const current = wrapIndex(state.target, state.count)
	let delta     = wrapIndex(index, state.count) - current
	if (delta >  state.count / 2) delta -= state.count
	if (delta < -state.count / 2) delta += state.count
	goTo(id, state.target + delta, animate)
}


// MARK: getCarouselIndex
/** Current slide of carousel `id` (0-based), or 0 if it has not rendered yet. */
export function getCarouselIndex(id: string): number {
	const state = carousels.get(id)
	return state ? wrapIndex(state.target, state.count) : 0
}


// MARK: sys_carousels
/** One system animates and auto-plays every carousel. */
function sys_carousels(dt: number) {
	for (const [id, state] of carousels) {
		if (state.animating) {
			state.elapsed += dt
			const t = Math.min(state.elapsed / state.duration, 1)
			state.offset = state.from + (state.target - state.from) * state.easing(t)
			if (t >= 1) {
				state.offset    = state.target
				state.animating = false
			}
			continue
		}

		if (state.autoPlay > 0 && state.count > 1) {
			state.autoTimer += dt
			if (state.autoTimer >= state.autoPlay) {
				if (!state.loop && state.target >= state.count - 1) goTo(id, 0, true)
				else goTo(id, state.target + 1, true)
			}
		}
	}
}

engine.addSystem(sys_carousels)


export type CarouselProps = {
	key?             : string
	/** Unique carousel id — drives `carouselNext(id)` / `carouselPrev(id)` / `setCarouselIndex(id, i)`. */
	id               : string
	width            : PositionUnit
	height           : PositionUnit
	/** One child per slide. Each fills the carousel box; nest any layout inside. */
	children?        : ReactEcs.JSX.Element | ReactEcs.JSX.Element[]
	/** Wrap from last to first (and back). Defaults to true. */
	loop?            : boolean
	/** Mirror the slide direction: "next" enters from the left instead of the right. */
	reverse?         : boolean
	/** Hover zones over the left / right quarter with chevrons. Defaults to false. */
	showControls?    : boolean
	/** Dot indicators along the bottom. Defaults to false. */
	showIndicators?  : boolean
	/** Seconds per slide; `0` / omitted = no auto-play. */
	autoPlay?        : number
	/** Slide transition in seconds. Defaults to 0.4. */
	transitionTime?  : number
	easing?          : EasingFn
	backgroundColor? : Color4
	borderRadius?    : number
	uiTransform?     : UiTransformProps
	/** Fires with the new 0-based index whenever the slide changes. */
	onChange?        : (index: number) => void
}


// MARK: ControlZone
function ControlZone({ id, side, reverse }: { key?: string, id: string, side: 'prev' | 'next', reverse: boolean }) {
	const theme   = getTheme()
	const hoverId = `${id}_${side}`
	const hovered = hoverState.get(hoverId) === true
	const onLeft  = side === 'prev' ? !reverse : reverse
	const action  = () => (side === 'prev' ? carouselPrev(id) : carouselNext(id))

	return (
		<UiEntity
			key         = {hoverId}
			uiTransform = {{
				positionType  : 'absolute',
				position      : onLeft ? { top: 0, left: 0 } : { top: 0, right: 0 },
				width         : '25%',
				height        : '100%',
				alignItems    : 'center',
				justifyContent: 'center',
				pointerFilter : 'block',
				zIndex        : 10,
			}}
			uiBackground = {{ color: hovered ? alpha(theme.colors.dark, 0.2) : Color4.create(0, 0, 0, 0) }}
			onMouseEnter = {() => hoverState.set(hoverId, true)}
			onMouseLeave = {() => hoverState.set(hoverId, false)}
			onMouseDown  = {() => { if (isMobile()) action() }}
			onMouseUp    = {() => { if (!isMobile()) action() }}
		>
			<FontAwesome
				icon      = {onLeft ? 'chevron-left' : 'chevron-right'}
				fontSize  = {hovered ? 48 : 32}
				fontColor = {alpha(theme.colors.light, hovered ? 1 : 0.7)}
			/>
		</UiEntity>
	)
}


// MARK: Carousel
/**
 * Horizontally sliding carousel. Every child is one slide, sized to the
 * carousel box; the root clips (`overflow: hidden`) and each slide's `left`
 * is animated, so slides glide in and out.
 *
 * Drive it from anywhere with `carouselNext(id)` / `carouselPrev(id)` /
 * `setCarouselIndex(id, i)` — e.g. your own buttons beside it (a fighter-game
 * character select) — or turn on `showControls` / `showIndicators`.
 *
 * Off-screen slides stay mounted with `display: 'none'`.
 */
export function Carousel({
	key,
	id,
	width,
	height,
	children,
	loop           = true,
	reverse        = false,
	showControls   = false,
	showIndicators = false,
	autoPlay       = 0,
	transitionTime = 0.4,
	easing,
	backgroundColor,
	borderRadius,
	uiTransform,
	onChange,
}: CarouselProps) {
	const theme  = getTheme()
	const slides = children === undefined ? [] : Array.isArray(children) ? children : [children]
	const n      = slides.length
	const state  = getState(id)

	state.count    = n
	state.loop     = loop
	state.autoPlay = autoPlay
	state.duration = transitionTime
	state.onChange = onChange
	if (easing) state.easing = easing

	const current = wrapIndex(state.target, n)
	const dir     = reverse ? -1 : 1

	return (
		<UiEntity
			key         = {key ?? `carousel_${id}`}
			uiTransform = {{
				width,
				height,
				flexShrink  : 0,
				overflow    : 'hidden',
				borderRadius: borderRadius ?? theme.border.radiusDefault,
				...uiTransform,
			}}
			uiBackground = {backgroundColor ? { color: backgroundColor } : undefined}
		>
			{slides.map((slide, i) => {
				let d = i - state.offset
				if (loop && n > 1) d = wrapIndex(d + n / 2, n) - n / 2
				const shown = Math.abs(d) < 1

				return (
					<UiEntity
						key         = {`${id}_slide_${i}`}
						uiTransform = {{
							positionType: 'absolute',
							position    : { top: 0, left: `${d * dir * 100}%` },
							width       : '100%',
							height      : '100%',
							display     : shown ? 'flex' : 'none',
						}}
					>
						{slide}
					</UiEntity>
				)
			})}
			{showControls && (loop || current > 0)     ? <ControlZone key="prev" id={id} side="prev" reverse={reverse} /> : null}
			{showControls && (loop || current < n - 1) ? <ControlZone key="next" id={id} side="next" reverse={reverse} /> : null}
			{showIndicators
				? (
					<UiEntity
						key         = "indicators"
						uiTransform = {{
							positionType  : 'absolute',
							position      : { bottom: 10, left: 0 },
							width         : '100%',
							height        : 14,
							flexDirection : 'row',
							justifyContent: 'center',
							alignItems    : 'center',
							pointerFilter : 'none',
							zIndex        : 11,
						}}
					>
						{slides.map((_, i) => (
							<UiEntity
								key          = {`${id}_dot_${i}`}
								uiTransform  = {{ width: i === current ? 22 : 10, height: 10, borderRadius: 5, margin: { right: 4, left: 4 }, flexShrink: 0, pointerFilter: 'block' }}
								uiBackground = {{ color: i === current ? theme.colors.primary : alpha(theme.colors.light, 0.55) }}
								onMouseDown  = {() => { if (isMobile()) setCarouselIndex(id, i) }}
								onMouseUp    = {() => { if (!isMobile()) setCarouselIndex(id, i) }}
							/>
						))}
					</UiEntity>
				)
				: null}
		</UiEntity>
	)
}
