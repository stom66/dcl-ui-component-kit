# Component reference

Import from `@stom66/dcl-ui-component-kit`. Each section starts with an **Options** table.

---

## Setup / core

### `SetupUiComponentKit`

Mounts theme + layers. Layers are grouped by resolved `inset` (Layer option, else Setup `screenInset`, kit default `'none'`) into at most three SDK UI renderers. Only `ZoneType.Default` gets a centering shell inside its renderer. Layers: [layers-and-zones.md](layers-and-zones.md).

| Option | Type | Description |
|---|---|---|
| `theme` | `ThemeCustomize` | Partial theme overrides (optional) |
| `layers` | `Layer[]` | Layer instances to mount |
| `screenInset` | `'none'` / `'device'` / `'interactable'` | Default inset for layers that omit `inset`. Kit default `'none'`. Do not also wrap `ScreenInsetArea` / `InteractableArea` in layer `body()`. |
| `debug.showDesktopSafeZones` | `boolean` | Overlay desktop safe zones |
| `debug.showMobileSafeZones` | `boolean` | Overlay mobile safe zones |

`getLeftZoneInset()` — left-rail clearance for left-edge zones. Call at layout/render time; do not cache at import.

### `PropsController`

Per-instance reactive props bag used by layers and some controls (button scale, timer values, toggles, …).

### `TextureAtlas`

| Option | Type | Description |
|---|---|---|
| `source` | `string` | Texture path under scene `assets/` |
| `columns` / `rows` | `number` | Grid counts |
| `named` | record | Named cells (1-based coords) |
| `layout` | string grids | For `char()` glyph maps |
| `wrapMode` / `filterMode` | texture opts | Defaults include `clamp` |

Methods: `.cell` / `.row` / `.column` / `.char` / `.texture` / `.uv`.

---

## Base

### Plain boxes — use the SDK `UiEntity`

The kit has no box primitive of its own. For a plain chip / cell / swatch / hit area, use `UiEntity` from `@dcl/sdk/react-ecs`. For a layout container, use `Column` / `Row`.

```tsx
import { UiEntity } from '@dcl/sdk/react-ecs'

<UiEntity
	uiTransform={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 4 }}
	uiBackground={{ color: theme.colors.primary }}
>
	<Icon src={…} uvs={…} />
</UiEntity>
```

Raw `UiEntity` takes **no kit shorthands** (`padding={8}` / `backgroundColor={…}` at the top level are wrong) and does not auto-scale `uiText.fontSize` — wrap with `scaleThemeFontSize`, or use `Text` / `Label`.

### Shared kit shorthands (`KitEntityProps` / `resolveKitEntityProps`)

Every kit component (`Row`, `Column`, `Text`, `Label`, `Background`, buttons, icons, …) accepts these on top of the native `UiEntity` props:

