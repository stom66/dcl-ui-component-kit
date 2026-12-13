---
name: ui-component-kit
description: >-
  Build and extend Decentraland UI Component Kit layers, zones, and components.
  Use when creating UI, popups, HUDs, layers, zones, timers, themes, buttons
  (ButtonImage / ButtonText), tooltips, dropdowns, carousels, tabs, accordions,
  steppers, dialogue boxes, modals, custom icon packs / texture atlases, Affinity
  artboard grids, Affinity install / MCP setup, splitting UI into layers, or
  anything under src/ui-component-kit (including examples).
  MUST be read before adding or changing a Layer or button.
---

# UI Component Kit

Lightweight reusable UI for Decentraland SDK7. Use kit primitives for layout (`Row` / `Column` / `Grid`), text, buttons and icons. For a **plain box** (chip, cell, swatch, hit area) use the SDK `UiEntity` directly — the kit has no box primitive.

**`UiBox` is deprecated.** It is still exported so old scenes keep working. Never use it in new code; when you meet it in existing code, offer to migrate it (table in [`docs/upgrade-caveats.md`](../../../docs/upgrade-caveats.md) → 0.4.0).

**Before creating or editing a Layer:** read this skill and mirror `src/exampleThemes/showcase/layers/*.layer.tsx`. Do not invent a parallel mount path or new Layer option fields for props Zone already accepts.

**Build check (required):** after any layout / Layer / `Row` / `Column` / `cols` / zone change, run **`npm run build`** and fix errors before finishing. Do not rely on the IDE linter alone — the SDK build catches ReactEcs prop and type issues the editor may miss.

## Stock assets after install (critical — agents)

When `@stom66/dcl-ui-component-kit` is **installed or upgraded in a consumer project** (or this package is used as a dependency), agents **must** ensure stock textures exist:

1. Check that `assets/images/ui-component-kit/` exists and contains PNG files.
2. If missing/empty: **warn the user** that textured UI will not work, then run  
   `npx @stom66/dcl-ui-component-kit copy-assets` (or instruct them to).
3. Treat npm’s `allow-scripts` / postinstall warning as **normal**. Do not promise that `npm install` copied assets — dependency `postinstall` is often blocked for security.
4. Optional helper if the user wants auto-copy:  
   `npm approve-scripts @stom66/dcl-ui-component-kit` then `npm rebuild @stom66/dcl-ui-component-kit`,  
   and/or add `"postinstall": "dcl-ui-component-kit copy-assets"` to the **consumer** `package.json`.
5. Full checklist: **[`docs/manual-install.md`](../../../docs/manual-install.md)** (also linked from the README).
6. **Upgrade caveats (required after install/upgrade):** read **[`docs/upgrade-caveats.md`](../../../docs/upgrade-caveats.md)** and apply any breaking / behavioural migrations for the version jump just installed. Do not assume existing Layer / Zone / button code still matches the previous major/minor API.
7. **Game icons:** `GameIcon` needs `assets/fonts/duck-game-icons.ttf` (copied by `copy-assets` with the Font Awesome TTFs). Remind the user that game-icons.net icons are CC BY 3.0 and need an in-scene credit — see [`docs/game-icons.md`](../../../docs/game-icons.md).

**Upgrades do not refresh scene PNGs.** `npm update` replaces kit code in `node_modules`. The scene renders textures from its own `assets/images/ui-component-kit/` copies. Those copies are written only when `copy-assets` (or an allowed postinstall) runs. A folder that already has PNGs is not up to date.

If the consumer already had this package installed, or the scene was first installed on an older version than the one just installed, **run** `npx @stom66/dcl-ui-component-kit copy-assets` (or tell the user to). That overwrites stock PNGs with the sheets shipped in the installed package. It does not delete files the package no longer ships (the old `atlas-chars-numbers.png` can remain; nothing should reference it).

**Wrong or sliced symbol / number / letter glyphs are a stale texture until proven otherwise.** Current code samples `atlas-chars-symbols.png` as **6×6** and digits from `atlas-chars-alphaNumeric.png`. An older scene copy of the symbols sheet is **4×4**. Do not debug UV math or `charInsets` first. Refresh the scene assets with `copy-assets`, then look at the code.

**Layout widths:** for every `Column` / `Label` / `ButtonText` that needs a fractional or full width **inside a panel / grid**, set **`cols`** (`cols={12}` = full width). `Row` is always full parent width (no `cols` — wrap in a `Column` to narrow). Use `cols="auto"` to fill leftover row space (sibling autos share equally). Omit `cols` on `Column` for no grid sizing; omit `cols` on `ButtonText` / `Label` for shrink-to-content (required for edge-zone HUDs — see **Zone alignment** below). Do **not** copy `width: '100%'` / `'50%'` / `'25%'` from older demos — some examples still use percentages; that is legacy, not the pattern to follow.

## Core model

1. **`SetupUiComponentKit({ theme, layers, screenInset? })`** mounts layers grouped by resolved **`inset`** (Layer option, else Setup `screenInset`, kit default `'none'`). At most three SDK renderers (`setUiRenderer` + `addUiRenderer`). Do **not** wrap `ScreenInsetArea` / `InteractableArea` in `body()`. **`ZoneType.FullScreen`** fills the Layer’s inset canvas (loading / splash, or fill an `inset: 'interactable'` renderer).
2. **One Layer = one Zone.** The layer fills that zone. Implement **`body()` only**.
3. **`zone: ZoneType.*`** selects a preset (`zone.presets.ts`). Optional **`inset`** picks canvas chrome. Base `Layer.render()` mounts **one `<Zone type={…}>`**. There are no `ZoneTop` / `ZoneLeft` helpers. **`ZoneType.InteractableArea` is deprecated** — use `inset: 'interactable'` with `FullScreen` / `Default`.
4. **`uiTransform` / `uiBackground`** on `LayerOptions` are passed straight through to that Zone and merge on top of the preset. **`zIndex`** is applied only when the Layer sets it (not from array index) — use it for stacking across inset groups.
5. Compose content with **`Row` / `Column` / `Grid` / `Text` / …** inside `body()`; plain boxes are SDK `UiEntity`. Panel chrome is a sibling **`Background`** (empty), not a wrapper around content.

**All imports under `src/` must be relative** (`./`, `../`) — never absolute `src/...`.
Stay inside the package with sibling/parent paths (`../components`, `../../styles`) — do not climb out to `src/` and back in via a folder name (`../../ui-component-kit/...`). That hardcodes the package directory name and breaks when it is renamed. Keep multi-named imports on one line.

### Zone alignment needs content-sized children (critical — agents)

Zone presets place **in-flow `body()` siblings** with `alignItems` / `justifyContent` (e.g. `BottomCenter` → horizontally centered, vertically bottom). **That only works when those siblings are smaller than the zone.** A child that already spans the zone makes zone flex a no-op — the control’s own defaults (often `flex-start`) take over, so a “bottom-center button” becomes a full-width bar stuck at the start edge.

**Pick one pattern:**

| Intent | Pattern | Typical mistake |
|---|---|---|
| HUD chip / single control in an edge / corner zone (`BottomCenter`, `TopRight`, …) | Content-sized sibling(s). Omit `cols` on `ButtonText` / `Label` (theme aspect / shrink-to-content). Optional empty `<Background />` only when you also size a panel. Mirror `demo.safeZone.factory.tsx`. | `cols={12}`, bare `<Row>` (always `width: 100%`), or `<Column cols={12}>` wrapping the only control |
| Panel / modal that fills the zone | Narrow or size the **Layer** with `uiTransform: { width, height }`, then use `Column cols={12}` **inside that box**. | Expecting zone flex to “center” a full-width child |
| Full-bleed stack inside an already-sized Layer | `Column cols={12}` / `Row` as intended | — |

```tsx
// BAD — BottomCenter button stretches the whole safe zone; justifyContent has nothing to do
super({ id: 'cta', zone: ZoneType.BottomCenter })
protected body() {
	return (
		<ButtonText id="btn_go" textLabel="Go" cols={12} callback={() => { /* … */ }} />
	)
}

// BAD — Row is always 100% width; same trap
protected body() {
	return (
		<Row>
			<ButtonText id="btn_go" textLabel="Go" callback={() => { /* … */ }} />
		</Row>
	)
}

// GOOD — omit cols; ButtonText uses theme aspect size; zone places it bottom-center
super({ id: 'cta', zone: ZoneType.BottomCenter })
protected body() {
	return (
		<ButtonText
			key       = "btn_go"
			id        = "btn_go"
			textLabel = "Go"
			callback  = {() => { /* … */ }}
		/>
	)
}

// GOOD — small HUD panel: size the Layer box, then fill that box (not the whole preset band)
super({
	id         : 'hud',
	zone       : ZoneType.BottomRight,
	uiTransform: { width: '20vw', height: 'auto' },
})
protected body() {
	return [
		<Background key="chrome" />,
		<Column key="body" cols={12} padding={12}>{/* … */}</Column>,
	]
}
```

**Do not** default every new Layer to `cols={12}` / a full-width `Row`. Those are for **grid / panel interiors**. Edge-zone HUDs must stay content-sized (or explicitly size the Layer) so the zone preset can align them.

## Prop forwarding (critical)

Layer accepts optional **`uiTransform`** and **`uiBackground`** and passes them to the Zone. Do not add kit shorthand props (`backgroundColor`, `borderRadius`, …) on `LayerOptions` — put those on the native objects, or add a sibling **`Background`** in `body()`:

- Zone size / flex → `uiTransform: { width, height, alignItems, justifyContent, … }`
- Panel fill / border → empty sibling `<Background />` in `body()` (not Layer options; **do not nest content inside it**)
- Background fill shorthand → `backgroundColor`
- Background border → `borderColor` / `borderWidth` / `borderRadius`
- Background texture → `textureSrc`

Zone merges transforms as:

`flex defaults → zone preset → uiTransform overrides`

