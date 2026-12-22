---
name: Casey Nazelrod
description: A hardened security module, drawn as an engineering exploded view, that assembles itself as you scroll.
colors:
  paper: '#e8ebe9'
  paper-deep: '#dde1df'
  grid: '#d3d8d6'
  grid-minor: '#dfe3e1'
  ink: '#14171a'
  ink-2: '#3a4148'
  ink-3: '#565e66'
  signal: '#e2531b'
  signal-ink: '#a63a0d'
typography:
  display:
    fontFamily: 'Barlow Condensed, Arial Narrow, sans-serif'
    fontSize: 'clamp(3.5rem, 6.4vw, 6rem)'
    fontWeight: 700
    lineHeight: 0.88
    letterSpacing: '-0.02em'
  headline:
    fontFamily: 'Barlow Condensed, Arial Narrow, sans-serif'
    fontSize: 'clamp(2.25rem, 3.6vw, 3.5rem)'
    fontWeight: 700
    lineHeight: 1
    letterSpacing: '-0.01em'
  title:
    fontFamily: 'Barlow Condensed, Arial Narrow, sans-serif'
    fontSize: '2rem'
    fontWeight: 700
    lineHeight: 1
  title-sm:
    fontFamily: 'Barlow Condensed, Arial Narrow, sans-serif'
    fontSize: '1.5rem'
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: '0.01em'
  body:
    fontFamily: 'Barlow, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1.0625rem'
    fontWeight: 400
    lineHeight: 1.6
  body-lead:
    fontFamily: 'Barlow, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1.15rem'
    fontWeight: 500
    lineHeight: 1.6
  label:
    fontFamily: 'Barlow Condensed, Arial Narrow, sans-serif'
    fontSize: '0.85rem'
    fontWeight: 600
    letterSpacing: '0.06em'
  label-action:
    fontFamily: 'Barlow Condensed, Arial Narrow, sans-serif'
    fontSize: '0.95rem'
    fontWeight: 600
    letterSpacing: '0.06em'
  numeral:
    fontFamily: 'JetBrains Mono Variable, ui-monospace, monospace'
    fontSize: '0.75rem'
    fontWeight: 400
    letterSpacing: '0.04em'
    fontFeature: '"tnum" 1'
rounded:
  none: '0px'
  balloon: '50%'
spacing:
  hairline: '1px'
  gap: '0.75rem'
  cell: '0.9rem'
  block: '1.5rem'
  stack: '2.5rem'
  section-top: '9rem'
components:
  button-primary:
    backgroundColor: '{colors.signal}'
    textColor: '{colors.ink}'
    typography: '{typography.label-action}'
    rounded: '{rounded.none}'
    padding: '0.85rem 1.25rem'
  button-primary-hover:
    backgroundColor: '{colors.ink}'
    textColor: '{colors.paper}'
  button-outline:
    backgroundColor: '{colors.paper}'
    textColor: '{colors.ink}'
    typography: '{typography.label-action}'
    rounded: '{rounded.none}'
    padding: '0.85rem 1.25rem'
  button-outline-hover:
    backgroundColor: '{colors.ink}'
    textColor: '{colors.paper}'
  button-solid:
    backgroundColor: '{colors.ink}'
    textColor: '{colors.paper}'
    typography: '{typography.label-action}'
    rounded: '{rounded.none}'
    padding: '0.8rem 1.2rem'
  button-solid-hover:
    backgroundColor: '{colors.signal-ink}'
    textColor: '{colors.paper}'
  nav-link:
    textColor: '{colors.ink-2}'
    typography: '{typography.label}'
  nav-link-active:
    textColor: '{colors.signal-ink}'
  field-row:
    backgroundColor: '{colors.paper}'
    textColor: '{colors.ink}'
    rounded: '{rounded.none}'
    padding: '0.75rem 0.9rem'
  balloon:
    backgroundColor: '{colors.paper}'
    textColor: '{colors.ink}'
    rounded: '{rounded.balloon}'
    size: '2.75rem'
  balloon-live:
    backgroundColor: '{colors.signal}'
  status-stamp:
    textColor: '{colors.ink}'
    typography: '{typography.numeral}'
    rounded: '{rounded.none}'
    padding: '0.2rem 0.45rem'
