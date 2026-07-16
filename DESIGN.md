# Design

Visual system for the Zanzibar property & construction admin dashboard.
Register: **product**. Strategy: **Restrained** — tinted navy neutrals, a single
ochre accent reserved for primary actions and current state.

## Color

All colors authored in OKLCH. Light theme is primary; a dark theme token set is
provided for parity. The base neutral ramp is tinted slightly toward the navy
brand hue (~260) rather than pure gray, so surfaces feel cohesive, not clinical.

### Light theme (default)

| Role | Token | OKLCH | Notes |
|---|---|---|---|
| App background | `--background` | `oklch(0.985 0.004 260)` | cool off-white, faint navy tint |
| Content surface | `--card` | `oklch(1 0 0)` | true white cards/panels |
| Sidebar surface | `--sidebar` | `oklch(0.21 0.035 260)` | deep navy panel |
| Ink (primary text) | `--foreground` | `oklch(0.23 0.03 260)` | near-navy charcoal, ~13:1 on bg |
| Muted text | `--muted-foreground` | `oklch(0.5 0.02 260)` | ≥4.6:1 on bg, still readable |
| Primary / brand | `--primary` | `oklch(0.28 0.045 260)` | deep navy (buttons, headings) |
| Accent | `--accent` (ochre) | `oklch(0.64 0.13 62)` | #C97A2B family — primary CTAs, active nav |
| Border | `--border` | `oklch(0.92 0.006 260)` | hairline, tinted |
| Ring (focus) | `--ring` | `oklch(0.64 0.13 62)` | ochre focus ring |

### Semantic status

| State | Hue | Use |
|---|---|---|
| Active/success | `oklch(0.6 0.12 150)` green | listing "active" badge |
| Sold/neutral | slate `oklch(0.55 0.02 260)` | listing "sold" badge |
| Warning | `oklch(0.7 0.13 75)` amber | — |
| Destructive | `oklch(0.55 0.19 25)` red | delete actions, errors |

Accent is used **only** for: primary buttons, the active nav item, focus rings,
and current-selection indicators. Never as decoration or on inactive states.

## Typography

One family: **Inter** (variable), via system fallback stack. Product UI needs no
display/body pairing. Fixed rem scale (not fluid); ratio ~1.2.

| Element | Size / weight |
|---|---|
| Page title (h1) | 1.5rem / 600 |
| Section (h2) | 1.125rem / 600 |
| Body / table | 0.875rem / 400 |
| Label / caption | 0.8125rem / 500 |
| Numeric stats | 1.875rem / 650, tabular-nums |

Tabular figures (`font-variant-numeric: tabular-nums`) on all prices, counts, stats.

## Layout

- **App shell:** fixed navy sidebar (240px) + content area. Sidebar collapses to
  an icon rail / sheet below 1024px; below 768px it becomes a top bar + drawer.
- Content max-width 1400px, generous 24–32px gutters.
- Cards used sparingly — for the stat row and form panels only. Tables live on
  the page surface, not nested in cards-within-cards.
- Spacing scale: 4/8/12/16/24/32/48. Vary it for rhythm.

## Components

shadcn/ui primitives (Radix underneath), re-themed via the tokens above — not the
default palette. Every interactive element ships default / hover / focus / active
/ disabled / loading states. Tables get row hover tint (accent at ~6% alpha),
sortable headers, sticky header. Loading = skeleton rows, not center spinners.
Empty states teach ("No listings yet — add your first" with a CTA), never blank.

## Motion

150–250ms, ease-out. Motion only conveys state: dialog in/out, toast slide,
row hover, button press. No page-load choreography. All transitions have a
`prefers-reduced-motion: reduce` path (instant / crossfade).
