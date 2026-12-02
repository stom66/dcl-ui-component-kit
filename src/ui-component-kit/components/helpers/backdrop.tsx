import { Color4 } from '@dcl/sdk/math'
import ReactEcs, { UiEntity } from '@dcl/sdk/react-ecs'


export type BackdropProps = {
	key?     : string
	/** Overlay opacity, 0–1. Defaults to 0.6. */
	opacity? : number
	/** Defaults to black. Alpha is taken from `opacity`. */
	color?   : Color4
	/** Fires on press — e.g. close the modal when the player clicks outside it. */
	onClick? : () => void
	zIndex?  : number
}


// MARK: Backdrop
/**
 * Semi-transparent overlay that dims what is behind a modal and blocks clicks
 * to it (Bootstrap's "modal backdrop"). It fills its parent, so put it as the
 * first child of a `ZoneType.FullScreen` Layer, with the dialog as a sibling:
 *
 * ```tsx
 * return [
 * 	<Backdrop key="backdrop" onClick={() => this.hide()} />,
 * 	<Column key="dialog" …>…</Column>,
 * ]
 * ```
 */
export function Backdrop({ key, opacity = 0.6, color, onClick, zIndex }: BackdropProps) {
	const base = color ?? Color4.Black()
	return (
		<UiEntity
			key         = {key ?? 'backdrop'}
			uiTransform = {{
				positionType : 'absolute',
				position     : { top: 0, right: 0, bottom: 0, left: 0 },
				width        : '100%',
				height       : '100%',
				pointerFilter: 'block',
				...(zIndex !== undefined ? { zIndex } : {}),
			}}
			uiBackground = {{ color: Color4.create(base.r, base.g, base.b, opacity) }}
			onMouseDown  = {onClick}
		/>
	)
}
