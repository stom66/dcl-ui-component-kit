import { Color4 } from '@dcl/sdk/math'
import ReactEcs from '@dcl/sdk/react-ecs'

import { atlasParticles, Code, Row, UiParticles } from '../../../../ui-component-kit'

import { getPanelOrigin, ParticleDemoLayer, particleButton } from './demo.particles.shared'


// MARK: DemoParticlesBurstsLayer
/** One-shot physics bursts fired from the origin or target markers. */
export class DemoParticlesBurstsLayer extends ParticleDemoLayer {
	constructor() {
		super({
			id         : 'demo-particles-bursts',
			title      : 'Bursts',
			intro      : 'One-shot physics bursts from the Origin. Firework launches its own rocket from the bottom of the screen.',
			markers    : 'origin',
		})
	}


	// MARK: content
	protected content() {
		return [
			<Row key="row_bursts">
				{particleButton('starburst', 'star-formation', 'Starburst', () => { UiParticles.starburst(getPanelOrigin()) })}
				{particleButton('explosion', 'explosion-rays', 'Explosion', () => { UiParticles.explosion(getPanelOrigin()) })}
				{particleButton('firework',  'rocket-flight',  'Firework',  () => { UiParticles.firework() })}
				{particleButton('ring',      'ring',           'Even ring', () => {
					UiParticles.burst({ origin: getPanelOrigin(), count: 20, even: true, gravity: 0, drag: 2.5, lifetime: 1, speed: { min: 520, max: 520 }, size: { min: 28, max: 28 }, uvs: atlasParticles.uv.dot, color: Color4.create(0.4, 0.9, 1, 1), sizeOverLife: { start: 1, end: 0 } })
				})}
			</Row>,
			<Code key="code" value={`UiParticles.starburst(origin)      // cone up, rains down
UiParticles.explosion(origin)      // 360° blast
UiParticles.burst({ origin, count: 20, even: true, gravity: 0 })`} />,
		]
	}
}

export const demoParticlesBurstsLayer = new DemoParticlesBurstsLayer()
