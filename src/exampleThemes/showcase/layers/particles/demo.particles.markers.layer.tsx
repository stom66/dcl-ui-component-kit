import { Color4 } from '@dcl/sdk/math'
import ReactEcs, { UiEntity } from '@dcl/sdk/react-ecs'

import { atlasParticles, getTheme, Icon, Layer, particleHostLayer, type Vec2, ZoneType } from '../../../../ui-component-kit'

import { PARTICLE_PANEL_LAYERS } from './demo.particles.panels'
import { getOrigin, getPanelOrigin, getTarget, ORIGIN_COLOR, TARGET_COLOR } from './demo.particles.shared'


/** Marker ring size and label box, in px. */
const MARKER_SIZE  = 96
const MARKER_LABEL = 160


// MARK: DemoParticleMarkersLayer
/**
 * Full-screen overlay with the Origin and Target rings that the burst and
 * stream demos fire from and to: at the bottom corners of the panel body for
 * `targets` panels (Streams), one inside the panel's left strip for
 * `origin` panels. Ring and emission share one position, so they line up.
 */
export class DemoParticleMarkersLayer extends Layer {
	constructor() {
		super({
			id         : 'demo-particle-markers',
			zone       : ZoneType.FullScreen,
			canBeHidden: false,
			zIndex     : 3900,
			uiTransform: {
				flexDirection : 'column',
				justifyContent: 'flex-start',
				alignItems    : 'flex-start',
				borderWidth   : 0,
				pointerFilter : 'none',
			},
		})
	}


	// MARK: marker
	/** One labelled ring centred on `at`. */
	private marker(
		key  : string,
		label: string,
		at   : Vec2,
		color: Color4,
	) {
		const theme = getTheme()

		return (
			<UiEntity
				key         = {key}
				uiTransform = {{
					positionType : 'absolute',
					position     : { left: Math.round(at.x - MARKER_LABEL / 2), top: Math.round(at.y - MARKER_SIZE / 2) },
					width        : MARKER_LABEL,
					flexDirection: 'column',
					alignItems   : 'center',
					pointerFilter: 'none',
				}}
			>
				<Icon
					key           = {`${key}_ring`}
					src           = {atlasParticles.source}
					uvs           = {atlasParticles.uv.ring}
					width         = {MARKER_SIZE}
					height        = {MARKER_SIZE}
					iconColor     = {color}
					pointerFilter = "none"
				/>
				<UiEntity
					key         = {`${key}_label`}
					uiTransform = {{ width: MARKER_LABEL, height: 32, pointerFilter: 'none' }}
					uiText      = {{ value: label, fontSize: theme.typography.size.small, color: color, textAlign: 'middle-center' }}
				/>
			</UiEntity>
		)
	}


	// MARK: body
	protected body() {
		if (!particleHostLayer.isEnabled()) return []

		const open = PARTICLE_PANEL_LAYERS.find((layer) => !layer.visibility.isHidden)
		if (open?.markers === 'targets') {
			return [
				this.marker('marker_origin', 'Origin', getOrigin(), ORIGIN_COLOR),
				this.marker('marker_target', 'Target', getTarget(), TARGET_COLOR),
			]
		}
		if (open?.markers === 'origin') {
			return [this.marker('marker_panel_origin', 'Origin', getPanelOrigin(), ORIGIN_COLOR)]
		}
		return []
	}
}

export const demoParticleMarkersLayer = new DemoParticleMarkersLayer()
