# Decentraland UI Component Kit 🦆

`@stom66/dcl-ui-component-kit` (aka **DUCK**) is a reusable UI toolkit for Decentraland SDK7.

[![See the demo scene: duckdemo.dcl.eth](https://img.shields.io/badge/%E2%96%B6%20See%20the%20demo%20scene-a530f0?style=for-the-badge)](https://decentraland.org/jump?realm=duckdemo.dcl.eth)

## Human? Here, watch this

[![Watch: building a UI with DUCK](docs/media/duck-overview.gif)](docs/media/duck-overview.mp4)

**Good-looking Decentraland UI without hand-tuning flexbox.** DUCK gives you ready-made HUDs, buttons, progress bars, toasts and animations that look like Decentraland out of the box and re-skin with your own art. Point your AI agent at this repo and it can build the UI for you. The video above shows the whole pattern: add a layer, pick a zone, add components, animate.

---

## Get started

Ask your AI. Point your agent at this repository (or `@stom66/dcl-ui-component-kit` on npm) and tell it to install the kit into your scene.

```text
Install @stom66/dcl-ui-component-kit into this Decentraland SDK7 scene.
Copy stock UI assets, scaffold a custom theme, wire SetupUiComponentKit, and follow the package README.
```

Prefer to do it yourself? **[docs/manual-install.md](docs/manual-install.md)**.

---

## Contents

- [Docs](#docs)
- [Making your own theme](#making-your-own-theme)
- [Building blocks](#building-blocks)
- [Components](#components)
  - [Layers and zones](#layers-and-zones)
    - [Layer](#layer)
    - [Zone](#zone)
    - [ZoneRoot](#zoneroot)
  - [Columns and rows](#columns-and-rows)
    - [Row](#row)
    - [RowReverse](#rowreverse)
    - [Column](#column)
    - [ColumnReverse](#columnreverse)
    - [Grid](#grid)
  - [Backgrounds and dividers](#backgrounds-and-dividers)
    - [Background](#background)
    - [BackgroundGradient](#backgroundgradient)
    - [Divider](#divider)
  - [Typography](#typography)
    - [H1 – H6](#h1--h6)
    - [Text](#text)
    - [Code](#code)
    - [Label](#label)
  - [Buttons and controls](#buttons-and-controls)
    - [ButtonText](#buttontext)
    - [ButtonImage](#buttonimage)
    - [ButtonImageClose](#buttonimageclose)
    - [ButtonHold](#buttonhold)
    - [Toggle](#toggle)
    - [Checkbox](#checkbox)
    - [SegmentedControl](#segmentedcontrol)
    - [RangeSlider](#rangeslider)
    - [NumberInput](#numberinput)
    - [ColorPicker](#colorpicker)
  - [Icons](#icons)
    - [Icon](#icon)
    - [SpriteIcon](#spriteicon)
    - [AvatarIcon](#avataricon)
    - [FontAwesome](#fontawesome)
    - [GameIcon](#gameicon)
    - [Icon fonts API](#icon-fonts-api-glyphs-names-attribution)
  - [Progress bars](#progress-bars)
    - [ProgressBar](#progressbar)
    - [ProgressBarImage](#progressbarimage)
    - [ProgressBarRadial](#progressbarradial)
  - [Animations](#animations)
    - [Bounce](#bounce)
    - [FlashBorder](#flashborder)
    - [FlashColor](#flashcolor)
    - [Pulse](#pulse)
    - [Shake](#shake)
    - [Spinner](#spinner)
    - [Wiggle](#wiggle)
  - [Notifications](#notifications)
    - [ToastHostLayer](#toasthostlayer)
  - [Overlays and navigation](#overlays-and-navigation)
    - [Tooltip](#tooltip)
    - [Dropdown](#dropdown)
    - [Carousel](#carousel)
    - [Accordion / Collapse](#accordion--collapse)
    - [Tabs](#tabs)
    - [Stepper](#stepper)
    - [ChoiceList](#choicelist)
    - [Backdrop](#backdrop)
  - [Particles](#particles)
    - [Ambient](#ambient)
    - [Bursts](#bursts)
    - [Streams](#streams)
    - [Beams](#beams)
    - [Curves](#curves)
    - [Smoke](#smoke)
    - [Sprite sheets](#sprite-sheets)
    - [Text and glyphs](#text-and-glyphs)
- [Example layouts](#example-layouts)
  - [Scoreboard / leaderboard](#scoreboard--leaderboard)
  - [Game status / round timer](#game-status--round-timer)
  - [Match summary](#match-summary)
  - [Settings menu](#settings-menu)
  - [Hotbars / abilities](#hotbars--abilities)
  - [Loading screen](#loading-screen)
  - [Dialogues](#dialogues)
  - [Modal](#modal)
- [License & credits](#license--credits)
- [This repo as a demo scene](#this-repo-as-a-demo-scene)
- [Agent guidance](#agent-guidance)

---

## Docs

Guides live under [`docs/`](docs/).

### Setup

| Guide | Contents |
| --- | --- |
| [docs/manual-install.md](docs/manual-install.md) | npm install, `copy-assets`, theme scaffold, wiring |
| [docs/upgrade-caveats.md](docs/upgrade-caveats.md) | Breaking / behavioural changes between versions |

### Use

| Guide | Contents |
| --- | --- |
| [docs/layers-and-zones.md](docs/layers-and-zones.md) | Layer / Zone / `inset`, hideable popups, toasts |
| [docs/themes.md](docs/themes.md) | Affinity template, `init-theme`, agent wiring |
| [docs/custom-textures.md](docs/custom-textures.md) | Atlases, UV helpers (1-based) |
| [docs/components.md](docs/components.md) | Component reference with options tables |
| [docs/licensing.md](docs/licensing.md) | MIT package license + credits / attributions |
| [docs/media](docs/media/README.md) | Showcase GIF / media notes |

## Making your own theme

You do not need a custom theme to start — defaults look like Decentraland out of the box. When you want your own art:

- Install [Affinity](https://affinity.studio/) (free from Canva), get the Affinity template ([`assets/images/ui-component-kit/src/duck-assets.af`](https://github.com/stom66/dcl-ui-component-kit/blob/main/assets/images/ui-component-kit/src/duck-assets.af)) and customize buttons / progress bars / icons / etc. Connect Affinity to your agent over MCP and it can set up artboards and export PNGs for you — just ask it to walk you through the setup.
- Export PNGs into the theme folder the CLI scaffolds (`assets/images/themes/<name>/`) — never into stock `assets/images/ui-component-kit/`.
- Tell your agent to wire those files into the theme. Full walkthrough: [docs/themes.md](docs/themes.md).

## Building blocks

| Piece | Role |
| --- | --- |
| **Layer** | Show/hide group for a collection of UI (HUD, popup, menu). One layer = one zone. |
| **Zone** | Preset slot (`Top`, `BottomRight`, `Default`, …) via `zone: ZoneType.*` or `<Zone type={…}>`. |
| **Layout** | `Row` / `RowReverse`, `Column` / `ColumnReverse`, `Background`, `BackgroundGradient`, `Divider`, `Label`. |
| **Components** | Buttons, progress bars, text, icons, inputs (toggle, checkbox, segmented control, range slider, number input, color picker), hold-to-confirm button, spinners / motion, toasts. |
| **Theme** | Colours / type / sizing. Override via `SetupUiComponentKit({ theme })` — never fork the defaults in place. |

# Components

The examples assume the kit components, `Color4`, referenced atlases, and app callbacks are already in scope. `fullKitShorthands` shows the shared layout and visual shorthands accepted by components based on `KitEntityProps`; component-specific options are shown in each full example. Use only the shared options supported by the component's props.

<details>
<summary><b>Shared shorthand objects</b> (<code>fullKitShorthands</code>, <code>fullTextShorthands</code>)</summary>

```tsx
const fullKitShorthands = {
 backgroundColor : Color4.create(0.12, 0.16, 0.24, 1),
 borderColor     : Color4.create(0.4, 0.5, 0.7, 1),
 borderRadius    : 8,
 borderWidth     : 2,
 aspectRatio     : 2,
 width           : 320,
 height          : undefined,
 display         : 'flex',     // 'flex' | 'none'
 flex            : 1,
 justifyContent  : 'center',   // 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around' | 'space-evenly'
 positionType    : 'relative', // 'relative' | 'absolute'
 alignItems      : 'center',   // 'auto' | 'flex-start' | 'center' | 'flex-end' | 'stretch' | 'baseline' | 'space-between' | 'space-around'
 alignSelf       : 'stretch',  // 'auto' | 'flex-start' | 'center' | 'flex-end' | 'stretch' | 'baseline' | 'space-between' | 'space-around'
 alignContent    : 'center',   // 'auto' | 'flex-start' | 'center' | 'flex-end' | 'stretch' | 'baseline' | 'space-between' | 'space-around'
 position        : { top: 0, left: 0 },
 padding         : { top: 8, right: 12, bottom: 8, left: 12 },
 margin          : { top: 4, right: 4, bottom: 4, left: 4 },
 minWidth        : 64,
 maxWidth        : 480,
 minHeight       : 32,
 maxHeight       : 240,
 flexWrap        : 'wrap',     // 'wrap' | 'nowrap' | 'wrap-reverse'
 flexBasis       : 0,
 flexGrow        : 1,
 flexShrink      : 0,
 overflow        : 'hidden',   // 'hidden' | 'scroll' | 'visible'
 pointerFilter   : 'block',    // 'block' | 'none'
 opacity         : 1,
 zIndex          : 1,
}

const fullTextShorthands = {
 value     : 'Example text',
 fontColor : Color4.White(),
 fontSize  : 18,
 font      : 'sans-serif',     // 'sans-serif' | 'serif' | 'monospace'
 fontSrc   : 'assets/fonts/Display.ttf',
 textAlign : 'middle-left',    // 'top-left' | 'top-center' | 'top-right' | 'middle-left' | 'middle-center' | 'middle-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'
 textWrap  : 'wrap',           // 'wrap' | 'nowrap'
}
```

</details>

## Layers and zones

### Layer

Groups UI in a zone and provides show, hide, and toggle behaviour.

**Minimum usage**

```tsx
class HudLayer extends Layer {
 constructor() {
  super({ id: "hud" })
 }

 protected body() {
  return <Zone type={ZoneType.Top}><Text value="Score: 0" /></Zone>
 }
}
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
class HudLayer extends Layer {
 constructor() {
  super({
   id              : 'hud',
   zone            : ZoneType.Top, // any ZoneType.* (Top, TopLeft, BottomRight, Default, FullScreen, …)
   inset           : 'device',     // 'none' | 'device' | 'interactable'
   canBeHidden     : true,
   startHidden     : false,
   showCloseButton : true,
   showFrom        : 'top',        // 'top' | 'bottom' | 'left' | 'right'
   hideTo          : 'top',        // 'top' | 'bottom' | 'left' | 'right'
   zIndex          : 10,
  })
 }

 protected body() {
  return <Zone type={ZoneType.Top}><Text value="Score: 0" /></Zone>
 }
}
```

</details>

---

### Zone

Positions UI in one of the kit's preset screen areas.

![Cycling through every ZoneType preset](docs/media/layer_zones.gif)

**Minimum usage**

```tsx
<Zone
 type = {ZoneType.Top} // any ZoneType.* (Top, TopLeft, BottomRight, Default, FullScreen, …)
>
 <Text value="Score: 0" />
</Zone>
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<Zone
 {...fullKitShorthands}
 type            = {ZoneType.Top} // any ZoneType.* (Top, TopLeft, BottomRight, Default, FullScreen, …)
 canBeHidden     = {false}
 startHidden     = {false}
 showCloseButton = {false}
 closeButtonId   = "close-hud"
 showFrom        = "top"          // 'top' | 'bottom' | 'left' | 'right'
 hideTo          = "top"          // 'top' | 'bottom' | 'left' | 'right'
/>
```

</details>

---

### ZoneRoot

Root container used to place content within a zone.

**Minimum usage**

```tsx
<ZoneRoot>
 <Text value="Centered content" />
</ZoneRoot>
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<ZoneRoot
 {...fullKitShorthands}
/>
```

</details>

<sub>[↑ Back to contents](#contents)</sub>

---

## Columns and rows

Rows and columns lay children out in a line; `cols` sizes a child as a share of a 12-column grid by default (on its own, or per platform with `colsDesktop` / `colsMobile`).

![Columns and rows using cols spans](docs/media/cols_rows.png)

### Row

Arranges children horizontally, with optional spacing and wrapping.

**Minimum usage**

```tsx
<Row>
 <Text value="Left" />
 <Text value="Right" />
</Row>
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<Row
 {...fullKitShorthands}
 spacing  = {12}
 flexWrap = "wrap" // 'wrap' | 'nowrap' | 'wrap-reverse'
>
 <Text value="Left" />
 <Text value="Right" />
</Row>
```

</details>

---

### RowReverse

Arranges children horizontally in reverse order.

**Minimum usage**

```tsx
<RowReverse>
 <Text value="Left" />
 <Text value="Right" />
</RowReverse>
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<RowReverse
 {...fullKitShorthands}
 spacing  = {12}
 flexWrap = "wrap" // 'wrap' | 'nowrap' | 'wrap-reverse'
>
 <Text value="Left" />
 <Text value="Right" />
</RowReverse>
```

</details>

---

### Column

Arranges children vertically, with optional spacing and grid sizing.

**Minimum usage**

```tsx
<Column>
 <Text value="First" />
 <Text value="Second" />
</Column>
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<Column
 {...fullKitShorthands}
 cols        = {12} // 1–12 (theme column count) | 'auto'
 colsDesktop = {8}  // 1–12 (theme column count) | 'auto'
 colsMobile  = {12} // 1–12 (theme column count) | 'auto'
 spacing     = {8}
/>
```

</details>

---

### ColumnReverse

Arranges children vertically in reverse order.

**Minimum usage**

```tsx
<ColumnReverse>
 <Text value="First" />
 <Text value="Second" />
</ColumnReverse>
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<ColumnReverse
 {...fullKitShorthands}
 cols        = {12} // 1–12 (theme column count) | 'auto'
 colsDesktop = {8}  // 1–12 (theme column count) | 'auto'
 colsMobile  = {12} // 1–12 (theme column count) | 'auto'
 spacing     = {8}
/>
```

</details>

---

### Grid

Arranges children into equally sized cells across rows or columns.

![Grid examples](docs/media/grids.png)

**Minimum usage**

```tsx
<Grid
 limit = {3}
>
 <Label value="A" />
 <Label value="B" />
 <Label value="C" />
</Grid>
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<Grid
 {...fullKitShorthands}
 limit         = {3}
 direction     = "horizontal" // 'horizontal' | 'vertical'
 padIncomplete = {true}
 spacing       = {8}
 cols          = {12}         // 1–12 (theme column count) | 'auto'
 colsDesktop   = {8}          // 1–12 (theme column count) | 'auto'
 colsMobile    = {12}         // 1–12 (theme column count) | 'auto'
>
 <Label value="A" />
 <Label value="B" />
 <Label value="C" />
</Grid>
```

</details>

<sub>[↑ Back to contents](#contents)</sub>

---

## Backgrounds and dividers

### Background

Panel background and border chrome, usually rendered beside the panel content.

![Background examples](docs/media/background_textures.png)

**Minimum usage**

```tsx
<Background />
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<Background
 {...fullKitShorthands}
 textureSrc = "assets/images/panel.png"
 fitContent = {false} // true = size to children instead of filling the parent (rare; normally leave false)
/>
```

</details>

---

### BackgroundGradient

Gradient panel chrome with a selectable direction.

![BackgroundGradient examples](docs/media/background_gradients.png)

**Minimum usage**

```tsx
<BackgroundGradient />
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<BackgroundGradient
 {...fullKitShorthands}
 direction     = "top"   // 'top' | 'bottom' | 'left' | 'right'
 gradientStart = {0.25}  // 0–1: where to start sampling the gradient texture (0 = black end, 1 = white end). Default 0.5
 gradientEnd   = {1}     // 0–1: where to stop sampling; must be greater than gradientStart. Default 1
 textureSrc    = "assets/images/gradient.png"
 fitContent    = {false} // true = size to children instead of filling the parent (rare; normally leave false)
/>
```

</details>

---

### Divider

Thin horizontal rule for separating content.

![Divider component screenshot](docs/media/divider.png)

**Minimum usage**

```tsx
<Divider />
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<Divider
 {...fullKitShorthands}
 backgroundColor = {Color4.create(1, 1, 1, 0.5)}
 margin          = {{ top: 8, right: 0, bottom: 8, left: 0 }}
 thickness       = {2}
 width           = "100%"
/>
```

</details>

<sub>[↑ Back to contents](#contents)</sub>

---

## Typography

Every text component accepts a custom font through `fontSrc`: the scene-relative path to a `.ttf` file inside your scene (e.g. `assets/fonts/Display.ttf`). Only `.ttf` works (OTF / WOFF are rejected), and it needs `@dcl/sdk` ≥ 7.31. Always set a built-in `font` alongside it as a fallback. On Unity Desktop, custom fonts only appear once the scene's assets are optimised (`npm run start:bundles`, or **Compress Assets** in Creator Hub). Details: [docs/components.md](docs/components.md#custom-fonts-fontsrc).

![Custom fonts](docs/media/custom_fonts.png)

### H1 – H6

Theme-styled headings, from `H1` (largest) down to `H6` (smallest). All six take exactly the same props; the level only changes the theme's default size (40 / 28 / 16 / 14 / 12 / 10 in the default theme).

![H1 to H6 headings](docs/media/headers.png)

**Minimum usage**

```tsx
<H1 value="Heading 1" />
<H2 value="Heading 2" />
<H3 value="Heading 3" />
<H4 value="Heading 4" />
<H5 value="Heading 5" />
<H6 value="Heading 6" />
```

<details>
<summary><b>Full shorthand usage</b> (same for H1 – H6)</summary>

```tsx
<H2
 {...fullKitShorthands}
 {...fullTextShorthands}
 value     = "Heading"
 fontColor = {Color4.White()}
 fontSize  = {32}                       // optional: overrides the theme size for this level
 font      = "serif"                    // 'sans-serif' | 'serif' | 'monospace'
 fontSrc   = "assets/fonts/Display.ttf"
 textAlign = "middle-left"              // 'top-left' | 'top-center' | 'top-right' | 'middle-left' | 'middle-center' | 'middle-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'
 textWrap  = "nowrap"                   // 'wrap' | 'nowrap'
/>
```

</details>

---

### Text

Displays body text with theme-aware typography and text shorthands.

![Text and Code](docs/media/text_and_code.png)

*Text and Code share this image.*

**Minimum usage**

```tsx
<Text value="Hello, world!" />
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<Text
 {...fullKitShorthands}
 {...fullTextShorthands}
 value     = "Hello, world!"
 fontColor = {Color4.White()}
 fontSize  = {18}
 font      = "sans-serif"  // 'sans-serif' | 'serif' | 'monospace'
 fontSrc   = "assets/fonts/Display.ttf"
 textAlign = "middle-left" // 'top-left' | 'top-center' | 'top-right' | 'middle-left' | 'middle-center' | 'middle-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'
 textWrap  = "wrap"        // 'wrap' | 'nowrap'
/>
```

</details>

---

### Code

Displays text using the theme's monospace style.

**Minimum usage**

```tsx
<Code value="score = 42" />
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<Code
 {...fullKitShorthands}
 {...fullTextShorthands}
 value     = "score = 42"
 fontColor = {Color4.White()}
 fontSize  = {16}
 font      = "monospace"   // 'sans-serif' | 'serif' | 'monospace'
 fontSrc   = "assets/fonts/Mono.ttf"
 textAlign = "middle-left" // 'top-left' | 'top-center' | 'top-right' | 'middle-left' | 'middle-center' | 'middle-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'
 textWrap  = "nowrap"      // 'wrap' | 'nowrap'
/>
```

</details>

---

### Label

Compact text chip or callout with optional fill and styling.

![Label colour variants](docs/media/labels.png)

**Minimum usage**

```tsx
<Label value="Ready" />
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<Label
 {...fullKitShorthands}
 {...fullTextShorthands}
 value       = "Ready"
 fontColor   = {Color4.White()}
 fontSize    = {18}
 font        = "sans-serif"    // 'sans-serif' | 'serif' | 'monospace'
 fontSrc     = "assets/fonts/Display.ttf"
 textAlign   = "middle-center" // 'top-left' | 'top-center' | 'top-right' | 'middle-left' | 'middle-center' | 'middle-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'
 textWrap    = "nowrap"        // 'wrap' | 'nowrap'
 cols        = {6}             // 1–12 (theme column count) | 'auto'
 colsDesktop = {4}             // 1–12 (theme column count) | 'auto'
 colsMobile  = {12}            // 1–12 (theme column count) | 'auto'
/>
```

</details>

<sub>[↑ Back to contents](#contents)</sub>

---

## Buttons and controls

### ButtonText

Clickable text button with theme styling and an optional texture.

![ButtonText in action](docs/media/buttons_text.gif)

**Minimum usage**

```tsx
<ButtonText
 id        = "start"
 textLabel = "Start"
/>
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<ButtonText
 {...fullKitShorthands}
 {...fullTextShorthands}
 id              = "start"
 textLabel       = "Start"
 callback        = {() => startGame()}
 cols            = {6}             // 1–12 (theme column count) | 'auto'
 colsDesktop     = {4}             // 1–12 (theme column count) | 'auto'
 colsMobile      = {12}            // 1–12 (theme column count) | 'auto'
 width           = {240}
 height          = {64}
 backgroundColor = {Color4.create(0.2, 0.5, 0.9, 1)}
 textureSrc      = "assets/images/button.png"
 fontColor       = {Color4.White()}
 fontSize        = {20}
 font            = "sans-serif"    // 'sans-serif' | 'serif' | 'monospace'
 fontSrc         = "assets/fonts/Display.ttf"
 textAlign       = "middle-center" // 'top-left' | 'top-center' | 'top-right' | 'middle-left' | 'middle-center' | 'middle-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'
 textWrap        = "nowrap"        // 'wrap' | 'nowrap'
/>
```

</details>

---

### ButtonImage

Clickable image button that can use a texture atlas for its visual states.

![ButtonImage states on hover](docs/media/buttons_image.gif)

> **Your own button art:** see [Custom textures](docs/custom-textures.md) for declaring an atlas and the bundled `atlasBtnIcons*` layouts.

**Minimum usage**

```tsx
<ButtonImage
 id       = "help"
 uvColumn = {1}
/>
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<ButtonImage
 {...fullKitShorthands}
 id            = "help"
 callback      = {() => helpLayer.show()}
 atlas         = {atlasBtnIconsStyled}
 uvColumn      = {1}
 uvColumnCount = {3}
 uvRowCount    = {3}
 textureSlices = {{
  top   : 0.25,
  right : 0.25,
  bottom: 0.25,
  left  : 0.25,
 }}
 textureSrc    = "assets/images/buttons.png"
/>
```

</details>

---

### ButtonImageClose

Image-based close button, commonly used by a hideable layer.

![ButtonImageClose in action](docs/media/btn_image_close.gif)

> **Your own button art:** see [Custom textures](docs/custom-textures.md).

**Minimum usage**

```tsx
<ButtonImageClose
 id       = "close"
 callback = {() => layer.hide()}
/>
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<ButtonImageClose
 {...fullKitShorthands}
 id            = "close"
 callback      = {() => layer.hide()}
 atlas         = {atlasBtnIconsStyled}
 uvColumn      = {1}
 uvColumnCount = {3}
 uvRowCount    = {3}
 textureSlices = {{
  top   : 0.25,
  right : 0.25,
  bottom: 0.25,
  left  : 0.25,
 }}
 textureSrc    = "assets/images/buttons.png"
/>
```

</details>

---

### ButtonHold

Press and hold to confirm. A bar fills the button while it's held and drains when released early (twice as fast by default); when it fills, the button pulses once and `onComplete` fires.

![ButtonHold filling, draining and completing](docs/media/button-hold.gif)

**Minimum usage**

```tsx
<ButtonHold id="leave_match" textLabel="Hold to leave" onComplete={() => leaveMatch()} />
```

<details>
<summary><b>Full usage</b></summary>

```tsx
<ButtonHold
 id              = "leave_match"
 textLabel       = "Hold to leave"
 width           = {200}
 height          = {48}
 fillTime        = {3}   // seconds to fill from empty
 drainTime       = {1}   // seconds to drain from full (default fillTime / 2)
 backgroundColor = {theme.colors.dark}
 fillColor       = {theme.colors.danger}
 borderColor     = {theme.colors.danger}
 pulse           = {true}
 onProgress      = {(progress) => {}}
 onComplete      = {() => leaveMatch()}
/>
```

Read the fill anywhere with `getButtonHoldProgress(id)`.

</details>

<sub>[↑ Back to contents](#contents)</sub>

---

### Toggle

Boolean switch control with an animated track and thumb.

![Toggle switching on and off](docs/media/input-toggles.gif)

**Minimum usage**

```tsx
<Toggle
 id = "music"
/>
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<Toggle
 {...fullKitShorthands}
 id              = "music"
 value           = {true}
 defaultValue    = {false}
 backgroundColor = {Color4.create(0.1, 0.1, 0.1, 1)}
 toggleColor     = {Color4.White()}
 height          = {32}
 lerpDuration    = {0.2}
 onChange        = {(enabled) => setMusicEnabled(enabled)}
/>
```

</details>

<sub>[↑ Back to contents](#contents)</sub>

---

### Checkbox

Square on/off box: a solid check when on, a faint cross when off. Icons and on / off colours are configurable.

![Checkbox default, custom and empty styles](docs/media/checkbox.gif)

**Minimum usage**

```tsx
<Checkbox id="show_hints" label="Show hints" />
```

<details>
<summary><b>Full usage</b></summary>

```tsx
<Checkbox
 id                     = "favourite"
 label                  = "Favourite"
 value                  = {isFavourite}
 defaultValue           = {false}
 size                   = {32}
 checkedIcon            = "star"     // Font Awesome name, any element, or null
 uncheckedIcon          = {null}
 iconSize               = {20}
 checkedIconColor       = {theme.colors.warning}
 uncheckedIconColor     = {theme.colors.tertiary}
 checkedBackgroundColor = {theme.colors.info}
 backgroundColor        = {theme.colors.dark}
 checkedBorderColor     = {theme.colors.info}
 borderColor            = {theme.colors.tertiary}
 onChange               = {(on) => setFavourite(on)}
/>
```

Read it anywhere with `getCheckboxValue(id)`; set it from game code with `setCheckboxValue(id, true)`.

</details>

<sub>[↑ Back to contents](#contents)</sub>

---

### SegmentedControl

Single-choice segmented control. A selector box slides over the chosen option; click an option to select it, or set `clickMode="cycle"` so any click moves to the next one (wrapping around). `filled` and `outline` variants.

![SegmentedControl options being selected, with the selector sliding between them](docs/media/segmented-controls.gif)

**Minimum usage**

```tsx
<SegmentedControl id="aim_step">
 <SegmentedControlOption value="position"  label="Position"  />
 <SegmentedControlOption value="direction" label="Direction" />
 <SegmentedControlOption value="strength"  label="Strength"  />
</SegmentedControl>
```

<details>
<summary><b>Full usage</b></summary>

```tsx
<SegmentedControl
 id                  = "difficulty"
 value               = {difficulty}
 defaultValue        = "normal"
 variant             = "outline"
 clickMode           = "cycle"
 readOnly            = {false}
 width               = "100%"
 height              = {48}
 inset               = {3}
 borderColor         = {theme.colors.tertiary}
 selectorColor       = {Color4.Clear()}
 selectorBorderColor = {theme.colors.primary}
 activeColor         = {theme.colors.light}
 inactiveColor       = {theme.colors.tertiary}
 duration            = {0.3}
 easing              = {easingFunctions.easeOutBack}
 onSelect            = {(value, index) => setDifficulty(value)}
 onDeselect          = {(value, index) => {}}
>
 <SegmentedControlOption value="easy"   label="Easy"   />
 <SegmentedControlOption value="normal" label="Normal" onSelect={() => {}} />
 <SegmentedControlOption value="hard"   render={(state) => <FontAwesome icon="skull" fontColor={state.color} />} />
</SegmentedControl>
```

Drive it from game code with `setSegmentedControlIndex(id, index)` / `setSegmentedControlValue(id, value)`, and read it with `getSegmentedControlIndex(id)` / `getSegmentedControlValue(id)`. Setting it from code does not fire `onSelect` / `onDeselect`.

</details>

<sub>[↑ Back to contents](#contents)</sub>

---

### RangeSlider

Drag or tap to pick a number. Tap anywhere on the slider to jump there (the whole interface on mobile); on desktop, hold and drag. Three shapes: `round` (thin groove, round thumb), `inset` (thumb inside a thick groove) and `capsule` (thin groove, tall pill thumb).

![RangeSlider round, stepped, inset and capsule shapes](docs/media/range-slider.gif)

**Minimum usage**

```tsx
<RangeSlider id="volume" />
```

<details>
<summary><b>Full usage</b></summary>

```tsx
<RangeSlider
 id               = "fov"
 value            = {fov}
 defaultValue     = {70}
 min              = {40}
 max              = {120}
 step             = {10}
 width            = "20vw"
 height           = {32}
 shape            = "capsule"
 trackHeight      = {8}
 thumbWidth       = {14}   // capsule only
 thumbInset       = {4}    // inset only
 variant          = "outline"
 trackColor       = {theme.colors.dark}
 fillColor        = {theme.colors.primary}
 thumbColor       = {theme.colors.dark}
 thumbBorderColor = {theme.colors.primary}
 borderColor      = {theme.colors.tertiary}
 tapCells         = {9}
 readOnly         = {false}
 onChange         = {(value) => setFov(value)}
 onChangeEnd      = {(value) => saveSettings()}
/>
```

`width` must be px, vw or vh (not `%`). Read it anywhere with `getRangeSliderValue(id)`; set it from game code with `setRangeSliderValue(id, 90)`.

</details>

<sub>[↑ Back to contents](#contents)</sub>

---

### NumberInput

A number field wrapped by − / + buttons, joined into one bar with rounded outer corners. Click the buttons, or click the field, type a value and press Enter. Supports `min`, `max`, `step`, and several button pairs (e.g. ±1 and ±10).

![NumberInput with single and multiple step buttons](docs/media/number-input.gif)

**Minimum usage**

```tsx
<NumberInput id="rounds" min={1} max={10} />
```

<details>
<summary><b>Full usage</b></summary>

```tsx
<NumberInput
 id              = "bet"
 value           = {bet}
 defaultValue    = {100}
 min             = {0}
 max             = {9999}
 step            = {10}
 steps           = {[10, 100]}  // −100 −10 [field] +10 +100
 decimals        = {0}
 editable        = {true}
 width           = {320}
 height          = {40}
 backgroundColor = {theme.colors.dark}
 borderRadius    = {8}
 buttonColor     = {theme.colors.secondary}
 fontColor       = {theme.colors.light}
 fontSize        = {18}
 onChange        = {(value) => setBet(value)}
/>
```

Read it anywhere with `getNumberInputValue(id)`; set it from game code with `setNumberInputValue(id, 250)`.

</details>

<sub>[↑ Back to contents](#contents)</sub>

---

### ColorPicker

HSV colour wheel with an optional brightness slider and preset swatches. Tap the wheel to pick; on desktop, hold and drag to fine-tune. Read the colour anywhere with `getColorPickerColor(id)` / `getColorPickerHex(id)`.

![ColorPicker: picking from the wheel, adjusting brightness and choosing presets](docs/media/color_picker.gif)

**Minimum usage**

```tsx
<ColorPicker id="hair" />
```

<details>
<summary><b>Full usage</b></summary>

```tsx
<ColorPicker
 id              = "hair"
 defaultColor    = "#3BA4FF"
 size            = {220}
 showValueSlider = {true}
 sliderHeight    = {28}
 gridResolution  = {16}
 presets         = {['#000000', '#5A3825', '#E8C07D']}
 presetSize      = {28}
 spacing         = {12}
 onChange        = {(color, hex) => setHairColor(color)}
/>
```

Set it from game code with `setColorPickerColor(id, '#FF8800')`.

</details>

<sub>[↑ Back to contents](#contents)</sub>

---

## Icons

### Icon

Displays a texture or atlas icon, with optional tinting.

![Custom icons from a texture atlas](docs/media/icon_customIcon.png)

> **Your own icons:** declare a `TextureAtlas`, name the cells, then pass `uvs={myAtlas.uv.<name>}`. Walkthrough: [Example: custom icon sheet](docs/custom-textures.md#example-custom-icon-sheet).

**Minimum usage**

```tsx
<Icon
 src = {myIconsAtlas.source}
 uvs = {myIconsAtlas.uv.coin}
/>
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<Icon
 {...fullKitShorthands}
 src         = {myIconsAtlas.source}
 uvs         = {myIconsAtlas.uv.coin}
 iconColor   = {Color4.White()}
 textureMode = "stretch" // 'stretch' | 'nine-slices' | 'center'
 rotate      = {0}
/>
```

</details>

---

### SpriteIcon

Displays and animates frames from a sprite sheet.

![SpriteIcon animating sprite sheets](docs/media/sprite-icons.gif)

> **Your own sprite sheet:** see [Custom textures](docs/custom-textures.md) for declaring a `TextureAtlas`.

**Minimum usage**

```tsx
<SpriteIcon
 id      = "sparkle"
 src     = "assets/images/sparkle.png"
 columns = {4}
 rows    = {4}
/>
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<SpriteIcon
 {...fullKitShorthands}
 id           = "sparkle"
 atlas        = {sparkleAtlas}
 src          = "assets/images/sparkle.png"
 columns      = {4}
 rows         = {4}
 fps          = {12}
 offset       = {0}
 limit        = {12}
 pingPong     = {true}
 loopInterval = {0.5}
 playing      = {true}
 looping      = {true}
 iconColor    = {Color4.White()}
 rotate       = {0}
 textureMode  = "stretch" // 'stretch' | 'nine-slices' | 'center'
/>
```

</details>

---

### AvatarIcon

Displays a player's avatar image.

![AvatarIcon showing player avatars](docs/media/icons_avatarIcon.png)

**Minimum usage**

```tsx
<AvatarIcon />
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<AvatarIcon
 {...fullKitShorthands}
 userId = "0x1234..."
 width  = {64}
 height = {64}
/>
```

</details>

---

### FontAwesome

Displays a Font Awesome Free glyph from the kit's bundled fonts.

For the full list of included icons, see the [Font Awesome Free icon search](https://fontawesome.com/search?ic=free-collection).

![Font Awesome icons](docs/media/fontawesome.png)

![Font Awesome icons tinted with fontColor](docs/media/icon_colors.png)

**Minimum usage**

```tsx
<FontAwesome icon="star" />
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<FontAwesome
 icon      = "star"
 fontSize  = {48}
 fontColor = {Color4.White()}
/>
```

</details>

<sub>[↑ Back to contents](#contents)</sub>

---

### GameIcon

Displays any of the ~4,000 [game-icons.net](https://game-icons.net) icons by name. Same props as `FontAwesome`.

![game-icons.net icons rendered with GameIcon](docs/media/gameicon.png)

![Game icons tinted with fontColor](docs/media/gameicon-color.png)

Find names on game-icons.net (the last part of an icon's URL) or search [`gameIcons.icons.ts`](src/ui-component-kit/fonts/gameIcons.icons.ts). The font (`assets/fonts/duck-game-icons.ttf`) is copied into your scene by `copy-assets`. The icons are CC BY 3.0, so credit the authors in your scene. See [docs/game-icons.md](docs/game-icons.md).

**Minimum usage**

```tsx
<GameIcon icon="crossed-swords" />
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<GameIcon
 icon      = "health-potion"
 fontSize  = {48}
 fontColor = {Color4.Red()}
/>
```

</details>

<sub>[↑ Back to contents](#contents)</sub>

---

### Icon fonts API (glyphs, names, attribution)

`FontAwesome` and `GameIcon` are built on plain functions you can call yourself. Use them to put an icon glyph into any text: a `TextShape` in the world, a `Label`, or `uiText` on a `UiEntity`.

You never need to know a glyph codepoint, and you never need to copy files out of `node_modules`. Everything is exported from the package entry:

```ts
import { FONT_AWESOME_FONT_SRC, FONT_AWESOME_ICONS, GAME_ICON_IDS, GAME_ICONS_FONT_SRC, gameIconUrl, resolveFontAwesomeIcon, resolveGameIcon } from '@stom66/dcl-ui-component-kit'
```

Never deep-import (`@stom66/dcl-ui-component-kit/src/...`) and never copy resolver files out of `node_modules` (see [`copy-icons`](#copy-icons-optional) if you need local source).

| Export | What it is |
|---|---|
| `resolveGameIcon(name)` | Game icon name → `{ id, author, glyph, fontSrc, codepoint, index }`, or `undefined` if unknown |
| `resolveFontAwesomeIcon(name, style?)` | Font Awesome name → `{ name, style, glyph, fontSrc, entry }`, or `undefined` if unknown |
| `gameIconUrl(name)` | The icon's game-icons.net page (preview and author credit) |
| `GAME_ICON_IDS` | Every game icon name (also the `GameIconId` type, so editors autocomplete) |
| `FONT_AWESOME_ICONS`, `FONT_AWESOME_ALIASES` | Every Font Awesome name and alias |
| `GAME_ICON_AUTHORS`, `GAME_ICON_AUTHOR_INDEX` | Contributor list, and the author of each `GAME_ICON_IDS` entry |
| `GAME_ICONS_FONT_SRC`, `FONT_AWESOME_FONT_SRC` | Scene-relative TTF paths |

**Get a glyph and font source.** Pass the friendly name; use `glyph` as the text value and `fontSrc` as the font:

```tsx
import { engine, TextShape, Transform } from '@dcl/sdk/ecs'
import { Vector3 } from '@dcl/sdk/math'
import { resolveGameIcon } from '@stom66/dcl-ui-component-kit'

const icon = resolveGameIcon('oil-drum')
if (icon) {
	const sign = engine.addEntity()
	Transform.create(sign, { position: Vector3.create(8, 2, 8) })
	TextShape.create(sign, {
		text    : icon.glyph,   // one private-use character
		fontSize: 6,
		fontSrc : icon.fontSrc, // 'assets/fonts/duck-game-icons.ttf'
	})
}
```

The same pair works for UI text:

```tsx
const icon = resolveGameIcon('oil-drum')

<UiEntity uiText={{ value: icon?.glyph ?? '', fontSize: 32, fontSrc: icon?.fontSrc, font: 'sans-serif' }} />
```

Font Awesome works the same way, with an optional style (`'solid'`, `'regular'`, `'brands'`):

```ts
const star = resolveFontAwesomeIcon('star', 'regular')   // { glyph, fontSrc, ... }
```

Names are kebab-case (`crossed-swords`), camelCase (`crossedSwords`), or `author/name` (`lorc/crossed-swords`) for the few names two contributors share. Prefix forms from other tools (`game-icons:oil-drum`, `gi-oil-drum`, `fa-star`) are accepted too. Unknown names return `undefined`, so check the result before using it.

**Get the font files into your scene.** `npm install` runs `scripts/postinstall.js`, which copies the kit's `assets/fonts/` (the four icon TTFs plus their license notices) into your scene's `assets/fonts/`, next to the stock textures. Package managers often block dependency install scripts, so don't rely on it. Run this once after installing, and again after every kit upgrade (new icons shift game-icon codepoints, so the font and the kit version must match):

```bash
npx @stom66/dcl-ui-component-kit copy-assets
```

Like any `fontSrc`, the glyphs only render once the font is converted to an asset bundle. See [`docs/game-icons.md`](docs/game-icons.md) for the Explorer details.

**Icon names are public API.** An icon is never renamed or removed without a [CHANGELOG](CHANGELOG.md) entry and a major version bump. New icons are added freely.

#### Attribution (game icons, CC BY 3.0)

Game icons come from [game-icons.net](https://game-icons.net) and are licensed **CC BY 3.0** (a few contributors CC0). **If your scene shows game icons, you must credit the authors.** `FontAwesome` icons do not need on-screen credit.

- Each icon's author is `resolveGameIcon(name).author`, and listed per icon in [`gameIcons.icons.ts`](src/ui-component-kit/fonts/gameIcons.icons.ts).
- The full contributor list ships as `assets/fonts/LICENSE-game-icons.md` (copied into your scene with the font; keep it there). See also [`docs/licensing.md`](docs/licensing.md).

A minimal credit, for an in-scene credits panel or your scene description:

> Icons made by Lorc, Delapouite and contributors. Available on https://game-icons.net (CC BY 3.0)

Or credit exactly the icons you use, straight from the resolver:

```tsx
import { Text, resolveGameIcon } from '@stom66/dcl-ui-component-kit'

const used    = ['oil-drum', 'crossed-swords']
const authors = [...new Set(used.map((name) => resolveGameIcon(name)?.author).filter(Boolean))]

<Text value={`Icons by ${authors.join(', ')} - game-icons.net (CC BY 3.0)`} fontSize={12} />
```

#### `copy-icons` (optional)

If you need the resolver source locally (to read, fork or bundle it yourself), copy it out with the CLI instead of reaching into `node_modules`:

```bash
npx @stom66/dcl-ui-component-kit copy-icons src/icons
```

This copies the icon maps and resolvers (`gameIcons.icons.ts`, `gameIcons.resolve.ts`, `fontAwesome.icons.ts`, `fontAwesome.resolve.ts`, `index.ts`) into `<destDir>`, relative to your project root. They only import each other. It does not copy fonts; `copy-assets` does that. Most scenes do not need this command.

<sub>[↑ Back to contents](#contents)</sub>

---

## Progress bars

### ProgressBar

Procedural progress bar with configurable fill, background, and border.

![Horizontal progress bars: procedural, reversed gradient, and the neon slant, ember capsule and tactical chamfer textures](docs/media/progress-horizontal.gif)

**Minimum usage**

```tsx
<ProgressBar
 id    = "health"
 value = {72}
/>
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<ProgressBar
 {...fullKitShorthands}
 id              = "health"
 value           = {72}
 minValue        = {0}
 maxValue        = {100}
 fillFrom        = "left" // 'left' | 'right' | 'top' | 'bottom'
 width           = {320}
 height          = {24}
 fillColor       = {Color4.create(0.2, 0.8, 0.3, 1)}
 backgroundColor = {Color4.create(0.1, 0.1, 0.1, 1)}
 borderColor     = {Color4.White()}
 borderWidth     = {2}
 borderRadius    = {12}
 lerpDuration    = {0.2}
/>
```

</details>

---

### ProgressBarImage

Progress bar with image or atlas textures, including optional cropped fill.

![Vertical image progress bars, including a fuel gauge and a thermometer](docs/media/progress_vertical.gif)

> **Your own bar art or gradient cells:** see [Custom textures](docs/custom-textures.md). Named cells go in `uvCell={myAtlas.named.<name>}`.

**Minimum usage**

```tsx
<ProgressBarImage
 id    = "xp"
 value = {55}
/>
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<ProgressBarImage
 {...fullKitShorthands}
 id              = "xp"
 value           = {55}
 minValue        = {0}
 maxValue        = {100}
 fillFrom        = "left"       // 'left' | 'right' | 'top' | 'bottom'
 width           = {320}
 height          = {48}
 fillColor       = {Color4.White()}
 backgroundColor = {Color4.create(0.1, 0.1, 0.1, 1)}
 borderColor     = {Color4.White()}
 borderWidth     = {2}
 borderRadius    = {8}
 textures        = {{
  background: "assets/images/track.png",
  fill      : "assets/images/fill.png",
  border    : "assets/images/border.png",
 }}
 atlas           = {atlasGradientColors}
 uvCell          = {atlasGradientColors.named.yellowOrange}
 uvCropWithFill  = {true}
 uvRotate        = {0}          // 0–3 quarter turns
 uvMirror        = {false}
 uvFlip          = {false}
 orientation     = "horizontal" // 'horizontal' | 'vertical'
 textureSlices   = {{ top: 0.25, right: 0.25, bottom: 0.25, left: 0.25 }}
 contentInset    = {{ top: 4, right: 8, bottom: 4, left: 8 }}
 lerpDuration    = {0.2}
/>
```

</details>

---

### ProgressBarRadial

Circular progress indicator rendered from a sprite sheet.

Pass a different sheet as `atlas` for another style. Stock sheets: `atlasSpritesProgressRadial` (default thin ring), `…RadialThick`, `…RadialPie`, `…RadialSegments`, `…RadialComet`, `…RadialDots`, `…RadialKnob`, `…RadialStopwatch`, `…RadialSunburst`, and rounded-square `atlasSpritesProgressSquare`, `…SquareSegments`, `…SquareComet`, `…SquareDots`, `…SquareSunburst`.

![Every stock radial and square ProgressBarRadial style filling](docs/media/progress_radial.gif)

> **Your own ring sprite sheet:** see [Custom textures](docs/custom-textures.md).

**Minimum usage**

```tsx
<ProgressBarRadial
 progress = {0.4}
 width    = {72}
/>
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<ProgressBarRadial
 {...fullKitShorthands}
 progress        = {0.4}
 width           = {72}
 height          = {72}
 fillColor       = {Color4.White()}
 backgroundColor = {Color4.create(0.1, 0.1, 0.1, 1)}
 borderColor     = {Color4.White()}
 borderWidth     = {2}
 inset           = {4} // 'none' | 'device' | 'interactable'
 mirror          = {false}
 atlas           = {atlasSpritesProgressRadial}
/>
```

</details>

<sub>[↑ Back to contents](#contents)</sub>

---

## Animations

Every animation below, plus combinations and hover / click triggers:

![All animation components playing](docs/media/animations.gif)

### Bounce

Moves its child up and down.

![Bounce moving its child up and down](docs/media/anim-bounce.gif)

**Minimum usage**

```tsx
<Bounce
 id = "bounce"
>
 <Label value="Up and down" />
</Bounce>
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<Bounce
 {...fullKitShorthands}
 id             = "bounce"
 duration       = {0.6}
 burstCount     = {2}
 burstInterval  = {0.5}
 burstOffset    = {0}
 playing        = {true}
 looping        = {true}
 offsetMin      = {-24}
 offsetMax      = {0}
 easingFunction = {easingFunctions.easeOutCubic}
 easingUp       = {easingFunctions.easeOutCubic}
 easingDown     = {easingFunctions.easeOutBounce}
>
 <Label value="Up and down" />
</Bounce>
```

</details>

---

### FlashBorder

Flashes its child's border toward a chosen colour.

**Minimum usage**

```tsx
<FlashBorder
 id = "flash-border"
>
 <Label value="Alert" />
</FlashBorder>
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<FlashBorder
 {...fullKitShorthands}
 id             = "flashborder"
 duration       = {0.6}
 burstCount     = {2}
 burstInterval  = {0.5}
 burstOffset    = {0}
 playing        = {true}
 looping        = {true}
 flashColor     = {Color4.create(1, 0.2, 0.2, 1)}
 easingFunction = {easingFunctions.easeInOutCubic}
 easingFlash    = {easingFunctions.easeOutCubic}
 easingReturn   = {easingFunctions.easeInCubic}
>
 <Label value="Alert" />
</FlashBorder>
```

</details>

---

### FlashColor

Temporarily shifts its child's tint toward a chosen colour.

![FlashColor flashing to a target colour and back](docs/media/anim-flashColor.gif)

**Minimum usage**

```tsx
<FlashColor
 id = "flash-color"
>
 <Label value="Hit" />
</FlashColor>
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<FlashColor
 {...fullKitShorthands}
 id             = "flashcolor"
 duration       = {0.6}
 burstCount     = {2}
 burstInterval  = {0.5}
 burstOffset    = {0}
 playing        = {true}
 looping        = {true}
 flashColor     = {Color4.create(1, 0.2, 0.2, 1)}
 easingFunction = {easingFunctions.easeInOutCubic}
 easingFlash    = {easingFunctions.easeOutCubic}
 easingReturn   = {easingFunctions.easeInCubic}
>
 <Label value="Hit" />
</FlashColor>
```

</details>

---

### Pulse

Grows and shrinks its child.

![Pulse scaling its child up and down](docs/media/anim-pulse.gif)

**Minimum usage**

```tsx
<Pulse
 id = "pulse"
>
 <Label value="Ready" />
</Pulse>
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<Pulse
 {...fullKitShorthands}
 id             = "pulse"
 duration       = {0.6}
 burstCount     = {2}
 burstInterval  = {0.5}
 burstOffset    = {0}
 playing        = {true}
 looping        = {true}
 scaleMin       = {0.9}
 scaleMax       = {1.1}
 easingFunction = {easingFunctions.easeInOutCubic}
 easingGrow     = {easingFunctions.easeOutCubic}
 easingShrink   = {easingFunctions.easeInCubic}
>
 <Label value="Ready" />
</Pulse>
```

</details>

---

### Shake

Moves its child from side to side.

![Shake jittering its child side to side](docs/media/anim-shake.gif)

**Minimum usage**

```tsx
<Shake
 id = "shake"
>
 <Label value="No" />
</Shake>
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<Shake
 {...fullKitShorthands}
 id             = "shake"
 duration       = {0.6}
 burstCount     = {2}
 burstInterval  = {0.5}
 burstOffset    = {0}
 playing        = {true}
 looping        = {true}
 count          = {3}
 offsetMin      = {-12}
 offsetMax      = {12}
 easingFunction = {easingFunctions.easeOutCubic}
>
 <Label value="No" />
</Shake>
```

</details>

---

### Spinner

Rotates its child's texture UVs to show activity.

![Spinner rotating its child](docs/media/anim-spinner.gif)

**Minimum usage**

```tsx
<Spinner
 id = "spinner"
>
 <FontAwesome icon="hourglass" />
</Spinner>
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<Spinner
 {...fullKitShorthands}
 id             = "spinner"
 duration       = {0.6}
 burstCount     = {2}
 burstInterval  = {0.5}
 burstOffset    = {0}
 playing        = {true}
 looping        = {true}
 degrees        = {180}
 easingFunction = {easingFunctions.linear}
>
 <FontAwesome icon="hourglass" />
</Spinner>
```

</details>

---

### Wiggle

Rotates its child's texture UVs back and forth.

![Wiggle rocking its child back and forth](docs/media/anim-wiggle.gif)

**Minimum usage**

```tsx
<Wiggle
 id = "wiggle"
>
 <Icon src={myIconsAtlas.source} uvs={myIconsAtlas.uv.coin} />
</Wiggle>
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
<Wiggle
 {...fullKitShorthands}
 id             = "wiggle"
 duration       = {0.6}
 burstCount     = {2}
 burstInterval  = {0.5}
 burstOffset    = {0}
 playing        = {true}
 looping        = {true}
 count          = {3}
 maxRotation    = {45}
 easingFunction = {easingFunctions.easeInOutCubic}
>
 <Icon src={myIconsAtlas.source} uvs={myIconsAtlas.uv.coin} />
</Wiggle>
```

</details>

<sub>[↑ Back to contents](#contents)</sub>

---

## Notifications

### ToastHostLayer

Layer that displays toast notifications created with the toast helpers.

![Toast notifications appearing and dismissing](docs/media/toasts.gif)

**Minimum usage**

```tsx
const layers = [toastHostLayer]
```

<details>
<summary><b>Full shorthand usage</b></summary>

```tsx
SetupUiComponentKit({
 layers: [
  ...gameLayers,
  toastHostLayer,
 ],
})
```

</details>

<sub>[↑ Back to contents](#contents)</sub>

---

## Overlays and navigation

Full options for everything in this section: [docs/components.md](docs/components.md#tooltips).

### Tooltip

A hover tooltip. Put the `Tooltip` inside the element that triggers it, and point that element at it with `tooltip="<id>"`. It shows once the cursor has been **still** over the trigger for `delay` ms (800 by default), so moving the mouse across a button doesn't pop it early.

![Tooltips above, below, left, right and at the cursor](docs/media/tooltips.gif)

**Minimum usage**

```tsx
<ButtonText id="btn_save" textLabel="Save" tooltip="tip_save">
 <Tooltip id="tip_save" text="Save your progress" />
</ButtonText>
```

<details>
<summary><b>Full usage</b></summary>

```tsx
<ButtonText id="btn_save" textLabel="Save" tooltip="tip_save">
 <Tooltip
  id       = "tip_save"
  text     = "Save your progress to the cloud"
  position = "above"   // above | below | left | right | cursor (default)
  delay    = {800}     // ms the cursor must stay still
  width    = {240}     // fixed width → text wraps
 />
</ButtonText>

// Raw SDK UiEntity trigger
<UiEntity uiTransform={{ width: 64, height: 64, pointerFilter: 'block' }} {...getTooltipTriggerProps('tip_gem')}>
 <Tooltip id="tip_gem" text="Worth 50 coins" position="below" />
</UiEntity>
```

`cursor` tooltips appear just above the pointer and disappear as soon as it moves.

</details>

<sub>[↑ Back to contents](#contents)</sub>

---

### Dropdown

A button that opens a menu over the layout (it never pushes the content below it down). Clicking anywhere else closes it.

![Dropdown menu opening over the button below it](docs/media/dropdown.gif) ![Drop-up menu](docs/media/dropdown-up.gif)

![Dropdown menus opening right, up, centred and left](docs/media/dropdown-sides.gif)

**Minimum usage**

```tsx
<Dropdown id="dd_actions" label="Actions">
 <DropdownItem id="dd_edit" label="Edit" callback={() => edit()} />
 <DropdownItem id="dd_delete" label="Delete" danger callback={() => remove()} />
</Dropdown>
```

<details>
<summary><b>Full usage</b></summary>

```tsx
<Dropdown
 id        = "dd_sort"
 label     = {`Sort: ${sortBy}`}
 cols      = {4}
 direction = "down"    // down | up | left | right | center
 align     = "start"   // start | center | end
 menuWidth = {220}
 onOpenChange = {(open) => {}}
>
 <DropdownItem id="dd_sort_name" label="Name" icon="font" selected={sortBy === 'Name'} callback={() => { sortBy = 'Name' }} />
 <DropdownDivider />
 <DropdownItem id="dd_sort_off" label="Disabled option" disabled />
</Dropdown>
```

Open / close from code with `openDropdown(id)`, `closeDropdown(id?)`, `toggleDropdown(id)`.

</details>

<sub>[↑ Back to contents](#contents)</sub>

---

### Carousel

Slides that glide left and right. Each child is one slide and can hold any layout. Optional hover controls (the chevron grows as you hover each side), dots and auto-play, or drive it from your own buttons.

![Carousel with hover controls, dots and auto-play](docs/media/carousel-1.gif) ![Character select driven by external buttons](docs/media/carousel-2.gif)

**Minimum usage**

```tsx
<Carousel id="news" width={480} height={260} showControls>
 <Column>{/* slide 1 */}</Column>
 <Column>{/* slide 2 */}</Column>
</Carousel>
```

<details>
<summary><b>Full usage</b></summary>

```tsx
<Carousel
 id             = "news"
 width          = "100%"
 height         = {260}
 showControls
 showIndicators
 autoPlay       = {4}      // seconds per slide
 loop           = {true}
 reverse        = {false}  // true: "next" enters from the left
 transitionTime = {0.4}
 onChange       = {(index) => {}}
>
 {slides.map((s) => <Column key={s.id}>{/* … */}</Column>)}
</Carousel>

// Character select: your own buttons either side
<ButtonText id="hero_prev" textLabel="<" callback={() => carouselPrev('heroes')} />
<Carousel id="heroes" width={170} height={200}>{/* portraits */}</Carousel>
<ButtonText id="hero_next" textLabel=">" callback={() => carouselNext('heroes')} />
```

</details>

<sub>[↑ Back to contents](#contents)</sub>

---

### Accordion / Collapse

Expand / collapse sections. `Accordion` stacks them and keeps one open at a time.

![Accordion and collapse sections opening and closing](docs/media/accordion.gif)

**Minimum usage**

```tsx
<Accordion id="faq" items={[
 { id: 'rules', title: 'How do I play?', content: () => <Text value="Capture the flag…" /> },
 { id: 'prizes', title: 'What do I win?', content: () => <Text value="Coins and badges." /> },
]} />
```

<details>
<summary><b>Full usage</b></summary>

```tsx
<Accordion id="faq" alwaysOpen={false} defaultOpen="rules" items={items} />

<Collapse id="patch_notes" title="Patch notes" icon="list-check" defaultOpen={false} onToggle={(open) => {}}>
 <Text value="…" />
</Collapse>
```

</details>

<sub>[↑ Back to contents](#contents)</sub>

---

### Tabs

Tab buttons on top of a rounded content panel.

![Switching between tabs](docs/media/tabs.gif)

**Minimum usage**

```tsx
<Tabs id="profile" tabs={[
 { id: 'stats', label: 'Stats', content: () => <StatsView /> },
 { id: 'quests', label: 'Quests', content: () => <QuestList /> },
]} />
```

<details>
<summary><b>Full usage</b></summary>

```tsx
<Tabs id="profile" height={220} defaultTab="quests" onChange={(tabId) => {}} tabs={[
 { id: 'stats', label: 'Stats', icon: 'chart-simple', content: () => <StatsView /> },
 { id: 'quests', label: 'Quests', icon: 'scroll', content: () => <QuestList /> },
]} />
```

</details>

<sub>[↑ Back to contents](#contents)</sub>

---

### Stepper

Objective list or tutorial steps: numbered circles joined by a line, with completed steps highlighted. Vertical by default; `orientation="horizontal"` gives a checkout-style progress row.

![Objective list completing steps](docs/media/stepper.gif)

**Minimum usage**

```tsx
<Stepper completed={1} steps={['Talk to the Quartermaster', 'Collect 5 driftwood', 'Light the fire']} />
```

<details>
<summary><b>Full usage</b></summary>

```tsx
<Stepper
 completed     = {questStep}
 steps         = {[{ label: 'Talk to the Quartermaster', description: 'By the docks' }, 'Collect 5 driftwood']}
 completeColor = {theme.colors.success}
 activeColor   = {theme.colors.primary}
 completedIcon = "check"   // optional: tick instead of the number
 orientation   = "horizontal"   // optional: circles across, labels underneath
/>
```

</details>

<sub>[↑ Back to contents](#contents)</sub>

---

### ChoiceList

Answer rows for dialogue choices and quizzes, prefixed A / B / C (or 1 / 2 / 3). Rows highlight on hover.

```tsx
<ChoiceList id="gear" options={['A lantern', 'A torch', 'Nothing']} prefix="letters" onSelect={(i) => pick(i)} />
```

<sub>[↑ Back to contents](#contents)</sub>

---

### Backdrop

Dims the screen behind a modal and blocks clicks to it. Use it as the first child of a full-screen Layer, with the dialog beside it (see the [Modal](#modal) layout).

```tsx
return [
 <Backdrop key="backdrop" opacity={0.6} onClick={() => this.hide()} />,
 <Column key="dialog">{/* … */}</Column>,
]
```

<sub>[↑ Back to contents](#contents)</sub>

---

### Particles

Screen-space UI particles: ambient snow and fireworks, bursts, streams that fly into a target, beams, over-life curves, smoke, sprite-sheet effects, and floating text. Add `particleHostLayer` to your layers, then call `UiParticles`.

**Setup**

```tsx
SetupUiComponentKit({ layers: [...layers, particleHostLayer, toastHostLayer] })
```

Positions are virtual-canvas pixels; `getScreenPoint(x, y)` takes 0–1 fractions. Particles are off on mobile unless you call `particleHostLayer.setMobileEnabled(true)`. Every option: [docs/components.md#particles](docs/components.md#particles).

#### Ambient

Timed snowfall and screen-wide celebrations.

[![Snow, blizzard, fireworks and confetti](docs/media/particles_ambient.gif)](docs/media/particles_ambient.mp4)

```tsx
UiParticles.snow({ duration: 6 })                                        // gentle snowfall
UiParticles.snow({ duration: 4, rate: 60, size: { min: 10, max: 22 } }) // blizzard
UiParticles.fireworks(5, 2)                                              // five shells over two seconds
UiParticles.confetti()                                                   // two cannons from the bottom corners
UiParticles.confetti(getScreenPoint(0.5, 1))                             // one cannon, bottom centre
```

#### Bursts

One-off bursts from a point, plus raw bursts for your own shapes.

[![Starburst, explosion, firework and even ring](docs/media/particles_bursts.gif)](docs/media/particles_bursts.mp4)

```tsx
UiParticles.starburst(origin)   // cone up, rains down
UiParticles.explosion(origin)   // 360° blast
UiParticles.firework()          // rocket with a spark trail, then an even ring
UiParticles.burst({ origin, count: 20, even: true, gravity: 0, drag: 2.5, uvs: atlasParticles.uv.starburst5 })
```

#### Streams

Particles that travel from one point to another, for "collect" effects such as coins into a wallet or XP into a bar. Steered streams launch in a direction, then home in; path streams follow a fixed arc with a fixed flight time.

[![Steered, steer and pop, swarm and path arc streams](docs/media/particles_streams.gif)](docs/media/particles_streams.mp4)

```tsx
UiParticles.steered({ from: origin, to: wallet, aimDeg: 45, onArrive: () => addCoin() })
UiParticles.stream({ from: origin, to: wallet, duration: 0.85 })
```

#### Beams

`UiBeam` draws a textured line between two points at any angle from a single UI entity. Tapers, caps and glow come from the texture: `taper`, `laser`, `comet` and an animated `lightning`. Draw it inside a full-screen layer to use screen pixels.

[![Beam styles, widths, sweep, fan and one-shots](docs/media/particles_beams.gif)](docs/media/particles_beams.mp4)

```tsx
<UiBeam id="laser" from={origin} to={target} style="laser" thickness={32} color={Color4.Red()} />
<UiBeam id="zap" from={origin} to={target} style="lightning" thickness={96} />
<UiBeam id="core" from={origin} to={target} style="laser" thickness={14} />  // thinner white beam on top for a hot core
```

Details: [docs/components.md#beams](docs/components.md#beams).

#### Curves

Change size, colour, opacity, speed and spin over a particle's life: a constant, start and end with easing, keyframes, or a function.

[![Keyframed size, rainbow colour, ease out, spin down and function curves](docs/media/particles_curves.gif)](docs/media/particles_curves.mp4)

```tsx
UiParticles.burst({
	origin,
	sizeOverLife   : [[0, 0], [0.5, 1], [0.8, 0.2], [1, 0]],
	colorOverLife  : [[0, red], [0.33, yellow], [0.67, blue], [1, violet]],
	speedOverLife  : { start: 1, end: 0, easing: 'easeOutQuad' },
	spinOverLife   : { start: 6, end: 0 },
	opacityOverLife: (t) => 1 - t * t,
})
```

#### Smoke

Puffs and plumes using the `smoke` sprite, or an icon-font cloud glyph.

[![Smoke puff, plume and glyph puff](docs/media/particles_smoke.gif)](docs/media/particles_smoke.mp4)

```tsx
UiParticles.smoke(origin)                                 // one puff
UiParticles.smoke(origin, { duration: 4 })                // plume
UiParticles.smoke(origin, { gameIcon: 'fluffy-cloud' })   // glyph clouds
```

#### Sprite sheets

Particles that play an animated sheet from `spriteSheets`: one-shot effects, or bursts where every particle plays or loops a sheet.

[![Explosion, impact, energy, ground blast, debris, feathers, dust, stomp and splat](docs/media/particles_spriteSheets.gif)](docs/media/particles_spriteSheets.mp4)

```tsx
UiParticles.effect(spriteSheets.explosionAerial, origin, { size: 320 })   // plays once
UiParticles.debris(origin)                                                // tumbling rubble
UiParticles.feathers(origin)                                              // fluttering feathers
UiParticles.burst({ origin, count: 6, sheet: spriteSheets.dustPuff, sizeOverLife: 1 })
```

#### Text and glyphs

Floating score text, bonus call-outs and icon glyphs.

[![Pop-up, stacked pop-up, spit out, fly-through and rising glyphs](docs/media/particles_text_glyphs.gif)](docs/media/particles_text_glyphs.mp4)

```tsx
UiParticles.popup('+50', origin)                          // pops in, rises, fades
UiParticles.spit('+10', origin)                           // shoots up, hangs, drops off the screen
UiParticles.flyby('STRIKE!', getScreenCenter(), { from: 'left' })  // flies in, pulses, holds, zooms off
UiParticles.text({ origin, gameIcon: 'hearts', vy: -200, swayAmp: 30 })
```

<sub>[↑ Back to contents](#contents)</sub>

---

## Example layouts

Ready-made UI patterns built from the kit's components. This section will grow as more layouts are added.

### Scoreboard / leaderboard

The current list layout demonstrates a scoreboard or leaderboard built from reusable rows and text elements.

![Scoreboard / leaderboard layout](docs/media/layout_list.png)

### Game status / round timer

A game HUD layout that combines round status and a timer.

![Game status / round timer layout](docs/media/duck-overview.gif)

### Match summary

End-of-match screen: result banner, stat tiles, an MVP card, rewards, an animated XP bar, team K/D/A rows and Play again / Leave actions.

![Match summary layout](docs/media/layout-matchSummary.gif)

### Settings menu

Tabbed settings: volume range sliders, toggles, segmented pickers for particle level and light / dark theme, and a dropdown, with reset / apply actions. Only settings a scene can control itself.

![Settings menu layout](docs/media/layout-settings.gif)

### Hotbars / abilities

Status bars, a selectable 8-slot item hotbar with stack counts and cooldown sweeps, an ability bar, and key prompts.

![Hotbars / abilities layout](docs/media/hotbars.gif)

### Loading screen

Full-screen loading screen with progress and tips.

![Loading screen layout](docs/media/layout-loadingScreen.gif)

### Dialogues

![Dialogue box stepping through each variant](docs/media/layout-dialogues.gif)

Bottom-of-screen dialogue box: speaker portrait on the left (`cols={3}`), text beside it, Continue at the bottom right. The demo plays a short conversation covering each variant: flipped (portrait right, for the other side of a conversation), auto-advancing (no button), confirm (Accept / Decline), choice (A / B / C rows via `ChoiceList`) and narrator (no portrait). Source: `src/exampleThemes/showcase/layers/layouts/demo.dialogues.layer.tsx`.

### Modal

![Modal with a dimming backdrop](docs/media/layout-modal.gif)

Title, body and footer actions over an optional dimming `Backdrop`. Clicking the backdrop closes it. Source: `src/exampleThemes/showcase/layers/layouts/demo.modal.layer.tsx`.

## License & credits

The package is **MIT**. Third-party art is credited separately:

- **[Font Awesome Free](https://fontawesome.com)** — `<FontAwesome icon="…" />` + TTFs under `assets/fonts/` (SIL OFL 1.1; see [docs/licensing.md](docs/licensing.md)). Deprecated PNG subset: `atlasIconsFontAwesome`.
- **[game-icons.net](https://game-icons.net)** — `<GameIcon icon="…" />` + `assets/fonts/duck-game-icons.ttf` (CC BY 3.0 — **credit required** in your scene; see [docs/game-icons.md](docs/game-icons.md)).
- **[CraftPix.net](https://craftpix.net)** — some showcase demo sprite sheets (not npm stock textures).

Full notes: [docs/licensing.md](docs/licensing.md).

## This repo as a demo scene

This GitHub repo is also a runnable Decentraland scene. Local demos live under `src/exampleThemes/` (showcase kitchen-sink). Switch the active bundle in `src/index.ts`.

The **npm package** only ships `src/ui-component-kit`, stock assets, and the CLI — not the example themes.

```bash
npm start
```

## Agent guidance

When creating or changing UI with this kit:

- [`.cursor/skills/ui-component-kit/SKILL.md`](.cursor/skills/ui-component-kit/SKILL.md)
- [`.cursor/rules/ui-component-kit.mdc`](.cursor/rules/ui-component-kit.mdc)
- [`.cursor/rules/relative-imports.mdc`](.cursor/rules/relative-imports.mdc)
- After an install or upgrade: [docs/manual-install.md](docs/manual-install.md) and [docs/upgrade-caveats.md](docs/upgrade-caveats.md)
