import ReactEcs from '@dcl/sdk/react-ecs'

import { Code, getScreenPoint, Row, UiParticles } from '../../../../ui-component-kit'

import { ParticleDemoLayer, particleButton } from './demo.particles.shared'


// MARK: DemoParticlesAmbientLayer
/** Screen-wide ambient presets: snow, firework shows and confetti cannons. */
export class DemoParticlesAmbientLayer extends ParticleDemoLayer {
	constructor() {
		super({
			id         : 'demo-particles-ambient',
			title      : 'Ambient',
			intro      : 'Screen-wide effects that need no origin: falling snow, a firework show and confetti cannons.',
			markers    : 'none',
		})
	}


	// MARK: content
	protected content() {
		return [
			<Row key="row_snow">
				{particleButton('snow',     'snowflake-1', 'Snow',     () => { UiParticles.snow({ duration: 6 }) })}
				{particleButton('blizzard', 'snowing',     'Blizzard', () => { UiParticles.snow({ duration: 4, rate: 60, size: { min: 10, max: 22 } }) })}
			</Row>,
			<Row key="row_celebrate">
				{particleButton('fireworks', 'firework-rocket', 'Fireworks',     () => { UiParticles.fireworks(5, 2) })}
				{particleButton('confetti',  'party-popper',    'Confetti',      () => { UiParticles.confetti() })}
				{particleButton('cannon',    'cannon',          'Centre cannon', () => { UiParticles.confetti(getScreenPoint(0.5, 1)) })}
			</Row>,
			<Code key="code" value={`UiParticles.snow({ duration: 6, rate: 14 })
UiParticles.fireworks(5, 2)        // five shells over two seconds
UiParticles.confetti(origin?)      // no origin = both bottom corners`} />,
		]
	}
}

export const demoParticlesAmbientLayer = new DemoParticlesAmbientLayer()
