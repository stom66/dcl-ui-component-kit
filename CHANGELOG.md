# Changelog

Release notes for `@stom66/dcl-ui-component-kit`. Upgrade steps for older versions are in [docs/upgrade-caveats.md](docs/upgrade-caveats.md).

## Icon names are public API

Icon names are part of the package's public API. That covers every name in `GAME_ICON_IDS` and `FONT_AWESOME_ICONS` (and `FONT_AWESOME_ALIASES`), including the `author/name` form for game icons.

- **Adding** icons is always allowed.
- **Renaming or removing** an icon needs a CHANGELOG entry that lists the old and new names, and a **major** version bump.
- When a rebuild of the game icons (`npm run build-game-icons`) drops or renames names upstream, treat it as a breaking change.
- New icons shift game-icon codepoints, so every icon release asks consumers to re-run `npx @stom66/dcl-ui-component-kit copy-assets`.
- `npm test` fails when an icon in the maps does not resolve to a glyph.

## Unreleased

### Added

- `Tabs` takes `uiTransform`, merged onto its outer box. With `uiTransform={{ flexGrow: 1 }}` (or a fixed height) the tabs fill their parent: the body panel takes the height the tab bar leaves, and the active tab's content box fills the panel. Before, the outer box always fit its content, and `height` set only the body panel, so a percent `height` resolved against nothing.

- `Tabs` takes `tabHeight` (active tab height, default `44`) and `fontSize` (label size). Idle tabs, side padding and icons scale with `tabHeight`. The defaults keep today's sizes; the props are there to make tabs bigger touch targets on mobile.

### Changed

- `Tabs`: when `height` is `'auto'` (the default) the body panel has `flexGrow: 1`, and every tab's content box has `flexGrow: 1`. A `Tabs` without a height of its own still fits its content, so existing layouts do not change.

## 0.6.2

**New release: carousels, accordions, dialogue windows, dropdowns, drop-ups and drop-outs, modals, steppers, tabs and tooltips.**

### Added

- `Tooltip` + `tooltipHostLayer` (added by `SetupUiComponentKit` automatically). Place the `Tooltip` inside its trigger; the trigger takes `tooltip="<id>"` (any kit component, via `KitEntityProps`) or `getTooltipTriggerProps(id)` (raw `UiEntity`). Positions `above` / `below` / `left` / `right` / `cursor`; 800 ms default delay that only counts while the cursor is still. One shared hover system for the whole scene.
- `Dropdown`, `DropdownItem`, `DropdownDivider`: menus that overlay the layout, open `down` / `up` / `left` / `right` / `center`, one open at a time, close on click-off.
- `Carousel`: sliding slides with optional hover controls, dot indicators, auto-play, `loop` / `reverse`, and `carouselNext` / `carouselPrev` / `setCarouselIndex` for external buttons.
- `Collapse` and `Accordion`; `Tabs`; `Stepper` (objective list); `ChoiceList` (dialogue answers); `Backdrop` (modal dimming).
- Showcase: component demos for tooltips, dropdowns, carousel, accordion, tabs and stepper; layout demos for dialogue boxes (continue, flipped, auto, confirm, choice, narrator) and a modal with a backdrop.

### Notes

- In-place overlays (anchored tooltips, dropdown menus) draw over UI earlier in the tree and under UI later in it. Do not toggle `zIndex` to lift them: the Unity explorer re-sorts siblings by `zIndex`, which moves them in the layout. See **Stacking** in `docs/components.md`.

### Docs

- README recordings for every new component and layout. The colour picker GIF is re-encoded with a full-range palette, the source MP4s are gone, and the intro video is now `duck-overview`.

## 0.6.1

### Added

- README: icon API section (imports, `resolveGameIcon` / `resolveFontAwesomeIcon`, `TextShape` / `uiText` example, CC BY 3.0 attribution snippet).
- `copy-icons <destDir>` CLI command: copies the icon maps and resolvers for consumers who want local source.
- `npm test` (`scripts/check-icons.js`): checks that every icon name resolves to a non-empty glyph, that the font files exist, and that the package entry exports the icon API.

### Fixed

- The published package now ships `assets/fonts/LICENSE-font-awesome.txt`. `package.json` `files` listed a `LICENSE-OFL.txt` that does not exist, so the Font Awesome notice was missing from the tarball and from `copy-assets`.
