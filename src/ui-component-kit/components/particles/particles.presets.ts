import { Color4 } from '@dcl/sdk/math'

import { atlasParticles, spriteSheets } from '../../atlases'
import { resolveFontAwesomeIcon, resolveGameIcon } from '../../fonts'
import { readVirtualCanvasDimensions } from '../../utils/sizing'
import { easingFunctions } from '../../utils/tweens'
import { resolveEasing } from './particles.curves'
import type { ParticleSim } from './particles.sim'
import type { ConfettiOpts, EffectOpts, ParticleSheet, SmokeOpts, SnowOpts, SpawnBurstOpts, SpawnSteeredOpts, SpawnStreamOpts, SpawnTextOpts, TextFlybyOpts, TextPopupOpts, TextSpitOpts, Vec2 } from './particles.types'


/** Bright party palette used by bursts and fireworks. */
export const PARTICLE_COLORS_PARTY: Color4[] = [
	Color4.create(1.00, 0.85, 0.25, 1),
	Color4.create(1.00, 0.45, 0.20, 1),
	Color4.create(1.00, 0.35, 0.65, 1),
	Color4.create(0.40, 0.75, 1.00, 1),
	Color4.create(0.55, 0.35, 1.00, 1),
	Color4.create(0.35, 1.00, 0.65, 1),
	Color4.create(1.00, 1.00, 1.00, 1),
]

/** Stock starburst, flare, twinkle and diamond cells, for sparkly bursts. */
export const PARTICLE_UVS_SPARKLE: number[][] = [
	atlasParticles.uv.starburst5,
	atlasParticles.uv.starburst6,
	atlasParticles.uv.flare,
	atlasParticles.uv.twinkle,
	atlasParticles.uv.diamond,
]

/** Paper rectangles and curled ribbons. */
export const PARTICLE_UVS_CONFETTI: number[][] = [
	atlasParticles.uv.confetti,
	atlasParticles.uv.confetti,
	atlasParticles.uv.ribbon,
]

/** Soft greys for smoke. */
export const PARTICLE_COLORS_SMOKE: Color4[] = [
	Color4.create(0.85, 0.85, 0.88, 0.75),
	Color4.create(0.70, 0.70, 0.74, 0.70),
	Color4.create(0.55, 0.55, 0.60, 0.65),
	Color4.create(0.95, 0.95, 0.95, 0.60),
]

/** Default popup tint: warm gold. */
const POPUP_COLOR = Color4.create(1, 0.86, 0.3, 1)

/** Firework rocket head and its spark trail. */
const ROCKET_COLOR       = Color4.create(1, 0.95, 0.8, 1)
const ROCKET_TRAIL_COLOR = Color4.create(1, 0.7, 0.3, 0.9)


// MARK: getScreenPoint
/**
 * Point on the virtual canvas from fractions: `getScreenPoint(0.5, 0.5)` is
 * the centre, `(1, 0)` the top-right corner. Works on desktop and mobile.
 */
export function getScreenPoint(
	x: number,
	y: number,
): Vec2 {
	const canvas = readVirtualCanvasDimensions()
	return {
		x: canvas.width  * x,
		y: canvas.height * y,
	}
}


// MARK: getScreenCenter
/** Centre of the virtual canvas. */
export function getScreenCenter(): Vec2 {
	return getScreenPoint(0.5, 0.5)
}


// MARK: emitStarburst
/**
 * Celebration burst from `origin` (default: screen centre). Particles shoot
 * up and outward in a cone, then rain down under heavy gravity.
 */
export function emitStarburst(
	sim   : ParticleSim,
	origin: Vec2 = getScreenCenter(),
	opts? : Partial<SpawnBurstOpts>,
): number {
	return sim.spawnBurst({
		count     : 50,
		lifetime  : 1.8,
		gravity   : 5120,
		speed     : { min: 800, max: 2048 },
		coneDeg   : 45,
		aimDeg    : 0,
		size      : { min: 28, max: 56 },
		angularVel: { min: -220, max: 220 },
		colors    : PARTICLE_COLORS_PARTY,
		uvChoices : PARTICLE_UVS_SPARKLE,
		drag      : 0.75,
		...opts,
		origin    : origin,
	})
}


