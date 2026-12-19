# soru.ai | Motion reference

Use only the [five Markdown guides](DEMO_UI.md) and eight sticker PNGs. The original code, other assets and server are unavailable. Any screenshots are optional. Times below are elapsed milliseconds. Frame boundaries may round up to the next repaint.

## Wordmark and impact

Keep the final heading in layout at opacity 0 and overlay the decorative word at the same baseline. The word is centered, weight 400. Keep the widths of unrevealed letters reserved with visibility. The letters B, e and a use the interface font. The y and z are two filled SVG paths occupying one .94em slot, height .73em, inline margins .025em and −.025em. The SVG measures .94em square with a 240×240 viewBox. Keep overflow visible.

| Time from first animation frame | What the user sees |
|---|---|
| 0–300 | A zero-width baseline caret .83em tall advances one letter every 60ms. Reveal B, e, y, z, a. At the y position, offset the caret −.45em from the slot end. |
| 300–1300 | Full **Beyza**, no caret, held for 1000ms after the last letter. |
| 1300–1770 | Launch upward with a power of 2.5 on the ease-out. The y and z fly forward and morph continuously. B, e and a react slightly and settle. |
| 1770–2390 | Reverse at the apex without a hold. Use cubic ease-in for the fall, starting gently and gaining speed rapidly near the screen edge. The two sparkles continue toward the viewer. Start blurring out the remaining letters at the apex. |
| 1940–2420 | **Bugün ne öğrenelim?** resolves into focus. The falling SVG stays sharp apart from velocity blur. |
| Around 2390 | Center of the falling mark reaches the bottom. Trigger the light slightly earlier, when its lower edge arrives. Continue until the trailing edge leaves the viewport. |
| First contact + 0–3000 | Pink-orange bloom rises from the bottom, starts fading 1500ms after impact and disappears at 3000ms. |

### Geometry and velocity

The caret is a zero-width inline box translated down .04em. Draw a vertical bar in the current text color, width `max(1.5px,.045em)` and radius 2px. Put it before B at time zero, after B at 60ms, after e at 120ms, after the partial pair at 180ms, and after the whole pair at 240ms. Hide it at 300ms. Keep the decorative word and bloom hidden from screen readers.

Use these two closed clockwise contours in the shared 240 × 240 drawing space. Row 0 is the starting point. Each following row supplies one cubic Bézier section. A two-number row gives an endpoint. Its first control is the previous endpoint and its second control is the new endpoint. Six numbers give two controls and an endpoint in x,y order.

| Section | y | z |
|---|---|---|
| 0 | 2, 55 | 229, 55 |
| 1 | 25, 55 | 229, 70 |
| 2 | 61, 160 | 156, 168 |
| 3 | 97, 55 | 229, 168 |
| 4 | 119, 55 | 229, 186 |
| 5 | 67, 191 | 182, 186 |
| 6 | 59, 213, 53, 226, 39, 233 | 131, 186 |
| 7 | 31, 237, 18, 239, 6, 235 | 131, 171 |
| 8 | 6, 217 | 204, 73 |
| 9 | 25, 221, 34, 218, 42, 200 | 133, 73 |
| 10 | 50, 182 | 133, 55 |
| 11 | 26, 118 | 181, 55 |
| 12 | 2, 55 | 229, 55 |

Morph y to the small sparkle at (60,60) with radius 51.5 and z to the large one at (150,150) with radius 81.5. For each target start at normalized (−.2,−.86). The first quarter has these three cubic sections.

| First control | Second control | Endpoint |
|---|---|---|
| −.125, −1.047 | .125, −1.047 | .2, −.86 |
| .31, −.6 | .32, −.47 | .39, −.39 |
| .47, −.32 | .6, −.31 | .86, −.2 |

Append these same three sections rotated 90°, 180° and 270° about zero, in that order. One quarter turn maps (x,y) to (−y,x). Only the initial start point is needed. Multiply each target coordinate by the corresponding radius and add its center coordinate. Both letter and target now have 37 points. At every frame draw each point at `letter + shape × (target − letter)`, including controls. Close each path, fill both with the same gradient at stops 0, .5, 1 and no stroke. Apply the shared blur in a filter region starting at −25%, −50% with dimensions 150% × 200%. Keep both paths visible during flight.

At launch measure the slot width S, center X and vertical center O (top + S/2). Give the SVG fixed positioning at the slot's original top and left. Recalculate on resize. Use a single requestAnimationFrame clock for the entire arc. Let t be milliseconds since launch, H the viewport height. The following is pseudocode.

```text
up       = min(1, t / 470)
down     = max(0, (t - 470) / 620)
rise     = min(2.5 * S, .15 * H)
distance = H - O + rise
offset   = -rise * (1 - (1 - up)^2.5) + distance * down^3
flight   = min(1, t / 1090)
depth    = .68 * (1 - (1 - flight)^2)
radius   = S / (2 * (1 - depth))
shape    = up^2 * (3 - 2 * up)
speed    = 2.5 * rise * (1 - up)^1.5 / 470 + 3 * distance * down^2 / 620
blurY    = min(10, speed * 420 / radius)
nudge    = .11em * min(1, t / 85) * max(0, 1 - t / 455)^2
```

