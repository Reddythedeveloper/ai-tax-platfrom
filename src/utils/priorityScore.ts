import type { Return, Task, Message } from '../data/schema';
import { getUrgency, urgencyOrder } from './urgency';

export interface ScoredReturn {
  returnObj: Return;
  score: number;
  primaryActionText: string;
  urgencyLabel: string;
  urgencyColor: string;
}

export function calculatePriorityScore(
  returnObj: Return,
  tasks: Task[],
  messages: Message[]
): ScoredReturn {
  let score = 0;
  let primaryActionText = 'Review Return';
  let urgencyLab = 'Upcoming';
  let urgColor = 'var(--text-muted)';

  // 1. Check if Blocked (Highest single factor)
  if (returnObj.status === 'blocked') {
    score += 1000;
    primaryActionText = 'Unblock Return';
  }

  // 2. Due Date Urgency from Tasks
  const pendingTasks = tasks.filter(t => t.status !== 'done');
  if (pendingTasks.length > 0) {
    // Find most urgent task
    let maxUrgencyScore = -1;
    for (const t of pendingTasks) {
      const urg = getUrgency(t.dueDate);
      const val = 4 - urgencyOrder[urg]; // overdue (0)->4, today (1)->3, etc.
      if (val > maxUrgencyScore) {
        maxUrgencyScore = val;
        if (urg === 'overdue') { urgencyLab = 'Overdue'; urgColor = 'var(--danger)'; }
        else if (urg === 'today' || urg === 'this_week') { urgencyLab = 'Due Soon'; urgColor = 'var(--warning)'; }
        else { urgencyLab = 'Later'; urgColor = 'var(--text-muted)'; }
      }
    }
    // Add urgency to score (weighted 100, 200, 300, 400)
    score += maxUrgencyScore * 100;
  }

  // 3. Requires Action (Client-visible or messages waiting on preparer)
  const openActionMsgs = messages.filter(m => m.requiresAction && m.ownerOfNextAction === returnObj.assignedPreparerId);
  if (openActionMsgs.length > 0) {
    score += 50; // Boost for active messages
    if (returnObj.status !== 'blocked') {
      primaryActionText = 'Reply to Client';
    }
  }

  return {
    returnObj,
    score,
    primaryActionText,
    urgencyLabel: urgencyLab,
    urgencyColor: urgColor
  };
}
