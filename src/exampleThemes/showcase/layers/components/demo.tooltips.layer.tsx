import ReactEcs, { UiEntity } from '@dcl/sdk/react-ecs'

import { alpha, Background, ButtonText, Column, GameIcon, getTheme, getTooltipTriggerProps, H2, Label, Layer, Row, Text, Tooltip, ZoneType, type TooltipPosition } from '../../../../ui-component-kit'


const TEXT: Record<TooltipPosition, string> = {
	above : 'Shown above',
	below : 'Shown below',
	left  : 'Shown on the left',
	right : 'Shown on the right',
	cursor: 'Follows the cursor. Move to dismiss',
}


// MARK: tipButton
function tipButton(position: TooltipPosition) {
	return (
		<ButtonText
			key       = {`btn_tip_${position}`}
			id        = {`btn_tip_${position}`}
			textLabel = {position}
			width     = {140}
			tooltip   = {`tip_pos_${position}`}
		>
			<Tooltip id={`tip_pos_${position}`} text={TEXT[position]} position={position} />
		</ButtonText>
	)
}

const DELAYS    = [0, 800, 1500]

const ITEMS = [
	{ id: 'sword',  icon: 'crossed-swords', text: 'Iron Sword — 12 damage. Slow but reliable.' },
	{ id: 'potion', icon: 'potion-ball',    text: 'Health Potion — restores 50 HP over 5 seconds.' },
	{ id: 'shield', icon: 'shield',         text: 'Oak Shield — blocks 30% of incoming damage while raised.' },
	{ id: 'scroll', icon: 'scroll-unfurled', text: 'Scroll of Recall — teleports you back to town.' },
]


// MARK: DemoTooltipsLayer
/** Tooltip positions, hover delays, and tooltips on raw UiEntity triggers. */
export class DemoTooltipsLayer extends Layer {
	constructor() {
		super({
			id             : 'demo-tooltips',
			zone           : ZoneType.Default,
			canBeHidden    : true,
			startHidden    : true,
			showCloseButton: true,
			uiTransform    : { width: '52vw', height: 'auto' },
		})
	}


	// MARK: body
	protected body() {
		const theme = getTheme()

		return [
			<Background key="demo_tooltips_chrome" />,
			<Column
				key        = "demo_tooltips_body"
				cols       = {12}
				alignItems = "stretch"
				padding    = {{ top: 10, right: 16, bottom: 16, left: 16 }}
				spacing    = {10}
			>
				<H2 key="title" value="Tooltips" />
				<Text
					key       = "intro"
					value     = "Rest the cursor on a control. Moving the mouse resets the timer, so sweeping across a button never pops its tooltip."
					fontSize  = {theme.typography.size.small}
					fontColor = {alpha(theme.colors.light, 0.75)}
				/>

				<Label key="lbl_positions" cols={12} value="Position (800 ms default delay)" backgroundColor={theme.colors.secondary} />
				{/*
					Side buttons point their bubbles inward. A bubble draws under siblings that come
					after its trigger in the tree, so each button sits centred in its own cell with
					room either side, and rows are padded for the above / below bubbles.
				*/}
				<Row key="positions_row1" padding={{ top: 34, bottom: 34 }}>
					<Column key="cell_right"  cols={4} alignItems="center">{tipButton('right')}</Column>
					<Column key="cell_below"  cols={4} alignItems="center">{tipButton('below')}</Column>
					<Column key="cell_left"   cols={4} alignItems="center">{tipButton('left')}</Column>
				</Row>
				<Row key="positions_row2" padding={{ bottom: 34 }}>
					<Column key="cell_above"  cols={6} alignItems="center">{tipButton('above')}</Column>
					<Column key="cell_cursor" cols={6} alignItems="center">{tipButton('cursor')}</Column>
				</Row>

				<Label key="lbl_delays" cols={12} value="Hover delay" backgroundColor={theme.colors.secondary} />
				<Row key="delays" justifyContent="space-around">
					{DELAYS.map((delay) => (
						<ButtonText
							key             = {`btn_tip_delay_${delay}`}
							id              = {`btn_tip_delay_${delay}`}
							textLabel       = {`${delay} ms`}
							width           = {180}
							backgroundColor = {theme.colors.info}
							tooltip         = {`tip_delay_${delay}`}
						>
							<Tooltip id={`tip_delay_${delay}`} text={`Shown after ${delay} ms of stillness`} position="above" delay={delay} />
						</ButtonText>
					))}
				</Row>

				<Label key="lbl_items" cols={12} value="Any element can be a trigger · fixed-width text" backgroundColor={theme.colors.secondary} />
				<Text
					key       = "items_intro"
					value     = "These item tiles are plain UiEntity boxes, not buttons: they spread getTooltipTriggerProps(id). Their tooltips set a width, so long text wraps."
					fontSize  = {theme.typography.size.small}
					fontColor = {alpha(theme.colors.light, 0.75)}
				/>
				<Row key="items" justifyContent="center">
					{ITEMS.map((item) => (
						<UiEntity
							key          = {`tip_item_${item.id}`}
							uiTransform  = {{ width: 72, height: 72, alignItems: 'center', justifyContent: 'center', borderRadius: theme.border.radiusSmall, pointerFilter: 'block', flexShrink: 0 }}
							uiBackground = {{ color: alpha(theme.colors.dark, 0.6) }}
							// Raw UiEntity: spread the hover handlers (and set pointerFilter: 'block').
							{...getTooltipTriggerProps(`tip_item_${item.id}`)}
						>
							<GameIcon icon={item.icon} fontSize={48} />
							<Tooltip id={`tip_item_${item.id}`} text={item.text} position="below" width={260} delay={400} />
						</UiEntity>
					))}
				</Row>
			</Column>,
		]
	}
}

export const demoTooltipsLayer = new DemoTooltipsLayer()