Here `^` means exponentiation (JavaScript `**`). Use these vertical motion checkpoints to reproduce the feel. At 235ms after launch, 82.32% of the rise is complete. At 470ms, vertical speed reaches zero for an instant while depth continues changing. At 780ms only 12.5% of the fall is complete. The last quarter of the fall covers 57.81% of the distance. Use the velocity formula above for blur. Only depth uses quadratic ease-out.

- Apply `translateY(offset px) perspective(640px) translateZ(depth × 640px)` in that order. The projected size approaches 3.125 times the original. Leave `down` unbounded. Trigger impact once on descent when `O + offset + radius >= H`. Stop once `down >= 1` and `O + offset - 1.3 × radius >= H`.
- Use `feGaussianBlur` with standard deviations 0 and blurY. Blend the three gradient stops in sRGB by shape from the theme's red, midpoint and pink toward `#ff213c`, `#ff602b` and `#ffa01b`. The gradient runs from (5,50) to (232,190). Move Be by (−.45, −.8) × nudge, a by (.55, −1) × nudge.
- At the apex fade only Be and a to 0 with .19em blur over 340ms ease-in. Start the heading 170ms later at opacity 0 with .22em blur, ending at opacity 1 and zero blur over 480ms ease-out.
- At X, bottom 0, center a fixed, bottom-origin light using horizontal translation −50%, width `min(112vw,1200px)`, height `min(42dvh,440px)`. Draw three radial ellipses in this front-to-back order, fading from the named color to transparent at the edge.

  | Radii | Center | Color |
  |---|---|---|
  | 23%, 22% | 50%, 104% | `#ffd49cd9` |
  | 36%, 82% | 58%, 112% | `#ff7825b0` |
  | 42%, 94% | 43%, 112% | `#ff246e9c` |

  Scale with ease-out for the first segment, then ease-in-out. Scale from (.35,.15) at zero opacity to (1,1) at full opacity by 10.5% (315ms), hold to 50% (1500ms), then fade to transparent at (1.12,.85) by 100% (3000ms). Remove the glow on animation end. Cancel the frame and resize listener on unmount.

## Ambient scene