// MARK: emitExplosion
/** Omnidirectional blast at `origin` that falls under gravity. */
export function emitExplosion(
	sim   : ParticleSim,
	origin: Vec2 = getScreenCenter(),
	opts? : Partial<SpawnBurstOpts>,
): number {
	return sim.spawnBurst({
		count     : 28,
		lifetime  : 1.5,
		gravity   : 850,
		speed     : { min: 200, max: 480 },
		size      : { min: 22, max: 48 },
		angularVel: { min: -260, max: 260 },
		colors    : PARTICLE_COLORS_PARTY,
		uvChoices : PARTICLE_UVS_SPARKLE,
		drag      : 0.18,
		...opts,
		origin    : origin,
	})
}


// MARK: emitFirework
/**
 * A firework: a small rocket streaks up from `origin` (default: bottom of the
 * screen, random x) leaving a spark trail, slows near the top and bursts into
 * an even ring of stars. The stars fly out fast, brake hard, shrink and fade
 * where they are rather than raining down. `burst` overrides the ring.
 */
export function emitFirework(
	sim    : ParticleSim,
	origin?: Vec2,
	burst? : Partial<SpawnBurstOpts>,
): boolean {
	const canvas  = readVirtualCanvasDimensions()
	const o       = origin ?? {
		x: canvas.width * (0.2 + Math.random() * 0.6),
		y: canvas.height + 10,
	}
	// Climb to 15-40% from the top: v0 = sqrt(2gh), burning out just before the apex.
	const apexY   = canvas.height * (0.15 + Math.random() * 0.25)
	const gravity = 1800
	const climb   = Math.max(80, o.y - apexY)
	const v0      = Math.sqrt(2 * gravity * climb)
	const flight  = (v0 / gravity) * 0.92
	// One or two colours per shell, like a real firework.
	const main    = PARTICLE_COLORS_PARTY[Math.floor(Math.random() * PARTICLE_COLORS_PARTY.length)]
	const accent  = Math.random() < 0.5 ? main : PARTICLE_COLORS_PARTY[Math.floor(Math.random() * PARTICLE_COLORS_PARTY.length)]

	return sim.spawnOne({
		origin    : o,
		vx        : (Math.random() - 0.5) * 80,
		vy        : -v0,
		gravity   : gravity,
		lifetime  : flight,
		size      : 14,
		color     : ROCKET_COLOR,
		uvs       : atlasParticles.uv.dot,
		fade      : false,
		scaleFrom : 1,
		scaleTo   : 1,
		trail     : {
			interval: 0.016,
			lifetime: 0.35,
			size    : 12,
			color   : ROCKET_TRAIL_COLOR,
			uvs     : atlasParticles.uv.glow,
			drift   : 25,
			gravity : 120,
		},
		onExpire  : (at) => {
			// Brief flash at the break point.
			sim.spawnOne({
				origin     : at,
				size       : 150,
				lifetime   : 0.3,
				color      : Color4.create(main.r, main.g, main.b, 0.8),
				uvs        : atlasParticles.uv.glow,
				scaleFrom  : 0.3,
				scaleTo    : 1,
				scaleEasing: easingFunctions.easeOutQuad,
			})
			sim.spawnBurst({
				origin     : at,
				count      : 36,
				even       : true,
				lifetime   : 1.1,
				gravity    : 40,
				speed      : { min: 560, max: 640 },
				drag       : 3.2,
				size       : { min: 18, max: 24 },
				angularVel : { min: 0, max: 0 },
				colors     : [main, main, accent],
				uvChoices  : [atlasParticles.uv.glow, atlasParticles.uv.dot],
				scaleFrom  : 1,
				scaleTo    : 0,
				scaleEasing: easingFunctions.easeInQuad,
				...burst,
			})
			// Slower inner ring of white sparkles.
			sim.spawnBurst({
				origin     : at,
				count      : 14,
				even       : true,
				lifetime   : 0.9,
				gravity    : 40,
				speed      : { min: 240, max: 300 },
				drag       : 3.2,
				size       : { min: 16, max: 22 },
				angularVel : { min: -180, max: 180 },
				color      : Color4.create(1, 1, 1, 1),
				uvChoices  : [atlasParticles.uv.twinkle],
				scaleFrom  : 1,
				scaleTo    : 0,
				scaleEasing: easingFunctions.easeInQuad,
			})
		},
	})
}


