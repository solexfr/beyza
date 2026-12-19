# soru.ai | Visual measurements and vector drawings

Use only the [five Markdown guides](DEMO_UI.md) and eight sticker PNGs. No source files, other assets or services are available. Screenshots are optional. The [UI guide](DEMO_UI.md) defines the overall layout, theme tokens, typography and responsive rules. Apply these details alongside it. All lengths without units are CSS pixels unless they describe SVG coordinates. Four-sided measurements run clockwise from the top.

## Layer and layout order

1. A zero-margin body contains one viewport shell. Use system font rendering with antialiasing on WebKit, matching color scheme for native controls, hidden horizontal overflow and smooth scrolling. The shell clips its own overflow. The backdrop covers the whole shell behind both panels.
2. Inside that isolated shell, put the color field at z −2, vignette at −1, then the left panel, flexible main area and right panel in one row. Closed desktop panels leave no gap. Follow the [sidebar motion](DEMO_MOTION.md#sidebar-motion) for desktop and mobile. The side panels are opaque and never shrink.
3. The relative main area contains a full-size absolute stage. Inside it put the pointer-transparent sticker layer at 2 and the independently scrollable flex content at 3. Its single study grid uses auto margins on all sides so tall content can scroll from its top. Center text, allow arbitrary word breaks, and use a single track with a zero minimum. The heading sits in its own relative layer at 1 inside the grid. Only one active screen occupies the grid except during the home exit.
4. Place the rewards strip at 4 and the panel openers at 5 relative to the main area. Topic settings float at 6 within the form. Mobile veil and drawers cover the shell at 9 and 10. Use a native modal for notes.

At 1519 × 922, both panels open, expect shell left inset 9.87, panel width 375.19, column gap 31.90, main width 685.07 and study width about 630.26. Each mode pill is 82.98 high. At 390 × 844, expect main width 374 and study width 359.04. Allow subpixel rounding. Center the study group in the padded content box, including the heading margin.

## Background artwork

At top left draw a full-width field twice the shell height. Compose these radial gradients front to back. Each starts at the listed RGBA color and reaches transparent at 100% of the ellipse. All radii and centers are percentages of the gradient tile in x,y order.

| Radii | Center | Dark RGBA | Light RGBA |
|---|---|---|---|
| 34%, 31% | 25%, 43% | 102,8,25,.75 | 255,166,177,.48 |
| 34%, 34% | 44%, 40% | 127,47,11,.62 | 255,206,153,.47 |
| 37%, 37% | 48%, 59% | 110,104,0,.60 | 229,222,151,.48 |
| 34%, 35% | 70%, 67% | 0,87,70,.58 | 154,219,205,.48 |
| 34%, 31% | 82%, 46% | 0,38,88,.66 | 160,190,243,.48 |

Dark uses base `#090a0c`, tile size 100% × 50% and vertical repetition. Light uses `#f4f5f9` with the gradient at its default size, the full field, and normal repeat. Animate the field with the [drift keyframes](DEMO_MOTION.md#ambient-scene). Above it draw a stationary shell-size centered ellipse to the farthest corner, transparent through 35%, ending at `#0006` in dark or `#fff6` in light.

## Shared controls and panels

Use native buttons with centered flex alignment and a 10px gap by default. Reset form control padding, border and background, inherit text color and font, keep SVGs from shrinking. Use a pointer cursor on enabled buttons. Keyboard focus adds a 2px accent outline with 2px offset to buttons, textareas and selects. Give the whole topic form an inset 2px accent ring on focus within. Use the same ring for the active drop target.

| Element | Measurement and treatment |
|---|---|
| Side panels | Column flex, thin scrollbar. Header aligns center, space between, horizontal padding 4.5%, toggle 32 × 32. Reopeners sit at top 0, flush left or right with 6px 10px padding and 14px type. |
| Source actions | Two equal grid columns, gap `clamp(7px,.7vw,12px)`, tile background, radius 28, hover token on hover. Source actions have top margin `clamp(10px,2.35vh,28px)` and bottom margin 10, height `clamp(42px,5.3vh,54px)` per button. |
| Shortcut list | Use one unbulleted column with 6px top margin, no padding or row gaps. Full-width transparent rows use minimum height `clamp(46px,5.8vh,60px)`, padding 6px 4.5%, left-aligned type `clamp(15px,1.14vw,18px)` and 14px between icon and label. On hover use the hover color and 14px radius. Keep the same layout in mobile drawers. Follow the [shortcut order and colors](DEMO_UI.md#icons-and-shortcuts). |
| Empty panel | Flex to occupy remaining space, minimum fit-content, vertically and horizontally centered column. Use 24px 3px padding, centered secondary color text at .97em, line height 1.5 on left and 1.4 on right. Strong line weight 550 with 5px top margin. Paragraph margins 3px vertically. Inline source link underlined. |
| File list | Unbulleted, no padding. Each row uses the tile color, 28px radius, 12px padding, 6px bottom margin, .88em type, flex with center alignment and 7px gap. Filename takes remaining space and breaks anywhere. |
| Note modal | Center, panel background, no border, 26px radius, width `min(420px,90vw)`, 20px padding, `#0007` behind. Place the two action buttons in the same grid as source actions. All textareas fill width, minimum height 160, padding 14, radius 16, tile background and vertical resize. |
| Rewards | Each pill uses panel color, radius 40, horizontal padding 1.05em and .65em icon gap. Single unbroken line. The theme switch is a square as wide as the strip height with zero padding. Gift text and icon are white. Enabled buttons brighten to 1.17 on hover. At ≤540px pill padding is .8em on each side. |

## Study surfaces

For normal glass use the [125° gradients, borders and blur](DEMO_UI.md#visual-language). In dark mode stack `0 12px 42px #0004`, `inset 0 1px #fff3` and `inset 0 -1px #ffffff0e`. In light stack `0 12px 38px #2d34431c` and `inset 0 1px #ffffffde`. Keep these translucent surfaces above the moving artwork. Use the browser's normal heading, paragraph, list and small-text metrics unless overridden below or in the UI guide.

| Element | Measurements and treatment |
|---|---|
| Topic row | Left sliders, flexible single-line input with zero minimum width, no separate outline, secondary placeholder, right circular up arrow of width `clamp(39px,5.3vh,52px)`. Disabled arrow uses hover background and secondary ink. |
| Settings | Left 0, bottom 50%, translate down 50% of own height. Panel background, radius 26, shadow `0 6px 35px #0004`, padding 12, width `min(340px,100%)`, max height 45dvh, scroll vertically, .9em type. Buttons full width, left aligned, radius 16, padding 10px 14px, hover token. Model name takes remaining space. Section title and detail lines are blocks in secondary color, .85em. Section title has 10px margins. |
| Thinking | Centered row with 12px gap between sparkle and label. In forced colors render the gradient letters in CanvasText. |
| Navigation | Center wrapped button row with 16px gap and .86em type. Buttons and quiz choices use .7em 1.15em padding, 28px radius, panel color mixed with 14% transparent in sRGB, hover token when enabled. Study buttons other than glass options dim to .55 when disabled. |
| Result | Secondary heading 1.42em weight 500. Separate list items by 1em. Direct buttons span the full width, align left with 10px top margin. Correct and incorrect options retain opacity 1 with the specified inset rings. Other locked answers stay dim. The retry arrow follows the text with the option gap. |
| Overview | Label is an inline block at 1em, weight 650, no margins. Status body 1.42em weight 500, min-height 3em and 1em vertical margins. Paragraph margin 0. Skeleton has .42em vertical padding, bar radius 1em and a 42% current-color base. Overlay a 105° gradient transparent at 35%, current color at 50%, transparent at 65%. See [timing](DEMO_MOTION.md#mode-cards-and-completion). |

### Flashcard faces

Use the [nested motion layers](DEMO_MOTION.md#mode-cards-and-completion) at full width and height. The native button is a transparent block with no border or padding. Give both faces absolute inset zero, a 1px solid border, 28px radius, scrollable overflow, padding 24px, centered column alignment and 19px gap. Use backdrop blur 36px, saturation 1.45 and brightness 1.07. The text has max width 850px, size `clamp(20px,2vw,32px)`, weight 400, line height 1.35 and tracking −.7px. Hint size is 16px. Use the mobile overrides in the UI guide.

| Property | Dark | Light |
|---|---|---|
| Main / hint | `#f5f4f5` / `#b9b7be` | `#262b35` / `#707682` |
| Border RGBA | 255,255,255,.25 | 55,62,77,.22 |
| 145° gradient in RGBA | White .18 → white .055 at 32% → (21,21,26,.34) at 75% → white .09 | White .85 → (250,251,253,.72) at 48% → (235,238,245,.82) |
| Shadow | `0 18px 55px rgba(0,0,0,.22)` plus inset 0 1px white .18 | `0 18px 55px rgba(40,47,61,.15)` plus inset 0 1px white .95 |

## Icon geometry

Draw in a 24 × 24 coordinate space. Each path cell contains standard SVG path data. Rectangles give x, y, width, height, corner radius. Circles give center x, center y and radius. Ellipses give center x, center y and both radii. Draw all primitives in order with no fill, 1.8-unit current-color stroke, rounded joins and caps. Use a solid current-color fill and no stroke for both sparkles paths.

| Name | Primitives |
|---|---|
| coins | ellipse 12, 5, 8.5, 3<br>path `M3.5 5v14c0 4 17 4 17 0V5M3.5 10c0 4 17 4 17 0M3.5 15c0 4 17 4 17 0` |
| panel | rect 3.5, 3.5, 17, 17, 4<br>path `M8 4v16` |
| plus | path `M12 5v14M5 12h14` |
| sparkles | path `m12 2 1.7 6.3L20 10l-6.3 1.7L12 18l-1.7-6.3L4 10l6.3-1.7z`<br>path `m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z` |
| sun | circle 12, 12, 4<br>path `M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42` |
| moon | path `M20.9 13A8.5 8.5 0 0 1 11 3.1 8.6 8.6 0 1 0 20.9 13z` |
| mic | rect 9, 2, 6, 13, 3<br>path `M5 11a7 7 0 0 0 14 0M12 18v4m-4 0h8` |
| send | path `M12 19V5m-7 7 7-7 7 7` |
| file | path `M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z`<br>path `M13 2v7h7`<br>path `M8 14h8m-8 4h8` |
| check | path `m5 12 4 4L19 6` |
| close | path `m18 6-12 12M6 6l12 12` |
| sliders | path `M2 6h11m4 0h5M15 3v6M2 12h4m4 0h12M8 9v6M2 18h10m4 0h6m-8-3v6` |
| turn | path `M7 7a4 4 0 0 0 0 8h13m-5-5 5 5-5 5` |
| wand | path `m3 18 11-11 3 3L6 21zM11 10l3 3M18 2v4m-2-2h4M5 4v4M3 6h4m12 9v4m-2-2h4` |
| audio | path `M3 9v9m5-13v16m5-13v7m5-13v6m-3-3h6` |
| slides | rect 2, 4, 20, 16, 2<br>path `M7 8h10v8H7z` |
| map | rect 2, 9, 6, 6, 2<br>rect 15, 3, 6, 7, 2<br>rect 15, 14, 6, 7, 2<br>path `M8 12h4M15 6h-3v12h3` |
| report | path `M12 4H5Q2 4 2 8v10q0 3 3 3h13q3 0 3-3v-6M6 9h1m3 0h2m-6 4h1m3 0h6M6 17h1m3 0h5M18 2v7m-3.5-3.5h7` |
| cards | rect 6, 3, 15, 13, 3<br>path `m2 10 1 9q.5 3 4 2l10-2M10 7h7m-7 4h4` |
| quiz | path `M7 5q0-3 3-3h9q3 0 3 3v12H7zM2 7v14h15M12 7a2.5 2.5 0 1 1 4 2l-1.5 2m0 3h.1` |

- Use 24 × 24 by default. Panel faces left for sources, mirrored horizontally for Kısayollar. Place panel after each header title, before the left opener label and after the right opener label.
- Use plus at 29 for each source action, file at 32 in the left empty state, wand at 34 in the right empty state, file and close at default size in rows. Shortcut icons use the sizes in the UI guide.
- Use sun in dark mode, moon in light, coins for balance and sparkles for reward, each sized 1.25em. Thinking uses a default-size sparkles. The intro uses a separate [morph drawing](DEMO_MOTION.md#geometry-and-velocity).
- Use turn for mode, format and retry, sliders at 26 for settings, send for topic submission, mic for dictation and check on the active model. Keep icons decorative and name their controls from the [copy guide](DEMO_CONTENT.md).
