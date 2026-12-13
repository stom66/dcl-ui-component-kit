import { Color4 } from '@dcl/sdk/math'
import type { UiFontType } from '@dcl/sdk/react-ecs'

import type { TextureAtlas } from '../../atlases'
import type { EasingFn } from '../../utils/tweens'
import type { ColorCurveSampler, CurveSampler, EasingInput, ParticleColorCurve, ParticleCurve } from './particles.curves'


/** Motion integrator used by a live particle. */
export type ParticleMotionMode = 'physics' | 'path' | 'steered'

/** Mutable RGBA used as a stable `Icon.iconColor` reference. */
export type MutableColor4 = { r: number, g: number, b: number, a: number }

/** Inclusive random range; each particle samples its own value. */
export type ParticleRange = { min: number, max: number }


// MARK: Vec2
/**
 * Screen point in virtual-canvas pixels (`0,0` = top-left). Desktop canvas is
 * 1920×1080, mobile 1600×720 — use `getScreenPoint(0.5, 0.5)` to stay
 * resolution-independent.
 */
export type Vec2 = {
	x: number
	y: number
}


// MARK: ParticleLook
/** Texture and tint shared by every spawn API. */
export type ParticleLook = {
	/** Texture path. Defaults to the stock `atlasParticles` sheet. */
	src?        : string
	/** One UV quad for every particle (e.g. `atlasParticles.uv.snowflake`). */
	uvs?        : number[]
	/** Random UV quad per particle. Wins over `uvs`. */
	uvChoices?  : number[][]
	/** One tint for every particle. Stock sprites are white, so this is their colour. */
	color?      : Color4
	/** Random tint per particle. Wins over `color`. */
	colors?     : Color4[]
	/**
	 * Animated sprite sheet (e.g. `spriteSheets.explosion`). Wins over `src` /
	 * `uvs`. Sheet particles are drawn unrotated, since their frames fill the
	 * cells and a rotated UV quad would show the neighbouring frames.
	 */
	sheet?      : ParticleSheet
	/** Random sheet per particle. Wins over `sheet`. */
	sheetChoices?: ParticleSheet[]
}


// MARK: ParticleSheet
/**
 * Sprite-sheet animation for a particle. `SpriteSheet` entries from
 * `spriteSheets` fit as-is.
 *
 * - `loop: false` plays the frames once across the particle's life, so the
 *   frame rate comes from the lifetime: a 2 s particle shows its last frame as
 *   it dies.
 * - `loop: true` cycles at `fps` (default: one cycle per lifetime), starting
 *   from a random frame unless `randomStart` is false.
 */
export type ParticleSheet = {
	atlas       : TextureAtlas
	/** Used cells, left to right, top to bottom. Defaults to every cell. */
	frames?     : number
	/** Defaults to false (play once over the lifetime). */
	loop?       : boolean
	/** Loop rate in frames per second. Ignored when `loop` is false. */
	fps?        : number
	/** Loops start on a random frame so a crowd does not animate in step. Defaults to true. */
	randomStart?: boolean
}


// MARK: ParticleLifeCurves
/**
 * Values over a physics particle's life, sampled with progress `t` from 0
 * (spawn) to 1 (death). Each takes a `ParticleCurve` (constant,
 * `{ start, end, easing }`, `[[t, value], ...]` keyframes or `(t) => value`).
 * `sizeOverLife` replaces `scaleFrom` / `scaleTo`; `opacityOverLife`
 * replaces `fade` / `fadeIn`.
 *
 * @example
 * // Grow in, hold, shrink away.
 * sizeOverLife : [[0, 0], [0.2, 1], [0.8, 1], [1, 0]]
 * colorOverLife: { start: Color4.Yellow(), end: Color4.Red(), easing: 'easeInQuad' }
 * speedOverLife: { start: 1, end: 0.1 }
 */
export type ParticleLifeCurves = {
	/** Multiplier on `size`. */
	sizeOverLife?   : ParticleCurve
	/** Opacity 0-1 (multiplied with the colour's alpha). */
	opacityOverLife?: ParticleCurve
	/** Tint, replacing `color` / `colors`. */
	colorOverLife?  : ParticleColorCurve
	/** Multiplier on velocity (physics particles). */
	speedOverLife?  : ParticleCurve
	/** Multiplier on `angularVel`. */
	spinOverLife?   : ParticleCurve
}


