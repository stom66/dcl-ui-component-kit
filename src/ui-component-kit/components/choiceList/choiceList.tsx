import { Color4 } from '@dcl/sdk/math'
import { isMobile } from '@dcl/sdk/platform'
import ReactEcs, { UiEntity } from '@dcl/sdk/react-ecs'

import { getTheme } from '../../styles'
import { getColSelfTransform, type ColSpanInput } from '../../utils'
import { alpha } from '../../utils/colors'
import { Text } from '../text'


/** Marker before each option. */
export type ChoiceListPrefix = 'letters' | 'numbers' | 'none'

export type ChoiceListProps = {
	key?          : string
	/** Unique among choice lists on screen (hover state is keyed by it). */
	id            : string
	options       : string[]
	/** Defaults to `'letters'` (A, B, C …). */
	prefix?       : ChoiceListPrefix
	/** Hover / selected highlight. Defaults to `theme.colors.primary`. */
	highlightColor?: Color4
	/** Marks an option as chosen (e.g. after picking, before the dialogue moves on). */
	selectedIndex?: number
	/** Row height (px). Defaults to 48. */
	rowHeight?    : number
	cols?         : ColSpanInput
	onSelect      : (index: number, option: string) => void
}

const hoverState = new Map<string, boolean>()


// MARK: prefixFor
function prefixFor(kind: ChoiceListPrefix, i: number): string {
	if (kind === 'numbers') return String(i + 1)
	if (kind === 'letters') return String.fromCharCode(65 + (i % 26))
	return ''
}


// MARK: ChoiceList
/**
 * Stacked answer rows for dialogue choices / quizzes. Each row highlights on
 * hover and fires `onSelect(index, option)` (mouse-down on mobile, mouse-up on
 * desktop, like kit buttons). Prefixes A / B / C or 1 / 2 / 3 make options easy
 * to refer to.
 */
export function ChoiceList({
	key,
	id,
	options,
	prefix        = 'letters',
	highlightColor,
	selectedIndex,
	rowHeight     = 48,
	cols,
	onSelect,
}: ChoiceListProps) {
	const theme = getTheme()
	const hl    = highlightColor ?? theme.colors.primary
	const col   = getColSelfTransform(cols, undefined, undefined, 'none')

	return (
		<UiEntity key={key ?? `choices_${id}`} uiTransform={{ flexDirection: 'column', width: '100%', flexShrink: 0, ...(col ?? {}) }}>
			{options.map((option, i) => {
				const hoverId  = `${id}_${i}`
				const hovered  = hoverState.get(hoverId) === true
				const selected = selectedIndex === i
				const lit      = hovered || selected
				const pick     = () => onSelect(i, option)
				const marker   = prefixFor(prefix, i)

				return (
					<UiEntity
						key         = {hoverId}
						uiTransform = {{
							width        : '100%',
							height       : rowHeight,
							flexShrink   : 0,
							flexDirection: 'row',
							alignItems   : 'center',
							padding      : { right: 12, left: 8 },
							margin       : { bottom: i === options.length - 1 ? 0 : 6 },
							borderRadius : theme.border.radiusSmall,
							borderWidth  : 2,
							borderColor  : lit ? hl : alpha(theme.colors.light, 0.12),
							pointerFilter: 'block',
						}}
						uiBackground = {{ color: lit ? alpha(hl, 0.3) : alpha(theme.colors.dark, 0.5) }}
						onMouseEnter = {() => hoverState.set(hoverId, true)}
						onMouseLeave = {() => hoverState.set(hoverId, false)}
						onMouseDown  = {() => { if (isMobile()) pick() }}
						onMouseUp    = {() => { if (!isMobile()) pick() }}
					>
						{marker
							? (
								<UiEntity
									key          = "marker"
									uiTransform  = {{ width: rowHeight - 16, height: rowHeight - 16, flexShrink: 0, alignItems: 'center', justifyContent: 'center', margin: { right: 12 }, borderRadius: theme.border.radiusSmall - 2, pointerFilter: 'none' }}
									uiBackground = {{ color: lit ? hl : theme.colors.secondary }}
								>
									<Text value={marker} fontColor={theme.colors.light} width="auto" alignSelf="center" textAlign="middle-center" textWrap="nowrap" pointerFilter="none" />
								</UiEntity>
							)
							: null}
						<Text
							key           = "label"
							value         = {option}
							fontColor     = {theme.colors.light}
							flexGrow      = {1}
							flexShrink    = {1}
							alignSelf     = "center"
							textAlign     = "middle-left"
							pointerFilter = "none"
						/>
					</UiEntity>
				)
			})}
		</UiEntity>
	)
}
