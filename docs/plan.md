# Office Security — website plan (orchestrator)

## 1. Goal

Build a single-page, scroll-driven website for the **Office Security** IoT assignment
(Exercise 2). It should feel technical and hands-on — a real build log, not a generic
student portfolio — while staying polished enough to present.

References:

- <https://landonorris.com> — editorial scale, oversized type, sticky scroll moments,
  confident motion. We take the *structure*, not the racing content.
- <https://parsec.app> — dark product surface, crisp app-window mockups, fine grids,
  small technical labels, subtle glow. We take the *product polish*.

The site must be simpler than both references: one page, one idea per screen, no
heavy libraries, no build step.

## 2. Source material (facts only)

Project root: `../Exercise 2`

- **Raspberry Pi 3 Model B** runs the sensor publisher. The Pi is the only device on
  the Windows PC's mobile hotspot.
- **Sensors**:
  - TC-74 temperature sensor over I²C, address `0x48`, integer °C.
  - Flying Fish IR obstacle detector used as a door beam. Beam broken = door open.
  - Push button, debounced/event-driven on a GPIO input.
- **Pi publisher**:
  - Reads temperature every 5 s, publishes `sensors/office/temperature` with payload
    `{"device":"rpi3b","temperature":22,"unit":"C","timestamp":...}`.
  - Door and button run in their own threads and publish on state change to
    `sensors/office/door` and `sensors/office/button`.
  - MQTT client uses a CA cert and `PROTOCOL_TLS_CLIENT`; publishes at **QoS 2**.
- **Broker**: Eclipse Mosquitto 2 in Docker, TLS only on **8883**, `allow_anonymous false`,
  password file with salted PBKDF2-SHA512 hashes, bound to the hotspot IP
  `192.168.137.1` by default.
- **Subscriber**: Python + paho-mqtt in Docker. Verifies the broker cert chain and
  hostname; writes `{topic, qos, payload, received_at}` into MongoDB `iot.messages`.
- **MongoDB 7** in Docker, bound to `127.0.0.1:27017` only.
- **Dashboard**: Streamlit on `127.0.0.1:8501`, auto-refresh every 5 s. Shows current
  temperature, door state, button last held, temperature history, door transitions,
  recent events, raw messages. Per-topic queries so sparse door events stay visible.
- **Security measures**: TLS + hostname verification, auth required, random 32-byte
  secret in gitignored `.env`, only 8883 exposed on the hotspot, Mongo/dashboard bound
  to localhost, read-only mounts, fail-fast clients.
- **Known gaps** (from `SECURITY.md`): committed private keys, no Mosquitto ACLs /
  shared account, MongoDB unauthenticated, dashboard unauthenticated, no watchdog,
  no mTLS/CRL, images unpinned, Pi still NATed by Windows ICS.
- **Discussion**: the IR sensor is normally open; a dead Pi leaves the dashboard showing
  the last known state. A heartbeat/watchdog is the fix. QoS 2 matters because a
  duplicate "door open" is noise and a missing one is worse.

Do not invent measured uptime, users, performance numbers, or a cloud backend.
Telemetry on the site must be labelled **simulated / illustrative** unless it is the
actual dashboard screenshot.

## 3. Audience and UX principles

Audience: lecturer/examiner and technically curious classmates. They should understand
the system in 30 seconds, then be able to inspect the details.

1. **Show, then explain.** Start with the live-feeling status, then the architecture,
   then the code.
2. **One scroll = one idea.** Generous spacing, strong section numbers, no walls of text.
3. **Technical credibility.** Real topic names, payloads, ports, container roles,
   QoS handshake, honest security gaps.
4. **DIY texture.** Graph-paper panels, datasheet labels, exposed wiring, monospace
   metadata, component photography on off-white cards.
5. **Accessible by default.** Keyboard nav, visible focus, reduced-motion support,
   contrast, semantic headings, no content hidden without JS.
6. **Fast.** Local fonts, local images, vanilla JS, no framework or CDN dependency at runtime.

## 4. Page flow (single page)

Mirror the PowerPoint narrative but re-ordered for a website:

| # | Section | Job | Key content |
|---|---------|-----|-------------|
| — | Header | Orientation | Wordmark, section links, "system watching" status, mobile menu |
| 00 | Hero | Hook + status | `OFFICE SECURITY`, 3 sensors / 1 Pi / 4 containers / 0 cloud, simulated live telemetry strip, scroll cue |
| — | Ticker | Transition | Topic names, `MQTTS :8883`, `QoS 2`, `TLS`, `Docker`, `MongoDB`, `Streamlit` |
| 01 | System | Mental model | Sticky scrollytelling: SENSE → PUBLISH → STORE → WATCH, with node diagram highlighting |
| 02 | Hardware | Physical build | BOM cards with photos + datasheet specs, logical wiring sketch, bench notes |
| 03 | Pipeline | Technical proof | Code tabs (read/publish/store/watch), real snippets, payload JSON, QoS 2 handshake |
| 04 | Dashboard | Payoff | Big framed dashboard screenshot, annotated callouts, data contract table |
| 05 | Security | Assignment differentiator | Threat model, "naive vs this build" toggle, honest gaps with severity, fail-quiet callout |
| 06 | Build | Reproducibility | Copyable terminal steps, requirements, port map, next improvements |
| 07 | Closing | Summary | Big closing line, recap, credits, back to top |

