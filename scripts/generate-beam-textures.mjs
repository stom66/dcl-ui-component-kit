#!/usr/bin/env node
/**
 * Paints the UiBeam textures: white beams on transparent backgrounds, tinted
 * at runtime. Each beam runs left to right along the middle of its image with
 * fully transparent edges, because `UiBeam` samples outside the image with
 * clamp wrap and the edge pixels must show nothing.
 *
 *   npm run generate-beam-textures
 *
 * Writes to assets/images/ui-component-kit/:
 *   beam-taper.png        soft glow, tapered to a point at both ends
 *   beam-laser.png        solid core with a soft halo and short rounded caps
 *   beam-comet.png        thin start that swells to a rounded head
 *   beam-lightning-1..4   jagged bolts with a glow; cycle them to crackle
 */

import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import zlib from 'node:zlib'

const ROOT    = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT_DIR = join(ROOT, 'assets', 'images', 'ui-component-kit')

/** Beam image size. Long and thin so the length keeps its detail. */
const BEAM_W = 1024
const BEAM_H = 128

/** Lightning images are taller so the bolt has room to wander. */
const BOLT_H = 256

/** Transparent margin kept on every edge, in px. */
const MARGIN = 3


// MARK: encodePng
/** Minimal RGBA8 PNG encoder (no dependencies). */
function encodePng(width, height, rgba) {
	const chunk = (type, data) => {
		const len  = Buffer.alloc(4)
		len.writeUInt32BE(data.length)
		const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
		const crc  = Buffer.alloc(4)
		crc.writeUInt32BE(zlib.crc32(body) >>> 0)
		return Buffer.concat([len, body, crc])
	}

	const ihdr = Buffer.alloc(13)
	ihdr.writeUInt32BE(width, 0)
	ihdr.writeUInt32BE(height, 4)
	ihdr[8]  = 8 // bit depth
	ihdr[9]  = 6 // RGBA
	ihdr[10] = 0
	ihdr[11] = 0
	ihdr[12] = 0

	const stride = width * 4
	const raw    = Buffer.alloc((stride + 1) * height)
	for (let y = 0; y < height; y++) {
		raw[y * (stride + 1)] = 0 // filter: none
		rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride)
	}

	return Buffer.concat([
		Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
		chunk('IHDR', ihdr),
		chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
		chunk('IEND', Buffer.alloc(0)),
	])
}


// MARK: clamp01
const clamp01 = (n) => Math.min(1, Math.max(0, n))


// MARK: smoothstep
const smoothstep = (a, b, x) => {
	const t = clamp01((x - a) / (b - a))
	return t * t * (3 - 2 * t)
}


// MARK: paint
/**
 * Paints a white image whose alpha comes from `alphaAt(u, v)`, where `u` runs
 * 0-1 along the usable length and `v` runs -1 (bottom) to 1 (top) across the
 * usable height. The margin stays fully transparent.
 */
function paint(width, height, alphaAt) {
	const rgba = Buffer.alloc(width * height * 4)
	const useW = width - MARGIN * 2
	const useH = height - MARGIN * 2

	for (let py = MARGIN; py < height - MARGIN; py++) {
		for (let px = MARGIN; px < width - MARGIN; px++) {
			const u = (px - MARGIN + 0.5) / useW
			const v = 1 - 2 * (py - MARGIN + 0.5) / useH
			const i = (py * width + px) * 4
			rgba[i]     = 255
			rgba[i + 1] = 255
			rgba[i + 2] = 255
			rgba[i + 3] = Math.round(clamp01(alphaAt(u, v)) * 255)
		}
	}
	return rgba
}


// MARK: glowAcross
/** Bright core plus a soft halo across a beam of half-width `half` (0-1). */
function glowAcross(v, half, core) {
	if (half <= 0) return 0
	const d     = Math.abs(v) / half
	const inner = 1 - smoothstep(core * 0.6, core, d)
	const halo  = Math.exp(-d * d * 3.2) * (1 - smoothstep(0.85, 1, d))
	return Math.max(inner, halo * 0.75)
}


// MARK: taper
const taper = paint(BEAM_W, BEAM_H, (u, v) => {
	const half = Math.pow(Math.sin(Math.PI * u), 0.75)
	return glowAcross(v, half, 0.35)
})


