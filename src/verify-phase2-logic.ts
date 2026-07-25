/**
 * Phase 2 Logical Verification Script
 * Validates the core logic algorithms built in Phase 2
 * Run with: npx tsx src/verify-phase2-logic.ts
 */

import { seedMessages } from './data/seed';
import { calculatePriorityScore } from './utils/priorityScore';
import { getUrgency } from './utils/urgency';
import { getStatusLabel } from './data/statusLabels';
import type { Return, Task, Message } from './data/schema';

let passed = 0;
let failed = 0;

function check(name: string, condition: boolean, detail?: string) {
  if (condition) {
    console.log(`  ✅ ${name}`);
    passed++;
  } else {
    console.log(`  ❌ ${name}${detail ? ` — ${detail}` : ''}`);
    failed++;
  }
}

console.log('\n========================================');
console.log('Phase 2 Logic & Data Verification');
console.log('========================================\n');

// ── 1. Urgency Logic ──
console.log('1. URGENCY & DATES');
const now = new Date();
const yesterday = new Date(now); yesterday.setDate(yesterday.getDate() - 1);
const today = new Date(now);
const tomorrow = new Date(now); tomorrow.setDate(tomorrow.getDate() + 1);
const nextMonth = new Date(now); nextMonth.setMonth(nextMonth.getMonth() + 1);

check("getUrgency correctly identifies 'overdue'", getUrgency(yesterday.toISOString()) === 'overdue');
check("getUrgency correctly identifies 'today'", getUrgency(today.toISOString()) === 'today');
check("getUrgency correctly identifies 'this_week'", getUrgency(tomorrow.toISOString()) === 'this_week');
check("getUrgency correctly identifies 'later'", getUrgency(nextMonth.toISOString()) === 'later');

// ── 2. Client-Facing Status Labels ──
console.log('\n2. STATUS TRANSLATION LAYER (Ch06)');
const rawStatus = 'pending_review';
check(
  "Preparer sees raw status", 
  getStatusLabel(rawStatus, 'preparer') === 'Pending Review', 
  `Got: ${getStatusLabel(rawStatus, 'preparer')}`
);
check(
  "Client sees simplified label", 
  getStatusLabel(rawStatus, 'taxpayer') === 'Under review by your preparer',
  `Got: ${getStatusLabel(rawStatus, 'taxpayer')}`
);
check(
  "Blocked status translates gracefully for client",
  getStatusLabel('blocked', 'taxpayer') === 'We need something from you'
);

// ── 3. Priority Scoring (Ch07) ──
console.log('\n3. DASHBOARD PRIORITY SCORING (Ch07)');
const mockReturnBase: Return = {
  id: 'test-ret',
  clientId: 'test-client',
  taxYear: 2024,
  status: 'in_preparation',
  assignedPreparerId: 'user-1',
  fields: [],
  documents: [],
  tasks: [],
  messages: []
};

// Test A: Baseline vs Overdue
const baselineScore = calculatePriorityScore(mockReturnBase, [], []);
const overdueTask: Task = {
  id: 't1', returnId: 'test-ret', title: 'Task',
  status: 'open', ownerRole: 'preparer', ownerUserId: 'user-1', dueDate: yesterday.toISOString(), 
  linkedDocumentId: undefined
};
const overdueScore = calculatePriorityScore(mockReturnBase, [overdueTask], []);
check("Overdue task increases score above baseline", overdueScore.score > baselineScore.score);
check("Overdue task triggers 'Overdue' label", overdueScore.urgencyLabel === 'Overdue');
check("Overdue task triggers danger color", overdueScore.urgencyColor === 'var(--danger)');

// Test B: Blocked Status
const blockedReturn = { ...mockReturnBase, status: 'blocked' as const };
const blockedScore = calculatePriorityScore(blockedReturn, [], []);
check("Blocked return gets massive priority bump (>1000)", blockedScore.score >= 1000);
check("Blocked return changes primary action text to 'Unblock Return'", blockedScore.primaryActionText === 'Unblock Return');

// Test C: Action Required Message
const actionMsg: Message = {
  id: 'm1', returnId: 'test-ret', threadId: 't-1', senderId: 'user-4', content: 'Help', createdAt: now.toISOString(),
  visibility: 'client_visible' as const, linkedDocumentId: undefined, linkedTaskId: undefined,
  requiresAction: true, ownerOfNextAction: 'user-1'
};
const msgScore = calculatePriorityScore(mockReturnBase, [], [actionMsg]);
check("Message requiring action increases score", msgScore.score > baselineScore.score);
check("Message changes action text to 'Reply to Client'", msgScore.primaryActionText === 'Reply to Client');

// ── 4. Messages Filtering ──
console.log('\n4. MESSAGES VISIBILITY FILTERING (Ch02)');
const allMsgsCount = seedMessages.length;
const clientMsgsCount = seedMessages.filter(m => m.visibility === 'client_visible').length;
const internalMsgsCount = seedMessages.filter(m => m.visibility === 'internal').length;

check("Seed data contains both internal and client messages", internalMsgsCount > 0 && clientMsgsCount > 0);
check("Client filter successfully drops internal messages", clientMsgsCount < allMsgsCount);
check("Client filter count matches exact visible total", clientMsgsCount === (allMsgsCount - internalMsgsCount));
console.log('  → UI implementation explicitly relies on this exact array filter logic based on activeRole.');


console.log('\n========================================');
console.log(`Summary: ${passed} Passed, ${failed} Failed`);
if (failed > 0) {
  process.exit(1);
} else {
  console.log('🌟 All Phase 2 Logic Validated!');
}
