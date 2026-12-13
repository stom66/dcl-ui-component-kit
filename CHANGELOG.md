# Changelog

Release notes for `@stom66/dcl-ui-component-kit`. Upgrade steps for older versions are in [docs/upgrade-caveats.md](docs/upgrade-caveats.md).

## Icon names are public API

Icon names are part of the package's public API. That covers every name in `GAME_ICON_IDS` and `FONT_AWESOME_ICONS` (and `FONT_AWESOME_ALIASES`), including the `author/name` form for game icons.

- **Adding** icons is always allowed.
- **Renaming or removing** an icon needs a CHANGELOG entry that lists the old and new names, and a **major** version bump.
- When a rebuild of the game icons (`npm run build-game-icons`) drops or renames names upstream, treat it as a breaking change.
- New icons shift game-icon codepoints, so every icon release asks consumers to re-run `npx @stom66/dcl-ui-component-kit copy-assets`.
- `npm test` fails when an icon in the maps does not resolve to a glyph.

## 0.7.0

**New release: UI particles, beams and animated effect sprite sheets.**

Run `npx @stom66/dcl-ui-component-kit copy-assets` after upgrading: this release adds the particle atlas, 17 effect sprite sheets and the beam textures.

### Added

- UI particles: `particleHostLayer` + `UiParticles` (`snow`, `firework`, `fireworks`, `starburst`, `explosion`, `steered`, `stream`, `popup`, `confetti`, `smoke`, `text`, `burst`, `clear`). Text particles (score popups, icon glyphs) use a second pool; smoke can also draw Font Awesome / game-icons cloud glyphs. Steered streams launch in a direction and steer into a target, each particle on its own path. Fireworks are a rocket with a spark trail that bursts into an even, damped ring. Bursts gain `even`, `trail` and the life curve; `onExpire` also takes a callback. Pooled (160 by default), off on mobile unless enabled. Stock sheet `atlas-particles.png` / `atlasParticles`: 16 white vector sprites (starbursts, flare, twinkle, glow, dot, ring, bubble, snowflake, smoke, ember, heart, diamond, confetti, ribbon, coin) tinted at runtime, 1024 px with UV insets so rotated sprites never sample neighbouring cells; source `duck-particles.af`. Run `copy-assets` after upgrading.
- `Stepper` `orientation="horizontal"`: circles in a row, labels centred underneath.
- Effect sprite sheets: 17 animated sheets (explosions, impact, splat, energy burst, dust bursts and shockwaves, stomps, tumbling debris, feathers) as `atlasSprites*` and a shared `spriteSheets` catalogue with names, frame counts, loop flags and fps. Sources live in `duck-particles.af`.
- UI particles: steered particles now live until they reach the target and shrink out on the final approach; previously they could shrink to nothing mid-flight when launched away from a distant target.
- UI particles: sprite-sheet animation (`sheet` / `sheetChoices`, loop or play once over the lifetime) and over-life curves (`sizeOverLife`, `opacityOverLife`, `colorOverLife`, `speedOverLife`, `spinOverLife`) taking constants, start/end with easing, keyframes or functions. New presets `effect`, `debris`, `feathers`.
- UI particles: text presets `UiParticles.spit` (scales in as it shoots up, hangs at the top, then drops off the screen; separate rise and fall timing and easing) and `UiParticles.flyby` (flies in from one side, pulses and holds, then shrinks and zooms off the other side). Single and text particles gain offset curves (`xOverLife` / `yOverLife`) for scripted moves, and text particles now honour `sizeOverLife`, `opacityOverLife` and `colorOverLife`. Showcase buttons in Text and glyphs.
- `UiBeam`: a textured line between two points at any angle from one UI entity, using an affine UV quad over the line's bounding box (`computeBeamGeometry`). Stock white styles `taper`, `laser`, `comet` and animated `lightning` (`BEAM_STYLES`, textures from `npm run generate-beam-textures`); custom `src` / `frames`, `reverse`, `opacity`. Showcase: Particles → Beams (Continuous: style buttons, Stop, a labelled width segmented control, Sweep and Fan toggles; One-shots: lightning zap and laser shot between the Origin and Target rings). Run `copy-assets` after upgrading.
- Showcase: Sprite Icon demo redesigned as a gallery of every effect sheet in Explosions / Dust / Debris groups (click a sheet to fire it as a particle); Particles is now its own showcase category (Ambient, Bursts, Streams, Sprite sheets, Curves, Text and glyphs, Smoke), where Streams fly gold stars between Origin and Target rings in a clear strip at the bottom of the panel, with an arrow on the Origin showing the launch direction (re-aimed on each button press) and the other effect panels fire from an Origin ring inside the panel; a Welcome panel opens on load (what DUCK is, the menu, and a GitHub link); sidebars are alphabetical; the Info panel starts hidden; horizontal stepper in the Stepper demo.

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