// MARK: laser
const laser = paint(BEAM_W, BEAM_H, (u, v) => {
	// Short rounded caps: the half-width follows a circle over the last 3% at each end.
	const capLen = 0.03
	const edge   = Math.min(u, 1 - u)
	const half   = edge >= capLen ? 1 : Math.sqrt(Math.max(0, 1 - Math.pow(1 - edge / capLen, 2)))
	return glowAcross(v, half, 0.45)
})


// MARK: comet
const comet = paint(BEAM_W, BEAM_H, (u, v) => {
	// Swells from a thread to full width, with a round head over the last 6%.
	const head  = 0.06
	const grow  = 0.08 + 0.92 * Math.pow(Math.min(1, u / (1 - head)), 1.6)
	const capT  = u <= 1 - head ? 1 : Math.sqrt(Math.max(0, 1 - Math.pow((u - (1 - head)) / head, 2)))
	const fade  = smoothstep(0, 0.25, u)
	return glowAcross(v, grow * capT, 0.4) * fade
})


// MARK: makeBolt
/**
 * One jagged lightning path by midpoint displacement: `points` evenly spaced
 * along `u`, each with a `v` offset, pinned to the centre at both ends.
 */
function makeBolt(seed) {
	let state = seed
	const rand = () => {
		state = (state * 1664525 + 1013904223) % 4294967296
		return state / 4294967296
	}

	const count = 129
	const ys    = new Array(count).fill(0)
	const split = (a, b, rough) => {
		if (b - a < 2) return
		const mid = (a + b) >> 1
		ys[mid]   = (ys[a] + ys[b]) / 2 + (rand() - 0.5) * rough
		split(a, mid, rough * 0.55)
		split(mid, b, rough * 0.55)
	}
	split(0, count - 1, 1.1)

	// Keep the bolt inside the image with room for its glow.
	const peak = Math.max(...ys.map(Math.abs)) || 1
	return ys.map((y) => (y / peak) * 0.62)
}


// MARK: boltAlpha
/** Distance from (u, v) to the bolt polyline, turned into a core and glow. */
function boltAlpha(bolt) {
	const count  = bolt.length
	const aspect = (BEAM_W - MARGIN * 2) / ((BOLT_H - MARGIN * 2) / 2)

	return (u, v) => {
		const seg = Math.min(count - 2, Math.floor(u * (count - 1)))
		let best  = Infinity
		// Check nearby segments; distances measured in half-height units.
		for (let s = Math.max(0, seg - 2); s <= Math.min(count - 2, seg + 2); s++) {
			const ax = (s / (count - 1)) * aspect
			const ay = bolt[s]
			const bx = ((s + 1) / (count - 1)) * aspect
			const by = bolt[s + 1]
			const px = u * aspect
			const dx = bx - ax
			const dy = by - ay
			const t  = clamp01(((px - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy))
			const qx = ax + dx * t - px
			const qy = ay + dy * t - v
			best     = Math.min(best, Math.sqrt(qx * qx + qy * qy))
		}
		// Thin near the ends so the bolt meets its endpoints cleanly.
		const ends = smoothstep(0, 0.04, u) * smoothstep(0, 0.04, 1 - u)
		const core = 1 - smoothstep(0.02, 0.045, best)
		const glow = Math.exp(-Math.pow(best / 0.12, 2)) * 0.55
		return Math.max(core, glow) * ends
	}
}


writeFileSync(join(OUT_DIR, 'beam-taper.png'), encodePng(BEAM_W, BEAM_H, taper))
writeFileSync(join(OUT_DIR, 'beam-laser.png'), encodePng(BEAM_W, BEAM_H, laser))
writeFileSync(join(OUT_DIR, 'beam-comet.png'), encodePng(BEAM_W, BEAM_H, comet))

const BOLT_SEEDS = [7, 4242, 90210, 123457]
BOLT_SEEDS.forEach((seed, i) => {
	writeFileSync(join(OUT_DIR, `beam-lightning-${i + 1}.png`), encodePng(BEAM_W, BOLT_H, paint(BEAM_W, BOLT_H, boltAlpha(makeBolt(seed)))))
})

console.log(`generate-beam-textures: wrote beam-taper, beam-laser, beam-comet (${BEAM_W}×${BEAM_H}) and beam-lightning-1..4 (${BEAM_W}×${BOLT_H}) to ${OUT_DIR}`)
