import ReactEcs from '@dcl/sdk/react-ecs'

import { Accordion, alpha, Background, Collapse, Column, getTheme, H2, Label, Layer, Row, Text, ZoneType } from '../../../../ui-component-kit'


// MARK: para
function para(value: string) {
	const theme = getTheme()
	return <Text value={value} fontColor={alpha(theme.colors.light, 0.85)} fontSize={theme.typography.size.small} />
}


// MARK: DemoAccordionLayer
/** Accordion (exclusive) and stand-alone Collapse sections. */
export class DemoAccordionLayer extends Layer {
	constructor() {
		super({
			id             : 'demo-accordion',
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
			<Background key="demo_accordion_chrome" />,
			<Column
				key        = "demo_accordion_body"
				cols       = {12}
				alignItems = "stretch"
				padding    = {{ top: 10, right: 16, bottom: 16, left: 16 }}
				spacing    = {10}
			>
				<H2 key="title" value="Accordion / Collapse" />
				<Row key="row" alignItems="flex-start">
					<Column key="faq" cols={7} alignItems="stretch" spacing={8}>
						<Label key="lbl" cols={12} value="Accordion (one open at a time)" backgroundColor={theme.colors.secondary} />
						<Accordion
							key         = "demo_faq"
							id          = "demo_faq"
							defaultOpen = "rules"
							items       = {[
								{ id: 'rules',   title: 'How do I play?',        icon: 'circle-question', content: () => para('Grab the flag from the enemy base and bring it home. First team to three captures wins.') },
								{ id: 'rewards', title: 'What do I win?',        icon: 'gift',            content: () => para('Every match pays out coins. Winning streaks unlock cosmetic badges.') },
								{ id: 'teams',   title: 'Can I play with friends?', icon: 'users',        content: () => para('Yes — stand on the same team pad before the countdown ends.') },
							]}
						/>
					</Column>
					<Column key="single" cols={5} alignItems="stretch" spacing={8}>
						<Label key="lbl" cols={12} value="Stand-alone sections" backgroundColor={theme.colors.secondary} />
						<Collapse key="demo_collapse_a" id="demo_collapse_a" title="Patch notes" icon="list-check">
							{para('Fixed a bug where the flag could be carried through walls.')}
						</Collapse>
						<Collapse key="demo_collapse_b" id="demo_collapse_b" title="Credits" icon="heart" defaultOpen>
							{para('Icons by game-icons.net and Font Awesome.')}
						</Collapse>
					</Column>
				</Row>
			</Column>,
		]
	}
}

export const demoAccordionLayer = new DemoAccordionLayer()
