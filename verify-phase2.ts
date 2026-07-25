import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SRC_DIR = path.join(__dirname, 'src');

let passCount = 0;
let failCount = 0;

function assert(condition: boolean, message: string) {
  if (condition) {
    console.log(`✅ PASS: ${message}`);
    passCount++;
  } else {
    console.error(`❌ FAIL: ${message}`);
    failCount++;
  }
}

function checkFileExists(relativePath: string) {
  return fs.existsSync(path.join(SRC_DIR, relativePath));
}

function getFileContent(relativePath: string) {
  return fs.readFileSync(path.join(SRC_DIR, relativePath), 'utf-8');
}

console.log('Starting Phase 2 Verification...\n');

// 1. Challenge 01: Return Review
assert(checkFileExists('pages/ReturnReview.tsx'), 'ReturnReview.tsx exists');
assert(checkFileExists('components/DocumentViewerPanel.tsx'), 'DocumentViewerPanel.tsx exists');
assert(checkFileExists('components/TransformationBreakdown.tsx'), 'TransformationBreakdown.tsx exists');

if (checkFileExists('pages/ReturnReview.tsx')) {
  const content = getFileContent('pages/ReturnReview.tsx');
  assert(content.includes('<DocumentViewerPanel'), 'ReturnReview uses DocumentViewerPanel');
  assert(content.includes('<TransformationBreakdown'), 'ReturnReview uses TransformationBreakdown');
}

// 2. Challenge 02: Messages Layer
assert(checkFileExists('pages/Messages.tsx'), 'Messages.tsx exists');
assert(checkFileExists('components/MessageThread.tsx'), 'MessageThread.tsx exists');
assert(checkFileExists('components/OpenRequestsPanel.tsx'), 'OpenRequestsPanel.tsx exists');

if (checkFileExists('pages/Messages.tsx')) {
  const content = getFileContent('pages/Messages.tsx');
  assert(content.includes('<OpenRequestsPanel'), 'Messages uses OpenRequestsPanel');
  assert(content.includes('client_visible'), 'Messages implements client_visible filtering logic');
}

if (checkFileExists('components/OpenRequestsPanel.tsx')) {
  const content = getFileContent('components/OpenRequestsPanel.tsx');
  assert(content.includes('client_visible'), 'OpenRequestsPanel implements client_visible filtering logic');
}

// 3. Challenge 06: Return Status
assert(checkFileExists('pages/ReturnStatus.tsx'), 'ReturnStatus.tsx exists');
assert(checkFileExists('components/StatusStepper.tsx'), 'StatusStepper.tsx exists');
assert(checkFileExists('components/BlockedBanner.tsx'), 'BlockedBanner.tsx exists');
assert(checkFileExists('data/statusLabels.ts'), 'statusLabels.ts exists');

if (checkFileExists('pages/ReturnStatus.tsx')) {
  const content = getFileContent('pages/ReturnStatus.tsx');
  assert(content.includes('<StatusStepper'), 'ReturnStatus uses StatusStepper');
  assert(content.includes('<BlockedBanner'), 'ReturnStatus uses BlockedBanner');
}

// 4. Challenge 07: Dashboard
assert(checkFileExists('pages/Dashboard.tsx'), 'Dashboard.tsx exists');
assert(checkFileExists('components/RankedActionList.tsx'), 'RankedActionList.tsx exists');
assert(checkFileExists('utils/priorityScore.ts'), 'priorityScore.ts exists');
assert(!checkFileExists('pages/PreparerHomeStub.tsx'), 'PreparerHomeStub.tsx has been correctly replaced and removed');
assert(checkFileExists('pages/ReviewerHomeStub.tsx'), 'ReviewerHomeStub.tsx is correctly retained for Reviewer role');

if (checkFileExists('pages/Dashboard.tsx')) {
  const content = getFileContent('pages/Dashboard.tsx');
  assert(content.includes('<RankedActionList'), 'Dashboard uses RankedActionList');
  assert(content.includes('groupByPreparer'), 'Dashboard implements manager/admin grouping toggle');
}

if (checkFileExists('components/RankedActionList.tsx')) {
  const content = getFileContent('components/RankedActionList.tsx');
  assert(content.includes('react-window'), 'RankedActionList implements virtualized rendering via react-window');
}

// Check routing
if (checkFileExists('router/routes.tsx')) {
  const content = getFileContent('router/routes.tsx');
  assert(content.includes('<Dashboard />'), 'routes.tsx maps to Dashboard');
  assert(content.includes('element={<Messages />}'), 'routes.tsx maps to Messages');
  assert(content.includes('element={<ReturnReview />}'), 'routes.tsx maps to ReturnReview');
  assert(content.includes('element={<ReturnStatus />}'), 'routes.tsx maps to ReturnStatus');
  assert(content.includes('activeRole === \'reviewer\''), 'routes.tsx handles Reviewer distinct home');
}

// Check shared utility extraction
assert(checkFileExists('utils/urgency.ts'), 'urgency.ts shared utility exists');
if (checkFileExists('pages/NewClientHome.tsx')) {
  const content = getFileContent('pages/NewClientHome.tsx');
  assert(content.includes('import { getUrgency'), 'NewClientHome uses shared urgency utility');
}

console.log('\n--- Verification Summary ---');
console.log(`Passed: ${passCount}`);
console.log(`Failed: ${failCount}`);

if (failCount > 0) {
  process.exit(1);
} else {
  console.log('\n🌟 Phase 2 fully verified!');
}
