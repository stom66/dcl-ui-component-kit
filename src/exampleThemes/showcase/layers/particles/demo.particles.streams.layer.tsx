import { Color4 } from '@dcl/sdk/math'
import ReactEcs from '@dcl/sdk/react-ecs'

import { atlasParticles, Code, getTheme, Row, UiParticles } from '../../../../ui-component-kit'

import { getOrigin, getTarget, ParticleDemoLayer, particleButton, randomAim, TARGET_COLOR } from './demo.particles.shared'


/** Gold stars read clearly against any background, so every stream uses them. */
const GOLD_STARS = {
	count    : 18,
	stagger  : 0.035,
	size     : 40,
	uvChoices: [atlasParticles.uv.starburst5, atlasParticles.uv.starburst6],
	colors   : [Color4.create(1, 0.84, 0.25, 1), Color4.create(1, 0.72, 0.15, 1), Color4.create(1, 0.93, 0.55, 1)],
}


// MARK: pulseTarget
/** Small ring pulse on the target marker, used when a stream lands. */
function pulseTarget() {
	UiParticles.explosion(getTarget(), {
		count    : 6,
		speed    : { min: 80, max: 200 },
		size     : { min: 14, max: 24 },
		lifetime : 0.6,
		gravity  : 0,
		drag     : 2,
		uvChoices: [atlasParticles.uv.ring],
		colors   : [TARGET_COLOR],
	})
}


// MARK: steerToTarget
/** Steered stream from the origin to the target, launched in a random direction. */
function steerToTarget() {
	UiParticles.steered({ ...GOLD_STARS, from: getOrigin(), to: getTarget(), aimDeg: randomAim() })
}


// MARK: steerAndPop
/** Steered stream from the origin that pops on the target as each particle lands. */
function steerAndPop() {
	UiParticles.steered({ ...GOLD_STARS, from: getOrigin(), to: getTarget(), aimDeg: randomAim(), onArrive: pulseTarget })
}


// MARK: steerSwarm
/** Three steered streams fired from the origin in different directions, all landing on the target. */
function steerSwarm() {
	const base = randomAim()

	for (const offset of [-120, 0, 120]) {
		UiParticles.steered({
			...GOLD_STARS,
			from       : getOrigin(),
			to         : getTarget(),
			aimDeg     : base + offset,
			coneDeg    : 20,
			count      : 12,
			launchSpeed: { min: 600, max: 1200 },
			steer      : 6,
			size       : 34,
		})
	}
}


// MARK: DemoParticlesStreamsLayer
/** Particles that travel from the Origin marker to the Target marker. */
export class DemoParticlesStreamsLayer extends ParticleDemoLayer {
	constructor() {
		super({
			id         : 'demo-particles-streams',
			title      : 'Streams',
			intro      : 'Particles that travel from the Origin to the Target. Steered streams launch in a random direction, then home in; Path arc follows a fixed curve.',
			markers    : 'targets',
			// Opens on load as the showcase's default panel.
			startHidden: false,
		})
	}


	// MARK: content
	protected content() {
		const theme = getTheme()

		return [
			<Row key="row_streams">
				{particleButton('steered', 'target-arrows', 'Steered',     steerToTarget, theme.colors.primary)}
				{particleButton('corner',  'flying-target', 'Steer + pop', steerAndPop,   theme.colors.primary)}
				{particleButton('swarm',   'missile-swarm', 'Swarm',       steerSwarm,    theme.colors.primary)}
				{particleButton('stream',  'boomerang',     'Path arc',    () => { UiParticles.stream({ ...GOLD_STARS, from: getOrigin(), to: getTarget() }) })}
			</Row>,
			<Code key="code" value={`UiParticles.steered({ from, to, aimDeg, onArrive })  // lives until it arrives
UiParticles.stream({ from, to, duration })          // fixed-time arc`} />,
		]
	}
}

export const demoParticlesStreamsLayer = new DemoParticlesStreamsLayer()
