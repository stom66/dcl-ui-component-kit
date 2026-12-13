import { Color4 } from '@dcl/sdk/math'

import { atlasParticles } from '../../atlases'
import { easingFunctions, type EasingFn } from '../../utils/tweens'
import { getSpriteFrameUvs } from '../icons/spriteIcon'
import { compileColorCurve, compileCurve } from './particles.curves'
import type { ParticleLifeCurve, ParticleLifeCurves, ParticleLook, ParticleOffsetCurves, ParticleSheet, ParticleState, SpawnBurstOpts, SpawnParticleOpts, SpawnSteeredOpts, SpawnStreamOpts, SpawnTextOpts, Vec2 } from './particles.types'


/** Default pool size: the most sprite particles alive at once. */
export const PARTICLE_POOL_SIZE = 160

/** Default text pool size: the most text / glyph particles alive at once. */
export const PARTICLE_TEXT_POOL_SIZE = 32

/** Fixed width of a text particle's box; text is centred inside it. */
export const PARTICLE_TEXT_BOX_WIDTH = 800

/** Drop-shadow offset for text particles, in px. */
const TEXT_SHADOW_OFFSET = 3

const DEFAULT_SRC = atlasParticles.source
const DEFAULT_UVS = atlasParticles.uv.starburst5
const WHITE       = Color4.create(1, 1, 1, 1)

/** Delayed or repeating spawn job (staggered streams, snowfall). */
type PendingSpawn = {
	remaining : number
	interval  : number
	elapsed   : number
	spawn     : () => void
}


// MARK: randRange
/** Random float in `[min, max]`. */
function randRange(
	min: number,
	max: number,
): number {
	return min + Math.random() * (max - min)
}


// MARK: pick
/** Picks a random element from a non-empty array. */
function pick<T>(
	items: T[],
): T {
	return items[Math.floor(Math.random() * items.length)]
}


// MARK: pickColor
/** Resolves `colors` (random) → `color` → white. */
function pickColor(look: ParticleLook): Color4 {
	if (look.colors && look.colors.length > 0) return pick(look.colors)
	return look.color ?? WHITE
}


// MARK: pickUvs
/** Resolves `uvChoices` (random) → `uvs` → stock 5-point starburst. */
function pickUvs(look: ParticleLook): number[] {
	if (look.uvChoices && look.uvChoices.length > 0) return pick(look.uvChoices)
	return look.uvs ?? DEFAULT_UVS
}


// MARK: pickSheet
/** Resolves `sheetChoices` (random) → `sheet` → none. */
function pickSheet(look: ParticleLook): ParticleSheet | undefined {
	if (look.sheetChoices && look.sheetChoices.length > 0) return pick(look.sheetChoices)
	return look.sheet
}


// MARK: lifeProgress
/** Particle age as 0 (spawn) to 1 (death); path and steered particles use their travel progress. */
function lifeProgress(p: ParticleState): number {
	if (p.mode === 'path' || p.mode === 'steered') return Math.max(0, Math.min(1, p.pathT))
	return p.maxLife > 0 ? Math.max(0, Math.min(1, 1 - (p.life / p.maxLife))) : 1
}


// MARK: bezier2
/** Quadratic Bezier point at `t` in `[0, 1]`. */
function bezier2(
	ax: number,
	ay: number,
	bx: number,
	by: number,
	cx: number,
	cy: number,
	t : number,
): Vec2 {
	const u  = 1 - t
	const uu = u * u
	const tt = t * t
	return {
		x: uu * ax + 2 * u * t * bx + tt * cx,
		y: uu * ay + 2 * u * t * by + tt * cy,
	}
}


/** Steered particles shrink out over this many px before reaching the target. */
const STEER_APPROACH_PX = 140

/** Steered particles that still have not arrived after this many lifetimes snap to the target. */
const STEER_MAX_LIFETIMES = 3


// MARK: scaleEnvelope
/** Scale rises from near zero to `peak` at mid-flight, then falls back. */
function scaleEnvelope(
	t   : number,
	peak: number,
): number {
	const envelope = t < 0.5 ? t * 2 : (1 - t) * 2
	return Math.max(0.05, peak * envelope)
}


// MARK: ParticleSim
/**
 * Fixed-size particle pool simulated in virtual-canvas pixels. Allocation
 * never grows: when every slot is alive, new spawns are dropped. Call
 * {@link tick} once per frame (`ParticleHostLayer` does this for you).
 */
export class ParticleSim {
	readonly pool     : ParticleState[] = []
	readonly textPool : ParticleState[] = []

