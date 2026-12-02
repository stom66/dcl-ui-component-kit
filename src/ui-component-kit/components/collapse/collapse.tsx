import { Color4 } from '@dcl/sdk/math'
import { isMobile } from '@dcl/sdk/platform'
import ReactEcs, { UiEntity } from '@dcl/sdk/react-ecs'

import { getTheme } from '../../styles'
import { getColSelfTransform, type ColSpanInput } from '../../utils'
import { alpha, lighten } from '../../utils/colors'
import { FontAwesome } from '../icons'
import { Text } from '../text'


const openState  = new Map<string, boolean>()
const groupOf    = new Map<string, string>()
const hoverState = new Map<string, boolean>()


// MARK: isCollapseOpen
export function isCollapseOpen(id: string): boolean {
	return openState.get(id) === true
}


// MARK: setCollapseOpen
/** Opens / closes collapse `id`. Opening one in a `group` closes the others in it. */
export function setCollapseOpen(id: string, open: boolean) {
	if (open) {
		const group = groupOf.get(id)
		if (group) {
			for (const [other, otherGroup] of groupOf) {
				if (other !== id && otherGroup === group) openState.set(other, false)
			}
		}
	}
	openState.set(id, open)
}


// MARK: toggleCollapse
export function toggleCollapse(id: string) {
	setCollapseOpen(id, !isCollapseOpen(id))
}


/** Which corners of the item are rounded — accordions round only the outer ends. */
export type CollapseCorners = 'all' | 'top' | 'bottom' | 'none'

export type CollapseProps = {
	key?            : string
	id              : string
	title           : string
	/** Font Awesome icon before the title. */
	icon?           : string
	/** Initial state the first time `id` renders. */
	defaultOpen?    : boolean
	/** Items sharing a group are exclusive: opening one closes the rest. */
	group?          : string
	corners?        : CollapseCorners
	cols?           : ColSpanInput
	headerColor?    : Color4
	bodyColor?      : Color4
	onToggle?       : (open: boolean) => void
	children?       : ReactEcs.JSX.Element | (ReactEcs.JSX.Element | null)[] | null
}


// MARK: cornerRadii
function cornerRadii(corners: CollapseCorners, r: number, open: boolean) {
	const top    = corners === 'all' || corners === 'top'    ? r : 0
	const bottom = corners === 'all' || corners === 'bottom' ? r : 0
	return {
		header: { topLeft: top, topRight: top, bottomLeft: open ? 0 : bottom, bottomRight: open ? 0 : bottom },
		body  : { topLeft: 0, topRight: 0, bottomLeft: bottom, bottomRight: bottom },
	}
}


// MARK: Collapse
/**
 * Expand / collapse section: a clickable header with a chevron, and a body
 * that shows when open. Stack several (or use `Accordion`) for a Bootstrap-style
 * accordion; give them a shared `group` to make them exclusive.
 * The body stays mounted under `display: 'none'` when closed.
 */
