import { demoParticlesAmbientLayer } from './demo.particles.ambient.layer'
import { demoParticlesBeamsLayer } from './demo.particles.beams.layer'
import { demoParticlesBurstsLayer } from './demo.particles.bursts.layer'
import { demoParticlesCurvesLayer } from './demo.particles.curves.layer'
import { demoParticlesEffectsLayer } from './demo.particles.effects.layer'
import type { ParticleDemoLayer } from './demo.particles.shared'
import { demoParticlesSmokeLayer } from './demo.particles.smoke.layer'
import { demoParticlesStreamsLayer } from './demo.particles.streams.layer'
import { demoParticlesTextLayer } from './demo.particles.text.layer'


/** Particle demo panels (opened from the Particles sidebar), in sidebar order. */
export const PARTICLE_PANEL_LAYERS: ParticleDemoLayer[] = [
	demoParticlesAmbientLayer,
	demoParticlesBurstsLayer,
	demoParticlesStreamsLayer,
	demoParticlesBeamsLayer,
	demoParticlesEffectsLayer,
	demoParticlesCurvesLayer,
	demoParticlesTextLayer,
	demoParticlesSmokeLayer,
]
