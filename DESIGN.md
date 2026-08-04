# Design System

Locked here so every component pulls from the same tokens instead of ad-hoc values. Rationale: a generic "AI-built" look mostly comes from using statistically-average defaults (Inter/Roboto, purple-on-white gradients, uniform card grids). Locking specific, deliberate choices up front avoids that.

## Fonts

- **Display/Headings — Fraunces** (variable serif, via `next/font/google`). Has real editorial character; used for `h1`–`h3`, hero name/tagline.
- **Body — Work Sans**. Clean, geometric, highly readable at small sizes; used for paragraphs, nav, buttons.
- **Mono — JetBrains Mono**. Used sparingly: tech-stack tags, dates, code-adjacent bits.

Explicitly avoided: Inter, Roboto, Arial, system-ui stacks, Space Grotesk — the default statistical-average AI pairing.

Tailwind CSS variables: `--font-display`, `--font-sans`, `--font-mono` (wired via `next/font` `variable` option + `@theme` in `globals.css`).

## Color

Warm, editorial palette. No purple/blue gradient on white.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--color-background` | `#FAF7F2` (warm off-white) | `#15130F` (warm near-black) | page background |
| `--color-foreground` | `#1A1815` | `#F3EEE6` | body text |
| `--color-muted` | `#8A8478` | `#A39C8E` | secondary text |
| `--color-accent` | `#C2622D` (terracotta) | `#E08A52` | links, CTAs, highlights |
| `--color-border` | `#E5DFD3` | `#2A2721` | dividers, card borders |

Single accent color used deliberately — no secondary/tertiary accent — to keep the palette confident rather than decorative.

## Spacing & shape

- Tailwind's default spacing scale (no custom scale needed for a site this size).
- Border radius: `rounded-md` (6px) as the default for cards/buttons — soft but not the generic `rounded-2xl` bubble look.

## Motion

- **Scroll-reveal** (per-section, via Motion `whileInView`): fade + 8px slide-up, 400ms, shared variants in `lib/animations.ts`. Applied uniformly — not varied per section.
- **Hero entrance** (GSAP + ScrollTrigger, one-time on load): staged reveal of name → tagline → CTAs. The one deliberately "extra" moment in the site.
- **Scroll feel** (Lenis, mounted once in root layout): smooth-scroll for the whole page.
- **Interactive hover/tap** (Motion, `whileHover`/`whileTap`): `Button`, `Card`, and `Badge` all pull from two shared spring presets in `lib/animations.ts` — `springHover` (stiffness 400, damping 17) and `springTap` (stiffness 500, damping 15) — so the "bounce" feels consistent everywhere instead of each atom inventing its own curve. Buttons lift + scale slightly; cards lift and their border tints to `--color-accent`; badges scale + tilt 2°. Nav links get a CSS-only underline that draws in with a slight overshoot (`ease-[cubic-bezier(.34,1.56,.64,1)]`) — no JS needed there.
- **One small emoji/icon moment**: the hero name has a waving 👋 that plays a brief wiggle every few seconds (not continuously) — intentionally the only "cute" animated icon on the page.
- Restraint rule (updated): playful hover/tap physics on interactive atoms and one small icon moment are in scope. Still avoid: parallax-on-everything, custom cursor, animation on *every* element, more than one signature "extra" moment per view (hero entrance + the wave count as the hero's one moment).