// MARK: ParticleOffsetCurves
/**
 * Scripted position for a single physics or text particle: px offsets from
 * the spawn point over its life (progress `t` 0-1). An axis with a curve
 * ignores velocity, gravity, drag and sway on that axis; the other axis
 * still integrates normally. Use for choreographed moves such as a banner
 * that flies in, holds, then flies out.
 *
 * @example
 * // Slide in from 600 px left, hold, slide out 600 px right.
 * xOverLife: { keys: [[0, -600], [0.3, 0], [0.7, 0], [1, 600]], easing: 'easeSine' }
 */
export type ParticleOffsetCurves = {
	/** Horizontal offset from `origin` in px. */
	xOverLife?: ParticleCurve
	/** Vertical offset from `origin` in px (`+y` is down). */
	yOverLife?: ParticleCurve
}


// MARK: SpawnParticleOpts
/** A single physics particle (e.g. a rising firework shell). */
export type SpawnParticleOpts = Omit<ParticleLook, 'uvChoices' | 'colors'> & {
	origin      : Vec2
	/** Initial velocity in px/s (`+y` is down the screen). */
	vx?         : number
	vy?         : number
	/** Downward acceleration in px/s². */
	gravity?    : number
	/** Seconds. Defaults to 1.5. */
	lifetime?   : number
	/** Pixel size. Defaults to 32. */
	size?       : number
	/** Spin in degrees per second. */
	angularVel? : number
	angleDeg?   : number
	/** Velocity damping per second (`0` = none, `1` ≈ stops in a second). */
	drag?       : number
	/** Side-to-side sway (px/s amplitude) — snow, leaves, embers. */
	swayAmp?    : number
	/** Sway frequency in Hz. */
	swayFreq?   : number
	/** Fade out over the second half of life (`true`, default) or stay solid. */
	fade?       : boolean
	/** Trail of short-lived particles dropped behind this one (rocket smoke). */
	trail?      : ParticleTrailOpts
	/** Burst, or callback, fired where this particle dies (firework shells). */
	onExpire?   : ParticleExpireAction
} & ParticleLifeCurve & ParticleLifeCurves & ParticleOffsetCurves


// MARK: EffectOpts
/** Options for `emitEffect` / `UiParticles.effect`: any single-particle option except the sheet and origin. */
export type EffectOpts = Partial<Omit<SpawnParticleOpts, 'origin' | 'sheet' | 'sheetChoices'>>


// MARK: ParticleExpireAction
/** What happens where a physics particle dies: a chained burst or a callback. */
export type ParticleExpireAction = SpawnBurstOpts | ((at: Vec2) => void)


// MARK: ParticleTrailOpts
/**
 * Trail dropped behind a moving physics particle. Each trail particle sits
 * still (plus a little random drift), shrinks to nothing and fades.
 */
export type ParticleTrailOpts = {
	/** Seconds between trail particles. Defaults to 0.02. */
	interval?: number
	/** Seconds each trail particle lives. Defaults to 0.4. */
	lifetime?: number
	/** Pixel size of each trail particle. Defaults to half the parent's size. */
	size?    : number
	/** Tint. Defaults to the parent's colour. */
	color?   : Color4
	/** Atlas cell. Defaults to `atlasParticles.uv.glow`. */
	uvs?     : number[]
	/** Random drift speed in px/s. Defaults to 20. */
	drift?   : number
	/** Downward acceleration of trail particles in px/s². Defaults to 0. */
	gravity? : number
}


// MARK: ParticleLifeCurve
/**
 * Scale and fade-in over a physics particle's life. Defaults shrink from 1 to
 * 0.65 across the whole life with no fade-in.
 */
export type ParticleLifeCurve = {
	/** Scale at spawn. Defaults to 1. */
	scaleFrom?  : number
	/** Scale once `scaleSpan` has elapsed. Defaults to 0.65. */
	scaleTo?    : number
	/** Fraction of life (0–1) the scale change takes. Defaults to 1. */
	scaleSpan?  : number
	/** Easing for the scale change (e.g. `easeOutBack` for a pop). */
	scaleEasing?: EasingFn
	/** Fraction of life (0–1) spent fading in. Defaults to 0. */
	fadeIn?     : number
}


