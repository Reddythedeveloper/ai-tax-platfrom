# Phase 3 Blueprint — Cross-Object Navigation
## Challenge Covered: 04 (Getting Lost Between Parts of the App)

**Depends on:** Phase 2 (Ch01/02/06/07 object screens must exist, with all identity/data bugs fixed)
**Feeds into:** Phase 4 (Ch08/09/10 overlays apply on top of this navigation layer)

---

## 1. Verbatim Bullet Coverage Map (Full Traceability to Brief)

| Challenge | Bullet (verbatim from case study PDF) | Section Covering It |
|---|---|---|
| 04 | Global vs. contextual navigation | 3.1 |
| 04 | Breadcrumbs or other orientation tools | 3.1 |
| 04 | Deep linking | 3.2 |
| 04 | Returning to a previous workflow | 3.3 |
| 04 | Showing how different objects connect to each other | 3.4 |

All 5 bullets mapped. Nothing deferred without explicit note.

---

## 2. Locked Decisions (Reference: Decision_Checkpoint_Log.md)

| # | Decision | Locked Choice |
|---|---|---|
| 3.1a | Global vs. contextual nav | Contextual "Related" panel on object screens; sidebar remains the sole global nav layer |
| 3.1b | Breadcrumb style | Contextual back-link only ("← Back to X"), no persistent breadcrumb bar |
| 3.2a | Deep linking mechanism | Query params on existing routes, no new routes |
| 3.3a | Returning to previous workflow | Browser history (`navigate(-1)`) by default, plus scroll/thread memory for Messages |
| 3.4a | Object connection display | Single reusable `RelatedObjectsPanel.tsx` across all 4 object screens |

---

## 3. Global vs. Contextual Navigation + Orientation Tools

### 3.1 Component: RelatedObjectsPanel.tsx + ContextualBackLink.tsx

**Global layer (unchanged):** Sidebar (Dashboard, Client Returns, Clients, Messages, Documents) remains the only always-visible navigation, per Phase 1's AppShell.

**Contextual layer (new, per Decision 3.1a):**
- A "Related" panel appears on ReturnReview, ReturnStatus, Messages, and Documents screens whenever the current object has linked items.
- Uses `relationshipGraph.ts` (Section 6) to look up linked documents, messages, and tasks for the current object.
- Each linked item is shown as a clickable row: icon + name + type label (e.g. "📄 W-2 - Acme Corp" or "💬 Re: missing 1099").
- If an object has no linked items, the panel does not render (no empty-state clutter).

**Orientation tool (per Decision 3.1b):**
- `ContextualBackLink.tsx` renders "← Back to [Object Name]" only when the current page was reached via a RelatedObjectsPanel click, tracked through a `?from=<objectId>` query param.
- No persistent breadcrumb bar. Direct/sidebar navigation shows no back-link at all — it only appears when the user actually crossed an object boundary.

### 3.2 Evaluation Alignment
Directly satisfies both Ch04 bullets on navigation type and orientation tools — contextual nav is visually distinct from global nav, and the back-link gives explicit orientation without adding chrome to every screen.

---

## 4. Deep Linking

### 4.1 Implementation (per Decision 3.2a)

Extend existing Phase 2 routes with query parameters rather than creating new routes:
- `/returns/:id/review?highlight=field-income` — auto-scrolls to and highlights the specified `ReturnField` on load, reusing the existing click-to-highlight behavior from Ch01.
- `/messages?thread=msg-12` — auto-scrolls to and opens the specified thread in the unified feed.
- `/returns/:id/status?from=doc-7` — same status screen, arrived via a document's Related panel, triggers the ContextualBackLink.

No new screens or duplicate routes are created — this is purely additive to what Phase 2 already built.

### 4.2 Evaluation Alignment
Directly satisfies the Ch04 deep linking bullet. Because every object already carries a stable ID from Phase 0/2, this is mechanical wiring, not new architecture.

---

## 5. Returning to a Previous Workflow

### 5.1 Implementation (per Decision 3.3a)