	private pending: PendingSpawn[] = []

	constructor(
		size    : number = PARTICLE_POOL_SIZE,
		textSize: number = PARTICLE_TEXT_POOL_SIZE,
	) {
		for (let i = 0; i < size; i++) {
			this.pool.push(this.makeEmpty())
		}
		for (let i = 0; i < textSize; i++) {
			this.textPool.push(this.makeEmpty())
		}
	}


	// MARK: makeEmpty
	/** Allocates a blank inactive slot. */
	private makeEmpty(): ParticleState {
		return {
			alive        : false,
			mode         : 'physics',
			x            : 0,
			y            : 0,
			vx           : 0,
			vy           : 0,
			gravity      : 0,
			drag         : 0,
			angleDeg     : 0,
			angularVel   : 0,
			baseSize     : 32,
			scale        : 1,
			opacity      : 1,
			fade         : true,
			color        : WHITE,
			life         : 0,
			maxLife      : 1,
			src          : DEFAULT_SRC,
			baseUvs      : DEFAULT_UVS,
			swayAmp      : 0,
			swayFreq     : 0,
			swayPhase    : 0,
			pathFromX    : 0,
			pathFromY    : 0,
			pathCtrlX    : 0,
			pathCtrlY    : 0,
			pathToX      : 0,
			pathToY      : 0,
			pathT        : 0,
			pathDuration : 1,
			pathEasing   : undefined,
			scalePeak    : 1,
			seekSpeed    : 0,
			steerRate    : 0,
			arriveRadius : 24,
			onExpire     : undefined,
			trail        : undefined,
			trailTimer   : 0,
			originX      : 0,
			originY      : 0,
			xCurve       : undefined,
			yCurve       : undefined,
			sizeCurve    : undefined,
			opacityCurve : undefined,
			colorCurve   : undefined,
			speedCurve   : undefined,
			spinCurve    : undefined,
			liveColor    : { r: 1, g: 1, b: 1, a: 1 },
			sheetColumns : 1,
			sheetRows    : 1,
			sheetFrames  : 0,
			sheetLoop    : false,
			sheetFps     : 0,
			sheetStart   : 0,
			sheetFrame   : 0,
			onArrive     : undefined,
			arriveIndex  : 0,
			scaleFrom    : 1,
			scaleTo      : 0.65,
			scaleSpan    : 1,
			scaleEasing  : undefined,
			fadeIn       : 0,
			text         : '',
			font         : 'sans-serif',
			fontSrc      : undefined,
			shadow       : false,
			renderTint   : { r: 1, g: 1, b: 1, a: 0 },
			renderPos    : { top: 0, left: 0 },
			renderSize   : 1,
			renderRotate : 0,
			renderFont   : 1,
			renderShadow : { r: 0, g: 0, b: 0, a: 0 },
			renderShPos  : { top: 0, left: 0 },
		}
	}


	// MARK: clear
	/** Kills every live particle and drops pending emitters. */
	clear(): void {
		for (const p of this.pool) {
			p.alive    = false
			p.onExpire = undefined
			p.onArrive = undefined
			p.trail    = undefined
		}
		for (const p of this.textPool) {
			p.alive = false
		}
		this.pending.length = 0
	}


	// MARK: activeCount
	/** Number of currently alive particles (sprite and text pools). */
	activeCount(): number {
		let n = 0
		for (const p of this.pool) {
			if (p.alive) n++
		}
		for (const p of this.textPool) {
			if (p.alive) n++
		}
		return n
	}


	// MARK: hasWork
	/** True while any particle is alive or a spawn job is pending. */
	hasWork(): boolean {
		return this.pending.length > 0 || this.activeCount() > 0
	}


	// MARK: alloc
	/** Returns the next free slot, or `undefined` when the pool is full. */
	private alloc(pool: ParticleState[] = this.pool): ParticleState | undefined {
		for (const p of pool) {
			if (!p.alive) return p
		}
		return undefined
	}


