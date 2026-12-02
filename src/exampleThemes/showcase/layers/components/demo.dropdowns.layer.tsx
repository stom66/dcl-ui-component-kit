import ReactEcs from '@dcl/sdk/react-ecs'

import { alpha, Background, ButtonText, Column, ColumnReverse, Dropdown, DropdownDivider, DropdownItem, getTheme, H2, Label, Layer, Row, showToast, Text, ZoneType, type DropdownDirection } from '../../../../ui-component-kit'


const SORT_OPTIONS = ['Name', 'Level', 'Last online']
let sortBy         = SORT_OPTIONS[0]

const DIRECTIONS: DropdownDirection[] = ['right', 'up', 'center', 'left']


// MARK: notify
function notify(value: string) {
	showToast({
		position: 'bottom',
		duration: 1.5,
		width   : 260,
		height  : 44,
		content : () => <Label value={value} width="100%" height="100%" />,
	})
}


// MARK: DemoDropdownsLayer
/** Dropdown menus: overlay behaviour, directions, a select-style menu, click-off to close. */
export class DemoDropdownsLayer extends Layer {
	constructor() {
		super({
			id             : 'demo-dropdowns',
			zone           : ZoneType.Default,
			canBeHidden    : true,
			startHidden    : true,
			showCloseButton: true,
			uiTransform    : { width: '52vw', height: 'auto' },
		})
	}


	// MARK: body
	protected body() {
		const theme = getTheme()

		return [
			<Background key="demo_dropdowns_chrome" />,
			<Column
				key        = "demo_dropdowns_body"
				cols       = {12}
				alignItems = "stretch"
				padding    = {{ top: 10, right: 16, bottom: 16, left: 16 }}
				spacing    = {10}
			>
				<H2 key="title" value="Dropdowns" />
				<Text
					key       = "intro"
					value     = "Menus open over the layout instead of pushing it. Click anywhere else to close one."
					fontSize  = {theme.typography.size.small}
					fontColor = {alpha(theme.colors.light, 0.75)}
				/>

				<Label key="lbl_dirs" cols={12} value="Direction: right · up · center · left" backgroundColor={theme.colors.secondary} />
				{/*
					No cols (cols wraps each child in its own cell). `right` first and `left` last so the
					side menus open inward. Narrow buttons + 140 px side menus keep each side
					menu inside the gap, clear of the next button (which would cover it). The bottom padding leaves room for menus that hang below
					the buttons: the section after this Row comes later in the tree and would cover them.
				*/}
				<Row key="dirs" justifyContent="space-between" padding={{ top: 100, right: 0, bottom: 70, left: 0 }}>
					{DIRECTIONS.map((direction) => (
						<Dropdown
							key       = {`dd_dir_${direction}`}
							id        = {`dd_dir_${direction}`}
							label     = {direction}
							direction = {direction}
							align     = "center"
							menuWidth = {direction === 'up' ? undefined : 140}
							width     = {120}
						>
							<DropdownItem key="a" id={`dd_dir_${direction}_a`} label="First"  callback={() => notify(`${direction}: First`)} />
							<DropdownItem key="b" id={`dd_dir_${direction}_b`} label="Second" callback={() => notify(`${direction}: Second`)} />
							<DropdownItem key="c" id={`dd_dir_${direction}_c`} label="Third"  callback={() => notify(`${direction}: Third`)} />
						</Dropdown>
					))}
				</Row>
				{/*
					A menu draws over content earlier in the tree and under content later in it.
					ColumnReverse lists the button first so the dropdown (drawn after it) covers it,
					while it still appears below the dropdown on screen. This section is last in
					the panel so nothing after it covers the menu either.
				*/}
				<Row key="main" alignItems="flex-start">
					<ColumnReverse key="overlay" cols={6} alignItems="stretch" spacing={8}>
						<ButtonText key="btn_dd_below" id="btn_dd_below" textLabel="I stay put" cols={12} backgroundColor={theme.colors.secondary} />
						<Dropdown key="dd_actions" id="dd_actions" label="Actions" cols={12}>
							<DropdownItem key="edit"   id="dd_actions_edit"   label="Edit"      icon="pen"        callback={() => notify('Edit')} />
							<DropdownItem key="copy"   id="dd_actions_copy"   label="Duplicate" icon="copy"       callback={() => notify('Duplicate')} />
							<DropdownItem key="share"  id="dd_actions_share"  label="Share"     icon="share-nodes" disabled />
							<DropdownDivider key="div" />
							<DropdownItem key="delete" id="dd_actions_delete" label="Delete"    icon="trash"      danger callback={() => notify('Delete')} />
						</Dropdown>
						<Label key="lbl" cols={12} value="Opens over the button below" backgroundColor={theme.colors.secondary} />
					</ColumnReverse>
					<ColumnReverse key="select" cols={6} alignItems="stretch" spacing={8}>
						<ButtonText key="btn_dd_below2" id="btn_dd_below2" textLabel="Also covered" cols={12} backgroundColor={theme.colors.secondary} />
						<Dropdown key="dd_sort" id="dd_sort" label={`Sort by: ${sortBy}`} cols={12}>
							{SORT_OPTIONS.map((option) => (
								<DropdownItem
									key      = {option}
									id       = {`dd_sort_${option}`}
									label    = {option}
									selected = {option === sortBy}
									callback = {() => { sortBy = option }}
								/>
							))}
						</Dropdown>
						<Label key="lbl" cols={12} value="Select-style (shows the choice)" backgroundColor={theme.colors.secondary} />
					</ColumnReverse>
				</Row>

			</Column>,
		]
	}
}

export const demoDropdownsLayer = new DemoDropdownsLayer()
