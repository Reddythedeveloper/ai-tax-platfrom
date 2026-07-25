# Phase 2 Blueprint — Core Object Screens
## Challenges Covered: 01 (Source Document Traceability), 02 (Client & CPA Collaboration), 06 (Return Status & Progress), 07 (Actionable Dashboard)

**Depends on:** Phase 0 (data model, seed data, AI stub) + Phase 1 (AppShell, SessionContext, role nav, dual-role banner)
**Feeds into:** Phase 3 (Ch04 navigation links these objects together), Phase 4 (Ch08/09/10 overlay onto these screens)

---

## 1. Verbatim Bullet Coverage Map (Full Traceability to Brief)

| Challenge | Bullet (verbatim from case study PDF) | Section Covering It |
|---|---|---|
| 01 | The tax return field | 2.1 |
| 01 | The extracted value shown there | 2.1 |
| 01 | The source document it came from | 2.1 |
| 01 | The exact page or section on that document | 2.1 |
| 01 | Any transformation or calculation applied | 2.1 |
| 02 | Connects conversations to specific documents or tax issues | 2.2 |
| 02 | Distinguishes internal firm notes from client-visible messages | 2.2 |
| 02 | Tracks outstanding requests | 2.2 |
| 02 | Shows who owns the next action | 2.2 |
| 02 | Doesn't just become another generic inbox | 2.2 |
| 06 | Where the return is in the process | 2.3 |
| 06 | What's already happened | 2.3 |
| 06 | What has to happen next | 2.3 |
| 06 | Who owns the next action | 2.3 |
| 06 | Whether anything is blocking completion | 2.3 |
| 07 | What belongs on the landing page | 2.4 |
| 07 | How the most urgent work surfaces | 2.4 |
| 07 | How someone moves from a summary into action | 2.4 |
| 07 | How it supports both managers and individual preparers | 2.4 |
| 07 | How it stays usable when someone owns hundreds of returns | 2.4 |

All 20 bullets mapped. Nothing deferred without explicit note.

---

## 2. Locked Decisions (Reference: Decision_Checkpoint_Log.md)

| # | Decision | Locked Choice |
|---|---|---|
| 2.1a | Traceability interaction model | Side-by-side panel |
| 2.1b | Transformation display | Formula/breakdown view |
| 2.2a | Conversation anchoring | Contextual threads anchored to an object (no freestanding chat) |
| 2.2b | Internal vs. client-visible | Icon badges + subtle background tint, unified feed |
| 2.2c | Outstanding requests/ownership | Dedicated "Open Requests" panel |
| 2.3a | Where return is in process | Linear stepper |
| 2.3b | What's happened/next | Two-column split |
| 2.3c | Ownership/blocking | Persistent "blocked by" banner |
| 2.3-vocab | Status vocabulary for clients | Simplified client-facing labels (internal enum mapped) |
| 2.4a | Dashboard landing content | Ranked action list only, no stats strip |
| 2.4b | Urgency ranking logic | Combined score (due-date + blocking + client-visible flag) |
| 2.4c | Summary → action flow | Direct navigation, no preview panel |
| 2.4d | Manager vs. preparer view | Role-specific dashboard variants |
| 2.4e | Scaling to hundreds | Virtualized scroll + smart grouping by urgency tier |

---

## 3. Challenge 01 — Source Document Traceability

### 3.1 Screen: Return Review Interface (`/returns/:id/review`)

**Layout:**
- Left panel: the tax return form, fields listed with their current values
- Right panel (side-by-side, per Decision 2.1a): document viewer, initially empty/prompt state
- Clicking any `ReturnField` on the left:
  - Right panel loads the linked `Document` (via `sourceDocumentId`)
  - Auto-scrolls/jumps to `sourcePage` within that document
  - Highlights the specific region if page-level highlighting is feasible (fabricate a bounding box overlay on the mock document image)
  - A breakdown card appears below the field showing the formula view (per Decision 2.1b): e.g. "$45,200 (W-2 Box 1, Acme Corp) + $12,800 (W-2 Box 1, Beta LLC) = $58,000"

**Data source:** `ReturnField.sourceDocumentId`, `sourcePage`, `transformation`, `value` from Phase 0 schema — already fully modeled, no schema changes needed.

