import { Color4 } from '@dcl/sdk/math'
import ReactEcs, { UiEntity } from '@dcl/sdk/react-ecs'

import { Background, ButtonText, Column, GameIcon, getScreenPoint, getTheme, H2, Layer, particleHostLayer, Row, scaleThemeFontSize, Text, type Vec2, ZoneType } from '../../../../ui-component-kit'


export const BUTTON_HEIGHT = 36

/** Panel width in vw. Panels are centred on screen. */
export const PANEL_VW      = 50
const MARKER_Y             = 0.5

/**
 * `targets` panels have a fixed height (vh, centred on screen) so their bottom
 * edge is known. The Origin and Target rings sit in an empty strip at the
 * bottom of the body, at its outer edges. A layer's height replaces the
 * zone's, so this is a share of the whole screen.
 */
const TARGETS_PANEL_VH     = 60
const TARGETS_BOTTOM_Y     = 0.5 + TARGETS_PANEL_VH / 200
export const TARGETS_STAGE_PX = 136
const BODY_PAD_X           = 16
const BODY_PAD_BOTTOM      = 16

/** Horizontal distance from a panel edge to a marker's centre: padding plus half the label box. */
const MARKER_EDGE_PX       = BODY_PAD_X + 80

/** Width in vw of the strip on the panel's left that holds the in-panel origin ring. */
const STAGE_VW             = 12

export const ORIGIN_COLOR  = Color4.create(0.35, 1, 0.55, 1)
export const TARGET_COLOR  = Color4.create(1, 0.4, 0.45, 1)


// MARK: getTargetsStageY
/** Screen Y of the centre of a `targets` panel's bottom strip. */
function getTargetsStageY(): number {
	return getScreenPoint(0, TARGETS_BOTTOM_Y).y - BODY_PAD_BOTTOM - TARGETS_STAGE_PX / 2
}


// MARK: getOrigin
/** Screen position of the Origin marker: bottom-left of a `targets` panel's body. */
export function getOrigin(): Vec2 {
	return {
		x: getScreenPoint(0.5 - PANEL_VW / 200, 0).x + MARKER_EDGE_PX,
		y: getTargetsStageY(),
	}
}


// MARK: getTarget
/** Screen position of the Target marker: bottom-right of a `targets` panel's body. */
export function getTarget(): Vec2 {
	return {
		x: getScreenPoint(0.5 + PANEL_VW / 200, 0).x - MARKER_EDGE_PX,
		y: getTargetsStageY(),
	}
}


// MARK: getPanelOrigin
/**
 * Screen position of the in-panel Origin: the centre of the empty strip on
 * the left of `origin` panels. The ring itself is drawn here by the markers
 * overlay, so ring and emission point always match.
 */
export function getPanelOrigin(): Vec2 {
	return getScreenPoint(0.5 - PANEL_VW / 200 + STAGE_VW / 200, MARKER_Y)
}


/** Launch direction shown by the Origin arrow, in degrees (`0` = up, clockwise). Starts up and to the right. */
let streamAim     = 45
let streamAimUsed = false


// MARK: getStreamAim
/** Current launch direction, as drawn by the arrow on the Origin ring. */
export function getStreamAim(): number {
	return streamAim
}


// MARK: rerollStreamAim
/**
 * Demo behaviour for the Streams buttons: on mouse down, point the arrow a new
 * random way (except on the very first press, which keeps the starting
 * up-and-right aim), so the stream fired on mouse up goes where the arrow shows.
 */
export function rerollStreamAim(): void {
	if (streamAimUsed) streamAim = Math.random() * 360 - 180
	streamAimUsed = true
}