	// MARK: spawnOne
	/** Spawns a single physics particle. Returns false if the pool is full. */
	spawnOne(opts: SpawnParticleOpts): boolean {
		const p = this.alloc()
		if (!p) return false

		const lifetime = opts.lifetime ?? 1.5

		p.alive       = true
		p.mode        = 'physics'
		p.x           = opts.origin.x
		p.y           = opts.origin.y
		p.vx          = opts.vx ?? 0
		p.vy          = opts.vy ?? 0
		p.gravity     = opts.gravity ?? 0
		p.drag        = opts.drag ?? 0
		p.angleDeg    = opts.angleDeg ?? 0
		p.angularVel  = opts.angularVel ?? 0
		p.baseSize    = opts.size ?? 32
		p.scale       = 1
		p.opacity     = 1
		p.fade        = opts.fade ?? true
		p.color       = opts.color ?? WHITE
		p.life        = lifetime
		p.maxLife     = lifetime
		p.src         = opts.src ?? DEFAULT_SRC
		p.baseUvs     = opts.uvs ?? DEFAULT_UVS
		p.swayAmp     = opts.swayAmp ?? 0
		p.swayFreq    = opts.swayFreq ?? 0
		p.swayPhase   = Math.random() * Math.PI * 2
		p.pathT       = 0
		p.pathEasing  = undefined
		p.onExpire    = opts.onExpire
		p.onArrive    = undefined
		p.trail       = opts.trail
		p.trailTimer  = 0
		p.originX     = opts.origin.x
		p.originY     = opts.origin.y
		this.applyLifeCurve(p, opts)
		this.initExtras(p, opts, opts)
		this.applyOffsetCurves(p)
		this.tickLifeCurve(p)
		this.syncRender(p)

		return true
	}


	// MARK: spawnText
	/**
	 * Spawns one text particle (a string, or a glyph when the caller has
	 * resolved `icon` / `gameIcon` into `text` + `fontSrc`). Returns false if
	 * the text pool is full.
	 */
	spawnText(opts: SpawnTextOpts): boolean {
		const p = this.alloc(this.textPool)
		if (!p) return false

		const lifetime = opts.lifetime ?? 1.2

		p.alive      = true
		p.mode       = 'physics'
		p.x          = opts.origin.x
		p.y          = opts.origin.y
		p.vx         = opts.vx ?? 0
		p.vy         = opts.vy ?? 0
		p.gravity    = opts.gravity ?? 0
		p.drag       = opts.drag ?? 0
		p.angleDeg   = 0
		p.angularVel = 0
		p.baseSize   = opts.fontSize ?? 48
		p.scale      = 1
		p.opacity    = 1
		p.fade       = opts.fade ?? true
		p.color      = pickColor(opts)
		p.life       = lifetime
		p.maxLife    = lifetime
		p.swayAmp    = opts.swayAmp ?? 0
		p.swayFreq   = opts.swayFreq ?? 0
		p.swayPhase  = Math.random() * Math.PI * 2
		p.pathT      = 0
		p.pathEasing = undefined
		p.onExpire   = undefined
		p.onArrive   = undefined
		p.text       = opts.text ?? ''
		p.font       = opts.font ?? 'sans-serif'
		p.fontSrc    = opts.fontSrc
		p.shadow     = opts.shadow ?? false
		p.originX    = opts.origin.x
		p.originY    = opts.origin.y
		this.applyLifeCurve(p, opts)
		this.initExtras(p, undefined, opts)
		this.applyOffsetCurves(p)
		this.tickLifeCurve(p)
		this.syncRender(p)

		return true
	}


	// MARK: applyLifeCurve
	/** Copies scale / fade-in curve options onto a physics slot. */
	private applyLifeCurve(
		p    : ParticleState,
		curve: ParticleLifeCurve,
	): void {
		p.scaleFrom   = curve.scaleFrom ?? 1
		p.scaleTo     = curve.scaleTo ?? 0.65
		p.scaleSpan   = curve.scaleSpan ?? 1
		p.scaleEasing = curve.scaleEasing
		p.fadeIn      = curve.fadeIn ?? 0
	}


	// MARK: initExtras
	/**
	 * Sets the live tint, sprite-sheet animation and compiled over-life curves
	 * for a freshly spawned slot. Call after `color`, `src` and `baseUvs` are set.
	 */
	private initExtras(
		p     : ParticleState,
		look  : ParticleLook | undefined,
		curves: ParticleLifeCurves & ParticleOffsetCurves,
	): void {
		p.liveColor.r = p.color.r
		p.liveColor.g = p.color.g
		p.liveColor.b = p.color.b
		p.liveColor.a = p.color.a

		p.sizeCurve    = compileCurve(curves.sizeOverLife)
		p.opacityCurve = compileCurve(curves.opacityOverLife)
		p.colorCurve   = compileColorCurve(curves.colorOverLife)
		p.speedCurve   = compileCurve(curves.speedOverLife)
		p.spinCurve    = compileCurve(curves.spinOverLife)
		p.xCurve       = compileCurve(curves.xOverLife)
		p.yCurve       = compileCurve(curves.yOverLife)

		const sheet = look ? pickSheet(look) : undefined
		if (!sheet) {
			p.sheetFrames = 0
			return
		}

		const columns = sheet.atlas.columns
		const rows    = sheet.atlas.rows
		const total   = columns * rows
		const frames  = Math.max(1, Math.min(total, Math.floor(sheet.frames ?? total)))
		const loop    = sheet.loop ?? false

		p.src          = sheet.atlas.source
		p.sheetColumns = columns
		p.sheetRows    = rows
		p.sheetFrames  = frames
		p.sheetLoop    = loop
		p.sheetFps     = Math.max(0, sheet.fps ?? 0)
		p.sheetStart   = loop && sheet.randomStart !== false ? Math.floor(Math.random() * frames) : 0
		p.sheetFrame   = p.sheetStart
		p.baseUvs      = getSpriteFrameUvs(p.sheetStart, columns, rows)
	}


