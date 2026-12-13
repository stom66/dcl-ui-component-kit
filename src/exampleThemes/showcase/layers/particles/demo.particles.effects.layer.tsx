import ReactEcs from '@dcl/sdk/react-ecs'

import { Row, spriteSheets, UiParticles } from '../../../../ui-component-kit'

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


// MARK: groundBlast
/** Ground explosion sheet with rubble thrown up from the same spot. */
function groundBlast() {
	const origin = getPanelOrigin()
	UiParticles.effect(spriteSheets.explosionGround, { x: origin.x, y: origin.y - 60 }, { size: 300 })
	UiParticles.debris(origin, { count: 8 })
}


// MARK: stomp
/** Stomp: the side-on stomp sheet plus a dust shockwave along the ground. */
function stomp() {
	const origin = getPanelOrigin()
	UiParticles.effect(spriteSheets.stompSide, origin, { size: 300 })
	UiParticles.effect(spriteSheets.dustShockwaveSide, { x: origin.x, y: origin.y + 40 }, { size: 360 })
}


// MARK: splatSpray
/** Splat sheet at the origin with a few smaller splats flung outward. */
function splatSpray() {
	const origin = getPanelOrigin()
	UiParticles.effect(spriteSheets.splat, origin, { size: 220 })
	UiParticles.burst({
		origin         : origin,
		count          : 5,
		lifetime       : 0.9,
		gravity        : 900,
		speed          : { min: 250, max: 500 },
		coneDeg        : 70,
		aimDeg         : 0,
		size           : { min: 60, max: 100 },
		sheet          : spriteSheets.splat,
		sizeOverLife   : 1,
		opacityOverLife: [[0, 1], [0.8, 1], [1, 0]],
	})
}


// MARK: DemoParticlesEffectsLayer
/** Particles animated by the stock sprite sheets. */
export class DemoParticlesEffectsLayer extends ParticleDemoLayer {
	constructor() {
		super({
			id         : 'demo-particles-effects',
			title      : 'Sprite sheets',
			intro      : 'Particles that animate through a sprite sheet: one-shot effects, and bursts whose particles each play or loop a sheet. Browse every sheet in the Sprite Icon panel.',
			markers    : 'origin',
		})
	}


	// MARK: content
	protected content() {
		return [
			<Row key="row_effects">
				{particleButton('explosion', 'mushroom-cloud', 'Explosion',    () => { UiParticles.effect(spriteSheets.explosionAerial, getPanelOrigin(), { size: 320 }) })}
				{particleButton('impact',    'punch-blast',    'Impact',       () => { UiParticles.effect(spriteSheets.impact, getPanelOrigin(), { size: 300 }) })}
				{particleButton('energy',    'electric',       'Energy burst', () => { UiParticles.effect(spriteSheets.energyBurst, getPanelOrigin(), { size: 300 }) })}
				{particleButton('ground',    'earth-crack',    'Ground blast', groundBlast)}
			</Row>,
			<Row key="row_bursts">
				{particleButton('debris',   'falling-rocks', 'Debris',     () => { UiParticles.debris(getPanelOrigin()) })}
				{particleButton('feathers', 'feather',       'Feathers',   () => { UiParticles.feathers(getPanelOrigin()) })}
				{particleButton('dust',     'dust-cloud',    'Dust burst', dustBurst)}
				{particleButton('stomp',    'boot-stomp',    'Stomp',      stomp)}
				{particleButton('splat',    'splash',        'Splat',      splatSpray)}
			</Row>,
		]
	}
}

export const demoParticlesEffectsLayer = new DemoParticlesEffectsLayer()
