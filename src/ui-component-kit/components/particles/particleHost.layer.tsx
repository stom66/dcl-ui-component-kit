import { engine } from '@dcl/sdk/ecs'
import { getPlatform, isMobile } from '@dcl/sdk/platform'
import ReactEcs, { UiEntity } from '@dcl/sdk/react-ecs'

import { Icon } from '../icons'
import { Layer } from '../layers'
import { ZoneType } from '../zones/zone.presets'
import { emitConfetti, emitDebris, emitEffect, emitExplosion, emitFeathers, emitFirework, emitFireworks, emitSmoke, emitSnow, emitStarburst, emitSteered, emitStream, emitText, emitTextFlyby, emitTextPopup, emitTextSpit } from './particles.presets'
import { PARTICLE_POOL_SIZE, PARTICLE_TEXT_BOX_WIDTH, PARTICLE_TEXT_POOL_SIZE, ParticleSim } from './particles.sim'
import type { ConfettiOpts, EffectOpts, ParticleSheet, SmokeOpts, SnowOpts, SpawnBurstOpts, SpawnSteeredOpts, SpawnStreamOpts, SpawnTextOpts, TextFlybyOpts, TextPopupOpts, TextSpitOpts, Vec2 } from './particles.types'


export type ParticleHostLayerOptions = {
	/** Layer id. Defaults to `'particle-host'`. */
	id?          : string
	/** Most sprite particles alive at once. Defaults to 160. */
	poolSize?    : number
	/** Most text / glyph particles (popups, smoke) alive at once. Defaults to 32. */
	textPoolSize?: number
	/** Stacking order. Defaults to 4000 (under toasts at 5000). */
	zIndex?      : number
	/**
	 * Run on mobile too. Defaults to `false`: every particle is a UI entity
	 * updated each frame, which is costly on phones. While disabled, the pool
	 * is not mounted and spawn calls do nothing.
	 */
	mobile?      : boolean
}


// MARK: ParticleHostLayer
/**
 * Always-mounted full-screen overlay that draws pooled UI particles. Every
 * pool slot stays mounted (`display: 'none'` while idle) so React-ECS does not
 * create and destroy entities as particles come and go. It never takes
 * pointer input. Add `particleHostLayer` to `SetupUiComponentKit({ layers })`
 * and spawn through `UiParticles`.
 */
export class ParticleHostLayer extends Layer {
	readonly sim    : ParticleSim
	private  mobile : boolean

	constructor(options: ParticleHostLayerOptions = {}) {
		super({
			id         : options.id ?? 'particle-host',
			zone       : ZoneType.FullScreen,
			canBeHidden: false,
			zIndex     : options.zIndex ?? 4000,
			uiTransform: {
				flexDirection : 'column',
				justifyContent: 'flex-start',
				alignItems    : 'flex-start',
				borderWidth   : 0,
				pointerFilter : 'none',
			},
		})

		this.sim    = new ParticleSim(
			options.poolSize ?? PARTICLE_POOL_SIZE,
			options.textPoolSize ?? PARTICLE_TEXT_POOL_SIZE,
		)
		this.mobile = options.mobile ?? false

		engine.addSystem((dt: number) => {
			if (!this.isEnabled()) return
			this.sim.tick(dt)
		})
	}


	// MARK: isEnabled
	/**
	 * True when particles run on this client. Until `getPlatform()` resolves,
	 * `isMobile()` reads false everywhere, so unknown counts as disabled
	 * unless mobile is allowed.
	 */
	isEnabled(): boolean {
		if (this.mobile) return true
		if (getPlatform() === null) return false
		return !isMobile()
	}


	// MARK: setMobileEnabled
	/** Allows (or stops) particles on mobile clients at runtime. */
	setMobileEnabled(enabled: boolean): void {
		this.mobile = enabled
		if (!this.isEnabled()) this.sim.clear()
	}


	// MARK: clear
	/** Removes all live particles and pending emitters. */
	clear(): void {
		this.sim.clear()
	}


	// MARK: body
	protected body() {
		if (!this.isEnabled()) return []

		const nodes: ReactEcs.JSX.Element[] = []

		for (let i = 0; i < this.sim.pool.length; i++) {
			const p = this.sim.pool[i]

			nodes.push(
				<Icon
					key           = {`particle_${i}`}
					src           = {p.src}
					uvs           = {p.baseUvs}
					rotate        = {p.renderRotate}
					width         = {p.renderSize}
					height        = {p.renderSize}
					iconColor     = {p.renderTint}
					positionType  = "absolute"
					position      = {p.renderPos}
					display       = {p.alive ? 'flex' : 'none'}
					pointerFilter = "none"
				/>,
			)
		}

		// Text slots render as a shadow + text pair. Glyphs (smoke clouds) use the
		// same path with an icon font in `fontSrc`.
		for (let i = 0; i < this.sim.textPool.length; i++) {
			const p    = this.sim.textPool[i]
			const show = p.alive ? 'flex' : 'none'

			nodes.push(
				<UiEntity
					key         = {`particle_text_shadow_${i}`}
					uiTransform = {{
						width        : PARTICLE_TEXT_BOX_WIDTH,
						height       : p.renderSize,
						positionType : 'absolute',
						position     : p.renderShPos,
						display      : p.alive && p.shadow ? 'flex' : 'none',
						pointerFilter: 'none',
					}}
					uiText      = {{
						value    : p.text,
						fontSize : p.renderFont,
						font     : p.font,
						fontSrc  : p.fontSrc,
						color    : p.renderShadow,
						textAlign: 'middle-center',
					}}
				/>,
				<UiEntity
					key         = {`particle_text_${i}`}
					uiTransform = {{
						width        : PARTICLE_TEXT_BOX_WIDTH,
						height       : p.renderSize,
						positionType : 'absolute',
						position     : p.renderPos,
						display      : show,
						pointerFilter: 'none',
					}}
					uiText      = {{
						value    : p.text,
						fontSize : p.renderFont,
						font     : p.font,
						fontSrc  : p.fontSrc,
						color    : p.renderTint,
						textAlign: 'middle-center',
					}}
				/>,
			)
		}

		return [
			<UiEntity
				key         = "particles_root"
				uiTransform = {{
					width        : '100%',
					height       : '100%',
					positionType : 'absolute',
					position     : { top: 0, right: 0, bottom: 0, left: 0 },
					pointerFilter: 'none',
				}}
			>
				{nodes}
			</UiEntity>,
		]
	}
}