---

# Design System: Casey Nazelrod

## Overview

**Creative North Star: "The Assembly Drawing"**

The whole site is one engineering sheet. A cool drafting-film ground carries a faint two-weight grid; graphite linework sits at one pixel; numbered callout balloons and leader lines tie the text to a physically lit 3D security module that assembles as the visitor scrolls. Each section is a sheet of the drawing and seats one part: the secure element, the shield can, the mainboard, the enclosure lid, and last the screws and tamper seal. The content column on the left reads like the drawing's notes and title block; the module on the right is the drawing.

Density is that of a well-kept drawing: ruled frames, tables and title-block cells instead of floating cards, condensed uppercase lettering for everything that names or labels, and a calm humanist sans for reading. Color is almost entirely graphite on film and brushed or bead-blasted metal. One anodized safety orange marks the security-bearing parts and the live state, and nothing else is saturated.

Motion is mechanical, never theatrical. Scroll scrubs the assembly, the scene follows with critically damped smoothing, and parts travel and seat on a smootherstep curve with zero velocity at both ends. There is no bounce, no glow and no shader spectacle. The owner rejected the dark-shader-blob portfolio and the hacker-terminal costume, and rejected a hex-key tool in the scene as goofy.

**Key Characteristics:**

- Drafting film ground with a 32px minor and 160px major grid, plus a hairline sheet border inset from the viewport on desktop.
- One-pixel ink rules frame every container; corners are square, and only the callout balloons are round.
- Barlow Condensed for display and every label and control; Barlow for prose; JetBrains Mono only for numbers.
- A real three.js module: bead-blasted aluminum, a matte black PCB, stamped steel, bright zinc-plated screws, and an orange secure element.
- Scroll-scrubbed assembly with a damped follow and smootherstep seating; a complete static state under reduced motion and without WebGL.

## Colors

Graphite on cool drafting film, with one anodized safety orange that belongs to the security parts and the live state.

### Primary

- **Anodized Safety Orange** (signal): the secure element in 3D, the tamper seal, the live callout balloon, the live leader dot, the primary action's fill, text selection and the input caret. Use it for fills and large marks only; on paper it reads at 3.3:1, too low for body-size text.
- **Deep Anodize** (signal-ink): orange as text on paper (5.4:1), the active nav link, the employer name in the hero, the live leader line, error messages, the focus outline and the hover fill of solid ink buttons.

### Neutral

- **Drafting Film** (paper): the page ground and the fill of every framed surface (title block, tables, form, figures, the nav bar, the mobile stage).
- **Pressed Film** (paper-deep): the scrollbar track; reserved for pressed and striped states.
- **Major Grid Line** (grid): the 160px major sheet lines and the light row dividers inside tables and the mobile menu.
- **Minor Grid Line** (grid-minor): the 32px minor sheet lines. Nothing else.
- **Graphite** (ink): headings, body emphasis, every structural rule and frame, solid button fills, the 3D edge lines (at 30% opacity).
- **Soft Graphite** (ink-2): secondary prose and table cells, 8.9:1 on paper.
- **Meta Graphite** (ink-3): column heads, field labels, dates, part numbers, the sheet border, the assembly axis and resting leader lines, 5.6:1 on paper.

### Named Rules

**The One Saturated Part Rule.** Orange marks what is secure or what is live: the secure element, the tamper seal, the seating part's balloon and leader, the active nav link, the primary action. Every other material is graphite, metal or matte black. If a new element wants orange, it must be the live state or the primary action.

**The Two Oranges Rule.** The bright orange fills; the deep orange writes. Never set body-size text in the bright orange on paper.

## Typography

**Display Font:** Barlow Condensed (with Arial Narrow, sans-serif)
**Body Font:** Barlow (with ui-sans-serif, system-ui)
**Label/Mono Font:** JetBrains Mono Variable (with ui-monospace), for numbers only

