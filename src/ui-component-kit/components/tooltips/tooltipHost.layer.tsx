import ReactEcs, { UiEntity } from '@dcl/sdk/react-ecs'

import { getUiScaleFactor } from '../../utils/sizing'
import { Layer } from '../layers'
import { ZoneType } from '../zones/zone.presets'
import { TooltipBubble } from './tooltip'
import { getVisibleTooltip } from './tooltip.registry'


/** Size of the invisible box the cursor bubble is centred in (virtual px). The bubble may overflow it. */
const CURSOR_BOX_WIDTH  = 640
const CURSOR_BOX_HEIGHT = 240
/** Lift above the cursor tip (virtual px). */
const CURSOR_OFFSET     = 18


// MARK: TooltipHostLayer
/**
 * Full-canvas overlay for `position="cursor"` tooltips. `SetupUiComponentKit`
 * mounts it automatically (last, on `inset: 'none'` so screen coordinates map
 * straight onto it). Anchored tooltips render inside their triggers instead.
 */
export class TooltipHostLayer extends Layer {
	constructor() {
		super({ id: 'tooltip-host', zone: ZoneType.None, inset: 'none', canBeHidden: false, zIndex: 10000 })
	}

	protected body() {
		const active  = getVisibleTooltip()
		const visible = !!active && active.config.position === 'cursor' && !!active.cursor

		// `PrimaryPointerInfo.screenCoordinates` are real px from the top-left;
		// numeric UI positions are virtual px (× uiScale at parse).
		const scale = getUiScaleFactor() || 1
		const x     = visible ? active!.cursor!.x / scale : 0
		const y     = visible ? active!.cursor!.y / scale : 0

		return (
			<UiEntity
				key         = "tooltip_host_cursor"
				uiTransform = {{
					positionType  : 'absolute',
					position      : { top: y - CURSOR_OFFSET - CURSOR_BOX_HEIGHT, left: x - CURSOR_BOX_WIDTH / 2 },
					width         : CURSOR_BOX_WIDTH,
					height        : CURSOR_BOX_HEIGHT,
					display       : visible ? 'flex' : 'none',
					flexDirection : 'column',
					alignItems    : 'center',
					justifyContent: 'flex-end',
					pointerFilter : 'none',
					zIndex        : this.zIndex,
				}}
			>
				{visible ? <TooltipBubble config={active!.config} /> : null}
			</UiEntity>
		)
	}
}


export const tooltipHostLayer = new TooltipHostLayer()
