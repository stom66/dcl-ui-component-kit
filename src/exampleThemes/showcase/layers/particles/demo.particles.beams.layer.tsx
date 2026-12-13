import { engine } from '@dcl/sdk/ecs'
import { Color4 } from '@dcl/sdk/math'
import ReactEcs from '@dcl/sdk/react-ecs'

import { atlasParticles, type BeamStyle, Column, getTheme, Label, Layer, Row, SegmentedControl, Text, Toggle, UiBeam, UiParticles, type Vec2, ZoneType } from '../../../../ui-component-kit'

import { BUTTON_HEIGHT, getOrigin, getTarget, ParticleDemoLayer, particleButton } from './demo.particles.shared'


/** Glow colour per style; every beam also gets a thinner white core on top. */
const STYLE_COLORS: Record<BeamStyle, Color4> = {
	taper    : Color4.create(1, 0.75, 0.25, 1),
	laser    : Color4.create(1, 0.25, 0.35, 1),
	comet    : Color4.create(0.4, 0.85, 1, 1),
	lightning: Color4.create(0.55, 0.65, 1, 1),
}

/** Thickness choices in px. Lightning uses double, since its texture leaves room for the bolt to wander. */
const WIDTHS = [16, 32, 56]

/** Fan targets: points above and below the Target ring, as offsets in px. */
const FAN_OFFSETS = [-300, -200, -100, 100, 200, 300]

/** Sweep radius around the Target ring, and its speed in radians per second. */
const SWEEP_RADIUS = 160
const SWEEP_SPEED  = 1.6

/** Zap length in seconds. */
const ZAP_TIME = 0.6


/** Demo state shared by the panel buttons and the beam overlay. */
const beamDemo = {
	style  : 'laser' as BeamStyle,
	width  : 32,
	sweep  : false,
	fan    : false,
	angle  : 0,
	zap    : 0,
}


// MARK: beamEnd
/** Where the main beam ends this frame: the Target ring, or a point circling it while sweeping. */
function beamEnd(): Vec2 {
	const target = getTarget()
	if (!beamDemo.sweep) return target
	return {
		x: target.x + Math.cos(beamDemo.angle) * SWEEP_RADIUS,
		y: target.y + Math.sin(beamDemo.angle) * SWEEP_RADIUS,
	}
}


// MARK: zap
/** Lightning flash from Origin to Target that fades out, with a spark burst where it lands. */
function zap() {
	beamDemo.zap = ZAP_TIME
	UiParticles.explosion(getTarget(), {
		count    : 14,
		speed    : { min: 200, max: 520 },
		size     : { min: 14, max: 28 },
		lifetime : 0.5,
		gravity  : 400,
		uvChoices: [atlasParticles.uv.twinkle, atlasParticles.uv.glow],
		colors   : [STYLE_COLORS.lightning, Color4.White()],
	})
}


// MARK: beamPair
/** One beam drawn twice: a coloured glow, then a thinner white core over it. */
function beamPair(
	id     : string,
	from   : Vec2,
	to     : Vec2,
	style  : BeamStyle,
	width  : number,
	opacity: number = 1,
) {
	return [
		<UiBeam key={`${id}_glow`} id={`${id}_glow`} from={from} to={to} style={style} thickness={width} color={STYLE_COLORS[style]} opacity={opacity} />,
		<UiBeam key={`${id}_core`} id={`${id}_core`} from={from} to={to} style={style} thickness={width * 0.45} color={Color4.White()} opacity={opacity * 0.9} />,
	]
}


// MARK: DemoParticlesBeamsLayer
/** Beams between the Origin and Target rings: stock styles, widths, a sweep, a fan and a lightning zap. */
export class DemoParticlesBeamsLayer extends ParticleDemoLayer {
	constructor() {
		super({
			id     : 'demo-particles-beams',
			title  : 'Beams',
			intro  : 'UiBeam draws a textured line between two points at any angle from one UI entity: the texture is mapped onto the line with an affine UV quad. Tapers and caps come from the texture.',
			markers: 'targets',
		})
	}


	// MARK: styleButton
	/** Picks a stock beam style; the current one is highlighted. */
	private styleButton(
		style: BeamStyle,
		icon : string,
		label: string,
	) {
		const theme = getTheme()
		return particleButton(`beam_${style}`, icon, label, () => { beamDemo.style = style }, beamDemo.style === style ? theme.colors.primary : undefined)
	}


