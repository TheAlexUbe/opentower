---
name: OpenTower
description: Browser ATC simulator — a night tower and radar console
colors:
  night-deck: "#05080d"
  panel-ink: "#0b1119"
  strip-surface: "#0e1620"
  instrument-line: "#1c2a38"
  panel-white: "#dbe6f1"
  gauge-gray: "#7f93a7"
  scope-green: "#3cf07a"
  scope-green-deep: "#1c7a43"
  radio-cyan: "#54d7ff"
  caution-amber: "#ffc23d"
  alert-red: "#ff5b5b"
typography:
  display:
    fontFamily: "Bahnschrift, DIN Alternate, Arial Narrow, system-ui, sans-serif"
    fontSize: "44px"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "3px"
  headline:
    fontFamily: "Bahnschrift, DIN Alternate, Arial Narrow, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "2px"
  title:
    fontFamily: "ui-monospace, SFMono-Regular, Cascadia Mono, Menlo, Consolas, monospace"
    fontSize: "13px"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "0.5px"
  body:
    fontFamily: "Bahnschrift, DIN Alternate, Arial Narrow, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0em"
  label:
    fontFamily: "ui-monospace, SFMono-Regular, Cascadia Mono, Menlo, Consolas, monospace"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "1.6px"
rounded:
  tag: "3px"
  strip: "4px"
  control: "6px"
  panel: "8px"
  modal: "10px"
spacing:
  xs: "4px"
  sm: "6px"
  md: "8px"
  lg: "12px"
  xl: "16px"
  xxl: "26px"
components:
  button-default:
    backgroundColor: "#101a25"
    textColor: "{colors.panel-white}"
    rounded: "{rounded.control}"
    padding: "7px 12px"
  button-primary:
    backgroundColor: "{colors.scope-green}"
    textColor: "#04140a"
    rounded: "{rounded.control}"
    padding: "14px"
  button-ghost:
    backgroundColor: "#101a25"
    textColor: "{colors.gauge-gray}"
    rounded: "{rounded.control}"
    padding: "5px 9px"
  chip-on:
    backgroundColor: "{colors.scope-green}"
    textColor: "#04140a"
    rounded: "{rounded.strip}"
    padding: "7px 10px"
  flight-strip:
    backgroundColor: "{colors.strip-surface}"
    textColor: "{colors.panel-white}"
    rounded: "{rounded.strip}"
    padding: "7px 9px"
  command-input:
    backgroundColor: "#0c1620"
    textColor: "{colors.panel-white}"
    rounded: "{rounded.control}"
    padding: "11px 13px"
  modal-panel:
    backgroundColor: "{colors.panel-ink}"
    textColor: "{colors.panel-white}"
    rounded: "{rounded.modal}"
    padding: "26px 28px 22px"
---

# Design System: OpenTower

## Overview

**Creative North Star: "The Dark Scope"**