// MARK: emitFireworks
/** Several fireworks launched one after another across `duration` seconds. */
export function emitFireworks(
	sim     : ParticleSim,
	count   : number = 5,
	duration: number = 2,
): void {
	sim.scheduleEmitter(count, duration, () => {
		emitFirework(sim)
	})
}


// MARK: emitSnow
/**
 * Gentle snowfall across the top of the screen: light gravity, drift and
 * side-to-side sway.
 */
export function emitSnow(
	sim : ParticleSim,
	opts: SnowOpts = {},
): void {
	const duration = opts.duration ?? 4
	const rate     = opts.rate ?? 14
	const total    = Math.max(1, Math.round(duration * rate))
	const sizeMin  = opts.size?.min ?? 16
	const sizeMax  = opts.size?.max ?? 34
	const uvs      = opts.uvChoices ?? (opts.uvs ? [opts.uvs] : [atlasParticles.uv.snowflake, atlasParticles.uv.snowflake, atlasParticles.uv.glow])
	const colors   = opts.colors ?? [opts.color ?? Color4.create(1, 1, 1, 0.9)]

	sim.scheduleEmitter(total, duration, () => {
		const canvas = readVirtualCanvasDimensions()
		sim.spawnOne({
			origin     : {
				x: Math.random() * canvas.width,
				y: -20 - Math.random() * 40,
			},
			vx         : (Math.random() - 0.5) * 30,
			vy         : 40 + Math.random() * 50,
			gravity    : 35 + Math.random() * 40,
			lifetime   : 6 + Math.random() * 3,
			size       : sizeMin + Math.random() * (sizeMax - sizeMin),
			angularVel : (Math.random() - 0.5) * 40,
			angleDeg   : Math.random() * 360,
			color      : colors[Math.floor(Math.random() * colors.length)],
			uvs        : uvs[Math.floor(Math.random() * uvs.length)],
			src        : opts.src,
			drag       : 0.05,
			swayAmp    : 25 + Math.random() * 35,
			swayFreq   : 0.35 + Math.random() * 0.45,
		})
	})
}


// MARK: emitSteered
/**
 * Steered stream: particles launch from `from` in direction `aimDeg` and are
 * pulled into `to` by a steering force, each on its own path. Defaults fly
 * from the screen centre, out to the left, and curl into the top-right.
 */
export function emitSteered(
	sim : ParticleSim,
	opts: Partial<SpawnSteeredOpts> = {},
): void {
	sim.spawnSteered({
		count       : 10,
		stagger     : 0.05,
		lifetime    : 1.25,
		launchSpeed : { min: 1024, max: 2048 },
		aimDeg      : -75,
		coneDeg     : 5,
		seekSpeed   : 2000,
		steer       : 9,
		arriveRadius: 4,
		scalePeak   : 1.2,
		size        : 48,
		uvChoices   : PARTICLE_UVS_SPARKLE,
		colors      : PARTICLE_COLORS_PARTY,
		angularVel  : { min: -60, max: 60 },
		...opts,
		from        : opts.from ?? getScreenCenter(),
		to          : opts.to ?? getScreenPoint(0.92, 0.08),
	})
}


// MARK: emitStream
/**
 * Path stream: particles arc from `from` to `to` with a fixed flight time.
 * Defaults fly from the screen centre to the top-right.
 */