	// MARK: optionToggle
	/** A labelled toggle for one demo option. */
	private optionToggle(
		key     : string,
		label   : string,
		value   : boolean,
		onChange: (next: boolean) => void,
	) {
		return (
			<Column key={`col_${key}`} cols={2} alignItems="flex-start" justifyContent="center">
				<Row key={`row_${key}`} alignItems="center" spacing={8}>
					<Toggle key={`toggle_${key}`} id={`demo_beams_${key}`} value={value} onChange={onChange} />
					<Text key={`label_${key}`} value={label} width="auto" textWrap="nowrap" />
				</Row>
			</Column>
		)
	}


	// MARK: content
	protected content() {
		const theme = getTheme()

		return [
			<Label key="hdr_continuous" cols={12} value="Continuous" />,
			<Row key="row_styles">
				{this.styleButton('taper',     'zigzag-leaf',   'Taper')}
				{this.styleButton('laser',     'laser-blast',   'Laser')}
				{this.styleButton('comet',     'ray-gun',       'Comet')}
				{this.styleButton('lightning', 'lightning-arc', 'Lightning')}
			</Row>,
			<Row key="row_options" alignItems="center">
				<Column key="col_width" cols={7} justifyContent="center">
					<Row key="row_width" alignItems="center" spacing={8}>
						<Text key="label_width" value="Width" width="auto" textWrap="nowrap" />
						<SegmentedControl
							key             = "width"
							id              = "demo_beams_width"
							width           = "100%"
							height          = {BUTTON_HEIGHT}
							backgroundColor = {theme.colors.dark}
							value           = {beamDemo.width}
							options         = {WIDTHS.map((w) => ({ value: w, label: `${w}px` }))}
							onSelect        = {(value) => { beamDemo.width = Number(value) }}
						/>
					</Row>
				</Column>
				{this.optionToggle('sweep', 'Sweep', beamDemo.sweep, (next) => { beamDemo.sweep = next })}
				{this.optionToggle('fan',   'Fan',   beamDemo.fan,   (next) => { beamDemo.fan = next })}
			</Row>,
			<Label key="hdr_oneshots" cols={12} value="One-shots" />,
			<Row key="row_oneshots">
				{particleButton('beam_zap', 'lightning-arc', 'Zap', zap)}
			</Row>,
		]
	}
}


export const demoParticlesBeamsLayer = new DemoParticlesBeamsLayer()


// MARK: DemoBeamsOverlayLayer
/**
 * Full-screen overlay that draws the Beams panel's beams in screen pixels,
 * above the panels, while that panel is open. Never takes pointer input.
 */
export class DemoBeamsOverlayLayer extends Layer {
	constructor() {
		super({
			id         : 'demo-beams-overlay',
			zone       : ZoneType.FullScreen,
			canBeHidden: false,
			zIndex     : 3950,
			uiTransform: {
				flexDirection : 'column',
				justifyContent: 'flex-start',
				alignItems    : 'flex-start',
				borderWidth   : 0,
				pointerFilter : 'none',
			},
		})

		engine.addSystem((dt: number) => {
			this.tick(dt)
		})
	}


	// MARK: tick
	/** Advances the sweep and the zap fade. */
	tick(dt: number): void {
		if (beamDemo.sweep) beamDemo.angle = (beamDemo.angle + SWEEP_SPEED * dt) % (Math.PI * 2)
		if (beamDemo.zap > 0) beamDemo.zap = Math.max(0, beamDemo.zap - dt)
	}


	// MARK: body
	protected body() {
		if (demoParticlesBeamsLayer.visibility.isHidden) return []

		const origin = getOrigin()
		const target = getTarget()
		const style  = beamDemo.style
		const width  = beamDemo.width * (style === 'lightning' ? 2 : 1)
		const nodes  = [...beamPair('beam_main', origin, beamEnd(), style, width)]

		if (beamDemo.fan) {
			FAN_OFFSETS.forEach((offset, i) => {
				nodes.push(...beamPair(`beam_fan_${i}`, origin, { x: target.x, y: target.y + offset }, style, width * 0.6, 0.7))
			})
		}
		if (beamDemo.zap > 0) {
			nodes.push(...beamPair('beam_zap', origin, target, 'lightning', 120, beamDemo.zap / ZAP_TIME))
		}

		return nodes
	}
}

export const demoBeamsOverlayLayer = new DemoBeamsOverlayLayer()
