import { Color4 } from '@dcl/sdk/math'
import ReactEcs from '@dcl/sdk/react-ecs'

import { Code, getScreenCenter, Row, UiParticles } from '../../../../ui-component-kit'

import { getPanelOrigin, ParticleDemoLayer, particleButton } from './demo.particles.shared'


// MARK: popScore
/** Pop-up: a random score that punches in at the origin and floats away; big scores go pink. */
function popScore() {
	const points = [10, 25, 50, 100, 250][Math.floor(Math.random() * 5)]
	const origin = getPanelOrigin()

	UiParticles.popup(`+${points}`, origin, points >= 100
		? { fontSize: 72, color: Color4.create(1, 0.4, 0.75, 1) }
		: {})
}


// MARK: popCombo
/** Stacked pop-up: a score with a second, longer-lived banner stacked above it. */
function popCombo() {
	const origin = getPanelOrigin()

	UiParticles.popup('+500', origin, { fontSize: 80, jitter: 0 })
	UiParticles.popup('COMBO!', { x: origin.x, y: origin.y - 90 }, { fontSize: 44, jitter: 0, color: Color4.create(0.4, 0.9, 1, 1), lifetime: 1.6 })
}


// MARK: spitBonus
/** Spit-out: a bonus scales in as it shoots up from the origin, arcs over and falls off the screen. */
function spitBonus() {
	const points = [5, 10, 20, 50][Math.floor(Math.random() * 4)]

	UiParticles.spit(`+${points}`, getPanelOrigin())
}


// MARK: flybyBanner
/** Fly-through: a banner flies in from a random side, pulses and holds at screen centre, then zooms off the other side. */
function flybyBanner() {
	UiParticles.flyby('STRIKE!', getScreenCenter(), {
		fontSize: 96,
		from    : Math.random() < 0.5 ? 'left' : 'right',
		color   : Color4.create(0.4, 0.9, 1, 1),
	})
}


// MARK: riseAndFade
/** Rise and fade: a handful of glyphs drift up from the origin with a gentle sway, fading out. */
function riseAndFade() {
	const origin = getPanelOrigin()

	for (let i = 0; i < 6; i++) {
		UiParticles.text({
			origin  : { x: origin.x + (Math.random() - 0.5) * 60, y: origin.y + 20 },
			gameIcon: 'hearts',
			fontSize: 40 + Math.random() * 24,
			color   : Color4.create(1, 0.35, 0.5, 1),
			vy      : -180 - Math.random() * 120,
			swayAmp : 30,
			swayFreq: 1.2,
			lifetime: 2,
		})
	}
}


// MARK: DemoParticlesTextLayer
/** Floating text and icon-glyph particles: score popups and drifting glyphs. */
export class DemoParticlesTextLayer extends ParticleDemoLayer {
	constructor() {
		super({
			id         : 'demo-particles-text',
			title      : 'Text and glyphs',
			intro      : 'Text particles from the Origin: a single pop-up, a stacked pop-up, text spat out that falls off the screen, a banner that flies through the centre, and glyphs that rise and fade. Any string or icon glyph works.',
			markers    : 'origin',
		})
	}


	// MARK: content
	protected content() {
		return [
			<Row key="row_text">
				{particleButton('score',  'trophy',         'Pop-up',         popScore)}
				{particleButton('combo',  'lightning-trio', 'Stacked pop-up', popCombo)}
			</Row>,
			<Row key="row_text_motion">
				{particleButton('spit',   'fountain',       'Spit out',       spitBonus)}
				{particleButton('flyby',  'fast-arrow',     'Fly-through',    flybyBanner)}
				{particleButton('hearts', 'hearts',         'Rise and fade',  riseAndFade)}
			</Row>,
			<Code key="code" value={`UiParticles.popup('+50', origin, { fontSize: 72 })                   // pop-up
UiParticles.popup('COMBO!', above, { lifetime: 1.6 })               // stack a second
UiParticles.spit('+10', origin, { rise: 240 })                      // spat up, falls off screen
UiParticles.flyby('STRIKE!', center, { from: 'left', hold: 1 })     // fly in, pulse, hold, zoom off
UiParticles.text({ origin, gameIcon: 'hearts', vy: -200, swayAmp: 30 })  // rise and fade`} />,
		]
	}
}

export const demoParticlesTextLayer = new DemoParticlesTextLayer()