export function emitStream(
	sim : ParticleSim,
	opts: Partial<SpawnStreamOpts> = {},
): void {
	sim.spawnStream({
		count     : 12,
		duration  : 0.85,
		stagger   : 0.05,
		arcSpread : 160,
		size      : 40,
		uvChoices : PARTICLE_UVS_SPARKLE,
		colors    : PARTICLE_COLORS_PARTY,
		...opts,
		from      : opts.from ?? getScreenCenter(),
		to        : opts.to ?? getScreenPoint(0.92, 0.08),
	})
}


// MARK: resolveParticleGlyph
/**
 * Turns `icon` (Font Awesome) or `gameIcon` (game-icons.net) into the
 * `text` + `fontSrc` pair a text particle draws. `gameIcon` wins. Returns the
 * options unchanged when neither is set or the name is unknown.
 */
export function resolveParticleGlyph(opts: SpawnTextOpts): SpawnTextOpts {
	if (opts.gameIcon) {
		const game = resolveGameIcon(opts.gameIcon)
		if (game) return { ...opts, text: game.glyph, fontSrc: game.fontSrc }
		console.error(`UiParticles: resolveParticleGlyph: unknown game icon "${opts.gameIcon}"`)
	}
	if (opts.icon) {
		const fa = resolveFontAwesomeIcon(opts.icon)
		if (fa) return { ...opts, text: fa.glyph, fontSrc: fa.fontSrc }
		console.error(`UiParticles: resolveParticleGlyph: unknown icon "${opts.icon}"`)
	}
	return opts
}


// MARK: emitText
/** Spawns one text or glyph particle, resolving `icon` / `gameIcon` first. */
export function emitText(
	sim : ParticleSim,
	opts: SpawnTextOpts,
): boolean {
	return sim.spawnText(resolveParticleGlyph(opts))
}


// MARK: emitTextPopup
/**
 * Floating score / damage text at `origin` (default: screen centre): pops in
 * with an overshoot, rises `rise` px and slows to a hang, then fades.
 */
export function emitTextPopup(
	sim   : ParticleSim,
	text  : string,
	origin: Vec2 = getScreenCenter(),
	opts  : TextPopupOpts = {},
): boolean {
	const jitter   = opts.jitter ?? 24
	const rise     = opts.rise ?? 120
	const lifetime = opts.lifetime ?? 1.3
	const drag     = opts.drag ?? 3.5
	// With linear drag the text travels about vy / drag before it hangs.
	const vy       = -rise * drag

	return emitText(sim, {
		fontSize   : 56,
		color      : POPUP_COLOR,
		shadow     : true,
		scaleFrom  : 0.4,
		scaleTo    : 1,
		scaleSpan  : 0.22,
		scaleEasing: easingFunctions.easeOutBack,
		vx         : (Math.random() - 0.5) * 40,
		...opts,
		vy         : opts.vy ?? vy,
		drag       : drag,
		lifetime   : lifetime,
		text       : text,
		origin     : {
			x: origin.x + (Math.random() - 0.5) * 2 * jitter,
			y: origin.y,
		},
	})
}


// MARK: emitTextSpit
/**
 * Text spat out of `origin` (default: screen centre): scales in fast as it
 * shoots up `rise` px with a hard ease-out, hangs at the peak for `hang`
 * seconds, then drops with a hard ease-in until it is off the bottom of the
 * screen.
 */
