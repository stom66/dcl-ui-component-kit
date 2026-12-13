import { engine } from '@dcl/sdk/ecs'
import { Color4 } from '@dcl/sdk/math'
import ReactEcs, { UiEntity } from '@dcl/sdk/react-ecs'

import type { Vec2 } from '../particles/particles.types'
import { BEAM_FULL_UV_RECT, computeBeamGeometry, type BeamGeometry, type BeamUvRect } from './beam.math'


const BEAM_DIR = 'assets/images/ui-component-kit'

/** Stock beam looks. All are white and take their colour from `color`. */
export type BeamStyle = 'taper' | 'laser' | 'comet' | 'lightning'

/** Textures for one beam look; more than one frame animates at `fps`. */
export type BeamStyleDef = {
	frames: string[]
	fps?  : number
}

/**
 * Stock beam textures (`npm run generate-beam-textures`): `taper` is a soft
 * glow pointed at both ends, `laser` a solid core with a halo and rounded
 * caps, `comet` a thread that swells to a round head at `to`, `lightning`
 * four jagged bolts cycled to crackle.
 */
export const BEAM_STYLES: Record<BeamStyle, BeamStyleDef> = {
	taper    : { frames: [`${BEAM_DIR}/beam-taper.png`] },
	laser    : { frames: [`${BEAM_DIR}/beam-laser.png`] },
	comet    : { frames: [`${BEAM_DIR}/beam-comet.png`] },
	lightning: {
		frames: [1, 2, 3, 4].map((i) => `${BEAM_DIR}/beam-lightning-${i}.png`),
		fps   : 18,
	},
}

export type UiBeamProps = {
	key?      : string
	/**
	 * Stable id. Lets the beam reuse its position and UV objects while it
	 * does not move, so React-ECS has nothing to update. Optional, but set it
	 * for any beam drawn every frame.
	 */
	id?       : string
	/** Start point in px, relative to the parent's top-left. */
	from      : Vec2
	/** End point in px, relative to the parent's top-left. */
	to        : Vec2
	/**
	 * Height of the whole texture across the line, in px (glow included, so
	 * the bright core is thinner). Defaults to 32.
	 */
	thickness?: number
	/** Stock look. Defaults to `'taper'`. Ignored when `src` or `frames` is set. */
	style?    : BeamStyle
	/** Custom texture: a horizontal beam with fully transparent edges. */
	src?      : string
	/** Custom animated textures, cycled at `fps`. Wins over `src`. */
	frames?   : string[]
	/** Frame rate for multi-frame looks. Defaults to the style's rate, else 12. */
	fps?      : number
	/** Part of the texture holding the beam. Defaults to the whole image. */
	uvRect?   : BeamUvRect
	/** Tint. Defaults to white. */
	color?    : Color4
	/** Multiplied with the tint's alpha. Defaults to 1. */
	opacity?  : number
	/** Turn the texture end for end (a comet's head sits at `from`). */
	reverse?  : boolean
	/** Hide without unmounting. Defaults to true. */
	visible?  : boolean
}

/** Last drawn state per beam id. */
type BeamCache = {
	key     : string
	geometry: BeamGeometry | undefined
	position: { left: number, top: number }
}

const WHITE  = Color4.create(1, 1, 1, 1)
const caches = new Map<string, BeamCache>()
let   clock  = 0


// MARK: sys_beamClock
/** Seconds since start, used to step multi-frame beams. */
function sys_beamClock(dt: number) {
	clock += dt
}
engine.addSystem(sys_beamClock)


// MARK: resolveGeometry
/** Geometry for this frame, reusing the cached objects when nothing moved. */
function resolveGeometry(
	id       : string | undefined,
	from     : Vec2,
	to       : Vec2,
	thickness: number,
	reverse  : boolean,
	rect     : BeamUvRect,
): { geometry: BeamGeometry | undefined, position: { left: number, top: number } } {
	if (id === undefined) {
		const geometry = computeBeamGeometry(from, to, thickness, reverse, rect)
		return { geometry, position: { left: geometry?.left ?? 0, top: geometry?.top ?? 0 } }
	}

	// Half-pixel steps: finer movement is invisible and would only churn updates.
	const key    = [from.x, from.y, to.x, to.y, thickness].map((n) => Math.round(n * 2)).join(',')
		+ `|${reverse ? 1 : 0}|${rect.u0},${rect.v0},${rect.u1},${rect.v1}`
	const cached = caches.get(id)
	if (cached && cached.key === key) return cached

	const geometry = computeBeamGeometry(from, to, thickness, reverse, rect)
	const next     = {
		key     : key,
		geometry: geometry,
		position: { left: geometry?.left ?? 0, top: geometry?.top ?? 0 },
	}
	caches.set(id, next)
	return next
}


// MARK: UiBeam
/**
 * A beam drawn between two points, at any angle, from one UI entity. The
 * texture is a horizontal beam; an affine UV quad maps it onto the line and
 * the entity covers the line's bounding box (see `computeBeamGeometry`).
 * Tapers and caps come from the texture, so pick a `style` or bring your own
 * `src`. Positioned absolutely inside its parent and never takes pointer
 * input; use it inside a full-screen layer to draw in screen pixels.
 *
 * @example
 * <UiBeam id="zap" from={origin} to={target} style="lightning" thickness={64} color={Color4.create(0.5, 0.8, 1, 1)} />
 */
export const UiBeam = ({
	id,
	from,
	to,
	thickness = 32,
	style     = 'taper',
	src,
	frames,
	fps,
	uvRect    = BEAM_FULL_UV_RECT,
	color     = WHITE,
	opacity   = 1,
	reverse   = false,
	visible   = true,
}: UiBeamProps) => {
	const def        = BEAM_STYLES[style] ?? BEAM_STYLES.taper
	const textures   = frames && frames.length > 0 ? frames : (src ? [src] : def.frames)
	const rate       = fps ?? def.fps ?? 12
	const frame      = textures.length > 1 ? Math.floor(clock * rate) % textures.length : 0
	const { geometry, position } = resolveGeometry(id, from, to, thickness, reverse, uvRect)
	const shown      = visible && geometry !== undefined && opacity > 0
	const tint       = opacity >= 1 ? color : Color4.create(color.r, color.g, color.b, color.a * Math.max(0, opacity))

	return (
		<UiEntity
			uiTransform  = {{
				positionType : 'absolute',
				position     : position,
				width        : geometry?.width ?? 1,
				height       : geometry?.height ?? 1,
				display      : shown ? 'flex' : 'none',
				pointerFilter: 'none',
			}}
			uiBackground = {{
				texture    : { src: textures[frame], wrapMode: 'clamp' },
				textureMode: 'stretch',
				uvs        : geometry?.uvs ?? [],
				color      : tint,
			}}
		/>
	)
}
