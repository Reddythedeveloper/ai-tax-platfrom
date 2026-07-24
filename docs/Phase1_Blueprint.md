# Phase 1 Blueprint — Shell & Orientation
## Challenges Covered: 03 (Where to Start), 05 (Role-Aware Experiences)

**Depends on:** Phase 0 (data model, seed data, AI stub, SessionContext, component scaffolding)
**Feeds into:** All later phases — every subsequent screen is viewed through this shell

---

## 1. Purpose of Phase 1

Phase 1 builds the frame every other screen sits inside: the app shell, the role-switching mechanism, and the new-client first-run experience. Nothing built here is challenge-specific content (that's Phase 2) — this is the container and the entry point.

---

## 2. Locked Decisions (Reference: Decision_Checkpoint_Log.md)

| Decision | Locked Choice |
|---|---|
| 1.1 — First screen for new client | Task-list-first homepage, first item visually emphasized as "Start here" |
| 1.2 — Roles to demonstrate | Preparer + Client + Reviewer (3 roles) |
| 1.3 — Role-switch UX | Account-switcher modal (Slack-style) |
| 1.4 — Dual-role handling | Persistent toggle context banner |

---

## 3. Challenge 03 — Where to Start

### 3.1 Screen: New Client Homepage (`/` when activeRole = "taxpayer/client" and onboardingStatus = "new")

**Layout:**
- Top: minimal header (logo, account-switcher trigger, no clutter)
- Hero zone: single most urgent to-do item, visually distinct (larger card, accent color, "Start here" label)
- Below hero: remaining to-do items in a simple ranked list (documents needed, questionnaire items, tasks)
- Persistent left sidebar: Documents, Messages, Return Status, Tasks (all accessible but not competing for first attention)

**Data source:** Phase 0 seed data — the client flagged `onboardingStatus: "new"` and their associated `Task`/`Document`/`ReturnField` records.

**Interaction requirements:**
- Clicking the hero "Start here" item navigates to that task's detail view (can be a stub screen in Phase 1, fully built in Phase 2)
- List items show status (not started / in progress) using `AffordanceTag` scaffolding from Phase 0
- No modal, no walkthrough tour, no forced tutorial — clarity must come from layout alone (per brief: "no training")

**What changes once onboarding is complete:**
- Returning clients (onboardingStatus: "in_progress" or "complete") see the same shell but the homepage becomes a normal dashboard-style view (built fully in Phase 2, Ch07) rather than the hero-emphasized new-client view

### 3.2 Evaluation Alignment
Directly satisfies: "first-time user knows their next action within 10 seconds" and "how the interface changes once onboarding is done" [case study Ch03].

---

## 4. Challenge 05 — Role-Aware Experiences

### 4.1 Roles Implemented This Phase
Preparer, Client/Taxpayer, Reviewer (per locked Decision 1.2). Admin and Seasonal Staff are out of scope for this build.

### 4.2 App Shell (`AppShell.tsx` — now implemented, not placeholder)

- Global navigation adapts its items based on `activeRole` from SessionContext:
  - **Client view:** Home, Documents, Messages, Tasks
  - **Preparer view:** Dashboard, My Returns, Clients, Messages
  - **Reviewer view:** Review Queue, Flagged Items, Messages
- Header includes account-switcher trigger (avatar/name, click to open modal)

### 4.3 Account-Switcher Modal

- Triggered by clicking avatar/name in header
- Modal lists available roles/accounts for the current seed user (e.g. Sarah Chen: Preparer, Personal Taxpayer)
- Selecting a role calls `switchRole()` from SessionContext, closes modal, re-renders shell navigation
- Modal styling: simple list with role icon, role label, and a checkmark on the currently active role

### 4.4 Dual-Role Context Banner

- Applies specifically to the seed user with both `preparer` and `taxpayer` roles (Sarah Chen, per Phase 0 seed data)
- When `activeRole === "taxpayer"` AND the user also has a `preparer` role: show a persistent banner at the top of the content area: "You're viewing your own return as a client. [Switch back to Preparer view]"
- Banner is dismissible per session but reappears on next role switch into taxpayer context
- Banner link opens the account-switcher modal directly

### 4.5 Evaluation Alignment
Directly satisfies: "how navigation changes by role," "how a user with multiple roles switches context," "how it handles a firm employee who also has a personal return in the system" [case study Ch05].

---

## 5. New/Modified Files This Phase

- `src/components/AppShell.tsx` — full implementation (was placeholder)
- `src/components/AccountSwitcherModal.tsx` — new
- `src/components/DualRoleBanner.tsx` — new
- `src/pages/NewClientHome.tsx` — new
- `src/pages/PreparerHomeStub.tsx` — new (stub, full dashboard built in Phase 2/Ch07)
- `src/pages/ReviewerHomeStub.tsx` — new (stub)
- `src/router/routes.tsx` — updated to route by role + onboarding status
- `src/contexts/SessionContext.tsx` — confirm `switchRole()` triggers shell re-render (should already work from Phase 0)

---

## 6. Out of Scope This Phase (Explicitly Deferred)

- Full preparer dashboard content (Phase 2, Ch07)
- Full document/message/task detail screens (Phase 2)
- Cross-object navigation/breadcrumbs (Phase 3, Ch04)
- Any AI-generated content display (Phase 4, Ch10)

Do not let Antigravity build ahead into these areas during Phase 1.

---

## 7. Phase 1 Verification Checklist

- [ ] New client with `onboardingStatus: "new"` sees hero-emphasized "Start here" item, not a generic dashboard
- [ ] First-time homepage requires zero clicks to identify next action
- [ ] Navigation items differ correctly across Preparer / Client / Reviewer roles
- [ ] Account-switcher modal opens, lists correct roles for the active seed user, and switches context on selection
- [ ] Dual-role banner appears only for the seed user with both preparer + taxpayer roles, only when in taxpayer context
- [ ] Banner links back to account-switcher modal correctly
- [ ] No Phase 2+ content (full dashboards, document details, AI output) has been built
- [ ] `npx tsc --noEmit` passes with no errors
- [ ] `npm run dev` runs without runtime errors when switching roles
