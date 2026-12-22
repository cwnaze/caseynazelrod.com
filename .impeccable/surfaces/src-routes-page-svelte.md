---
version: 1
slug: "src-routes-page-svelte"
primary_target: "src/routes/+page.svelte"
related_targets: []
---

# Surface brief: home (single-page site)

Scope: the whole one-page site at `/` (hero, role, record, projects, credentials, contact). Visitor mode: Persuade.
Audience and job: security hiring teams screening on a laptop in a daytime office; they should leave believing Casey is a security engineer who builds, then explore the projects and connect on LinkedIn.
Proof on hand: Nori Robotics role, competition record, Secretary/engram/CivSail with repos and screenshots, certs (two expired, honestly shown), UF CS.
Constraints: content stays in `src/lib/data/*.ts`; contact form keeps posting to the inbox endpoint; WebGL is progressive (full content without it); `prefers-reduced-motion` gets a complete static version.
User steer on the chosen card: the assembly starts exploded and ASSEMBLES as you scroll; make it security focused.

## Direction contract

THESIS: A hardened security module drawn as an engineering exploded view that assembles itself as you scroll, layer by layer, the way secure systems get built. Refuses the dark-shader-blob-plus-giant-name portfolio and the hacker-terminal costume.

OWN-WORLD: Cool drafting-film ground with a faint grid, graphite linework at one device pixel, numbered callout balloons and leader lines, a sheet title block; physically lit 3D parts in bead-blasted aluminum, matte black PCB and stamped steel, with one anodized safety-orange part (the secure element) as the only saturated color. Condensed DIN-style engineering lettering for display, mono only for part numbers and measurements. No radius, no cards, no glow.

STORY: First the visitor sees a security engineer at Nori Robotics; then each scroll seats a layer with its evidence: the secure element (the role), the shield can (the competition record, hardened under attack), the board (what they build), the enclosure and screws (credentials), and finally the lid, screws and tamper seal close the unit at Contact, where LinkedIn and the projects are the actions.

FIRST VIEWPORT: The 3D module fully exploded along one vertical axis fills the right ~60% of the screen, parts drifting slightly apart with numbered balloons. Bottom-left, a drawing title block sets CASEY NAZELROD at display scale over SECURITY ENGINEER · NORI ROBOTICS with sheet number and revision. Top: a hairline nav. Primary actions (View projects, LinkedIn) sit in the title block itself.

FORM: Exploded Assembly, rank 1 on my grounded list (IMPECCABLE'S PICK in re-roll round 1), steered by the user to assemble-on-scroll and security focus. seed:8f8c70cf88e4e1c6. Signature interaction: scroll scrubs the assembly; each section's part travels down its axis and seats with a short settle; callouts track their 3D anchors. Motion grammar: Lenis inertial scroll, GSAP ScrollTrigger scrub, exponential ease-out settle, no bounce.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