```tsx
super({
	id         : 'timer',
	zone       : ZoneType.Top,
	uiTransform: {
		width         : '30vw',
		height        : '10vw',
		alignItems    : 'center',
		justifyContent: 'center',
	},
})

// in body() — Background is chrome only; content stays a zone sibling
return [
	<Background key="chrome" backgroundColor={getTheme().colors.primary} borderRadius={8} />,
	{/* content: Row / Column / Text / … */},
]
```

| Need | How |
|---|---|
| Top / corner / etc. | `zone: ZoneType.*` |
| True edge-to-edge loading / splash (ignore notch / home indicator) | `zone: ZoneType.FullScreen`. Do not use for normal HUDs |
| Narrower / shorter than preset | `uiTransform: { width, height }` — corner zones pin to their flex-start/end edge (opposing `left`/`right` or `top`/`bottom` is cleared). Use `width: '100%'` / omit size to fill the slot |
| Height from children | `uiTransform: { height: 'auto' }` + in-flow content siblings (absolute `<Background />` paints the sized zone) |
| Flex alignment | Zone preset / `uiTransform: { alignItems, justifyContent, … }` on the **Layer** (not inside Background). Only places **content-sized** body siblings — see **Zone alignment** |
| Fill / border behind content | Sibling `<Background />` in `body()` |
| Close control | `showCloseButton: true` (Layer option → Zone inserts button) |

**Anti-pattern:** adding Layer shorthand fields (`backgroundColor`, `borderRadius`, `themeBackground`, `widthVw`, `showFrame`, …). Use `uiTransform` / `uiBackground` on the Zone, and sibling `Background` for panel chrome.

### Component shorthands (prefer over nesting)

On **kit components**, **prefer top-level shorthands** over nesting `uiTransform` / `uiBackground` / `uiText` when a single field is enough. Nested objects remain escape hatches; shorthands win on conflict.

**Shorthands are kit-only.** A raw SDK `UiEntity` takes none of them — `<UiEntity padding={8} backgroundColor={…} />` is wrong (DCL treats unknown top-level keys as ECS component names). On `UiEntity`, nest: `uiTransform={{ padding: 8 }}` / `uiBackground={{ color }}`.

| Component | Prefer | Instead of |
|---|---|---|
| `Text` / `H1`–`H6` / `Code` / `Header` | `value`, `fontColor`, `fontSize`, `font`, `fontSrc`, `textAlign`, `textWrap` | `uiText={{ value, color, fontSize, fontSrc, … }}` |
| `Background` / `Row` / `Column` fill | `backgroundColor` | `uiBackground={{ color }}` |
| Border chrome | `borderColor`, `borderWidth`, `borderRadius` | nesting border fields on `uiTransform` |
| Layout (`Row` / `Column` / `Background` / …) | `flexWrap`, `alignItems`, `justifyContent`, `padding`, `margin`, `minHeight`, … | `uiTransform={{ flexWrap, alignItems, … }}` |
| `Label` | `value`, `fontColor`, `fontSize`, …; **`backgroundColor` = chip fill** | nesting `uiText` for size/align; use `fontColor` (or `uiText.color`) for font tint |
| `Icon` / `SpriteIcon` / `AvatarIcon` / `IconNumber` / `IconCharacter` / `IconSymbol` / `IconString` | `iconColor` | texture tint (`uiBackground.color` on the glyph) |
| `Icon` / `AvatarIcon` (not `FontAwesome`) | `backgroundColor` | chip / panel fill behind the glyph (wrapper — never the texture tint) |
| `FlashColor` / `FlashBorder` | `flashColor` (target) | ambiguous bare `color` |

**`fontSize` shorthand** takes a **theme-base px** number. Prefer **`theme.typography.size.*`** (`small`, `default`, `code`, `h1`–`h6`). Kit components auto-apply `scaleThemeFontSize` — do **not** pre-scale. Nested `uiText.fontSize` numbers are scaled the same way. Do not use SDK `scaleFontSize` on kit components.

```tsx
// GOOD — chrome sibling + content sibling (zone keeps flex)
[
	<Background key="chrome" backgroundColor={theme.colors.primary} borderRadius={8} />,
	<Column key="body" cols={12} alignItems="stretch" spacing={8} padding={16}>
		<Text value="Hello" fontSize={theme.typography.size.small} fontColor={theme.colors.light} />
		<Row flexWrap="wrap" alignItems="flex-start">
			{/* … */}
		</Row>
	</Column>,
]

// AVOID when a shorthand exists
<Text value="Hello" uiText={{ fontSize: theme.typography.size.small }} />
<Background uiBackground={{ color: theme.colors.primary }} />
```

**Color props are always specific:** `fontColor` (text), `backgroundColor` (fills / Label chips / icon chip wrappers), `iconColor` (texture tint on every icon component — never use `backgroundColor` to recolour a glyph), `borderColor` (borders), `flashColor` (FlashColor / FlashBorder target). Nested `uiText.color` / `uiBackground.color` remain DCL escape hatches.

### Row / Column width (`cols` — required for grid widths)

`Column`, `Label`, and `ButtonText` share a **12-column** grid (`theme.cols.COL_COUNT`). **`cols` is the width API** on those components. **`Row` is always `width: 100%`** of its parent — it does not take `cols`. To make a half-width band, put a `Column cols={6}` inside the Row. Never set fractional/full widths via `width` / `uiTransform.width` when a span will do — including the common habit of `width: '100%'`.

| Need | Use |
|---|---|
| Full-width horizontal stack | `<Row>` (always 100% — no `cols`) |
| Full width of parent (Column / Label / Button) | `cols={12}` |
| Half / quarter / custom span | `cols={6}` / `cols={3}` / `cols={n}` on **`Column`** (or Label / ButtonText) |
| Fill leftover row space | `cols="auto"` (equal share among sibling autos — two autos → half each) |
| No grid sizing | omit `cols` on **`Column`** (also omit on **`Label`** / **`ButtonText`** for shrink-to-content) |
| Non-grid size (`vw` / `vh` / px) | `uiTransform.width` (Zone / Layer chrome, fixed icon boxes, etc.) |

| `cols` (Column / Label / ButtonText) | Width |
|---|---|
| omitted on `Column` | no grid sizing (does not fill or span) |
| omitted on `Label` / `ButtonText` | shrink-to-content |
| `"auto"` | fill leftover space in the parent `Row`; sibling autos share equally |
| `1` … `11` | sticky `n / 12` of the parent — does **not** expand when the row is under-filled (e.g. two `cols={4}` stay ~⅓ each, not half) |
| `12` | `100%` — use this for full-bleed stacks / vertical `Column` parents of nested `%` / `cols` |

```tsx
// GOOD — grid spans + fill
<Column cols={12}>
	<Row>
		<Column cols={4}>{/* sticky 4/12 */}</Column>
		<Column cols="auto">{/* fills remainder (~8/12) */}</Column>
	</Row>
	<Row>
		<Column cols="auto">{/* half */}</Column>
		<Column cols="auto">{/* half */}</Column>
	</Row>
	<Row>
		<Column cols={4}>{/* … */}</Column>
		<Column cols={8}>{/* … */}</Column>
	</Row>
</Column>

// BAD — never do this for Row / Column / Label grid widths
<Column uiTransform={{ width: '100%' }}>
	<Row uiTransform={{ width: '100%' }}>
		<Column uiTransform={{ width: '25%' }}>
```

**Agent trap:** older demo layers and muscle-memory CSS often use `width: '100%'`. That is **not** more reliable than `cols={12}` — it bypasses the grid and is wrong here. Prefer `cols` even when a nearby file still uses percentages.

**Nesting rule:** any `Column` that hosts children with `cols={…}` (or `width: '…%'`) must itself have a **definite** width — typically `cols={12}` on a vertical stack, or a parent that already spans / fills. A `Column` with `cols="auto"` only gets a definite width when it is a `Row` child. Nested `Row`s are always 100% of that parent Column.

**Row spacing + `cols`:** A `Row` defaults to `theme.spacing` gutters. Partial `cols` (1–11) use sticky **`width: n/12%`** so `flexWrap` works and under-filled rows leave empty space. When any child uses `cols` (wrap or not), `Row` applies **padded cell wrappers** so a full 12-wide line stays inside the parent — sibling spacers would add px on top of 100% and overflow / wrap early. Content-sized (no `cols`) non-wrap rows still use spacer entities. Do **not** add extra horizontal `margin` on `cols` children inside a spaced `Row`.

**Agent trap — wrapper components in a `cols` Row:** padded gutters re-create each child with `cols` cleared and `width: '100%'` / `uiTransform.width: '100%'` so chrome fills the cell. Put `ButtonText` / `Column` / `Label` **directly** in the `Row`, or any custom wrapper **must forward** `cols`, `width`, and `uiTransform`. A wrapper that only passes `cols` alone will drop the fill and fall back to aspect-ratio / content sizing (buttons look tiny with huge side gaps).

**`flexWrap` default:** Yoga / DCL default is **`nowrap`**. Without `flexWrap="wrap"`, children stay on one line — with sticky `cols` + `flexShrink: 0` they **overflow / spill past the end** rather than wrapping or shrinking into place.

**Equal-cell inventories — prefer `Grid`:** For icon boards / inventories where every cell is the same size, use **`<Grid limit={n}>`** instead of `Row` + `flexWrap` + sticky `cols`. `Grid` chunks children into tracks of `limit`, shares width with `flexGrow`, and uses normal spacer gutters (no padded `cols` wrappers). Optional `direction="vertical"` fills columns top-to-bottom; `padIncomplete={false}` lets a short final track share space among leftover items. Optional `cols` sizes the whole grid inside a parent `Row` (same as `Column`).

```tsx
<Grid limit={4} spacing={8}>
	{items.map((item) => (
		<Column key={item.id} /* cell chrome — no cols */ />
	))}
</Grid>
```