export function emitTextSpit(
	sim   : ParticleSim,
	text  : string,
	origin: Vec2 = getScreenCenter(),
	opts  : TextSpitOpts = {},
): boolean {
	const canvas   = readVirtualCanvasDimensions()
	const jitter   = opts.jitter ?? 12
	const rise     = Math.max(1, opts.rise ?? 240)
	const spread   = opts.spread ?? 160
	const fontSize = opts.fontSize ?? 56
	const popIn    = opts.popIn ?? 0.14
	const riseTime = Math.max(0.01, opts.riseTime ?? 0.3)
	const hang     = Math.max(0, opts.hang ?? 0.12)
	const fallTime = Math.max(0.01, opts.fallTime ?? 0.45)
	const riseEase = resolveEasing(opts.riseEasing ?? 'easeOutQuint')
	const fallEase = resolveEasing(opts.fallEasing ?? 'easeInQuart')
	const lifetime = riseTime + hang + fallTime
	// Fall from the peak to a full line below the bottom edge.
	const drop     = Math.max(0, canvas.height + fontSize - (origin.y - rise))
	const tPeak    = riseTime / lifetime
	const tFall    = (riseTime + hang) / lifetime

	const yOverLife = (t: number): number => {
		if (t < tPeak) return -rise * riseEase(t / tPeak)
		if (t < tFall) return -rise
		return -rise + drop * fallEase((t - tFall) / Math.max(0.0001, 1 - tFall))
	}

	return emitText(sim, {
		fontSize   : fontSize,
		color      : POPUP_COLOR,
		shadow     : true,
		fade       : false,
		scaleFrom  : 0.2,
		scaleTo    : 1,
		scaleSpan  : Math.min(1, popIn / lifetime),
		scaleEasing: easingFunctions.easeOutBack,
		vx         : (Math.random() - 0.5) * 2 * spread,
		drag       : 1.5,
		...opts,
		lifetime   : lifetime,
		yOverLife  : yOverLife,
		text       : text,
		origin     : {
			x: origin.x + (Math.random() - 0.5) * 2 * jitter,
			y: origin.y,
		},
	})
}


// MARK: emitTextFlyby
/**
 * Fly-through banner: enters from off one side of the screen, lands on
 * `origin` (default: screen centre) with a large pulse, holds, then shrinks
 * and zooms off the other side.
 */
export function emitTextFlyby(
	sim   : ParticleSim,
	text  : string,
	origin: Vec2 = getScreenCenter(),
	opts  : TextFlybyOpts = {},
): boolean {
	const canvas     = readVirtualCanvasDimensions()
	const dir        = opts.from === 'right' ? -1 : 1
	const flyIn      = Math.max(0.01, opts.flyIn ?? 0.35)
	const pulse      = Math.max(0, opts.pulse ?? 0.3)
	const hold       = Math.max(0, opts.hold ?? 1)
	const flyOut     = Math.max(0.01, opts.flyOut ?? 0.4)
	const pulseScale = opts.pulseScale ?? 1.45
	const exitScale  = opts.exitScale ?? 0.45
	const lifetime   = flyIn + pulse + hold + flyOut
	// Phase boundaries as fractions of the life.
	const tLand      = flyIn / lifetime
	const tPulse     = (flyIn + pulse) / lifetime
	const tLeave     = (flyIn + pulse + hold) / lifetime
	// Start and finish far enough off-screen that half the text box is hidden too.
	const offLeft    = -(origin.x + canvas.width * 0.5)
	const offRight   = canvas.width - origin.x + canvas.width * 0.5
	const enterX     = dir > 0 ? offLeft : offRight
	const exitX      = dir > 0 ? offRight : offLeft

	const xOverLife = (t: number): number => {
		if (t < tLand) return enterX * (1 - easingFunctions.easeOutCubic(t / tLand))
		if (t < tLeave) return 0
		return exitX * easingFunctions.easeInCubic((t - tLeave) / Math.max(0.0001, 1 - tLeave))
	}
	const sizeOverLife = (t: number): number => {
		if (t < tLand) return 0.8 + 0.2 * (t / tLand)
		if (t < tPulse) {
			// Up to the peak fast, settle back to 1 with a soft overshoot.
			const u = (t - tLand) / Math.max(0.0001, tPulse - tLand)
			return u < 0.35
				? 1 + (pulseScale - 1) * easingFunctions.easeOutQuad(u / 0.35)
				: pulseScale + (1 - pulseScale) * easingFunctions.easeOutBack((u - 0.35) / 0.65)
		}
		if (t < tLeave) return 1
		return 1 + (exitScale - 1) * easingFunctions.easeOutQuad((t - tLeave) / Math.max(0.0001, 1 - tLeave))
	}

	return emitText(sim, {
		fontSize       : 72,
		color          : POPUP_COLOR,
		shadow         : true,
		opacityOverLife: 1,
		...opts,
		vx             : 0,
		vy             : 0,
		gravity        : 0,
		lifetime       : lifetime,
		xOverLife      : xOverLife,
		sizeOverLife   : sizeOverLife,
		text           : text,
		origin         : origin,
	})
}