OpenTower looks like a night watch console, not like a game in costume. The whole
visual field is dark and almost flat: a blue-black background (#05080d), panels
barely lighter, and one-pixel separations. Colour does not decorate; it informs.
Scope green for what is live and confirmed, cyan for the pilot's voice and the
strip edge, amber for what is waiting on an answer, red for what went wrong.
Someone glancing at the screen from the side should understand the state of the
tower without reading a single word.

Density is operational: monospaced numbers aligned in columns, uppercase labels
with wide tracking, small radii and a hierarchy carried by size and colour, never
by shadows or floating cards. The brand's condensed type (Bahnschrift / DIN)
supplies the airport-signage air; monospace is reserved for what reads as data —
callsigns, frequencies, times, clearances.

Almost all motion is state, not ornament: 120 ms transitions on borders and
backgrounds, a pulse when the microphone listens, and `prefers-reduced-motion`
turns it off entirely. The design lives inside a single screen (`100dvh`) with no
page scroll: the console does not scroll, it divides.

**Key Characteristics:**
- Near-black night background with one-step tonal layers.
- Semantic, sparing colour: green, cyan, amber, red; nothing else.
- Data in monospace, condensed uppercase labels.
- 1 px borders and 3–10 px radii; no shadows at rest.
- Single screen with no page scroll; instrument density, not landing-page density.

## Colors

Instrument palette: one night background and four accents that appear only when
they mean something.

### Primary
- **Scope Green** (#3cf07a): the colour of the system running. Clock, wordmark
  (`OPEN` + `TOWER`), score figures, field labels, start button, keyboard focus,
  resolved state. If the green is off, the tower is not operating.
- **Scope Green Deep** (#1c7a43): its functional shadow, for borders, bar fills
  and secondary text on green.

### Secondary
- **Radio Cyan** (#54d7ff): the pilot's voice. Left edge of the strips, pilot
  callsign on the radio, grade B. Never used for ATC actions.

### Tertiary
- **Caution Amber** (#ffc23d): what is waiting. Pending calls, arrivals (strip
  left edge), system notices, muted microphone, grade C.
- **Alert Red** (#ff5b5b): conflict, incursion, go-around, grade F. Neither
  ornament nor generic emphasis.

### Neutral
- **Night Deck** (#05080d): the application background and the PWA `theme-color`.
- **Panel Ink** (#0b1119): side panels and modals.
- **Strip Surface** (#0e1620): surface of strips, buttons and controls.
- **Instrument Line** (#1c2a38): the 1 px border that separates everything;
  there is almost never any other separative device.
- **Panel White** (#dbe6f1): primary text, slightly blue, never pure white.
- **Gauge Gray** (#7f93a7): labels, metadata and secondary text.

### Named Rules
**The colour-that-informs rule.** An accent is only painted if it changes the
meaning of what it paints. If the screen says the same thing with the colour
removed, the colour was surplus.

**The single-green rule.** Green marks an active system and a primary action. It
is not used to decorate headings or to fill large backgrounds.

## Typography

**Display Font:** Bahnschrift (fallback DIN Alternate, Arial Narrow, system-ui)
**Body Font:** the same condensed family
**Label/Mono Font:** ui-monospace / SFMono-Regular / Cascadia Mono / Menlo /
Consolas

**Character:** technical signage. The condensed face gives the mast and the sign;
monospace gives the datum. The mix makes a callsign `N123AB` read as something
that exists on a radar screen rather than as interface text.

### Hierarchy
- **Display** (700, 44px / 34px mobile, tracking 3px): start-menu title (`OPEN`
  in white, `TOWER` in green) and welcome hierarchy.
- **Headline** (700, 17px, tracking 2px): wordmark in the top bar and menu
  section headings.
- **Title** (mono 700, 13px, tracking 0.5px): strip callsign, clearance field,
  score figures.
- **Body** (400, 12px, line 1.45): scenario descriptions, help text, debrief.
  Longest observed measure ≈54 characters in the `lede`.
- **Label** (mono 400, 11px, tracking 1.2–1.8px, UPPERCASE): panel headings
  (`FLIGHT STRIPS`, `RADIO`), field labels, badges and metadata. Nothing
  functional drops below 11px, brand micro-labels (`FREE ATC SIM`) included.

### Named Rules
**The mono-datum rule.** Everything the controller reads or writes — callsigns,
frequencies, times, clearances, scores — is monospaced. Explanatory text is in
the condensed face.

## Layout

A single screen that divides, never scrolls: `#app` is a `100dvh` grid with rows
`auto / minmax(0,1fr) / auto` (top bar, console, communications footer). The
console is a two-column grid `minmax(0,1fr) 370px`: scope on the left, side panel
on the right; inside the side panel, strips take 44% and radio the rest.

Spacing rhythm taken from the code: 4/6/8 px between sibling elements, 12 px
inner padding, 16 px between menu columns, 26 px modal padding. 1 px borders and
separators do the work that white space would do in other systems.

Responsive across three width breaks plus two height ones:
- **≤900 px:** single column; the console becomes two rows (scope 1.65fr, panel
  1fr) and the side panel uses STRIPS/RADIO tabs. The airport/frequencies line is
  kept as the top bar's second row: that datum is the simulation.
- **≤520 px:** type and padding shrink, the clearance field goes to 16px (avoids
  iOS zoom), quick buttons become one row with horizontal scroll.
- **≤900 px and height ≤700 px:** `lede`, notes and descriptions are hidden so
  the `START SHIFT` CTA stays above the fold.
- **≤900 px in landscape:** back to two columns so the CTA is not lost.
- **≥901 px and height ≤820 px:** compressed version for 1366×768 laptops.

## Elevation & Depth

Flat system by default. Depth is built with tonal layers (#05080d → #0b1119 →
#0e1620) and 1 px borders, not with shadows. Gradients exist in three places and
only to give volume to surfaces that lift off the field: the top bar, the primary
button disc and the modal. Shadow appears only on what genuinely floats (modal,
toasts) and as a focus ring.

### Shadow Vocabulary
- **Floating panel** (`box-shadow: 0 30px 80px rgba(0,0,0,.6)`): start and debrief
  modals.
- **Toast** (`box-shadow: 0 10px 30px rgba(0,0,0,.5)`): voice and PWA-update
  notices.
- **Focus ring** (`box-shadow: 0 0 0 2px rgba(60,240,122,.08)`): clearance field
  focus; general focus uses `outline: 2px solid var(--green)` with offset 2.

### Named Rules
**The flat rule.** At rest, everything is flat. If something needs a shadow to be
understood, first fix its border, its background or its hierarchy.

## Shapes

Small, function-consistent radii: 3 px on labels, quick chips and inline code;
4 px on strips and option chips; 5–6 px on controls, fields and buttons; 8 px on
menu columns and the grade seal; 10 px on the modal.

The signature shape is the 3 px left edge on flight strips: cyan for aircraft
being handled, amber for arrivals. It is the only element in the system with a
thickness other than 1 px, and that is why it communicates state at a glance.
Icons are text glyphs (`◎`, `❚❚`, `★`, `▸`, `○`/`●`) and minimal SVG, not icon
sets.

## Components

### Buttons
- **Shape:** rectangle with a 6 px radius (control); 1 px border in `#1c2a38` on
  a `#101a25` background.
- **Primary:** vertical green gradient (`#46f883` → `#26c965`), `#52ff92` border,
  `#04140a` text at 800 and 1 px tracking; in the menu it spans the full width
  with 14 px padding (`START SHIFT`).
- **Hover / Focus:** hover = `#33506a` border and `#142231` background; the
  primary rises `brightness(1.06)`; focus = 2 px green `outline` with offset 2
  (never removed).
- **Ghost:** compact version for the top bar (`VOICE ON`, `1×`, `NEW`), 11 px
  mono in grey; on mobile it grows to 40 px tall. `send` is green, `mic` is mono,
  and `mic.listening` turns red with a 1.1 s pulse.

### Chips
- **Style:** `#0e1822` background, `#223344` border, 11 px mono in grey, 4 px
  radius. The active option inverts to green with `#04140a` text and weight 700.
- **State:** disabled sit at 50% opacity; shift duration always splits into three
  equal columns.

### Cards / Containers
- **Corner Style:** strips 4 px, menu columns 8 px.
- **Background:** `#0e1620` (strip), `#0a121b` (menu column), `#0b1119` (panel).
- **Shadow Strategy:** none; see Elevation & Depth.
- **Border:** 1 px `#1c2a38`; the strip adds 3 px on the left as a state colour.
- **Internal Padding:** 7–9 px in strips, 14–16 px in menu columns.

### Inputs / Fields
- **Style:** `#0c1620` background, `#24384b` border, 6 px radius, 13 px mono
  (16 px on mobile), 11 px vertical padding.
- **Focus:** `#3d6a8c` border plus the translucent green ring.
- **Selects:** same material with 5 px radius and 12 px mono.

### Navigation
- **Top bar:** wordmark on the left (green `◎` glyph + white `OPEN` + green
  `TOWER` + `FREE ATC SIM` label in a 9 px box), airport and frequencies line in
  11 px mono, and on the right clock, voice, pause, speed and `NEW`.
- **Mobile tabs:** two tabs with a counter; the active one is marked with a 2 px
  green bottom border and `#0b141d` background, never with a pill.

### Signature: Flight strip
The unit of work. Callsign in 700 mono at 13 px, aircraft type at 10 px grey,
state at 9 px uppercase and coloured by phase (`CLEARED`, `HOLDING`), and the
pending call in amber with a `▸` prefix. The selected strip raises its border to
`#5a7c9b`; the handled one drops to 40% opacity.

### Signature: Radio log
Three fixed columns: time (42 px), sender (42 px) and text. The sender colours the
channel — ATC green, pilot cyan, system amber — and the text takes a light tone
from the same channel. No bubbles, no avatars: it is a log, not a chat.

## Do's and Don'ts

### Do:
- **Do** keep the `#05080d` background and separate with 1 px `#1c2a38` borders.
- **Do** reserve green/cyan/amber/red for state and action; one accent per
  meaning.
- **Do** put every datum in monospace and every label in uppercase with 1.2–1.8
  px tracking.
- **Do** keep the single `100dvh` screen and the 900/520 px breaks plus the
  700/820 px height ones.
- **Do** keep 40–44 px touch targets on mobile (`btn`, `mic`, `send`, chips,
  tabs).
- **Do** keep the 2 px green `:focus-visible` and respect `prefers-reduced-motion`.
- **Do** keep the airport and frequencies line on mobile: it is simulation
  information, not decoration.

### Don't:
- **Don't** paint a failing shift green: the grade carries the verdict
  (`data-grade` changes colour, border and background).
- **Don't** introduce shadows at rest, floating cards or radii larger than 10 px.
- **Don't** use gradients outside the top bar, the primary button and the modal.
- **Don't** add a second decorative accent, emojis or library icons; the glyphs
  are part of the system.
- **Don't** drop functional text below 11 px or body copy below 12 px: the
  system sits at that floor and Impeccable's detector flags anything smaller as
  a legibility risk.
- **Don't** turn the radio into a chat with bubbles or the strip into a card with
  a shadow.
- **Don't** break the `1fr / 370px` split on desktop: the scope leads and the
  panel follows.
