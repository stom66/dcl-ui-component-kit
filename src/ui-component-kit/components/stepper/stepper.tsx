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

export type StepperProps = {
	key?            : string
	steps           : StepperStep[]
	/** How many steps are done (from the top). The next one is the current step. */
	completed       : number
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
	/** Vertical gap between steps (px). Defaults to 14. */
	spacing?        : number
	cols?           : ColSpanInput
}


// MARK: Stepper
/**
 * Vertical stepper / objective list: numbered circles joined by a line, a
 * label (and optional description) beside each. Steps before `completed` are
 * drawn in `completeColor`, the current step gets a ring, the rest are plain.
 */
export function Stepper({
	key,
	steps,
	completed,
	size          = 36,
	lineWidth     = 4,
	completeColor,
	activeColor,
	pendingColor,
	completedIcon,
	spacing       = 14,
	cols,
}: StepperProps) {
	const theme   = getTheme()
	const done    = completeColor ?? theme.colors.success
	const active  = activeColor ?? theme.colors.primary
	const pending = pendingColor ?? theme.colors.secondary
	const col     = getColSelfTransform(cols, undefined, undefined, 'none')

	return (
		<UiEntity key={key} uiTransform={{ flexDirection: 'column', width: '100%', flexShrink: 0, ...(col ?? {}) }}>
			{steps.map((raw, i) => {
				const step      = typeof raw === 'string' ? { label: raw } : raw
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
							<UiEntity
								key         = "circle"
								uiTransform = {{
									width         : size,
									height        : size,
									flexShrink    : 0,
									alignItems    : 'center',
									justifyContent: 'center',
									borderRadius  : size / 2,
									borderWidth   : isCurrent ? 3 : 0,
									borderColor   : active,
								}}
								uiBackground = {{ color: isDone ? done : isCurrent ? alpha(active, 0.25) : pending }}
								// Number drawn on the circle itself so it centres on the circle's own box.
								uiText       = {isDone && completedIcon ? undefined : {
									value    : String(i + 1),
									color    : theme.colors.light,
									fontSize : scaleThemeFontSize(theme.typography.size.default),
									font     : theme.typography.family.default,
									textAlign: 'middle-center',
									textWrap : 'nowrap',
								}}
							>
								{isDone && completedIcon
									? <FontAwesome icon={completedIcon} fontSize={size * 0.45} fontColor={theme.colors.light} />
									: null}
							</UiEntity>
							{isLast
								? null
								: (
									<UiEntity
										key          = "line"
										uiTransform  = {{ width: lineWidth, flexGrow: 1, minHeight: spacing + 8 }}
										uiBackground = {{ color: i < completed ? done : pending }}
									/>
								)}
						</UiEntity>
						<UiEntity
							key         = "text"
							uiTransform = {{ flexDirection: 'column', flexGrow: 1, flexShrink: 1, alignItems: 'flex-start', padding: { bottom: isLast ? 0 : spacing }, minHeight: size }}
						>
							<Text
								key       = "label"
								value     = {step.label}
								fontColor = {isDone ? done : theme.colors.light}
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