export function Collapse({
	key,
	id,
	title,
	icon,
	defaultOpen = false,
	group,
	corners     = 'all',
	cols,
	headerColor,
	bodyColor,
	onToggle,
	children,
}: CollapseProps) {
	const theme = getTheme()
	if (group) groupOf.set(id, group)
	else groupOf.delete(id)
	if (!openState.has(id)) openState.set(id, defaultOpen)

	const open    = isCollapseOpen(id)
	const hovered = hoverState.get(id) === true
	const radii   = cornerRadii(corners, theme.border.radiusSmall, open)
	const base    = headerColor ?? theme.colors.dark
	const fill    = open ? lighten(base, 0.08) : base
	const col     = getColSelfTransform(cols, undefined, undefined, 'none')

	const toggle = () => {
		toggleCollapse(id)
		onToggle?.(isCollapseOpen(id))
	}

	return (
		<UiEntity
			key         = {key ?? `collapse_${id}`}
			uiTransform = {{ flexDirection: 'column', width: '100%', flexShrink: 0, ...(col ?? {}) }}
		>
			<UiEntity
				key         = "header"
				uiTransform = {{
					width         : '100%',
					height        : 48,
					flexShrink    : 0,
					flexDirection : 'row',
					alignItems    : 'center',
					padding       : { right: 14, left: 14 },
					borderRadius  : radii.header,
					borderWidth   : { bottom: 1 },
					borderColor   : alpha(theme.colors.light, 0.08),
					pointerFilter : 'block',
				}}
				uiBackground = {{ color: hovered ? lighten(fill, 0.08) : fill }}
				onMouseEnter = {() => hoverState.set(id, true)}
				onMouseLeave = {() => hoverState.set(id, false)}
				onMouseDown  = {() => { if (isMobile()) toggle() }}
				onMouseUp    = {() => { if (!isMobile()) toggle() }}
			>
				{icon
					? <UiEntity key="icon" uiTransform={{ width: 24, height: 24, margin: { right: 10 }, flexShrink: 0, pointerFilter: 'none' }}><FontAwesome icon={icon} fontSize={18} fontColor={open ? theme.colors.primary : theme.colors.light} /></UiEntity>
					: null}
				<Text
					key           = "title"
					value         = {title}
					fontColor     = {open ? theme.colors.primary : theme.colors.light}
					width         = "auto"
					flexGrow      = {1}
					flexShrink    = {1}
					alignSelf     = "center"
					textAlign     = "middle-left"
					textWrap      = "nowrap"
					pointerFilter = "none"
				/>
				<UiEntity key="chevron" uiTransform={{ width: 20, height: 20, flexShrink: 0, pointerFilter: 'none' }}>
					<FontAwesome icon={open ? 'chevron-up' : 'chevron-down'} fontSize={16} />
				</UiEntity>
			</UiEntity>
			<UiEntity
				key         = "body"
				uiTransform = {{
					width        : '100%',
					height       : 'auto',
					display      : open ? 'flex' : 'none',
					flexDirection: 'column',
					alignItems   : 'stretch',
					padding      : { top: 12, right: 14, bottom: 14, left: 14 },
					borderRadius : radii.body,
				}}
				uiBackground = {{ color: bodyColor ?? alpha(theme.colors.dark, 0.55) }}
			>
				{children as ReactEcs.JSX.Element[]}
			</UiEntity>
		</UiEntity>
	)
}


export type AccordionItem = {
	id      : string
	title   : string
	icon?   : string
	content : () => ReactEcs.JSX.Element | ReactEcs.JSX.Element[]
}

export type AccordionProps = {
	key?        : string
	id          : string
	items       : AccordionItem[]
	/** Let several items be open at once. Defaults to false (exclusive). */
	alwaysOpen? : boolean
	/** Item id open on first render. */
	defaultOpen?: string
	cols?       : ColSpanInput
}


// MARK: Accordion
/** Stacked `Collapse` items with shared borders; only the outer ends are rounded. Exclusive unless `alwaysOpen`. */
export function Accordion({ key, id, items, alwaysOpen = false, defaultOpen, cols }: AccordionProps) {
	const col = getColSelfTransform(cols, undefined, undefined, 'none')
	return (
		<UiEntity
			key         = {key ?? `accordion_${id}`}
			uiTransform = {{ flexDirection: 'column', width: '100%', flexShrink: 0, ...(col ?? {}) }}
		>
			{items.map((item, i) => (
				<Collapse
					key         = {`${id}_${item.id}`}
					id          = {`${id}_${item.id}`}
					title       = {item.title}
					icon        = {item.icon}
					group       = {alwaysOpen ? undefined : id}
					defaultOpen = {item.id === defaultOpen}
					corners     = {items.length === 1 ? 'all' : i === 0 ? 'top' : i === items.length - 1 ? 'bottom' : 'none'}
				>
					{item.content() as ReactEcs.JSX.Element[]}
				</Collapse>
			))}
		</UiEntity>
	)
}
