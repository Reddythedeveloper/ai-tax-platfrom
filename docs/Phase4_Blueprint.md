# Phase 4 Blueprint — Systemic Overlays
## Challenges Covered: 08 (Clickable vs. Editable), 09 (Complexity Made Navigable), 10 (Trustworthy AI)

**Depends on:** Phase 2 (object screens exist) + Phase 3 (cross-object navigation exists)
**Feeds into:** Phase 5 (Polish & Submission only — no new challenges after this)

---

## 1. Verbatim Bullet Coverage Map

| Challenge | Bullet (verbatim from case study PDF) | Section Covering It |
|---|---|---|
| 08 | What can be clicked | 4.1 |
| 08 | What can be edited | 4.1 |
| 08 | What is AI-generated | 4.1 |
| 08 | What has been verified | 4.1 |
| 08 | What requires approval | 4.1 |
| 08 | What cant be changed, and why | 4.1 |
| 09 | Progressive disclosure | 4.2 |
| 09 | Search and filtering | 4.2 |
| 09 | Hierarchy of information | 4.2 |
| 09 | Summary vs. detail views | 4.2 |
| 09 | Persistent context | 4.2 |
| 09 | Moving between high-level review and source-level detail | 4.2 |
| 10 | What the AI did | 4.3 |
| 10 | Why it made a recommendation | 4.3 |
| 10 | What evidence supports it | 4.3 |
| 10 | What uncertainty exists | 4.3 |
| 10 | What action they should take | 4.3 |
| 10 | How to correct the AI without breaking their workflow | 4.3 |

All 18 bullets mapped.

---

## 2. Locked Decisions
Reference: Decision_Checkpoint_Log.md Phase 4 section (4.1a, 4.2a, 4.2b, 4.2c, 4.3a)

---

## 3. Challenge 08 — Clickable vs. Editable

### 3.1 Component: InteractionStateToken.tsx (shared visual system)

A single set of visual tokens, applied consistently across ReturnReview, TasksPage, DocumentsPage, and Messages:

