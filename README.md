# Office Security — static site

A single-page technical report on a self-hosted office monitor: three sensors on a
Raspberry Pi, one TLS-only MQTT broker, four Docker containers, and a Streamlit guard
view, written up in an IMRaD-style structure (Introduction, Methods, Results, Discussion,
Summary), plus a Use of AI statement and References. No build step, no framework, no
runtime CDN.

## Preview

From this folder:

```sh
python -m http.server 8080
```

Then open <http://localhost:8080>. You can also open `index.html` directly via
`file://` — the fonts, images and scripts are all local and referenced with relative
paths.

## Structure

```
index.html   semantic page: hero, ticker, then the report chapters
             (introduction, methods, results, discussion, summary,
             use of AI, references) and footer
style.css    design tokens, self-hosted @font-face, layout, responsive
             rules, prefers-reduced-motion fallbacks
script.js    one IIFE: progress bar, nav highlighting, mobile menu,
             reveals, sticky-step observer, simulated telemetry,
             code tabs, copy buttons, security toggle, back-to-top
favicon.svg  warm-paper signal mark
assets/      photos, dashboard capture and four local font subsets
docs/        plan, design research and approved copy deck
```

## Interactions

- Fixed header, scroll-progress bar, active-section highlighting, mobile menu.
- Four-step sticky system walkthrough that highlights the matching signal-path node.
- Pausable topic ticker (WCAG 2.2.2); motion stops entirely under reduced motion.
- Copyable code excerpts with `aria-live` confirmation.
- Naive baseline / this-build comparison toggle and seven native `<details>` gaps.
- Framed dashboard capture with five markers on the visible cards, chart and chart
  summary, matching the numbered callouts.
- Data-contract table labelled for screen readers.
- Logical wiring SVG in Methods: I²C and GPIO runs plus a shared 3V3/GND rail
  connected from the Pi to each module.
- Numbered in-text citations (`[1]`–`[9]`) that link to the References chapter.
- Title block with author, field, date and revision.
- Stack-map table that separates the Python components from the Mosquitto broker
  configuration (the broker is not Python code).
- IDE-style code panels: file paths, language tag and generated line-number gutters.
- Dashboard stack chips (Python, Streamlit, pymongo, pandas, :8501) and explicit °C units.
- A closing "beyond security" discussion after the security chapter.

## Demo video

The walkthrough is embedded at the end of the Summary from Panopto:
`https://usn.cloud.panopto.eu/Panopto/Pages/Embed.aspx?id=e29459ca-444c-4b2b-93f4-b4e80125ed70`

The player sits in a responsive frame; no video file is committed to the repo.

## Important note on data

The hero telemetry panel is **simulated / illustrative** — temperature drifts, the door
state toggles and the button age ticks in the browser only. It is explicitly labelled
`SIMULATED FEED`. The screenshot in §04 (Results) is a real capture of the Streamlit
dashboard and is labelled as such. No uptime, user or performance figures are invented.

## Assets and credits

Hardware photographs (`hardware-raspberry-pi.png`, `hardware-temp-sensor.png`,
`hardware-ir-sensor.png`, `hardware-button.png`, `hardware-laptop.png`) come from the
project's original presentation and are used here on off-white datasheet cards.
`dashboard.png` is the real Streamlit capture, including the top-right `Deploy` text.
`docker-containers.png`, `qos2-handshake.png` and `system-overview.png` are reference
assets from the same source and are not rendered; the QoS handshake and system diagram
are rebuilt in HTML/SVG. Fonts are self-hosted subsets of Archivo, Space Grotesk and
IBM Plex Mono in `assets/fonts/`.

## Accessibility

Skip link, one `h1`, logical headings and landmarks, visible `:focus-visible` outlines,
`aria-current` on active nav links, `aria-pressed` on the security toggle, keyboard
tab switching (arrows, Home, End), Escape to close the mobile menu, a pausable ticker,
and a `prefers-reduced-motion` mode that stops the ticker, pulse, reveals and telemetry
while keeping all content visible.

Without JavaScript, the reveal animations never hide content, all four code panels are
shown as stacked excerpts instead of tabs, and controls that cannot work (menu button,
comparison toggle, copy buttons) are hidden rather than left dead.
