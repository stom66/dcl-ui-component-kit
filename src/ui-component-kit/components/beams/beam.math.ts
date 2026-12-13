import type { Vec2 } from '../particles/particles.types'


/** Region of a texture holding the beam, in UV space (Y is bottom to top). */
export type BeamUvRect = {
	u0: number
	v0: number
	u1: number
	v1: number
}

/** Whole texture. */
export const BEAM_FULL_UV_RECT: BeamUvRect = { u0: 0, v0: 0, u1: 1, v1: 1 }

/** Where to draw a beam: an axis-aligned box plus the UV quad that maps the texture onto the angled line. */
export type BeamGeometry = {
	left  : number
	top   : number
	width : number
	height: number
	/** UV quad in kit order: bottom-left, top-left, top-right, bottom-right of the box. */
	uvs   : number[]
}


// MARK: computeBeamGeometry
/**
 * Maps a horizontal beam texture onto the line `from` → `to` with the given
 * `thickness` in px. A UI entity cannot rotate, so this returns the line's
 * axis-aligned bounding box and an affine UV quad: the texture's horizontal
 * axis runs from `from` to `to`, its vertical axis spans `thickness` across
 * the line, and the rest of the box samples outside the texture (which must
 * be transparent at its edges, with clamp wrap). `reverse` turns the texture
 * end for end. Returns `undefined` for a zero-length line.
 */
export function computeBeamGeometry(
	from     : Vec2,
	to       : Vec2,
	thickness: number,
	reverse  : boolean    = false,
	rect     : BeamUvRect = BEAM_FULL_UV_RECT,
): BeamGeometry | undefined {
	const dx  = to.x - from.x
	const dy  = to.y - from.y
	const len = Math.sqrt(dx * dx + dy * dy)
	const t   = Math.max(1, thickness)
	if (len < 0.5) return undefined

	// Unit direction along the line, and the normal pointing "up" the texture
	// (screen Y grows downward, so a left-to-right line has its normal at -Y).
	const dirX = dx / len
	const dirY = dy / len
	const nX   = dirY
	const nY   = -dirX
	const half = t / 2

	const xs     = [from.x + nX * half, from.x - nX * half, to.x + nX * half, to.x - nX * half]
	const ys     = [from.y + nY * half, from.y - nY * half, to.y + nY * half, to.y - nY * half]
	const left   = Math.floor(Math.min(...xs))
	const top    = Math.floor(Math.min(...ys))
	const right  = Math.ceil(Math.max(...xs))
	const bottom = Math.ceil(Math.max(...ys))

	// Texture coordinates of a screen point: s along the line, w across it.
	const uvAt = (px: number, py: number): [number, number] => {
		const rx = px - from.x
		const ry = py - from.y
		let s    = (rx * dirX + ry * dirY) / len
		let w    = (rx * nX + ry * nY) / t + 0.5
		if (reverse) {
			s = 1 - s
			w = 1 - w
		}
		return [
			rect.u0 + s * (rect.u1 - rect.u0),
			rect.v0 + w * (rect.v1 - rect.v0),
		]
	}

	const bl = uvAt(left,  bottom)
	const tl = uvAt(left,  top)
	const tr = uvAt(right, top)
	const br = uvAt(right, bottom)

	return {
		left  : left,
		top   : top,
		width : right - left,
		height: bottom - top,
		uvs   : [bl[0], bl[1], tl[0], tl[1], tr[0], tr[1], br[0], br[1]],
	}
}
