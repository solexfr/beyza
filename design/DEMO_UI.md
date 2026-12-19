# soru.ai | Rebuild the Beyza demo from scratch

**Handoff rule.** Assume you have only the five Markdown guides and eight sticker PNGs. You have no original project, source code, stylesheets, fonts, icon files, design tools, server, credentials or other assets. The user may supply a few screenshots. Complete every screen and interaction even if there are none. Do not ask for the original repository or depend on it.

Build **soru.ai**, a Turkish student workspace with **Beyza** as its assistant. Target the browser route `/`, document language `tr`, title `soru.ai — Bugün ne öğrenelim?` and description `soru.ai öğrenme alanı`. Keep the lowercase product spelling. The name appears in browser metadata. The home page has no extra wordmark in a corner.

## Read these five files together

| Guide | What to build from it |
|---|---|
| [DEMO_UI.md](DEMO_UI.md) | Layout, states, interactions, responsive behavior and acceptance criteria |
| [DEMO_VISUALS.md](DEMO_VISUALS.md) | Layer order, exact colors and effects, component dimensions and the full 20-icon drawing table |
| [DEMO_MOTION.md](DEMO_MOTION.md) | Motion timeline, letter outlines, sparkle geometry, equations, sticker filenames and positions |
| [DEMO_CONTENT.md](DEMO_CONTENT.md) | Screen copy, accessible labels, all demo lessons, answers, scoring and fallback behavior |
| [LLM_INTEGRATION.md](LLM_INTEGRATION.md) | Optional future connection to a subject and resource backend, separate from the local replica |

Start with a new browser project in the target environment. A DOM implementation with SVG, CSS, a frame clock and the Web Animations API is sufficient. Create your own files and state management. Identifiers such as `.glass` and `.study` in these guides name visual roles. All required geometry and behavior are specified here. Use only the supplied PNGs for stickers, preserve transparency and square bounds, and draw the remaining artwork from the numeric instructions.

Build in order. First recreate the static desktop and mobile layout in both themes. Then implement the local examples and navigation, then the timed motion. Keep the demo functional without a network, an LLM, a database or any remote fonts. When implementing file attachments, the standalone demo may simulate an accepted upload locally. Never send the user's material to an arbitrary endpoint.

### How to use optional screenshots

Treat each image as a visual reference for the state it actually shows. Use explicit user revisions first, then these specifications for interactions, dimensions, motion and screens missing from the images. Older images may contain web search, a bottom composer, or an old sidebar. Omit those. Never use an entire screenshot as the interface.

Compare at the same CSS viewport, pixel ratio, zoom, theme and animation time. A crop of the middle column is not a full viewport. Identify the edges of the main column before measuring its children. Match font metrics using the system stack below. Differences in installed fonts, browser antialiasing, backdrop sampling and randomized sticker timing can change individual pixels. Compare settled geometry separately from timing.

## Layout

`.app-shell` is a horizontal flex container at `100dvh` with isolated stacking, hidden outer overflow and padding `1.4vh .65vw 1vh`. Use border-box throughout. Keep both side panels open on a fresh desktop load.

| Region | Geometry and contents |
|---|---|
| Left | **Kaynaklar** with a panel toggle, equal-width **+ Kaynak** and **+ Not** buttons, then the centered empty state or file list. No web input, filters, reserved search space or external search action. |
| Center | Flexible `min-width:0` column. Layer the animated background under the stickers (z 2), content (3), rewards (4) and panel reopen controls (5). The header is centered over this column. The title and buttons sit together in the middle. No persistent composer or bottom dashboard. |
| Right | **Kısayollar** with a mirrored panel toggle, a single vertical list of six shortcuts, then the centered wand empty state. |
| Each panel | Width `min(24.7vw,410px)`, radius `clamp(28px,3vw,48px)`, padding `clamp(10px,.8vw,16px)`, independent vertical scroll, gap to center `clamp(16px,2.1vw,42px)`. Header min height `clamp(44px,5.3vh,60px)`. |
| Study area | Absolute inset 0, scrollable, padding `76px 4% 52px`. Center the single-column grid with auto margins, width `min(100%,850px)`, gap `clamp(14px,2.25vh,26px)`. |
| Header | Top 4px. Center the round sun/moon switch, coin stack with **750 kredi**, and blue `#384ac5` sparkles button **Günlük ödül**, in that order. Height 2.55em, type `clamp(14px,1.2vw,20px)` and gap `clamp(8px,1vw,18px)`. After the reward exits, center the switch and balance as a pair. |