Reserve `Row` + `flexWrap` + `cols` for mixed 12-col spans (unequal cell widths). DCL has no CSS `gap`, so sticky `%` widths that sum to 100% still need padded wrappers when spaced.

Optional platform overrides: `colsDesktop` / `colsMobile`. These are resolved **at render** (`isDesktop()` / `isMobile()` inside `getColSelfTransform`) — a ternary like `cols={isMobile() ? 12 : 6}` in `body()` is also live each frame. Do **not** snapshot `isMobile()` into a module-level `const`. `uiTransform.height` is unrelated — keep using it for vertical size.

### Virtual canvas & UI scale

`SetupUiComponentKit` calls `syncVirtualCanvasToPlatform()` then passes the result into
`ReactEcsRenderer` (`vWidth` / `vHeight` in `utils/sizing.ts`). Do **not** call `isMobile()`
at module import to pick the virtual size — platform is unreliable that early; defaults stay
desktop until Setup runs.

| Platform | Virtual size |
|---|---|
| Desktop | `1920×1080` |
| Mobile | `1600×720` |

SDK scale (mirrored by `getUiScaleFactor()`):

`uiScale = min(physW / virtualW, physH / virtualH)`

- **`devicePixelRatio` is not part of uiScale** (SDK 7.26+). DPR is a density hint for assets, not layout.
- **Smaller virtual → larger on-screen UI** for numeric / `'Npx'` layout values (and numeric fonts after parse).
- **`%` and native `'Nvw'` / `'Nvh'`** are **not** enlarged by shrinking the virtual canvas.
- Phone landscape target: info HUD `uiScale` near **~0.9–1.2**. Portrait still fit-by-width and stays smaller.

### VH / VW helpers

For `uiTransform` sizes/positions, prefer native strings (`'30vw'`, `'10vh'`).

`vwToPixels` / `vhToPixels` are for **numeric** math (clamping, offsets, off-screen
travel). They convert against the **virtual** canvas — never the physical screen.

**`getLeftZoneInset()`** is the left-rail clearance used by `Left` / `LeftTop` / `LeftBottom` (`0` on mobile, `3vw` on desktop). Call it at layout time — a module-level constant would freeze platform / virtual size at import.

### Typography / fontSize (critical)

Theme `typography.size.*` values are **base pixel numbers only**. They must never call
`scaleFontSize` / `scaleThemeFontSize` — theme / `buildTheme` run once at load, before
canvas size is known.

**Always prefer a theme key** for UI copy:

| Key | Typical use |
|---|---|
| `theme.typography.size.default` | Body text, `ButtonText` labels |
| `theme.typography.size.small` | Captions, hints, dense UI |
| `theme.typography.size.code` | Monospace / debug (`Code`) |
| `theme.typography.size.h1`–`h6` | Headings (`H1`–`H6`, `Header` uses `h2`) |

Omitting `fontSize` on `Text` / `Label` / `ButtonText` uses `default` (headings use their level).

**Platform-aware sizing:** every kit text path calls `scaleThemeFontSize(base)` on
numeric `fontSize` / `uiText.fontSize`. That applies `theme.typography.scale.mobile` /
`.desktop` at render time, then SDK `scaleFontSize`. Override scales in
`SetupUiComponentKit({ theme: { typography: { scale: { mobile: 1.4, desktop: 1.1 } } } })`.

**Prefer the `fontSize` shorthand** on `Text` / `H*` / `Code` / `Label` / `ButtonText`. Pass the
theme base number; do **not** pre-scale:

```tsx
<Text value="Hello" fontSize={theme.typography.size.default} />
```

Ad-hoc sizes are still **theme-base px** (same units as the theme keys) and auto-scale.
Prefer adding a theme key over a magic number. If you must:

```tsx
<Text value="Hello" fontSize={12} />
```

Nested `uiText.fontSize` on a kit component is also theme-base px (auto-scaled):

```tsx
uiText={{
	value   : 'Hello',
	fontSize: theme.typography.size.default,
}}
```

**Raw `UiEntity` only** (no kit scaling) — wrap with `scaleThemeFontSize` from this package,
never SDK `scaleFontSize` (that skips the theme platform multiplier):

```tsx
import { scaleThemeFontSize } from '@stom66/dcl-ui-component-kit'

uiText={{
	value   : 'Hello',
	fontSize: scaleThemeFontSize(theme.typography.size.default),
}}
```

Optional second arg on `scaleThemeFontSize` / SDK `scaleFontSize` overrides the viewport
scale unit (SDK default `0.39` width-based): `scaleThemeFontSize(16, '1.5vw')`. Do not pass
a third string like `"100vh"` — the third arg is an optional `ScaleContext` object, not a unit.

| Wrong | Right |
|---|---|
| `fontSize={scaleFontSize(theme.typography.size.h1)}` on kit Text | `fontSize={theme.typography.size.h1}` |
| `fontSize={scaleThemeFontSize(theme.typography.size.h1)}` on kit Text | `fontSize={theme.typography.size.h1}` (double-scales) |
| Magic `fontSize={12}` when a theme key fits | `fontSize={theme.typography.size.h5}` (or `.small` / `.default`) |
| `uiText={{ fontSize: scaleFontSize(16) }}` on kit components | `uiText={{ fontSize: theme.typography.size.default }}` |
| `scaleFontSize(...)` inside `defaultTheme` / `buildTheme` | Keep theme sizes as plain numbers |
| SDK `scaleFontSize` on raw `UiEntity` | `scaleThemeFontSize(theme.typography.size.*)` |

**`scaleThemeFontSize` / `scaleFontSize` are for fonts only** — do not use them on
`borderRadius`, padding, or other layout numbers. Those are plain theme/virtual px and
already × `uiScale` at parse time.

### Custom fonts (`fontSrc`)

SDK `@dcl/sdk` **≥ 7.31** supports scene `.ttf` files via `fontSrc` on `uiText` / `Label`.
Always set built-in `font` beside `fontSrc` (fallback when the file is missing, on mobile, or before Unity has optimized assets).

**Unity Desktop preview:** `fontSrc` only loads after optimized asset bundles (Creator Hub **Compress Assets**, or `npm run start -- --asset-bundles` / kit `npm run start:bundles`). Without that, custom / icon fonts render as empty squares (tofu) because the fallback face has no PUA glyphs. Bevy / web loads the `.ttf` directly.

**Theme** — additive `typography.fontSrc` (non-breaking; built-ins stay in `family`):

| Key | Maps to `font` | Use |
|---|---|---|
| `sansSerif` | `'sans-serif'` | Body when `family.default` is sans-serif |
| `serif` | `'serif'` | Headings when `family.h*` is serif |
| `monospace` | `'monospace'` | `Code` when `family.code` is monospace |
| `default` | catch-all | Face key unset → use this path (one TTF for the whole project) |

Resolution per rendered face: face key → else `fontSrc.default` → else omit (built-in only).

```tsx
// One custom font everywhere
SetupUiComponentKit({
	theme: { typography: { fontSrc: { default: 'assets/fonts/MySans.ttf' } } },
	layers: [/* … */],
})

// Body / headings / code TTFs (body falls through to `default` when sansSerif unset)
SetupUiComponentKit({
	theme: {
		typography: {
			fontSrc: {
				default  : 'assets/fonts/Body.ttf',
				serif    : 'assets/fonts/Display.ttf',
				monospace: 'assets/fonts/Mono.ttf',
			},
		},
	},
	layers: [/* … */],
})

// Built-ins + one accent face
SetupUiComponentKit({
	theme: { typography: { fontSrc: { serif: 'assets/fonts/Display.ttf' } } },
	layers: [/* … */],
})
```

**Shorthand** (wins over theme) on `Text` / `H*` / `Code` / `Label` / `ButtonText` / headers:

```tsx
<Text
	value   = "Hello"
	font    = "sans-serif"
	fontSrc = "assets/fonts/MySans.ttf"
	fontSize={theme.typography.size.default}
/>
```

Kit ships Font Awesome Free as `assets/fonts/duck-font-awesome-*.ttf` (via `copy-assets`), and the game-icons.net set as `assets/fonts/duck-game-icons.ttf` (`GameIcon`). Other custom faces: put `.ttf` files under the scene’s `assets/fonts/` with a redistributable licence. Always pair `fontSrc` with a built-in `font` fallback. Confirm `--asset-bundles` / `start:bundles` before debugging tofu.

Fonts go through three steps: `resolveTypographySize(base)` (optional theme platform scale)
→ `scaleFontSize(...)` (additive fluid boost from viewport width) → × `uiScale` at parse.
Layout numbers only get the multiply.

**`textWrap`:** `@dcl/react-ecs` defaults **unset** `textWrap` to **`wrap`** (not `nowrap`, despite some docs). Button / nav labels should set `textWrap="nowrap"` — otherwise a first-frame narrow flex width can mid-word-break short strings (`List` → `Lis`/`t`) until layout settles. `ButtonText` defaults `nowrap` for `textLabel`; nested `Text` children must set it themselves.

**Exclusive Default-zone panels:** when switching showcase panels, hide the others first (normal hide duration).

**Do not tear down a layer’s UiEntity tree after it has been shown.** Returning `null` / skipping `body()` when `isFullyHidden` lets ReactEcs recycle those entities into sibling layers (Progress bars permanently stuck inside Grids, Layout, left nav, etc.). After the first show, keep `body()` mounted under a keyed Zone with `display: 'none'`. Never-opened `startHidden` layers may skip `body()` until first shown. Prefer unique React `key`s per layer (`demo_progress_chrome`, not bare `chrome`).

## Plan the layers first (critical — agents)

A scene's UI is **several small Layers, not one big one.** Before writing code, list the separate UI surfaces and give each its own Layer. A single Layer holding the whole UI throws away what the kit does for you: zone placement, show / hide / slide animations, `inset`, `zIndex` stacking and the close button all work **per Layer**.

**One Layer per surface.** A surface is anything that sits in its own screen slot or appears / disappears on its own:

| Surface | Typical Layer |
|---|---|
| Always-on HUD in a corner or edge (score, timer, health) | One Layer per slot: `ZoneType.TopRight`, `BottomCenter`, … |
| Popup / modal / dialog (settings, shop, quest complete) | `ZoneType.Default` + `canBeHidden`, often `showCloseButton` |
| Menu or side panel the player toggles | `Left` / `Right` strip + `canBeHidden` |
| Splash / loading / full-screen overlay | `ZoneType.FullScreen` |
| Toasts | Stock `toastHostLayer` (do not build your own) |

Split when two pieces live in different zones, show / hide at different times, or need a different `inset`. Keep in one Layer only what always moves together (a score label and its icon).

**Porting an existing UI:** read the project's current UI first and map each existing panel / screen / component to its own Layer, mirroring its boundaries. Do not flatten it into one file.

**Name each Layer for what it does.** File `src/themes/<theme>/layers/<purpose>.layer.tsx`, class `<Purpose>Layer`, instance `<purpose>Layer`, `id: '<purpose>'` — e.g. `scoreboard.layer.tsx` / `ScoreboardLayer` / `'scoreboard'`, `shop.layer.tsx`, `round-timer.layer.tsx`. **Never** name a Layer after the agent or tool (`codex`, `claude`, `cursor`, `ai`), the theme, the project, or a generic word (`main`, `ui`, `app`, `layer`). The scaffolded `example.layer.tsx` is a sample: replace it, do not rename it and pile everything into it. Register every Layer in `layers/index.ts` (keep `toastHostLayer`).

When you finish, tell the user which Layers you created and what each holds, so they can ask for a different split.

## Create a layer

```tsx
// Modal / panel — size the Layer, then fill that box
export class MyPanelLayer extends Layer {
	constructor() {
		super({
			id         : 'my-panel',
			zone       : ZoneType.Default,
			uiTransform: { width: '40vw', height: 'auto' },
		})
	}

	protected body() {
		return [
			<Background key="chrome" />,
			<Column key="body" cols={12} padding={16}>
				<Text value="Hello" />
			</Column>,
		]
	}
}

// Edge HUD — content-sized control; zone preset places it (no cols={12} / no full-width Row)
export class MyCtaLayer extends Layer {
	constructor() {
		super({
			id  : 'my-cta',
			zone: ZoneType.BottomCenter,
		})
	}

	protected body() {
		return (
			<ButtonText
				key       = "btn_go"
				id        = "btn_go"
				textLabel = "Go"
				callback  = {() => { /* … */ }}
			/>
		)
	}
}

export const myPanelLayer = new MyPanelLayer()
export const myCtaLayer   = new MyCtaLayer()
```

## Critical anti-patterns

| Wrong | Right |
|---|---|
| Override `render()` to wrap `ScreenInsetArea` / `ZoneRoot` / `Zone` | Base `Layer.render()`; only implement `body()` |
| `ZoneTop` / `ZoneLeft` / other named zone components | `zone: ZoneType.*` on the Layer, or `<Zone type={ZoneType.Top}>` (`type` required) |
| `ZoneType.InteractableArea` | `inset: 'interactable'` + `ZoneType.FullScreen` (or `Default`) |
| `const IS_MOBILE = isMobile()` at module import | Call `isMobile()` in `body()` / `getUiTransform()`; use `colsDesktop` / `colsMobile` / `getLeftZoneInset()` (live at render) |
| Wrap every layer in a 100% hit-target shell | Setup already shells **only** `ZoneType.Default` inside its inset renderer; edge zones are absolute |
| Hand-build edge layout | `zone: ZoneType.*` |
| Layer shorthands (`backgroundColor`, `borderRadius`, `showFrame`) | `uiTransform` / `uiBackground` / sibling `<Background />` |
| Nest content inside `<Background>…</Background>` | Sibling chrome: `[ <Background />, content ]` so zone flex still applies |
| Edge-zone HUD with `cols={12}`, bare `<Row>`, or `<Column cols={12}>` around a single control | Content-sized siblings (omit `cols` on `ButtonText` / `Label`) **or** size the Layer with `uiTransform` then fill that box — see **Zone alignment needs content-sized children** |
| One Layer holding the whole scene UI | One Layer per surface (each HUD slot, popup, menu, overlay) — see **Plan the layers first** |
| Layer named after the agent / tool / theme / a generic word (`codex.layer.tsx`, `ai.layer.tsx`, `main.layer.tsx`) | Name it for its purpose: `scoreboard.layer.tsx`, `shop.layer.tsx` |
| Treat `Layer` as JSX | `class X extends Layer` + export instance |
| `UiEntity` + `onMouseDown` / `onMouseUp` as a button | `ButtonImage` or `ButtonText` (ask which — see Buttons) |
| `UiBox` in new code | `Column` / `Row` for containers, SDK `UiEntity` for plain boxes (`UiBox` is deprecated) |
| Kit shorthands on a raw `UiEntity` (`<UiEntity padding={8} />`) | Nest in `uiTransform` / `uiBackground`, or use a kit component |
| Nesting `uiText` / `uiTransform` / `uiBackground` for a single field that has a shorthand | Use the shorthand (`fontSize`, `fontColor`, `backgroundColor`, `flexWrap`, `padding`, …) |
| `fontSize={scaleFontSize(theme.typography.size.*)}` or `scaleThemeFontSize(...)` on kit Text | `fontSize={theme.typography.size.*}` (the kit scales) |
| Bare magic `fontSize={12}` when a theme key fits | `theme.typography.size.small` / `.default` / `h1`–`h6` / `.code` |
| SDK `scaleFontSize` on kit `uiText.fontSize` | Raw theme-base px — the kit scales. Raw `UiEntity`: `scaleThemeFontSize(theme.typography.size.*)` |
| `scaleFontSize(...)` on `borderRadius` / padding / layout px | Raw theme / virtual number (SDK × `uiScale` at parse) |
| `Column` / `Label` / `ButtonText` with `width: '100%'` / `'50%'` / `'25%'` | `cols={12}` / `cols={6}` / `cols={3}` (see **Row / Column width**); `Row` is always full width |
| Inventory / equal-cell board built with `Row` + `flexWrap` + `cols` | Prefer `<Grid limit={n}>` — equal cells, spacer gutters, no padded wrappers |
| Inventory `Row` without `flexWrap` expecting multi-line layout | Use `Grid`, or set `flexWrap="wrap"` — default is `nowrap` (overflow / spill) |
| Text/`H*`/`Code` crushed / overlapping in a height-capped `Column` | Keep kit defaults: `flexShrink: 0`, `minHeight` from font size, `alignSelf: 'flex-start'` — Yoga’s default `flexShrink: 1` collapses `height: 'auto'` text to 0 |
| Layer `height: 'auto'` with only absolute `<Background>` (no in-flow siblings) | Keep chrome absolute; add in-flow content siblings that size the Zone |

## Procedural vs image-based

Several families ship in two flavours. Document and choose explicitly:

| Kind | Meaning |
|---|---|
| **Procedural** | Colours / theme only — no texture files |
| **Image-based** | PNG / atlas — always overridable (`textureSrc`, `textures`, `atlas`, `src`, …) |

Project art goes under **`assets/images/example-themes/<theme>/`**. Define custom `TextureAtlas` / texture sets in `src/exampleThemes/<theme>/` (see examples there). Do not invent parallel texture APIs.

| Family | Procedural | Image-based | Override |
|---|---|---|---|
| Buttons | `ButtonText` | `ButtonImage` / `ButtonImageClose` | `textureSrc` + `uvColumnCount` / `uvRowCount` |
| Progress bars | `ProgressBar` | `ProgressBarImage` / `ProgressBarRadial` | `textures?` (per-layer optional) / `atlas` + `uvCell` / radial sprite sheet |
| Icons | — | `FontAwesome` / `GameIcon` / `Icon` / `IconNumber` / `IconSymbol` / `IconCharacter` / `IconString` / `AvatarIcon` / `SpriteIcon` | **FA Free:** `<FontAwesome icon="star" />` (TTF via `copy-assets`; only `icon` / `fontSize` / `fontColor`). **game-icons.net (~4,000, by name):** `<GameIcon icon="crossed-swords" />` (same props as `FontAwesome`; TTF via `copy-assets`; CC BY 3.0 credit required). **Large / dense HUDs:** texture `Icon` with required `src` + optional `uvs`. `rotate` (UV) on texture icons; **tint** with `fontColor` (`FontAwesome`) or `iconColor` (texture icons); `backgroundColor` is always a chip fill; `atlas` on number/symbol/character/sprite; `atlases` on `IconString`; `userId` on `AvatarIcon`; `SpriteIcon` needs `id` + sheet grid plus optional playback props — trigger with `setPlaying` / `playOnce` |

## Affinity: install and connect (agents — prompt the user)

DUCK's art templates (`duck-assets.af`, `duck-showcase-assets.af`) are Affinity files, and the fastest custom-art workflow is an agent driving Affinity over MCP. **Affinity by Canva is free** for Windows and macOS (it needs a free Canva account). It replaces the old separate Affinity Designer / Photo / Publisher apps, so "Affinity Designer" now means this one app.

### When to prompt

Offer this, once per conversation, when the user:

- scaffolds a theme (`init-theme`) or asks for a custom look, their own buttons / progress bars / icons, or a re-skin
- asks to edit or export from a `.af` template
- wants an icon atlas from an SVG pack

