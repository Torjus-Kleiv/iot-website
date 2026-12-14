# Reference research → buildable interaction spec

## What was actually observed

Both sites were fetched successfully. **Parsec** is inspectable: the served HTML contains
Stitches-generated CSS with exact tokens, so type sizes, colours, breakpoints and
`prefers-reduced-motion` rules below are read from source. **Lando Norris** is a Webflow
build whose visuals are driven by JS/Rive/shader assets that cannot be seen in a text
fetch; its structure (headings, image captions, section names, gallery pairs) is visible,
and the behaviour claims are corroborated by a public code breakdown (Syntax,
[this website is insane](https://www.youtube.com/watch?v=HzL65tTeANs), chapters
"Scrolling", "Animations", "Custom Drawn Animations") whose comments note dropped frames.
**Nothing was visually rendered or screenshotted** — all sizes are approximate inferences
from markup/CSS, not pixel measurements. Treat numbers as targets, not facts.

## Reference analysis

### Scroll narrative

Lando is an editorial sequence of "moments": a big type hero, dated full-bleed photo
chapters (`Qatar, 2024`), split-word statements (`ON` / `TRACK`, `OFF` / `TRACK`), then a
helmet gallery. Sticky regions hold a title while media changes underneath; a "tap to
lock" / "Back to scroll" control even pauses normal scrolling. Section identity comes
from tiny mono labels and an occasional large numeral beside a crossed-flags icon.
Rhythm: one statement + one image per screen, with generous space between.

Parsec uses one explicit sticky scrollytelling block: an outer section at `height:330vh`
containing `.sticky top-0 h-screen`. Three sub-panels are absolutely stacked; each holds 6–9
image layers with small `translateY` offsets (7.5px steps) at `scale(0.9)`, plus a text block
starting `opacity:0; translateY(50px)`. A background layer cross-fades colour with a
700 ms transition. Crucially it exposes keyboard **Previous / Next** buttons that are
parked off-screen (`left:-999rem`) until `:focus-within`, and an `aria-live` region
"Slide 1 of 3". The comparison slider above it is a `clip-path` split driven by a range
input. The hero's middle word cycles via a 700 ms `clip-path` transition.

### Typography and grid

Parsec's rem scale (site uses a 10px root): h1 6.8rem/7.2rem, h2 5.6/6.2, h3 4/5,
h4 3/3.8, body 2.2/3.6, small 1.8/3.0 — i.e. roughly **68/56/40/30/22/18 px**.
Display font Rubik, body Inter, mono Fira Mono. Content max-width **120.4rem (~1204px)**,
centred; grids go 1 col → 2 col at 640px → asymmetric 5-column at 960px. Buttons use
pill radii (5.4rem), 125 ms ease hover, inset ring shadows. Our Archivo/Space Grotesk/
IBM Plex Mono stack can mirror these ratios with fluid `clamp()`.

### Mockups, depth, grids

Parsec frames UI as layered raster cut-outs (keyboards, hands, loading bars, star/X shapes)
on flat cream/orange fields — depth comes from **stacked z-layers and tiny offsets**, not
drop shadows. Glow is restrained: a near-black `#0c0c0d` surface, a blue `#25abff` /
red `#f50049` duotone logo, one `#ffae11` accent band, soft blob images plus a
`feTurbulence` noise overlay in `mix-blend-soft-light` that is disabled under
`prefers-contrast: more`. Our plan's 1px grid, corner ticks and orange glow fit this
language if we keep glow to the hero and dashboard only.

### Navigation, indexing, progress, CTA

Parsec: skip link, pill "Try Parsec Now" CTA in the header, Radix dropdown nav with
`aria-expanded`/`aria-controls`, visible `:focus-visible` outlines, and CTAs repeated at
the end of each major block. Lando uses a minimal wordmark + small route list + a
full-screen menu with image previews. Neither shows a scroll-progress bar — that is ours
to add, per plan.

### Motion, accessibility, performance

Parsec's reduced-motion block is the model: `animation-duration:0.01ms`,
`transition-duration:0.01ms`, `scroll-behavior:auto`, plus `prefers-contrast:more`
fallbacks and visually-hidden captions describing comparison videos. Lando's weakness
is load: dropped frames are reported. Copy the *discipline*, not the payload.

## Adaptation for Office Security

### Hero at 1440×900

Header 64px sticky; 3px orange progress line pinned to the very top. Hero fills the
remaining ~836px as a 58/42 split inside a 1200px container. Left column: mono eyebrow
`BUILD 02 / OFFLINE SYSTEM`, `OFFICE SECURITY` in Archivo 900 at `clamp(3.5rem, 8vw, 8.5rem)`
with `-0.04em` tracking, then "The office is quiet. The system is watching." at 20–22px.
Below, a four-cell stat strip (`3 sensors · 1 Pi · 4 containers · 0 cloud`) with mono
numerals and 1px dividers, then one ghost CTA "Explore the system ↓". Right column: a
framed console panel on `#12150f` with corner ticks, a `SIMULATED FEED` tag in phosphor
green, `22°C`, `DOOR: CLOSED`, `BUTTON: 00:14` and a small inline SVG sparkline. A single
soft orange glow sits bottom-right of that panel; the 24px grid runs across the hero at
~3% opacity. Bottom-centre scroll cue reads `SCROLL · SENSE → PUBLISH → STORE → WATCH`.

### Section-by-section

- **00 Hero** — Keystone: the simulated status panel. Show the live-feeling state before
  any explanation.
- **Ticker** — One 56–64px marquee strip: topic names, `MQTTS :8883`, `QoS 2`, `TLS`,
  `Docker`, `MongoDB`, `Streamlit`. Keystone: `MQTTS :8883` as the pivot from story to tech.
- **01 System** — Left sticky SVG node diagram, right four tall step cards
  (SENSE → PUBLISH → STORE → WATCH), each ~80vh. Keystone: the diagram; steps are labels
  for it, not decorations.
- **02 Hardware** — Three off-white "datasheet" cards (RPi 3B, TC-74 @ `0x48`, IR beam +
  button) with real photos and mono spec rows; wiring sketch below. Keystone: the wiring
  sketch with `I²C 0x48` called out.
- **03 Pipeline** — Four code tabs, real snippets, payload JSON, QoS 2 handshake diagram.
  Keystone: the exact payload JSON.
- **04 Dashboard** — Largest framed screenshot on the page, annotated callouts, compact
  data-contract table. Keystone: the actual screenshot; it is the payoff.
- **05 Security** — "Naive vs this build" toggle, then honest gaps in `<details>` with
  severity tags. Keystone: the gaps list — honesty is the differentiator.
- **06 Build** — Copyable terminal steps, port map, requirements, next improvements.
  Keystone: the port map (`8883`, `127.0.0.1:27017`, `127.0.0.1:8501`).
- **07 Closing** — One large statement, 4-item recap, credits, back to top. Keystone:
  the closing line.

### Ten interactions (vanilla)

1. **Progress bar** — one `rAF`-throttled scroll handler sets `transform:scaleX(p)`;
   `transform-origin:left`, no transition (so it tracks exactly). Reduced motion: same
   behaviour, utility not decoration.
2. **Header active section** — `IntersectionObserver` with `rootMargin:"-45% 0px -50% 0px"`;
   toggle `.is-active`, `color 200ms ease-out`. Reduced motion: instant.
3. **Sticky system walkthrough** — observe each step card, set `data-active` on the
   matching SVG node. Node fill/stroke `400ms cubic-bezier(.22,1,.36,1)`. Reduce to
   stacked cards ≤900px or reduced motion; diagram stays static and fully readable.
4. **Scroll reveals** — `.js .reveal{opacity:0;transform:translateY(18px)}` →
   `.in{opacity:1;transform:none}`, `500ms cubic-bezier(.22,1,.36,1)`, stagger
   `--i*60ms`. Reduced motion: opacity 1, transform none, no transition. Content is
   visible when JS is absent — never set hiding styles outside `.js`.
5. **Ticker marquee** — duplicated track, `translateX(-50%)`, 24s linear infinite;
   second track `aria-hidden="true"`. Reduced motion: `animation:none`, static strip.
6. **Simulated telemetry** — `setInterval` 5s temperature random-walk 21–23°C, door
   toggle ~45s, button age 1s; pause on `document.hidden`; always labelled
   `SIMULATED FEED`. Reduced motion: stop intervals, show a fixed snapshot.
7. **Code tabs** — `role="tablist"/"tab"/"tabpanel"`, `aria-selected`, Arrow/Home/End
   keys, 200ms ease-out underline. Copy button uses `navigator.clipboard` with a textarea
   fallback and `aria-live` "Copied read.py" for 2s.
8. **Naive/hardened toggle** — two `<button aria-pressed>` controls; swap row text and
   summary count, `300ms ease-out`. Reduced motion: instant.
9. **Mobile menu** — `aria-expanded`, Escape close, simple focus trap, focus restored to
   the trigger, `200ms ease-out` slide. Reduced motion: instant.
10. **Back to top** — anchor `href="#top"`, reveal after 600px, CSS `scroll-behavior:smooth`
    removed under reduced motion; add `scroll-margin-top:80px` to all section targets.

### Do not copy

- Lando's 3D/shader/Rive set pieces, scroll-locking ("tap to lock", orientation lock),
  and full-bleed autoplaying media — they fight a 30-second comprehension goal and
  cost frames.
- Parsec's gradient text on active tabs, blob gradients, page-wide noise, 330vh parallax
  with nine layered images, and the autoplay video comparison.
- Parsec's marketing claims (SOC 2, trial CTAs) and any fake metric, URL or deployment
  link — our brief requires honest, traceable facts and labelled simulation.
- Both sites' "everything starts at `opacity:0`" pattern: if JS fails, content vanishes.

### Sticky/mobile risks

`position:sticky` breaks inside `overflow:hidden` ancestors, so keep the sticky parent
clean and give it a real height (step cards supply it). A single `IntersectionObserver`
must pick exactly one active step, or highlights flicker. Avoid scroll-jacking and avoid
smooth-scroll over long sticky jumps. At 360px: no horizontal scroll — wrap the marquee
in `overflow:hidden`, stack the diagram above steps, and shrink stat text. Verify the
diagram with JS disabled. Lazy-load below-fold images with explicit width/height and
`decoding="async"`; keep fonts local and subset. Always test `prefers-reduced-motion`
last — the common failure is hidden text, not excess motion.