	// MARK: applyOffsetCurves
	/** Places a physics particle on its offset curves (if any) for its current age. */
	private applyOffsetCurves(p: ParticleState): void {
		if (!p.xCurve && !p.yCurve) return
		const t = lifeProgress(p)
		if (p.xCurve) p.x = p.originX + p.xCurve(t)
		if (p.yCurve) p.y = p.originY + p.yCurve(t)
	}


	// MARK: tickSheet
	/**
	 * Advances sprite-sheet animation. One-shots spread their frames across
	 * the life; loops run at `fps` (or one cycle per life) from `sheetStart`.
	 */
	private tickSheet(
		p: ParticleState,
		t: number,
	): void {
		const frames = p.sheetFrames
		let frame: number

		if (p.sheetLoop) {
			const elapsed = t * p.maxLife
			const fps     = p.sheetFps > 0 ? p.sheetFps : frames / Math.max(0.001, p.maxLife)
			frame         = (p.sheetStart + Math.floor(elapsed * fps)) % frames
		} else {
			frame = Math.min(frames - 1, Math.floor(t * frames))
		}

		if (frame !== p.sheetFrame) {
			p.sheetFrame = frame
			p.baseUvs    = getSpriteFrameUvs(frame, p.sheetColumns, p.sheetRows)
		}
	}


	// MARK: spawnBurst
	/** Spawns a physics burst. Returns how many particles were allocated. */
	spawnBurst(opts: SpawnBurstOpts): number {
		const count    = opts.count ?? 24
		const lifetime = opts.lifetime ?? 1.6
		const gravity  = opts.gravity ?? 900
		const speedMin = opts.speed?.min ?? 280
		const speedMax = opts.speed?.max ?? 520
		const sizeMin  = opts.size?.min ?? 20
		const sizeMax  = opts.size?.max ?? 48
		const angMin   = opts.angularVel?.min ?? -180
		const angMax   = opts.angularVel?.max ?? 180
		const drag     = opts.drag ?? 0.15
		const aimDeg   = opts.aimDeg ?? 0
		const coneDeg  = opts.coneDeg

		const even      = opts.even ?? false
		// Random rotation so even rings do not always line up the same way.
		const ringPhase = Math.random() * 360

		let spawned = 0
		for (let i = 0; i < count; i++) {
			let dirDeg: number
			if (even) {
				dirDeg = coneDeg === undefined
					? ringPhase + (i / count) * 360
					: aimDeg - coneDeg + ((i + 0.5) / count) * coneDeg * 2
			} else {
				dirDeg = coneDeg === undefined
					? Math.random() * 360
					: aimDeg + randRange(-coneDeg, coneDeg)
			}
			// 0° = up (−Y), clockwise positive
			const rad = (dirDeg - 90) * Math.PI / 180
			const spd = randRange(speedMin, speedMax)

			const ok = this.spawnOne({
				origin     : opts.origin,
				vx         : Math.cos(rad) * spd,
				vy         : Math.sin(rad) * spd,
				gravity    : gravity,
				lifetime   : lifetime * randRange(0.75, 1.15),
				size       : randRange(sizeMin, sizeMax),
				angularVel : randRange(angMin, angMax),
				angleDeg   : Math.random() * 360,
				color      : pickColor(opts),
				uvs        : pickUvs(opts),
				src        : opts.src,
				sheet      : pickSheet(opts),
				drag       : drag,
				swayAmp    : opts.swayAmp,
				swayFreq   : opts.swayFreq,
				trail      : opts.trail,
				onExpire   : opts.onExpire,
				scaleFrom  : opts.scaleFrom,
				scaleTo    : opts.scaleTo,
				scaleSpan  : opts.scaleSpan,
				scaleEasing    : opts.scaleEasing,
				fadeIn         : opts.fadeIn,
				sizeOverLife   : opts.sizeOverLife,
				opacityOverLife: opts.opacityOverLife,
				colorOverLife  : opts.colorOverLife,
				speedOverLife  : opts.speedOverLife,
				spinOverLife   : opts.spinOverLife,
			})
			if (!ok) break
			spawned++
		}
		return spawned
	}


