import { ReactNode } from 'react';

interface AppShellProps {
  children: ReactNode;
}

/**
 * AppShell — global layout wrapper.
 * Phase 0: Placeholder only.
 * Phase 1+: Will contain global navigation, role switcher slot, and breadcrumbs.
 */
export default function AppShell({ children }: AppShellProps) {
  return (
    <div className="app-shell">
      {/* TODO: Phase 1 — global nav header with role switcher */}
      {/* TODO: Phase 1 — sidebar navigation */}
      <main className="app-shell__content">
        {children}
      </main>
    </div>
  );
}
