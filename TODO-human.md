# To-do: human

Tasks only you can do. The agent's own list is [TODO-agent.md](TODO-agent.md).

## Connect the Explorer MCP

- [ ] Add the Explorer MCP to the Claude desktop app. Open `claude_desktop_config.json` and add this under `mcpServers`:

  ```json
  "unity-explorer": {
    "command": "npx",
    "args": ["-y", "mcp-remote", "http://127.0.0.1:8123/unity-explorer-mcp"]
  }
  ```

- [ ] Restart the Claude desktop app.
- [ ] Start the scene preview with the MCP server on: Creator Hub → **Play** with **Play Options > Desktop Client > Enable MCP Server** ticked.
- [ ] Tell the agent it's connected. It checks whether the Explorer's screenshot tool can save files and picks one of the two screenshot routes below.

## Screenshots

Do **one** of these, depending on what the agent finds:

- [ ] **Route A (agent captures):** nothing to do. The agent opens each demo panel, captures and crops it.
- [ ] **Route B (script):** run the capture script the agent writes (`node scripts/capture-readme-shots.mjs`) once with the preview open, then tell the agent the frames are saved.
- [ ] **Route C (by hand):** capture the shots listed in [TODO-agent.md](TODO-agent.md#screenshots), drop them into the project at those paths (raw recordings are fine, e.g. `.mp4`), then tell the agent to integrate them into the README.

## Test in-world

- [ ] Check `SegmentedControl` on desktop: clicking an option selects it; the outline example cycles and wraps; the icon example works.
- [ ] Check the four `RangeSlider` shapes on desktop: tap jumps, hold-and-drag follows the cursor, release anywhere ends the drag.
- [ ] Check `Checkbox`: click / tap toggles, the label toggles too, the star and empty-box variants look right.
- [ ] Check `NumberInput`: − / + respect min and max; typing a value and pressing Enter clamps and snaps it; nonsense text reverts. On a phone, check the keyboard opens and submitting works.
- [ ] Check `ButtonHold` (Buttons panel): holding fills, releasing early drains at twice the speed, filling pulses once and bumps the counter; releasing off the button still drains.
- [ ] Check both on a phone: taps work; tell the agent whether dragging a finger along a slider also moves it.

## Test the new overlay components in-world

- [ ] Run `npm run build` on Windows (the agent could only type-check; the SDK build needs the Windows esbuild binary).
- [ ] **Tooltips:** each position shows after ~0.8 s of keeping still; sweeping across a button never pops one; `cursor` tooltip sits just above the pointer and vanishes as soon as you move. If it sits in the wrong spot (e.g. offset on a hi-DPI screen), tell the agent.
- [ ] **Dropdowns:** Actions menu covers "I stay put" instead of pushing it; clicking another button, the 3D world or empty UI closes it; clicking a second dropdown's trigger swaps menus; the four direction menus are not covered by neighbouring buttons.
- [ ] **Carousel:** auto-play, hover chevrons grow, dots jump, character select `<` / `>` slide and wrap.
- [ ] **Accordion / Tabs / Stepper:** opening one FAQ item closes the other; tabs switch; Complete next / Reset update circles, lines and labels.
- [ ] **Dialogues** (Layouts → Dialogues): click through all six; Auto advances on its own; Decline jumps to the narrator ending.
- [ ] **Modal** (Layouts → Modal): backdrop dims the screen and closes the modal when clicked; toggling it off removes the dimming.
- [ ] Phone: dropdown items, carousel controls, tabs and choice rows respond to taps.

## Review and ship

- [ ] Review the uncommitted work (SegmentedControl rename, slider shapes, Checkbox, NumberInput, ButtonHold, README updates) and tell the agent to commit it.
- [ ] Push `main` when happy.
- [ ] Check `.claude/skills/` in `git status` on Windows before committing: they're tracked files but links on disk, and must not be committed as deletions.
