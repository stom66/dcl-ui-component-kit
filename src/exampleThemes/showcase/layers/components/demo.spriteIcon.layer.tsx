import { Color4 } from '@dcl/sdk/math'
import ReactEcs, { UiEntity } from '@dcl/sdk/react-ecs'

import { Background, Column, getScreenPoint, getTheme, H2, Label, Layer, playOnce, Row, SegmentedControl, setPlaying, SpriteIcon, type SpriteSheet, type SpriteSheetName, spriteSheets, Text, UiParticles, ZoneType } from '../../../../ui-component-kit'

import { BUTTON_HEIGHT } from '../particles/demo.particles.shared'


/** Gallery tile and sprite sizes, in px. */
const TILE_WIDTH    = 132
const TILE_SPRITE   = 104
const TILE_LABEL    = 40

/** Playback-option demo sprite size, in px. */
const OPTION_SIZE  = 96

/** Pause before a one-shot replays in the gallery, in seconds. */
const ONE_SHOT_REST = 0.6

const CHIP_COLOR   = Color4.create(0, 0, 0, 0.35)

const ID = {
	pingpong : 'demo-sprite-pingpong',
	interval : 'demo-sprite-interval',
	hoverLoop: 'demo-sprite-hover-loop',
	clickOnce: 'demo-sprite-click-once',
} as const

/** Gallery groups shown one at a time (each fits one row); sheets are grouped by `category`. */
const GROUPS = [
	{ value: 'explosions', label: 'Explosions', categories: ['explosion', 'burst'] },
	{ value: 'dust',       label: 'Dust',       categories: ['dust'] },
	{ value: 'debris',     label: 'Debris',     categories: ['debris', 'flutter'] },
]

const SHEET_NAMES = Object.keys(spriteSheets) as SpriteSheetName[]

/** Gallery group currently shown. */
let galleryGroup = GROUPS[0].value


// MARK: groupSheets
/** Sheet names in the gallery group `value`. */
function groupSheets(value: string): SpriteSheetName[] {
	const group = GROUPS.find((g) => g.value === value) ?? GROUPS[0]
	return SHEET_NAMES.filter((name) => group.categories.includes((spriteSheets[name] as SpriteSheet).category ?? ''))
}


// MARK: fireSheet
/** Plays `sheet` as a particle effect in the middle of the screen. */
function fireSheet(sheet: SpriteSheet) {
	if (sheet.category === 'debris') {
		UiParticles.burst({ origin: getScreenPoint(0.5, 0.7), count: 8, coneDeg: 45, aimDeg: 0, speed: { min: 500, max: 900 }, gravity: 1600, lifetime: 1.5, size: { min: 48, max: 80 }, drag: 0.3, sheet: sheet, sizeOverLife: 1, opacityOverLife: [[0, 1], [0.8, 1], [1, 0]] })
		return
	}
	if (sheet.category === 'flutter') {
		UiParticles.feathers(getScreenPoint(0.5, 0.5))
		return
	}
	UiParticles.effect(sheet, getScreenPoint(0.5, 0.5), { size: 384 })
}


// MARK: galleryTile
/** One named, looping sheet preview; clicking it fires the sheet as a particle. */
function galleryTile(name: SpriteSheetName) {
	const theme = getTheme()
	const sheet = spriteSheets[name] as SpriteSheet
	const info  = `${sheet.frames ?? sheet.atlas.columns * sheet.atlas.rows}f · ${sheet.loop ? 'loop' : 'once'}`

	return (
		<UiEntity
			key         = {`tile_${name}`}
			uiTransform = {{
				width        : TILE_WIDTH,
				flexDirection: 'column',
				alignItems   : 'center',
				margin       : { right: 8, bottom: 8 },
			}}
			onMouseDown = {() => fireSheet(sheet)}
		>
			<UiEntity
				key          = {`tile_${name}_chip`}
				uiTransform  = {{
					width         : TILE_WIDTH,
					height        : TILE_WIDTH,
					borderRadius  : 10,
					alignItems    : 'center',
					justifyContent: 'center',
				}}
				uiBackground = {{ color: CHIP_COLOR }}
			>
				<SpriteIcon
					key          = {`tile_${name}_sprite`}
					id           = {`demo-sprite-gallery-${name}`}
					atlas        = {sheet.atlas}
					fps          = {sheet.fps}
					limit        = {sheet.frames}
					loopInterval = {sheet.loop ? 0 : ONE_SHOT_REST}
					width        = {TILE_SPRITE}
					height       = {TILE_SPRITE}
				/>
			</UiEntity>
			<UiEntity
				key         = {`tile_${name}_label`}
				uiTransform = {{ width: TILE_WIDTH, height: TILE_LABEL, flexDirection: 'column', alignItems: 'center' }}
			>
				<UiEntity key={`tile_${name}_name`} uiTransform={{ width: TILE_WIDTH, height: 22 }} uiText={{ value: sheet.label, fontSize: theme.typography.size.small, color: theme.colors.light, textAlign: 'middle-center' }} />
				<UiEntity key={`tile_${name}_info`} uiTransform={{ width: TILE_WIDTH, height: 18 }} uiText={{ value: info, fontSize: Math.round(theme.typography.size.small * 0.8), color: Color4.create(1, 1, 1, 0.55), textAlign: 'middle-center' }} />
			</UiEntity>
		</UiEntity>
	)
}


