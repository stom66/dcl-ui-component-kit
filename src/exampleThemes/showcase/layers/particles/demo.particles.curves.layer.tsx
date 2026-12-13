import { Color4 } from '@dcl/sdk/math'
import ReactEcs from '@dcl/sdk/react-ecs'

import { atlasParticles, Code, Row, type SpawnBurstOpts, UiParticles } from '../../../../ui-component-kit'

import { getPanelOrigin, ParticleDemoLayer, particleButton } from './demo.particles.shared'


/** Rainbow keyframes for the Colour curve: red through violet over the life. */
const RAINBOW: [number, Color4][] = [
	[0,    Color4.create(1.00, 0.20, 0.20, 1)],
	[0.17, Color4.create(1.00, 0.55, 0.10, 1)],
	[0.33, Color4.create(1.00, 0.95, 0.20, 1)],
	[0.5,  Color4.create(0.25, 0.95, 0.35, 1)],
	[0.67, Color4.create(0.25, 0.55, 1.00, 1)],
	[0.83, Color4.create(0.45, 0.25, 0.95, 1)],
	[1,    Color4.create(0.85, 0.35, 1.00, 1)],
]


// MARK: ring
/** An even, gravity-free ring from the panel's origin with the given over-life curves. */
function ring(curves: Partial<SpawnBurstOpts>) {
	UiParticles.burst({
		origin    : getPanelOrigin(),
		count     : 24,
		even      : true,
		lifetime  : 1.6,
		gravity   : 0,
		speed     : { min: 420, max: 420 },
		size      : { min: 40, max: 40 },
		angularVel: { min: -90, max: 90 },
		uvs       : atlasParticles.uv.starburst5,
		...curves,
	})
}


// MARK: DemoParticlesCurvesLayer
/** Over-life curves for size, colour, speed, spin and opacity. */
export class DemoParticlesCurvesLayer extends ParticleDemoLayer {
	constructor() {
		super({
			id         : 'demo-particles-curves',
			title      : 'Curves',
			intro      : 'Over-life curves drive size, colour, opacity, speed and spin from spawn (0) to death (1). Each takes a constant, start / end with an easing, keyframes or a function.',
			markers    : 'origin',
		})
	}


	// MARK: content
	protected content() {
		return [
			<Row key="row_curves">
				{particleButton('keys',   'histogram',     'Keyframes', () => { ring({ sizeOverLife: [[0, 0], [0.5, 1], [0.8, 0.2], [1, 0]] }) })}
				{particleButton('colour', 'paint-brush',   'Colour',    () => { ring({ colorOverLife: RAINBOW }) })}
				{particleButton('ease',   'sands-of-time', 'Ease out',  () => { ring({ speedOverLife: { start: 1, end: 0, easing: 'easeOutQuad' }, opacityOverLife: [[0, 1], [0.7, 1], [1, 0]] }) })}
				{particleButton('spin',   'spinning-top',  'Spin down', () => { ring({ spinOverLife: { start: 6, end: 0 } }) })}
				{particleButton('fn',     'sinusoidal-beam', 'Function', () => { ring({ sizeOverLife: (t) => (0.6 + 0.4 * Math.sin(t * Math.PI * 6)) * (1 - t) }) })}
			</Row>,
			<Code key="code" value={`sizeOverLife   : [[0, 0], [0.5, 1], [0.8, 0.2], [1, 0]]
colorOverLife  : [[0, red], [0.17, orange], [0.33, yellow], [0.5, green], [0.67, blue], [0.83, indigo], [1, violet]]
speedOverLife  : { start: 1, end: 0, easing: 'easeOutQuad' }
spinOverLife   : { start: 6, end: 0 }
sizeOverLife   : (t) => (0.6 + 0.4 * Math.sin(t * Math.PI * 6)) * (1 - t)`} />,
		]
	}
}

export const demoParticlesCurvesLayer = new DemoParticlesCurvesLayer()
