import { Color4 } from '@dcl/sdk/math'
import { isMobile } from '@dcl/sdk/platform'
import ReactEcs, { type PositionUnit, UiEntity, type UiTransformProps } from '@dcl/sdk/react-ecs'

import { getTheme } from '../../styles'
import { getColSelfTransform, type ColSpanInput } from '../../utils'
import { alpha, lighten } from '../../utils/colors'
import { ButtonText } from '../buttons'
import { FontAwesome } from '../icons'
import { Text } from '../text'
import { closeDropdown, isDropdownOpen, markDropdownPointerInside, registerDropdownOpenChange, toggleDropdown } from './dropdown.registry'


/** Side of the trigger the menu opens on. `center` overlays the trigger. */
export type DropdownDirection = 'down' | 'up' | 'left' | 'right' | 'center'

/** Menu alignment along the trigger edge (start = left / top). */
export type DropdownAlign = 'start' | 'center' | 'end'

export type DropdownTriggerState = {
	open       : boolean
	toggle     : () => void
	/** Pass to the trigger's `onMouseDown` so pressing it is not a click-off. */
	onMouseDown: () => void
}

export type DropdownProps = {
	key?           : string
	id             : string
	/** Default trigger label (a `ButtonText` with a chevron). */
	label?         : string
	/** Custom trigger. Wire `toggle` to its click and `onMouseDown` to its press. */
	trigger?       : (state: DropdownTriggerState) => ReactEcs.JSX.Element
	/** Defaults to `'down'`. */
	direction?     : DropdownDirection
	/** Defaults to `'start'`. */
	align?         : DropdownAlign
	/** Menu width. Defaults to the trigger width for up / down, 220 px otherwise. */
	menuWidth?     : PositionUnit
	/** Gap between trigger and menu (px). Defaults to 4. */
	gap?           : number
	/** 12-column grid span for the trigger box (same rules as `ButtonText`). */
	cols?          : ColSpanInput
	width?         : PositionUnit | 'auto'
	height?        : PositionUnit | 'auto'
	uiTransform?   : UiTransformProps
	menuBackgroundColor?: Color4
	onOpenChange?  : (open: boolean) => void
	/** Menu content — usually `DropdownItem` / `DropdownDivider`. */
	children?      : ReactEcs.JSX.Element | (ReactEcs.JSX.Element | null)[] | null
}


const CHEVRON: Record<DropdownDirection, string> = {
	down  : 'chevron-down',
	up    : 'chevron-up',
	left  : 'chevron-left',
	right : 'chevron-right',
	center: 'chevron-down',
}

const FLEX_ALIGN = { start: 'flex-start', center: 'center', end: 'flex-end' } as const


