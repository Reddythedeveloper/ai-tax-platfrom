# 💼 AI-Powered Tax Platform

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel%20Deployment-000000?logo=vercel&logoColor=white)](#-hosted-live-demo)
[![React](https://img.shields.io/badge/React-19.x-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Build](https://img.shields.io/badge/Build-Passing-22C55E?logo=githubactions&logoColor=white)](#-getting-started--scripts)
[![Roles](https://img.shields.io/badge/Role%20Architecture-5%20Active%20Roles-818CF8?logo=auth0&logoColor=white)](#-five-role-identity-architecture)

An enterprise-grade, multi-role web platform designed for tax preparation firms and individual clients. It replaces fragmented emails and spreadsheets with real-time source document traceability, role-aware navigation, actionable workload prioritization, collaborative client questionnaires, and transparent AI explanations.

---

## 🌐 Hosted Live Demo & Source Code

- **Live Prototype URL**: [https://ai-tax-platfrom.vercel.app](https://ai-tax-platfrom.vercel.app)
- **GitHub Repository**: [https://github.com/Reddythedeveloper/ai-tax-platfrom](https://github.com/Reddythedeveloper/ai-tax-platfrom)

### 💡 Quick Testing & Role Switching
> **Instant Role Testing**: Click the **Account Switcher** (top right profile icon / role pill) to switch live between any of the 5 seeded role accounts (e.g., Emily Davis as *Business Owner*, Robert Taylor as *Salaried Employee*, Lisa Anderson as *Trader*, Sarah Chen as *Preparer/Reviewer*). **No real authentication or password required.**

---

## 🌟 Key Features

- **📄 Source Document Traceability**: Side-by-side tax return review connecting return fields directly to source documents with page and box citations (e.g., `Page 1, Box 1`), extracted values, and calculation transformations.
- **👥 5 Role Identity Architecture**: Dedicated client profiles (`business_owner`, `salaried_employee`, `trader`) and staff profiles (`preparer`, `reviewer`) with live context switching and route guards.
- **📋 Collaborative Onboarding Questionnaire**: Multi-step onboarding flow (`QuestionnaireFlow`) featuring a Sprintax-inspired stepper UI, live preparer section completion notifications, and question-level message anchoring.
- **💬 Document & Item Messaging**: Embedded messaging anchored to specific documents, returns, and questionnaire items with strict `client_visible` (👁️) vs `internal` staff notes (🔒) privacy controls.
- **⚡ Actionable CPA Workload Dashboard**: Priority-scored CPA dashboard organizing returns by urgency tiers (Overdue, Due Soon, Awaiting Client, AI Flags) with a "By Preparer" manager-grouping toggle for reviewers.
- **🚩 Unified Flagged Items Queue**: Centralized review page (`/flagged`) aggregating **AI Flags**, **Reviewer Flags**, and **Preparer Flags** with direct 1-click return review deep links.
- **🏷️ Affordance Token System**: Visual state tokens for data states (`ai_generated` 🤖, `verified` ✓, `editable` ✏️, `locked` 🔒, `requires_approval` ⚠️).
- **🔍 Role-Scoped Search Engine**: Global `Ctrl+K` search and local page search strictly scoped to active role permissions.

---

## 👥 Five Role Identity Architecture

The platform provides tailored user experiences across client and CPA personas without splintering into separate products:

| Persona | Role Key | Role Badge & Name | Primary Capability |
| :--- | :--- | :--- | :--- |
| **Client** | `business_owner` | 💼 Business Owner | Financial document checklist (P&L, Balance Sheet, GST), return status, in-place popup file uploader. |
| **Client** | `salaried_employee` | 👔 Salaried Employee | W-2 wage confirmation, IRA & dependent deductions checklist, multi-step questionnaire flow. |
| **Client** | `trader` | 📈 Trader / Investor | Broker P&L statements, Form 8949 capital gains lot confirmation, trading account checklist. |
| **Staff** | `preparer` | 📋 Tax Preparer | Actionable workload dashboard sorted by urgency score, client returns list, client directory tags, client-visible chats. |
| **Staff** | `reviewer` | 🔍 Supervisory Reviewer | Review queue with "By Preparer" manager-grouping toggle, unified `/flagged` items queue, internal preparer comments. |

> **Dual-Role Capabilities**: Users holding both professional and client roles (e.g. Sarah Chen: `preparer` + `salaried_employee`) can switch active roles seamlessly with live navigation and header branding updates ("Chats with Clients" vs "Chats").

---

## 🛠️ Feature Modules Overview

### 1. Source Document Traceability (`ReturnReview.tsx`)
Connects tax return values directly to the original source document. Clicking any line item displays the exact page citation, extracted raw value, confidence score, and calculation logic side-by-side with an interactive document viewer.

### 2. Collaborative Stepper Questionnaire (`QuestionnaireFlow.tsx`)
A multi-step onboarding questionnaire with role-specific questions for Salaried Employees, Business Owners, and Traders. Completing a section automatically notifies the assigned CPA, and clients can click **"💬 Ask Preparer about this Question"** to anchor a chat message directly to any question.

### 3. Actionable Workload Dashboard (`Dashboard.tsx`)
Automatically calculates priority scores for tax returns based on due dates, open tasks, unread client messages, and AI confidence flags. Sorts work into collapsible urgency tiers so staff know what to work on next.

### 4. Unified Flagged Review Queue (`FlaggedItemsPage.tsx`)
Aggregates flags from AI confidence warnings, reviewer comments, and preparer questions into a single queue filtered by source, enabling reviewers to jump straight to field-level review.

---

## ⚠️ Known Scope & Architecture Notes

- **Client-Side Data Store**: Data persistence and messaging run against a shared client-side in-memory store (`src/data/mockDb.ts`). No external SQL/NoSQL backend database is required.
- **Simulated AI & OCR Outputs**: Document extraction values, confidence scores, and reasoning explanations use structured mock datasets (`src/data/seed.ts`). No live third-party OCR API or LLM service is invoked.
- **5-Role Model Focus**: Scope is intentionally focused on 5 active role identities (`business_owner`, `salaried_employee`, `trader`, `preparer`, `reviewer`). Generic admin roles have been omitted by design to focus strictly on client and CPA tax preparation workflows.

---

## 🚀 Getting Started & Build Instructions

### Prerequisites
- Node.js 18+ and `npm`

### Tech Stack Versions
- **React**: `19.2.7`
- **TypeScript**: `6.0.2`
- **Vite**: `8.1.1`
- **React Router DOM**: `7.18.1`

### Installation & Commands
```bash
# Clone repository
git clone https://github.com/Reddythedeveloper/ai-tax-platfrom.git

# Navigate to project directory
cd ai-tax-platform

# Install dependencies
npm install

# Start local development server
npm run dev

# Run TypeScript type check
npx tsc -b

# Build production bundle
npm run build
```

---

## 📁 Project Structure

```
ai-tax-platform/
├── src/
│   ├── components/                # Reusable UI components
│   │   ├── AccountSwitcherModal.tsx
│   │   ├── AIExplanationPanel.tsx
│   │   ├── AppShell.tsx
│   │   ├── ContextualBackLink.tsx
│   │   ├── DualRoleBanner.tsx
│   │   ├── GlobalSearchModal.tsx
│   │   ├── InteractionStateToken.tsx
│   │   ├── MessageThread.tsx
│   │   ├── NewMessageModal.tsx
│   │   ├── OpenRequestsPanel.tsx
│   │   ├── PersistentContextHeader.tsx
│   │   ├── RankedActionList.tsx
│   │   ├── RelatedObjectsPanel.tsx
│   │   ├── RequiredDocumentsChecklist.tsx
│   │   └── UploadDocumentModal.tsx
│   ├── contexts/
│   │   └── SessionContext.tsx      # Active user & role state management
│   ├── data/
│   │   ├── schema.ts               # Core TypeScript interfaces & role definitions
│   │   ├── seed.ts                 # Seed dataset
│   │   ├── mockDb.ts               # Data store & helper functions
│   │   └── globalSearchIndex.ts    # Role-scoped search index engine
│   ├── pages/
│   │   ├── ClientsPage.tsx
│   │   ├── Dashboard.tsx           # CPA landing page & action list
│   │   ├── DocumentsPage.tsx
│   │   ├── FlaggedItemsPage.tsx    # Unified AI/Reviewer/Preparer flags queue
│   │   ├── Messages.tsx
│   │   ├── NewClientHome.tsx       # Onboarding homepage
│   │   ├── QuestionnaireFlow.tsx   # Collaborative Stepper Questionnaire
│   │   ├── ReturningClientHome.tsx
│   │   ├── ReturnReview.tsx        # Side-by-side review & traceability screen
│   │   ├── ReturnsPage.tsx
│   │   ├── ReturnStatus.tsx        # Step-by-step progress timeline
│   │   └── TasksPage.tsx
│   ├── router/
│   │   └── routes.tsx              # App routes & role-aware page switcher
│   └── main.tsx
├── package.json
└── README.md
```
