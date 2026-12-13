import { Color4 } from '@dcl/sdk/math'
import ReactEcs, { UiEntity } from '@dcl/sdk/react-ecs'

import { atlasParticles, getTheme, Icon, Layer, particleHostLayer, UiBeam, type Vec2, ZoneType } from '../../../../ui-component-kit'

import { PARTICLE_PANEL_LAYERS } from './demo.particles.panels'
import { getOrigin, getPanelOrigin, getStreamAim, getTarget, ORIGIN_COLOR, TARGET_COLOR } from './demo.particles.shared'


/** Marker ring size and label box, in px. */
const MARKER_SIZE  = 96
const MARKER_LABEL = 160

/** Aim arrow: shaft start and length from the ring centre, chevron arm length and spread, line thickness (px / degrees). */
const AIM_START    = 44
const AIM_LENGTH   = 72
const AIM_ARM      = 20
const AIM_SPREAD   = 35
const AIM_WIDTH    = 12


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


	// MARK: aimArrow
	/** Arrow out of the ring at `at`, pointing along `aimDeg` (`0` = up, clockwise), with a chevron tip. */
	private aimArrow(
		at    : Vec2,
		aimDeg: number,
	) {
		const dir   = (deg: number): Vec2 => ({ x: Math.sin(deg * Math.PI / 180), y: -Math.cos(deg * Math.PI / 180) })
		const along = dir(aimDeg)
		const start = { x: at.x + along.x * AIM_START, y: at.y + along.y * AIM_START }
		const tip   = { x: start.x + along.x * AIM_LENGTH, y: start.y + along.y * AIM_LENGTH }
		const armL  = dir(aimDeg + 180 - AIM_SPREAD)
		const armR  = dir(aimDeg + 180 + AIM_SPREAD)

		return [
			<UiBeam key="aim_shaft" id="aim_shaft" from={start} to={tip} style="laser" thickness={AIM_WIDTH} color={ORIGIN_COLOR} />,
			<UiBeam key="aim_left"  id="aim_left"  from={tip} to={{ x: tip.x + armL.x * AIM_ARM, y: tip.y + armL.y * AIM_ARM }} style="laser" thickness={AIM_WIDTH} color={ORIGIN_COLOR} />,
			<UiBeam key="aim_right" id="aim_right" from={tip} to={{ x: tip.x + armR.x * AIM_ARM, y: tip.y + armR.y * AIM_ARM }} style="laser" thickness={AIM_WIDTH} color={ORIGIN_COLOR} />,
		]
	}


	// MARK: body
	protected body() {
		if (!particleHostLayer.isEnabled()) return []

		const open = PARTICLE_PANEL_LAYERS.find((layer) => !layer.visibility.isHidden)
		if (open?.markers === 'targets') {
			return [
				this.marker('marker_origin', 'Origin', getOrigin(), ORIGIN_COLOR),
				this.marker('marker_target', 'Target', getTarget(), TARGET_COLOR),
				...(open.aimArrow ? this.aimArrow(getOrigin(), getStreamAim()) : []),
			]
		}
		if (open?.markers === 'origin') {
			return [this.marker('marker_panel_origin', 'Origin', getPanelOrigin(), ORIGIN_COLOR)]
		}
		return []
	}
}

export const demoParticleMarkersLayer = new DemoParticleMarkersLayer()
