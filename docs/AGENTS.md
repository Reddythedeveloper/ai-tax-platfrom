# AGENTS.md
## Instructions for Antigravity Agent — Tax Platform Case Study

This file tells the agent how to behave, what to prioritize, and how to structure work on this project.
Read this file, along with `docs/AI_Engineer_Case_Study_Updated.pdf` and `docs/Phase0_Blueprint.md`, before making any implementation decisions.

---

## 1. Project Context

This is a candidate case study submission, not a production system. The original brief is in
`docs/AI_Engineer_Case_Study_Updated.pdf`. It explicitly states:

- The FRONTEND is what is being graded (visual design, interaction design, information architecture, UX feel)
- Backend, AI, and data logic should be QUICK AND DIRTY — hardcoded data, mocked APIs, and stub functions are preferred over real infrastructure
- Do NOT build real OCR, real AI models, real authentication, or a real messaging backend
- Simulate all AI outputs (extraction, confidence scores, recommendations, warnings) with plausible fabricated data
- The goal is a working, clickable prototype that demonstrates the concept end-to-end for each assigned challenge

Refer to `docs/Phase0_Blueprint.md` for the approved shared data model, folder structure, and phase plan. Do not deviate from that architecture without flagging the change first.

---

## 1.2 Revised Scope & Role Model Architecture (Phase 4.5 Decision)

By explicit system design decision, the application scope is intentionally restricted to 5 role identities total:
- **Client Roles**: `business_owner`, `salaried_employee`, `trader`
- **Staff Roles**: `preparer`, `reviewer`

Admin and seasonal staff roles are explicitly out of scope for this build and have been removed. This is a deliberate design refinement, not an oversight. Individual taxpayer coverage is fully preserved and enhanced by specializing into 3 distinct tax profiles (Business Owner, Salaried Employee, Trader). Decision 2.4d's manager-grouping toggle on the Dashboard attaches strictly to the `reviewer` role.

---

## 2. Assigned Challenges

[FILL IN: list the specific challenge numbers assigned, e.g. "01, 02, 05, 07, 10"]

Only build screens for these challenges unless told otherwise. Each challenge's full requirements and evaluation criteria are detailed on its dedicated page in the case study PDF — read that page before building its screen.

---

## 3. Build Order (Do Not Reorder)

Follow this phase sequence strictly. Do not start a later phase until the prior phase's checklist is confirmed complete:

1. Phase 0 — Foundation: data model, seed data, AI stub module, role/session context, component scaffolding
2. Phase 1 — Shell & Orientation: Challenges 03, 05
3. Phase 2 — Core Object Screens: Challenges 01, 02, 06, 07
4. Phase 3 — Cross-Object Navigation: Challenge 04
5. Phase 4 — Systemic Overlays: Challenges 08, 09, 10
6. Phase 5 — Polish & Submission: README, edge cases, walkthrough prep

Phase 3 depends on Phase 2's objects existing. Phase 4 depends on Phase 1-3 screens existing to retrofit onto. Do not build Phase 4 concerns as standalone pages.

---

## 4. Non-Negotiable Rules

- One shared mock dataset. Every screen reads from the same data layer — do not create per-screen throwaway data.
- One shared AI stub function. Do not write separate fake-AI logic per screen.
- One shared role/session context. Do not hardcode role-specific screens independently.
- One shared component library for status badges, affordance tags, and AI confidence indicators. Reuse across every relevant screen.
- Every data state referenced by a challenge (e.g. AI-generated, verified, locked, editable for Challenge 08) must appear in seed data, not just described.
- Do not add real backend services, real OCR, real authentication, or a real database. Flag me if you think one is needed instead of just doing it.

---

## 5. Decision-Making Boundaries

The following decisions have already been made by the human lead and must NOT be changed without asking first:
- Data model structure (see Phase0_Blueprint.md Section 4)
- Phase order and challenge groupings (Section 2 above)
- Folder structure (Phase0_Blueprint.md Section 9)

The following are safe for you to decide autonomously:
- Component internals, styling details, naming conventions
- File/module organization within the agreed folder structure
- Test scaffolding, helper utilities, code comments
- Exact copy/microcopy on screens (flag anything you're unsure about)

---

## 6. Verification Requirement

After completing each phase, produce a short summary listing:
1. Which challenge-specific evaluation criteria (quoted from the case study PDF) this phase's screens address
2. Any assumptions made where the brief was ambiguous
3. Screenshots or a description of what's clickable/testable

Do not proceed to the next phase until this summary has been reviewed.

---

## 7. Output Expectations

- Every screen must be genuinely clickable, not a static mockup
- Include multiple data states and edge cases per screen, not a single happy path
- Track in comments or a running note which parts are "real" (working UI logic) vs. "simulated" (fake data standing in for a real backend/AI) — this feeds the final README
