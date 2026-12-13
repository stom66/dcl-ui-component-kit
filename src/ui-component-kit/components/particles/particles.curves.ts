import { Color4 } from '@dcl/sdk/math'

import { easingFunctions, type EasingFn } from '../../utils/tweens'
import type { MutableColor4 } from './particles.types'


/** Name of a built-in easing in `easingFunctions`, e.g. `'easeOutQuad'`. */
export type EasingName = keyof typeof easingFunctions

/** An easing given as a function or by name. */
export type EasingInput = EasingFn | EasingName

/** One keyframe: `[progress, value]`, progress 0 (spawn) to 1 (death). */
export type CurveKey<T> = [number, T]


// MARK: ParticleCurve
/**
 * A number over a particle's life, sampled with progress `t` from 0 (spawn)
 * to 1 (death). Any of:
 * - a constant: `1.5`
 * - start and end: `{ start: 0, end: 1, easing: 'easeOutQuad' }`
 * - keyframes: `[[0, 0], [0.5, 1], [0.8, 0.2], [1, 0]]` (or `{ keys, easing }`,
 *   where `easing` shapes every segment between keys)
 * - a function: `(t) => Math.sin(t * Math.PI)`
 */
export type ParticleCurve =
	| number
	| ((t: number) => number)
	| { start: number, end: number, easing?: EasingInput }
	| CurveKey<number>[]
	| { keys: CurveKey<number>[], easing?: EasingInput }


// MARK: ParticleColorCurve
/**
 * A colour over a particle's life: a constant, `{ start, end, easing }`,
 * `[t, Color4]` keyframes (or `{ keys, easing }`), or `(t) => Color4`.
 * Alpha is included, so this can fade as well as recolour.
 */
export type ParticleColorCurve =
	| Color4
	| ((t: number) => Color4)
	| { start: Color4, end: Color4, easing?: EasingInput }
	| CurveKey<Color4>[]
	| { keys: CurveKey<Color4>[], easing?: EasingInput }

/** Compiled number curve: progress in, value out. */
export type CurveSampler = (t: number) => number

/** Compiled colour curve: writes the colour at progress `t` into `out`. */
export type ColorCurveSampler = (t: number, out: MutableColor4) => void


// MARK: resolveEasing
/** Turns an easing name or function into a function; linear when omitted or unknown. */
export function resolveEasing(easing: EasingInput | undefined): EasingFn {
	if (easing === undefined) return easingFunctions.linear
	if (typeof easing === 'function') return easing
	const fn = easingFunctions[easing]
	if (!fn) {
		console.error(`UiParticles: resolveEasing: unknown easing "${String(easing)}"`)
		return easingFunctions.linear
	}
	return fn
}


// MARK: findSegment
/**
 * Index `i` of the keyframe pair `[keys[i], keys[i + 1]]` that holds `t`, and
 * the eased local progress within it. Keys must be sorted by progress.
 */
function findSegment<T>(
	keys: CurveKey<T>[],
	t   : number,
	ease: EasingFn,
): { i: number, u: number } {
	if (t <= keys[0][0]) return { i: 0, u: 0 }
	const last = keys.length - 1
	if (t >= keys[last][0]) return { i: Math.max(0, last - 1), u: 1 }

	for (let i = 0; i < last; i++) {
		const t0 = keys[i][0]
		const t1 = keys[i + 1][0]
		if (t <= t1) {
			const span = t1 - t0
			return { i: i, u: ease(span > 0 ? (t - t0) / span : 1) }
		}
	}
	return { i: Math.max(0, last - 1), u: 1 }
}


// MARK: sortKeys
/** Copy of `keys` sorted by progress, so callers may list them in any order. */
function sortKeys<T>(keys: CurveKey<T>[]): CurveKey<T>[] {
	return [...keys].sort((a, b) => a[0] - b[0])
}


// MARK: compileCurve
/**
 * Compiles a `ParticleCurve` into a sampler once at spawn, so per-frame
 * sampling does no parsing. Returns `undefined` when `curve` is undefined.
 */
export function compileCurve(curve: ParticleCurve | undefined): CurveSampler | undefined {
	if (curve === undefined) return undefined
	if (typeof curve === 'number') return () => curve
	if (typeof curve === 'function') return curve

	if (Array.isArray(curve) || 'keys' in curve) {
		const raw  = Array.isArray(curve) ? curve : curve.keys
		const ease = resolveEasing(Array.isArray(curve) ? undefined : curve.easing)
		if (raw.length === 0) return () => 1
		if (raw.length === 1) return () => raw[0][1]
		const keys = sortKeys(raw)
		return (t) => {
			const { i, u } = findSegment(keys, t, ease)
			const a        = keys[i][1]
			const b        = keys[i + 1][1]
			return a + (b - a) * u
		}
	}

	const ease  = resolveEasing(curve.easing)
	const start = curve.start
	const end   = curve.end
	return (t) => start + (end - start) * ease(t)
}


// MARK: mixColor
/** Writes the blend of `a` and `b` at `u` into `out`. */
function mixColor(
	a  : Color4,
	b  : Color4,
	u  : number,
	out: MutableColor4,
): void {
	out.r = a.r + (b.r - a.r) * u
	out.g = a.g + (b.g - a.g) * u
	out.b = a.b + (b.b - a.b) * u
	out.a = a.a + (b.a - a.a) * u
}


// MARK: compileColorCurve
/** Compiles a `ParticleColorCurve` into a sampler; `undefined` when omitted. */
export function compileColorCurve(curve: ParticleColorCurve | undefined): ColorCurveSampler | undefined {
	if (curve === undefined) return undefined

	if (typeof curve === 'function') {
		return (t, out) => {
			const c = curve(t)
			out.r = c.r
			out.g = c.g
			out.b = c.b
			out.a = c.a
		}
	}

	if (Array.isArray(curve) || 'keys' in curve) {
		const raw  = Array.isArray(curve) ? curve : curve.keys
		const ease = resolveEasing(Array.isArray(curve) ? undefined : curve.easing)
		if (raw.length === 0) return undefined
		const keys = sortKeys(raw)
		if (keys.length === 1) return (_t, out) => mixColor(keys[0][1], keys[0][1], 0, out)
		return (t, out) => {
			const { i, u } = findSegment(keys, t, ease)
			mixColor(keys[i][1], keys[i + 1][1], u, out)
		}
	}

	if ('start' in curve) {
		const ease  = resolveEasing(curve.easing)
		const start = curve.start
		const end   = curve.end
		return (t, out) => mixColor(start, end, ease(t), out)
	}

	// A plain Color4 constant.
	const constant = curve
	return (_t, out) => mixColor(constant, constant, 0, out)
}