// MARK: anchorTransform
/** Absolute box hugging the trigger edge; the menu aligns inside it and may overflow it. */
function anchorTransform(direction: DropdownDirection, align: DropdownAlign, gap: number, open: boolean): UiTransformProps {
	const base: UiTransformProps = {
		positionType : 'absolute',
		display      : open ? 'flex' : 'none',
		pointerFilter: 'none',
		zIndex       : 1000,
		flexDirection: 'column',
	}

	switch (direction) {
		case 'down'  : return { ...base, position: { top: '100%', left: 0 }, width: '100%', height: 'auto', alignItems: FLEX_ALIGN[align], padding: { top: gap } }
		case 'up'    : return { ...base, position: { bottom: '100%', left: 0 }, width: '100%', height: 'auto', alignItems: FLEX_ALIGN[align], justifyContent: 'flex-end', padding: { bottom: gap } }
		case 'right' : return { ...base, position: { top: 0, left: '100%' }, width: 'auto', height: '100%', alignItems: 'flex-start', justifyContent: FLEX_ALIGN[align], padding: { left: gap } }
		case 'left'  : return { ...base, position: { top: 0, right: '100%' }, width: 'auto', height: '100%', alignItems: 'flex-end', justifyContent: FLEX_ALIGN[align], padding: { right: gap } }
		case 'center': return { ...base, position: { top: 0, left: 0 }, width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' }
	}
}


// MARK: Dropdown
/**
 * A trigger plus a menu that opens over the surrounding layout (absolute —
 * it never pushes siblings). Opening one dropdown closes any other; clicking
 * anywhere off the menu closes it (one shared system, `dropdown.registry.ts`).
 *
 * ```tsx
 * <Dropdown id="dd_sort" label="Sort by" cols={4}>
 * 	<DropdownItem id="dd_sort_name" label="Name" callback={() => sortBy('name')} />
 * 	<DropdownItem id="dd_sort_date" label="Date" callback={() => sortBy('date')} />
 * </Dropdown>
 * ```
 *
 * The menu draws over content earlier in the UI tree and under content later
 * in it. To cover a button *below* the dropdown, put that button earlier in
 * the tree — e.g. a `ColumnReverse` listing it before the dropdown (see docs).
 * Do not toggle `zIndex` to lift it: the Unity explorer re-sorts siblings by
 * `zIndex`, which moves the dropdown in the layout.
 */
export function Dropdown({
	key,
	id,
	label = '',
	trigger,
	direction = 'down',
	align     = 'start',
	menuWidth,
	gap       = 4,
	cols,
	width,
	height,
	uiTransform,
	menuBackgroundColor,
	onOpenChange,
	children,
}: DropdownProps) {
	const theme = getTheme()
	const open  = isDropdownOpen(id)
	const col   = getColSelfTransform(cols, undefined, undefined, 'none')
	registerDropdownOpenChange(id, onOpenChange)

	const state: DropdownTriggerState = {
		open,
		toggle     : () => toggleDropdown(id),
		onMouseDown: markDropdownPointerInside,
	}
	const sized = cols !== undefined || (width !== undefined && width !== 'auto')

	return (
		<UiEntity
			key         = {key ?? `dropdown_${id}`}
			uiTransform = {{
				flexDirection: 'column',
				flexShrink   : 0,
				...(col ?? {}),
				...(width  !== undefined ? { width }  : {}),
				...(height !== undefined ? { height } : {}),
				...uiTransform,
			}}
		>
			{trigger
				? trigger(state)
				: (
					<ButtonText
						key             = {`${id}_trigger`}
						id              = {`${id}_trigger`}
						cols            = {sized ? 12 : undefined}
						height          = {height}
						callback        = {state.toggle}
						onMouseDown     = {state.onMouseDown}
						uiTransform     = {{ flexDirection: 'row' }}
						justifyContent  = "space-between"
						alignItems      = "center"
						padding         = {{ right: 12, left: 14 }}
						uiText          = {{ value: '' }}
					>
						<Text
							key       = "label"
							value     = {label}
							fontColor = {theme.colors.light}
							width     = "auto"
							alignSelf = "center"
							textAlign = "middle-left"
							textWrap  = "nowrap"
							pointerFilter = "none"
						/>
						<FontAwesome key="chevron" icon={CHEVRON[direction]} fontSize={16} />
					</ButtonText>
				)}
			<UiEntity key={`${id}_anchor`} uiTransform={anchorTransform(direction, align, gap, open)}>
				<UiEntity
					key         = {`${id}_menu`}
					uiTransform = {{
						width        : menuWidth ?? (direction === 'down' || direction === 'up' ? '100%' : 220),
						height       : 'auto',
						flexShrink   : 0,
						flexDirection: 'column',
						alignItems   : 'stretch',
						padding      : { top: 4, right: 4, bottom: 4, left: 4 },
						borderRadius : theme.border.radiusSmall,
						borderWidth  : 1,
						borderColor  : alpha(theme.colors.light, 0.12),
						pointerFilter: 'block',
					}}
					uiBackground = {{ color: menuBackgroundColor ?? theme.colors.dark }}
					onMouseDown  = {markDropdownPointerInside}
				>
					{children as ReactEcs.JSX.Element[]}
				</UiEntity>
			</UiEntity>
		</UiEntity>
	)
}


// MARK: DropdownItem
const itemHover = new Map<string, boolean>()

export type DropdownItemProps = {
	key?          : string
	/** Unique among items on screen. */
	id            : string
	label         : string
	/** Font Awesome icon name, drawn before the label. */
	icon?         : string
	/** Shows a check mark (single-choice menus). */
	selected?     : boolean
	/** Danger tint (delete, leave, …). */
	danger?       : boolean
	disabled?     : boolean
	/** Close the menu after picking. Defaults to true. */
	closeOnSelect?: boolean
	callback?     : () => void
}

/** Menu row: highlights on hover, runs `callback`, closes the menu. */
export function DropdownItem({
	key,
	id,
	label,
	icon,
	selected     = false,
	danger       = false,
	disabled     = false,
	closeOnSelect = true,
	callback,
}: DropdownItemProps) {
	const theme   = getTheme()
	const hovered = !disabled && itemHover.get(id) === true
	const color   = disabled
		? alpha(theme.colors.light, 0.35)
		: danger ? lighten(theme.colors.danger, 0.15) : theme.colors.light

	const pick = () => {
		if (disabled) return
		callback?.()
		if (closeOnSelect) closeDropdown()
	}

	return (
		<UiEntity
			key         = {key ?? `dd_item_${id}`}
			uiTransform = {{
				width         : '100%',
				height        : 36,
				flexShrink    : 0,
				flexDirection : 'row',
				alignItems    : 'center',
				padding       : { right: 10, left: 10 },
				borderRadius  : theme.border.radiusSmall - 2,
				pointerFilter : 'block',
			}}
			uiBackground = {{ color: hovered ? alpha(danger ? theme.colors.danger : theme.colors.primary, 0.35) : Color4.create(0, 0, 0, 0) }}
			onMouseEnter = {() => itemHover.set(id, true)}
			onMouseLeave = {() => itemHover.set(id, false)}
			onMouseDown  = {() => {
				markDropdownPointerInside()
				if (isMobile()) pick()
			}}
			onMouseUp    = {() => {
				if (!isMobile()) pick()
			}}
		>
			{icon
				? <UiEntity key="icon" uiTransform={{ width: 24, height: 24, flexShrink: 0, margin: { right: 8 }, alignItems: 'center', justifyContent: 'center', pointerFilter: 'none' }}><FontAwesome icon={icon} fontSize={16} fontColor={color} /></UiEntity>
				: null}
			<Text
				key           = "label"
				value         = {label}
				fontColor     = {color}
				width         = "auto"
				flexGrow      = {1}
				alignSelf     = "center"
				textAlign     = "middle-left"
				textWrap      = "nowrap"
				pointerFilter = "none"
			/>
			{selected
				? <UiEntity key="check" uiTransform={{ width: 20, height: 20, flexShrink: 0, pointerFilter: 'none' }}><FontAwesome icon="check" fontSize={14} fontColor={theme.colors.primary} /></UiEntity>
				: null}
		</UiEntity>
	)
}


// MARK: DropdownDivider
/** Thin rule between groups of items. */
export function DropdownDivider({ key }: { key?: string }) {
	const theme = getTheme()
	return (
		<UiEntity
			key          = {key}
			uiTransform  = {{ width: '100%', height: 1, flexShrink: 0, margin: { top: 4, bottom: 4 } }}
			uiBackground = {{ color: alpha(theme.colors.light, 0.15) }}
		/>
	)
}
