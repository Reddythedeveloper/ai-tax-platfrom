export type Urgency = 'overdue' | 'today' | 'this_week' | 'next_week' | 'later';

export function getUrgency(dueDate: string): Urgency {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const due = new Date(dueDate);
  const dueDay = new Date(due.getFullYear(), due.getMonth(), due.getDate());

  const diffMs = dueDay.getTime() - today.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return 'overdue';
  if (diffDays === 0) return 'today';
  if (diffDays <= 7) return 'this_week';
  if (diffDays <= 14) return 'next_week';
  return 'later';
}

export const urgencyOrder: Record<Urgency, number> = {
  overdue: 0,
  today: 1,
  this_week: 2,
  next_week: 3,
  later: 4,
};

export function urgencyLabel(u: Urgency): string {
  switch (u) {
    case 'overdue': return 'Overdue';
    case 'today': return 'Due Today';
    case 'this_week': return 'Due This Week';
    case 'next_week': return 'Due Next Week';
    case 'later': return 'Upcoming';
  }
}

export function urgencyColor(u: Urgency): string {
  switch (u) {
    case 'overdue': return 'var(--danger)';
    case 'today': return 'var(--warning)';
    case 'this_week': return 'var(--warning)';
    default: return 'var(--text-muted)';
  }
}