| Option | Type | Description |
|---|---|---|
| `backgroundColor` | `Color4` | Fill shorthand → `uiBackground.color`  |
| `borderColor` / `borderWidth` / `borderRadius` | — | Border shorthands (`borderColor` defaults to a darkened fill when a width is set) |
| `aspectRatio` | `number` | Derive missing axis |
| `width` / `height` | `PositionUnit` | Size |
| `tooltip` | `{ id, content, delay? }` | Show a tooltip after a hover delay (default 500 ms) on kit components that use `KitEntityProps` |
| `flexWrap` / `alignItems` / `justifyContent` / `padding` / `margin` / … | — | Layout shorthands (lifted from `uiTransform`; shorthands win) |
| `tooltip` | `string` | Id of a `<Tooltip>` inside this element — adds the hover handlers ([Tooltips](#tooltips)) |
| `uiTransform` / `uiBackground` / `uiText` | native | Escape hatches |
| `children` | JSX | Content |

Prefer shorthands over nesting when a single field is enough.

Tooltips on kit controls can be set directly with `tooltip={{ id, content, delay? }}`. For a raw SDK `UiEntity`, spread `getTooltipHandlers({ id, content, delay? })` onto it. `SetupUiComponentKit` mounts the shared tooltip overlay automatically. The SDK exposes hover enter/leave callbacks but no cursor coordinates, so the overlay is centered on screen; `delay` is how long the pointer must remain over the trigger.

For your own components, type props as `KitEntityProps` and spread `resolveKitEntityProps(props)` onto a `UiEntity` — it turns the shorthands into native props, scales numeric `uiText.fontSize`, and drops anything `UiEntity` does not understand. `UiComponentKitProps` is the shorthand-only subset.

```tsx
export function MyChip({ children, uiTransform, ...props }: KitEntityProps) {
	return (
		<UiEntity {...resolveKitEntityProps({ ...props, uiTransform: { height: 'auto', ...uiTransform } })}>
			{children}
		</UiEntity>
	)
}
```

### `UiBox` (deprecated)

Old themed `UiEntity` wrapper. Still exported so existing scenes keep working; do not use it in new code. Migration table: [upgrade-caveats.md](upgrade-caveats.md) → 0.4.0.

---

## Layout & chrome

Widths: prefer **`cols`** on `Column` / `Label` / `ButtonText` **inside panels/grids** (`cols={12}` = full). **`Row` is always full parent width** (no `cols`). A parent that hosts nested `cols` children needs a definite width (usually `cols={12}`). For edge / corner HUD controls that should follow zone alignment, **omit `cols`** (shrink-to-content / theme aspect) — see [layers-and-zones.md](layers-and-zones.md) → Zone alignment.

### `Row` / `RowReverse` / `Column` / `ColumnReverse`

| Option | Type | Description |
|---|---|---|
| `cols` | `number \| 'auto'` | 12-column span (`Column` only; omit = no grid sizing) |
| `colsDesktop` / `colsMobile` | same | Responsive spans (resolved at render via `isDesktop()` / `isMobile()`, not at import) |
| `spacing` | `number` | Gap between children (default `theme.spacing`) |
| `flexWrap` / `alignItems` / `justifyContent` / `padding` / `margin` / … | — | Layout shorthands (prefer over `uiTransform`) |
| `backgroundColor` | `Color4` | Fill shorthand |
| `uiTransform` / `uiBackground` | native | Escape hatches |
| `children` | JSX | Content |

`Row` defaults to `flexWrap: nowrap` — children stay on one line and overflow. For **equal-cell** inventories prefer `Grid` (below). `flexWrap="wrap"` + sticky `cols` is for mixed 12-col spans only.

### `Grid`

Equal-cell grid (inventories / icon boards). Chunks children into tracks of `limit`; cells share size via `flexGrow` and use spacer gutters (no padded `cols` wrappers).

| Option | Type | Description |
|---|---|---|
| `limit` | `number` | Items per row (`horizontal`) or per column (`vertical`) — required |
| `direction` | `'horizontal' \| 'vertical'` | Flow axis (default `horizontal`) |
| `padIncomplete` | `boolean` | Pad short final tracks so cell size matches a full track (default `true`) |
| `spacing` | `number` | Gap between cells / tracks (default `theme.spacing`) |
| `cols` / `colsDesktop` / `colsMobile` | `number \| 'auto'` | Size the whole grid in a parent `Row` (same as `Column`; platform overrides are live at render) |
| `backgroundColor` | `Color4` | Fill shorthand |
| `uiTransform` / `uiBackground` | native | Escape hatches |
| `children` | JSX | Cell content — do **not** set `cols` on cells |

### `Background`

Full-size panel chrome (theme body fill + border by default).

**Sibling chrome only** — render `<Background />` as a peer of content under the Zone / parent. Do **not** nest body content inside it; nesting creates a new flex root and discards zone `alignItems` / `justifyContent`. See safe-zone demos (`demo.safeZone.factory.tsx`).

Default layout is absolute fill (out of flex flow). For Layer `height: 'auto'`, keep absolute chrome and let in-flow content siblings size the Zone. For small self-sized chips use a plain `UiEntity` (or `Label`); `fitContent` is a rare escape hatch.

| Option | Type | Description |
|---|---|---|
| `backgroundColor` | `Color4` | Fill shorthand → `uiBackground.color` |
| `borderColor` / `borderWidth` / `borderRadius` | — | Border |
| `textureSrc` | `string` | Optional texture |
| `fitContent` | `boolean` | Rare self-sized chrome (not Layer panel chrome) |
| `padding` / `alignItems` / … | — | Layout shorthands (usually unused for empty chrome) |

### `BackgroundGradient`

Same sibling-chrome rule as `Background` — empty peer for fill, not a content wrapper.

| Option | Type | Description |
|---|---|---|
| `direction` | `'top' \| 'bottom' \| 'left' \| 'right'` | Gradient direction |
| `gradientStart` / `gradientEnd` | `number` | UV ratios 0–1 |
| `backgroundColor` | `Color4` | Tint |
| `textureSrc` | `string` | Optional override texture |
| `fitContent` | `boolean` | Forwarded to `Background` (rare; see `Background`) |

### `Divider`

Thin horizontal rule. Prefer `backgroundColor` for the line fill (plus `margin` / `thickness` / `width`).

### `Label`

Short labelled chip / callout. Supports `cols`. Chip fill via `backgroundColor`; font tint via `fontColor`.

---

## Buttons

**Variants:** procedural (`ButtonText`, `ButtonHold`) · image-based (`ButtonImage` / `ButtonImageClose`)

### `ButtonText`

| Option | Type | Description |
|---|---|---|
| `id` | `string` | Unique id (required) |
| `textLabel` | `string` | Button label |
| `callback` | `() => void` | Click handler |
| `cols` / `colsDesktop` / `colsMobile` | `number` | Grid width inside a panel `Row`. **Omit** for content-sized HUD / zone siblings (theme aspect). Platform overrides are live at render. |
| `width` / `height` | `PositionUnit` | Size (prefer `cols` when spanning a grid) |
| `aspectRatio` | `number` | Defaults to theme button ratio |
| `backgroundColor` | `Color4` | Base fill (theme primary if omitted) |
| `textureSrc` | `string` | Optional texture |
| `uiTransform` | native | Extra layout |
| `children` | JSX | Optional nested content |

```tsx
<ButtonText id="btn_open" textLabel="Open" callback={() => myLayer.show()} />
```

On **mobile**, `callback` runs on `mouseDown` (touch). On **desktop**, it runs on `mouseUp` after hover. The kit uses `isMobile()` for that split — not `!isDesktop()`.

### `ButtonImage`

Atlas layout: **columns = variants**, **rows = states** (UV bottom→top).

| Option | Type | Description |
|---|---|---|
| `id` | `string` | Unique id (required) |
| `callback` | `() => void` | Click handler |
| `atlas` | `TextureAtlas` | Preferred sheet — applies `.cell()` insets + `.texture` wrap/filter |
| `textureSrc` | `string` | Atlas / texture source (defaults from `atlas` when set) |
| `uvColumn` | `number` | **1-based** variant column |
| `uvColumnCount` / `uvRowCount` | `number` | Grid totals (defaults from `atlas` when set) |
| `width` / `height` | — | Size |
| `uiTransform` | native | Extra layout |

```tsx
import { atlasBtn3x1, atlasBtnIconsStyled, ButtonImage, FontAwesome, Row, Text } from '@stom66/dcl-ui-component-kit'

// Icon-column atlas (default sheet when atlas / textureSrc omitted)
<ButtonImage
	id       = "btn_help"
	atlas    = {atlasBtnIconsStyled}
	uvColumn = {1}
	callback = {() => helpLayer.toggle()}
/>

// Wide blank atlas + nested icon / text (no border — ButtonImage already uses borderWidth 0)
<ButtonImage
	id          = "btn_click_me"
	atlas       = {atlasBtn3x1}
	uvColumn    = {1}
	width       = {192}
	height      = {64}
	callback    = {() => { /* … */ }}
	uiTransform = {{ positionType: 'relative', position: { top: 0, left: 0 } }}
>
	<Row height="100%" alignItems="center" justifyContent="center" spacing={8}>
		<FontAwesome icon="hand-pointer" fontSize={28} />
		<Text value="Click me" width="auto" textWrap="nowrap" />
	</Row>
</ButtonImage>
```

### `ButtonImageClose`

Same image API as `ButtonImage`; default atlas column `1`. Usually injected via `showCloseButton` on a layer.

### `ButtonHold`

Press-and-hold button. While held, a bar fills the button left to right over `fillTime`; released early, it drains over `drainTime`. Rates are linear: with `fillTime` 3 and `drainTime` 1, holding 2 s fills 2/3, and half a second after release 1/6 is left. When the bar fills, the button pulses once and `onComplete` fires; holding on does nothing more until release. The button's own fill never changes. Press starts on `mouseDown` on every platform; releasing anywhere, or leaving the button, drains it.

| Option | Type | Description |
|---|---|---|
| `id` | `string` | Unique id (required) |
| `textLabel` | `string` | Label |
| `width` / `height` | `PositionUnit` / `number` | Defaults to theme button size |
| `fillTime` | `number` | Seconds to fill from empty (default `1.5`) |
| `drainTime` | `number` | Seconds to drain from full (default `fillTime / 2`) |
| `backgroundColor` | `Color4` | Button fill (theme secondary) |
| `fillColor` | `Color4` | Progress fill (theme primary) |
| `borderColor` / `borderWidth` / `borderRadius` | | Chrome |
| `fontColor` / `fontSize` | | Label |
| `pulse` | `boolean` | Pulse once on completion (`true`) |
| `disabled` | `boolean` | Ignore input |
| `onComplete` | `() => void` | Once per hold, when the bar fills |
| `onProgress` | `(progress) => void` | Every frame the fill changes, `0`–`1` |
| `children` | JSX | Extra content drawn over the fill |

Read the fill anywhere with `getButtonHoldProgress(id)`.

```tsx
<ButtonHold id="leave_match" textLabel="Hold to leave" fillTime={3} drainTime={1} onComplete={() => leaveMatch()} />
```

---

## Progress bars

**Variants:** procedural (`ProgressBar`) · image / hybrid (`ProgressBarImage`) · sprite radial (`ProgressBarRadial`)

Shared value API (`ProgressBar` / `ProgressBarImage`):

| Option | Type | Description |
|---|---|---|
| `id` | `string` | Unique id (required) |
| `value` | `number` | Current value |
| `minValue` / `maxValue` | `number` | Range |
| `fillFrom` | `'left' \| 'right' \| 'top' \| 'bottom'` | Fill origin |
| `height` / `width` | — | Size |
| `fillColor` / `backgroundColor` / `borderColor` | `Color4` | Procedural colours |
| `borderRadius` | `number` | Defaults to pill (half shortest axis) |
| `children` | JSX | Centred overlay (e.g. `%` label) |

### `ProgressBar` (procedural)

Colour layers: background → fill → border. Defaults: fill `primary`, background `dark`, border `secondary`.

```tsx
<ProgressBar id="hp" value={72} fillColor={getTheme().colors.danger} height={24} />
```

### `ProgressBarImage` (image / hybrid)

| Option | Type | Description |
|---|---|---|
| *(shared)* | — | Same value / colour API as `ProgressBar` |
| `textures` | `{ background?, fill?, border? }` | Optional per-layer image paths |
| `atlas` | `TextureAtlas` | Atlas fill source |
| `uvCell` | cell opts / named | Atlas sample region (`atlas.named.*`) |
| `uvCropWithFill` | `boolean` | **Reveal mode:** crop UVs to fill % so art peels open instead of stretching |
| `uvRotate` | `number` (steps) | UV corner rotation (`1` = 90°). Default `0` (as-authored). Use `1` only for horizontal strip atlases on vertical bars |
| `uvMirror` / `uvFlip` | `boolean` | Flip UV orientation; use with `uvCropWithFill` when `fillFrom` is `"right"` / vertical |
| `orientation` | `'horizontal' \| 'vertical'` | Built-in texture set |
| `textureSlices` | `{ top, right, bottom, left }` fractions | UV nine-slice margins (0–1) — **not** layout inset |
| `contentInset` | `number` \| `{ top?, right?, bottom?, left? }` | Pixel inset for **fill + image track** inside the border. A number is uniform (always supported). TRBL edges are per-side. Does **not** pad nested children — use child `margin` / `padding` for icons/labels |

Omit `textures` and `atlas` → built-in nine-slice set. Partial `textures` → missing layers fall back to procedural colours.

```tsx
import { ProgressBarImage, atlasGradientColors } from '@stom66/dcl-ui-component-kit'

<ProgressBarImage id="xp" value={55} height={64} />

{/* Reveal a gradient strip as the bar fills (do not stretch the UV) */}
<ProgressBarImage
	id             = "xp_grad"
	value          = {65}
	height         = {24}
	atlas          = {atlasGradientColors}
	uvCell         = {atlasGradientColors.named.yellowOrange}
	uvCropWithFill = {true}
/>

{/* Vertical + horizontal stock gradient: opt in to 90° — custom vertical art omits uvRotate */}
<ProgressBarImage
	id             = "xp_vert_grad"
	value          = {65}
	fillFrom       = "top"
	width          = {32}
	height         = {200}
	atlas          = {atlasGradientColors}
	uvCell         = {atlasGradientColors.named.green}
	uvCropWithFill = {true}
	uvRotate       = {1}
/>

{/* Uniform inset (number) or per-edge TRBL — fill/track only */}
<ProgressBarImage id="xp_inset" value={55} height={64} contentInset={16} />
<ProgressBarImage
	id           = "xp_inset_trbl"
	value        = {55}
	height       = {64}
	contentInset = {{ top: 8, right: 16, bottom: 8, left: 16 }}
/>
```

Nine-slice note: corners keep absolute size from `texture size × slice fraction`. Design textures for the **smallest** display size you need, or keep bars at least `2 × corner size` on the constrained axis.

### `ProgressBarRadial` (sprite sheet)

Ring sampled from a grid of frames (default `atlasSpritesProgressRadial`: `sprites-progress-radial.png`, **16×16 / 256 frames**). `progress` is **`0…1`** (`0` = first cell, `1` = last). `height` defaults to `width`. The outer chip is circular (`borderRadius` = half the shortest axis). The sprite paints **above** the border; use `inset` to sit inside the stroke or overlap it.

| Option | Type | Description |
|---|---|---|
| `progress` | `number` | Fill amount in `[0, 1]` |
| `width` / `height` | — | Size of the chip / border; `height` defaults to `width` |
| `fillColor` | `Color4` | Tint on the sprite (theme primary) |
| `backgroundColor` | `Color4` | Circular chip fill (theme dark) |
| `borderColor` / `borderWidth` | — | Optional stroke on the chip |
| `inset` | `number` | Uniform px inset of the sprite vs the chip. **Negative** grows over the border (track). Default `0` |
| `mirror` | `boolean` | Horizontal UV mirror — fill anti-clockwise (default `false` / clockwise) |
| `atlas` | `TextureAtlas` | Override sheet (any `columns` × `rows` grid) |

```tsx
import { ProgressBarRadial, getTheme } from '@stom66/dcl-ui-component-kit'

<ProgressBarRadial progress={0.4} width={72} />
<ProgressBarRadial
	progress        = {0.75}
	width           = {64}
	fillColor       = {getTheme().colors.success}
	backgroundColor = {getTheme().colors.dark}
/>
<ProgressBarRadial progress={0.4} width={72} mirror={true} />
<ProgressBarRadial progress={0.4} width={72} borderColor={getTheme().colors.secondary} borderWidth={2} inset={-4} />
```

---

## Text

Prefer top-level shorthands over nesting `uiText`. `fontSize` takes a **theme-base px** number — prefer **`theme.typography.size.*`** (`small`, `default`, `code`, `h1`–`h6`). Kit components auto-scale (`scaleThemeFontSize`). Do not pre-scale. Ad-hoc numbers use the same theme-base units. Raw `UiEntity` only: wrap with `scaleThemeFontSize`. Use **`fontColor`** for font tint (not fill).

| Component | Shorthands | Role |
|---|---|---|
| `Text` | `value`, `fontColor`, `fontSize`, `font`, `fontSrc`, `textAlign`, `textWrap` | Body text |
| `Code` | same | Monospace |
| `Header` | same | Panel title (h2-sized helper; `H1`–`H6` stay the levelled headings) |
| `H1` … `H6` | same | Heading levels from theme |
| `Label` / `ButtonText` | same text shorthands (`ButtonText` uses `textLabel` for copy) | Chips / buttons |

```tsx
<H2 value="Settings" />
<Text value="Choose a difficulty." fontSize={theme.typography.size.small} />
<Code value="score = 42" />
<Text
	value   = "Branded title"
	font    = "serif"
	fontSrc = "assets/fonts/Display.ttf"
/>
```

### Custom fonts (`fontSrc`)

Requires `@dcl/sdk` ≥ 7.31. Scene-relative `.ttf` paths only (OTF / WOFF rejected). Always set built-in `font` beside `fontSrc` (fallback when the file is missing, on mobile, or before Unity has optimized assets).

**Unity Desktop:** custom fonts only appear after the scene’s assets are optimized (Creator Hub **Compress Assets**, or `npm run start -- --asset-bundles` / kit `npm run start:bundles`). Plain `npm start` serves the raw `.ttf` but Unity ignores it until then — icon fonts show as empty squares (tofu). Bevy / web loads the `.ttf` immediately.

Theme slice `typography.fontSrc`:

| Key | Meaning |
|---|---|
| `sansSerif` / `serif` / `monospace` | TTF for that built-in face |
| `default` | Catch-all when the face key is unset (one font for the whole project) |

```tsx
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
```

Always pair `fontSrc` with a built-in `font` fallback (missing file / clients that ignore `fontSrc`, e.g. mobile).

---

## Icons

**Variants:** `FontAwesome` · `GameIcon` · `Icon` · `AvatarIcon` · `SpriteIcon`

### `FontAwesome`

Font Awesome Free glyph via kit TTFs (`fontSrc`). Bare `UiEntity` — only the props below.

| Option | Type | Description |
|---|---|---|
| `icon` | `string` | Icon name (`star`, `dice-d20`, `diceD20`, …) |
| `fontSize` | `number` | Pixel size (defaults to `theme.icons.defaultSize`) |
| `fontColor` | `Color4` | Glyph tint (defaults to theme light) |

```tsx
import { FontAwesome, getTheme } from '@stom66/dcl-ui-component-kit'

<FontAwesome icon="cat" fontSize={64} />
<FontAwesome icon="star" fontColor={getTheme().colors.primary} />
<FontAwesome icon="github" />
```

Requires stock fonts from `copy-assets` (`assets/fonts/duck-font-awesome-*.ttf`). Rebuild with `npm run convert-fa-fonts` from desktop sources in `scripts/fa-desktop-sources/` (gitignored). Unity Desktop preview needs asset bundles (`npm run start:bundles`) or PUA glyphs show as tofu even within budget.

### `GameIcon`

Any of the ~4,000 [game-icons.net](https://game-icons.net) icons by name, as a TTF glyph. Same props and behaviour as `FontAwesome`.

| Option | Type | Description |
|---|---|---|
| `icon` | `GameIconId \| string` | Icon name (`crossed-swords`, `crossedSwords`, or `author/name` such as `skoll/bat`) — search `fonts/gameIcons.icons.ts` or game-icons.net |
| `fontSize` | `number` | Pixel size (defaults to `theme.icons.defaultSize`) |
| `fontColor` | `Color4` | Glyph tint (defaults to theme light) |

```tsx
import { GameIcon, getTheme } from '@stom66/dcl-ui-component-kit'

<GameIcon icon="crossed-swords" />
<GameIcon icon="health-potion" fontSize={64} fontColor={getTheme().colors.danger} />
```

All icons are in one font, `assets/fonts/duck-game-icons.ttf` (~1.7 MB), copied into the scene by `copy-assets` alongside the Font Awesome TTFs. **CC BY 3.0: credit the authors in your scene.** Full guide: [game-icons.md](./game-icons.md).

### `Icon`

Texture icon for **custom / project atlases** (not Font Awesome by name).

| Option | Type | Description |
|---|---|---|
| `src` | `string` | Texture path / `TextureAtlas.source` (**required**) |
| `uvs` | UV quad | Atlas cell (`atlas.uv.name`) |
| `iconColor` | `Color4` | Tint multiply (texture × color; not `backgroundColor`) |
| `width` / `height` | number | Size (theme default if omitted) |

```tsx
import { Icon, getTheme } from '@stom66/dcl-ui-component-kit'
import { exampleIconsAtlas } from './atlases'

<Icon src={exampleIconsAtlas.source} uvs={exampleIconsAtlas.uv.catButt} width={64} height={64} />
<Icon src={exampleIconsAtlas.source} uvs={exampleIconsAtlas.uv.pigeonCowboy} iconColor={getTheme().colors.primary} width={64} height={64} />
```

### `AvatarIcon`

| Option | Type | Description |
|---|---|---|
| `userId` | `string` | Player id (lowercased); omit → `DEFAULT_AVATAR_USER_ID` |
| `width` / `height` | number | Size |

### `SpriteIcon`

Animated sprite-sheet icon. Plays cells left → right, top → bottom at `fps`.

| Option | Type | Description |
|---|---|---|
| `id` | `string` | Unique playback key (required) |
| `atlas` | `TextureAtlas` | Supplies `src` / `columns` / `rows` when omitted |
| `src` | `string` | Sheet path (required without `atlas`) |
| `columns` / `rows` | `number` | Grid size (required without `atlas`) |
| `fps` | `number` | Frames per second (default `columns * rows`) |
| `offset` | `number` | 0-based frames to skip from the start of the sheet |
| `limit` | `number` | How many cells to play after `offset` |
| `pingPong` | `boolean` | Reverse at the end of the window instead of wrapping |
| `loopInterval` | `number` | Seconds to rest between loops (holds last frame; default `0`) |
| `playing` / `looping` | `boolean` | Playback controls — `looping={false}` = one-shot |

**Stock effect sheets:** `spriteSheets.<name>` gives `{ label, atlas, frames, loop, fps, category }` for each animated sheet shipped with the kit, shared with UI particles. Explosions: `explosion`, `explosionAerial`, `explosionGround`, `impact`. Bursts: `splat`, `energyBurst`. Dust: `dustBurst`, `dustPuff`, `dustShockwaveSide`, `dustShockwaveTop`, `stompRing`, `stompSide`. Looping debris: `debrisBlock`, `debrisSlab`, `debrisWedge`, `debrisBeam`. Looping flutter: `feathers`. Each also has an `atlasSprites*` export. Play one with `atlas={s.atlas} fps={s.fps} limit={s.frames}`. Source artboards: `assets/images/ui-component-kit/src/duck-particles.af`.

Trigger externally with `setPlaying(id, true|false)` or `playOnce(id)` (e.g. on hover). Keep `playing={false}` stable on the element so helpers are not overwritten each frame.

```tsx
import { playOnce, setPlaying, SpriteIcon } from '@stom66/dcl-ui-component-kit'

<SpriteIcon
	id           = "spin-full"
	atlas        = {exampleSpriteSheetAtlas}
	fps          = {12}
	loopInterval = {0.5}
	width        = {64}
	height       = {64}
/>

<SpriteIcon
	id           = "spin-hover"
	atlas        = {exampleSpriteSheetAtlas}
	playing      = {false}
	onMouseEnter = {() => setPlaying('spin-hover', true)}
	onMouseLeave = {() => setPlaying('spin-hover', false)}
	width        = {64}
	height       = {64}
/>

<SpriteIcon
	id           = "spin-once"
	atlas        = {exampleSpriteSheetAtlas}
	playing      = {false}
	looping      = {false}
	onMouseEnter = {() => playOnce('spin-once')}
	width        = {64}
	height       = {64}
/>
```

---

## Inputs

Toggle, Checkbox, NumberInput, SegmentedControl and RangeSlider live in `components/inputs/`. Clicks follow the button rule: **mobile** on `mouseDown`, **desktop** on `mouseUp` (`isMobile()`, not `!isDesktop()`). Each keeps per-`id` state, and each can be controlled (`value`) or uncontrolled (`defaultValue`).

### `Toggle`

| Option | Type | Description |
|---|---|---|
| `id` | `string` | Unique id (required) |
| `value` | `boolean` | Controlled value |
| `defaultValue` | `boolean` | Uncontrolled initial (`false`) |
| `backgroundColor` | `Color4` | Track fill (theme dark) |
| `toggleColor` | `Color4` | Thumb fill (theme light) |
| `height` | `number` | Track height; width = `height × 2` (default `32`) |
| `lerpDuration` | `number` | Slide / colour lerp seconds (default `0.2`) |
| `onChange` | `(value: boolean) => void` | After click |
| `uiTransform` | native | Extra layout |
| `children` | JSX | Optional |

```tsx
<Toggle id="music" defaultValue={true} onChange={(on) => { /* … */ }} />
```

### `SegmentedControl` / `SegmentedControlOption`

Single-choice segmented control: options sit side by side and a selector box slides over the chosen one. In `direct` mode (default) each option is its own hit area. In `cycle` mode any click moves to the next option and wraps back to the first. Option labels lerp from `inactiveColor` to `activeColor` as the selector passes over them.

Declare options as `<SegmentedControlOption>` children (also `SegmentedControl.Option`), or pass `options={[…]}`.

| Option | Type | Description |
|---|---|---|
| `id` | `string` | Unique id (required) |
| `value` | `string \| number` | Controlled selected value |
| `defaultValue` | `string \| number` | Uncontrolled initial (first option) |
| `variant` | `'filled' \| 'outline'` | `filled`: secondary track, primary border, solid primary selector. `outline`: transparent, borders only (default `filled`) |
| `clickMode` | `'direct' \| 'cycle'` | Click picks / click advances (default `direct`) |
| `readOnly` | `boolean` | Ignore clicks; drive it with `setSegmentedControlIndex` |
| `width` / `height` | `PositionUnit` | Any unit, `%` included — the selector is placed in % (default `360` × `48`) |
| `inset` | `number` | Gap between outer border and selector (default `3`) |
| `backgroundColor` / `borderColor` / `borderWidth` / `borderRadius` | | Outer box |
| `selectorColor` / `selectorBorderColor` / `selectorBorderWidth` / `selectorRadius` | | Selector box (radius defaults to `borderRadius − inset`) |
| `activeColor` / `inactiveColor` | `Color4` | Label colours (theme light / tertiary) |
| `fontSize` | `number` | Label size |
| `duration` / `easing` | `number` / `EasingFn` | Slide timing (default `0.3`, `easeOutQuart`) |
| `onSelect` | `(value, index) => void` | After a click, with the new option |
| `onDeselect` | `(value, index) => void` | After a click, with the previous option |

`SegmentedControlOption` props: `value` (required), `label` (defaults to `String(value)`), `render(state)` for custom content (`state.color` / `state.weight` / `state.active` — use `state.color` to tint icons), and per-option `onSelect` / `onDeselect`.

Game code: `setSegmentedControlIndex(id, index, animate?)`, `setSegmentedControlValue(id, value, animate?)`, `getSegmentedControlIndex(id)`, `getSegmentedControlValue(id)`. These do not fire the click events.

```tsx
<SegmentedControl id="aim_step" onSelect={(value) => setAimStep(value)}>
	<SegmentedControlOption value="position"  label="Position"  />
	<SegmentedControlOption value="direction" label="Direction" />
	<SegmentedControlOption value="strength"  label="Strength"  />
</SegmentedControl>

<SegmentedControl
	id        = "difficulty"
	variant   = "outline"
	clickMode = "cycle"
	options   = {[{ value: 'easy' }, { value: 'normal' }, { value: 'hard' }]}
/>
```

### `Checkbox`

Square on/off box: a solid check when on, a faint cross when off. Icons are Font Awesome names by default; pass any element for custom content, or `null` for an empty box.

| Option | Type | Description |
|---|---|---|
| `id` | `string` | Unique id (required) |
| `value` / `defaultValue` | `boolean` | Controlled / uncontrolled initial (`false`) |
| `size` | `number` | Box size (default `32`) |
| `label` | `string` | Text to the right; clicking it toggles too |
| `checkedIcon` / `uncheckedIcon` | `string \| JSX \| null` | Defaults `'check'` / `'xmark'` |
| `iconSize` | `number` | Default 60% of `size` |
| `checkedIconColor` / `uncheckedIconColor` | `Color4` | Theme light / light at 25% alpha |
| `checkedBackgroundColor` / `backgroundColor` | `Color4` | Box fill on / off (theme success / dark) |
| `checkedBorderColor` / `borderColor` | `Color4` | Box border on / off |
| `borderWidth` / `borderRadius` | `number` | |
| `fontSize` | `number` | Label size |
| `readOnly` | `boolean` | Ignore clicks |
| `onChange` | `(value: boolean) => void` | After a click |

Game code: `getCheckboxValue(id)`, `setCheckboxValue(id, value)`.

```tsx
<Checkbox id="show_hints" label="Show hints" defaultValue={true} onChange={(on) => setHints(on)} />
<Checkbox id="favourite" checkedIcon="star" uncheckedIcon={null} checkedBackgroundColor={theme.colors.info} />
```

### `NumberInput`

Numeric field wrapped by − / + buttons, joined edge to edge into one bar with only the outermost corners rounded. Several button pairs are allowed (`steps={[1, 10]}` gives −10 −1 [field] +1 +10). The player can also type a value and press **Enter**. Typed and stepped values are clamped to `min` / `max` and snapped to `step`; a typed value that isn't a number is discarded.

| Option | Type | Description |
|---|---|---|
| `id` | `string` | Unique id (required) |
| `value` / `defaultValue` | `number` | Controlled / uncontrolled initial (`min`, or `0`) |
| `min` / `max` | `number` | Bounds; omit for none |
| `step` | `number` | Snap increment and default button step (`1`; `0` = no snapping) |
| `steps` | `number[]` | Button increments, smallest nearest the field (default `[step]`, labelled − / +) |
| `decimals` | `number` | Decimal places shown (default: those in `step`) |
| `editable` | `boolean` | Let the player type (`true`) |
| `width` / `height` | `PositionUnit` / `number` | Default `220` × `40` |
| `backgroundColor` | `Color4` | Field fill (theme dark) |
| `borderRadius` | `number` | Radius of the outermost corners (`theme.border.radiusSmall`) |
| `buttonColor` | `Color4` | Button fill (theme secondary) |
| `fontColor` / `fontSize` | | Field and button text |
| `onChange` | `(value: number) => void` | On a button press, or a typed value submitted with Enter |

Game code: `getNumberInputValue(id)`, `setNumberInputValue(id, value)`.

```tsx
<NumberInput id="rounds" min={1} max={10} defaultValue={3} onChange={setRounds} />
<NumberInput id="bet" min={0} max={9999} step={10} steps={[10, 100]} value={bet} onChange={setBet} />
```

### `RangeSlider`

Horizontal value slider: groove, fill and a thumb, in three shapes:

- `round` (default): thin groove, round thumb taller than the groove.
- `inset`: thick groove with the round thumb sitting inside it; the fill wraps the thumb.
- `capsule`: thin groove, tall pill-shaped thumb (rounded top and bottom).

UI pointer events carry no position, so the slider is covered by `tapCells` invisible hit cells. A tap jumps to the nearest cell — this is the full interface on mobile. On desktop, holding after the press drags the value (cursor offset from the press via `PrimaryPointerInfo.screenCoordinates`, same as `ColorPicker`), and a full-screen catcher exists only while dragging so a release anywhere ends it. On mobile, sliding a held finger across cells also updates the value if the client sends enter events during a touch.

| Option | Type | Description |
|---|---|---|
| `id` | `string` | Unique id (required) |
| `value` / `defaultValue` | `number` | Controlled / uncontrolled initial (`min`) |
| `min` / `max` | `number` | Range (default `0` – `100`) |
| `step` | `number` | Snap increment; `0` = continuous |
| `width` | `PositionUnit` | px / vw / vh — `%` unsupported (drag math needs pixels). Default `300` |
| `shape` | `'round' \| 'inset' \| 'capsule'` | See above (default `round`) |
| `height` | `number` | Overall height (default `32`): thumb diameter for `round`, groove height for `inset`, thumb height for `capsule` |
| `trackHeight` | `number` | Groove thickness for `round` / `capsule` (default 35% / 25% of `height`) |
| `thumbInset` | `number` | `inset`: gap between groove edge and thumb (default `4`) |
| `thumbWidth` | `number` | `capsule`: thumb width (default 40% of `height`) |
| `variant` | `'filled' \| 'outline'` | `outline`: bordered transparent groove, dark thumb |
| `trackColor` / `fillColor` / `thumbColor` / `thumbBorderColor` / `borderColor` | `Color4` | Overrides |
| `tapCells` | `number` | Hit cells (default one per step up to 41, else `21`) |
| `readOnly` | `boolean` | Display only |
| `onChange` | `(value) => void` | Every change (taps, each drag frame) |
| `onChangeEnd` | `(value) => void` | Once on release |

Game code: `getRangeSliderValue(id)`, `setRangeSliderValue(id, value)`.

```tsx
<RangeSlider id="volume" width="20vw" defaultValue={70} onChange={(v) => setVolume(v / 100)} />
<RangeSlider id="fov" variant="outline" min={40} max={120} step={10} value={fov} onChange={setFov} />
<RangeSlider id="music" shape="inset" defaultValue={50} />
<RangeSlider id="zoom" shape="capsule" height={36} defaultValue={50} />
```

---

## Color picker

HSV colour wheel: hue around the circle (red at the top), saturation outward from the centre, plus an optional brightness slider and preset swatches.

React-ECS pointer events carry no position, so the wheel is tiled with an N×N grid of invisible hit cells (only cells touching the circle are created). A click picks that cell's centre; on desktop, holding and dragging refines the pick continuously (cursor offset from the drag start via `PrimaryPointerInfo.screenCoordinates` — not summed `screenDelta`, which drops movement between scene ticks and lags). Mobile has no free cursor, so taps snap to the nearest cell — raise `gridResolution` for finer taps.

The wheel texture is generated from the same function the component uses to turn a hit back into a colour (`colorPicker.math.ts` → `sampleWheel`), so the picture and the picked colour always line up. Regenerate with `npm run generate-color-picker-textures` after changing the math.

### `ColorPicker`

| Option | Type | Description |
|---|---|---|
| `id` | `string` | Unique id (required) — keys the state controller |
| `defaultColor` | `Color4 \| string` | Starting colour, used once when the controller is created (`#FFFFFF`) |
| `size` | `PositionUnit` | Wheel diameter, px / vw / vh (default `220`) |
| `showValueSlider` | `boolean` | Brightness slider under the wheel (`true`) |
| `sliderHeight` | `number` | Slider height, pill-shaped (default `28`) |
| `gridResolution` | `number` | Hit cells per side (default `16`, ≈ 0.8 × N² entities) |
| `presets` | `string[]` | Optional hex swatches |
| `presetSize` | `number` | Swatch size (default `28`) |
| `spacing` | `number` | Gap between wheel / slider / presets (default `12`) |
| `onChange` | `(color: Color4, hex: string) => void` | Every change — click, each drag frame, preset |
| `uiTransform` | native | Extra layout for the root column |

### Reading the value elsewhere

| Function | Description |
|---|---|
| `getColorPickerColor(id)` | Current `Color4` (copy), or `null` before first render |
| `getColorPickerHex(id)` | Current `#RRGGBB`, or `null` |
| `setColorPickerColor(id, color, notify?)` | Set from code (`Color4` or hex); `notify: true` also fires `onChange` |
| `getColorPickerProps(id)` | The underlying `PropsController<ColorPickerState>` (`hue`, `saturation`, `value`, `color`, `hex`) |

Colour helpers `hsvToRgb`, `rgbToHsv`, `hexToRgb`, `rgbToHex` are exported too.

```tsx
<ColorPicker
	id           = "hair"
	defaultColor = "#3BA4FF"
	presets      = {['#000000', '#5A3825', '#E8C07D']}
	onChange     = {(color, hex) => setHairColor(color)}
/>

// anywhere else:
const hex = getColorPickerHex('hair')
```

Pointer: wheel and slider pick on `mouseDown` (so a drag can start); presets follow the button rule (`mouseDown` on mobile, `mouseUp` on desktop). While dragging, a pointer-blocking release catcher sits over the screen and is removed on release.

Demo: showcase **Components → Color Picker** (`demo.colorPicker.layer.tsx`).

---

## Tooltips

`Tooltip` + the shared `tooltipHostLayer` (mounted by `SetupUiComponentKit` automatically). Two parts, because react-ecs has no event bubbling, so a child can't see its parent's hover:

1. Put a `<Tooltip id="…">` **inside** the element that triggers it. It renders the bubble.
2. Point the trigger at it: `tooltip="<id>"` on any kit component, or spread `getTooltipTriggerProps('<id>')` onto a raw SDK `UiEntity` (which also needs `pointerFilter: 'block'`).

```tsx
<ButtonText id="btn_save" textLabel="Save" tooltip="tip_save">
	<Tooltip id="tip_save" text="Save your progress" position="above" />
</ButtonText>

<UiEntity
	uiTransform={{ width: 64, height: 64, pointerFilter: 'block' }}
	{...getTooltipTriggerProps('tip_gem')}
>
	<GameIcon icon="gem-pendant" fontSize={48} />
	<Tooltip id="tip_gem" text="Worth 50 coins" position="below" width={220} />
</UiEntity>
```

| Option | Type | Description |
|---|---|---|
| `id` | `string` | Unique id (required) — the trigger's `tooltip` value |
| `text` | `string` | Bubble text |
| `content` | `() => JSX` | Custom bubble body (wins over `text`) |
| `position` | `'above' \| 'below' \| 'left' \| 'right' \| 'cursor'` | Default `'cursor'` |
| `delay` | `number` | ms the cursor must be **still** over the trigger (default `800`) |
| `width` | `number` | Fixed width; text wraps. Omit for one line |
| `gap` | `number` | px between trigger and bubble (default `6`) |
| `backgroundColor` / `fontColor` / `fontSize` | | Bubble styling |

**Timing.** One system (`tooltip.registry.ts`) watches the single hovered trigger. It counts only while the cursor is still; any movement resets it, so sweeping the mouse over a control never pops its tooltip. Anchored tooltips stay until the pointer leaves; `cursor` tooltips appear just above the cursor and vanish the moment it moves, then re-arm.

**Stacking.** Anchored bubbles and dropdown menus render in place, absolutely positioned (no layout shift). They draw over UI that comes *earlier* in the tree and under UI that comes *later*. Arrange for that rather than reaching for `zIndex`: the Unity explorer re-sorts siblings by `zIndex`, which also moves them in the flex layout, so a `zIndex` that changes when an overlay opens makes the trigger jump (and a tooltip trigger jumps out from under the cursor, so the tooltip flickers).

- To let a menu cover the button *below* it, list that button first and lay the stack out with `ColumnReverse` (it still appears below on screen). See `demo.dropdowns.layer.tsx`.
- In a row of triggers, a `right`-opening bubble or menu hides under the next sibling: put it last, or leave room. A `left`-opening one draws over the previous sibling, which is fine.
- Inside a `Row` whose children use `cols`, each child sits in its own cell wrapper, so these rules apply between cells; fixed widths keep the triggers as direct siblings.
- Leave room under a row of triggers whose menus or bubbles hang below it (padding / margin), because the next section of the layer comes later in the tree and will cover them.
- `cursor` tooltips render in the host layer and always sit on top.

> **Caveat: an in-place overlay cannot be forced above everything else on its layer.** `zIndex` only orders siblings, and in the Unity explorer it also re-sorts them in the layout. The only overlays guaranteed to sit on top are ones rendered by a host layer (`cursor` tooltips, toasts), and those need a screen position: the SDK does not report where a UI element ended up on screen, so menus and anchored tooltips cannot be moved into a host layer.

Helpers: `isTooltipVisible(id)`, `getVisibleTooltip()`, `hideTooltip()`, `TOOLTIP_DEFAULT_DELAY`. Mobile has no hover: tooltips are a desktop affordance.

## Dropdowns

`Dropdown`, `DropdownItem`, `DropdownDivider`. The menu is absolute, so it opens **over** the layout instead of pushing siblings down. One dropdown is open at a time, and one shared system closes it when the player clicks anywhere else (UI or world).

```tsx
<Dropdown id="dd_sort" label={`Sort: ${sortBy}`} cols={4}>
	<DropdownItem id="dd_sort_name"  label="Name"  selected={sortBy === 'Name'}  callback={() => { sortBy = 'Name' }} />
	<DropdownItem id="dd_sort_level" label="Level" selected={sortBy === 'Level'} callback={() => { sortBy = 'Level' }} />
	<DropdownDivider />
	<DropdownItem id="dd_sort_reset" label="Reset" icon="rotate" danger callback={reset} />
</Dropdown>
```

| `Dropdown` option | Type | Description |
|---|---|---|
| `id` | `string` | Unique id (required) |
| `label` | `string` | Default trigger: `ButtonText` + chevron |
| `trigger` | `(state) => JSX` | Custom trigger. Wire `state.toggle` to its click and `state.onMouseDown` to its `onMouseDown` |
| `direction` | `'down' \| 'up' \| 'left' \| 'right' \| 'center'` | Default `'down'`; `center` overlays the trigger |
| `align` | `'start' \| 'center' \| 'end'` | Menu alignment along the trigger edge |
| `menuWidth` | `PositionUnit` | Default: trigger width (up / down), 220 px (others) |
| `gap` | `number` | px between trigger and menu (default `4`) |
| `cols` / `width` / `height` / `uiTransform` | | Trigger box size (forwarded, so it works inside `cols` rows) |
| `onOpenChange` | `(open) => void` | |

| `DropdownItem` option | Type | Description |
|---|---|---|
| `id` | `string` | Unique among items on screen |
| `label` / `icon` | `string` | Icon is a Font Awesome name |
| `selected` | `boolean` | Check mark (select-style menus) |
| `danger` / `disabled` | `boolean` | |
| `closeOnSelect` | `boolean` | Default `true` |
| `callback` | `() => void` | Mobile on `mouseDown`, desktop on `mouseUp` |

Code: `openDropdown(id)`, `closeDropdown(id?)`, `toggleDropdown(id)`, `isDropdownOpen(id)`. Custom menu content that should not count as a click-off calls `markDropdownPointerInside()` from its `onMouseDown`. Stacking follows the same rules as tooltips (see **Stacking** above): to cover the content below a dropdown, put that content earlier in the tree with `ColumnReverse`.

## Carousel

Horizontally sliding slides: one child per slide, each filling the carousel box (nest anything inside). The root clips and each slide's `left` is animated.

```tsx
<Carousel id="news" width="100%" height={260} showControls showIndicators autoPlay={4}>
	<Column>{/* slide 1 */}</Column>
	<Column>{/* slide 2 */}</Column>
</Carousel>
```

| Option | Type | Description |
|---|---|---|
| `id` | `string` | Unique id (required) |
| `width` / `height` | `PositionUnit` | Required |
| `loop` | `boolean` | Wrap last ↔ first (default `true`) |
| `reverse` | `boolean` | "Next" enters from the left |
| `showControls` | `boolean` | Transparent left / right quarter zones; the chevron grows on hover |
| `showIndicators` | `boolean` | Clickable dots |
| `autoPlay` | `number` | Seconds per slide (`0` = off) |
| `transitionTime` / `easing` | | Default `0.4` s, ease-out cubic |
| `onChange` | `(index) => void` | |

External controls (a character select with your own buttons): `carouselNext(id)`, `carouselPrev(id)`, `setCarouselIndex(id, i)`, `getCarouselIndex(id)`. One system animates every carousel.

## Accordion / Collapse

`Collapse` is one expandable section; `Accordion` stacks them with shared borders and rounds only the outer corners. Collapses that share a `group` are exclusive.

```tsx
<Accordion id="faq" defaultOpen="rules" items={[
	{ id: 'rules',   title: 'How do I play?', content: () => <Text value="…" /> },
	{ id: 'rewards', title: 'What do I win?', content: () => <Text value="…" /> },
]} />

<Collapse id="patch_notes" title="Patch notes" icon="list-check">
	<Text value="…" />
</Collapse>
```

`Accordion`: `id`, `items`, `alwaysOpen` (default `false` = exclusive), `defaultOpen`, `cols`. `Collapse`: `id`, `title`, `icon`, `defaultOpen`, `group`, `corners`, `headerColor`, `bodyColor`, `onToggle`, `cols`. Code: `isCollapseOpen(id)`, `setCollapseOpen(id, open)`, `toggleCollapse(id)` (accordion item ids are `<accordionId>_<itemId>`).

## Tabs

Tab buttons (top corners rounded) sitting on a rounded panel. The active tab shares the panel colour; the bar is inset by the panel radius so the first tab clears the corner.

```tsx
<Tabs id="profile" height={220} tabs={[
	{ id: 'stats',  label: 'Stats',  icon: 'chart-simple', content: () => <StatsView /> },
	{ id: 'quests', label: 'Quests', icon: 'scroll',       content: () => <QuestList /> },
]} />
```

Options: `id`, `tabs` (`{ id, label, icon?, content }`), `defaultTab`, `height`, `backgroundColor`, `cols`, `onChange`. Code: `getActiveTab(id)`, `setActiveTab(id, tabId)`.

## Stepper

Objective list: numbered circles joined by a line. Steps before `completed` take `completeColor` (circle, line, label); the current step gets a ring. Vertical by default; `orientation="horizontal"` puts the circles in a row with labels centred underneath (equal-width steps).

```tsx
<Stepper completed={1} steps={[
	{ label: 'Talk to the Quartermaster', description: 'By the docks' },
	'Collect 5 driftwood',
	'Light the signal fire',
]} />
```

Options: `steps` (string or `{ label, description? }`), `completed`, `orientation` (`'vertical'` / `'horizontal'`), `size` (36), `lineWidth` (4), `completeColor` (success), `activeColor` (primary), `pendingColor` (secondary), `completedIcon` (e.g. `'check'` instead of the number), `spacing` (vertical: gap between steps, 14; horizontal: gap above labels, 8), `cols`.

## ChoiceList

Answer rows for dialogue choices and quizzes. Rows highlight on hover; prefixes make options easy to refer to.

```tsx
<ChoiceList id="dlg_gear" prefix="letters" options={['A lantern', 'A torch', 'Nothing']} onSelect={(i) => pick(i)} />
```

Options: `id`, `options`, `prefix` (`'letters'` A/B/C, `'numbers'` 1/2/3, `'none'`), `highlightColor`, `selectedIndex`, `rowHeight` (48), `cols`, `onSelect(index, option)`.

## Backdrop (modals)

A semi-transparent overlay that dims and blocks what is behind a modal. It fills its parent, so use it as the first child of a `ZoneType.FullScreen` Layer and keep the dialog a sibling:

```tsx
super({ id: 'confirm-leave', zone: ZoneType.FullScreen, canBeHidden: true, startHidden: true, zIndex: 2000,
	uiTransform: { alignItems: 'center', justifyContent: 'center' } })

protected body() {
	return [
		<Backdrop key="backdrop" onClick={() => this.hide()} />,
		<Column key="dialog" width="34vw" backgroundColor={theme.colors.body} borderRadius={16} padding={20}>…</Column>,
	]
}
```

Options: `opacity` (0.6), `color` (black), `onClick`, `zIndex`. Full example: `layouts/demo.modal.layer.tsx`.

## Particles

Pooled screen-space particles drawn by `particleHostLayer` (a `ZoneType.FullScreen` overlay at `zIndex` 4000 that never takes pointer input). Add it to `SetupUiComponentKit({ layers })`, then spawn with `UiParticles`. Sprites use one pool (160 by default) and text / glyph particles another (32); neither grows, and spawns past them are dropped.

```tsx
UiParticles.snow({ duration: 6, rate: 14 })
UiParticles.firework()                    // rocket with a trail, then an even damped ring
UiParticles.fireworks(5, 2)               // five shells over two seconds
UiParticles.starburst(origin?, opts?)     // cone up, rains down
UiParticles.explosion(origin?, opts?)     // 360° blast
UiParticles.steered({ from, to, aimDeg, launchSpeed, steer, onArrive })  // lives until it arrives
UiParticles.stream({ from, to, duration })  // fixed-time arc
UiParticles.popup('+50', origin?, opts?)  // floating score / damage text
UiParticles.spit('+10', origin?, opts?)   // spat up, arcs over, falls off screen
UiParticles.flyby('STRIKE!', origin?, opts?)  // flies in, pulses, holds, zooms off
UiParticles.confetti(origin?, opts?)      // cannon; no origin = both bottom corners
UiParticles.smoke(origin?, { duration })  // puff, or a plume
UiParticles.text({ origin, icon: 'heart', vy: -200 })  // any string or icon glyph
UiParticles.clear()
```

Coordinates are virtual-canvas pixels (`0,0` top-left; 1920×1080 desktop, 1600×720 mobile). Use `getScreenPoint(x, y)` with 0–1 fractions, or `getScreenCenter()`. Angles: `0` = up, positive = clockwise.

**Look** (every spawn): `src` (texture, default `atlasParticles`), `uvs` / `uvChoices` (one or random cell), `color` / `colors` (one or random tint). Stock cells are white vector sprites, so `color` / `colors` sets their colour: `atlasParticles.uv.*` — `starburst5`, `starburst6`, `flare`, `twinkle`, `glow`, `dot`, `ring`, `bubble`, `snowflake`, `smoke`, `ember`, `heart`, `diamond`, `confetti`, `ribbon`, `coin`. `PARTICLE_UVS_SPARKLE`, `PARTICLE_UVS_CONFETTI`, `PARTICLE_COLORS_PARTY` and `PARTICLE_COLORS_SMOKE` are the preset mixes. Source: `assets/images/ui-component-kit/src/duck-particles.af` (1024 px, 256 px cells).

**Custom sheets:** particles rotate by rotating their UV quad, so a rotated quad's corners reach past a full cell into the neighbouring sprites. Keep each sprite inside a circle of about a third of the cell around its centre, and give the atlas an `inset` (the stock sheet uses `0.16`) so the quad stays inside the cell at 45°.

**Steered** (`SpawnSteeredOpts`): each particle launches from `from` toward `aimDeg` ± `coneDeg` at `launchSpeed` (`{ min, max }` px/s), then a steering force (`steer`, 1/s) turns it toward `to` at `seekSpeed`. Steering ramps up over `lifetime`, so the stream fans out first and each particle takes its own route in. `arriveRadius` ends the flight; `onArrive(index)` fires per particle (pop a small `explosion`, bump a counter). Also `count`, `stagger`, `size`, `scalePeak`, `angularVel`.

**Burst** (`SpawnBurstOpts`): `origin`, `count`, `lifetime`, `gravity` (px/s²), `speed`, `coneDeg` + `aimDeg` (omit `coneDeg` for 360°), `even` (evenly spaced directions for a clean ring), `size`, `angularVel`, `drag`, `swayAmp` / `swayFreq`, the life curve (`scaleFrom`, `scaleTo`, `scaleSpan`, `scaleEasing`, `fadeIn`), `trail`, `onExpire` (child burst or `(at) => void` callback at each death point).

**Trail** (`ParticleTrailOpts`, on a single particle or a burst): drops short-lived particles behind a moving one, spread along each frame's step so fast movers leave a continuous streak. `interval`, `lifetime`, `size`, `color`, `uvs` (default `glow`), `drift`, `gravity`. Each trail particle uses a pool slot.

**Firework:** a small rocket climbs fast and decelerates under gravity, leaving a spark trail, then bursts just before its apex: a flash, an even ring of one or two colours that flies out, brakes hard (`drag` 3.2), shrinks and fades in place, and a slower inner ring of white twinkles. `firework(origin?, burst?)`; `burst` overrides the outer ring.

**Stream** (`SpawnStreamOpts`): `from`, `to`, `count`, `duration`, `stagger`, `arcSpread`, `easing`, `scalePeak`, `size`, `onArrive`.

**Text popup** (`TextPopupOpts`): pops in with an overshoot, rises `rise` px (default 120), hangs, then fades. Gold with a drop shadow by default. `fontSize`, `color` / `colors`, `lifetime`, `jitter` (random sideways offset so repeats don't stack), `font`, `shadow`.

**Text spit** (`TextSpitOpts`): scales in fast (`popIn`, default 0.14 s) while it shoots up `rise` px (default 240) over `riseTime` (0.3 s, `riseEasing` default `'easeOutQuint'`, so it slows hard and seems to hang), holds for `hang` (0.12 s), then drops off the bottom of the screen over `fallTime` (0.45 s, `fallEasing` default `'easeInQuart'`, so it accelerates away). `spread` (± px/s sideways drift, default 160) and `jitter` vary repeats. Gold with a drop shadow by default.

**Text fly-through** (`TextFlybyOpts`): enters from off-screen on the `from` side (`'left'` default, or `'right'`), lands on `origin` (default screen centre) with a pulse to `pulseScale` (default 1.45), holds, then shrinks toward `exitScale` (default 0.45) as it accelerates off the other side. Phase lengths in seconds: `flyIn` 0.35, `pulse` 0.3, `hold` 1, `flyOut` 0.4. Built on the offset curves below.

**Offset curves** (`xOverLife` / `yOverLife`, on a single particle or text particle): px offsets from `origin` over the life, as any `ParticleCurve`. An axis with a curve ignores velocity, gravity, drag and sway on that axis, so you can script a choreographed move such as `xOverLife: { keys: [[0, -600], [0.3, 0], [0.7, 0], [1, 600]], easing: 'easeSine' }`.

**Confetti** (`ConfettiOpts`, any burst option): paper and ribbon pieces shot up in a narrow cone that tumble and sway as they fall. Without `origin`, two cannons fire inward from the bottom corners.

**Smoke** (`SmokeOpts`): the `smoke` sprite by default. Pass `icon` (Font Awesome, e.g. `'cloud'`) or `gameIcon` (game-icons.net, e.g. `'fluffy-cloud'`) to draw icon-font glyphs instead (text pool; needs bundles in preview). Puffs push out, drift up (`lift`), swell (`grow`) and fade. One puff of `count` clouds, or a plume over `duration` seconds at `rate`. Also `colors`, `size`, `speed`, `lifetime`.

**Text / glyph** (`SpawnTextOpts`): `text`, or `icon` / `gameIcon` for a glyph; physics options as for a single particle, plus the life curve (`scaleFrom`, `scaleTo`, `scaleSpan`, `scaleEasing`, `fadeIn`), `sizeOverLife` / `opacityOverLife` / `colorOverLife` and the offset curves. Glyphs use scene TTFs, so run `copy-assets`, and preview with asset bundles (`npm run start:bundles`) as for `FontAwesome`. Text particles do not rotate.

**Mobile:** off by default (every particle is a UI entity updated each frame). While off, the pool is not mounted and spawns do nothing. `particleHostLayer.setMobileEnabled(true)` turns it on; `particleHostLayer.isEnabled()` reports the state.

**Sprite sheets** (`sheet` / `sheetChoices` on any spawn, `ParticleSheet`): animate a particle through a sheet, e.g. `spriteSheets.explosion`. `loop: false` plays the frames once across the particle's life, so the frame rate comes from the lifetime. `loop: true` cycles at `fps` (default one cycle per life) from a random frame (`randomStart: false` to start at 0). Sheet particles are drawn unrotated because their frames fill the cells. Presets: `UiParticles.effect(sheet, origin?, opts?)` plays one sheet once (lifetime `frames / fps`), `UiParticles.debris(origin?)` throws tumbling rubble, `UiParticles.feathers(origin?)` puffs out fluttering feathers.

**Over-life curves** (`ParticleLifeCurves`, on single particles and bursts): `sizeOverLife` (size multiplier), `opacityOverLife`, `colorOverLife`, `speedOverLife` (velocity multiplier), `spinOverLife` (spin multiplier). Progress `t` runs 0 (spawn) to 1 (death). Each takes a constant, `{ start, end, easing }` (easing as a function or a name such as `'easeOutQuad'`), keyframes `[[t, value], ...]` (or `{ keys, easing }` to ease each segment), or a function `(t) => value`. `sizeOverLife` replaces `scaleFrom` / `scaleTo`; `opacityOverLife` replaces `fade` / `fadeIn`.

```ts
UiParticles.burst({
	origin       : getScreenCenter(),
	count        : 24,
	even         : true,
	sizeOverLife : [[0, 0], [0.5, 1], [0.8, 0.2], [1, 0]],  // grow, dip, vanish
	colorOverLife: { start: Color4.Yellow(), end: Color4.Red() },
	speedOverLife: { start: 1, end: 0, easing: 'easeOutQuad' },
})
```

**Custom host:** `new ParticleHostLayer({ id, poolSize, textPoolSize, zIndex, mobile })` and the `emit*` functions (`emitSnow(host.sim, …)`) for a second pool, e.g. one stacked under a modal. `ParticleSim` is exported for fully custom emitters (`spawnOne`, `spawnText`, `spawnBurst`, `spawnStream`, `spawnSteered`, `scheduleEmitter`).

## Beams

`UiBeam` draws a textured line between two points, at any angle, from a single UI entity. UI entities cannot rotate, so the entity covers the line's bounding box and an affine UV quad maps a horizontal beam texture onto the line (`computeBeamGeometry` does the maths). Tapers, caps and glow come from the texture.

```tsx
<UiBeam id="laser" from={origin} to={target} style="laser" thickness={32} color={Color4.Red()} />
<UiBeam id="zap" from={a} to={b} style="lightning" thickness={96} />        // four bolts cycled at 18 fps
<UiBeam id="mine" from={a} to={b} src="images/my-beam.png" reverse />       // your own texture, end for end
```

- **Coordinates:** px relative to the parent's top-left; the beam is absolutely positioned and never takes pointer input. Put it in a `ZoneType.FullScreen` layer to draw in screen pixels (`getScreenPoint`).
- **Styles** (`BEAM_STYLES`, white, tinted by `color`): `taper` (soft glow, pointed at both ends), `laser` (solid core, halo, rounded caps), `comet` (thread that swells to a round head at `to`; `reverse` puts it at `from`), `lightning` (four jagged bolts cycled at `fps`). Regenerate with `npm run generate-beam-textures`.
- **Thickness** is the height of the whole texture across the line, glow included, so the bright core is thinner. Lightning textures leave room for the bolt to wander, so give them about twice the thickness.
- **Layering:** draw a coloured beam, then a thinner white one on top for a hot core.
- **Props:** `id` (reuses the position and UV objects while the beam is still; set it for beams drawn every frame), `from`, `to`, `thickness` (32), `style` (`'taper'`), `src` / `frames` + `fps` (custom textures), `uvRect` (beam region inside the texture), `color`, `opacity`, `reverse`, `visible`.
- **Custom textures:** a horizontal beam running edge to edge along the middle, with **fully transparent edges** on all four sides. The box around an angled beam samples outside the texture, and clamp wrap repeats the edge pixels there. For the same reason, keep each beam in its own image rather than an atlas, or neighbouring cells show through.
- **Cost:** one entity per beam, and endpoints can move every frame.

## Animations

Wrappers that animate a **single child** (child should expose numeric `width` / `height` where needed).

### Shared burst options

Used by `Bounce`, `Pulse`, `Shake`, `Wiggle`, `FlashColor`, `FlashBorder`, and `Spinner` (`BurstAnimationProps`).

| Option | Type | Description |
|---|---|---|
| `id` | `string` | Playback instance key |
| `duration` | `number` | Seconds for **one** instance (not the whole burst) |
| `burstCount` / `burstInterval` / `burstOffset` | number | Burst playback (`burstOffset` delays the timeline start) |
| `playing` / `looping` | `boolean` | Playback control |
| `children` | single child | Animated target |

| Component | Effect |
|---|---|
| `Bounce` | `position.top` up/down |
| `Pulse` | Scale grow/shrink |
| `Shake` | `position.left` left/right |
| `Wiggle` | Rotates child UVs |
| `Spinner` | UV rotation via `duration` + `degrees` |
| `FlashColor` | Lerps child tint toward `flashColor` |
| `FlashBorder` | Flashes border toward `flashColor` |

### Spinner extras

| Option | Type | Description |
|---|---|---|
| `degrees` | `number` | Degrees rotated during one `duration` (negative = reverse) |

```tsx
import { Bounce, FontAwesome, Spinner } from '@stom66/dcl-ui-component-kit'

<Spinner id="loader" duration={1} degrees={180} burstInterval={0}>
	<FontAwesome icon="hourglass" fontSize={48} />
</Spinner>

<Bounce duration={0.6}>
	<FontAwesome icon="star" fontSize={48} />
</Bounce>
```

Demo: `src/exampleThemes/showcase/layers/components/demo.animations.layer.tsx` in this repo.

---

## Theme & utilities

| Export | Role |
|---|---|
| `getTheme` / `buildTheme` / `defaultTheme` / `setTheme` / `theme` | Theme access |
| `darken` / `lighten` / `alpha` | Colour helpers |
| `getUVCell` / `getUVColumn` / `getUVRow` | Low-level UVs (1-based) |
| `resolveAspectDimensions` / `sizeValueToPixels` | Aspect-aware sizing |
| `vwToPixels` / `vhToPixels` | Virtual canvas math |
| `getLeftZoneInset` | Live left-rail inset for left-edge zones |
| `vWidth` / `vHeight` / `getUiScaleFactor` | Virtual canvas constants + SDK scale mirror (`min(phys/virtual)`) |
| `scaleThemeFontSize` / `resolveTypographySize` | Font scaling for raw `UiEntity` only — kit `Text` / `Label` auto-scale |
| `resolveKitEntityProps` | Kit shorthands → native `UiEntity` props, for custom components |
| `tweenValue` / `lerp` / `easingFunctions` | Shared easing |

Virtual canvas (desktop `1920×1080`, mobile `1600×720`) is set once in `utils/sizing.ts` and passed to `ReactEcsRenderer`. Smaller virtual size makes numeric/`px` UI larger on screen; `%` / native `vw`/`vh` are unaffected. Use `scaleThemeFontSize` for fonts on raw `UiEntity` only — kit text auto-scales. Do not use either scaler on border radii or padding.
