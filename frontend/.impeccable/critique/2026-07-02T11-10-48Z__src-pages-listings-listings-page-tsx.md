---
target: Listings page
total_score: 29
p0_count: 0
p1_count: 2
timestamp: 2026-07-02T11-10-48Z
slug: src-pages-listings-listings-page-tsx
---
# Critique — Listings page (src/pages/listings/)

Method: single-context (DEGRADED — no sub-agents per harness policy; no browser automation). Code + detect.mjs.

## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 3 | Strong states; sort direction not announced to AT, no active-filter indicator |
| 2 | Match System / Real World | 3 | Domain language excellent; compact price may obscure exact figure |
| 3 | User Control and Freedom | 2 | No undo after delete; clear-filters only in empty state |
| 4 | Consistency and Standards | 4 | Token system + shadcn conventions applied cleanly |
| 5 | Error Prevention | 3 | Confirm dialog, zod validation, save-lock on dialog |
| 6 | Recognition Rather Than Recall | 3 | Title-click-to-edit undiscoverable; kebab hidden until hover |
| 7 | Flexibility and Efficiency | 2 | No keyboard shortcuts, no bulk actions, no saved filters |
| 8 | Aesthetic and Minimalist | 4 | Restrained, strong hierarchy |
| 9 | Error Recovery | 3 | Good retry + form-stays-open; delete irreversible |
| 10 | Help and Documentation | 2 | No contextual help beyond one field hint |
| Total | | 29/40 | Good |

## Anti-Patterns Verdict

Does not look AI-generated. detect.mjs over listings + common + layout + index.css returned [] (zero findings). Committed navy+ochre OKLCH identity, no card soup, no gradient text, no eyebrows, individually-designed empty/loading/error states, status uses text+color. No browser overlay available.

## What's Working

1. State coverage exemplary — shape-matched skeleton, dim-in-place refetch, error+retry, two distinct empty variants.
2. Honest domain-fluent hierarchy — tabular figures, line-clamp titles, secondary metadata under title, right-aligned price.
3. Restraint held — ochre only on primary action + active sort.

## Priority Issues

### [P1] Permanent delete has no recovery path
System of record; confirm-fatigue means wrong deletes will happen (record + photos gone). Sonner installed. Fix: undo toast + soft-delete or optimistic-delete window. Command: /impeccable harden

### [P1] Sort state invisible to assistive tech — breaks committed WCAG AA
SortableHeader th never gets aria-sort. SC 1.3.1 / 4.1.2 gap against committed AA. Fix: aria-sort on TableHead + reflect state in accessible name. Command: /impeccable audit

### [P2] A "sold" row looks identical to an active one
Principle "data integrity you can see" only half-delivered; distinguishing requires reading status column. Fix: de-emphasize sold rows (mute title/price or bg-muted/30). Command: /impeccable colorize

### [P2] No way to clear/see active filters unless result set empty
"Clear filters" only in zero-results state; no active-filter count. Fix: Clear-all + count when hasFilters true (already computed). Command: /impeccable layout

### [P2] Primary row actions undiscoverable
Title-click-to-edit unsignaled; kebab opacity-60 until row hover, poor touch target. Fix: kebab always visible; title affordance; consider persistent Edit icon. Command: /impeccable polish

## Persona Red Flags

- Alex (power user): no keyboard shortcuts, no bulk actions, filters not written back to URL (not shareable).
- Sam (screen reader): aria-sort gap; otherwise strong (labeled buttons, global focus rings, real delete dialog).
- Fatma (ops verifier, project persona): compact prices with no exact figure on hover; no total count near title.

## Minor Observations

- Total count only in pagination footer.
- Filters read from URL on mount but not written back (not bookmarkable).
- Dense row on ~360px mobile (low priority; desktop-first users).

## Questions to Consider

- What would a confident delete look like (undo always available)?
- If the row told the whole truth, how much of the status column's job disappears?
- Users maintain a catalog — why is every action singular?
