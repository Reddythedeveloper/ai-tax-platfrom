import type {
  User, Client, Return, Document, ReturnField, Task, Message, AIOutput
} from './schema';

export const seedUsers: User[] = [
  { id: 'user-1', name: 'Sarah Chen', roles: ['preparer', 'salaried_employee'], activeRole: 'preparer', avatarUrl: 'https://ui-avatars.com/api/?name=Sarah+Chen' },
  { id: 'user-2', name: 'Michael Rodriguez', roles: ['reviewer'], activeRole: 'reviewer', avatarUrl: 'https://ui-avatars.com/api/?name=Michael+Rodriguez' },
  { id: 'user-4', name: 'Emily Davis', roles: ['business_owner'], activeRole: 'business_owner', avatarUrl: 'https://ui-avatars.com/api/?name=Emily+Davis' },
  { id: 'user-5', name: 'Robert Taylor', roles: ['salaried_employee'], activeRole: 'salaried_employee', avatarUrl: 'https://ui-avatars.com/api/?name=Robert+Taylor' },
  { id: 'user-6', name: 'Lisa Anderson', roles: ['trader'], activeRole: 'trader', avatarUrl: 'https://ui-avatars.com/api/?name=Lisa+Anderson' }
];

export const seedClients: Client[] = [
  { id: 'client-1', userId: 'user-1', returns: ['ret-1', 'ret-2'] as unknown as Return[], onboardingStatus: 'complete' },
  { id: 'client-2', userId: 'user-4', returns: ['ret-3'] as unknown as Return[], onboardingStatus: 'new' },
  { id: 'client-3', userId: 'user-5', returns: ['ret-4', 'ret-5'] as unknown as Return[], onboardingStatus: 'in_progress' },
  { id: 'client-4', userId: 'user-6', returns: ['ret-6', 'ret-7'] as unknown as Return[], onboardingStatus: 'complete' }
];

export const seedReturns: Return[] = [
  { id: 'ret-1', clientId: 'client-1', taxYear: 2024, status: 'filed', assignedPreparerId: 'user-1', fields: [], documents: [], tasks: [], messages: [] },
  { id: 'ret-2', clientId: 'client-1', taxYear: 2023, status: 'not_started', assignedPreparerId: 'user-1', fields: [], documents: [], tasks: [], messages: [] },
  { id: 'ret-3', clientId: 'client-2', taxYear: 2024, status: 'gathering_docs', assignedPreparerId: 'user-1', fields: [], documents: [], tasks: [], messages: [] },
  { id: 'ret-4', clientId: 'client-3', taxYear: 2024, status: 'in_preparation', assignedPreparerId: 'user-1', fields: [], documents: [], tasks: [], messages: [] },
  { id: 'ret-5', clientId: 'client-3', taxYear: 2023, status: 'pending_review', assignedPreparerId: 'user-1', fields: [], documents: [], tasks: [], messages: [] },
  { id: 'ret-6', clientId: 'client-4', taxYear: 2024, status: 'pending_client_action', assignedPreparerId: 'user-1', fields: [], documents: [], tasks: [], messages: [] },
  { id: 'ret-7', clientId: 'client-4', taxYear: 2023, status: 'blocked', assignedPreparerId: 'user-1', fields: [], documents: [], tasks: [], messages: [] }
];