## 5. Visual direction

**Concept: warm paper / technical report.**

- Background: warm paper `#f6f3ea`.
- Foreground: deep ink `#24281d`.
- Accent: rust `#a3431f` (signal / active / focus).
- Secondary: olive `#556b3f` (OK / verified / live).
- Muted: `#636756`, hairlines `#e0dac9`, borders `#cdc6b5`, panel `#efeade`.
- Anchor: the hardware datasheet-card cream `#e9e6da`; surfaces layer paper → cream → white figure wells.
- Dark islands are reserved for code listings (`#2b3024`) so long excerpts stay legible.
- Background: subtle 24px graph-paper grid at low contrast, warm rust glow only in the hero and dashboard.
- Type:
  - Display: **Archivo** 800–900, tight tracking, uppercase, fluid `clamp()` scale.
  - Body: **Space Grotesk** 400–600.
  - Technical labels: **IBM Plex Mono** 400/500.
- Texture: thin 1px borders, corner ticks, small serial-number labels, scanline-free
  (avoid cliché), dotted separators, CSS-only noise at very low opacity.
- Motion: 300–700 ms, ease-out; reveal on scroll; orange pulse travelling along the
  system diagram; marquee ticker; counting stats. Respect `prefers-reduced-motion`.
- Avoid: purple SaaS gradients, glassmorphism everywhere, fake dashboards with random
  charts, emoji as primary iconography, custom cursors.

## 6. Required interactions

1. **Scroll progress bar** across the top.
2. **Sticky header** with active-section highlighting (IntersectionObserver).
3. **Mobile menu** with focus handling and Escape to close.
4. **Scroll reveals** (fade/translate/clip), progressive enhancement via `html.js`.
5. **Sticky system walk-through**: 4 steps highlight the matching diagram node as each
   step enters view; diagram remains readable without JS.
6. **Simulated telemetry** in the hero: temperature drifts, door toggles occasionally,
   "last button" age ticks; clearly labelled `SIMULATED FEED`.
7. **Code tabs** for the four pipeline hops, with copy-to-clipboard buttons and
   `aria-live` feedback.
8. **Naive vs hardened toggle** in Security, updating status rows and a summary count.
9. **Native `<details>`** disclosures for security gaps (accessible, no JS needed).
10. **Back-to-top** and current year in footer.

## 7. Content rules

- Voice: first person plural or neutral engineer. Short sentences. Dry humour allowed.
- Headlines are statements, not labels: "The office is quiet. The system is watching."
- Every technical claim must be traceable to the repo or the deck.
- Use `MQTTS`, `TLS`, `QoS 2`, `I²C 0x48`, `127.0.0.1`, `192.168.137.1` precisely.
- Label any demo data as simulated. Do not fake a GitHub URL, email, or deployment link.
- Alt text describes the actual component/screenshot, not "image of hardware".

## 8. Technical constraints

- Static site: `index.html`, `style.css`, `script.js`, `assets/`.
- No framework, no build step, no runtime CDN. Fonts self-hosted in `assets/fonts`.
- Semantic HTML5, one `<h1>`, logical heading order.
- CSS custom properties, grid/flex, container queries only as progressive enhancement.
- Vanilla JS in an IIFE, no globals, defensive if elements are missing.
- Responsive: 360 px → ultrawide. Sticky scrollytelling collapses to stacked cards on
  small screens and in reduced-motion mode.
- Performance: lazy-load below-the-fold images, explicit `width`/`height`, `loading="lazy"`,
  `decoding="async"`. Target Lighthouse ≥ 90 for accessibility and best practices.
- Include `favicon.svg`, meta description, Open Graph tags, and a short `README.md`.

## 9. Acceptance criteria

- [ ] Single page, all sections reachable by scrolling and by nav.
- [ ] Looks intentional at 1440×900, 1024×768, 768×1024, and 390×844.
- [ ] No horizontal scroll at 360 px.
- [ ] Keyboard-only pass works: skip link, nav, tabs, toggle, disclosures, copy buttons.
- [ ] `prefers-reduced-motion` removes marquee/pulse/parallax and keeps all content visible.
- [ ] No console errors. Works when opened directly via `file://` or a static server.
- [ ] Copy is accurate to the project and the simulated feed is labelled.
- [ ] All images have descriptive alt text and sensible dimensions.
- [ ] Security section includes both measures and gaps; tone is honest, not boastful.