**Visual states to demonstrate (tie-in with future Ch08):**
- AI-generated field (unverified) vs. verified field should look visually distinct even in Phase 2 (a simple badge is enough now; full affordance system comes in Phase 4)

### 3.2 Evaluation Alignment
Directly satisfies all 5 Ch01 bullets: field, extracted value, source document, exact page/section, and transformation — each is explicitly wired, not merely described.

---

## 4. Challenge 02 — Client & CPA Collaboration

### 4.1 Screen: Messages / Collaboration Layer (`/messages`, plus contextual entry points from documents/tasks)

**Structural rule (per Decision 2.2a):** Every `Message`/thread MUST have a non-null anchor — either `linkedDocumentId` or `linkedTaskId` (already in Phase 0 schema). There is no "general" thread option. If a user tries to start a new message, they must first select what it's about (a document, a task, or a return issue).

**Layout:**
- Main feed: unified thread view, chronological
- Each message shows (per Decision 2.2b):
  - Icon badge: 🔒 for internal (staff-only), 👁 for client-visible
  - Subtle background tint matching the badge type
  - A small anchor chip at the top of each thread: "Re: W-2 - Acme Corp" or "Re: Task - Upload missing 1099", clickable (stub link now, real cross-nav in Phase 3)
- Sidebar/top section: **Open Requests panel** (per Decision 2.2c)
  - Lists every message where `requiresAction: true`
  - Shows `ownerOfNextAction` as a name + role badge
  - Clicking an open request scrolls to that message in the feed

### 4.2 Evaluation Alignment
Directly satisfies all 5 Ch02 bullets. The anchoring rule structurally prevents "generic inbox" drift — this is a design decision worth explaining explicitly in the walkthrough video.

---

## 5. Challenge 06 — Return Status & Progress

### 5.1 Screen: Return Status View (`/returns/:id/status`, also a summary component reused on return detail screens)

**Layout (per Decision 2.3a — linear stepper):**
- Horizontal stepper: Not Started → Gathering Docs → In Preparation → Pending Review → Filed
- Current step highlighted; a "blocked" state shows as a warning icon overlaid on the current step rather than breaking the stepper metaphor

**Two-column split below the stepper (per Decision 2.3b):**
- Left column: "What's already happened" — chronological list of completed milestones
- Right column: "What happens next" — the immediate next 1-2 required actions

