import ReactEcs from '@dcl/sdk/react-ecs'

import { Code, Row, UiParticles } from '../../../../ui-component-kit'

import { getPanelOrigin, ParticleDemoLayer, particleButton } from './demo.particles.shared'


// MARK: DemoParticlesSmokeLayer
/** Soft smoke clouds: a single puff, a rising plume, or any glyph as the cloud. */
export class DemoParticlesSmokeLayer extends ParticleDemoLayer {
	constructor() {
		super({
			id         : 'demo-particles-smoke',
			title      : 'Smoke',
			intro      : 'Soft clouds that swell, drift up and fade: one puff, a plume over time, or a game-icon glyph as the cloud shape.',
			markers    : 'origin',
		})
	}


	// MARK: content
	protected content() {
		return [
			<Row key="row_smoke">
				{particleButton('smoke', 'smoke-bomb',   'Puff',       () => { UiParticles.smoke(getPanelOrigin()) })}
				{particleButton('plume', 'steam',        'Plume',      () => { UiParticles.smoke(getPanelOrigin(), { duration: 4 }) })}
				{particleButton('glyph', 'fluffy-cloud', 'Glyph puff', () => { UiParticles.smoke(getPanelOrigin(), { gameIcon: 'fluffy-cloud' }) })}
			</Row>,
			<Code key="code" value={`UiParticles.smoke(origin)                       // one puff
UiParticles.smoke(origin, { duration: 4 })      // plume
UiParticles.smoke(origin, { gameIcon: 'fluffy-cloud' })`} />,
		]
	}
}

export const demoParticlesSmokeLayer = new DemoParticlesSmokeLayer()
