import { engine } from '@dcl/sdk/ecs'
import { Color4 } from '@dcl/sdk/math'
import { getPlayer } from '@dcl/sdk/players'
import ReactEcs, { UiEntity } from '@dcl/sdk/react-ecs'

import { alpha, AvatarIcon, Background, ButtonText, ChoiceList, Column, DEFAULT_AVATAR_USER_ID, GameIcon, getTheme, Layer, Row, Text, ZoneType } from '../../../../ui-component-kit'


/**
 * Dialogue box variants:
 * - `continue` — portrait left, text, Continue button bottom-right
 * - `flipped`  — portrait right, text + button on the left (the other side of the conversation)
 * - `auto`     — no button; advances by itself after `duration`
 * - `confirm`  — positive + negative buttons
 * - `choice`   — question, then lettered answer rows
 * - `narrator` — no portrait, text only
 */
type DialogueVariant = 'continue' | 'flipped' | 'auto' | 'confirm' | 'choice' | 'narrator'

type DialogueStep = {
	variant  : DialogueVariant
	speaker? : string
	portrait?: 'npc' | 'player'
	text     : string | (() => string)
	/** Seconds, for `auto`. */
	duration?: number
	options? : string[]
}

const NPC_NAME   = 'Quartermaster'
const NPC_ICON   = 'pirate-captain'
const NPC_COLOR  = '#6b3a2a'
const GEAR       = ['a lantern', 'a torch', 'nothing but your wits']

let chosenGear   = -1
let declined     = false

const SCRIPT: DialogueStep[] = [
	{ variant: 'continue', speaker: NPC_NAME, portrait: 'npc',    text: 'Ahoy! The signal fire on the north cliff went out in last night\'s storm. Ships can\'t find the harbour without it.' },
	{ variant: 'flipped',  speaker: 'You',    portrait: 'player', text: 'Why hasn\'t anyone climbed up and relit it?' },
	{ variant: 'auto',     speaker: NPC_NAME, portrait: 'npc',    text: 'The path is crumbling and the wind up there would knock a goat off its hooves…', duration: 4 },
	{ variant: 'confirm',  speaker: NPC_NAME, portrait: 'npc',    text: 'You look steadier than a goat. Will you relight the fire for us?' },
	{ variant: 'choice',   speaker: NPC_NAME, portrait: 'npc',    text: 'Good! What will you take with you?', options: ['A lantern — slow, but it won\'t blow out', 'A torch — bright, if a little toasty', 'Nothing. I see fine in the dark.'] },
	{ variant: 'narrator', text: () => declined
		? 'The Quartermaster sighs and turns back to the sea. Perhaps someone else will go.'
		: `You set off for the north cliff with ${GEAR[Math.max(0, chosenGear)]} as the sun begins to set.` },
]

const JUMPS: { label: string, step: number }[] = [
	{ label: 'Continue', step: 0 },
	{ label: 'Flipped',  step: 1 },
	{ label: 'Auto',     step: 2 },
	{ label: 'Confirm',  step: 3 },
	{ label: 'Choice',   step: 4 },
	{ label: 'Narrator', step: 5 },
]

let stepIndex   = 0
let autoElapsed = 0

const PORTRAIT_SIZE = 128


// MARK: goToStep
function goToStep(index: number) {
	stepIndex   = ((index % SCRIPT.length) + SCRIPT.length) % SCRIPT.length
	autoElapsed = 0
	if (stepIndex === 0) {
		chosenGear = -1
		declined   = false
	}
}


// MARK: Portrait
function Portrait({ who }: { key?: string, who: 'npc' | 'player' }) {
	const theme = getTheme()
	if (who === 'player') {
		return (
			<AvatarIcon
				userId          = {getPlayer()?.userId ?? DEFAULT_AVATAR_USER_ID}
				width           = {PORTRAIT_SIZE}
				height          = {PORTRAIT_SIZE}
				backgroundColor = {theme.colors.info}
				borderRadius    = {theme.border.radiusDefault}
			/>
		)
	}
	return (
		<Column
			width           = {PORTRAIT_SIZE}
			height          = {PORTRAIT_SIZE}
			alignItems      = "center"
			justifyContent  = "center"
			backgroundColor = {Color4.fromHexString(NPC_COLOR)}
			borderRadius    = {theme.border.radiusDefault}
		>
			<GameIcon icon={NPC_ICON} fontSize={120} />
		</Column>
	)
}


// MARK: DemoDialoguesLayer
/**
 * Bottom-of-screen dialogue box that plays a short scripted conversation
 * covering every variant. The chips above the box jump straight to one.
 */