	// MARK: spawnStream
	/**
	 * Schedules a staggered path stream from `from` to `to`. Each particle
	 * follows a quadratic arc with a random sideways bend.
	 */
	spawnStream(opts: SpawnStreamOpts): void {
		const count     = opts.count ?? 12
		const duration  = opts.duration ?? 0.85
		const stagger   = opts.stagger ?? 0.05
		const arcSpread = opts.arcSpread ?? 80
		const easing    : EasingFn = opts.easing ?? easingFunctions.easeOutCubic
		const scalePeak = opts.scalePeak ?? 1.15
		const size      = opts.size ?? 40
		const angMin    = opts.angularVel?.min ?? -90
		const angMax    = opts.angularVel?.max ?? 90

		const dx   = opts.to.x - opts.from.x
		const dy   = opts.to.y - opts.from.y
		const len  = Math.sqrt(dx * dx + dy * dy) || 1
		const nx   = -dy / len
		const ny   = dx / len
		const midX = (opts.from.x + opts.to.x) * 0.5
		const midY = (opts.from.y + opts.to.y) * 0.5

		for (let i = 0; i < count; i++) {
			const index = i
			this.schedule(i * stagger, () => {
				const p = this.alloc()
				if (!p) return

				const offset = randRange(-arcSpread, arcSpread)

				p.alive        = true
				p.mode         = 'path'
				p.x            = opts.from.x
				p.y            = opts.from.y
				p.vx           = 0
				p.vy           = 0
				p.gravity      = 0
				p.drag         = 0
				p.angleDeg     = Math.random() * 360
				p.angularVel   = randRange(angMin, angMax)
				p.baseSize     = size
				p.scale        = scaleEnvelope(0, scalePeak)
				p.opacity      = 1
				p.fade         = true
				p.color        = pickColor(opts)
				p.life         = duration
				p.maxLife      = duration
				p.src          = opts.src ?? DEFAULT_SRC
				p.baseUvs      = pickUvs(opts)
				this.initExtras(p, opts, {})
				p.swayAmp      = 0
				p.swayFreq     = 0
				p.swayPhase    = 0
				p.pathFromX    = opts.from.x
				p.pathFromY    = opts.from.y
				p.pathCtrlX    = midX + nx * offset
				p.pathCtrlY    = midY + ny * offset - Math.abs(offset) * 0.15
				p.pathToX      = opts.to.x
				p.pathToY      = opts.to.y
				p.pathT        = 0
				p.pathDuration = duration
				p.pathEasing   = easing
				p.scalePeak    = scalePeak
				p.onExpire     = undefined
				p.onArrive     = opts.onArrive
				p.arriveIndex  = index
				this.syncRender(p)
			})
		}
	}