// MARK: emitSmoke
/**
 * Smoke at `origin` (default: lower middle of the screen). Puffs push
 * outward, drift up, swell and fade. Uses the `smoke` sprite unless `icon` /
 * `gameIcon` asks for an icon-font glyph. Set `duration` for a continuous
 * plume instead of one puff.
 */
export function emitSmoke(
	sim    : ParticleSim,
	origin?: Vec2,
	opts   : SmokeOpts = {},
): void {
	const canvas   = readVirtualCanvasDimensions()
	const o        = origin ?? { x: canvas.width * 0.5, y: canvas.height * 0.7 }
	const count    = opts.count ?? 10
	const duration = opts.duration ?? 0
	const rate     = opts.rate ?? 8
	const colors   = opts.colors ?? PARTICLE_COLORS_SMOKE
	const sizeMin  = opts.size?.min ?? 56
	const sizeMax  = opts.size?.max ?? 110
	const speedMin = opts.speed?.min ?? 40
	const speedMax = opts.speed?.max ?? 160
	const lift     = opts.lift ?? 60
	const lifetime = opts.lifetime ?? 2.2
	const grow     = opts.grow ?? 1.8
	const useGlyph = opts.icon !== undefined || opts.gameIcon !== undefined
	const glyph    = useGlyph
		? resolveParticleGlyph({ origin: o, icon: opts.icon, gameIcon: opts.gameIcon })
		: undefined

	const spawnCloud = () => {
		const rad    = Math.random() * Math.PI * 2
		const spd    = speedMin + Math.random() * (speedMax - speedMin)
		const common = {
			origin     : {
				x: o.x + (Math.random() - 0.5) * 30,
				y: o.y + (Math.random() - 0.5) * 20,
			},
			color      : colors[Math.floor(Math.random() * colors.length)],
			vx         : Math.cos(rad) * spd,
			// Bias upward so the puff billows rather than spreading flat.
			vy         : Math.sin(rad) * spd * 0.6 - spd * 0.4,
			gravity    : -lift,
			drag       : 1.6,
			lifetime   : lifetime * (0.8 + Math.random() * 0.4),
			swayAmp    : 15 + Math.random() * 20,
			swayFreq   : 0.3 + Math.random() * 0.3,
			scaleFrom  : 0.5,
			scaleTo    : grow,
			scaleEasing: easingFunctions.easeOutQuad,
			fadeIn     : 0.12,
		}
		const size = sizeMin + Math.random() * (sizeMax - sizeMin)

		if (glyph) {
			sim.spawnText({ ...common, text: glyph.text, fontSrc: glyph.fontSrc, fontSize: size })
		} else {
			sim.spawnOne({ ...common, uvs: atlasParticles.uv.smoke, size: size, angleDeg: Math.random() * 360, angularVel: (Math.random() - 0.5) * 30 })
		}
	}

	if (duration > 0) {
		sim.scheduleEmitter(Math.max(1, Math.round(duration * rate)), duration, spawnCloud)
		return
	}
	for (let i = 0; i < count; i++) spawnCloud()
}


// MARK: emitConfetti
/**
 * Confetti cannon from `origin`, aimed up; pieces tumble and flutter down.
 * With no `origin`, fires two cannons from the bottom corners toward the
 * middle. Returns how many pieces spawned.
 */