| State | Visual Treatment |
|---|---|
| AI-generated (unverified) | Dashed border + small robot/sparkle icon badge |
| Verified | Solid green badge (already exists in ReturnReview — extend, don't replace) |
| Editable | Cursor-pointer affordance + subtle hover highlight |
| Locked / read-only | Muted/greyed text, lock icon, no hover state |
| Requires approval | Amber badge + "Pending Approval" label |

Each state also includes a one-line "why" on hover/click (e.g. locked field shows tooltip: "Locked because this return has been filed").

### 3.2 Evaluation Alignment
Satisfies all 6 Ch08 bullets by giving every data point in the app one of these 5 states, visually distinct and explained on demand.

---

## 4. Challenge 09 — Complexity Made Navigable

### 4.1 Progressive Disclosure (per Decision 4.2a)
Reuse the collapsible urgency-tier group pattern from Dashboard. Apply to: Documents (grouped by client, collapsible), Tasks (grouped by urgency, collapsible), Messages (grouped by return/anchor object, collapsible).

### 4.2 Search & Filtering (per Decision 4.2c) — Two-Stage Build

**Stage 1 — Local/per-page search:**
- Build `useLocalSearch.ts` hook — a shared, reusable search/filter utility.
- Apply to Documents (filter by client, doc type, date), Tasks (filter by urgency, status), Messages (filter by anchor object, visibility type), Clients (filter by name, status).
- Each page's search bar is scoped to that page's data only.

**Stage 2 — Global search:**
- Build `globalSearchIndex.ts` — aggregates the SAME data sources `useLocalSearch` already queries (documents, tasks, messages, clients, returns) into one combined searchable index.
- Add a global search bar in the AppShell header (Phase 1 shell, additive only).
- Results grouped by type (Documents / Tasks / Messages / Clients / Returns), clicking a result deep-links via Phase 3's query-param pattern.

### 4.3 Hierarchy of Information
Existing screens already establish: Dashboard (summary) → Client Returns (list) → Return Review/Status (detail) → Document Viewer (source). Phase 4 makes this hierarchy explicit via breadcrumb-free contextual back-links already built in Phase 3 — no new work needed here beyond confirming consistency.

### 4.4 Summary vs. Detail Views
Home pages (client) and Dashboard (preparer) are summary views; Tasks/Documents/Messages full pages are list views; ReturnReview/Document Viewer are detail views. Confirm this 3-tier pattern is visually distinct (e.g. summary = cards, list = rows, detail = side-by-side panels) — already mostly true, audit and adjust as needed.

### 4.5 Persistent Context (per Decision 4.2b)
Sticky header component showing current client name + return year, visible while scrolling any deep content screen (ReturnReview, DocumentsPage detail, long Messages threads).

### 4.6 High-Level to Source-Level Movement
Already substantially built via Phase 3's RelatedObjectsPanel and deep linking — audit that this flow works end-to-end from Dashboard → Return → Document → back, with no dead ends.

### 4.7 Evaluation Alignment
Satisfies all 6 Ch09 bullets — 3 are net-new builds (search stages, persistent header), 3 are audits/extensions of Phase 2/3 work already in place.

---

## 5. Challenge 10 — Trustworthy AI

### 5.1 Component: AIExplanationPanel.tsx

For every AI-generated field/recommendation (extraction values, flagged discrepancies, suggested corrections), clicking an "AI" badge (from Ch08's token system) opens a small panel showing:
- **What it did:** "Extracted $58,000 as total wages from 2 W-2 documents"
- **Why:** "Sum of Box 1 values across all uploaded W-2s for this client"
- **Evidence:** Thumbnail links to the specific source documents (reusing Phase 2's DocumentViewerPanel)
- **Confidence (per Decision 4.3a):** "92% — High confidence" shown as a small badge, always percentage + label together
- **Uncertainty:** If confidence is below a threshold (e.g. 80%), an explicit callout: "Low confidence — please verify manually"
- **Suggested action:** A clear one-line next step: "Verify" or "No action needed"

### 5.2 Correction Workflow
Clicking "Verify" or "Edit" on an AI-generated field opens the field for direct editing (using Ch08's editable state) — no separate modal or workflow break. Once edited, the field's badge changes from AI-generated to Verified automatically.

### 5.3 Evaluation Alignment
Satisfies all 6 Ch10 bullets — what/why/evidence/uncertainty/action are all explicit fields in the panel; correction happens inline without breaking the user's flow.

---

## 6. Files Summary

| File | Status | Purpose |
|---|---|---|
| `src/components/InteractionStateToken.tsx` | NEW | Shared Ch08 visual token system |
| `src/hooks/useLocalSearch.ts` | NEW | Shared per-page search/filter logic |
| `src/utils/globalSearchIndex.ts` | NEW | Aggregated global search index, built on local search sources |
| `src/components/GlobalSearchBar.tsx` | NEW | Header search bar, in AppShell |
| `src/components/PersistentContextHeader.tsx` | NEW | Sticky client/return context header |
| `src/components/AIExplanationPanel.tsx` | NEW | Ch10 trust/explanation panel |
| `src/pages/ReturnReview.tsx` | MODIFY | Apply InteractionStateToken + AIExplanationPanel |
| `src/pages/DocumentsPage.tsx` | MODIFY | Apply local search + progressive disclosure audit |
| `src/pages/TasksPage.tsx` | MODIFY | Apply local search |
| `src/pages/Messages.tsx` | MODIFY | Apply local search |
| `src/pages/ClientsPage.tsx` | MODIFY | Apply local search |
| `src/shell/AppShell.tsx` | MODIFY | Add GlobalSearchBar (additive only) |

---

## 7. Explicit Non-Goals
- No new object types or schema changes
- No real AI model — confidence scores and explanations remain fabricated per Phase 0's AI stub

## 8. Do Not Touch
Phase 1 shell logic beyond adding GlobalSearchBar; Phase 2/3 core data-fetching logic beyond the additive changes above.

## 9. Verification Checklist
1. All 5 interaction states visually distinct across all 4 applicable screens
2. Local search works independently on Documents, Tasks, Messages, Clients
3. Global search returns results from all 5 object types, grouped, and deep-links correctly
4. Progressive disclosure (collapsible groups) works on Documents, Tasks, Messages
5. Persistent context header stays visible while scrolling on 3 target screens
6. AIExplanationPanel shows all 6 required elements for at least 2 different AI-generated fields
7. Confidence always shows percentage + label together, never one alone
8. Editing an AI-generated field changes its badge to Verified automatically
9. No dead ends in Dashboard → Return → Document → back flow
10. `npx tsc --noEmit` and `npm run dev` clean
11. All 18 bullets in Section 1 explicitly reported on