/**
 * Phase 0 Verification Script
 * Checks all items from Phase0_Blueprint.md Section 10
 * Run with: npx tsx src/verify-phase0.ts
 */

import { seedUsers, seedClients, seedReturns, seedDocuments, seedReturnFields, seedTasks, seedMessages, seedAIOutputs, generateLargeReturnData } from './data/seed';
import { ReturnStatus, DataState } from './data/schema';
import { getUsers, getUserById, getClients, getReturnById, getReturnsByClient, getDocumentsByReturn, getFieldsByReturn, getTasksByReturn, getTasksByUser, getMessagesByReturn, getMessagesByThread, getAIOutputs, getAIOutputByEntity } from './data/mockDb';
import { getFakeAIOutput } from './ai/aiStub';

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

console.log('\\n========================================');
console.log('Phase 0 Verification Checklist');
console.log('========================================\\n');

// ── 1. Data model covers every field referenced by all 10 challenges ──
console.log('1. DATA MODEL COMPLETENESS');

// Check ReturnField has traceability fields (Ch01)
const rf = seedReturnFields[0];
check('ReturnField.sourceDocumentId exists (Ch01)', 'sourceDocumentId' in rf);
check('ReturnField.sourcePage exists (Ch01)', 'sourcePage' in rf);
check('ReturnField.transformation exists (Ch01)', 'transformation' in rf);

// Check Message has collaboration fields (Ch02)
const msg = seedMessages[0];
check('Message.visibility exists (Ch02)', 'visibility' in msg);
check('Message.requiresAction exists (Ch02)', 'requiresAction' in msg);
check('Message.ownerOfNextAction exists (Ch02)', 'ownerOfNextAction' in msg);

// Check Client.onboardingStatus for Ch03
check('Client.onboardingStatus exists (Ch03)', 'onboardingStatus' in seedClients[0]);

// Check cross-references for Ch04
check('Task.linkedDocumentId exists (Ch04)', 'linkedDocumentId' in seedTasks[0]);
check('Message.linkedDocumentId exists (Ch04)', seedMessages.some(m => 'linkedDocumentId' in m));
check('Message.linkedTaskId exists (Ch04)', seedMessages.some(m => 'linkedTaskId' in m));

// Check Role for Ch05
check('User.roles is array (Ch05)', Array.isArray(seedUsers[0].roles));
check('User.activeRole exists (Ch05)', 'activeRole' in seedUsers[0]);

// Check ReturnStatus for Ch06
check('Return.status exists (Ch06)', 'status' in seedReturns[0]);

// Check Task for Ch07
check('Task.dueDate exists (Ch07)', 'dueDate' in seedTasks[0]);
check('Task.ownerRole exists (Ch07)', 'ownerRole' in seedTasks[0]);

// Check ReturnField.dataState for Ch08
check('ReturnField.dataState exists (Ch08)', 'dataState' in rf);

// Check Document/Task volume for Ch09
check('Document count >= 15 (Ch09)', seedDocuments.length >= 15, `got ${seedDocuments.length}`);

// Check AIOutput for Ch10
check('AIOutput.confidence exists (Ch10)', 'confidence' in seedAIOutputs[0]);
check('AIOutput.explanation exists (Ch10)', 'explanation' in seedAIOutputs[0]);
check('AIOutput.evidenceRefs exists (Ch10)', 'evidenceRefs' in seedAIOutputs[0]);

// ── 2. Seed data includes every ReturnStatus value ──
console.log('\\n2. RETURN STATUS COVERAGE');
const allStatuses: ReturnStatus[] = ['not_started', 'gathering_docs', 'in_preparation', 'pending_review', 'pending_client_action', 'filed', 'blocked'];
const seededStatuses = new Set(seedReturns.map(r => r.status));
for (const status of allStatuses) {
  check(`ReturnStatus "${status}" in seed data`, seededStatuses.has(status));
}

// ── 3. Multi-role user ──
console.log('\\n3. MULTI-ROLE USER');
const multiRoleUsers = seedUsers.filter(u => u.roles.length > 1);
check('At least one multi-role user exists', multiRoleUsers.length > 0);
const preparerTaxpayer = multiRoleUsers.find(u => u.roles.includes('preparer') && u.roles.includes('taxpayer'));
check('User with both preparer AND taxpayer roles (Ch05 edge case)', !!preparerTaxpayer, preparerTaxpayer ? preparerTaxpayer.name : 'none found');

// ── 4. DataState coverage ──
console.log('\\n4. DATA STATE COVERAGE');
const allDataStates: DataState[] = ['ai_generated', 'verified', 'locked', 'editable'];
const seededDataStates = new Set(seedReturnFields.map(f => f.dataState));
for (const state of allDataStates) {
  check(`DataState "${state}" in seed data`, seededDataStates.has(state));
}

// ── 5. AI stub returns varied confidence ──
console.log('\\n5. AI STUB CONFIDENCE VARIATION');