export function emitConfetti(
	sim    : ParticleSim,
	origin?: Vec2,
	opts   : ConfettiOpts = {},
): number {
	const base: SpawnBurstOpts = {
		origin    : getScreenCenter(),
		count     : 36,
		lifetime  : 2.8,
		gravity   : 700,
		speed     : { min: 700, max: 1300 },
		coneDeg   : 18,
		aimDeg    : 0,
		size      : { min: 18, max: 30 },
		angularVel: { min: -540, max: 540 },
		colors    : PARTICLE_COLORS_PARTY,
		uvChoices : PARTICLE_UVS_CONFETTI,
		drag      : 1.6,
		swayAmp   : 60,
		swayFreq  : 1.2,
		...opts,
	}

	if (origin) return sim.spawnBurst({ ...base, origin: origin })

	const half = Math.ceil((base.count ?? 36) / 2)
	return sim.spawnBurst({ ...base, count: half, aimDeg: opts.aimDeg ?? 25, origin: getScreenPoint(0.03, 1) })
		+ sim.spawnBurst({ ...base, count: half, aimDeg: -(opts.aimDeg ?? 25), origin: getScreenPoint(0.97, 1) })
}


/** The four tumbling debris sheets, for mixed rubble. */
export const PARTICLE_SHEETS_DEBRIS: ParticleSheet[] = [
	spriteSheets.debrisBlock,
	spriteSheets.debrisSlab,
	spriteSheets.debrisWedge,
	spriteSheets.debrisBeam,
]


// MARK: emitEffect
/**
 * Plays one sprite sheet (e.g. `spriteSheets.explosion`) at `origin`
 * (default: screen centre). One-shots last `frames / fps` seconds unless
 * `lifetime` is set, so the whole animation plays once; loops last 2 s.
 * Size and opacity hold steady because the sheets animate their own growth
 * and fade; pass `sizeOverLife` / `opacityOverLife` to change that.
 */
export function emitEffect(
	sim   : ParticleSim,
	sheet : ParticleSheet,
	origin: Vec2 = getScreenCenter(),
	opts  : EffectOpts = {},
): boolean {
	const frames   = sheet.frames ?? sheet.atlas.columns * sheet.atlas.rows
	const lifetime = opts.lifetime ?? (sheet.loop ? 2 : frames / Math.max(1, sheet.fps ?? 30))

	return sim.spawnOne({
		size           : 256,
		fade           : false,
		sizeOverLife   : 1,
		opacityOverLife: 1,
		...opts,
		lifetime       : lifetime,
		sheet          : sheet,
		origin         : origin,
	})
}


// MARK: emitDebris
/**
 * Rubble kicked up from `origin` (default: lower middle of the screen):
 * tumbling debris sheets thrown up in a cone that fall under gravity and
 * fade just before they die. Returns how many chunks spawned.
 */
export function emitDebris(
	sim    : ParticleSim,
	origin?: Vec2,
	opts   : Partial<Omit<SpawnBurstOpts, 'origin'>> = {},
): number {
	return sim.spawnBurst({
		count          : 10,
		lifetime       : 1.6,
		gravity        : 1800,
		speed          : { min: 500, max: 1000 },
		coneDeg        : 50,
		aimDeg         : 0,
		size           : { min: 40, max: 80 },
		drag           : 0.3,
		sheetChoices   : PARTICLE_SHEETS_DEBRIS,
		sizeOverLife   : 1,
		opacityOverLife: [[0, 1], [0.8, 1], [1, 0]],
		...opts,
		origin         : origin ?? getScreenPoint(0.5, 0.8),
	})
}


// MARK: emitFeathers
/**
 * Feathers puffed out from `origin` (default: screen centre): a quick burst,
 * then a slow flutter down with sway while each feather loops its poses.
 * Returns how many feathers spawned.
 */
export function emitFeathers(
	sim    : ParticleSim,
	origin?: Vec2,
	opts   : Partial<Omit<SpawnBurstOpts, 'origin'>> = {},
): number {
	return sim.spawnBurst({
		count          : 14,
		lifetime       : 2.6,
		gravity        : 160,
		speed          : { min: 250, max: 650 },
		size           : { min: 36, max: 64 },
		drag           : 2.6,
		swayAmp        : 70,
		swayFreq       : 0.8,
		sheet          : spriteSheets.feathers,
		sizeOverLife   : [[0, 0.4], [0.12, 1], [1, 1]],
		opacityOverLife: [[0, 1], [0.75, 1], [1, 0]],
		...opts,
		origin         : origin ?? getScreenCenter(),
	})
}