export const seedDocuments: Document[] = [
  { id: 'doc-1', returnId: 'ret-1', name: 'W-2 Acme Corp', type: 'W-2', pageCount: 2, uploadedAt: '2024-01-15T10:00:00Z', linkedFieldIds: [] },
  { id: 'doc-2', returnId: 'ret-1', name: 'W-2 Beta LLC', type: 'W-2', pageCount: 1, uploadedAt: '2024-01-16T10:00:00Z', linkedFieldIds: [] },
  { id: 'doc-3', returnId: 'ret-1', name: '1099-INT First National Bank', type: '1099-INT', pageCount: 1, uploadedAt: '2024-01-17T10:00:00Z', linkedFieldIds: [] },
  { id: 'doc-4', returnId: 'ret-1', name: '1099-DIV Vanguard', type: '1099-DIV', pageCount: 3, uploadedAt: '2024-01-18T10:00:00Z', linkedFieldIds: [] },
  
  { id: 'doc-5', returnId: 'ret-3', name: 'W-2 TechStart Inc', type: 'W-2', pageCount: 1, uploadedAt: '2024-02-05T10:00:00Z', linkedFieldIds: [] },
  { id: 'doc-6', returnId: 'ret-3', name: 'Photo of 1099', type: '1099-MISC', pageCount: 1, uploadedAt: '2024-02-06T10:00:00Z', linkedFieldIds: [] },

  { id: 'doc-7', returnId: 'ret-4', name: 'W-2 MegaCorp', type: 'W-2', pageCount: 2, uploadedAt: '2024-02-10T10:00:00Z', linkedFieldIds: [] },
  { id: 'doc-7b', returnId: 'ret-4', name: '1099-INT Chase Bank', type: '1099-INT', pageCount: 1, uploadedAt: '2024-02-10T11:00:00Z', linkedFieldIds: [] },
  { id: 'doc-7c', returnId: 'ret-4', name: '1099-DIV Fidelity Investments', type: '1099-DIV', pageCount: 2, uploadedAt: '2024-02-10T12:00:00Z', linkedFieldIds: [] },
  { id: 'doc-8', returnId: 'ret-4', name: '1099-NEC Freelance Work', type: '1099-NEC', pageCount: 1, uploadedAt: '2024-02-11T10:00:00Z', linkedFieldIds: [] },
  { id: 'doc-9', returnId: 'ret-4', name: 'K-1 Real Estate Partnership', type: 'Schedule K-1', pageCount: 5, uploadedAt: '2024-02-12T10:00:00Z', linkedFieldIds: [] },
  { id: 'doc-10', returnId: 'ret-4', name: 'Mortgage Interest Statement', type: '1098', pageCount: 1, uploadedAt: '2024-02-13T10:00:00Z', linkedFieldIds: [] },
  { id: 'doc-11', returnId: 'ret-4', name: 'Property Tax Receipt', type: 'Receipt', pageCount: 1, uploadedAt: '2024-02-14T10:00:00Z', linkedFieldIds: [] },
  { id: 'doc-12', returnId: 'ret-4', name: 'Charitable Donation Receipts', type: 'Receipt', pageCount: 4, uploadedAt: '2024-02-15T10:00:00Z', linkedFieldIds: [] },

  { id: 'doc-13', returnId: 'ret-5', name: 'W-2 DataSys Corp', type: 'W-2', pageCount: 1, uploadedAt: '2023-01-20T10:00:00Z', linkedFieldIds: [] },
  { id: 'doc-14', returnId: 'ret-5', name: '1099-B Stock Sales', type: '1099-B', pageCount: 3, uploadedAt: '2023-01-21T10:00:00Z', linkedFieldIds: [] },
  { id: 'doc-15', returnId: 'ret-5', name: 'Schedule K-1 Investment Fund', type: 'Schedule K-1', pageCount: 4, uploadedAt: '2023-01-22T10:00:00Z', linkedFieldIds: [] },

  { id: 'doc-16', returnId: 'ret-6', name: 'W-2 GlobalTech', type: 'W-2', pageCount: 1, uploadedAt: '2024-02-01T10:00:00Z', linkedFieldIds: [] },
  { id: 'doc-16b', returnId: 'ret-6', name: '1099-B Broker P&L Report', type: '1099-B', pageCount: 3, uploadedAt: '2024-02-01T11:00:00Z', linkedFieldIds: [] },
  { id: 'doc-16c', returnId: 'ret-6', name: 'Form 8949 Capital Gains', type: 'Form 8949', pageCount: 2, uploadedAt: '2024-02-01T12:00:00Z', linkedFieldIds: [] },
  { id: 'doc-17', returnId: 'ret-6', name: 'Missing 1099-MISC', type: 'Placeholder', pageCount: 0, uploadedAt: '2024-02-02T10:00:00Z', linkedFieldIds: [] },

  { id: 'doc-18', returnId: 'ret-7', name: 'W-2 OldCo', type: 'W-2', pageCount: 1, uploadedAt: '2023-02-01T10:00:00Z', linkedFieldIds: [] }
];

