# To-do: agent

Tasks for the agent. The human's list is [TODO-human.md](TODO-human.md).

## Once the Explorer MCP is connected

- [ ] List the Explorer's tools and check whether `screenshot` can write to a file path.
  - Can save: route A, capture every shot below directly.
  - Can't: route B, write `scripts/capture-readme-shots.mjs` (open each panel via `ui_list` / `ui_click`, save full frames plus each panel's screen rect), then ask the human to run it.
- [ ] Open each showcase panel through the Explorer (sidebar buttons via `ui_click`), using the panel's `screenRect` for the crop.

## Screenshots

Crop to the component or panel, matching the existing captures in `docs/media/`. Convert recordings to GIF (15 fps, max 800 px wide) and delete the `.mp4` afterwards — only `duck-overview.mp4` stays (the README links it). Colour-heavy clips (the colour picker): build one palette from every frame (`palettegen=stats_mode=full`) with `paletteuse=dither=sierra2_4a`; ffmpeg is in `C:\projects\ffmpeg-7.1-full_build`.

Nothing outstanding: every README image link resolves to a file.

## Docs

- [ ] `docs/components.md`, Toggle table: `backgroundColor` still says theme dark; it's now theme success when on, theme dark when off.
- [ ] Update `RangeSlider` docs if in-world testing shows touch-drag works (or doesn't) on mobile.

## Particles

- [ ] Capture `docs/media/particles.gif` (snow, fireworks, steered) and `docs/media/stepper-horizontal.gif`, then link them from the README Particles and Stepper sections.
- [x] Floating score text (`UiParticles.popup`) and smoke from icon-font clouds (`UiParticles.smoke`).
- [x] Build `assets/images/ui-component-kit/src/duck-particles.af` holding every particle sprite (16 unique white vector sprites on a transparent `atlas-particles` artboard, now 1024 px with 256 px cells and sprites inside an 84 px radius so rotated UV quads never sample neighbours; `atlas-particles.png` exported from it).
- [ ] Update `atlasParticles` if the human changes the grid when redrawing the sheet.
- [x] Confetti preset (`UiParticles.confetti`).
- [x] Fix corner dots and clipped edges on rotated particles (UV quad rotation sampled neighbouring cells): re-laid the sheet and added a 0.16 atlas inset.
- [x] Rework fireworks: fast rocket with a spark trail, even ring burst with heavy drag that shrinks and fades instead of raining down.
- [x] Pull the effect sprite sheets in from dcl-kaiju (explosion, feathers, fuel → splat, speed → energy burst, all kaiju sheets), merge their artboards into `duck-particles.af`, add `spriteSheets` catalogue.
- [x] Particle sprite-sheet animation (loop / once over lifetime) and over-life curves for size, opacity, colour, speed and spin.
- [x] Redesign the Sprite Icon demo as a named gallery of every sheet.
- [x] Place the raster sheets (explosion, feathers, fuel, speed) in `duck-particles.af` as pixel layers. Raster nodes must match the document format (RGBA16 here); RGBA8 returns COMMAND_FAILED. All 18 artboards export identical to the kit PNGs.
- [x] Split the Particles demo into its own nav category with seven sub-panels (`showcase/layers/particles/`); move the explosion and impact sheet buttons to Sprite Icon.
- [x] Particles demo: Origin / Target markers; steered, steer + pop, swarm and path arc fly origin to target with random launch directions.
- [ ] Presets for the sprites that have none yet, if wanted: twinkle, rising embers / bubbles / hearts, shockwave ring, coin shower.

## Commits (after the human says go)

- [ ] `feat: add Tooltip with a shared hover-delay system`
- [ ] `feat: add Dropdown, Carousel, Collapse / Accordion, Tabs, Stepper, ChoiceList and Backdrop`
- [ ] `feat: add dialogue, modal and new component demos to the showcase`

- [ ] `refactor: rename MultiSelect to SegmentedControl`
- [ ] `feat: add round, inset and capsule RangeSlider shapes`
- [ ] `feat: add Checkbox and NumberInput inputs`
- [ ] `feat: add ButtonHold press-and-hold button`
- [ ] `feat: add horizontal Stepper orientation`
- [ ] `feat: add UI particles with snow, firework, burst, steered, popup and smoke presets`
- [ ] `docs: add ColorPicker, layout and new component screenshots to the README` (only once the images exist)