// MARK: optionCell
/** A playback-option example: sprite on a chip, a short caption underneath. */
function optionCell(
	key    : string,
	sprite : ReactEcs.JSX.Element,
	caption: string,
) {
	const theme = getTheme()
	return (
		<Column key={key} cols={3} alignItems="center" spacing={6}>
			<UiEntity
				key          = {`${key}_chip`}
				uiTransform  = {{ width: OPTION_SIZE + 16, height: OPTION_SIZE + 16, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }}
				uiBackground = {{ color: CHIP_COLOR }}
			>
				{sprite}
			</UiEntity>
			<UiEntity key={`${key}_caption`} uiTransform={{ width: '100%', height: 22 }} uiText={{ value: caption, fontSize: theme.typography.size.small, color: theme.colors.light, textAlign: 'middle-center' }} />
		</Column>
	)
}


// MARK: DemoSpriteIconLayer
/**
 * Demo panel for `SpriteIcon`: a named gallery of every stock effect sheet
 * (shared with UI particles), then the playback options.
 */
export class DemoSpriteIconLayer extends Layer {
	constructor() {
		super({
			id             : 'demo-sprite-icon',
			zone           : ZoneType.Default,
			canBeHidden    : true,
			startHidden    : true,
			showCloseButton: true,
			uiTransform    : {
				width : '52vw',
				height: 'auto',
			},
		})
	}


	// MARK: body
	protected body() {
		const theme = getTheme()

		return [
			<Background key="chrome" />,
			<Column
				key            = "body"
				cols           = {12}
				spacing        = {6}
				alignItems     = "flex-start"
				justifyContent = "flex-start"
				padding        = {{ top: 12, right: 20, bottom: 16, left: 20 }}
			>
				<H2 key="title" value="Sprite Icon" />
				<Text key="intro" value="Animated sprite sheets from spriteSheets. They also drive UI particles: click a sheet to fire it." />

				<SegmentedControl
					key             = "gallery_group"
					id              = "demo_sprite_gallery_group"
					width           = "100%"
					height          = {BUTTON_HEIGHT}
					backgroundColor = {theme.colors.dark}
					value           = {galleryGroup}
					options         = {GROUPS.map((g) => ({ value: g.value, label: g.label }))}
					onSelect        = {(value) => { galleryGroup = String(value) }}
				/>
				<Row key="gallery_row" justifyContent="flex-start" alignItems="flex-start" spacing={0}>
					{groupSheets(galleryGroup).map(galleryTile)}
				</Row>

				<Label key="hdr_options" cols={12} value="Playback options" margin={{ top: 6, bottom: 4 }} />
				<Row key="options" justifyContent="flex-start" alignItems="flex-start" spacing={0}>
					{optionCell('opt_pingpong', (
						<SpriteIcon key="sprite_pingpong" id={ID.pingpong} atlas={spriteSheets.explosionGround.atlas} fps={30} offset={8} limit={36} pingPong width={OPTION_SIZE} height={OPTION_SIZE} />
					), 'Window + ping-pong')}
					{optionCell('opt_interval', (
						<SpriteIcon key="sprite_interval" id={ID.interval} atlas={spriteSheets.impact.atlas} fps={40} limit={spriteSheets.impact.frames} loopInterval={1.5} width={OPTION_SIZE} height={OPTION_SIZE} />
					), 'Pause between loops')}
					{optionCell('opt_hover', (
						<SpriteIcon key="sprite_hover" id={ID.hoverLoop} atlas={spriteSheets.debrisBeam.atlas} fps={29} playing={true} width={OPTION_SIZE} height={OPTION_SIZE} onMouseEnter={() => setPlaying(ID.hoverLoop, false)} onMouseLeave={() => setPlaying(ID.hoverLoop, true)} />
					), 'Hover to pause')}
					{optionCell('opt_click', (
						<SpriteIcon key="sprite_click" id={ID.clickOnce} atlas={spriteSheets.splat.atlas} fps={30} playing={false} looping={false} width={OPTION_SIZE} height={OPTION_SIZE} onMouseDown={() => playOnce(ID.clickOnce)} />
					), 'Click to play once')}
				</Row>
			</Column>,
		]
	}
}

export const demoSpriteIconLayer = new DemoSpriteIconLayer()