export const seedReturnFields: ReturnField[] = [
  // ret-1 (filed) - 8 fields, all 'locked', 95-99 confidence
  { id: 'rf-1', returnId: 'ret-1', label: 'Wages (Box 1)', value: 85000, sourceDocumentId: 'doc-1', sourcePage: 'Page 1, Box 1', transformation: 'Extracted raw', dataState: 'locked', confidenceScore: 99 },
  { id: 'rf-2', returnId: 'ret-1', label: 'Federal Tax Withheld (Box 2)', value: 12000, sourceDocumentId: 'doc-1', sourcePage: 'Page 1, Box 2', transformation: 'Extracted raw', dataState: 'locked', confidenceScore: 98 },
  { id: 'rf-3', returnId: 'ret-1', label: 'Social Security Wages (Box 3)', value: 85000, sourceDocumentId: 'doc-1', sourcePage: 'Page 1, Box 3', transformation: 'Extracted raw', dataState: 'locked', confidenceScore: 99 },
  { id: 'rf-4', returnId: 'ret-1', label: 'Interest Income', value: 150, sourceDocumentId: 'doc-3', sourcePage: 'Page 1, Box 1', transformation: 'Extracted raw', dataState: 'locked', confidenceScore: 98 },
  { id: 'rf-5', returnId: 'ret-1', label: 'Qualified Dividends', value: 450, sourceDocumentId: 'doc-4', sourcePage: 'Page 1, Box 1b', transformation: 'Extracted raw', dataState: 'locked', confidenceScore: 97 },
  { id: 'rf-6', returnId: 'ret-1', label: 'Total Income', value: 85600, sourceDocumentId: 'doc-1', sourcePage: 'Calculated', transformation: 'Sum of incomes', dataState: 'locked', confidenceScore: 99 },
  { id: 'rf-7', returnId: 'ret-1', label: 'Adjusted Gross Income', value: 85600, sourceDocumentId: 'doc-1', sourcePage: 'Calculated', transformation: 'Income minus deductions', dataState: 'locked', confidenceScore: 99 },
  { id: 'rf-8', returnId: 'ret-1', label: 'Tax Owed', value: 1500, sourceDocumentId: 'doc-1', sourcePage: 'Calculated', transformation: 'Tax table lookup', dataState: 'locked', confidenceScore: 96 },

  // ret-4 (in_preparation) - 12 fields (3 ai_generated, 3 verified, 3 editable, 3 locked)
  { id: 'rf-9', returnId: 'ret-4', label: 'Wages (W-2 Box 1)', value: 92000, sourceDocumentId: 'doc-7', sourcePage: 'Page 1, Box 1', transformation: 'Extracted raw', dataState: 'locked', confidenceScore: 99 },
  { id: 'rf-10', returnId: 'ret-4', label: 'Non-Employee Compensation', value: 15000, sourceDocumentId: 'doc-8', sourcePage: 'Page 1, Box 1', transformation: 'Extracted raw', dataState: 'locked', confidenceScore: 98 },
  { id: 'rf-11', returnId: 'ret-4', label: 'Partnership Income (K-1)', value: 8500, sourceDocumentId: 'doc-9', sourcePage: 'Page 1, Box 1', transformation: 'Extracted raw', dataState: 'locked', confidenceScore: 97 },
  
  { id: 'rf-12', returnId: 'ret-4', label: 'Mortgage Interest Deduction', value: 12000, sourceDocumentId: 'doc-10', sourcePage: 'Page 1, Box 1', transformation: 'Extracted raw', dataState: 'verified', confidenceScore: 95 },
  { id: 'rf-13', returnId: 'ret-4', label: 'Property Tax Deduction', value: 5500, sourceDocumentId: 'doc-11', sourcePage: 'Page 1, Total', transformation: 'Summed receipts', dataState: 'verified', confidenceScore: 92 },
  { id: 'rf-14', returnId: 'ret-4', label: 'Charitable Contributions', value: 2000, sourceDocumentId: 'doc-12', sourcePage: 'Pages 1-4', transformation: 'Aggregated total', dataState: 'verified', confidenceScore: 94 },

  { id: 'rf-15', returnId: 'ret-4', label: 'Self-Employment Tax', value: 2295, sourceDocumentId: 'doc-8', sourcePage: 'Calculated', transformation: 'Schedule SE calc', dataState: 'editable', confidenceScore: 100 },
  { id: 'rf-16', returnId: 'ret-4', label: 'Estimated Tax Payments', value: 4000, sourceDocumentId: 'doc-8', sourcePage: 'User input', transformation: 'None', dataState: 'editable', confidenceScore: 100 },
  { id: 'rf-17', returnId: 'ret-4', label: 'Total Itemized Deductions', value: 19500, sourceDocumentId: 'doc-10', sourcePage: 'Calculated', transformation: 'Sum of deductions', dataState: 'editable', confidenceScore: 100 },

  { id: 'rf-18', returnId: 'ret-4', label: 'Taxable Income', value: 96000, sourceDocumentId: 'doc-7', sourcePage: 'Calculated', transformation: 'AGI minus deductions', dataState: 'ai_generated', confidenceScore: 88 },
  { id: 'rf-19', returnId: 'ret-4', label: 'Federal Tax Liability', value: 14500, sourceDocumentId: 'doc-7', sourcePage: 'Calculated', transformation: 'Tax brackets', dataState: 'ai_generated', confidenceScore: 82 },
  { id: 'rf-20', returnId: 'ret-4', label: 'Refund Amount', value: 0, sourceDocumentId: 'doc-7', sourcePage: 'Calculated', transformation: 'Payments minus Liability', dataState: 'ai_generated', confidenceScore: 72 },

  // ret-5 (pending_review) - 8 fields, mix of 'verified' and 'ai_generated'
  { id: 'rf-21', returnId: 'ret-5', label: 'Wages', value: 115000, sourceDocumentId: 'doc-13', sourcePage: 'Page 1', transformation: 'Extracted', dataState: 'verified', confidenceScore: 99 },
  { id: 'rf-22', returnId: 'ret-5', label: 'Stock Sales Proceeds', value: 45000, sourceDocumentId: 'doc-14', sourcePage: 'Page 2', transformation: 'Extracted', dataState: 'verified', confidenceScore: 98 },
  { id: 'rf-23', returnId: 'ret-5', label: 'Cost Basis - Lot 1', value: 12000, sourceDocumentId: 'doc-14', sourcePage: 'Page 2', transformation: 'Extracted', dataState: 'verified', confidenceScore: 95 },
  { id: 'rf-24', returnId: 'ret-5', label: 'Cost Basis - Lot 2', value: 15000, sourceDocumentId: 'doc-14', sourcePage: 'Page 3', transformation: 'Extracted', dataState: 'verified', confidenceScore: 92 },
  { id: 'rf-25', returnId: 'ret-5', label: 'Cost Basis - Lot 3 (unclear)', value: 8500, sourceDocumentId: 'doc-14', sourcePage: 'Page 3', transformation: 'AI Estimate', dataState: 'ai_generated', confidenceScore: 62 }, // DELIBERATELY LOW
  { id: 'rf-26', returnId: 'ret-5', label: 'Net Capital Gain', value: 9500, sourceDocumentId: 'doc-14', sourcePage: 'Calculated', transformation: 'Proceeds - Basis', dataState: 'ai_generated', confidenceScore: 75 },
  { id: 'rf-27', returnId: 'ret-5', label: 'K-1 Ordinary Income', value: 12500, sourceDocumentId: 'doc-15', sourcePage: 'Page 1, Box 1', transformation: 'Extracted', dataState: 'verified', confidenceScore: 96 },
  { id: 'rf-28', returnId: 'ret-5', label: 'Total Income', value: 137000, sourceDocumentId: 'doc-13', sourcePage: 'Calculated', transformation: 'Sum', dataState: 'ai_generated', confidenceScore: 85 },

  // ret-3 (gathering_docs) - 4 fields, all 'ai_generated' 65-78
  { id: 'rf-29', returnId: 'ret-3', label: 'Estimated Wages', value: 65000, sourceDocumentId: 'doc-5', sourcePage: 'Page 1', transformation: 'Partial extraction', dataState: 'ai_generated', confidenceScore: 78 },
  { id: 'rf-30', returnId: 'ret-3', label: 'Estimated Withholding', value: 8000, sourceDocumentId: 'doc-5', sourcePage: 'Page 1', transformation: 'Partial extraction', dataState: 'ai_generated', confidenceScore: 75 },
  { id: 'rf-31', returnId: 'ret-3', label: 'Misc Income', value: 2500, sourceDocumentId: 'doc-6', sourcePage: 'Blurry photo', transformation: 'OCR Best Guess', dataState: 'ai_generated', confidenceScore: 65 },
  { id: 'rf-32', returnId: 'ret-3', label: 'Projected Tax', value: 500, sourceDocumentId: 'doc-5', sourcePage: 'Calculated', transformation: 'Preliminary', dataState: 'ai_generated', confidenceScore: 68 },

  // ret-6 (pending_client_action) - 5 fields, mix editable/ai_generated
  { id: 'rf-33', returnId: 'ret-6', label: 'Wages', value: 78000, sourceDocumentId: 'doc-16', sourcePage: 'Page 1', transformation: 'Extracted', dataState: 'editable', confidenceScore: 100 },
  { id: 'rf-34', returnId: 'ret-6', label: 'Missing 1099 Income', value: 0, sourceDocumentId: 'doc-17', sourcePage: 'Unknown', transformation: 'Pending client', dataState: 'requires_approval', confidenceScore: 100 },
  { id: 'rf-35', returnId: 'ret-6', label: 'Preliminary AGI', value: 78000, sourceDocumentId: 'doc-16', sourcePage: 'Calculated', transformation: 'Sum', dataState: 'ai_generated', confidenceScore: 85 },
  { id: 'rf-36', returnId: 'ret-6', label: 'Standard Deduction', value: 13850, sourceDocumentId: 'doc-16', sourcePage: 'System', transformation: 'Table', dataState: 'ai_generated', confidenceScore: 99 },
  { id: 'rf-37', returnId: 'ret-6', label: 'Taxable Income', value: 64150, sourceDocumentId: 'doc-16', sourcePage: 'Calculated', transformation: 'Subtraction', dataState: 'ai_generated', confidenceScore: 88 },

  // ret-7 (blocked) - 3 fields, all editable
  { id: 'rf-38', returnId: 'ret-7', label: 'Reported Wages (Incorrect)', value: 150000, sourceDocumentId: 'doc-18', sourcePage: 'Page 1', transformation: 'Manual entry', dataState: 'editable', confidenceScore: 100 },
  { id: 'rf-39', returnId: 'ret-7', label: 'Corrected Wages', value: 0, sourceDocumentId: 'doc-18', sourcePage: 'Pending', transformation: 'Awaiting updated W-2', dataState: 'requires_approval', confidenceScore: 100 },
  { id: 'rf-40', returnId: 'ret-7', label: 'Discrepancy Amount', value: 150000, sourceDocumentId: 'doc-18', sourcePage: 'Calculated', transformation: 'Difference', dataState: 'editable', confidenceScore: 100 }
];

