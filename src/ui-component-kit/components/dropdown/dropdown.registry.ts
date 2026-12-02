import { engine, InputAction, inputSystem, PointerEventType } from '@dcl/sdk/ecs'


// MARK: state
// Only one dropdown is open at a time — opening one closes the rest.
let openId          : string | null = null
let tick                            = 0
let pointerDownTick : number | null = null
let lastInsideTick                  = -10

const openChangeHandlers = new Map<string, (open: boolean) => void>()


// MARK: setOpen
function setOpen(next: string | null) {
	if (openId === next) return
	const prev = openId
	openId     = next
	if (prev) openChangeHandlers.get(prev)?.(false)
	if (next) openChangeHandlers.get(next)?.(true)
}


// MARK: registerDropdownOpenChange
/** Used by `<Dropdown onOpenChange>`. */
export function registerDropdownOpenChange(id: string, handler: ((open: boolean) => void) | undefined) {
	if (handler) openChangeHandlers.set(id, handler)
	else openChangeHandlers.delete(id)
}


// MARK: openDropdown
/** Opens dropdown `id` (closing any other). */
export function openDropdown(id: string) {
	setOpen(id)
}


// MARK: closeDropdown
/** Closes dropdown `id`, or whichever is open when `id` is omitted. */
export function closeDropdown(id?: string) {
	if (id === undefined || openId === id) setOpen(null)
}


// MARK: toggleDropdown
export function toggleDropdown(id: string) {
	setOpen(openId === id ? null : id)
}


// MARK: isDropdownOpen
export function isDropdownOpen(id: string): boolean {
	return openId === id
}


// MARK: getOpenDropdown
export function getOpenDropdown(): string | null {
	return openId
}


// MARK: markDropdownPointerInside
/**
 * Call from `onMouseDown` of anything that belongs to an open dropdown (its
 * trigger, menu, items) so that press does not count as a click-off.
 * The kit's trigger and `DropdownItem` already do this.
 */
export function markDropdownPointerInside() {
	lastInsideTick = tick
}


// MARK: sys_dropdownClickOff
/**
 * Click-off-to-close, one system for every dropdown. UI clicks are also posted
 * as a global `IA_POINTER` press, and so are clicks in the 3D world. A press
 * that no dropdown element claimed (via `markDropdownPointerInside`) within a
 * tick either side closes the open menu. The one-tick window covers the UI
 * callback and the global input landing on different ticks.
 */
function sys_dropdownClickOff() {
	tick++

	if (!openId) {
		pointerDownTick = null
		return
	}

	if (inputSystem.isTriggered(InputAction.IA_POINTER, PointerEventType.PET_DOWN)) {
		pointerDownTick = tick
	}

	if (pointerDownTick === null || tick < pointerDownTick + 1) return

	const inside = Math.abs(lastInsideTick - pointerDownTick) <= 1
	pointerDownTick = null
	if (!inside) setOpen(null)
}

engine.addSystem(sys_dropdownClickOff)
