# Product

## Register

product

## Users

Internal operations staff at a Zanzibar property & construction platform, working
from a desk on desktop screens. A small team that maintains two core datasets: the
property **listings** (land and houses) and the **fundi** (skilled-tradesperson)
directory. Their context is administrative, not exploratory — they arrive with a
specific record to add, correct, verify, or remove. Accuracy and confidence matter
more than raw speed; a wrong price or a mislabelled fundi has real downstream cost.
Authorized staff only, behind login.

## Product Purpose

The internal control room for the Zanzibar property & construction platform. It is
where staff keep the public-facing catalog of listings and the fundi directory
accurate and current. Success looks like: records are fast to update and hard to get
wrong, the current state of any listing or fundi is obvious at a glance, and staff
trust the data enough to act on it without double-checking elsewhere. It is a system
of record, not a marketing surface.

## Brand Personality

**Trustworthy, precise, calm.** The voice is that of dependable institutional
tooling — quiet competence, never flashy. Copy is plain, direct, and specific
(labels over cleverness, real numbers over vague summaries). The interface should
feel like it was built by people who respect the staff's time and take the integrity
of the data seriously. Ochre is used as a deliberate, sparing action accent against a
composed navy-and-neutral base; the restraint is the brand.

## Anti-references

- **Generic Bootstrap admin templates** — interchangeable purple-gradient dashboards,
  clip-art icons, endless identical card grids, zero identity.
- **Cluttered enterprise ERP** (SAP/Oracle-era) — cramped tables, joyless density, no
  visual hierarchy, everything shouting at once.
- **Consumer/playful SaaS** — bubbly illustrations, oversized emoji, rounded-everything,
  marketing-y tone. This is a professional internal tool, not a growth funnel.

## Design Principles

1. **Data integrity you can see.** State (published, draft, verified, pending) must be
   legible at a glance and never ambiguous. The UI's first job is telling the truth
   about the record.
2. **Restraint is the brand.** One saturated action color (ochre) against a composed
   navy + neutral base. Color carries meaning; when everything is emphasized, nothing is.
3. **Respect the operator's time.** Common actions are obvious and few clicks away;
   the interface gets out of the way rather than performing.
4. **Confidence over decoration.** Quiet institutional competence beats flair. Prefer
   clear typography, honest hierarchy, and precise spacing to effects.
5. **Every state is designed.** Empty, loading, error, and edge-case states are part of
   the product, not afterthoughts — an ops tool lives in its edge cases.

## Accessibility & Inclusion

Target **WCAG 2.1 AA**. Body text ≥4.5:1 contrast (≥3:1 for large text), including
placeholders; full keyboard operability with a visible, consistent focus ring;
semantic landmarks and labelled controls for screen readers. Honor
`prefers-reduced-motion` everywhere (already wired globally in `index.css`). Status is
never communicated by color alone — pair every color cue with text or an icon.