export const seedTasks: Task[] = [
  // Overdue (2024-03-01) - 3 tasks
  { id: 'task-1', returnId: 'ret-3', title: 'Upload missing 1099-MISC', ownerRole: 'salaried_employee', ownerUserId: 'user-4', dueDate: '2024-03-01', status: 'open', linkedDocumentId: 'doc-6' },
  { id: 'task-2', returnId: 'ret-7', title: 'Request corrected W-2 from employer', ownerRole: 'salaried_employee', ownerUserId: 'user-6', dueDate: '2024-03-01', status: 'blocked', linkedDocumentId: 'doc-18' },
  { id: 'task-3', returnId: 'ret-5', title: 'Review K-1 allocation', ownerRole: 'preparer', ownerUserId: 'user-1', dueDate: '2024-03-01', status: 'in_progress', linkedDocumentId: 'doc-15' },

  // Today (2026-07-23) - 5 tasks
  { id: 'task-4', returnId: 'ret-4', title: 'Review W-2 data for accuracy', ownerRole: 'preparer', ownerUserId: 'user-1', dueDate: '2026-07-23', status: 'in_progress', linkedDocumentId: 'doc-7' },
  { id: 'task-5', returnId: 'ret-4', title: 'Complete Schedule C', ownerRole: 'preparer', ownerUserId: 'user-1', dueDate: '2026-07-23', status: 'open', linkedDocumentId: 'doc-8' },
  { id: 'task-6', returnId: 'ret-5', title: 'Verify cost basis for Lot 3', ownerRole: 'reviewer', ownerUserId: 'user-2', dueDate: '2026-07-23', status: 'open', linkedDocumentId: 'doc-14' },
  { id: 'task-1', returnId: 'ret-3', title: 'Upload missing 1099-MISC', ownerRole: 'business_owner', ownerUserId: 'user-4', dueDate: '2024-03-01', status: 'open', linkedDocumentId: 'doc-6' },
  { id: 'task-2', returnId: 'ret-7', title: 'Request corrected W-2 from employer', ownerRole: 'trader', ownerUserId: 'user-6', dueDate: '2024-03-01', status: 'blocked', linkedDocumentId: 'doc-18' },
  { id: 'task-3', returnId: 'ret-1', title: 'Confirm filing receipt', ownerRole: 'preparer', ownerUserId: 'user-1', dueDate: '2024-01-20', status: 'done' },
  { id: 'task-4', returnId: 'ret-4', title: 'Review Schedule K-1 allocation', ownerRole: 'preparer', ownerUserId: 'user-1', dueDate: '2024-02-28', status: 'in_progress', linkedDocumentId: 'doc-9' },
  { id: 'task-5', returnId: 'ret-5', title: 'Perform secondary review on stock sales', ownerRole: 'reviewer', ownerUserId: 'user-2', dueDate: '2023-02-15', status: 'done', linkedDocumentId: 'doc-14' },
  { id: 'task-6', returnId: 'ret-6', title: 'Resolve W-2 wage mismatch', ownerRole: 'preparer', ownerUserId: 'user-1', dueDate: '2024-02-15', status: 'blocked', linkedDocumentId: 'doc-16' },
  
  // Additional tasks for Ch09a (due dates around 2026-07-25)
  { id: 'task-10', returnId: 'ret-1', title: 'Archive 2024 tax records', ownerRole: 'preparer', ownerUserId: 'user-1', dueDate: '2026-07-20', status: 'done' },
  { id: 'task-11', returnId: 'ret-2', title: 'Initial document intake call', ownerRole: 'preparer', ownerUserId: 'user-1', dueDate: '2026-07-22', status: 'done' },
  { id: 'task-12', returnId: 'ret-6', title: 'Upload missing 1099-MISC', ownerRole: 'trader', ownerUserId: 'user-6', dueDate: '2026-07-26', status: 'open', linkedDocumentId: 'doc-17' },
  { id: 'task-13', returnId: 'ret-3', title: 'Provide clearer photo of 1099', ownerRole: 'business_owner', ownerUserId: 'user-4', dueDate: '2026-07-26', status: 'open', linkedDocumentId: 'doc-6' },
  { id: 'task-14', returnId: 'ret-4', title: 'Verify property tax deduction amount', ownerRole: 'preparer', ownerUserId: 'user-1', dueDate: '2026-07-27', status: 'in_progress', linkedDocumentId: 'doc-11' },
  { id: 'task-15', returnId: 'ret-5', title: 'Review secondary review findings', ownerRole: 'reviewer', ownerUserId: 'user-2', dueDate: '2026-07-27', status: 'done' },
  { id: 'task-16', returnId: 'ret-4', title: 'Client review of preliminary numbers', ownerRole: 'salaried_employee', ownerUserId: 'user-5', dueDate: '2026-07-27', status: 'blocked' },
  { id: 'task-17', returnId: 'ret-4', title: 'Sign and approve return', ownerRole: 'salaried_employee', ownerUserId: 'user-5', dueDate: '2026-07-30', status: 'blocked' },
  { id: 'task-18', returnId: 'ret-1', title: 'Archive 2024 workpapers', ownerRole: 'preparer', ownerUserId: 'user-1', dueDate: '2026-07-30', status: 'open' },
  { id: 'task-19', returnId: 'ret-5', title: 'Process e-file authorization', ownerRole: 'preparer', ownerUserId: 'user-1', dueDate: '2026-07-30', status: 'open' },
  { id: 'task-20', returnId: 'ret-3', title: 'Begin data entry', ownerRole: 'preparer', ownerUserId: 'user-1', dueDate: '2026-07-30', status: 'blocked' },
  { id: 'task-22', returnId: 'ret-2', title: 'Follow up on document collection', ownerRole: 'preparer', ownerUserId: 'user-1', dueDate: '2026-08-15', status: 'open' },
  { id: 'task-23', returnId: 'ret-1', title: 'Check acceptance status from IRS', ownerRole: 'preparer', ownerUserId: 'user-1', dueDate: '2026-08-15', status: 'done' },
  { id: 'task-24', returnId: 'ret-4', title: 'Send invoice', ownerRole: 'preparer', ownerUserId: 'user-1', dueDate: '2026-08-15', status: 'open' },
  { id: 'task-25', returnId: 'ret-7', title: 'File extension if still blocked', ownerRole: 'preparer', ownerUserId: 'user-1', dueDate: '2026-08-15', status: 'open' }
];

