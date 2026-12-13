import { Color4 } from '@dcl/sdk/math'
import ReactEcs, { UiEntity } from '@dcl/sdk/react-ecs'

import { getTheme } from '../../styles'
import { getColSelfTransform, type ColSpanInput } from '../../utils'
import { alpha } from '../../utils/colors'
import { scaleThemeFontSize } from '../../utils/typography'
import { FontAwesome } from '../icons'
import { Text } from '../text'


export type StepperStep = string | {
	label        : string
	description? : string
}

export type StepperOrientation = 'vertical' | 'horizontal'

export type StepperProps = {
	key?            : string
	steps           : StepperStep[]
	/** How many steps are done (from the start). The next one is the current step. */
	completed       : number
	/**
	 * `'vertical'` (default): circles down the left, labels beside them.
	 * `'horizontal'`: circles across the top, labels centred underneath.
	 */
	orientation?    : StepperOrientation
	/** Circle diameter (px). Defaults to 36. */
	size?           : number
	/** Connector thickness (px). Defaults to 4. */
	lineWidth?      : number
	/** Done circles, lines and labels. Defaults to `theme.colors.success`. */
	completeColor?  : Color4
	/** Ring around the current step. Defaults to `theme.colors.primary`. */
	activeColor?    : Color4
	/** Pending circles and lines. Defaults to `theme.colors.secondary`. */
	pendingColor?   : Color4
	/** Show this Font Awesome icon in done circles instead of the number (e.g. `'check'`). */
	completedIcon?  : string
	/**
	 * Vertical: gap between steps (px), defaults to 14.
	 * Horizontal: gap between the circle row and the labels (px), defaults to 8.
	 */
	spacing?        : number
	cols?           : ColSpanInput
}

type StepColors = {
	done    : Color4
	active  : Color4
	pending : Color4
}

type StepCircleProps = {
	key?           : string
	index          : number
	isDone         : boolean
	isCurrent      : boolean
	size           : number
	colors         : StepColors
	completedIcon? : string
}


// MARK: StepCircle
/** One numbered (or ticked) step circle. Shared by both orientations. */
function StepCircle({
	key,
	index,
	isDone,
	isCurrent,
	size,
	colors,
	completedIcon,
}: StepCircleProps) {
	const theme    = getTheme()
	const showIcon = isDone && completedIcon !== undefined

	return (
		<UiEntity
			key         = {key}
			uiTransform = {{
				width         : size,
				height        : size,
				flexShrink    : 0,
				alignItems    : 'center',
				justifyContent: 'center',
				borderRadius  : size / 2,
				borderWidth   : isCurrent ? 3 : 0,
				borderColor   : colors.active,
			}}
			uiBackground = {{ color: isDone ? colors.done : isCurrent ? alpha(colors.active, 0.25) : colors.pending }}
			// Number drawn on the circle itself so it centres on the circle's own box.
			uiText       = {showIcon ? undefined : {
				value    : String(index + 1),
				color    : theme.colors.light,
				fontSize : scaleThemeFontSize(theme.typography.size.default),
				font     : theme.typography.family.default,
				textAlign: 'middle-center',
				textWrap : 'nowrap',
			}}
		>
			{showIcon
				? <FontAwesome icon={completedIcon} fontSize={size * 0.45} fontColor={theme.colors.light} />
				: null}
		</UiEntity>
	)
}


// MARK: normalizeStep
/** Expands the string shorthand into `{ label }`. */
function normalizeStep(raw: StepperStep): { label: string, description?: string } {
	return typeof raw === 'string' ? { label: raw } : raw
}


// MARK: Stepper
/**
 * Stepper / objective list: numbered circles joined by a line, with a label
 * (and optional description) for each step. Steps before `completed` are
 * drawn in `completeColor`, the current step gets a ring, the rest are plain.
 * Set `orientation="horizontal"` for a progress-style row (checkout, tutorial).
 */
