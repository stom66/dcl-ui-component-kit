import { Color4 } from '@dcl/sdk/math'
import ReactEcs, { PositionUnit, UiEntity } from '@dcl/sdk/react-ecs'

import { getTheme } from '../../styles'
import { resolveAspectDimensions } from '../../utils/aspect'
import { darken } from '../../utils/colors'
import { scaleUiTextFontSize } from '../../utils/typography'
import { getTooltipTriggerProps } from '../tooltips/tooltip.registry'

import { mergeTransformShorthands, type UiTransformShorthandProps } from './transformShorthands'


type UiEntityBackground = Parameters<typeof UiEntity>[0]['uiBackground']
type UiEntityTransform  = Parameters<typeof UiEntity>[0]['uiTransform']
type UiEntityProps      = Parameters<typeof UiEntity>[0]

export type UiComponentKitProps = UiTransformShorthandProps & {
	/** Fill shorthand → `uiBackground.color`. */
	backgroundColor?: Color4
	borderColor    ?: Color4
	borderRadius   ?: number
	borderWidth    ?: number
	/**
	 * Width ÷ height. When set, the missing axis is derived from the other
	 * (via `resolveAspectDimensions`). Ignored when both axes are set.
	 */
	aspectRatio    ?: number
	width          ?: PositionUnit | 'auto'
	height         ?: PositionUnit | 'auto'
	/** Id of a `<Tooltip>` placed inside this element. Adds the hover handlers. */
	tooltip        ?: string
}

/**
 * Props accepted by kit components: native `UiEntity` props plus the kit
 * shorthands. Resolve to native props with `resolveKitEntityProps`.
 */
export type KitEntityProps = UiEntityProps & UiComponentKitProps & {
	children?: ReactEcs.JSX.Element | ReactEcs.JSX.Element[]
}

/** Native props produced by `resolveKitEntityProps` — the only keys that reach `UiEntity`. */
export type ResolvedKitEntityProps = Pick<
	UiEntityProps,
	'uiTransform' | 'uiBackground' | 'uiText' | 'onMouseDown' | 'onMouseUp' | 'onMouseEnter' | 'onMouseLeave'
>


// MARK: resolveFillColor
/** Fill used for border derivation: shorthand, native background color, then theme body. */
function resolveFillColor(
	backgroundColor: Color4 | undefined,
	uiBackground   : UiEntityBackground | undefined
): Color4 {
	return backgroundColor ?? uiBackground?.color ?? getTheme().colors.body
}


// MARK: mergeUiBackground
/**
 * Merges two `uiBackground` objects. Nested `texture` and `avatarTexture` are
 * deep-merged so callers can override `filterMode` / `wrapMode` / `src` without
 * replacing the whole texture object (shallow `{ ...base, ...override }` would
 * drop sibling texture fields).
 */
export function mergeUiBackground(
	base    : UiEntityBackground | undefined,
	override: UiEntityBackground | undefined,
): UiEntityBackground | undefined {
	if (base === undefined)     return override
	if (override === undefined) return base

	const merged: NonNullable<UiEntityBackground> = {
		...base,
		...override,
	}

	const textureSrc = override.texture?.src ?? base.texture?.src
	if (textureSrc !== undefined) {
		merged.texture = {
			...(base.texture     ?? {}),
			...(override.texture ?? {}),
			src: textureSrc,
		}
	}

	const avatarUserId = override.avatarTexture?.userId ?? base.avatarTexture?.userId
	if (avatarUserId !== undefined) {
		merged.avatarTexture = {
			...(base.avatarTexture     ?? {}),
			...(override.avatarTexture ?? {}),
			userId: avatarUserId,
		}
	}

	return merged
}


// MARK: resolveUiBackground
/**
 * Applies UI Component Kit background shortcuts on top of native Decentraland UI background props.
 * No default fill — only applies when `backgroundColor` is set.
 * Copies the color so theme tokens are never shared by reference with ECS components.
 * Texture / avatarTexture fields deep-merge via `mergeUiBackground`.
 */
export function resolveUiBackground(
	uiBackground   : UiEntityBackground | undefined,
	backgroundColor: Color4 | undefined
): UiEntityBackground | undefined {
	if (backgroundColor === undefined) return uiBackground

	return mergeUiBackground(uiBackground, {
		color: Color4.create(
			backgroundColor.r,
			backgroundColor.g,
			backgroundColor.b,
			backgroundColor.a
		),
	})
}


// MARK: resolveUiTransform
/**
 * Applies UI Component Kit transform shortcuts on top of native Decentraland UI transform props.
 * No default padding or border — use `Background` for panel chrome.
 *
 * `backgroundColor` is NOT written onto the transform. It is only read to derive
 * `borderColor` via `darken(fill, 0.2)` when a border is present and no explicit
 * border color was provided.
 */