export const seedMessages: Message[] = [
  // Internal threads
  { id: 'msg-1', returnId: 'ret-5', threadId: 'thread-1', senderId: 'user-2', visibility: 'internal', content: 'Can you double-check the K-1 allocation? Numbers look slightly off.', createdAt: '2026-07-22T09:00:00Z', linkedDocumentId: 'doc-15', requiresAction: true, ownerOfNextAction: 'user-1' },
  { id: 'msg-2', returnId: 'ret-5', threadId: 'thread-1', senderId: 'user-1', visibility: 'internal', content: 'Sure, I will run the numbers again this afternoon.', createdAt: '2026-07-22T10:30:00Z', requiresAction: false, ownerOfNextAction: '' },
  
  { id: 'msg-3', returnId: 'ret-4', threadId: 'thread-2', senderId: 'user-1', visibility: 'internal', content: 'Noticed a discrepancy in the W-2 amounts for Box 1 vs Box 3.', createdAt: '2026-07-21T14:00:00Z', linkedDocumentId: 'doc-7', requiresAction: false, ownerOfNextAction: '' },
  { id: 'msg-4', returnId: 'ret-4', threadId: 'thread-2', senderId: 'user-2', visibility: 'internal', content: 'Good catch. Let me know if you need help resolving it.', createdAt: '2026-07-21T14:15:00Z', requiresAction: false, ownerOfNextAction: '' },

  { id: 'msg-5', returnId: 'ret-7', threadId: 'thread-3', senderId: 'user-1', visibility: 'internal', content: 'Client is stuck on the OldCo W-2 correction.', createdAt: '2026-07-20T11:00:00Z', linkedDocumentId: 'doc-18', requiresAction: true, ownerOfNextAction: 'user-3' },
  { id: 'msg-6', returnId: 'ret-7', threadId: 'thread-3', senderId: 'user-3', visibility: 'internal', content: 'I will call them today to help push it along.', createdAt: '2026-07-20T11:20:00Z', requiresAction: false, ownerOfNextAction: '' },

  { id: 'msg-7', returnId: 'ret-1', threadId: 'thread-4', senderId: 'user-2', visibility: 'internal', content: 'Everything looks good to file.', createdAt: '2026-04-10T09:00:00Z', requiresAction: false, ownerOfNextAction: '' },
  { id: 'msg-8', returnId: 'ret-1', threadId: 'thread-4', senderId: 'user-1', visibility: 'internal', content: 'Filing now.', createdAt: '2026-04-10T09:05:00Z', requiresAction: false, ownerOfNextAction: '' },

  { id: 'msg-9', returnId: 'ret-6', threadId: 'thread-5', senderId: 'user-1', visibility: 'internal', content: 'Waiting on the missing 1099 before I can finish the draft.', createdAt: '2026-07-23T08:00:00Z', requiresAction: false, ownerOfNextAction: '' },

  // Client-visible threads
  { id: 'msg-10', returnId: 'ret-6', threadId: 'thread-6', senderId: 'user-1', visibility: 'client_visible', content: 'We need your 1099-MISC from freelance work to proceed.', createdAt: '2026-07-23T08:05:00Z', linkedTaskId: 'task-12', requiresAction: true, ownerOfNextAction: 'user-6' },
  { id: 'msg-11', returnId: 'ret-6', threadId: 'thread-6', senderId: 'user-6', visibility: 'client_visible', content: 'I should get it from my client next week.', createdAt: '2026-07-23T09:00:00Z', requiresAction: false, ownerOfNextAction: '' },

  { id: 'msg-12', returnId: 'ret-4', threadId: 'thread-7', senderId: 'user-1', visibility: 'client_visible', content: 'Your return is almost ready for review. Just finalizing the Schedule C.', createdAt: '2026-07-22T16:00:00Z', requiresAction: false, ownerOfNextAction: '' },
  
  { id: 'msg-13', returnId: 'ret-3', threadId: 'thread-8', senderId: 'user-1', visibility: 'client_visible', content: 'The photo of the 1099 you uploaded is too blurry to read. Could you re-upload?', createdAt: '2026-07-21T10:00:00Z', linkedDocumentId: 'doc-6', requiresAction: true, ownerOfNextAction: 'user-4' },
  { id: 'msg-14', returnId: 'ret-3', threadId: 'thread-8', senderId: 'user-4', visibility: 'client_visible', content: 'Sorry about that. I will take a better photo tonight.', createdAt: '2026-07-21T10:30:00Z', requiresAction: false, ownerOfNextAction: '' },

  { id: 'msg-15', returnId: 'ret-2', threadId: 'thread-9', senderId: 'user-3', visibility: 'client_visible', content: 'Welcome back! Please start uploading your 2023 documents.', createdAt: '2024-01-10T09:00:00Z', requiresAction: true, ownerOfNextAction: 'user-1' }, // Note: client-1 is user-1
  
  { id: 'msg-16', returnId: 'ret-7', threadId: 'thread-10', senderId: 'user-1', visibility: 'client_visible', content: 'Any update on the corrected W-2?', createdAt: '2026-07-22T11:00:00Z', linkedDocumentId: 'doc-18', requiresAction: true, ownerOfNextAction: 'user-6' },
  
  { id: 'msg-17', returnId: 'ret-1', threadId: 'thread-11', senderId: 'user-3', visibility: 'client_visible', content: 'Your return has been filed and accepted by the IRS.', createdAt: '2026-04-15T12:00:00Z', requiresAction: false, ownerOfNextAction: '' },

  { id: 'msg-18', returnId: 'ret-4', threadId: 'thread-12', senderId: 'user-1', visibility: 'client_visible', content: 'Did you have any additional charitable donations this year?', createdAt: '2026-07-20T14:00:00Z', requiresAction: true, ownerOfNextAction: 'user-5' },
  { id: 'msg-19', returnId: 'ret-4', threadId: 'thread-12', senderId: 'user-5', visibility: 'client_visible', content: 'No, I uploaded everything already.', createdAt: '2026-07-20T15:00:00Z', requiresAction: false, ownerOfNextAction: '' }
];

