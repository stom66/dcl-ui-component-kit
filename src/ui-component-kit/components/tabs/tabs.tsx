import { Color4 } from '@dcl/sdk/math'
import { isMobile } from '@dcl/sdk/platform'
import ReactEcs, { type PositionUnit, UiEntity, type UiTransformProps } from '@dcl/sdk/react-ecs'

import { getTheme } from '../../styles'
import { getColSelfTransform, type ColSpanInput } from '../../utils'
import { alpha, darken, lighten } from '../../utils/colors'
import { FontAwesome } from '../icons'
import { Text } from '../text'


/** Default height of the active tab; idle tabs are a little shorter. Every other tab size scales from it. */
const DEFAULT_TAB_HEIGHT = 44

const activeTabs = new Map<string, string>()
const hoverState = new Map<string, boolean>()
const changeHandlers = new Map<string, (tabId: string) => void>()


// MARK: getActiveTab
/** Active tab id of tab box `id`, or undefined before it renders. */
export function getActiveTab(id: string): string | undefined {
	return activeTabs.get(id)
}


// MARK: setActiveTab
export function setActiveTab(id: string, tabId: string) {
	if (activeTabs.get(id) === tabId) return
	activeTabs.set(id, tabId)
	changeHandlers.get(id)?.(tabId)
}


export type TabItem = {
	id      : string
	label   : string
	/** Font Awesome icon before the label. */
	icon?   : string
	content : () => ReactEcs.JSX.Element | ReactEcs.JSX.Element[]
}

export type TabsProps = {
	key?           : string
	id             : string
	tabs           : TabItem[]
	defaultTab?    : string
	cols?          : ColSpanInput
	/**
	 * Body height. Defaults to `'auto'`: the body fits the active tab, or fills
	 * the height the whole box is given through `uiTransform` (e.g. `flexGrow: 1`).
	 */
	height?        : PositionUnit | 'auto'
	/** Panel + active tab fill. Defaults to `theme.colors.body` lightened a touch. */
	backgroundColor?: Color4
	onChange?      : (tabId: string) => void
	/**
	 * Merged onto the outer box, after the defaults. Use it to make the whole
	 * box fill its parent (`flexGrow: 1`, `height: '100%'`), which a body
	 * `height` alone cannot: the outer box otherwise fits its content.
	 */
	uiTransform?   : UiTransformProps
	/**
	 * Height of the active tab in virtual pixels. Defaults to `44`. Idle tabs,
	 * the side padding and the icon scale with it. Raise it for touch screens,
	 * where the default tabs are small targets.
	 */
	tabHeight?     : number
	/** Tab label font size (theme base px). Defaults to the theme's default text size. */
	fontSize?      : number
}


// MARK: Tabs
/**
 * Tabbed content box: a row of tab buttons (only their top corners rounded)
 * sitting on a rounded body panel. The active tab shares the panel colour so
 * it reads as one shape. The row is inset by the panel's corner radius so the
 * first tab never sits over the rounded corner.
 * Inactive tab bodies stay mounted under `display: 'none'`.
 * Given a height through `uiTransform`, the body panel fills what the tab bar
 * leaves, and the active tab's content box fills the panel, so content can
 * `flexGrow` or centre itself vertically.
 */
export function Tabs({
	key,
	id,
	tabs,
	defaultTab,
	cols,
	height = 'auto',
	backgroundColor,
	onChange,
	uiTransform,
	tabHeight = DEFAULT_TAB_HEIGHT,
	fontSize,
}: TabsProps) {
	const theme  = getTheme()
	const radius = theme.border.radiusDefault
	const panel  = backgroundColor ?? lighten(theme.colors.body, 0.08)
	const idle   = darken(panel, 0.25)
	const col    = getColSelfTransform(cols, undefined, undefined, 'none')
	const scale  = tabHeight / DEFAULT_TAB_HEIGHT
	const idleHeight = Math.round(40 * scale)
	const padX   = Math.round(18 * scale)
	const iconBox  = Math.round(20 * scale)
	const iconSize = Math.round(16 * scale)

	if (onChange) changeHandlers.set(id, onChange)
	if (!activeTabs.has(id) && tabs.length > 0) activeTabs.set(id, defaultTab ?? tabs[0].id)
	const active = activeTabs.get(id)

	return (
		<UiEntity
			key         = {key ?? `tabs_${id}`}
			uiTransform = {{ flexDirection: 'column', width: '100%', flexShrink: 0, ...(col ?? {}), ...uiTransform }}
		>
			<UiEntity
				key         = "bar"
				uiTransform = {{ flexDirection: 'row', width: '100%', height: 'auto', alignItems: 'flex-end', padding: { right: radius, left: radius }, flexShrink: 0 }}
			>
				{tabs.map((tab) => {
					const hoverId  = `${id}_${tab.id}`
					const isActive = tab.id === active
					const hovered  = hoverState.get(hoverId) === true
					const fill     = isActive ? panel : hovered ? lighten(idle, 0.12) : idle
					const pick     = () => setActiveTab(id, tab.id)

					return (
						<UiEntity
							key         = {hoverId}
							uiTransform = {{
								height        : isActive ? tabHeight : idleHeight,
								flexShrink    : 0,
								flexDirection : 'row',
								alignItems    : 'center',
								padding       : { right: padX, left: padX },
								margin        : { right: 4 },
								borderRadius  : { topLeft: theme.border.radiusSmall, topRight: theme.border.radiusSmall, bottomLeft: 0, bottomRight: 0 },
								pointerFilter : 'block',
							}}
							uiBackground = {{ color: fill }}
							onMouseEnter = {() => hoverState.set(hoverId, true)}
							onMouseLeave = {() => hoverState.set(hoverId, false)}
							onMouseDown  = {() => { if (isMobile()) pick() }}
							onMouseUp    = {() => { if (!isMobile()) pick() }}
						>
							{tab.icon
								? <UiEntity key="icon" uiTransform={{ width: iconBox, height: iconBox, margin: { right: Math.round(8 * scale) }, flexShrink: 0, pointerFilter: 'none' }}><FontAwesome icon={tab.icon} fontSize={iconSize} fontColor={isActive ? theme.colors.primary : alpha(theme.colors.light, 0.75)} /></UiEntity>
								: null}
							<Text
								key           = "label"
								value         = {tab.label}
								fontSize      = {fontSize}
								fontColor     = {isActive ? theme.colors.light : alpha(theme.colors.light, 0.75)}
								width         = "auto"
								alignSelf     = "center"
								textWrap      = "nowrap"
								pointerFilter = "none"
							/>
						</UiEntity>
					)
				})}
			</UiEntity>
			<UiEntity
				key         = "panel"
				uiTransform = {{
					width        : '100%',
					height,
					// Fill the outer box's spare height; none when it fits its content.
					flexGrow     : height === 'auto' ? 1 : 0,
					flexDirection: 'column',
					alignItems   : 'stretch',
					padding      : { top: 16, right: 18, bottom: 16, left: 18 },
					borderRadius : radius,
				}}
				uiBackground = {{ color: panel }}
			>
				{tabs.map((tab) => (
					<UiEntity
						key         = {`${id}_${tab.id}_content`}
						uiTransform = {{ display: tab.id === active ? 'flex' : 'none', flexDirection: 'column', alignItems: 'stretch', width: '100%', flexGrow: 1 }}
					>
						{tab.content() as ReactEcs.JSX.Element[]}
					</UiEntity>
				))}
			</UiEntity>
		</UiEntity>
	)
}