**Blocking banner (per Decision 2.3c):**
- If `ReturnStatus === "blocked"`, a persistent banner appears above the stepper: "Blocked: waiting on [specific document/task name] from [owner name]"
- Banner is NOT dismissible (unlike Phase 1's dual-role banner) — it should only disappear when the blocker is actually resolved in the data

**Client-facing status vocabulary (per Decision 2.3-vocab):**
- Internal `ReturnStatus` enum stays as-is in the data model
- A mapping layer (`statusLabels.ts`) translates internal statuses to simplified client-facing text:
  - `blocked` → "We need something from you" (not "Blocked")
  - `pending_review` → "Under review by your preparer"
  - `pending_client_action` → "Awaiting your response"
- Staff view shows the raw internal status; client view shows the mapped label — same underlying data, different presentation, driven by `activeRole`

### 5.2 Evaluation Alignment
Directly satisfies all 5 Ch06 bullets plus the brief's explicit warning against exposing internal complexity to clients.

---

## 6. Challenge 07 — Actionable Dashboard

### 6.1 Screen: Dashboard (`/dashboard`) — replaces PreparerHomeStub and ReviewerHomeStub from Phase 1

**Landing content (per Decision 2.4a):** Pure ranked action list. No stats strip, no charts, no "reporting" feel.

**Ranking logic (per Decision 2.4b, already locked earlier):** Combined score =
- Due-date urgency (overdue > due today > due this week > later)
- Blocking status (a blocked item ranks higher — it needs attention to unblock)
- Client-visible/requires-action flag (items awaiting the preparer's response outrank passive items)

Each item in the list shows: return/client name, what's needed, urgency tier color, and a "Go" action.

**Summary-to-action flow (per Decision 2.4c):** Clicking any ranked item navigates directly into that return's review or status screen — no intermediate preview panel.

**Manager vs. preparer variants (per Decision 2.4d):**
- **Individual preparer dashboard:** Ranked list scoped to `assignedPreparerId === currentUser.id`
- **Manager/Admin dashboard variant:** Adds a "By Preparer" grouping toggle — same ranked list, but groupable by `assignedPreparerId` to see team workload distribution at a glance
- Role check: if `activeRole === "admin"` or a designated "manager" flag exists on the preparer role, show the grouping toggle; otherwise hide it

**Scaling to hundreds (per Decision 2.4e):**
- Use a virtualized list (render only visible rows, e.g. via react-window or equivalent) rather than rendering all items into the DOM at once
- Items auto-group under collapsible urgency-tier headers (Overdue / Due Today / This Week / Later) so the most critical group is always at the top, regardless of total count
- This dashboard should be tested against the Phase 0 "large return" bulk-generated dataset (200+ items) to confirm it stays responsive

### 6.2 Evaluation Alignment
Directly satisfies all 5 Ch07 bullets, including the two most nuanced ones (manager/preparer support, and staying usable at volume) which required explicit architectural decisions, not just visual polish.

---

## 7. Cross-Challenge Integration Notes

- The Dashboard (Ch07) ranked items should link into both the Return Status view (Ch06) and the Return Review/Traceability interface (Ch01) — these three challenges are not independent screens, they are entry points into the same underlying return object
- The Open Requests panel (Ch02) and the Dashboard (Ch07) will show overlapping urgency information from different angles (message-centric vs. return-centric) — this is intentional and should be explained as such, not treated as duplication
- Status labels (Ch06) must be used consistently anywhere a `ReturnStatus` is displayed — including within the Dashboard's ranked list — do not introduce a second status vocabulary

---

## 8. New/Modified Files This Phase

- `src/pages/ReturnReview.tsx` — new (Ch01)
- `src/components/DocumentViewerPanel.tsx` — new (Ch01)
- `src/components/TransformationBreakdown.tsx` — new (Ch01)
- `src/pages/Messages.tsx` — new (Ch02)
- `src/components/MessageThread.tsx` — new (Ch02)
- `src/components/OpenRequestsPanel.tsx` — new (Ch02)
- `src/pages/ReturnStatus.tsx` — new (Ch06)
- `src/components/StatusStepper.tsx` — new (Ch06)
- `src/components/BlockedBanner.tsx` — new (Ch06)
- `src/data/statusLabels.ts` — new (Ch06 client-facing mapping)
- `src/pages/Dashboard.tsx` — new, replaces PreparerHomeStub/ReviewerHomeStub content (Ch07)
- `src/components/RankedActionList.tsx` — new, virtualized (Ch07)
- `src/utils/priorityScore.ts` — new, combined scoring logic (Ch07)
- `src/router/routes.tsx` — updated to wire all new routes

---

## 9. Out of Scope This Phase (Explicitly Deferred)

- Cross-object breadcrumb navigation / deep linking between these screens (Phase 3, Ch04)
- Full affordance visual system for editable/locked/AI states (Phase 4, Ch08) — Phase 2 uses simple badges only as placeholders
- Progressive disclosure/search at scale beyond the Dashboard's virtualization (Phase 4, Ch09 covers this more broadly across documents)
- Full AI trust/explanation UI (Phase 4, Ch10) — the AI stub can be called for confidence scores shown as simple numbers, but no "why" explanation UI yet

---

## 10. Phase 2 Verification Checklist

- [ ] Clicking any return field opens the correct document at the correct page in the side-by-side panel
- [ ] Transformation breakdown shows an actual formula, not just a description
- [ ] Every message thread has a visible anchor (document/task) — no freestanding threads exist
- [ ] Internal vs. client-visible messages are visually distinguishable via badge + tint
- [ ] Open Requests panel lists every requiresAction=true message with correct owner
- [ ] Status stepper correctly reflects each seeded return's ReturnStatus
- [ ] Blocked returns show the non-dismissible blocking banner naming the actual blocker
- [ ] Client view shows simplified status labels; staff view shows raw internal status
- [ ] Dashboard shows a pure ranked list, no stats/reporting elements
- [ ] Ranking correctly reflects the combined score (overdue+blocked+action-needed ranks highest)
- [ ] Clicking a dashboard item navigates directly to the correct return screen
- [ ] Manager/Admin view shows the "By Preparer" grouping toggle; individual preparer view does not
- [ ] Dashboard remains responsive against the 200+ item bulk dataset (virtualized rendering confirmed)
- [ ] `npx tsc --noEmit` and `npm run dev` both run clean