First check whether Affinity tools are already in your MCP catalog (names such as `execute_script`, `read_sdk_documentation_topic`, `render_spread`, or a bridge's `affinity_status`). If they are, skip the pitch and use them. If not, say something like:

> Your custom art starts from DUCK's Affinity template. Affinity is free from Canva, and if you connect it to me over MCP I can set up artboards, build icon grids and export PNGs for you instead of you doing it by hand. Want me to walk you through it? It takes about five minutes.

If they decline, carry on: they can edit the template by hand and drop PNGs into `assets/images/themes/<theme>/`. Do not ask again in the same conversation.

### Walkthrough (one step at a time — wait for the user to confirm each)

1. **Install.** Download Affinity from <https://affinity.studio/> and sign in with a Canva account (a free one is enough). If they already have Affinity, have them update to the latest version: the MCP server needs a recent build (3.2+).
2. **Enable MCP.** In Affinity open **Settings** and find the MCP server options (*Model Context Protocol*), enable the server, then restart Affinity. Affinity must stay open while the agent uses it.
3. **Connect the agent.** Give only the line for the client they are using:
	- **Claude desktop app:** add the **Affinity** connector from Claude's connector directory (*Add to Claude*). Both apps must be running.
	- **Claude Code:** `claude mcp add affinity -- npx -y affinity-mcp-bridge`, then start a new session (or reconnect with `/mcp`).
	- **Codex:** add to `~/.codex/config.toml`, then start a new Codex session:
	  ```toml
	  [mcp_servers.affinity]
	  command = "npx"
	  args = ["-y", "affinity-mcp-bridge"]
	  startup_timeout_sec = 30
	  ```
	- **Cursor / other MCP clients:** add an MCP server whose command is `npx -y affinity-mcp-bridge`.

	The bridge needs Node.js and talks to Affinity's local endpoint, `http://localhost:6767/sse` by default (override with the `AFFINITY_MCP_SSE_URL` env var).
4. **Test.** Once the tools appear, call `read_sdk_documentation_topic({ filename: 'preamble' })` (or the bridge's `affinity_status`). Then open the template (step 1 of **Custom textures / atlases** below) and render one artboard so the user can see it working.
5. **Troubleshoot.** No tools after connecting → the client needs a new session / reconnect, Affinity is closed, or MCP isn't enabled. Connection refused on Windows → set `AFFINITY_MCP_SSE_URL=http://[::1]:6767/sse`. `PERMISSION_DENIED` when a script reads files → see the filesystem note under **Bulk icon atlas via Affinity**.

Always `read_sdk_documentation_topic({ filename: 'preamble' })` before the first `execute_script`.

## Custom textures / atlases (agent checklist)

When a user wants **their own images, atlases, or styles**, walk them through this — do not invent a parallel path:

0. **Affinity not installed or not connected?** Offer **Affinity: install and connect** above first.
1. **Open the Affinity template** at `assets/images/ui-component-kit/src/duck-assets.af` (kit chrome: buttons, progress bars, spinners, gradients, backgrounds). Showcase demo sheets (smoke sprites, `atlas-icons-showcase-4x4`) are in `assets/images/example-themes/showcase/duck-showcase-assets.af`. They should **duplicate** the closest artboard and edit a copy (keep grid, guidelines, and margins).
2. **Export PNGs** into `assets/images/example-themes/<theme>/` (never into `assets/images/ui-component-kit/` unless they intend to replace framework defaults).
3. **Declare** a `TextureAtlas` (or `ProgressBarImageTextures`) in `src/exampleThemes/<theme>/`, mirroring the examples already there (`exampleBtnIconsAtlas`, `exampleIconsAtlas`, progress-bar sets). Character glyph sheets are the bundled `atlasCharsAlphaNumeric` (8×8 letters + digits) and `atlasCharsSymbols` (6×6). Their `layout` arrays live in `src/ui-component-kit/atlases/atlases.ts`.
4. **Sample UVs only via framework APIs** — never hand-write UV arrays:
	- Prefer `TextureAtlas.cell` / `.row` / `.column` / `.char`; named regions via `.named.<name>` (cell options) or `.uv.<name>` (UV quad)
	- Fall back to `getUVCell` / `getUVColumn` / `getUVRow` from `utils/uvs.tsx` for one-off / non-atlas cases
5. **Coordinates are 1-based and inclusive.** First column/row is `1`, not `0`. Totals (`columns`, `rows`, `xTotal`, `yTotal`, `uvColumnCount`) are counts. Example: first cell of a 4×4 → `{ xStart: 1, yStart: 1, xTotal: 4, yTotal: 4 }`; `ButtonImage` `uvColumn={1}` for the first variant.
6. Point them at root `README.md` → **Custom textures** and the Affinity callout at the top of the README.

**Font Awesome Free:** kit `<FontAwesome icon="…" />` (TTFs from `copy-assets`; props: `icon`, `fontSize`, `fontColor` only). **game-icons.net:** use kit `<GameIcon icon="…" />` (names: `src/ui-component-kit/fonts/gameIcons.icons.ts` or game-icons.net; TTF via `copy-assets`; credit the authors). Don't build an Affinity atlas for game-icons. **Other custom icon packs / bulk atlases** (project art, etc.): generate a snap grid in Affinity, export one PNG, register named cells — see **Bulk icon atlas via Affinity (agent workflow)** below. Showcase reference: `exampleIconsAtlas` in `src/exampleThemes/showcase/atlases.ts`.

**Anti-patterns:** hard-coded UV quads; mixing 0-based indexes with counts; inventing a second atlas registry outside `exampleThemes/` / `ui-component-kit/atlases/`.


## Bulk icon atlas via Affinity (agent workflow)

Use this when a user wants a **grid of icons from an SVG pack** turned into a `TextureAtlas` with named UV lookups. It is fast once Affinity MCP is connected; do not hand-place hundreds of icons.

### Prompt the user

Tell them roughly:

> You can generate a full icon atlas quickly: connect Affinity’s MCP to the agent, point it at an SVG icon pack, have it build a snapped grid on an artboard, export a PNG, then declare a `TextureAtlas` with named cells (same pattern as `atlasIconsFontAwesome`).

Ask for: pack path, solid vs regular preference, cell size / max icon size / padding, artboard size (or cell count), and whether the atlas is a **framework default** (`ui-component-kit/atlases` + `assets/images/ui-component-kit/`) or a **project theme** (`src/exampleThemes/<theme>/` + `assets/images/example-themes/<theme>/`).

### Affinity MCP setup (suggest if missing)

Not connected yet? Follow **Affinity: install and connect** above. Extra notes for bulk work:

1. If Affinity tools are not in the agent’s MCP catalog, the agent can still drive Affinity over that SSE endpoint with a small local client (initialize with protocol `2025-11-25`, then `tools/call`).
2. **Filesystem permission:** Affinity scripts often cannot `Document.load` / `fs.exists` outside allowed paths (`PERMISSION_DENIED`). Prefer reading SVGs from the host (Node) and recreating paths in Affinity via `CurveBuilder` / `PolyCurveNodeDefinition` — that path is proven and fine for bulk work.

Always `read_sdk_documentation_topic({ filename: 'preamble' })` before `execute_script`.

### Artboard / grid conventions (match `atlas-icons-font-awesome`)

| Setting | Typical value | Notes |
|---|---|---|
| Artboard size | `N × cellSize` (e.g. 16×128 → **2048²**) | Square power-of-two friendly |
| Cell size | **128×128** | One icon per cell |
| Max icon axis | **≤ ~0.707 × cellSize** (e.g. **86px** on 128) | Required for in-cell rotation / wiggle without clipping neighbours; also leaves room for ~6px shadows |
| Centering | Tight bounds centered in cell | Scale so `max(w,h) === maxAxis`, then center |
| Guides | Every **64px** (optional) | Snap aids; not required in the PNG |
| Fill | Solid white, no stroke | Tintable in UI if needed |
| Source preference | **Solid** SVGs; regular only if solid missing | Font Awesome free: regular ⊆ solid |

**Hard constraint — rotatable icons:** a square that rotates in-plane needs a bounding circle of diameter `cellSize`. The inscribed square is `cellSize / √2 ≈ 0.707 × cellSize`. If the UI also draws a shadow / glow (e.g. ~6px), budget that inside the cell too:

`maxIconAxis ≈ cellSize × 0.707 − shadowPx` → for 128px cells and ~6px shadow, use **~86px**.

Agents creating or importing icons into Affinity **must** follow this: do **not** fill the cell to the margins if the icons will be animated/rotated.

PNG row 0 = top of artboard. UV Y is **bottom → top**, so for a 16×16 atlas the top-left icon is `{ xStart: 1, yStart: 16 }`, bottom-left `{ xStart: 1, yStart: 1 }`.

### Generation steps

1. **Prepare artboard** in `assets/images/ui-component-kit/src/duck-assets.af` (or a duplicate): size, guides, name (e.g. `atlas-icons-font-awesome`). Use `doc.setArtboardSizeWithAnchor(artboard, w, h, SpatialAnchor.TopLeft)` / `DocumentCommand.createAddHorizontalGuide` / `createAddVerticalGuide`. Find artboards via `doc.artboards` + `ab.description`.
2. **Curate icons** from the pack (score / hand-pick for the use case). Prefer solid. Cap at `columns × rows` (e.g. 256).
3. **Place icons** left → right, top → bottom:
	- Host-side: parse SVG `d` with something like `svgpath` (`.abs().unshort().unarc()`).
	- Affinity-side: rebuild with `CurveBuilder` → `PolyCurve` → `PolyCurveNodeDefinition` → `AddChildNodesCommandBuilder` with `setInsertionTarget(artboard.node)`.
	- Name layers with `Selection.create(doc, node)` + `doc.setLayerDescription(name)` — **never** rely on `selection.clear()` / `add()` alone (multi-select can rename the artboard).
	- Batch (e.g. 8–16 icons per `execute_script`) to keep scripts small and retries cheap.
4. **Smoke-test one cell** before the full grid (placement, naming, artboard name intact).
5. **Export PNG** from Affinity (user or script) to the correct assets folder (`atlas-icons-font-awesome.png`).
6. **Declare `TextureAtlas`** with `columns` / `rows` / `named`:
	- Keys: camelCase from FA names (`dice-d20` → `diceD20`, `arrow-left` → `arrowLeft`).
	- Values: `{ xStart, yStart }` (1-based; invert PNG row → UV `yStart`).
	- Framework sheets: `src/ui-component-kit/atlases/atlases.ts` + re-export from `atlases/index.ts` and `ui-component-kit/index.tsx`. Keep large icon atlases **at the end** of `atlases.ts`.
	- Project sheets: `src/exampleThemes/<theme>/` + `assets/images/example-themes/<theme>/`.
7. **Verify** named count === cell count, spot-check `atlas.uv.<name>` in a demo or layer.

### Useful Affinity APIs (from this workflow)

```text
Document.current / doc.artboards / artboard.spreadBaseBox / artboard.node
doc.setArtboardSizeWithAnchor(ab, w, h, SpatialAnchor.TopLeft)
DocumentCommand.createAddHorizontalGuide(y) / createAddVerticalGuide(x)
DocumentCommand.createRemoveHorizontalGuide(0) / createRemoveVerticalGuide(0)  // clear by popping index 0
CurveBuilder + PolyCurve.transform(Transform…)
PolyCurveNodeDefinition.create(poly, brush, lineStyle, lineFill, transparency)
AddChildNodesCommandBuilder → setInsertionTarget(artboard.node) → addPolyCurveNode
Selection.create(doc, node) + DocumentCommand.createSetSelection + doc.setLayerDescription
getNodeChildren(artboard.node.handle, NodeChildType.Main)
```

### Anti-patterns

| Wrong | Right |
|---|---|
| Hand-placing hundreds of SVGs in Affinity UI | MCP / scripted grid |
| Assuming Affinity can read `S:\…` paths | Host-parse SVG → recreate curves |
| `selection.clear()` then `add` for rename | `Selection.create` + `createSetSelection` |
| Filling most of the cell (e.g. 112 on 128) when icons rotate | Max axis ≤ **~0.707 × cell** (e.g. **86** on 128) + center |
| 0-based `named` coordinates | 1-based; UV Y inverted vs PNG top |
| Hard-coded UV quads in components | `atlas.uv.name` / `atlas.cell(…)` |
| Dropping a huge atlas in the middle of `atlases.ts` | Append large icon atlases at the **end** |

## Buttons

> **Variants:** procedural (`ButtonText`) · image-based (`ButtonImage`)

When creating any kind of button element, ask the user if this is meant to be an **image button** or just a **simple text button**, then use the appropriate component. Do not invent a clickable `UiEntity`; do not guess.

| Kind | Component | Use when |
|---|---|---|
| Image | `ButtonImage` | Atlas / texture button (hover + press states) |
| Text | `ButtonText` | Labelled control with no dedicated image asset |
| Press and hold | `ButtonHold` | Confirm a destructive or important action: fills over `fillTime`, drains over `drainTime`, `onComplete` once per hold |
| Close / dismiss | `ButtonImageClose` or `showCloseButton: true` | Hideable layer chrome |

Both `ButtonImage` and `ButtonText` take a unique `id` and a `callback`. See `src/ui-component-kit/components/buttons/`.

**Pointer:** on **mobile**, `callback` fires on `mouseDown` (touch). On **desktop**, `callback` fires on any `onMouseUp` on the button (Explorer only sends UP to the element under the pointer, so release-off still cancels). Hover is visual only — do not gate the click on it. Use `isMobile()` for that split — **not** `!isDesktop()` (`isWeb` may be added later). The inputs (`Toggle`, `SegmentedControl`) use the same rule.

**Pointer filter:** react-ecs defaults every element to `PFM_NONE`; `onMouseDown` does **not** make a box pickable. `ButtonText` / `ButtonImage` force `pointerFilter="block"` on the box that owns the handlers. In any hand-rolled clickable box, set `pointerFilter="block"` on the handler owner and `pointerFilter="none"` on decorative children (icons, glyphs, spinners).

**Temporary SDK workaround (tear-out):** Explorer posts each UI click on the button **and** `RootEntity` with the same timestamp. `@dcl/ecs` input uses one global watermark, so a root copy arriving a frame earlier drops the button’s `onMouseDown` / `onMouseUp`. `SetupUiComponentKit` installs `utils/pointerInputPatch.ts` to re-deliver that copy once. Disable with `ENABLE_POINTER_INPUT_WORKAROUND = false`, or delete the file and its Setup call. Full report + suggested SDK patch: `dclcontext/bugs/sdk-ui-pointer-stale-click.md`. Review after the next SDK bump.

**Sizing:** omit `cols` for a content-sized HUD control (theme aspect ratio — this is what edge zones need). Use `cols` only inside a grid / panel `Row`. Do **not** put `cols={12}` on a lone button that should sit in a corner or bottom-center zone.

```tsx
// HUD / zone sibling — content-sized (zone alignItems / justifyContent apply)
<ButtonText
	id        = "btn_simple_toggle"
	textLabel = "Simple"
	callback  = {() => simpleLayer.toggle()}
/>

// Inside a panel Row — grid span
<ButtonText
	id        = "btn_row_half"
	textLabel = "Half"
	cols      = {6}
	callback  = {() => { /* … */ }}
/>
```

```tsx
import { atlasBtnIconsStyled } from '../../atlases'

<ButtonImage
	id         = "btn_help"
	textureSrc = {atlasBtnIconsStyled.source}
	uvColumn   = {1}
	callback   = {() => helpLayer.toggle()}
/>
```

Atlas layout for `ButtonImage`: columns = button variants, rows = states. Pass `uvColumn` (required, **1-based** — first column is `1`). Defaults use `atlasBtnIconsStyled` (`source`, `columns`, `rows`). Wide blank sheet: `atlasBtn3x1` (1×4) — nest icon / text children for labelled image buttons. For a custom sheet, pass `textureSrc` + `uvColumnCount` + `uvRowCount` (define the atlas in `src/exampleThemes/<theme>/`). Prefer `TextureAtlas` instances over hard-coded paths / `xTotal` / `yTotal`. See `demo.buttons.layer.tsx`.

## Inputs

All in `components/inputs/`; each keeps per-`id` state and supports `value` (controlled) or `defaultValue`. Demo: `demo.inputs.layer.tsx`.

| Need | Component | Notes |
|---|---|---|
| On / off | `Toggle` | `onChange(boolean)` |
| On / off in a list or form | `Checkbox` | `label`, `checkedIcon` / `uncheckedIcon` (FA names, element or `null`), on / off colours |
| Whole number / amount | `NumberInput` | − / + buttons around a typed field; `min` / `max` / `step`, extra pairs with `steps={[1, 10]}` |
| Pick one of a few options in a row | `SegmentedControl` + `SegmentedControlOption` children | Click an option to select it (default); `clickMode="cycle"` makes any click advance to the next (wrapping). `variant="filled" \| "outline"`. `onSelect(value, index)` / `onDeselect(value, index)`. `render(state)` on an option for icons (tint with `state.color`). Game-driven HUDs: `readOnly` + `setSegmentedControlIndex(id, i)` |
| Number in a range | `RangeSlider` | `min` / `max` / `step`, `onChange` + `onChangeEnd`. `shape="round" \| "inset" \| "capsule"` (round thumb / thumb inside a thick groove / tall pill thumb). `width` must be px / vw / vh. Taps jump to the nearest of `tapCells` (the full mobile interface); desktop hold-drag |
| Pick a colour | `ColorPicker` (`components/colorPicker/`) | HSV wheel + optional brightness slider (`showValueSlider`) + `presets` hex swatches. `defaultColor` (hex or `Color4`), `size`, `gridResolution` (tap precision). `onChange(color, hex)`; game code: `getColorPickerColor(id)` / `getColorPickerHex(id)` / `setColorPickerColor(id, c)`. Taps snap to a cell; desktop hold-drag. Demo: `demo.colorPicker.layer.tsx` |

Do not hand-roll a sliding selector or a drag slider — use these. For a menu that opens over the layout use the kit `Dropdown` (see **Tooltips, dropdowns and other overlays**); for a native select or text field use the SDK `Dropdown` / `Input` (import the kit one under an alias if you need both).

## Progress bars

> **Variants:** procedural (`ProgressBar`) · image / hybrid (`ProgressBarImage`) · sprite radial (`ProgressBarRadial`)

Shared value API (`ProgressBar` / `ProgressBarImage`): `id`, `value`, `minValue` / `maxValue`, `fillFrom`, lerp per `id`. `ProgressBarRadial` uses `progress` in **`0…1`** (no lerp id).

- **`ProgressBar`** — colour track / fill / border. Defaults: fill `primary`, track `dark`, border `secondary`, radius = half shortest axis
- **`ProgressBarImage`** — same colour/border props as `ProgressBar`. Per-layer optional `textures.{background,fill,border}` (`nine-slices`) or `atlas` + `uvCell` fill (stretch, no tint). Omit both for the built-in full set; partial `textures` or `atlas` alone mixes image/atlas + procedural. Default `textureSlices` swap top/bottom ↔ left/right for vertical orientation. Define custom sets in `src/exampleThemes/<theme>/`. DCL has no nine-slice scale factor — only `textureSlices` fractions — so art must match intended display sizes (corners need room: ~`2 × corner px` on the constrained axis).
- **Gradient / strip reveal (stock — no custom UV math):** `atlas` + `uvCell` + **`uvCropWithFill={true}`** crops the UV cell to the current fill % so the ramp is **revealed** instead of stretched. **`uvRotate` defaults to `0`** (as-authored — use this for custom vertical fill art). Set **`uvRotate={1}`** only when mapping a **horizontal** strip atlas (e.g. `atlasGradientColors`) onto a vertical bar. Pair with `uvMirror` / `uvFlip` as needed. Reference: `demo.progress.layer.tsx`. Do **not** reinvent per-frame UV insets — these props are the API.
- **`contentInset`** — pixel inset for **fill + image track inside the border**. Accepts `number` (uniform, always supported) **or** `{ top?, right?, bottom?, left? }` (TRBL). Does **not** inset `children`; for arrow/label spacing use child `margin` / `padding`. Do not confuse with `textureSlices` (UV fractions) or claim it was “dropped” when a number still works.
- **`ProgressBarRadial`** — sprite-sheet ring. Default atlas `atlasSpritesProgressRadial` (`sprites-progress-radial.png`, 16×16 / 256 frames). `progress` is **`0…1`**. `fillColor` tints the texture. `backgroundColor` is the circular chip (`borderRadius` defaults to half the shortest axis). `height` defaults to `width`. **`mirror`** (boolean) horizontally flips the ring so it fills anti-clockwise. **`inset`** (px, **may be negative**) sizes the sprite vs the chip: positive sits inside the stroke, negative grows over it (sprite `zIndex` is above the border). Override the sheet with `atlas`.

```tsx
// GOOD
<ProgressBarImage id="xp" value={60} contentInset={16} />
<ProgressBarImage id="xp2" value={60} contentInset={{ top: 8, right: 12, bottom: 8, left: 12 }} />
<ProgressBarRadial progress={0.4} width={72} fillColor={theme.colors.success} />
<ProgressBarRadial progress={0.4} width={72} mirror={true} />
<ProgressBarRadial progress={0.4} width={72} borderColor={theme.colors.secondary} borderWidth={2} inset={-4} />

// BAD — does not pad children; use margin on the icon instead
<ProgressBarImage id="xp3" value={60} contentInset={{ left: 24 }}>
	<Icon uvs={…} /> {/* still full-box centered */}
</ProgressBarImage>
```

## Hideable + close button

`canBeHidden` / `startHidden` / `showCloseButton` are **Layer** options. The Zone receives them; when `showCloseButton` is set, the Zone injects `ButtonImageClose`. Zones are bare by default — add a sibling `<Background />` for theme body fill and border (do not wrap content). Leave Background off for controls that bring their own visuals (e.g. a toggle `ButtonText`).

### showFrom / hideTo

Hideable layers slide on a visibility edge. By default both edges come from the zone preset (`visibilityPosition`). Override independently on `LayerOptions`:

| Option | Meaning |
|---|---|
| `showFrom` | Edge the layer snaps to off-screen, then tweens in from |
| `hideTo` | Edge the layer tweens out to when hiding |

If only one is set, the other matches it. Re-show always re-snaps to `showFrom` off-screen first (so hide-to-top then show-from-bottom works).

```tsx
super({
	id         : 'panel',
	zone       : ZoneType.Default,
	canBeHidden: true,
	startHidden: true,
	showFrom   : 'bottom',
	hideTo     : 'top',
})
```

## Toasts

Ephemeral notifications via an always-mounted **ToastHost** (not one Layer per toast).

1. Include `toastHostLayer` in `SetupUiComponentKit({ layers })` (demos already do). The host is `ZoneType.None` and renders toast views only — **no** full-screen wrapper (that steals clicks from layers underneath).
2. Call `showToast({ position, content, … })` / `hideToast(id)` / `clearToastGroup(group)`.

| Field | Notes |
|---|---|
| `position` | Dock: `top` / `bottom` / `topLeft` / `topRight` / `bottomLeft` / `bottomRight` (inset by bar zones) |
| `content` | `() => JSX` — prefer `%` / `cols` children so root scale works |
| `duration` | Seconds after enter (+ optional pulse); `0` = until dismiss / `hideToast` |
| `isDismissable` | Click toast to hide early |
| `showFrom` / `hideTo` | Slide edges (same rules as layers) |
| `scaleIn` / `scaleOut` / `scalePulse` | Root width/height scale (DCL has no `uiTransform.scale`) |
| `group` + `groupPolicy` | `stack` (default) / `queue` / `replace` — queue/replace require `group` |

```tsx
import { showToast, toastHostLayer } from './ui-component-kit'

// in SetupUiComponentKit layers:
toastHostLayer,

showToast({
	position     : 'top',
	group        : 'hints',
	groupPolicy  : 'queue',
	duration     : 2,
	isDismissable: true,
	content      : () => <Icon src={…} uvs={…} width="100%" height="100%" />,
	width        : 64,
	height       : 64,
})
```

See `demo.toasts.layer.tsx`. The host registry is generic enough for a future UI particle system.

## Tooltips, dropdowns and other overlays

### Tooltips — two parts, one system

```tsx
<ButtonText id="btn_save" textLabel="Save" tooltip="tip_save">
	<Tooltip id="tip_save" text="Save your progress" position="above" />
</ButtonText>
```

- The `<Tooltip>` goes **inside** the trigger and renders the bubble. The trigger supplies hover: `tooltip="<id>"` on any kit component, or `{...getTooltipTriggerProps('<id>')}` on a raw `UiEntity` (plus `pointerFilter: 'block'`). react-ecs does not bubble pointer events, so a child cannot detect its parent's hover — do not try to make `Tooltip` a hit-area overlay (a `block` child steals the parent's clicks).
- `position`: `above` / `below` / `left` / `right` (in place, absolute) or `cursor` (default; rendered by `tooltipHostLayer`, which `SetupUiComponentKit` adds automatically). `delay` defaults to **800 ms**.

**One hover-timer system for the whole scene (critical — agents).** `tooltip.registry.ts` registers a single `engine.addSystem` that tracks the one element under the cursor, reads `PrimaryPointerInfo.screenCoordinates`, and counts only while the cursor is still (movement resets the timer; `cursor` tooltips hide on movement). **Never** add a system, `timers` callback, `tweenValue` or interval per tooltip / per trigger — dozens of hoverable items would each run every frame for nothing. New hover-delay behaviour goes into that one system. The same rule applies to the other overlay families below: dropdowns (`sys_dropdownClickOff`) and carousels (`sys_carousels`) each have exactly one system that iterates per-`id` state.

### Dropdowns

```tsx
<Dropdown id="dd_sort" label="Sort by" cols={4} direction="down">
	<DropdownItem id="dd_sort_name" label="Name" callback={() => sortBy('name')} />
</Dropdown>
```

Menus are absolute: they overlay, never push siblings. One open at a time; click-off closes (shared system). Custom triggers use `trigger={(s) => …}` and must wire `s.toggle` + `s.onMouseDown`. Do not hand-roll a full-screen click catcher for click-off — it would sit over the menu or other layers and eat clicks.

### Overlay stacking — never toggle `zIndex` on in-flow elements (critical — agents)

The Unity explorer implements `uiTransform.zIndex` by **re-sorting siblings**, and that order is also the flex layout order. Giving an in-flow element a higher `zIndex` when something opens moves it to the end of its row / column: a dropdown trigger jumps position, and a tooltip trigger jumps out from under the cursor, so the tooltip shows, the pointer "leaves", it hides, the trigger jumps back — visible flicker and layout stutter. A constant `zIndex` on an **absolute** element (overlay anchors, carousel controls) is fine.

Overlays (anchored tooltips, dropdown menus) are absolute children of their trigger. They draw over UI **earlier** in the tree and under UI **later** in it. Design for that:

- Menu must cover the control below it → list that control first and use `ColumnReverse` (still renders below). Reference: `demo.dropdowns.layer.tsx`.
- Row of triggers → `right`-opening overlays go last; `left`-opening ones are fine anywhere.
- `cols` rows wrap each child in its own cell; prefer fixed `width`s for rows of overlay triggers.
- Leave padding under a row of triggers whose overlays hang below it — the next section is later in the tree and covers them.
- There is **no** way to force an in-place overlay above everything on its layer (`zIndex` is sibling-only and re-sorts layout; the SDK reports no element screen rects, so it cannot be moved to a host layer). Do not promise it; arrange the tree instead.
- Anything that must always be on top (cursor tooltips, toasts) belongs in a host layer, not in place.

### Other components

| Need | Component | Notes |
|---|---|---|
| Image / card slider, character select | `Carousel` | One child per slide. `showControls`, `showIndicators`, `autoPlay`, `loop`, `reverse`. External buttons: `carouselNext(id)` / `carouselPrev(id)` / `setCarouselIndex(id, i)` |
| Expand / collapse sections | `Collapse` / `Accordion` | Shared `group` = exclusive. Bodies stay mounted (`display: 'none'`) |
| Tabbed panel | `Tabs` | `tabs: { id, label, icon?, content }[]` |
| Objective list / tutorial steps | `Stepper` | `completed` = number of done steps; `orientation="horizontal"` for a checkout-style row |
| Snow, fireworks, reward bursts, coins flying into a counter | `UiParticles` + `particleHostLayer` | Add the host to `layers`; steered streams (`UiParticles.steered({ to })`) for "collect" effects; off on mobile unless `setMobileEnabled(true)` |
| Animated effects (explosions, dust, debris, feathers) | `spriteSheets.<name>` with `SpriteIcon` or `UiParticles.effect(sheet, origin)`; `sheet` on any particle spawn | One-shot sheets play once over the particle's life; loops cycle at `fps`. Over-life curves: `sizeOverLife`, `colorOverLife`, `opacityOverLife`, `speedOverLife`, `spinOverLife` |
| Lines, lasers, lightning between two screen points | `<UiBeam from to style thickness color />` inside a full-screen layer | One entity per beam at any angle (affine UVs over the bounding box). Styles `taper`, `laser`, `comet`, `lightning`; custom textures need fully transparent edges and their own image (not an atlas cell) |
| Floating score / damage text, bonus banners, smoke puffs, confetti | `UiParticles.popup(text, origin)`, `UiParticles.spit(text, origin)` (spat up, falls off screen), `UiParticles.flyby(text)` (fly in, pulse, hold, zoom off), `UiParticles.smoke(origin)`, `UiParticles.confetti()` | Stock sprites are white — set `color` / `colors`. Particles rotate via UVs, so custom sheets need sprites well inside each cell plus an atlas `inset`. Popups use the text pool (32); smoke glyphs (`icon` / `gameIcon`) need bundles in preview |
| Dialogue answers / quiz | `ChoiceList` | `prefix="letters" \| "numbers" \| "none"` |
| Modal dimming | `Backdrop` | First child of a `ZoneType.FullScreen` Layer; dialog as a sibling. See `layouts/demo.modal.layer.tsx` |
| NPC dialogue box | layout example | `layouts/demo.dialogues.layer.tsx` — portrait (`cols={2}`) + text + actions, flipped / auto-advance / confirm / choice / narrator variants |

Hidden overlay parts (tooltip bubbles, closed menus, inactive tabs, off-screen slides) stay mounted under `display: 'none'` — same reason as hidden Layers (ReactEcs recycles torn-down entities into other layers).

## Component prop forwarding

Custom components render the SDK `UiEntity` and spread **`resolveKitEntityProps(…)`** onto it. The resolver turns kit shorthands into native props, scales numeric `uiText.fontSize`, and returns **only** keys `UiEntity` understands — so `...props` can never leak a shorthand onto the entity. Components must accept and forward native overrides so callers can escape-hatch anything the shorthand API does not cover:

- Type as `KitEntityProps` (or `Omit<SpinnerProps, …>` / similar) — not a hand-rolled subset
- Destructure `children` and your own props (`value`, `cols`, …), then `...props`
- Merge `uiTransform` / `uiText` as `defaults → …overrides` (overrides last)
- Merge `uiBackground` with **`mergeUiBackground(defaults, uiBackground)`** so nested `texture` / `avatarTexture` fields (`src`, `wrapMode`, `filterMode`) deep-merge instead of replacing the whole object
- The resolver does not return `children` or `key` — render `{children}` yourself and keep `key` as a JSX attribute
- Purely structural boxes with no caller props (spacers, cell shells) are a bare `<UiEntity uiTransform={…} />` — no resolver needed

```tsx
import ReactEcs, { UiEntity } from '@dcl/sdk/react-ecs'

import { mergeUiBackground, resolveKitEntityProps, type KitEntityProps } from '../base'

export type MyThingProps = Omit<KitEntityProps, 'uiText'> & { value?: string }

export function MyThing({ children, value, uiTransform, uiBackground, ...props }: MyThingProps) {
	return (
		<UiEntity
			{...resolveKitEntityProps({
				...props,
				uiTransform : { width: 'auto', ...uiTransform },
				uiBackground: mergeUiBackground({ color: theme.colors.body }, uiBackground),
				uiText      : { value: value ?? '', fontSize: theme.typography.size.default },
			})}
		>
			{children}
		</UiEntity>
	)
}
```

Do not build on `UiBox` (deprecated shim over the same resolver).

**Raw `UiEntity` under kit wrappers:** `Pulse` / `Bounce` / `Shake` / `FlashColor` / `Wiggle` / `Spinner` size a `UiEntity` child through its `uiTransform`, so it is safe as an animation child. It cannot take `cols` — inside a `cols` `Row`, wrap it in a `Column cols={…}`.

## Background

**Sibling chrome only.** `Background` paints fill/border behind content. It must **not** wrap Layer body content — nesting installs a new flex root (`alignItems` / `justifyContent` defaults) and zone safe-zone alignment no longer applies to those children. Reference: `demo.safeZone.factory.tsx` (empty bounds `Background` + content siblings).

```tsx
// GOOD
return [
	<Background
		key          = "chrome"
		backgroundColor        = {theme.colors.primary}
		borderRadius = {8}
		textureSrc   = "assets/images/panel.png"
	/>,
	<Column key="body" cols={12} spacing={8} padding={16}>
		{/* … */}
	</Column>,
]

// BAD — discards zone flex for nested children
<Background backgroundColor={theme.colors.primary}>
	<Column cols={12}>{/* … */}</Column>
</Background>
```

Defaults: fills parent via absolute insets, theme body fill, theme border width/radius, no padding.
Prefer `backgroundColor` over nesting `uiBackground.color`. Empty chrome normally needs no layout shorthands.

`textureSrc` stretches the image (`textureMode` defaults to `stretch`, `wrapMode` `clamp`). Repeating a tile is `textureMode: 'stretch'` plus UVs past 0–1 and `uiBackground.texture.wrapMode: 'repeat'` — `center` draws the image once. Nine-slice: `textureMode: 'nine-slices'` and `textureSlices` fractions (0–1) of the texture; those margins stay fixed and the center stretches.

### Auto-height layers (`height: 'auto'`)

Default `Background` is **absolutely positioned** (out of flex flow). That is correct for sibling chrome: the Zone sizes from in-flow content siblings, and absolute Background paints the resulting box.

```tsx
super({
	id         : 'panel',
	zone       : ZoneType.Default,
	uiTransform: {
		width : '42vw',
		height: 'auto',
	},
})

// in body():
return [
	<Background key="chrome" />,
	<Column key="body" cols={12} spacing={8} padding={16}>
		{/* … */}
	</Column>,
]
```

| Wrong | Right |
|---|---|
| Nest content in `<Background>` so the zone “has a panel” | Sibling `<Background />` + in-flow content |
| `height: 'auto'` with only absolute chrome (no in-flow children) | Add in-flow content siblings that contribute height |
| Inner `Column` with `height: '100%'` under auto Zone | Omit height (Column defaults to `'auto'`) |

`fitContent` is a rare escape for self-sized chrome chips — not the Layer panel pattern. Prefer `Label` (or a plain `UiEntity` + `Text`) for small labelled boxes. If the panel must stay inside a fixed viewport budget instead of growing, keep a definite Zone `height` and let children `flexShrink` — do not use `height: 'auto'`.

## Texture atlases & UV helpers

Bundled sheets live as `TextureAtlas` instances under `src/ui-component-kit/atlases/` (`atlasBtnIconsStyled`, `atlasCharsAlphaNumeric`, `atlasCharsSymbols`, `atlasSpritesProgressRadial`, …; `atlasIconsFontAwesome` is deprecated). Prefer those over hard-coded paths and repeated `xTotal` / `yTotal`. Font Awesome Free icons: `FontAwesome` + TTFs under `assets/fonts/`. game-icons.net icons: `GameIcon` + `assets/fonts/duck-game-icons.ttf` (maintainers rebuild with `npm run build-game-icons` — see `docs/game-icons.md`). Project sheets: start from `assets/images/ui-component-kit/src/duck-assets.af`, export to `assets/images/example-themes/<theme>/`, declare atlases in `src/exampleThemes/<theme>/`. Showcase icon atlas: `assets/images/example-themes/showcase/atlas-icons-showcase-4x4.png` from `duck-showcase-assets.af`. For bulk SVG icon packs → Affinity grid → named atlas, follow **Bulk icon atlas via Affinity** above.

`TextureAtlas` defaults `wrapMode` to `'clamp'` (avoids neighbour-cell bleed). Optional `filterMode` (`'point'` | `'bi-linear'` | `'tri-linear'`) applies to the whole sheet. Use `atlas.texture` (or `mergeUiBackground`) instead of `{ src: atlas.source }` alone. `Spinner` is an animation wrapper around a child `Icon` — there are no dedicated spinner presets / atlas.

**Always use** `TextureAtlas` or `getUVCell` / `getUVColumn` / `getUVRow`. Cell / column / row numbers are **1-based inclusive**; totals are counts.

```tsx
import { FontAwesome } from '../components'
import { atlasCharsAlphaNumeric } from '../../atlases'

<FontAwesome icon="star" />
atlasCharsAlphaNumeric.char('5')
atlasCharsAlphaNumeric.char('5', { insetX: 0.15 })
```

### Atlas glyph text (`IconNumber` / `IconSymbol` / `IconCharacter` / `IconString`) — deprecated

**Deprecated.** Prefer kit `Text` / `Label` with SDK `fontSrc` or `theme.typography.fontSrc` for custom typefaces. These atlas glyph components remain exported for existing UIs.

Image-based “font” rows from the bundled char atlases. Prefer the **narrowest** component that covers the charset — larger sheets cost more texture overhead:

| Component | Default atlas | Use when |
|---|---|---|
| `IconNumber` | `atlasCharsAlphaNumeric` digits + `atlasCharsSymbols` operators | Scores, timers, formulas |
| `IconSymbol` | `atlasCharsSymbols` | Punctuation / symbols only |
| `IconCharacter` | `atlasCharsAlphaNumeric` | Letters (`a–z` / `A–Z`) and digits from that sheet |
| `IconString` | Cascade: alphanumeric → symbols | Arbitrary mixed strings |

Shared behaviour: spaces → blank spacer; unsupported glyphs → solid `theme.colors.warning` box (obvious missing marker). Override sheets with `atlas` (single-sheet components) or `atlases={{ characters, symbols }}` on `IconString`. Tint with `iconColor`; rotate glyphs with `rotate` (degrees) — same as `Icon` / `SpriteIcon`.

```tsx
<IconNumber value={1250} height={32} iconColor={theme.colors.primary} />
<IconSymbol value="$%#" height={32} rotate={15} />
<IconCharacter value="HELLO" height={32} />
<IconString value="Score: 120/2=60!" height={32} />
```

`ProgressBarImage` can use full nine-slice textures (`textures.*`), an atlas UV fill (`atlas` + `uvCell`), or procedural colours per layer. Omit both `textures` and `atlas` for the built-in horizontal/vertical sets from `fillFrom` / `orientation`.

Low-level UV helpers stay in `utils/uvs.tsx` for one-off / non-atlas cases (same 1-based rules).

Full guides: root `README.md` → Custom textures / Buttons / Progress bars / Icons. When onboarding a user onto custom art, follow **Custom textures / atlases (agent checklist)**; for icon packs, also **Bulk icon atlas via Affinity**.

## Data / keys / style

- Live values on `this.props` (`PropsController`) — see `demo.progress.layer.tsx`
- Sibling `key`s unique among siblings; `ButtonImage` / `ButtonText` `id`s unique among concurrent buttons
- `console.error` over `throw`; tabs; MARK comments; relative imports inside `ui-component-kit/`

## More examples

See [examples.md](examples.md) and `src/exampleThemes/showcase/layers/`.
