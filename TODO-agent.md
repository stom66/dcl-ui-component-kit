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

## Commits (after the human says go)

- [ ] `feat: add Tooltip with a shared hover-delay system`
- [ ] `feat: add Dropdown, Carousel, Collapse / Accordion, Tabs, Stepper, ChoiceList and Backdrop`
- [ ] `feat: add dialogue, modal and new component demos to the showcase`

- [ ] `refactor: rename MultiSelect to SegmentedControl`
- [ ] `feat: add round, inset and capsule RangeSlider shapes`
- [ ] `feat: add Checkbox and NumberInput inputs`
- [ ] `feat: add ButtonHold press-and-hold button`
- [ ] `docs: add ColorPicker, layout and new component screenshots to the README` (only once the images exist)