export function Stepper({
	key,
	steps,
	completed,
	orientation   = 'vertical',
	size          = 36,
	lineWidth     = 4,
	completeColor,
	activeColor,
	pendingColor,
	completedIcon,
	spacing,
	cols,
}: StepperProps) {
	const theme  = getTheme()
	const colors : StepColors = {
		done    : completeColor ?? theme.colors.success,
		active  : activeColor ?? theme.colors.primary,
		pending : pendingColor ?? theme.colors.secondary,
	}
	const col    = getColSelfTransform(cols, undefined, undefined, 'none')

	if (orientation === 'horizontal') {
		return renderHorizontal(key, steps, completed, size, lineWidth, colors, completedIcon, spacing ?? 8, col)
	}

	const gap = spacing ?? 14

	return (
		<UiEntity key={key} uiTransform={{ flexDirection: 'column', width: '100%', flexShrink: 0, ...(col ?? {}) }}>
			{steps.map((raw, i) => {
				const step      = normalizeStep(raw)
				const isDone    = i < completed
				const isCurrent = i === completed
				const isLast    = i === steps.length - 1

				return (
					<UiEntity
						key         = {`step_${i}`}
						uiTransform = {{ flexDirection: 'row', width: '100%', alignItems: 'stretch', flexShrink: 0 }}
					>
						<UiEntity
							key         = "rail"
							uiTransform = {{ width: size, flexDirection: 'column', alignItems: 'center', flexShrink: 0, margin: { right: 14 } }}
						>
							<StepCircle key="circle" index={i} isDone={isDone} isCurrent={isCurrent} size={size} colors={colors} completedIcon={completedIcon} />
							{isLast
								? null
								: (
									<UiEntity
										key          = "line"
										uiTransform  = {{ width: lineWidth, flexGrow: 1, minHeight: gap + 8 }}
										uiBackground = {{ color: i < completed ? colors.done : colors.pending }}
									/>
								)}
						</UiEntity>
						<UiEntity
							key         = "text"
							uiTransform = {{ flexDirection: 'column', flexGrow: 1, flexShrink: 1, alignItems: 'flex-start', padding: { bottom: isLast ? 0 : gap }, minHeight: size }}
						>
							<Text
								key       = "label"
								value     = {step.label}
								fontColor = {isDone ? colors.done : theme.colors.light}
								fontSize  = {theme.typography.size.default}
								minHeight = {size}
								textAlign = "middle-left"
							/>
							{step.description
								? (
									<Text
										key       = "description"
										value     = {step.description}
										fontColor = {alpha(theme.colors.light, isDone ? 0.5 : 0.7)}
										fontSize  = {theme.typography.size.small}
										textAlign = "top-left"
									/>
								)
								: null}
						</UiEntity>
					</UiEntity>
				)
			})}
		</UiEntity>
	)
}


// MARK: renderHorizontal
/**
 * Horizontal layout: every step is an equal-width column. Its top row is
 * `[half line][circle][half line]`, so neighbouring half lines meet to form
 * one connector; the outer halves of the first and last steps are hidden.
 */
function renderHorizontal(
	key           : string | undefined,
	steps         : StepperStep[],
	completed     : number,
	size          : number,
	lineWidth     : number,
	colors        : StepColors,
	completedIcon : string | undefined,
	gap           : number,
	col           : ReturnType<typeof getColSelfTransform>,
) {
	const theme = getTheme()

	return (
		<UiEntity key={key} uiTransform={{ flexDirection: 'row', width: '100%', alignItems: 'flex-start', flexShrink: 0, ...(col ?? {}) }}>
			{steps.map((raw, i) => {
				const step      = normalizeStep(raw)
				const isDone    = i < completed
				const isCurrent = i === completed
				const isFirst   = i === 0
				const isLast    = i === steps.length - 1
				// Connector into this step is done once the previous step is done.
				const inColor   = isFirst ? Color4.Clear() : (i - 1 < completed ? colors.done : colors.pending)
				const outColor  = isLast ? Color4.Clear() : (i < completed ? colors.done : colors.pending)

				return (
					<UiEntity
						key         = {`step_${i}`}
						uiTransform = {{ flexDirection: 'column', flexGrow: 1, flexBasis: 0, width: 0, alignItems: 'center', flexShrink: 1 }}
					>
						<UiEntity
							key         = "rail"
							uiTransform = {{ width: '100%', height: size, flexDirection: 'row', alignItems: 'center', flexShrink: 0 }}
						>
							<UiEntity key="line_in"  uiTransform={{ height: lineWidth, flexGrow: 1 }} uiBackground={{ color: inColor }} />
							<StepCircle key="circle" index={i} isDone={isDone} isCurrent={isCurrent} size={size} colors={colors} completedIcon={completedIcon} />
							<UiEntity key="line_out" uiTransform={{ height: lineWidth, flexGrow: 1 }} uiBackground={{ color: outColor }} />
						</UiEntity>
						<Text
							key       = "label"
							value     = {step.label}
							fontColor = {isDone ? colors.done : theme.colors.light}
							fontSize  = {theme.typography.size.default}
							textAlign = "top-center"
							margin    = {{ top: gap }}
							padding   = {{ right: 4, left: 4 }}
						/>
						{step.description
							? (
								<Text
									key       = "description"
									value     = {step.description}
									fontColor = {alpha(theme.colors.light, isDone ? 0.5 : 0.7)}
									fontSize  = {theme.typography.size.small}
									textAlign = "top-center"
									padding   = {{ right: 4, left: 4 }}
								/>
							)
							: null}
					</UiEntity>
				)
			})}
		</UiEntity>
	)
}