**Character:** DIN-style condensed engineering lettering does the naming, a humanist grotesque from the same family does the reading, and a monospace face appears only where a drawing would print a number.

### Hierarchy

- **Display** (700, clamp(3.5rem, 6.4vw, 6rem), 0.88): the name in the hero title block, uppercase, one word per line.
- **Headline** (700, clamp(2.25rem, 3.6vw, 3.5rem), 1): section titles, uppercase, balanced, led by the section's numbered balloon.
- **Title** (700, 2rem, 1): project names, uppercase. A smaller title step (600, 1.45rem, 1.15) carries competition entries.
- **Title Small** (600, 1.5rem, 1.2): the hero's role line and the education line, uppercase.
- **Body** (400, 1.0625rem, 1.6): prose, held to 52 to 62ch. Lead paragraphs step up to 1.15rem; project summaries use 500.
- **Label** (600, 0.85rem, 0.06em, uppercase): nav, field labels, title-block keys, captions, footer. Column heads drop to 0.8rem; buttons and text links step up to 0.95rem.
- **Numeral** (JetBrains Mono, 0.75 to 0.85rem, 0.02 to 0.04em, tabular): dates, years, sheet numbers, part and revision numbers, status stamps, balloon numerals.

### Named Rules

**The Numbers-Only Mono Rule.** Monospace is for numbers: dates, sheet, part and revision numbers, and status stamps. Every label, control and part name is Barlow Condensed. Owner decision.

**The Uppercase Lettering Rule.** Anything that names (headings, labels, controls) is uppercase condensed lettering; anything that is read (prose, descriptions, table body) stays sentence case in Barlow.

## Layout

A two-pane drawing. On desktop (900px and up) the content column takes the left 42vw (padding clamp(1.5rem, 4vw, 4.5rem) left, 2.5rem right) and the 3D stage is fixed to the right 58vw at full viewport height, behind the column. A fixed 3.5rem nav sits on top with a one-pixel ink rule beneath it, and a fixed hairline sheet border is inset 0.625rem from the viewport on three sides.

Each section is one sheet: at least 92svh tall, 9rem of top space and 4rem at the bottom, so every part has its own scroll range to seat in. The hero is a full-height sheet with the title block pinned to its bottom-left. Inside sections, framed blocks use a 0.9rem cell padding and 1.5rem block padding, actions sit 0.75rem apart, and headings clear their content by 2.5rem.

Below 900px the stage becomes a fixed band across the top 42svh with an ink rule under it, callouts and leader lines hide, the column flows full width beneath it, the sheet border is dropped and the nav collapses into a Menu button. Below 600px tables reflow into stacked rows.

**The Sheet Per Part Rule.** One section seats one part. A new section adds a stage and a part; it never shares one.

## Elevation & Depth

The page is flat. No CSS shadows exist anywhere; surfaces separate by one-pixel ink frames and a film-colored fill that hides the grid behind them. All real depth lives in the 3D scene: a room-environment reflection, a white key light and a cool rim light under ACES tone mapping, and a soft graphite contact shadow under the module that deepens as the unit closes. Hard edges in the scene are traced as one-pixel graphite lines, so the model reads as both a render and a drawing.

**The Flat Sheet Rule.** Depth belongs to the model, never to the page. Interface elements get frames, not shadows or glows.

## Shapes

Square corners and one-pixel rules throughout: the title block, tables, the form, figure frames, the nav initials box and every button are sharp rectangles. Containers are divided internally by ink rules, like title-block cells, rather than spaced apart as cards. The only round form is the callout balloon (a 2.75rem circle beside section titles, 30px in the stage), a native drafting device. Leader lines are polylines with a 2.5px dot on their anchor; the assembly axis is a long-dash, dot center line. Status stamps are ruled boxes: solid for active and in progress, dashed for expired.

**The Square Frame Rule.** No radius on any surface or control. Circles appear only as callout balloons and leader dots.

## Components

### Buttons

