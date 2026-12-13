import ReactEcs from '@dcl/sdk/react-ecs'

import { Background, ButtonText, Column, getTheme, H2, Label, Layer, Row, Stepper, ZoneType } from '../../../../ui-component-kit'


const OBJECTIVES = [
	{ label: 'Talk to the Quartermaster', description: 'He is waiting by the docks.' },
	{ label: 'Collect 5 driftwood',       description: 'Washed up along the north beach.' },
	{ label: 'Repair the signal fire' },
	{ label: 'Light the fire at dusk',    description: 'Only works after 18:00 scene time.' },
]

const CHECKOUT = [
	{ label: 'Cart',     description: '3 items' },
	{ label: 'Shipping' },
	{ label: 'Payment' },
	{ label: 'Done' },
]

let completed         = 1
let checkoutCompleted = 1


// MARK: DemoStepperLayer
/** Objective list (vertical) and checkout progress (horizontal) built with Stepper. */
export class DemoStepperLayer extends Layer {
	constructor() {
		super({
			id             : 'demo-stepper',
			zone           : ZoneType.Default,
			canBeHidden    : true,
			startHidden    : true,
			showCloseButton: true,
			uiTransform    : { width: '40vw', height: 'auto' },
		})
	}


	// MARK: body
	protected body() {
		const theme = getTheme()

		return [
			<Background key="demo_stepper_chrome" />,
			<Column
				key        = "demo_stepper_body"
				cols       = {12}
				alignItems = "stretch"
				padding    = {{ top: 10, right: 16, bottom: 16, left: 16 }}
				spacing    = {10}
			>
				<H2 key="title" value="Stepper" />
				<Label key="lbl" cols={12} value={`Objectives · ${completed} / ${OBJECTIVES.length} done`} backgroundColor={theme.colors.secondary} />
				<Stepper key="demo_stepper" steps={OBJECTIVES} completed={completed} />
				<Row key="controls">
					<ButtonText key="btn_step_next"  id="btn_step_next"  textLabel="Complete next" cols="auto" backgroundColor={theme.colors.success} callback={() => { completed = Math.min(OBJECTIVES.length, completed + 1) }} />
					<ButtonText key="btn_step_reset" id="btn_step_reset" textLabel="Reset"         cols="auto" backgroundColor={theme.colors.secondary} callback={() => { completed = 0 }} />
				</Row>
				<Label key="lbl_h" cols={12} value={`Horizontal · step ${Math.min(checkoutCompleted + 1, CHECKOUT.length)} of ${CHECKOUT.length}`} backgroundColor={theme.colors.secondary} />
				<Stepper key="demo_stepper_h" orientation="horizontal" steps={CHECKOUT} completed={checkoutCompleted} completedIcon="check" />
				<Row key="controls_h">
					<ButtonText key="btn_step_h_back" id="btn_step_h_back" textLabel="Back"     cols="auto" backgroundColor={theme.colors.secondary} callback={() => { checkoutCompleted = Math.max(0, checkoutCompleted - 1) }} />
					<ButtonText key="btn_step_h_next" id="btn_step_h_next" textLabel="Continue" cols="auto" backgroundColor={theme.colors.primary}   callback={() => { checkoutCompleted = Math.min(CHECKOUT.length, checkoutCompleted + 1) }} />
				</Row>
			</Column>,
		]
	}
}

export const demoStepperLayer = new DemoStepperLayer()
