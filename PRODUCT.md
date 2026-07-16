# Product

## Register

product

## Users

Internal staff of a Zanzibar property & construction platform — a small team of
admins and operators. They are not technical. They spend their day entering and
maintaining two kinds of records: property listings (land and houses for sale)
and a directory of *fundis* (skilled construction workers: masons, electricians,
plumbers, carpenters, painters). They work at a desk or on a tablet, often with
a phone in hand relaying details from a seller or a fundi. Their job is data
stewardship: get listings online quickly and accurately, keep contact details
current, mark things sold, and keep the fundi directory trustworthy.

## Product Purpose

An internal admin dashboard to manage listings and fundis for a Zanzibar
property/construction marketplace. It exists so a non-technical operator can
create, edit, photograph, filter, and retire records fast and without mistakes.
Success looks like: a new listing with photos goes live in under a minute, the
data table makes it trivial to find any record, and nothing is ever lost to a
silent failure or an unlabeled error.

## Brand Personality

Grounded, trustworthy, East-African-coastal. Three words: **solid, warm,
professional.** The visual voice is deep navy (authority, trust — the language
of property and finance) warmed by an ochre/amber accent that evokes Zanzibar
stone, earth, and the construction trade. It should feel like a tool a serious
local business runs on — not a Silicon Valley SaaS template, not a generic
purple-gradient admin skin.

## Anti-references

- Default shadcn "new-york" purple/blue theme — the giveaway that no one designed it.
- Generic bootstrap-era admin panels (AdminLTE, SB Admin): boxy cards everywhere, cramped tables.
- Over-decorated dashboards: gradient hero-metric cards, glassmorphism, chart-everything.
- Anything that feels cold or corporate-Western; this is a local Zanzibar business.

## Design Principles

1. **The tool disappears into the task.** Familiar, predictable affordances; no invented widgets for standard jobs. Operators should never pause at a strange control.
2. **Never a blank screen, never a silent failure.** Every fetch has loading, empty, and error states. Every action gives feedback (toast). Every destructive action confirms.
3. **Speed of entry over polish of chrome.** The create/edit forms are the core surface — fast, forgiving, inline-validated. Photos preview immediately.
4. **Grounded, not decorated.** Navy + ochre carry identity through structure and accent, not ornament. Density where data lives; calm everywhere else.
5. **Trust through legibility.** Real contrast, clear hierarchy, honest status labels (active/sold). A non-technical user should always know what they're looking at.

## Accessibility & Inclusion

WCAG 2.1 AA target. Body text ≥4.5:1 contrast, large/UI text ≥3:1. Full keyboard
operability for tables, forms, and dialogs. Visible focus rings. Status conveyed
by label + color, never color alone. `prefers-reduced-motion` honored on all
transitions. Tablet width (768px) is a first-class layout, not an afterthought.