	// MARK: spawnSteered
	/**
	 * Schedules a staggered steered stream: launch with velocity, then steer
	 * toward `to`. Steering ramps with age so particles read as a burst first
	 * and each takes its own route in.
	 */
	spawnSteered(opts: SpawnSteeredOpts): void {
		const count        = opts.count ?? 10
		const stagger      = opts.stagger ?? 0.05
		const lifetime     = opts.lifetime ?? 1.25
		const speedMin     = opts.launchSpeed?.min ?? 380
		const speedMax     = opts.launchSpeed?.max ?? 620
		const aimDeg       = opts.aimDeg ?? 0
		const coneDeg      = opts.coneDeg ?? 35
		const seekSpeed    = opts.seekSpeed ?? 980
		const steerRate    = opts.steer ?? 4.5
		const arriveRadius = opts.arriveRadius ?? 28
		const scalePeak    = opts.scalePeak ?? 1.2
		const size         = opts.size ?? 40
		const angMin       = opts.angularVel?.min ?? -90
		const angMax       = opts.angularVel?.max ?? 90

		for (let i = 0; i < count; i++) {
			const index = i
			this.schedule(i * stagger, () => {
				const p = this.alloc()
				if (!p) return

				const dirDeg = aimDeg + randRange(-coneDeg, coneDeg)
				const rad    = (dirDeg - 90) * Math.PI / 180
				const spd    = randRange(speedMin, speedMax)

				p.alive        = true
				p.mode         = 'steered'
				p.x            = opts.from.x
				p.y            = opts.from.y
				p.vx           = Math.cos(rad) * spd
				p.vy           = Math.sin(rad) * spd
				p.gravity      = 0
				p.drag         = 0
				p.angleDeg     = Math.random() * 360
				p.angularVel   = randRange(angMin, angMax)
				p.baseSize     = size
				p.scale        = scaleEnvelope(0, scalePeak)
				p.opacity      = 1
				p.fade         = true
				p.color        = pickColor(opts)
				p.life         = lifetime * randRange(0.9, 1.1)
				p.maxLife      = p.life
				p.src          = opts.src ?? DEFAULT_SRC
				p.baseUvs      = pickUvs(opts)
				this.initExtras(p, opts, {})
				p.swayAmp      = 0
				p.swayFreq     = 0
				p.swayPhase    = 0
				p.pathFromX    = opts.from.x
				p.pathFromY    = opts.from.y
				p.pathToX      = opts.to.x
				p.pathToY      = opts.to.y
				p.pathT        = 0
				p.pathEasing   = undefined
				p.scalePeak    = scalePeak
				p.seekSpeed    = seekSpeed * randRange(0.9, 1.1)
				p.steerRate    = steerRate * randRange(0.85, 1.15)
				p.arriveRadius = arriveRadius
				p.onExpire     = undefined
				p.onArrive     = opts.onArrive
				p.arriveIndex  = index
				this.syncRender(p)
			})
		}
	}


	// MARK: schedule
	/** Runs `spawn` once after `delay` seconds (0 = next tick). */
	private schedule(
		delay: number,
		spawn: () => void,
	): void {
		this.pending.push({
			remaining: 1,
			interval : 0,
			elapsed  : -delay,
			spawn    : spawn,
		})
	}


	// MARK: scheduleEmitter
	/**
	 * Calls `spawn` `total` times spread evenly over `duration` seconds.
	 * Used by snowfall and other timed emitters.
	 */
	scheduleEmitter(
		total   : number,
		duration: number,
		spawn   : () => void,
	): void {
		if (total <= 0) return
		if (duration <= 0) {
			for (let i = 0; i < total; i++) spawn()
			return
		}
		this.pending.push({
			remaining: total,
			interval : duration / total,
			elapsed  : 0,
			spawn    : spawn,
		})
	}


	// MARK: tick
	/** Advances the pool and pending emitters by `dt` seconds. */
	tick(dt: number): void {
		this.tickPending(dt)
		this.tickPool(this.pool, dt)
		this.tickPool(this.textPool, dt)
	}


	// MARK: tickPool
	/** Advances every live slot in one pool. */
	private tickPool(
		pool: ParticleState[],
		dt  : number,
	): void {
		for (const p of pool) {
			if (!p.alive) continue

			if (p.mode === 'path') {
				this.tickPath(p, dt)
			} else if (p.mode === 'steered') {
				this.tickSteered(p, dt)
			} else {
				this.tickPhysics(p, dt)
			}

			if (!p.alive) continue

			const t    = lifeProgress(p)
			const spin = p.spinCurve ? p.spinCurve(t) : 1
			p.angleDeg += p.angularVel * spin * dt
			if (p.angleDeg > 360 || p.angleDeg < -360) {
				p.angleDeg = p.angleDeg % 360
			}

			if (p.mode === 'physics') {
				this.tickLifeCurve(p)
			}
			if (p.sheetFrames > 0) {
				this.tickSheet(p, t)
			}

			this.syncRender(p)
		}
	}


	// MARK: tickLifeCurve
	/** Physics opacity (fade-in, fade-out) and eased scale from age. */
	private tickLifeCurve(p: ParticleState): void {
		const lifeT = lifeProgress(p)

		if (p.opacityCurve) {
			p.opacity = Math.max(0, Math.min(1, p.opacityCurve(lifeT)))
		} else {
			let opacity = p.fade ? Math.max(0, 1 - lifeT * lifeT) : 1
			if (p.fadeIn > 0 && lifeT < p.fadeIn) {
				opacity *= lifeT / p.fadeIn
			}
			p.opacity = opacity
		}

		if (p.sizeCurve) {
			p.scale = Math.max(0, p.sizeCurve(lifeT))
		} else {
			const span  = p.scaleSpan > 0 ? Math.min(1, lifeT / p.scaleSpan) : 1
			const eased = p.scaleEasing ? p.scaleEasing(span) : span
			p.scale     = Math.max(0.05, p.scaleFrom + (p.scaleTo - p.scaleFrom) * eased)
		}

		if (p.colorCurve) {
			p.colorCurve(lifeT, p.liveColor)
		}
	}