export function resolveUiTransform(
	uiTransform    : UiEntityTransform | undefined,
	backgroundColor: Color4 | undefined,
	borderColor    : Color4 | undefined,
	borderRadius   : number | undefined,
	borderWidth    : number | undefined,
	uiBackground   : UiEntityBackground | undefined = undefined
): UiEntityTransform | undefined {
	const resolvedBorderWidth = borderWidth ?? uiTransform?.borderWidth
	const wantsBorderColor    = borderColor !== undefined
		|| uiTransform?.borderColor !== undefined
		|| resolvedBorderWidth !== undefined

	const resolvedBorderColor = wantsBorderColor
		? borderColor
			?? uiTransform?.borderColor
			?? darken(resolveFillColor(backgroundColor, uiBackground), 0.2)
		: undefined

	return {
		...uiTransform,
		...(resolvedBorderColor !== undefined ? { borderColor: resolvedBorderColor } : {}),
		...(borderRadius !== undefined ? { borderRadius } : {}),
		...(borderWidth !== undefined ? { borderWidth } : {}),
	}
}


// MARK: resolveBoxSize
/** Merges width/height shorthands with uiTransform and optional aspect-ratio derivation. */
function resolveBoxSize(
	width       : PositionUnit | 'auto' | undefined,
	height      : PositionUnit | 'auto' | undefined,
	aspectRatio : number | undefined,
	uiTransform : UiEntityTransform | undefined,
): { width?: PositionUnit | 'auto'; height?: PositionUnit | 'auto' } {
	const inputWidth  = width  ?? uiTransform?.width  as PositionUnit | 'auto' | undefined
	const inputHeight = height ?? uiTransform?.height as PositionUnit | 'auto' | undefined

	if (aspectRatio === undefined) {
		return { width: inputWidth, height: inputHeight }
	}

	return resolveAspectDimensions({
		width      : inputWidth,
		height     : inputHeight,
		aspectRatio: aspectRatio,
	})
}


// MARK: resolveKitEntityProps
/**
 * Resolves kit shorthands into native `UiEntity` props. Spread the result onto
 * a `UiEntity` and render `children` yourself:
 *
 * ```tsx
 * <UiEntity {...resolveKitEntityProps({ ...props, uiTransform: { ...defaults, ...uiTransform } })}>
 * 	{children}
 * </UiEntity>
 * ```
 *
 * Only known `UiEntity` props are returned. Shorthands like `value` / `cols`
 * must never reach the entity — DCL treats every top-level key as an ECS
 * component name. `children` and `key` are not returned.
 *
 * - Layout shorthands (`padding`, `alignItems`, `flexWrap`, …) merge over `uiTransform`; shorthands win.
 * - `backgroundColor` → `uiBackground.color`.
 * - `borderColor` falls back to `darken(fill, 0.2)` when a border width is set without a color.
 * - `aspectRatio` with a single axis (`width` / `height` or via `uiTransform`)
 *   derives the other axis in virtual pixels (`vw`/`vh` are converted).
 * - Numeric `uiText.fontSize` is theme-base px and is scaled via `scaleThemeFontSize`
 *   (prefer `theme.typography.size.*`). Viewport strings (`'2vw'`) pass through.
 */
export function resolveKitEntityProps({
	aspectRatio,
	backgroundColor,
	borderColor,
	borderRadius,
	borderWidth,
	height,
	onMouseDown,
	onMouseEnter,
	onMouseLeave,
	onMouseUp,
	uiBackground,
	uiText,
	uiTransform,
	tooltip,
	width,
	// transform shorthands (lifted from uiTransform)
	display,
	flex,
	justifyContent,
	positionType,
	alignItems,
	alignSelf,
	alignContent,
	position,
	padding,
	margin,
	minWidth,
	maxWidth,
	minHeight,
	maxHeight,
	flexWrap,
	flexBasis,
	flexGrow,
	flexShrink,
	overflow,
	pointerFilter,
	opacity,
	zIndex,
}: KitEntityProps): ResolvedKitEntityProps {
	const fill = backgroundColor
	const size = resolveBoxSize(width, height, aspectRatio, uiTransform)
	const tooltipHandlers = getTooltipTriggerProps(tooltip)
	const mergedTransform = mergeTransformShorthands(
		undefined,
		uiTransform,
		{
			display,
			flex,
			justifyContent,
			positionType,
			alignItems,
			alignSelf,
			alignContent,
			position,
			padding,
			margin,
			minWidth,
			maxWidth,
			minHeight,
			maxHeight,
			flexWrap,
			flexBasis,
			flexGrow,
			flexShrink,
			overflow,
			pointerFilter,
			opacity,
			zIndex,
		},
	)

	return {
		uiTransform: resolveUiTransform(
			{
				...mergedTransform,
				...(size.width  !== undefined ? { width : size.width  } : {}),
				...(size.height !== undefined ? { height: size.height } : {}),
			},
			fill,
			borderColor,
			borderRadius,
			borderWidth,
			uiBackground
		),
		uiBackground: resolveUiBackground(uiBackground, fill),
		uiText      : scaleUiTextFontSize(uiText),
		onMouseDown,
		onMouseUp,
		onMouseEnter: onMouseEnter || tooltipHandlers.onMouseEnter
			? () => {
				onMouseEnter?.()
				tooltipHandlers.onMouseEnter?.()
			}
			: undefined,
		onMouseLeave: onMouseLeave || tooltipHandlers.onMouseLeave
			? () => {
				onMouseLeave?.()
				tooltipHandlers.onMouseLeave?.()
			}
			: undefined,
	}
}
