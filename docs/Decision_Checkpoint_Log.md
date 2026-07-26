# Decision Checkpoint Log — Tax Platform Case Study

This log tracks structural design decisions, role architecture updates, and feature refinements across build phases.

---

## Phase 4.5 — Client Experience Polish (Part 1)

### Decision 4.5a — Role Model Restructure to 5 Role Identities
- **Decision**: Replace generic `'taxpayer'` role with three dedicated client role identities: `business_owner`, `salaried_employee`, and `trader`. Restrict staff roles to `preparer` and `reviewer`. Remove admin and seasonal staff roles.
- **Rationale**: Differentiates the client UX by actual tax situation complexity while focusing staff workflows on core preparation and supervisory review. This is an intentional scope refinement, preserving and enhancing Ch05 role coverage.

### Decision 4.5b — Role-Scoped Required Documents Checklist
- **Decision**: Add a `RequiredDocumentsChecklist` component to client homepages customized per role profile (`salaried_employee`: W-2/Form 16, interest certs, investment proofs; `business_owner`: P&L, balance sheet, expense receipts, GST; `trader`: Broker P&L, Form 8949, trading account statements) with an `"X of Y ready"` progress bar.
- **Rationale**: Provides clear, proactive guidance for doc collection, reducing onboarding friction.

### Decision 4.5c — Preparer Client List Role Tags
- **Decision**: Render visual role badges (`Business Owner`, `Salaried Employee`, `Trader`) on preparer-facing client directory lists (`ClientsPage`).
- **Rationale**: Enables tax preparers to instantly identify client complexity and document expectations at a glance.

### Decision 4.5d — Context-Aware Messaging Labels
- **Decision**: Nav link and header labels display "Chats with Clients" when `activeRole === 'preparer'` or `'reviewer'`, and "Chats" when `activeRole` is a client role (`salaried_employee`, `business_owner`, `trader`). Driven strictly by activeRole.
- **Rationale**: Reflects proper perspective (clients communicate via "Chats", staff communicate via "Chats with Clients").

### Decision 4.5e — Dashboard Manager Grouping Attaches to Reviewer
- **Decision**: Attach Decision 2.4d's "By Preparer" manager-grouping toggle on the Dashboard strictly to the `reviewer` role.
- **Rationale**: Ensures supervisory review staff maintain team workload oversight in the absence of a separate admin role.

---

## Phase 4.5 — Staff Interactivity & Unified Flagged Items (Part 2)

### Decision 4.5f — ActiveRole-Driven Chat Labeling
- **Decision**: Ensure Sarah Chen's dual-role setup (`preparer` + `salaried_employee`) dynamically updates all chat labels strictly based on `activeRole` toggle.
- **Rationale**: Enables live dual-role testing without label caching or role membership bugs.

### Decision 4.5g — Internal Preparer-Reviewer Messaging
- **Decision**: Finalize internal staff messaging (`visibility: 'internal'`) anchored to specific returns/documents, allowing preparers and reviewers to exchange review comments.
- **Rationale**: Provides distinct internal collaboration channels separate from client-facing chats.

### Decision 4.5h — Unified Flagged Items Page (`FlaggedItemsPage`)
- **Decision**: Create a dedicated `/flagged` page combining flags from 3 sources (**AI Flags**, **Reviewer Flags**, **Preparer Flags**) with source badges and direct working links to return review screens.
- **Rationale**: Unifies all review flags for reviewer oversight with 1-click deep linking (no intermediate preview panel, per Decision 2.4c).

---

## Phase 4.5 — Collaborative "Get Started" Questionnaire Flow (Part 4)

### Decision 4.5i — Collaborative Stepper Questionnaire Flow (`QuestionnaireFlow`)
- **Decision**: Wire the "Get Started" checklist action to a new `/onboarding/questionnaire` page. Implement a Sprintax-inspired stepper UI pattern (section sidebar + progress percentage bar) while maintaining a fully collaborative CPA/preparer interaction model.
- **Rationale**: Keeps questionnaire sections role-aware (`salaried_employee`, `business_owner`, `trader`), emits live section-completion updates to the preparer dashboard ("Robert Taylor completed Section 2 of 3"), and anchors question-level clarification requests directly into "Chats with Clients" and Open Requests.