	// MARK: syncRender
	/**
	 * Writes Icon draw state into the particle's stable render objects.
	 * Call only while `alive` so idle slots keep their last props unchanged.
	 */
	private syncRender(p: ParticleState): void {
		const size = Math.max(0, Math.round(p.baseSize * p.scale))
		p.renderSize     = size
		p.renderPos.left = Math.round(p.x - size * 0.5)
		p.renderPos.top  = Math.round(p.y - size * 0.5)
		// Sheet frames fill their cells, so a rotated UV quad would show neighbours.
		p.renderRotate   = p.sheetFrames > 0 ? 0 : Math.round(p.angleDeg)
		p.renderTint.r   = p.liveColor.r
		p.renderTint.g   = p.liveColor.g
		p.renderTint.b   = p.liveColor.b
		p.renderTint.a   = Math.max(0, Math.min(1, p.liveColor.a * p.opacity))
		p.renderFont     = size

		if (p.text.length > 0) {
			// Text boxes are a fixed width so long strings stay centred on x.
			const height       = Math.round(size * 1.5)
			p.renderPos.left   = Math.round(p.x - PARTICLE_TEXT_BOX_WIDTH * 0.5)
			p.renderPos.top    = Math.round(p.y - height * 0.5)
			p.renderSize       = height
			p.renderShPos.left = p.renderPos.left + TEXT_SHADOW_OFFSET
			p.renderShPos.top  = p.renderPos.top + TEXT_SHADOW_OFFSET
			p.renderShadow.a   = p.shadow ? p.renderTint.a * 0.6 : 0
		}
	}


	// MARK: tickPending
	/** Drains delayed / repeating spawn jobs. */
	private tickPending(dt: number): void {
		for (let i = this.pending.length - 1; i >= 0; i--) {
			const job = this.pending[i]
			job.elapsed += dt

			if (job.interval <= 0) {
				if (job.elapsed >= 0) {
					job.spawn()
					job.remaining--
				}
			} else {
				while (job.remaining > 0 && job.elapsed >= job.interval) {
					job.elapsed -= job.interval
					job.spawn()
					job.remaining--
				}
			}

			if (job.remaining <= 0) {
				this.pending.splice(i, 1)
			}
		}
	}


	// MARK: tickPhysics
	/** Integrates one physics particle; frees it when life runs out. */
	private tickPhysics(
		p : ParticleState,
		dt: number,
	): void {
		p.life -= dt
		if (p.life <= 0) {
			this.expire(p, false)
			return
		}

		p.vy += p.gravity * dt
		if (p.drag > 0) {
			const damp = Math.max(0, 1 - p.drag * dt)
			p.vx *= damp
			p.vy *= damp
		}

		let swayX = 0
		if (p.swayAmp > 0 && p.swayFreq > 0) {
			swayX = Math.sin((p.maxLife - p.life) * p.swayFreq * Math.PI * 2 + p.swayPhase) * p.swayAmp * dt
		}

		const speed = p.speedCurve ? p.speedCurve(lifeProgress(p)) : 1
		const prevX = p.x
		const prevY = p.y
		p.x += p.vx * dt * speed + swayX
		p.y += p.vy * dt * speed
		// Offset curves override the integrated position on their axis.
		this.applyOffsetCurves(p)

		if (p.trail) this.tickTrail(p, p.x - prevX, p.y - prevY, dt)
	}


	// MARK: tickTrail
	/**
	 * Drops trail particles behind a moving physics particle, scattered along
	 * this frame's step so a fast mover leaves a continuous streak.
	 */
	private tickTrail(
		p    : ParticleState,
		stepX: number,
		stepY: number,
		dt   : number,
	): void {
		const trail    = p.trail
		if (!trail) return
		const interval = Math.max(0.005, trail.interval ?? 0.02)
		const drift    = trail.drift ?? 20

		p.trailTimer -= dt
		while (p.trailTimer <= 0) {
			p.trailTimer += interval
			const back  = Math.random()
			const angle = Math.random() * Math.PI * 2
			const ok    = this.spawnOne({
				origin     : { x: p.x - stepX * back, y: p.y - stepY * back },
				vx         : Math.cos(angle) * drift,
				vy         : Math.sin(angle) * drift,
				gravity    : trail.gravity ?? 0,
				lifetime   : (trail.lifetime ?? 0.4) * randRange(0.8, 1.2),
				size       : trail.size ?? Math.max(4, p.baseSize * p.scale * 0.5),
				color      : trail.color ?? p.color,
				uvs        : trail.uvs ?? atlasParticles.uv.glow,
				src        : p.src,
				scaleFrom  : 1,
				scaleTo    : 0,
				scaleEasing: easingFunctions.easeInQuad,
			})
			if (!ok) {
				p.trailTimer = interval
				return
			}
		}
	}