// MARK: SpawnBurstOpts
/** A physics burst: every particle launches from `origin` at once. */
export type SpawnBurstOpts = ParticleLook & {
	origin      : Vec2
	/** Defaults to 24. */
	count?      : number
	/** Base lifetime in seconds; each particle gets a small random jitter. */
	lifetime?   : number
	/** Downward acceleration in px/s² (positive pulls toward the bottom). */
	gravity?    : number
	/** Launch speed in px/s. */
	speed?      : ParticleRange
	/**
	 * Half-spread of the launch cone in degrees, centred on `aimDeg`.
	 * Omit for a full 360° burst.
	 */
	coneDeg?    : number
	/** Cone centre in degrees: `0` = up, positive = clockwise. */
	aimDeg?     : number
	/**
	 * Space directions evenly around the circle (or cone) instead of at
	 * random, for a clean ring such as a firework shell. Defaults to false.
	 */
	even?       : boolean
	size?       : ParticleRange
	angularVel? : ParticleRange
	drag?       : number
	swayAmp?    : number
	swayFreq?   : number
	/** Trail dropped behind every particle in the burst. */
	trail?      : ParticleTrailOpts
	/** Child burst, or callback, fired at each particle's death position. */
	onExpire?   : ParticleExpireAction
} & ParticleLifeCurve & ParticleLifeCurves


// MARK: SpawnStreamOpts
/**
 * Path stream: particles ease from `from` to `to` along a curved arc, each
 * with its own random bend. Deterministic arrival time — good for "collect"
 * effects that must land on a beat.
 */
export type SpawnStreamOpts = ParticleLook & {
	from        : Vec2
	to          : Vec2
	count?      : number
	/** Flight time per particle in seconds. */
	duration?   : number
	/** Seconds between successive spawns. */
	stagger?    : number
	/** Max sideways bend of the arc (px). */
	arcSpread?  : number
	easing?     : EasingFn
	/** Scale at mid-flight; start and end shrink toward 0. */
	scalePeak?  : number
	size?       : number
	angularVel? : ParticleRange
	/** Fired once when each particle arrives. */
	onArrive?   : (index: number) => void
}


// MARK: SpawnSteeredOpts
/**
 * Steered stream: every particle launches from `from` in direction `aimDeg`
 * (± `coneDeg`) at `launchSpeed`, then a steering force pulls it toward `to`.
 * Steering ramps up over the particle's life, so each one flies out on its
 * own path before curling into the target.
 */
export type SpawnSteeredOpts = ParticleLook & {
	from         : Vec2
	to           : Vec2
	count?       : number
	/** Seconds between successive spawns. */
	stagger?     : number
	/** Seconds to grow in and lock on (default 1.25). Particles live until they arrive, shrinking out on the final approach; stragglers snap to `to` after 3 lifetimes. */
	lifetime?    : number
	/** Initial force: launch speed in px/s. */
	launchSpeed? : ParticleRange
	/** Launch direction in degrees: `0` = up, positive = clockwise. */
	aimDeg?      : number
	/** Half-spread of the launch direction in degrees. */
	coneDeg?     : number
	/** Speed the particle settles to while homing in (px/s). */
	seekSpeed?   : number
	/** Steering force: how fast velocity turns toward the target (1/s). */
	steer?       : number
	/** Arrive (and expire) within this many px of `to`. */
	arriveRadius?: number
	/** Scale at mid-flight; start and end shrink toward 0. */
	scalePeak?   : number
	size?        : number
	angularVel?  : ParticleRange
	/** Fired once when each particle arrives. */
	onArrive?    : (index: number) => void
}


// MARK: SnowOpts
/** Timed snowfall from the top of the screen. */
export type SnowOpts = ParticleLook & {
	/** How long to keep emitting, in seconds. Defaults to 4. */
	duration? : number
	/** Particles spawned per second while emitting. Defaults to 14. */
	rate?     : number
	/** Flake size range in px. */
	size?     : ParticleRange
}


// MARK: SpawnTextOpts
/**
 * A single text particle: any string (`+50`, `Critical!`) or an icon-font
 * glyph. Text particles use their own pool and the physics integrator.
 * `sizeOverLife` / `opacityOverLife` / `colorOverLife` and the offset curves
 * work as they do on sprite particles.
 */
