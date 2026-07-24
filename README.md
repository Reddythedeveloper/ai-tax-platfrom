# AI Tax Platform

A case study implementation of a modern, multi-role web application for tax professionals and clients.

## Project Status

- **Phase 0 (Foundation)**: Completed (Data models, mock data layer, session context, basic setup)
- **Phase 1 (Shell & Orientation)**: Completed (Role-aware navigation, account switcher modal, dual-role banner, new client "Start here" homepage)
- **Phase 2 (TBD)**: Pending
- **Phase 3 (TBD)**: Pending
- **Phase 4 (TBD)**: Pending

## Tech Stack

- **Framework**: React 18 + TypeScript + Vite
- **Styling**: Vanilla CSS (CSS custom properties, CSS-in-JS for components)
- **Routing**: React Router DOM (`react-router-dom`)
- **State Management**: React Context (`SessionContext`)

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

## Key Features Implemented

* **Multi-Role Support**: Supports Preparer, Taxpayer, and Reviewer roles. 
* **Seamless Account Switching**: Integrated Slack-style account switcher to change current role context and active user.
* **Dual-Role Handling**: Special banner for users who have both professional (preparer) and client (taxpayer) roles.
* **Task-First Client Homepage**: Task-list-first homepage approach with a hero "Start here" highlighted task for new clients.
* **Mock Data Layer**: Seeded data to simulate a live database with relationships between users, clients, returns, tasks, and documents.
