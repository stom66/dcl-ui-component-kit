import ReactEcs from '@dcl/sdk/react-ecs'
import { openExternalUrl } from '~system/RestrictedActions'

import { Background, ButtonText, Column, FontAwesome, getTheme, H2, Layer, Row, scaleThemeFontSize, Text, ZoneType } from '../../../ui-component-kit'


const REPO_URL = 'https://github.com/stom66/dcl-ui-component-kit'


// MARK: openRepo
/** Opens the kit's GitHub repository in the player's browser (asks for confirmation first). */
function openRepo() {
	void openExternalUrl({ url: REPO_URL })
}


// MARK: WelcomeLayer
/** Showcase welcome panel, shown on load: what DUCK is, how to browse the demos, and a link to the repository. */
export class WelcomeLayer extends Layer {
	constructor() {
		super({
			id             : 'welcome',
			zone           : ZoneType.Default,
			canBeHidden    : true,
			startHidden    : false,
			showCloseButton: true,
			uiTransform    : { width: '40vw', height: 'auto' },
		})
	}


	// MARK: body
	protected body() {
		const theme = getTheme()

		return [
			<Background key="chrome" />,
			<Column
				key        = "body"
				cols       = {12}
				alignItems = "stretch"
				padding    = {{ top: 12, right: 20, bottom: 20, left: 20 }}
				spacing    = {12}
			>
				<H2 key="title" value="Welcome to DUCK" />
				<Text key="browse" value="Use the menu at the top to browse the components, layouts, particles and zones." />
				<Text key="more" value="For more info, see the GitHub repository." />
				<Row key="row_repo" justifyContent="flex-start">
					<ButtonText key="btn_repo" id="btn_welcome_repo" cols={6} height={40} backgroundColor={theme.colors.primary} callback={openRepo}>
						<Row key="repo_label" alignItems="center" justifyContent="center" spacing={8}>
							<FontAwesome key="repo_icon" icon="github" fontSize={scaleThemeFontSize(theme.typography.size.default * 1.15)} />
							<Text key="repo_text" value="GitHub repository" width="auto" textWrap="nowrap" />
						</Row>
					</ButtonText>
				</Row>
			</Column>,
		]
	}
}

export const welcomeLayer = new WelcomeLayer()