- Default behavior across the app: browser history via `navigate(-1)`, triggered by the ContextualBackLink component.
- Exception: Messages page remembers scroll position and open thread state when a user leaves via a Related panel click and returns — implemented as local component state, not a global context provider, to avoid over-building infrastructure the brief doesn't require.

### 5.2 Evaluation Alignment
Satisfies the Ch04 bullet on returning to a previous workflow without introducing a heavier state-management layer than the brief calls for ("fake the connections... demonstrating the pattern working end-to-end").

---

## 6. Showing How Objects Connect

### 6.1 File: relationshipGraph.ts

A pure utility function, not a new data model:
- Input: any object ID (return, document, message, task)
- Output: all directly linked objects, resolved via existing fields already in the Phase 0 schema (`sourceDocumentId`, `linkedDocumentId`, `linkedTaskId`, `clientId`, `returnId`)
- No schema changes — this only traverses relationships that already exist in the seed data.

### 6.2 Component: RelatedObjectsPanel.tsx (per Decision 3.4a)

One shared component, reused identically across ReturnReview, ReturnStatus, Messages, and Documents, so the visual pattern for "here's what's connected to this" is learned once and recognized everywhere.

### 6.3 Evaluation Alignment
Directly satisfies the Ch04 bullet on showing object connections — reuse across screens reinforces a single mental model rather than four different implementations.

---

## 7. Files Summary

| File | Status | Purpose |
|---|---|---|
| `src/utils/relationshipGraph.ts` | NEW | Resolves linked objects for any given object ID |
| `src/components/RelatedObjectsPanel.tsx` | NEW | Shared "Related" section, used on 4 screens |
| `src/components/ContextualBackLink.tsx` | NEW | Renders back-link when arrived via cross-link |
| `src/pages/ReturnReview.tsx` | MODIFY | Add RelatedObjectsPanel + highlight query param support |
| `src/pages/ReturnStatus.tsx` | MODIFY | Add RelatedObjectsPanel + back-link support |
| `src/pages/Messages.tsx` | MODIFY | Add RelatedObjectsPanel + thread query param + scroll memory |
| `src/pages/DocumentsPage.tsx` | MODIFY | Add RelatedObjectsPanel |
| `src/router/routes.tsx` | MODIFY | No new routes; confirm query param handling doesn't break existing routes |

---

## 8. Explicit Non-Goals (Deferred to Phase 4)

- Full affordance visual system for editable/locked/AI states (Ch08)
- AI explanation/trust UI (Ch10)
- Any new object types beyond what Phase 0/2 already modeled

---

## 9. Do Not Touch

- Phase 1: AppShell, SessionContext, DualRoleBanner, NewClientHome, ReturningClientHome, role-based homepages
- Phase 2: Core logic of ReturnReview, ReturnStatus, Messages, Documents, Dashboard — only additive changes (Related panel + back-link + query param support) are in scope, no rewrites

---

## 10. Verification Checklist

1. Related panel appears on ReturnReview, ReturnStatus, Messages, and Documents, and only when linked items exist
2. Clicking a related item navigates correctly and passes the `?from=` param
3. ContextualBackLink appears only when arrived via a cross-link, never on direct/sidebar navigation
4. No persistent breadcrumb bar exists anywhere in the app
5. `/returns/:id/review?highlight=` correctly scrolls to and highlights the specified field
6. `/messages?thread=` correctly opens and scrolls to the specified thread
7. Browser back (`navigate(-1)`) correctly returns from any cross-linked screen
8. Messages page retains scroll position/open thread when returning from a linked document
9. `relationshipGraph.ts` introduces no new schema fields — only traverses existing IDs
10. All 4 screens use the same `RelatedObjectsPanel.tsx` component, not screen-specific duplicates
11. No Phase 1 or Phase 2 files were rewritten beyond the additive changes specified
12. `npx tsc --noEmit` — clean, 0 errors
13. `npx vite build` / `npm run dev` — clean, 0 errors
14. All 5 bullets in Section 1 explicitly reported on, with partial coverage stated honestly if applicable