The background runs at the same time as the intro. Use `glow-drift` over 24s ease-in-out infinitely. Preserve the five ellipses, color stops and layer order from the [background measurements](DEMO_VISUALS.md#background-artwork). Effective dark layer height is 200% and background size is 100% 50%.

| Key | Scale | Translation | Background position | Blur and hue |
|---|---|---|---|---|
| 0% | 1 | −2%, 1% | 8% 30% | 22px, −16° |
| 28% | 1.08 | 2%, −1% | 42% 65% | 26px, 8° |
| 63% | 1.03 | −1.5%, 2% | 83% 40% | 24px, 20° |
| 100% | 1.1 | 1.5%, −1.5% | 27% 78% | 28px, −7° |

The sticker layer is inset 10% 0 2%, or 15% 0 4% at widths up to 960px. Effective targets below include CSS overrides for the apple and notebook. All percentages are relative to the layer. Use square boxes capped at 13vh wide. At widths up to 540px multiply sticker widths by 1.22 before the cap. Use object-fit contain and drop-shadow(0 16px 12px rgba(0,0,0,.55)).

| File under public/stickers | Left | Top | Width | Rotation | Hover period |
|---|---:|---:|---:|---:|---:|
| pencil.png | 6% | 9% | 7.8% | −18° | 4.4s |
| ready-badge.png | 27% | 18% | 11.6% | −4° | 5.1s |
| tea-badge.png | 56% | 5% | 8.7% | 8° | 4.8s |
| laptop.png | 81% | 17% | 9.9% | 8° | 5.4s |
| apple.png | 0% | 52% | 7.8% | −7° | 4.6s |
| error-badge.png | 35% | 70% | 10.8% | 6° | 5.2s |
| notebook.png | 91% | 52% | 9.2% | 12° | 4.9s |
| pencil-sticker.png | 63% | 59% | 8.9% | −8° | 5.6s |

1. Fisher–Yates shuffle indices once on mount. For zero-based rank r, delay `.13r + random() × .08` seconds and run `1.25 + random() × .45` seconds, both rounded to hundredths. Each random call is independent.
2. Animate left/top from 50%/52%, transform from translate(−50%,−50%) scale(.08) rotate(0) to translate(0,0) scale(1) and the target angle. Opacity goes 0 → 1. Use cubic-bezier(.16,1,.3,1) and fill both. On the inner image after delay + duration, repeat ease-in-out from neutral to −8px Y and +1.5° at halfway and back.
3. On a mode click from home, reshuffle and start falling immediately from each current computed transform and opacity. Append x drift of ±75px, y distance `(innerHeight + max(0, -stageTop) + 160) / zoom`, and spin of ±19°. Use zoom 1 at normal CSS scale and measure stageTop from the stage bounding rectangle. Fade to 0. Delay `42r + random() × 24` ms, duration `500 + random() × 80` ms, cubic-bezier(.55,.05,.8,.2), fill forwards. All eight finish within 898ms. Cancel on return and reapply spread on the next frame.

## Sidebar motion

Keep the two side panels mounted at their full widths. Animate opening and closing over 380ms with `cubic-bezier(.22,.68,.25,1)`. Reverse from the current position on interruption. Keep the panels visible throughout their slide, disable pointer interaction as soon as closing begins and hide them from view and keyboard navigation at rest. Initial page load should show the correct state immediately.

- **Above 960px** both panels start open. For Kaynaklar animate the left margin from 0 to the negative sum of the full panel width and the column gap. For Kısayollar animate the right margin by the same amount. Reverse to reopen. The clipped outer shell hides the departing panels while the flexible center resizes on every frame. Keep the panel contents at their original width so labels stay stable. Each matching reopen button fades in on collapse and out on expansion over 180ms ease.
- **At 960px and below** keep the main column stationary and both openers available. Start with both drawers hidden. Slide the left drawer from −(100% of its width + 8px) to zero and the right drawer from +(100% + 8px) to zero. Reverse to dismiss. Fade the full-shell `#0007` veil between opacity 0 and 1 over 180ms ease. Only the active drawer sits above the veil.
- **Reduced motion** applies to the slides and fades. Switch states immediately without waiting for animation events. Toggling either panel must not reset the home intro, lesson or reward timer.

## Daily reward exit

Use the `available → claimed → hidden` states. Start the clock on claim. The balance increases immediately. The confirmation stays in the header while the timer runs, including when switching activities.

| Time after claim | Header behavior |
|---|---|
| 0–3000ms | Keep **+10 kredi alındı** disabled, sharp and fully visible. |
| 3000–3360ms | Fade the gift from opacity 1 to 0 and blur from 0 to 10px together with ease-out. Keep the other controls in place. |
| 3360–3900ms | Keep the gift invisible. Ease the theme and credit controls together to the center of the main column with `cubic-bezier(.42,0,.58,1)`. Preserve their size and mutual gap. |
| 3900ms | Remove the gift from the DOM. The centered pair must stay in place. |

At 3000ms measure the confirmation's rendered width plus the header's computed column gap. Animate the gift's right margin from zero to the negative of that sum during the final 540ms. The centered flex row moves the pair by half the released space. The Web Animations timeline lasts 900ms with keyframe offsets 0, .4 and 1 and forwards fill. Clear the timeout and cancel the animation on cleanup. With reduced motion, keep the three-second confirmation and remove it immediately afterward. A saved claim from today starts hidden with no replay.

## Mode, cards and completion

- In parallel with falling, fade home children to 0 and move up 8px over 420ms ease-out. Fade thinking in from 8px below over 420ms ease-in-out. Retire home on animation end. Pulse the sparkle from .78 to 1 opacity every 800ms, alternating infinitely. The seven-second subject timer starts at the click.
- For each card, the stage is `clamp(295px,39vh,440px)` high with perspective 1500px. The outer tilt wrapper uses perspective 1500px and preserved 3D. Normalize pointer x/y in the wrapper bounds to [−1,1]. Rotate X by −2.8° × y and Y by +2.8° × x over 3.6s cubic-bezier(.22,.45,.35,1). Bottom right recedes. Return to neutral on leave.
- Within tilt, animate the button from opacity 0, Y +22px and scale .985 to natural over 700ms cubic-bezier(.2,.8,.25,1). Its perspective is 1400px. A separate inner wrapper rotates Y by 180° over 900ms cubic-bezier(.22,.8,.25,1). Hide back faces and pre-rotate the answer 180°. Preserve separate transforms for arrival, tilt and flip.
- On completion show **Beyza düşünüyor** and two skeleton bars for 3000ms. Widths 100% and 62%, height .66em, gap .84em, opacity .24. Sweep a 105° highlight at 240% background width from 100% to −70% twice with 1500ms ease-in-out. Reserve at least 3em in the status region.
- Then show exactly `AI overview demo text is happening in this screen`. Split on spaces. Word i starts after 120i ms with 200ms ease-out backwards. Opacity increases from 0 to 1 while both shadows (6px currentColor and 16px `#ff569dcc`) reach zero together. Body text inherits the theme color. Cancel the timer on unmount.
- With reduced motion, show the final heading immediately and omit the wordmark and bloom. Use instant scrolling, zero CSS animation delays, one iteration and .01ms animation and transition durations. The demo's JS waiting periods and Web Animations sticker fall are separate from this CSS override.
