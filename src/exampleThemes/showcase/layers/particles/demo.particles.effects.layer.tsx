import ReactEcs from '@dcl/sdk/react-ecs'

import { Code, Row, spriteSheets, UiParticles } from '../../../../ui-component-kit'

import { getPanelOrigin, ParticleDemoLayer, particleButton } from './demo.particles.shared'


// MARK: dustBurst
/** A burst whose particles each play the dust-puff sheet once. */
function dustBurst() {
	UiParticles.burst({
		origin         : getPanelOrigin(),
		count          : 6,
		lifetime       : 1.2,
		gravity        : 0,
		drag           : 1.5,
		speed          : { min: 60, max: 180 },
		size           : { min: 120, max: 180 },
		sheet          : spriteSheets.dustPuff,
		sizeOverLife   : 1,
		opacityOverLife: [[0, 1], [0.7, 1], [1, 0]],
	})
}


// MARK: DemoParticlesEffectsLayer
/** Particles animated by the stock sprite sheets. */
export class DemoParticlesEffectsLayer extends ParticleDemoLayer {
	constructor() {
		super({
			id         : 'demo-particles-effects',
			title      : 'Sprite sheets',
			intro      : 'Particles that animate through a sprite sheet: once over their life, or looping. Browse every sheet in the Sprite Icon panel.',
			markers    : 'origin',
		})
	}


	// MARK: content
	protected content() {
		return [
			<Row key="row_effects">
				{particleButton('debris',   'falling-rocks', 'Debris',     () => { UiParticles.debris(getPanelOrigin()) })}
				{particleButton('feathers', 'feather',       'Feathers',   () => { UiParticles.feathers(getPanelOrigin()) })}
				{particleButton('dust',     'dust-cloud',    'Dust burst', dustBurst)}
			</Row>,
			<Code key="code" value={`UiParticles.debris(origin)    // tumbling looped sheets, random pick per particle
UiParticles.feathers(origin)
UiParticles.burst({ origin, sheet: spriteSheets.dustPuff, sizeOverLife: 1 })`} />,
		]
	}
}

export const demoParticlesEffectsLayer = new DemoParticlesEffectsLayer()
