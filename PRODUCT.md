# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Aviation and air-traffic-control enthusiasts who want to practise ATC/pilot
phraseology without installing anything: they open a URL and join a shift. They
play short sessions, often on a phone, and already know terms such as *line up
and wait*, *cleared to land* or *hold short* even if they are not controllers.
They are not experts who need professional-grade simulation; they are people who
want a clearance to feel real and want the pilot to answer back.

## Product Purpose

A tower and approach ATC simulator that runs entirely in the browser. The player
issues clearances by text or voice, pilots call in and read back, and the shift
ends with a scored debrief. Success = someone with no account and no install
finishes a shift and understands why their score was what it was.

## Positioning

Playable phraseology practice, immediately: no account, no backend, no install
and no build, in an HTML + ES modules PWA that works offline and ships local TTS,
browser STT and real METAR. What a neighbouring product could not copy without
becoming a different product: the bilingual EN/ES parser that understands real
calls and produces readbacks, and the deterministic engine that scores safety,
communication and traffic over the same shift.

## Operating Context

- Short shifts: from *First shift* (one departure and one arrival) to *Morning
  push*, *Heavy arrival* with wake separation, or the 20 NM TRACON radar.
- Played on desktop and mobile; the mobile UI uses STRIPS/RADIO tabs and touch
  controls. Keyboard: `Space`, `1`/`2`/`4`, `M`, `V`, `/`.
- Two play surfaces: Copper Mesa (KXCM) tower/ground and approach radar insets.
- Radio in English or Spanish before starting; TTS and STT are optional, and if
  the browser does not provide them, the clearance is typed.
- Distributed on GitHub Pages; developed with `python3 -m http.server 8080`;
  Playwright only for the e2e specs.

## Capabilities and Constraints

- Included: Ground + Tower, runways 09/27 and inactive 12/30 with a crossing,
  north branch, departures and arrivals, taxi, line up and wait, take-off,
  landing, go-around, conflicts, wake separation, KPHX METAR with simulated
  fallback wind, local voice, TRACON, six scenarios with objectives, offline PWA
  and a debrief with an A+…F grade stored per scenario and difficulty.
- Out of scope today: more airports, real SIDs/STARs, multiplayer, cloud AI.
- Durable technical constraints: zero runtime dependencies (no frameworks, no
  CDN), pure DOM-free engines tested in Node, seeded PRNG (same seed, same
  traffic), `npm run lint` + `npm test` green after every change.
- Language: UI and radio in EN/ES; the parser accepts both even though the radio
  answers in the chosen language.
- Model: free, open source (MIT) and backend-less. Monetisation undecided: no
  plans, prices or accounts are sold today, and none are promised.
- The airports, airlines, liveries and trade names in the game are fictional.

## Brand Commitments

- Name: **OpenTower**.
- MIT licence; the code is original and not a clone of a commercial product.
- Bilingual EN/ES documentation and UI: Spanish is a first-class language, not a
  later translation.

## Evidence on Hand

- `README.md`, `CHANGELOG.md`, `CONTRIBUTING.md`, `SECURITY.md`,
  `CODE_OF_CONDUCT.md`, `docs/ARCHITECTURE.md`.
- Real captures and demo of the product: `docs/screenshot.png`,
  `docs/crossing.png`, `docs/tracon.png`, `docs/demo.gif`.
- Public demo: https://thealexube.github.io/opentower/
- Real suite: 11 Node test groups + Playwright specs (300 s bot, 320×568 mobile,
  offline PWA, load and reload without a connection).
- Absences that are not invented: no testimonials, customers, usage metrics,
  prices, partners or certifications.

## Product Principles

1. Practising is immediate: no account, no install, no build.
2. Phraseology is the game: every clearance uses the real wording and has its
   readback; anything that does not sound like radio does not go in.
3. You learn from the debrief: the grade breaks down safety, communication and
   traffic, and explains what could have gone better.
4. Lightweight by contract: zero runtime dependencies and genuinely offline.
5. Deterministic and verifiable: fixed seed, pure engines and green tests as the
   delivery condition.
