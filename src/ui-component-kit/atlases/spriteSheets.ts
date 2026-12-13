import { atlasSpritesDebrisBeam, atlasSpritesDebrisBlock, atlasSpritesDebrisSlab, atlasSpritesDebrisWedge, atlasSpritesDustBurst, atlasSpritesDustPuff, atlasSpritesDustShockwaveSide, atlasSpritesDustShockwaveTop, atlasSpritesEnergyBurst, atlasSpritesExplosion, atlasSpritesExplosionAerial, atlasSpritesExplosionGround, atlasSpritesFeathers, atlasSpritesImpact, atlasSpritesSplat, atlasSpritesStompRing, atlasSpritesStompSide } from './atlases'
import type { TextureAtlas } from './textureAtlas'


/** Broad grouping for galleries and pickers. */
export type SpriteSheetCategory = 'explosion' | 'dust' | 'debris' | 'burst' | 'flutter'


// MARK: SpriteSheet
/**
 * An animated sprite sheet: its atlas, how many cells hold frames, and
 * whether the animation loops. `SpriteIcon` and UI particles both take one.
 */
export type SpriteSheet = {
	/** Display name for galleries and pickers. */
	label    : string
	/** Grid and texture. */
	atlas    : TextureAtlas
	/** Used cells, counted left to right, top to bottom. Defaults to every cell. */
	frames?  : number
	/**
	 * True when the last frame flows back into the first (tumbling debris,
	 * fluttering feathers). False for one-shots (explosions, dust bursts)
	 * that play once from start to finish.
	 */
	loop     : boolean
	/** Playback rate that looks right at a typical size. */
	fps      : number
	category : SpriteSheetCategory
}


// MARK: spriteSheets
/**
 * Stock animated effect sheets, keyed by name. Shared by `SpriteIcon` and
 * UI particles, e.g. `UiParticles.burst({ sheet: spriteSheets.explosion })`.
 */
export const spriteSheets = {
	explosion          : { label: 'Explosion',             atlas: atlasSpritesExplosion,         frames: 36, loop: false, fps: 30, category: 'explosion' },
	explosionAerial    : { label: 'Aerial explosion',      atlas: atlasSpritesExplosionAerial,   frames: 61, loop: false, fps: 40, category: 'explosion' },
	explosionGround    : { label: 'Ground explosion',      atlas: atlasSpritesExplosionGround,   frames: 61, loop: false, fps: 40, category: 'explosion' },
	impact             : { label: 'Impact',                atlas: atlasSpritesImpact,            frames: 61, loop: false, fps: 40, category: 'explosion' },
	splat              : { label: 'Splat',                 atlas: atlasSpritesSplat,             frames: 36, loop: false, fps: 30, category: 'burst'     },
	energyBurst        : { label: 'Energy burst',          atlas: atlasSpritesEnergyBurst,       frames: 36, loop: false, fps: 30, category: 'burst'     },
	dustBurst          : { label: 'Dust burst',            atlas: atlasSpritesDustBurst,         frames: 61, loop: false, fps: 40, category: 'dust'      },
	dustPuff           : { label: 'Dust puff',             atlas: atlasSpritesDustPuff,          frames: 60, loop: false, fps: 40, category: 'dust'      },
	dustShockwaveSide  : { label: 'Shockwave (side)',      atlas: atlasSpritesDustShockwaveSide, frames: 60, loop: false, fps: 40, category: 'dust'      },
	dustShockwaveTop   : { label: 'Shockwave (top)',       atlas: atlasSpritesDustShockwaveTop,  frames: 60, loop: false, fps: 40, category: 'dust'      },
	stompRing          : { label: 'Stomp ring',            atlas: atlasSpritesStompRing,         frames: 61, loop: false, fps: 40, category: 'dust'      },
	stompSide          : { label: 'Stomp (side)',          atlas: atlasSpritesStompSide,         frames: 61, loop: false, fps: 40, category: 'dust'      },
	debrisBlock        : { label: 'Debris block',          atlas: atlasSpritesDebrisBlock,       frames: 64, loop: true,  fps: 32, category: 'debris'    },
	debrisSlab         : { label: 'Debris slab',           atlas: atlasSpritesDebrisSlab,        frames: 64, loop: true,  fps: 26, category: 'debris'    },
	debrisWedge        : { label: 'Debris wedge',          atlas: atlasSpritesDebrisWedge,       frames: 64, loop: true,  fps: 37, category: 'debris'    },
	debrisBeam         : { label: 'Debris beam',           atlas: atlasSpritesDebrisBeam,        frames: 64, loop: true,  fps: 29, category: 'debris'    },
	feathers           : { label: 'Feathers',              atlas: atlasSpritesFeathers,          frames: 16, loop: true,  fps: 12, category: 'flutter'   },
} satisfies Record<string, SpriteSheet>

/** Key of a stock sheet in `spriteSheets`. */
export type SpriteSheetName = keyof typeof spriteSheets