export const particleHostLayer = new ParticleHostLayer()


// MARK: whenEnabled
/** Runs `fn` against the default host's sim when particles are enabled. */
function whenEnabled<T>(
	fn      : (sim: ParticleSim) => T,
	fallback: T,
): T {
	if (!particleHostLayer.isEnabled()) return fallback
	return fn(particleHostLayer.sim)
}


// MARK: UiParticles
/**
 * Spawn API for the default `particleHostLayer`. Positions are virtual-canvas
 * pixels; use `getScreenPoint(x, y)` with 0–1 fractions to stay
 * resolution-independent. Every call is a no-op while particles are disabled
 * (mobile, by default).
 */
export const UiParticles = {
	/** Celebration cone that shoots up and rains down. */
	starburst  : (origin?: Vec2, opts?: Partial<SpawnBurstOpts>) => whenEnabled(sim => emitStarburst(sim, origin, opts), 0),
	/** 360° blast at `origin`. */
	explosion  : (origin?: Vec2, opts?: Partial<SpawnBurstOpts>) => whenEnabled(sim => emitExplosion(sim, origin, opts), 0),
	/** One rising shell that bursts at its peak. */
	firework   : (origin?: Vec2, burst?: Partial<SpawnBurstOpts>) => whenEnabled(sim => emitFirework(sim, origin, burst), false),
	/** `count` fireworks spread over `duration` seconds. */
	fireworks  : (count?: number, duration?: number) => whenEnabled(sim => emitFireworks(sim, count, duration), undefined),
	/** Timed snowfall from the top of the screen. */
	snow       : (opts?: SnowOpts) => whenEnabled(sim => emitSnow(sim, opts), undefined),
	/** Launch, then steer into a target — each particle on its own path. */
	steered    : (opts?: Partial<SpawnSteeredOpts>) => whenEnabled(sim => emitSteered(sim, opts), undefined),
	/** Arc from one point to another with a fixed flight time. */
	stream     : (opts?: Partial<SpawnStreamOpts>) => whenEnabled(sim => emitStream(sim, opts), undefined),
	/** Floating score / damage text that pops, rises and fades. */
	popup      : (text: string, origin?: Vec2, opts?: TextPopupOpts) => whenEnabled(sim => emitTextPopup(sim, text, origin, opts), false),
	/** Text spat up out of `origin` that arcs over and falls off the screen. */
	spit       : (text: string, origin?: Vec2, opts?: TextSpitOpts) => whenEnabled(sim => emitTextSpit(sim, text, origin, opts), false),
	/** Banner that flies in from one side, pulses and holds at `origin`, then zooms off the other side. */
	flyby      : (text: string, origin?: Vec2, opts?: TextFlybyOpts) => whenEnabled(sim => emitTextFlyby(sim, text, origin, opts), false),
	/** Confetti cannon at `origin`, or two from the bottom corners. */
	confetti   : (origin?: Vec2, opts?: ConfettiOpts) => whenEnabled(sim => emitConfetti(sim, origin, opts), 0),
	/** Smoke puff (or plume with `duration`); sprite by default, glyph with `icon`. */
	smoke      : (origin?: Vec2, opts?: SmokeOpts) => whenEnabled(sim => emitSmoke(sim, origin, opts), undefined),
	/** Plays one sprite sheet (e.g. `spriteSheets.explosion`) at `origin`. */
	effect     : (sheet: ParticleSheet, origin?: Vec2, opts?: EffectOpts) => whenEnabled(sim => emitEffect(sim, sheet, origin, opts), false),
	/** Tumbling rubble thrown up from `origin` that falls under gravity. */
	debris     : (origin?: Vec2, opts?: Partial<Omit<SpawnBurstOpts, 'origin'>>) => whenEnabled(sim => emitDebris(sim, origin, opts), 0),
	/** Feathers puffed out from `origin` that flutter down. */
	feathers   : (origin?: Vec2, opts?: Partial<Omit<SpawnBurstOpts, 'origin'>>) => whenEnabled(sim => emitFeathers(sim, origin, opts), 0),
	/** Raw text or icon-glyph particle. */
	text       : (opts: SpawnTextOpts) => whenEnabled(sim => emitText(sim, opts), false),
	/** Raw burst with no preset defaults beyond the sim's own. */
	burst      : (opts: SpawnBurstOpts) => whenEnabled(sim => sim.spawnBurst(opts), 0),
	/** Number of particles alive right now. */
	activeCount: () => particleHostLayer.sim.activeCount(),
	/** Removes all live particles and pending emitters. */
	clear      : () => particleHostLayer.clear(),
}