export type SpawnTextOpts = ParticleLifeCurve & Pick<ParticleLifeCurves, 'sizeOverLife' | 'opacityOverLife' | 'colorOverLife'> & ParticleOffsetCurves & {
	/** String to draw. Ignored when `icon` or `gameIcon` resolves. */
	text?       : string
	/** Font Awesome glyph name (`cloud`, `heart`, `star`). */
	icon?       : string
	/** game-icons.net glyph name (`fluffy-cloud`, `dust-cloud`). */
	gameIcon?   : string
	origin      : Vec2
	/** Font size in px at scale 1. Defaults to 48. */
	fontSize?   : number
	/** Built-in face. Defaults to `'sans-serif'`. Ignored for glyphs. */
	font?       : UiFontType
	/** Custom TTF path. Set automatically for `icon` / `gameIcon`. */
	fontSrc?    : string
	color?      : Color4
	colors?     : Color4[]
	/** Dark drop shadow behind the text, for readability. Defaults to false. */
	shadow?     : boolean
	vx?         : number
	vy?         : number
	gravity?    : number
	drag?       : number
	lifetime?   : number
	swayAmp?    : number
	swayFreq?   : number
	fade?       : boolean
}


// MARK: TextPopupOpts
/** Floating score / damage text: pops in, rises, hangs, fades. */
export type TextPopupOpts = Partial<Omit<SpawnTextOpts, 'text' | 'origin'>> & {
	/** Random sideways jitter in px so repeated popups do not stack. */
	jitter? : number
	/** How far the text rises before it hangs, in px. Defaults to 120. */
	rise?   : number
}


// MARK: TextSpitOpts
/**
 * Spat-out text: scales in fast while it shoots up, hangs at the top, then
 * drops off the bottom of the screen. The rise and fall have their own
 * timing and easing; lifetime is their sum plus the hang.
 */
export type TextSpitOpts = Partial<Omit<SpawnTextOpts, 'text' | 'origin' | 'lifetime' | 'yOverLife'>> & {
	/** Random sideways jitter of the spawn point in px. Defaults to 12. */
	jitter?    : number
	/** Peak height above `origin` in px. Defaults to 240. */
	rise?      : number
	/** Random sideways drift speed (± px/s). Defaults to 160. */
	spread?    : number
	/** Seconds the pop-in scale takes. Defaults to 0.14. */
	popIn?     : number
	/** Seconds to reach the peak. Defaults to 0.3. */
	riseTime?  : number
	/** Easing of the rise; a strong ease-out makes it hang near the top. Defaults to `'easeOutQuint'`. */
	riseEasing?: EasingInput
	/** Seconds held at the peak. Defaults to 0.12. */
	hang?      : number
	/** Seconds to fall from the peak to below the screen. Defaults to 0.45. */
	fallTime?  : number
	/** Easing of the fall; a strong ease-in accelerates it. Defaults to `'easeInQuart'`. */
	fallEasing?: EasingInput
}


// MARK: TextFlybyOpts
/**
 * Fly-through banner: enters from one side of the screen, pulses large at
 * `origin`, holds, then shrinks and zooms off the other side. Total life is
 * `flyIn + pulse + hold + flyOut`.
 */
export type TextFlybyOpts = Partial<Omit<SpawnTextOpts, 'text' | 'origin' | 'lifetime' | 'xOverLife' | 'sizeOverLife'>> & {
	/** Side it enters from; it leaves by the other. Defaults to `'left'`. */
	from?      : 'left' | 'right'
	/** Seconds to fly in. Defaults to 0.35. */
	flyIn?     : number
	/** Seconds of the arrival pulse. Defaults to 0.3. */
	pulse?     : number
	/** Seconds to hold after the pulse. Defaults to 1. */
	hold?      : number
	/** Seconds to shrink and zoom off. Defaults to 0.4. */
	flyOut?    : number
	/** Peak scale of the pulse. Defaults to 1.45. */
	pulseScale?: number
	/** Scale it shrinks to while leaving. Defaults to 0.45. */
	exitScale? : number
}


