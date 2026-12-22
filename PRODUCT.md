# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: security hiring teams — technical recruiters and engineering managers hiring for security roles — who land on the site from a resume, LinkedIn, or an application and skim for signal in about a minute, then go deeper on whatever earns it.

Secondary readers (confirmed by the existing docs, not the lead audience): engineering and security peers who read project details and credentials closely, and community contacts following a bio link.

## Product Purpose

A single-page personal site for Casey Nazelrod that makes the case for them as a security engineer. Success is a hiring-side visitor leaving convinced, having done one or both of: explored the projects (Secretary, engram) through to their repos, and connected on LinkedIn.

## Positioning

A security engineer who builds. The security role and the competition record lead; the shipped software (Secretary, engram) shows they also build real, working software. It is not security tooling and must never be described as tools they use for security work. Few early-career security candidates can show both a professional security role and real, public, working tools they designed and wrote.

## Operating Context

- Visitors arrive cold from a resume link, LinkedIn profile, or job application, usually on desktop during a screening pass, sometimes on a phone.
- The resume PDF (`static/resume.pdf`) is available but the owner does not keep it in sync with the site; the site is the more current record.
- The contact form posts to the owner's own inbox app (`https://mail.caseynazelrod.com/api/contact`); it must keep working.

## Capabilities and Constraints

- SvelteKit + Svelte 5, prerendered fully static via `adapter-static`, deployed on Vercel. TypeScript throughout. Tailwind CSS v4 is available.
- Content is data-driven: `src/lib/data/{hero,about,projects,certs,contact}.ts`. Adding a project, cert, or role must remain a data edit, not a markup change.
- CI gate on every PR: `npm run check`, `npm run lint`, `npm run build`.
- Owner explicitly asked for smooth motion, 3D graphics, and scroll-driven animation in the redesign (binding).

## Brand Commitments

- Name: Casey Nazelrod. Domain: caseynazelrod.com.
- The owner asked for a complete redesign from scratch; the current terminal/CRT-meets-botanical look is not a commitment.
- Smooth motion animation and real 3D graphics are required by the owner.
- Scroll-driven animation is required: motion moves with the scroll position (scrubbed to it), not only one-shot reveals when a section enters view.

## Evidence on Hand

- Role: Security Engineer, Nori Robotics (since Nov 2026). Prior: InvitaHealth software internship (2026), Finback 670 and LBCSI (2024–2025), Carolina 777 (2023).
- Education: Computer Science, University of Florida, specializing in cybersecurity.
- Competition record: RTARF Cyber Warrior 3rd of 77 international teams (Bangkok, representing U.S. Cyber Command); CyberPatriot XVI 5th nationally, XV 8th nationally, XIV 21st nationally / 1st Maryland; Cyber Battle of the Nordic-Baltics 6th internationally (Tartu); #Cyber Chats podcast guest.
- Certifications: CompTIA Security+ (expired Sep 2026), Network+ (expired Sep 2024), HTB CPTS in progress.
- Projects: Secretary (Claude Code plugin, `github.com/cwnaze/claude-secretary`, dashboard screenshots in that repo's `docs/images/`), engram (`github.com/cwnaze/engram`, brand kit at `~/Desktop/engram-brand`), CivSail (2025–2026, civsail.com).
- Links: GitHub `cwnaze`, LinkedIn `casey-nazelrod`.
- Absent and not to be fabricated: testimonials, employer quotes, metrics about project usage, any Nori Robotics details beyond the title and start date (Nori work is confidential).

## Product Principles

1. Security credibility first: the role and the record are visible in the first viewport, not buried below projects.
2. Prove, don't claim: projects show the real thing working, with links to the source.
3. Everything stays a data edit; the design must absorb more projects, roles, and certs without markup changes.
4. Honest status: expired certs read as expired; nothing implies more than the evidence holds.

## Accessibility & Inclusion

Motion and 3D must respect `prefers-reduced-motion` with a complete static alternative, keep all content readable without WebGL, and keep the existing keyboard navigation and contrast standards (the original target was Lighthouse accessibility ≥ 95).
