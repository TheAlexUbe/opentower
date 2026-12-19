# Changelog

All notable changes to OpenTower are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and
this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- Phraseology now follows **ICAO Doc 4444 (PANS-ATM) chapter 12** in English and
  the Doc 4444 ES / **MGTAM** (Mexico) transposition in Spanish: *taxi to holding
  point runway 27 via alpha*, *hold short of runway 27*, *line up and wait runway
  27*, *runway 27 cleared for takeoff*, *cleared to land*, *go around*, *contact
  ground*, and Spanish *ruede a punto de espera*, *mantenga fuera de pista*,
  *ruede a posición y mantenga*, *autorizado a despegar*, *autorizado para
  aterrizar*, *ida al aire*, *contacte control terrestre*.
- Stopping an aircraft that has started its takeoff roll uses *stop immediately*
  / *aborte despegue* with readback *stopping* / *abortando* (was "cancel takeoff
  clearance, stop straight ahead").
- Altitudes are spoken in words (`three thousand five hundred`, `tres mil
  quinientos`) in radio text, so TTS reads them as phraseology instead of
  digit by digit; headings and speeds stay digit-by-digit. Distance reports use
  whole miles and the ATIS designator is spelled (`information Bravo`).
- Pilot readbacks carry the runway, the holding point and the word *of*
  (*holding short of runway 27*, *taxi to holding point runway 27 via alpha*).
- TRACON phraseology: *maintain 180 knots*, *descend to 3000*, *cleared ILS
  approach runway 27*, *contact center 128.6*, *go around* + *going around*.
- Quick-command labels and tutorial in Spanish follow the same wording.
- Pilot voices sound more human: `castVoice` keeps every callsign inside the
  band of the best-scoring natural voices the browser exposes (Edge *Online
  (Natural)*, Apple Enhanced/Premium/Siri, Google network voices) and never
  drops a pilot to legacy Windows SAPI, eSpeak or macOS novelty voices; the old
  SAPI desktop voices no longer outrank neural ones.
- Each transmission is spoken clause by clause at the commas with a 110–219 ms
  breath between clauses, a gentle downward pitch drift and a small
  deterministic per-clause wobble; the radio squelch opens and closes once per
  transmission, and its length, level and filter vary slightly per keying with
  a short carrier tail on close.
- UI legibility pass: functional labels, badges, tab counts, panel headings and
  strip/radio metadata sit at 11 px (was 9–10 px) and body copy (radio log,
  hints, credit, debrief lists) at 12 px (was 10–11 px).
- Muted helper colours `#53687d`, `#54687c` and `#4e6478` (3.2–3.5:1 contrast)
  replaced by Gauge Gray `#7f93a7` (5.8:1+) so text meets WCAG AA on every
  panel; the scope hint, weather hint, credit and radio timestamps benefit.
- `DESIGN.md` label step is 11 px and its floor rule reads 11 px functional /
  12 px body; the 3 px flight-strip state edge keeps a documented inline waiver.
- Phone command field shows a short example placeholder (`CMX123 taxi…` /
  `CMX123 ruede…`) instead of the clipped "Callsign + clearance".
- Impeccable detector: 31 → 0 findings at 1280×800 and 390×844.

### Fixed

- TRACON read *maintain 180 knots* as an altitude instruction and rejected it;
  speed instructions are now parsed before altitude and accept knots/nudos.
- An approach clearance naming the wrong runway is refused (`active runway is
  27`); `cleared for the ILS` and `autorizado aproximación ILS` are accepted.
- A cancelled takeoff from a north-ramp gate now taxis back through the runway
  12 crossing hold instead of crossing the inactive runway without clearance.
- The TRACON go-around instruction now includes the pilot readback.

### Added

- `tests/phraseology.test.mjs`: canonical tower/TRACON phraseology, readbacks,
  spoken forms and the accepted ICAO/MGTAM/regional parser variants.
- `tests/voice-audio.test.mjs`: `castVoice` picks inside the natural-voice band
  and never falls back to eSpeak/SAPI/novelty voices; clause splitting,
  declination drift and breath pauses; `tests/voice-controller.test.mjs` checks
  the chunked queue and one squelch pair per transmission.
- The parser keeps accepting the familiar regional variants (`alto antes de la
  pista`, `alinéese y espere`, `frustrada`, `autorizado para despegar`,
  `cancele el despegue`, `velocidad 180`).

## [1.3.0] - 2026-12-03

### Changed

- The start screen is now a two-panel menu: **MISSION SETUP** (scenario, shift
  length, traffic, language) on the left and **BRIEFING** (weather, radio audio,
  launch) on the right, instead of one long form.
- The scenario row shows the effective briefing on the right of its label
  (`TOWER · 10 min · Calm`) and the description sits under the control, so the
  selected mission is readable without opening a dropdown.
- Chip groups size to their labels, so `5 / 10 / 20 min`, `Calm / Busy / Rush`
  and `English / Español` stay on one line inside the narrower panel.
- Phone and landscape layouts keep the launch button inside the viewport
  without scrolling; panels drop their frames and headings on short screens
  instead of pushing the CTA below the fold.

## [1.2.0] - 2026-12-03

### Added

- Pilot voices are cast per callsign: the best-sounding voice for the language
  is ranked first (natural/neural voices beat `eSpeak`/`compact` ones) and each
  pilot keeps its own, so a busy frequency no longer sounds like one speaker.
- Prosody follows the aircraft: heavies talk lower and slower, lights quicker
  and brighter, with a small deterministic wobble per callsign.
- Generated radio audio (Web Audio, no assets): a static bed that ducks under
  each transmission plus push-to-talk squelch and click. It starts on the start
  button gesture, stops on pause/debrief, and has a **RADIO AUDIO** switch in
  the start panel, separate from the headset-style VOICE mute.
- Transmissions are queued one at a time with a short gap; stale chatter is
  dropped instead of piling up.
- Tests: `tests/voice-audio.test.mjs` for ranking, casting, prosody and the
  silent-degradation path; `tests/audio.spec.js` drives the real app with a
  faked synthesiser and asserts prosody, single-carrier discipline and the
  AudioContext unlock.

### Changed

- Pilot speech is cancelled on pause, mute, mic use and debrief instead of
  talking over the UI.
- The tower scope frames the airport instead of a fixed reference box: the
  field is about 25 % larger on desktop and 20 % on phones, with no dead
  margins, while keeping the same airspace reach for edge arrows.
- Debrief shows a personal-best line ("New personal best" or "Your best: N/100")
  next to the grade, so a repeat shift has something to beat.
- "Copy result" button on the debrief copies a shareable one-liner
  (`OpenTower · Morning push (Busy) — 92/100 (A)` plus the app URL).
- Phones keep the field strip (airport, tower, runway, wind) in the top bar
  instead of hiding it.
- Mobile split now favours the radar (`1.65fr` vs strips panel) and gives
  primary controls 40–44 px tap targets.
- Shift-length chips stay on one row, and the scenario dropdown lists plain
  names instead of a tagline that was clipped on phones.
- Start panel fits a 1366×768 laptop without scrolling; a first-ever score
  below 60 no longer claims to be a personal best.
- Score bars are tinted by result (green/amber/red) and the grade letter takes
  the colour of the outcome instead of always being green.

### Fixed

- Assigning a foreign voice object to an utterance no longer throws inside the
  render loop; speech falls back to the engine default.
- Debrief notes no longer print `4 × deviation`, `1 call(s)` or
  `incident(s)`; counts use proper singular/plural in both languages.
- English UI no longer leaks Spanish text into the radio log
  (`KPHX en vivo` → `KPHX live`).
- The "hold short runway 12" map label no longer sits on top of the runway
  pavement, and is hidden at phone zoom.
- Programmatic dialog focus no longer draws a green focus ring around the
  whole start panel.
- The command placeholder uses a short form on phones instead of clipping
  mid-word.

## [1.1.1] - 2026-11-28

### Added

- Spanish callsign aliases for every NATO letter, its Spanish name, the bare
  letter and frequent speech-to-text mishearings (`Charly`, `Maik`, `Wiski`,
  `Fox Trot`, `Uve`, `Zeta`, …), including mixed forms such as
  `N 123 A BRAVO` and `ENE UNO DOS TRES ALFA BRAVO`.
- Browser speech recognition now requests up to five alternatives and picks the
  one with a unique active callsign and a recognisable instruction.
- `speechLocale()` follows `es-MX`, `es-US` and `es-419` browser locales instead
  of forcing `es-ES`.
- Spanish pilot readbacks now spell callsigns and numbers in Spanish.
- A toast shows the transcription that was used when the browser's first
  alternative was not the best one.
- Node tests for 65 Spanish letter variants, mixed callsigns, alternative
  selection, locales and Spanish TTS, plus a Playwright test with a fake
  `SpeechRecognition` that issues a Spanish phonetic clearance.

### Changed

- Callsign aliases are cached per aircraft so the larger alias set does not slow
  down command parsing.

### Security

- The GitHub PR #1 hidden ref still exposes the old history; GitHub Support must
  dereference it. See the 1.1.0 note below.

## [1.1.0] - 2026-11-28

### Added

- Mobile-first layout: a collapsible side panel with **STRIPS / RADIO** tabs,
  compact radar labels, a compact final-approach readout, larger touch targets,
  16 px command input and a primary CTA that stays above the fold on short
  phones.
- Playwright coverage for 320×568 portrait, short landscape, i18n switching,
  PWA offline reload and the full tower/TRACON loops.
- PWA asset integrity test that verifies every `src/*.js` module and manifest
  icon is cached by the service worker.
- Regression tests for multi-aircraft conflict flags, TRACON separation rings,
  go-around visibility, short-final separation and whole-number debrief counts.
- Accessible labels for the scenario selector, side-panel tabs and radio/strip
  regions, plus reduced-motion and focus-visible styles.

### Changed

- Replaced real airline names/codes and manufacturer names in the game data
  with fictional equivalents. ICAO aircraft type designators remain standard.
- A departure now needs 1.5 NM of final separation before a takeoff or line-up
  clearance, instead of 0.5 NM.
- Ground/Tower radio entries use the actual transmission frequency instead of
  labelling every tower-mode call as TWR.
- The debrief reports whole aircraft counts; fractional denominators are gone.
- Removed unused tower safety categories (`air`, `lowAlt`, `unresolved`) so the
  score no longer promises checks the tower engine does not perform.
- The start button now reflects the selected scenario, and the scenario
  description refreshes when the language changes.
- The command placeholder and tutorial use the active mode/runway instead of a
  hard-coded runway 27.
- Refreshed the public screenshots and demo GIF with the fictional traffic and
  current mobile/desktop UI.

### Fixed

- Multi-aircraft ground conflicts no longer lose their red conflict flags when
  a later pair is clear.
- TRACON separation losses now mark both targets and draw a red conflict ring.
- Go-arounds remain visible on the TRACON scope while they climb out.
- The mobile final inset no longer covers the airport; it is replaced by a
  compact final-distance readout.
- The primary CTA is visible without scrolling on 320×568 and short landscape.
- Spanish language switching no longer leaves the scenario description stale.

### Security

- GitHub's merged PR #1 hidden ref and cached commit views still contain the old
  analysis document. GitHub Support must dereference the PR and run server-side
  garbage collection; `git-filter-repo` cannot delete `refs/pull/*`.

## [1.0.0] - 2026-11-28

### Added

- Tower and Ground simulation at the fictional Copper Mesa (KXCM) airport.
- Active runway 09/27, inactive runway 12/30 and the north-ramp crossing.
- Approach (TRACON) mode with vectors, descent, ILS, go-around and handoff.
- Deterministic seeded traffic, local pilot "brain" and ATC phraseology parser.
- English and Spanish radio, readbacks, quick replies and phonetic alphabet.
- Local text-to-speech and browser speech-recognition fallback.
- Live KPHX METAR from the National Weather Service with simulated fallback.
- Shift scoring (Safety 40 / Communication 30 / Traffic 30) and debrief.
- Six built-in scenarios and per-scenario best scores in `localStorage`.
- Installable offline PWA with controlled service-worker cache updates.
- Playwright Chromium smoke test covering shift start, spawning, vectors, ILS
  clearance, tower handoff and touchdown.
- `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md` and this changelog.
- `docs/ARCHITECTURE.md` with the enforced module boundaries.
- `tests/architecture.test.mjs` to keep engines DOM-free, prevent duplicated
  renderer projection code and keep `main.js` a thin composition root.
- Explicit `npm run lint`, `npm test`, `npm run test:e2e` and `npm run test:all`
  scripts, plus a CI browser-smoke job.

### Changed

- Split `TraconRenderer` out of `tracon.js` into `src/tracon-renderer.js`, so
  `TraconEngine` is fully DOM-free.
- Added `src/scope-renderer.js` and removed duplicated constructor, `resize`,
  `sx`, `sy`, `pick` and hit-testing code from both radar renderers.
- Split the former 1,100-line `main.js` into `src/ui.js` (UI/game loop),
  `src/i18n.js` (language runtime), `src/voice.js` (voice controller) and a
  ~20-line composition root in `src/main.js`.
- `package.json` now declares repository, homepage, bugs, keywords and Node
  engine metadata for public release.

### Removed

- Tracked `opencode.json`, `.opencode/`, `AGENT.md` and
  `docs/ENGINE-ANALYSIS.md` from every repository branch and tag.
- Local agent/Ralph setup from the release history; it remains ignored on the
  development machine.

### Security

- Purged the reverse-engineering analysis document from all branches and
  commits under repository control.
- Documented the private disclosure process in `SECURITY.md`.

[1.1.0]: https://github.com/TheAlexUbe/opentower/releases/tag/v1.1.0
[1.0.0]: https://github.com/TheAlexUbe/opentower/releases/tag/v1.0.0
