import { Color4 } from '@dcl/sdk/math'
import ReactEcs from '@dcl/sdk/react-ecs'

import { alpha, Background, ButtonText, Carousel, carouselNext, carouselPrev, Column, GameIcon, getCarouselIndex, getTheme, H2, H3, Label, Layer, Row, Text, ZoneType } from '../../../../ui-component-kit'


const SLIDES = [
	{ title: 'Season 3 is live',  body: 'New maps, new outfits',   icon: 'trophy-cup',     color: '#ff7538' },
	{ title: 'Double XP weekend', body: 'Every match counts twice', icon: 'upgrade',        color: '#20b5f4' },
	{ title: 'Guild tournaments', body: 'Sign up at the notice board', icon: 'crossed-swords', color: '#7ec300' },
	{ title: 'Build-off',         body: 'Vote for your favourite plaza', icon: 'castle',     color: '#b232ff' },
]

const HEROES = [
	{ name: 'Shade',   icon: 'ninja-head',     color: '#3a3f58' },
	{ name: 'Morwen',  icon: 'wizard-face',    color: '#4b2a6b' },
	{ name: 'Brakka',  icon: 'orc-head',       color: '#3f5a2a' },
	{ name: 'Captain', icon: 'pirate-captain', color: '#6b3a2a' },
	{ name: 'Thorin',  icon: 'dwarf-face',     color: '#5a4a2a' },
]


// MARK: DemoCarouselLayer
/** Carousel with built-in controls + auto-play, and a character select driven by external buttons. */
export class DemoCarouselLayer extends Layer {
	constructor() {
		super({
			id             : 'demo-carousel',
			zone           : ZoneType.Default,
			canBeHidden    : true,
			startHidden    : true,
			showCloseButton: true,
			uiTransform    : { width: '56vw', height: 'auto' },
		})
	}


	// MARK: body
	protected body() {
		const theme = getTheme()
		const hero  = HEROES[getCarouselIndex('demo_carousel_heroes')]

		return [
			<Background key="demo_carousel_chrome" />,
			<Column
				key        = "demo_carousel_body"
				cols       = {12}
				alignItems = "stretch"
				padding    = {{ top: 10, right: 16, bottom: 16, left: 16 }}
				spacing    = {10}
			>
				<H2 key="title" value="Carousel" />
				<Row key="row" alignItems="flex-start">
					<Column key="news" cols={7} alignItems="stretch" spacing={8}>
						<Label key="lbl" cols={12} value="Controls · indicators · auto-play (4 s)" backgroundColor={theme.colors.secondary} />
						<Carousel
							key            = "demo_carousel_news"
							id             = "demo_carousel_news"
							width          = "100%"
							height         = {260}
							showControls
							showIndicators
							autoPlay       = {4}
						>
							{SLIDES.map((slide) => (
								<Column
									key             = {slide.title}
									width           = "100%"
									height          = "100%"
									alignItems      = "center"
									justifyContent  = "center"
									spacing         = {6}
									backgroundColor = {Color4.fromHexString(slide.color)}
								>
									<GameIcon icon={slide.icon} fontSize={72} />
									{/* width auto + alignSelf center: the box itself is centred, clear of the chevron zones. */}
									<H3 value={slide.title} width="auto" alignSelf="center" textAlign="middle-center" textWrap="nowrap" />
									<Text value={slide.body} fontSize={theme.typography.size.small} fontColor={alpha(theme.colors.light, 0.85)} width="auto" alignSelf="center" textAlign="middle-center" textWrap="nowrap" />
								</Column>
							))}
						</Carousel>
					</Column>

					<Column key="heroes" cols={5} alignItems="stretch" spacing={8}>
						<Label key="lbl" cols={12} value="External controls (character select)" backgroundColor={theme.colors.secondary} />
						<Row key="select" alignItems="center" justifyContent="center">
							<ButtonText key="btn_hero_prev" id="btn_hero_prev" textLabel="<" width={48} height={96} callback={() => carouselPrev('demo_carousel_heroes')} />
							<Carousel
								key            = "demo_carousel_heroes"
								id             = "demo_carousel_heroes"
								width          = {170}
								height         = {200}
								transitionTime = {0.25}
							>
								{HEROES.map((h) => (
									<Column key={h.name} width="100%" height="100%" alignItems="center" justifyContent="center" backgroundColor={Color4.fromHexString(h.color)}>
										<GameIcon icon={h.icon} fontSize={128} />
									</Column>
								))}
							</Carousel>
							<ButtonText key="btn_hero_next" id="btn_hero_next" textLabel=">" width={48} height={96} callback={() => carouselNext('demo_carousel_heroes')} />
						</Row>
						<H3 key="name" value={hero.name} width="auto" alignSelf="center" textAlign="middle-center" textWrap="nowrap" />
					</Column>
				</Row>
			</Column>,
		]
	}
}

export const demoCarouselLayer = new DemoCarouselLayer()