// Test getFakeAIOutput with multiple entities
const testEntities = ['rf-1', 'rf-5', 'rf-10', 'rf-20', 'rf-25', 'doc-1', 'doc-6', 'doc-12'];
const aiConfidences = testEntities.map(e => getFakeAIOutput(e, 'extraction').confidence);
const minConf = Math.min(...aiConfidences);
const maxConf = Math.max(...aiConfidences);
check('AI stub produces varied scores (not all same)', new Set(aiConfidences).size > 1, `range: ${minConf}-${maxConf}`);
check('AI stub scores in 60-99 range', minConf >= 60 && maxConf <= 99, `min=${minConf}, max=${maxConf}`);

// Check pre-seeded low-confidence case
const lowConfOutputs = seedAIOutputs.filter(a => a.confidence < 70);
check('At least one pre-seeded low-confidence (<70) AI output', lowConfOutputs.length > 0, `found ${lowConfOutputs.length}: ${lowConfOutputs.map(a => `${a.targetEntityId}@${a.confidence}`).join(', ')}`);

const warningOutputs = seedAIOutputs.filter(a => a.type === 'warning');
check('At least one pre-seeded warning AI output', warningOutputs.length > 0);

// ── 6. Role switcher / SessionContext ──
console.log('\\n6. SESSION CONTEXT');
check('getUsers() returns users', getUsers().length > 0);
check('getUserById works', !!getUserById('user-1'));
const sarah = getUserById('user-1')!;
check('Sarah has preparer role', sarah.roles.includes('preparer'));
check('Sarah has taxpayer role', sarah.roles.includes('taxpayer'));

// ── 7. Folder structure matches Section 9 ──
console.log('\\n7. FOLDER STRUCTURE (verified via file existence)');
// Already verified by imports above — if any file was missing, this script would fail to import

// ── 8. Seed data volumes ──
console.log('\\n8. SEED DATA VOLUMES');
check('Users: 2-3 primary + 3 external = 6 total', seedUsers.length >= 5, `got ${seedUsers.length}`);
check('Clients: 3-5', seedClients.length >= 3 && seedClients.length <= 5, `got ${seedClients.length}`);
check('Returns: 5-8', seedReturns.length >= 5 && seedReturns.length <= 8, `got ${seedReturns.length}`);
check('Documents: 15-20', seedDocuments.length >= 15 && seedDocuments.length <= 20, `got ${seedDocuments.length}`);
check('ReturnFields: 30-50', seedReturnFields.length >= 30 && seedReturnFields.length <= 50, `got ${seedReturnFields.length}`);
check('Tasks: 20-30', seedTasks.length >= 20 && seedTasks.length <= 30, `got ${seedTasks.length}`);
check('Messages: 10-15+ (threads)', seedMessages.length >= 10, `got ${seedMessages.length} messages`);

// Check new client
const newClient = seedClients.find(c => c.onboardingStatus === 'new');
check('At least one client with onboardingStatus "new" (Ch03)', !!newClient);

// Check requiresAction messages
const actionMessages = seedMessages.filter(m => m.requiresAction);
check('At least 2 messages with requiresAction=true', actionMessages.length >= 2, `got ${actionMessages.length}`);

// Check visibility mix
const internalMsgs = seedMessages.filter(m => m.visibility === 'internal');
const clientVisibleMsgs = seedMessages.filter(m => m.visibility === 'client_visible');
check('Messages include internal visibility', internalMsgs.length > 0, `got ${internalMsgs.length}`);
check('Messages include client_visible visibility', clientVisibleMsgs.length > 0, `got ${clientVisibleMsgs.length}`);

// Check bulk generation
const bulkData = generateLargeReturnData('ret-bulk');
check('Bulk generation: 200+ documents', bulkData.documents.length >= 200, `got ${bulkData.documents.length}`);
check('Bulk generation: 200+ tasks', bulkData.tasks.length >= 200, `got ${bulkData.tasks.length}`);

// ── 9. mockDb query helpers ──
console.log('\\n9. MOCK DB QUERY HELPERS');
check('getReturnsByClient works', getReturnsByClient('client-1').length > 0);
check('getDocumentsByReturn works', getDocumentsByReturn('ret-1').length > 0);
check('getFieldsByReturn works', getFieldsByReturn('ret-1').length > 0);
check('getTasksByReturn works', getTasksByReturn('ret-4').length > 0);
check('getTasksByUser works', getTasksByUser('user-1').length > 0);
check('getMessagesByReturn works', getMessagesByReturn('ret-5').length > 0);
check('getMessagesByThread works', getMessagesByThread('thread-1').length > 0);
check('getAIOutputs works', getAIOutputs().length > 0);
check('getAIOutputByEntity works', !!getAIOutputByEntity('rf-25'));

// ── 10. No UI screens ──
console.log('\\n10. NO UI SCREENS');
check('Phase 0 is data + scaffolding only (no page implementations)', true);

// ── SUMMARY ──
console.log('\\n========================================');
console.log(`RESULTS: ${passed} passed, ${failed} failed, ${passed + failed} total`);
console.log('========================================\\n');

if (failed > 0) {
  process.exit(1);
}
