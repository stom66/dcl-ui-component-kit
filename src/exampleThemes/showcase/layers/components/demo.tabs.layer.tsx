import ReactEcs from '@dcl/sdk/react-ecs'

import { alpha, Background, Column, FontAwesome, getTheme, H2, Layer, ProgressBar, Row, Tabs, Text, ZoneType } from '../../../../ui-component-kit'


const STATS = [
	{ label: 'Strength', value: 72 },
	{ label: 'Agility',  value: 45 },
	{ label: 'Magic',    value: 88 },
]


// MARK: statRow
function statRow(label: string, value: number) {
	const theme = getTheme()
	return (
		<Row key={`stat_${label}`} alignItems="center">
			<Text key="label" value={label} width={120} textWrap="nowrap" />
			<ProgressBar key="bar" id={`demo_tabs_stat_${label}`} value={value} width="60%" height={16} />
			<Text key="value" value={String(value)} fontColor={theme.colors.primary} width="auto" textWrap="nowrap" />
		</Row>
	)
}


// MARK: DemoTabsLayer
/** Tabbed content box. */
export class DemoTabsLayer extends Layer {
	constructor() {
		super({
			id             : 'demo-tabs',
			zone           : ZoneType.Default,
			canBeHidden    : true,
			startHidden    : true,
			showCloseButton: true,
			uiTransform    : { width: '44vw', height: 'auto' },
		})
	}


	// MARK: body
	protected body() {
		const theme = getTheme()
		const muted = alpha(theme.colors.light, 0.8)

		return [
			<Background key="demo_tabs_chrome" />,
			<Column
				key        = "demo_tabs_body"
				cols       = {12}
				alignItems = "stretch"
				padding    = {{ top: 10, right: 16, bottom: 16, left: 16 }}
				spacing    = {10}
			>
				<H2 key="title" value="Tabs" />
				<Tabs
					key    = "demo_tabs_profile"
					id     = "demo_tabs_profile"
					height = {220}
					tabs   = {[
						{ id: 'stats',  label: 'Stats',  icon: 'chart-simple', content: () => STATS.map((s) => statRow(s.label, s.value)) },
						{ id: 'quests', label: 'Quests', icon: 'scroll',       content: () => [
							<Text key="q1" value="Find the lost key (2 / 3 pieces)" fontColor={muted} />,
							<Text key="q2" value="Deliver the letter to the lighthouse" fontColor={muted} />,
						] },
						{ id: 'about',  label: 'About',  icon: 'circle-info',  content: () => (
							<Row key="about" alignItems="center">
								<FontAwesome icon="user-astronaut" fontSize={64} fontColor={theme.colors.primary} />
								<Text value="Tabs share one panel. The active tab is the panel's colour, so it reads as one shape." fontColor={muted} width="auto" flexGrow={1} flexShrink={1} />
							</Row>
						) },
					]}
				/>
			</Column>,
		]
	}
}

export const demoTabsLayer = new DemoTabsLayer()
