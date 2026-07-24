# Decision Checkpoint Log — Anti Gravity 2.0

This log tracks every design decision requiring your explicit input, phase by phase.
Fill in your choice + a one-line rationale for each. This becomes raw material for your README and walkthrough video.

---

## Phase 0 — Foundation
| # | Decision | Options I'll Present | Your Choice | Rationale |
|---|---|---|---|---|
| 0.1 | Data model completeness | Approve schema in Section 4 / Request changes | | |
| 0.2 | Seed data volume & realism | Minimal (per checklist) / Richer (more edge cases) | | |
| 0.3 | AI confidence score range/distribution | Mostly high / Realistic mixed / Deliberately show failures | | |

## Phase 1 — Shell & Orientation (Ch03, Ch05)
| # | Decision | Options I'll Present | Your Choice | Rationale |
|---|---|---|---|---|
| 1.1 | What a new client sees first (Ch03) | Task list / Progress tracker / Welcome + single CTA | | |
| 1.2 | Roles to demonstrate (Ch05) | Preparer + Client (min) / + Reviewer / + Admin | | |
| 1.3 | Role-switch UX | Dropdown in header / Account-switcher modal / URL-based | | |
| 1.4 | Multi-role user handling | Toggle context banner / Separate "views" tab | | |

## Phase 2 — Core Object Screens (Ch01, Ch02, Ch06, Ch07)
| # | Decision | Options I'll Present | Your Choice | Rationale |
|---|---|---|---|---|
| 2.1 | Traceability interaction model (Ch01) | Side-by-side panel / Click-to-expand inline / Modal overlay | | |
| 2.2 | Internal vs client message distinction (Ch02) | Color-coded / Separate tabs / Icon badges | | |
| 2.3 | Status vocabulary (Ch06) | Reuse ReturnStatus enum as-is / Simplify client-facing labels | | |
| 2.4 | Dashboard prioritization logic (Ch07) | Due-date urgency / Manual priority flag / Combined score | | |

## Phase 3 — Cross-Object Navigation (Ch04)
| # | Decision | Options I'll Present | Your Choice | Rationale |
|---|---|---|---|---|
| 3.1 | Navigation model | Persistent sidebar / Breadcrumb-only / Hybrid | | |
| 3.2 | Deep-link/return-to-previous behavior | Browser back / In-app "back to task" button | | |

## Phase 4 — Systemic Overlays (Ch08, Ch09, Ch10)
| # | Decision | Options I'll Present | Your Choice | Rationale |
|---|---|---|---|---|
| 4.1 | Affordance visual language (Ch08) | Border styles / Icon system / Color + icon combo | | |
| 4.2 | Progressive disclosure pattern (Ch09) | Accordion / Drill-down pages / Expandable table rows | | |
| 4.3 | AI trust/correction UX (Ch10) | Inline "why" tooltip / Expandable evidence panel / Side drawer | | |

## Phase 5 — Polish & Submission
| # | Decision | Options I'll Present | Your Choice | Rationale |
|---|---|---|---|---|
| 5.1 | README structure | Bullet list real-vs-fake / Narrative paragraph | | |
| 5.2 | Video walkthrough order | Challenge-by-challenge / Role-by-role journey | | |
