import type { ReturnStatus } from '../data/schema';

interface StatusBadgeProps {
  status: ReturnStatus;
  audience: 'client' | 'staff';
}

/**
 * StatusBadge — visual indicator for return status.
 * Phase 0: Placeholder only.
 * Phase 2+: Will render color-coded badge with audience-appropriate labels (Ch06).
 * Staff see technical statuses; clients see simplified, friendly labels.
 */
export default function StatusBadge({ status, audience }: StatusBadgeProps) {
  // TODO: Phase 2 — implement status badge with role-aware labels and colors
  void status;
  void audience;
  return (
    <span className="status-badge">
      {/* Placeholder — will show status indicator */}
    </span>
  );
}