export class DemoDialoguesLayer extends Layer {
	constructor() {
		super({
			id         : 'demo-dialogues',
			zone       : ZoneType.BottomCenter,
			canBeHidden: true,
			startHidden: true,
			showFrom   : 'bottom',
			// BottomCenter is pinned by left / right insets (25% each), which win over
			// `width` — narrow the box by widening those insets.
			uiTransform: { height: 'auto', position: { right: '30%', bottom: 8, left: '30%' } },
		})

		// Auto-advance for the buttonless variant (only while the box is showing).
		engine.addSystem((dt: number) => {
			const step = SCRIPT[stepIndex]
			if (this.visibility.isHidden || step.variant !== 'auto') return
			autoElapsed += dt
			if (autoElapsed >= (step.duration ?? 4)) goToStep(stepIndex + 1)
		})
	}


	// MARK: actions
	private actions(step: DialogueStep) {
		const theme = getTheme()
		const next  = () => goToStep(stepIndex + 1)

		switch (step.variant) {
			case 'continue':
			case 'narrator':
				return (
					<Row key="actions" justifyContent="flex-end">
						<ButtonText key="btn_dlg_continue" id="btn_dlg_continue" textLabel="Continue" callback={next} />
					</Row>
				)
			case 'flipped':
				return (
					<Row key="actions" justifyContent="flex-start">
						<ButtonText key="btn_dlg_continue_l" id="btn_dlg_continue_l" textLabel="Continue" callback={next} />
					</Row>
				)
			case 'auto': {
				const pct = Math.min(100, (autoElapsed / (step.duration ?? 4)) * 100)
				return (
					<UiEntity
						key          = "actions"
						uiTransform  = {{ width: '100%', height: 4, borderRadius: 2, flexShrink: 0, margin: { top: 8 } }}
						uiBackground = {{ color: alpha(theme.colors.light, 0.15) }}
					>
						<UiEntity uiTransform={{ width: `${pct}%`, height: '100%', borderRadius: 2 }} uiBackground={{ color: theme.colors.primary }} />
					</UiEntity>
				)
			}
			case 'confirm':
				return (
					<Row key="actions" justifyContent="flex-end">
						<ButtonText key="btn_dlg_decline" id="btn_dlg_decline" textLabel="Decline" backgroundColor={theme.colors.danger}  callback={() => { declined = true; goToStep(SCRIPT.length - 1) }} />
						<ButtonText key="btn_dlg_accept"  id="btn_dlg_accept"  textLabel="Accept"  backgroundColor={theme.colors.success} callback={next} />
					</Row>
				)
			case 'choice':
				return (
					<ChoiceList
						key      = "actions"
						id       = "dlg_choice"
						options  = {step.options ?? []}
						prefix   = "letters"
						cols     = {12}
						onSelect = {(index) => { chosenGear = index; next() }}
					/>
				)
		}
	}


	// MARK: body
	protected body() {
		const theme   = getTheme()
		const step    = SCRIPT[stepIndex]
		const text    = typeof step.text === 'function' ? step.text() : step.text
		const flipped = step.variant === 'flipped'

		const portrait = step.portrait
			? (
				<Column key="portrait" cols={3} alignItems="center">
					<Portrait who={step.portrait} />
				</Column>
			)
			: null

		const copy = (
			<Column key="copy" cols="auto" alignItems="stretch" spacing={8}>
				{step.speaker
					? <Text key="speaker" value={step.speaker} fontSize={theme.typography.size.h5} fontColor={flipped ? theme.colors.info : theme.colors.primary} textWrap="nowrap" />
					: null}
				<Text
					key       = "line"
					value     = {text}
					fontColor = {theme.colors.light}
					textAlign = {step.variant === 'narrator' ? 'middle-center' : 'top-left'}
					minHeight = {64}
				/>
				{this.actions(step)}
			</Column>
		)

		return [
			<Background key="demo_dialogue_chrome" backgroundColor={alpha(theme.colors.dark, 0.92)} />,
			// Variant shortcuts, floating above the box (absolute — not part of the dialogue).
			<UiEntity
				key         = "demo_dialogue_jumps"
				uiTransform = {{ positionType: 'absolute', position: { bottom: '100%', left: 0 }, width: '100%', flexDirection: 'row', justifyContent: 'center', padding: { bottom: 10 } }}
			>
				{JUMPS.map((jump) => {
					const on = jump.step === stepIndex
					const id = `btn_dlg_jump_${jump.step}${on ? '_on' : ''}`
					return (
						<ButtonText
							key             = {id}
							id              = {id}
							textLabel       = {jump.label}
							height          = {30}
							width           = {110}
							margin          = {{ right: 4, left: 4 }}
							fontSize        = {theme.typography.size.small}
							backgroundColor = {on ? theme.colors.primary : theme.colors.secondary}
							callback        = {() => goToStep(jump.step)}
						/>
					)
				})}
			</UiEntity>,
			<Row key="demo_dialogue_row" alignItems="flex-start" padding={{ top: 16, right: 16, bottom: 16, left: 16 }}>
				{flipped ? [copy, portrait] : [portrait, copy]}
			</Row>,
		]
	}
}

export const demoDialoguesLayer = new DemoDialoguesLayer()