// MARK: iconLabel
/** Button content: a game icon followed by its label, centred in the button. */
export function iconLabel(
	icon : string,
	label: string,
) {
	const theme = getTheme()
	return (
		<UiEntity
			key         = {`label_${icon}`}
			uiTransform = {{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}
		>
			<GameIcon key="icon" icon={icon} fontSize={scaleThemeFontSize(theme.typography.size.default * 1.15)} />
			<Text key="text" value={label} textWrap="nowrap" uiTransform={{ width: 'auto', alignSelf: 'center', margin: { left: 6 } }} />
		</UiEntity>
	)
}


// MARK: particleButton
/** Full-height trigger button with a game icon and label. */
export function particleButton(
	id          : string,
	icon        : string,
	label       : string,
	callback    : () => void,
	color?      : Color4,
	onMouseDown?: () => void,
) {
	return (
		<ButtonText key={id} id={`btn_particles_${id}`} cols="auto" height={BUTTON_HEIGHT} backgroundColor={color} callback={callback} onMouseDown={onMouseDown}>
			{iconLabel(icon, label)}
		</ButtonText>
	)
}


/**
 * Where a panel's demos fire from: `none` (screen-wide effects), `targets`
 * (Origin and Target rings in a strip at the bottom of the body) or `origin` (one
 * Origin ring inside the panel).
 */
export type ParticleMarkers = 'none' | 'targets' | 'origin'

export type ParticleDemoOptions = {
	id          : string
	title       : string
	intro       : string
	markers     : ParticleMarkers
	/** Draw an arrow on the Origin ring showing `getStreamAim()`. */
	aimArrow?   : boolean
	startHidden?: boolean
}


// MARK: ParticleDemoLayer
/**
 * Base for the Particles showcase panels: chrome, title, intro, then the
 * panel's own `content()`. `origin` panels leave a strip on the left where
 * the markers overlay draws the Origin ring at `getPanelOrigin()`.
 */
export abstract class ParticleDemoLayer extends Layer {
	readonly markers      : ParticleMarkers
	readonly aimArrow     : boolean
	private readonly title: string
	private readonly intro: string

	constructor(opts: ParticleDemoOptions) {
		super({
			id             : opts.id,
			zone           : ZoneType.Default,
			canBeHidden    : true,
			startHidden    : opts.startHidden ?? true,
			showCloseButton: true,
			uiTransform    : { width: `${PANEL_VW}vw`, height: opts.markers === 'targets' ? `${TARGETS_PANEL_VH}vh` : 'auto', flexDirection: 'row', alignItems: 'stretch' },
		})
		this.markers  = opts.markers
		this.aimArrow = opts.aimArrow ?? false
		this.title    = opts.title
		this.intro    = opts.intro
	}


	// MARK: content
	/** The panel's example rows and code samples. */
	protected abstract content(): ReactEcs.JSX.Element[]


	// MARK: stage
	/** Empty full-height left strip; the markers overlay draws the Origin ring over it. */
	private stage() {
		return (
			<UiEntity
				key         = "stage"
				uiTransform = {{ width: `${STAGE_VW}vw`, minHeight: 160, flexShrink: 0 }}
			/>
		)
	}


	// MARK: targetsStage
	/** Empty strip pushed to the bottom of the body; the markers overlay draws Origin and Target over its ends. */
	private targetsStage() {
		return [
			<UiEntity key="targets_spacer" uiTransform={{ width: '100%', flexGrow: 1 }} />,
			<UiEntity key="targets_stage" uiTransform={{ width: '100%', height: TARGETS_STAGE_PX, flexShrink: 0 }} />,
		]
	}


	// MARK: body
	protected body() {
		const theme = getTheme()

		return [
			<Background key="chrome" />,
			this.markers === 'origin' ? this.stage() : null,
			<Column
				key        = "body"
				cols       = "auto"
				alignItems = "stretch"
				padding    = {{ top: 10, right: BODY_PAD_X, bottom: BODY_PAD_BOTTOM, left: this.markers === 'origin' ? 0 : BODY_PAD_X }}
				spacing    = {10}
			>
				<H2 key="title" value={this.title} />
				<Text key="intro" value={this.intro} />
				{particleHostLayer.isEnabled()
					? null
					: <Row key="row_mobile" alignItems="center">
						<Text key="mobile_note" value="Particles are off on this platform (mobile by default)." uiTransform={{ width: 'auto', flexGrow: 1 }} />
						<ButtonText key="btn_mobile" id={`btn_${this.title}_mobile`} cols={4} height={BUTTON_HEIGHT} backgroundColor={theme.colors.warning} callback={() => { particleHostLayer.setMobileEnabled(true) }}>{iconLabel('smartphone', 'Enable on mobile')}</ButtonText>
					</Row>}
				{this.content()}
				{this.markers === 'targets' ? this.targetsStage() : []}
			</Column>,
		].filter((el) => el !== null) as ReactEcs.JSX.Element[]
	}
}
