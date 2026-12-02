import ReactEcs from '@dcl/sdk/react-ecs'

import { alpha, Backdrop, ButtonText, Column, Divider, FontAwesome, getTheme, H4, Layer, Row, Text, Toggle, ZoneType } from '../../../../ui-component-kit'


let backdropOn = true


// MARK: DemoModalLayer
/**
 * Modal: title, body, footer actions, over an optional dimming backdrop.
 * A FullScreen Layer so the backdrop covers the whole screen; the dialog is a
 * centred sibling of the Backdrop (never nested inside it).
 */
export class DemoModalLayer extends Layer {
	constructor() {
		super({
			id         : 'demo-modal',
			zone       : ZoneType.FullScreen,
			canBeHidden: true,
			startHidden: true,
			showFrom   : 'top',
			zIndex     : 2000,
			uiTransform: { alignItems: 'center', justifyContent: 'center' },
		})
	}


	// MARK: body
	protected body() {
		const theme = getTheme()
		const close = () => this.hide()

		return [
			...(backdropOn ? [<Backdrop key="demo_modal_backdrop" onClick={close} />] : []),
			<Column
				key             = "demo_modal_dialog"
				width           = "34vw"
				height          = "auto"
				alignItems      = "stretch"
				spacing         = {12}
				padding         = {{ top: 16, right: 20, bottom: 20, left: 20 }}
				backgroundColor = {theme.colors.body}
				borderRadius    = {theme.border.radiusDefault}
				borderWidth     = {theme.border.width}
				borderColor     = {alpha(theme.colors.light, 0.15)}
			>
				<Row key="header" alignItems="center" justifyContent="space-between">
					<H4 key="title" value="Leave the match?" width="auto" flexShrink={1} />
					<ButtonText
						key             = "btn_modal_x"
						id              = "btn_modal_x"
						width           = {40}
						height          = {40}
						backgroundColor = {theme.colors.secondary}
						uiText          = {{ value: '' }}
						callback        = {close}
					>
						<FontAwesome icon="xmark" fontSize={20} />
					</ButtonText>
				</Row>
				<Divider key="div1" />
				<Text
					key       = "copy"
					value     = "Your team will play one short until someone joins. You keep the coins you have earned so far."
					fontColor = {alpha(theme.colors.light, 0.85)}
				/>
				<Row key="backdrop_toggle" alignItems="center">
					<Toggle key="tgl_modal_backdrop" id="tgl_modal_backdrop" defaultValue={backdropOn} onChange={(value) => { backdropOn = value }} />
					<Text key="lbl" value="Dim the screen behind (backdrop)" fontSize={theme.typography.size.small} width="auto" alignSelf="center" />
				</Row>
				<Divider key="div2" />
				<Row key="footer" justifyContent="flex-end">
					<ButtonText key="btn_modal_cancel" id="btn_modal_cancel" textLabel="Stay"  backgroundColor={theme.colors.secondary} callback={close} />
					<ButtonText key="btn_modal_ok"     id="btn_modal_ok"     textLabel="Leave" backgroundColor={theme.colors.danger}    callback={close} />
				</Row>
			</Column>,
		]
	}
}

export const demoModalLayer = new DemoModalLayer()