Both panels [slide in and out](DEMO_MOTION.md#sidebar-motion). Preserve the active lesson, attachments and scroll positions while toggling panels.

At 960px and below show **Kaynaklar** and **Kısayollar** openers above rewards, move rewards to top 40px, and use drawers of width `min(370px,94vw)` at 8px from the sides over a `#0007` veil. Only one drawer opens at once. Close by veil, toggle or Escape. Use `12px 16px` shell padding and `100px 2% 38px` content padding. At 540px and below use 8px shell padding, 13px rewards, 6px gap, 16px card padding and 14px hints. At heights up to 550px use 24px title, 9px grid gap, 48px minimum mode and subject controls, and 12px content bottom padding. Preserve the cascade when multiple conditions apply.

## Visual language

Use `Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` at weight 400. Shell size `clamp(15px,1.32vw,21px)` with tracking `-.025em`. The heading is `clamp(28px,3.05vw,52px)`, tracking `-.045em`, weight 400, extra 1.3vh bottom space. At 540px use `clamp(26px,7.2vw,36px)`.

| Token | Dark default | Light |
|---|---|---|
| Page / text | `#08090b` / `#f5f4f5` | `#f2f4f8` / `#20232a` |
| Panel / tile | `#202020` / `#171717` | `#f6f7fa` / `#fff` |
| Secondary / hover / focus | `#aaa` / `#303033` / `#93b2ff` | `#606673` / `#e7eaf1` / `#3656a2` |
| “yz” in “Beyza düşünüyor” | 105° `#ff7169` → `#ff77bc` | 105° `#c92736` → `#bd166d` |

Apply the “yz” gradient only to the middle two letters. The rest is white or `#20232a`. Build the gradient stack and vignette from the [visual measurements](DEMO_VISUALS.md).

Use `.glass` on mode and format buttons, topic entry and results. It samples the scene behind it with both prefixed and standard `backdrop-filter:blur(36px) saturate(1.55) brightness(1.08)`. Avoid an intervening opaque layer or ancestor filter that cuts off the backdrop. Use the exact shadow stacks in the visual guide.

- Dark glass uses a 125° gradient through `#ffffff21`, `#ffffff0c 28%`, `#14141b48 72%` and `#ffffff13`, with an 18% white 1px border.
- Light glass uses 125° through `#ffffffb8`, `#ffffff70 40%`, `#f1f3f996 78%` and `#ffffffa0` with border `#373e4d30`.
- Mode and format controls use radius 60px, minimum height `clamp(60px,9vh,92px)`, padding `6px 6%`, gap 14px, label left and `turn` icon right. Hover lifts 2px with a `#ffffff14` tint over 220ms ease. Topic form uses 3% right padding and a circular `#3953c2` arrow.
- Results use 32px corners, left alignment, `clamp(18px,3vw,40px)` padding, `clamp(16px,1.2vw,21px)` text and line height 1.5. Correct and incorrect choices use 2px inset rings `#32b582` and `#dc6363`. Flashcard faces have separate 145° glass rules in the visual guide.

## Icons and shortcuts

Construct each icon from the [drawing table](DEMO_VISUALS.md#icon-geometry) in a 24×24 viewBox, default size 24, `currentColor` strokes of width 1.8, round caps and joins, and preserve individual fill and stroke overrides. Decorative SVGs are hidden from assistive technology. Keep the accessible names on buttons. The animated Beyza symbol has its own geometry.

Use this top-to-bottom order on desktop and in the mobile drawer. Each list item contains one full-width button with its icon on the left.

| Label | Icon | Color |
|---|---|---|
| Sesli özet | audio | `#799cff` |
| Sunum | slides | `#f47aba` |
| Zihin haritası | map | `#a582ff` |
| Raporlar | report | `#ff789f` |
| Bilgi kartları | cards | `#ffda63` |
| Test | quiz | `#66dbfa` |

Keep 27px icons with CSS width `clamp(21px,1.8vw,28px)` and brightness .68 in light mode.

## State and interactions

1. On load, run the intro once and spread the stickers in parallel. After the intro, center **Bugün ne öğrenelim?** above **Öğrenme modu** and **Değerlendirme modu**. Both buttons work during the intro.
2. Either selection starts the thinking transition immediately. After seven seconds show the mode or shortcut, then **Hangi konuyu öğrenelim?** or **Hangi konuda test hazırlayalım?** with an autofocused **Konu adını yazın** input. Trim whitespace, limit to 100 characters, disable empty submissions and accept Enter or the up arrow.
3. The sliders button opens **Konu ayarları**. Include **Sesle yaz** / **Dinlemeyi durdur** and the four rows under **Yapay zekâ modeli**. Use `SpeechRecognition` or `webkitSpeechRecognition` with `tr-TR`, final results only, and append the transcript. Use the status messages in [the copy guide](DEMO_CONTENT.md). Show a check on the selected row. Model choice is local UI state only. Escape and outside clicks close settings.
4. Learning shows the subject followed by **Bilgi kartları**, **Özet**, **Önemli noktalar**. Render one flippable card with counter and **Önceki** / **Sonraki** / **Başa dön**, a summary paragraph, or a list of bold questions and answers. Reset flip and tilt on item changes. Preserve the native button, accessible pressed state and hidden reverse face.
5. Assessment goes directly from subject to the test. Use the ordered Turkish topic matching rules in [the content guide](DEMO_CONTENT.md). Try `Kesirler`, `Fotosentez`, `Matematik`, `Hücre`, `Gezegenler` or `Osmanlı`. Each row is `[front, back, ...wrong]`. For multiple choice, insert the correct answer at `(index + 1) % (wrong.length + 1)`, lock after one choice, show the correct answer and increment score once on success. Use **Sonraki soru** then **Sonucu gör**. Unmatched topics have three open prompts. Require a written response before showing the rubric, then offer **Bildim** or **Tekrar çalışmalıyım**. Only **Bildim** increments the self-assessed score.
6. Finish with **Beyza düşünüyor**, the skeleton, the exact English demo sentence and **Tekrar çöz**. Score remains in `data-score`. Retry resets the attempt. **Konuyu değiştir** returns to the subject input, **Seçeneklere dön** returns to formats, and **Ana sayfa** clears the topic and restores the stickers. Returning home skips the intro. Cancel pending timers and dictation when navigating away.
7. In **Kısayollar**, **Test** starts assessment. **Bilgi kartları** and **Raporlar** go through subject entry to cards and summary respectively. **Sesli özet**, **Sunum** and **Zihin haritası** lead to the learning selector after subject entry. The output list below the shortcuts is a placeholder.
8. **Kaynak** and the inline **kaynak ekleyin** use the hidden multiple file input. The whole left panel accepts drops with a focus-colored inset outline. **Not** opens a modal with **İptal** / **Kaydet** and converts nonblank text to a plain text File named `Not N.txt` where N is the attachment count plus one. Show each file with a removable row. Count notes toward the limit of ten files, each at most 20 MiB. Preserve PDF, PNG, JPEG, TXT and Markdown MIME checks. Keep files through mode changes. Their contents do not affect the local lesson.
9. Theme uses `soru-theme` and `html[data-theme]`. Load the balance from `soru-demo-reward` with `{date, credits}`. A claim adds ten immediately, announces the new balance politely, saves the local date via `toDateString()`, disables the button and displays **+10 kredi alındı** for three seconds. Follow the [daily reward exit](DEMO_MOTION.md#daily-reward-exit) to blur and fade the confirmation, then recenter the pair. Keep this state across mode changes. On load with today's saved date, omit the gift and skip the exit animation. On a different date restore the gift and keep the saved balance. Both controls still work in memory without storage.

| Model title | Secondary line |
|---|---|
| Otomatik | Uygun modeli seçer |
| OpenAI | GPT-5 |
| Anthropic | Sonnet 5.5 |
| Google | Gemini 3.1 Pro |

## Visual acceptance pass for the recreating agent

- Compare a fresh dark and saved light session at 1519×922 and 390×844, then resize across 960, 540px and 550px height. Collapse and reopen each desktop panel, then both. Verify the center resizes smoothly and fills the available space. Check the single mobile drawer, including closing with Escape or the veil.
- Compare the initial typing, full word, apex, edge glow and settled heading. Read the exact checkpoints in the motion guide. The mode controls must stay still through the intro. Confirm actual blur with a sticker crossing behind glass.
- Try both modes, all six shortcuts, card tilt and flip, a wrong and correct answer, an unknown topic, retry, and an early return home during thinking. Verify that no obsolete timer changes the new screen.
- Add a note, drop a PDF, remove one file, and reopen the panel. No search field or empty gap should remain. Verify keyboard access, narrow screens, and reduced motion.