- **Shape:** square corners (0px), one-pixel ink border, 0.85rem by 1.25rem padding, uppercase condensed label at 0.95rem.
- **Primary:** safety orange fill with graphite text; hover turns it to a graphite fill with film text.
- **Outline:** film ground, graphite border and text; hover fills graphite.
- **Solid:** graphite fill with film text (the nav LinkedIn action, Send message); hover fills deep orange.
- **Focus:** a 2px deep orange outline offset 3px, site-wide. Transitions run 200ms on the settle curve.

### Text Links

- Condensed uppercase at 0.95rem in graphite with a 2px safety orange underline; hover shifts the text to deep orange. Inline prose links keep a 1px underline offset 0.22em.

### Tables and Logs

- **Frame:** one-pixel ink border on film, a condensed uppercase column head in meta graphite over an ink rule, and light grid-color rule dividers between rows.
- **Current row:** a 9% orange wash and a deep orange date mark what is current.
- **Logs:** the competition record is a ruled list, a 4.5rem mono year column beside a condensed title.

### Inputs / Fields

- **Style:** a framed form; each field is a row with a 7rem label cell (ink rule on its right) and a borderless input on film. Rows are divided by ink rules.
- **Focus:** the outline is removed and the field fills with an 8% orange wash on film; the caret is safety orange.
- **Disabled / Error:** disabled text drops to meta graphite; errors print in deep orange beside the submit button.

### Navigation

- A fixed 3.5rem film bar with an ink rule beneath. Left: a ruled CN initials box and the name. Then a sheet indicator ("Sheet n of 6") tracking the seating part. Right: section links in condensed uppercase, ink-2 at rest, graphite with an ink underline on hover, deep orange with an orange underline when current; then a solid LinkedIn action. Below 900px the links collapse behind a ruled Menu button into a full-width dropdown.

### Title Block (signature)

- The hero's drawing title block: a ruled frame holding the name at display scale, the role line with the employer in deep orange, the lead, the two primary actions, and a row of ruled key/value cells (Drawing, Sheet, Rev, Elsewhere). Its rules draw in once from left to right (1100ms clip on the settle curve) from an already legible state.

### Callout Balloon (signature)

- A numbered circle on a one-pixel ink ring: beside each section title at 2.75rem and at the end of each leader line in the stage at 30px. At rest it is film with a graphite numeral; while its part seats it fills safety orange. Stage callouts show only for parts not yet seated, stacked at least 46px apart.

### Assembly Module (signature)

- A procedural three.js module of five parts on one vertical axis. Materials: bead-blasted aluminum enclosure and lid, a matte black PCB with gold pads and cream silkscreen, plain stamped steel for the shield can, bright zinc-plated socket-cap screws, and the anodized orange secure element. Part markings are painted in the site's own faces.
- **Motion:** scroll (Lenis, lerp 0.09) scrubs each part through its section's range; the scene follows with a critically damped chase and seats parts on smootherstep. The last stage is a sequence: four screws drop to their holes, each drives in turn at one revolution per thread pitch, then the tamper seal is applied. Under reduced motion each part snaps seated at mid-screen; without WebGL a static line drawing stands in.

## Do's and Don'ts

### Do:

- **Do** frame every container with a one-pixel ink rule on film and divide it internally with rules, like a title block.
- **Do** reserve safety orange for the secure element, the tamper seal, the live state and the primary action; write orange text only in deep orange.
- **Do** set every label and control in uppercase Barlow Condensed, and use JetBrains Mono only for numbers with tabular figures.
- **Do** give each new section its own part and stage, numbered in its balloon and in the nav's sheet indicator.
- **Do** seat parts with a damped follow and smootherstep easing, and keep a complete static state for reduced motion and no WebGL.
- **Do** keep the PCB matte black and the screws bright zinc-plated.

### Don't:

- **Don't** put a fine texture pattern on the shield can or any other moving part; a perforation texture shimmered into moiré in motion.
- **Don't** add a hex key or any tool to the scene.
- **Don't** add shadows, glows or rounded corners to interface elements; depth lives in the 3D model.
- **Don't** introduce a second saturated color, on the page or in the module.
- **Don't** use bounce or overshoot easing.
- **Don't** describe the owner's projects as security tooling.