export const seedAIOutputs: AIOutput[] = [
  { id: 'ai-1', targetEntityId: 'rf-25', type: 'warning', confidence: 62, explanation: 'The cost basis on this line is smudged. Interpreted as $8,500 but could be $3,500.', evidenceRefs: ['doc-14'], suggestedAction: 'Verify with client' },
  { id: 'ai-2', targetEntityId: 'rf-18', type: 'extraction', confidence: 88, explanation: 'Extracted taxable income from standard deductions logic.', evidenceRefs: ['doc-7'] },
  { id: 'ai-3', targetEntityId: 'rf-20', type: 'recommendation', confidence: 72, explanation: 'Refund amount seems unusually low based on historical data.', evidenceRefs: ['doc-7'], suggestedAction: 'Review estimated payments' },
  { id: 'ai-4', targetEntityId: 'doc-6', type: 'confidence_score', confidence: 65, explanation: 'Document quality is poor, leading to low confidence in OCR extraction.', evidenceRefs: ['doc-6'] },
  { id: 'ai-5', targetEntityId: 'rf-36', type: 'extraction', confidence: 99, explanation: 'Applied standard deduction for Single filer.', evidenceRefs: ['doc-16'] },
  { id: 'ai-6', targetEntityId: 'rf-35', type: 'extraction', confidence: 85, explanation: 'Preliminary AGI calculation assumes no additional adjustments.', evidenceRefs: ['doc-16'] },
  { id: 'ai-7', targetEntityId: 'doc-8', type: 'recommendation', confidence: 95, explanation: '1099-NEC detected. Ensure Schedule C is attached.', evidenceRefs: ['doc-8'], suggestedAction: 'Create Schedule C task' },
  { id: 'ai-8', targetEntityId: 'rf-26', type: 'extraction', confidence: 75, explanation: 'Net capital gain computed, but lot 3 basis is uncertain.', evidenceRefs: ['doc-14'] },
  { id: 'ai-9', targetEntityId: 'doc-10', type: 'extraction', confidence: 98, explanation: 'Extracted mortgage interest smoothly.', evidenceRefs: ['doc-10'] },
  { id: 'ai-10', targetEntityId: 'rf-31', type: 'warning', confidence: 68, explanation: 'Misc income amount is ambiguous.', evidenceRefs: ['doc-6'], suggestedAction: 'Request new document' }
];

export function generateLargeReturnData(returnId: string): { documents: Document[], tasks: Task[] } {
  const documents: Document[] = [];
  const tasks: Task[] = [];
  
  for (let i = 1; i <= 250; i++) {
    const docId = `bulk-doc-${i}`;
    const paddedNum = i.toString().padStart(3, '0');
    const docName = i % 3 === 0 ? `Receipt ${paddedNum}` : i % 3 === 1 ? `Invoice ${paddedNum}` : `Bank Statement ${paddedNum}`;
    documents.push({
      id: docId,
      returnId,
      name: docName,
      type: i % 3 === 0 ? 'Receipt' : i % 3 === 1 ? 'Invoice' : 'Statement',
      pageCount: Math.floor(Math.random() * 5) + 1,
      uploadedAt: '2026-07-23T12:00:00Z',
      linkedFieldIds: []
    });

    tasks.push({
      id: `bulk-task-${i}`,
      returnId,
      title: `Review ${docName}`,
      ownerRole: 'preparer',
      ownerUserId: 'user-1',
      dueDate: '2026-07-30',
      status: i % 4 === 0 ? 'done' : i % 4 === 1 ? 'in_progress' : 'open',
      linkedDocumentId: docId
    });
  }
  
  return { documents, tasks };
}