	// MARK: tickPath
	/** Advances one path particle along its eased Bezier. */
	private tickPath(
		p : ParticleState,
		dt: number,
	): void {
		p.life  -= dt
		p.pathT += dt / Math.max(0.001, p.pathDuration)
		if (p.pathT >= 1 || p.life <= 0) {
			p.x = p.pathToX
			p.y = p.pathToY
			this.expire(p, true)
			return
		}

		const ease = p.pathEasing ?? easingFunctions.linear
		const t    = ease(Math.max(0, Math.min(1, p.pathT)))
		const pos  = bezier2(
			p.pathFromX, p.pathFromY,
			p.pathCtrlX, p.pathCtrlY,
			p.pathToX,   p.pathToY,
			t,
		)
		p.x       = pos.x
		p.y       = pos.y
		p.scale   = scaleEnvelope(t, p.scalePeak)
		p.opacity = t < 0.1 ? t / 0.1 : (t > 0.85 ? (1 - t) / 0.15 : 1)
	}


	// MARK: tickSteered
	/**
	 * Ballistic launch, then seek toward the target. Steering strength ramps
	 * with age so early motion follows the launch velocity and late motion
	 * locks on. The lifetime only paces the launch and lock-on: the particle
	 * grows in over the first half of it, holds its peak size until it nears
	 * the target, then shrinks out over the last `STEER_APPROACH_PX`, so it is
	 * always seen arriving. Stragglers snap to the target after
	 * `STEER_MAX_LIFETIMES` lifetimes.
	 */
	private tickSteered(
		p : ParticleState,
		dt: number,
	): void {
		p.life -= dt
		const age = p.maxLife > 0 ? Math.min(1, 1 - (p.life / p.maxLife)) : 1

		const dx   = p.pathToX - p.x
		const dy   = p.pathToY - p.y
		const dist = Math.sqrt(dx * dx + dy * dy)

		if (dist <= p.arriveRadius || p.life <= -p.maxLife * (STEER_MAX_LIFETIMES - 1)) {
			p.x = p.pathToX
			p.y = p.pathToY
			this.expire(p, true)
			return
		}

		const inv        = 1 / dist
		const desiredVx  = dx * inv * p.seekSpeed
		const desiredVy  = dy * inv * p.seekSpeed
		// Quadratic ramp: mostly launch early, strong lock-on late.
		const steerBlend = 0.12 + 0.88 * (age * age)
		const steer      = Math.min(1, p.steerRate * steerBlend * dt)

		p.vx += (desiredVx - p.vx) * steer
		p.vy += (desiredVy - p.vy) * steer
		p.x  += p.vx * dt
		p.y  += p.vy * dt

		// Visual progress: time-driven grow-in to the peak, distance-driven shrink-out.
		const approach = Math.max(0, Math.min(1, 1 - (dist - p.arriveRadius) / STEER_APPROACH_PX))
		const visualT  = Math.min(1, Math.min(age, 0.5) + 0.5 * approach)
		p.pathT        = visualT

		p.scale   = scaleEnvelope(visualT, p.scalePeak)
		p.opacity = age < 0.08 ? age / 0.08 : (visualT > 0.88 ? (1 - visualT) / 0.12 : 1)
	}


	// MARK: expire
	/** Frees a particle, then fires its arrival callback or chained burst. */
	private expire(
		p      : ParticleState,
		arrived: boolean,
	): void {
		const chain    = p.onExpire
		const onArrive = p.onArrive
		const ox       = p.x
		const oy       = p.y
		p.alive    = false
		p.onExpire = undefined
		p.onArrive = undefined
		p.trail    = undefined

		if (arrived && onArrive) {
			try {
				onArrive(p.arriveIndex)
			} catch (err) {
				console.error('ParticleSim: expire: onArrive callback threw', err)
			}
		}

		if (typeof chain === 'function') {
			try {
				chain({ x: ox, y: oy })
			} catch (err) {
				console.error('ParticleSim: expire: onExpire callback threw', err)
			}
		} else if (chain) {
			this.spawnBurst({
				...chain,
				origin: { x: ox, y: oy },
			})
		}
	}
}
