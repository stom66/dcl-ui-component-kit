import { Color4 } from '@dcl/sdk/math'
import ReactEcs, { UiEntity } from '@dcl/sdk/react-ecs'

import { Background, ButtonText, Code, Column, getScreenPoint, getTheme, H2, Label, Layer, playOnce, Row, setPlaying, SpriteIcon, type SpriteSheet, type SpriteSheetName, spriteSheets, Text, UiParticles, ZoneType } from '../../../../ui-component-kit'

import { BUTTON_HEIGHT, iconLabel } from '../particles/demo.particles.shared'


/** Gallery tile and sprite sizes, in px. */
const TILE_WIDTH    = 132
const TILE_SPRITE   = 104
const TILE_LABEL    = 40
const TILES_PER_ROW = 6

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

const GALLERY = Object.keys(spriteSheets) as SpriteSheetName[]


// MARK: chunk
/** Splits `items` into rows of `size`. */
function chunk<T>(
	items: T[],
	size : number,
): T[][] {
	const rows: T[][] = []
	for (let i = 0; i < items.length; i += size) rows.push(items.slice(i, i + size))
	return rows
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
/** A playback-option example: sprite on a chip, code underneath. */
function optionCell(
	key   : string,
	sprite: ReactEcs.JSX.Element,
	code  : string,
) {
	return (
		<Column key={key} cols={3} alignItems="center" spacing={6}>
			<UiEntity
				key          = {`${key}_chip`}
				uiTransform  = {{ width: OPTION_SIZE + 16, height: OPTION_SIZE + 16, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }}
				uiBackground = {{ color: CHIP_COLOR }}
			>
				{sprite}
			</UiEntity>
			<Code key={`${key}_code`} value={code} />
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
		const rows  = chunk(GALLERY, TILES_PER_ROW)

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
				<Text key="intro" value="Animated sprite sheets. Every sheet below lives in spriteSheets and also drives UI particles: click one to fire it." />

				<Label key="hdr_gallery" cols={12} value="Effect sheets  ·  spriteSheets.<name>" margin={{ top: 6, bottom: 4 }} />
				{rows.map((row, i) => (
					<Row key={`gallery_row_${i}`} justifyContent="flex-start" alignItems="flex-start" spacing={0}>
						{row.map(galleryTile)}
					</Row>
				))}
				<Code key="gallery_code" value={`<SpriteIcon id="boom" atlas={spriteSheets.explosion.atlas} fps={spriteSheets.explosion.fps} limit={spriteSheets.explosion.frames} />
UiParticles.effect(spriteSheets.explosion, origin)`} />

				<Label key="hdr_effects" cols={12} value="As particles  ·  UiParticles.effect(sheet, origin)" margin={{ top: 10, bottom: 4 }} />
				<Row key="row_effects">
					<ButtonText key="btn_boom"   id="btn_sprite_effect_boom"   cols="auto" height={BUTTON_HEIGHT} callback={() => { UiParticles.effect(spriteSheets.explosionAerial, getScreenPoint(0.3 + Math.random() * 0.4, 0.4 + Math.random() * 0.2)) }}>{iconLabel('mushroom-cloud', 'Explosion sheet')}</ButtonText>
					<ButtonText key="btn_impact" id="btn_sprite_effect_impact" cols="auto" height={BUTTON_HEIGHT} callback={() => { UiParticles.effect(spriteSheets.impact, getScreenPoint(0.3 + Math.random() * 0.4, 0.4 + Math.random() * 0.2), { size: 320 }) }}>{iconLabel('punch-blast', 'Impact')}</ButtonText>
				</Row>

				<Label key="hdr_options" cols={12} value="Playback: window, ping-pong, pause between loops, hover and click" margin={{ top: 10, bottom: 4 }} />
				<Row key="options" justifyContent="flex-start" alignItems="flex-start" spacing={0}>
					{optionCell('opt_pingpong', (
						<SpriteIcon key="sprite_pingpong" id={ID.pingpong} atlas={spriteSheets.explosion.atlas} fps={24} offset={6} limit={18} pingPong width={OPTION_SIZE} height={OPTION_SIZE} />
					), `offset   = {6}
limit    = {18}
pingPong`)}
					{optionCell('opt_interval', (
						<SpriteIcon key="sprite_interval" id={ID.interval} atlas={spriteSheets.impact.atlas} fps={40} limit={spriteSheets.impact.frames} loopInterval={1.5} width={OPTION_SIZE} height={OPTION_SIZE} />
					), `loopInterval = {1.5}`)}
					{optionCell('opt_hover', (
						<SpriteIcon key="sprite_hover" id={ID.hoverLoop} atlas={spriteSheets.debrisBeam.atlas} fps={29} playing={true} width={OPTION_SIZE} height={OPTION_SIZE} onMouseEnter={() => setPlaying(ID.hoverLoop, false)} onMouseLeave={() => setPlaying(ID.hoverLoop, true)} />
					), `onMouseEnter = {() =>
  setPlaying(id, false)}
onMouseLeave = {() =>
  setPlaying(id, true)}`)}
					{optionCell('opt_click', (
						<SpriteIcon key="sprite_click" id={ID.clickOnce} atlas={spriteSheets.splat.atlas} fps={30} playing={false} looping={false} width={OPTION_SIZE} height={OPTION_SIZE} onMouseDown={() => playOnce(ID.clickOnce)} />
					), `playing     = {false}
looping     = {false}
onMouseDown = {() =>
  playOnce(id)}`)}
				</Row>
				<Text key="footnote" value="Sheets play left to right, top to bottom. Sources: assets/images/ui-component-kit/src/duck-particles.af." fontSize={theme.typography.size.small} />
			</Column>,
		]
	}
}

export const demoSpriteIconLayer = new DemoSpriteIconLayer()