// MARK: SmokeOpts
/** Smoke puff or plume: the `smoke` sprite, or an icon-font cloud glyph. */
export type SmokeOpts = {
	/** Clouds per puff. Defaults to 10. */
	count?    : number
	/** Keep emitting for this many seconds (a plume). `0` = one puff. */
	duration? : number
	/** Clouds per second while emitting a plume. Defaults to 8. */
	rate?     : number
	/** Draw a Font Awesome glyph (e.g. `'cloud'`) instead of the `smoke` sprite. */
	icon?     : string
	/** Draw a game-icons.net glyph (e.g. `'fluffy-cloud'`); wins over `icon`. */
	gameIcon? : string
	/** Tint choices. Defaults to soft greys. */
	colors?   : Color4[]
	/** Glyph size range in px at scale 1. */
	size?     : ParticleRange
	/** Outward speed in px/s. */
	speed?    : ParticleRange
	/** Upward drift (negative gravity) in px/s². Defaults to 60. */
	lift?     : number
	/** Seconds each cloud lives. Defaults to 2.2. */
	lifetime? : number
	/** Scale growth: clouds swell from 0.5 to this. Defaults to 1.8. */
	grow?     : number
}


// MARK: ConfettiOpts
/** Confetti cannon: paper and ribbon pieces shot up that flutter down. */
export type ConfettiOpts = Partial<Omit<SpawnBurstOpts, 'origin'>>


// MARK: ParticleState
/** One pooled particle slot. Inactive slots have `alive === false`. */
export type ParticleState = {
	alive       : boolean
	mode        : ParticleMotionMode
	x           : number
	y           : number
	vx          : number
	vy          : number
	gravity     : number
	drag        : number
	angleDeg    : number
	angularVel  : number
	baseSize    : number
	scale       : number
	opacity     : number
	fade        : boolean
	color       : Color4
	life        : number
	maxLife     : number
	src         : string
	baseUvs     : number[]
	swayAmp     : number
	swayFreq    : number
	swayPhase   : number
	/** Path / steered: origin. */
	pathFromX   : number
	pathFromY   : number
	/** Path: curve control point. */
	pathCtrlX   : number
	pathCtrlY   : number
	/** Path / steered: destination. */
	pathToX     : number
	pathToY     : number
	pathT       : number
	pathDuration: number
	pathEasing  : EasingFn | undefined
	scalePeak   : number
	/** Steered: cruise speed (px/s). */
	seekSpeed   : number
	/** Steered: velocity blend rate toward the target (1/s). */
	steerRate   : number
	/** Steered: arrive / expire distance (px). */
	arriveRadius: number
	onExpire    : ParticleExpireAction | undefined
	/** Physics: trail settings and seconds until the next trail particle. */
	trail       : ParticleTrailOpts | undefined
	trailTimer  : number
	/** Physics: spawn point the offset curves are relative to. */
	originX     : number
	originY     : number
	/** Physics: compiled offset curves; undefined when not set. */
	xCurve      : CurveSampler | undefined
	yCurve      : CurveSampler | undefined
	/** Compiled over-life curves; undefined when not set. */
	sizeCurve   : CurveSampler | undefined
	opacityCurve: CurveSampler | undefined
	colorCurve  : ColorCurveSampler | undefined
	speedCurve  : CurveSampler | undefined
	spinCurve   : CurveSampler | undefined
	/** Current tint (base colour, or the colour curve's output). */
	liveColor   : MutableColor4
	/** Sprite-sheet animation; `sheetFrames` is 0 for a static sprite. */
	sheetColumns: number
	sheetRows   : number
	sheetFrames : number
	sheetLoop   : boolean
	sheetFps    : number
	sheetStart  : number
	sheetFrame  : number
	/** Called on arrival (path / steered) with the spawn index. */
	onArrive    : ((index: number) => void) | undefined
	arriveIndex : number
	/** Physics: scale curve and fade-in (see `ParticleLifeCurve`). */
	scaleFrom   : number
	scaleTo     : number
	scaleSpan   : number
	scaleEasing : EasingFn | undefined
	fadeIn      : number
	/** Text pool: string or glyph to draw. */
	text        : string
	font        : UiFontType
	fontSrc     : string | undefined
	shadow      : boolean
	/**
	 * Stable Icon tint object. Mutated in place each frame while alive so the
	 * layer never allocates a new Color4 (which would make React-ECS update
	 * every pool slot, idle ones included).
	 */
	renderTint  : MutableColor4
	/** Stable absolute position bag for the Icon (`top` / `left`). */
	renderPos   : { top: number, left: number }
	/** Last drawn pixel size; kept stable while idle. */
	renderSize  : number
	/** Last drawn UV rotation in whole degrees. */
	renderRotate: number
	/** Text pool: last drawn font size. */
	renderFont  : number
	/** Text pool: stable shadow tint and position. */
	renderShadow: MutableColor4
	renderShPos : { top: number, left: number }
}
