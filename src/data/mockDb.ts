import {
  seedUsers,
  seedClients,
  seedReturns,
  seedDocuments,
  seedReturnFields,
  seedTasks,
  seedMessages,
  seedAIOutputs
} from './seed';
import type { User, Client, Return, Document, ReturnField, Task, Message, AIOutput, ClientRole } from './schema';

const STORAGE_KEY = 'taxflow_db_v1';

// Initial state
let users = [...seedUsers];
let clients = [...seedClients];
let returns = [...seedReturns];
let documents = [...seedDocuments];
let returnFields = [...seedReturnFields];
let tasks = [...seedTasks];
let messages = [...seedMessages];
let aiOutputs = [...seedAIOutputs];

let questionnaireAnswers: Record<string, Record<string, string>> = {
  'ret-4': {
    'q-sal-1-1': 'No',
    'q-sal-1-2': 'No',
  }
};

let completedQuestionnaireSections: Record<string, string[]> = {
  'ret-4': ['sec-sal-1']
};

// Modular LocalStorage Initialization
function initLocalStorage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.users) users = parsed.users;
      if (parsed.clients) clients = parsed.clients;
      if (parsed.returns) returns = parsed.returns;
      if (parsed.documents) documents = parsed.documents;
      if (parsed.returnFields) returnFields = parsed.returnFields;
      if (parsed.messages) messages = parsed.messages;
      if (parsed.tasks) tasks = parsed.tasks;
      if (parsed.questionnaireAnswers) questionnaireAnswers = parsed.questionnaireAnswers;
      if (parsed.completedQuestionnaireSections) completedQuestionnaireSections = parsed.completedQuestionnaireSections;
    }
  } catch (err) {
    console.warn('Failed to load storage state from localStorage', err);
  }
}

function persistLocalStorage() {
  try {
    const payload = {
      users,
      clients,
      returns,
      documents,
      returnFields,
      messages,
      tasks,
      questionnaireAnswers,
      completedQuestionnaireSections,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (err) {
    console.warn('Failed to persist storage state to localStorage', err);
  }
}

// Run initial load
initLocalStorage();

// Query helpers
export function getUsers(): User[] {
  return users;
}

export function getUserById(id: string): User | undefined {
  return users.find(u => u.id === id);
}

export function getClients(): Client[] {
  return clients;
}

export function getClientById(id: string): Client | undefined {
  return clients.find(c => c.id === id);
}

export function getReturnsByClient(clientId: string): Return[] {
  return returns.filter(r => r.clientId === clientId);
}

export function getReturnById(id: string): Return | undefined {
  return returns.find(r => r.id === id);
}

export function getDocumentsByReturn(returnId: string): Document[] {
  return documents.filter(d => d.returnId === returnId);
}

export function getFieldsByReturn(returnId: string): ReturnField[] {
  return returnFields.filter(f => f.returnId === returnId);
}

export function getTasksByReturn(returnId: string): Task[] {
  return tasks.filter(t => t.returnId === returnId);
}

export function getTasksByUser(userId: string): Task[] {
  return tasks.filter(t => t.ownerUserId === userId);
}

export function getMessagesByReturn(returnId: string): Message[] {
  return messages.filter(m => m.returnId === returnId);
}

export function getMessagesByThread(threadId: string): Message[] {
  return messages.filter(m => m.threadId === threadId);
}

export function getAIOutputs(): AIOutput[] {
  return aiOutputs;
}

export function getAIOutputByEntity(entityId: string): AIOutput | undefined {
  return aiOutputs.find(a => a.targetEntityId === entityId);
}

export function getReturns(): Return[] {
  return returns;
}

export function getDocuments(): Document[] {
  return documents;
}

export function getTasks(): Task[] {
  return tasks;
}

export function getMessages(): Message[] {
  return messages;
}

export function getFields(): ReturnField[] {
  return returnFields;
}

// Identity resolution helpers
export function getUserName(userId: string): string {
  const user = users.find(u => u.id === userId);
  return user?.name || userId;
}

export function getUserRoleLabel(userId: string): string {
  const user = users.find(u => u.id === userId);
  if (!user) return '';
  const roleMap: Record<string, string> = {
    preparer: 'Preparer',
    reviewer: 'Reviewer',
    business_owner: 'Business Owner',
    salaried_employee: 'Salaried Employee',
    trader: 'Trader',
  };
  return roleMap[user.activeRole] || user.activeRole;
}

export function getClientNameByClientId(clientId: string): string {
  const client = clients.find(c => c.id === clientId);
  if (!client) return clientId;
  const user = users.find(u => u.id === client.userId);
  return user?.name || client.userId;
}

export function getReturnsByPreparer(preparerId: string): Return[] {
  return returns.filter(r => r.assignedPreparerId === preparerId);
}

export function getTasksByClient(clientId: string): Task[] {
  const clientReturns = getReturnsByClient(clientId).map(r => r.id);
  return tasks.filter(t => clientReturns.includes(t.returnId));
}

export function getDocumentsByClient(clientId: string): Document[] {
  const clientReturns = getReturnsByClient(clientId).map(r => r.id);
  return documents.filter(d => clientReturns.includes(d.returnId));
}

export function getMessagesByClient(clientId: string): Message[] {
  const clientReturns = getReturnsByClient(clientId).map(r => r.id);
  return messages.filter(m => clientReturns.includes(m.returnId));
}

// Mutations with Automatic LocalStorage Persistence
export function updateField(fieldId: string, updates: Partial<ReturnField>): void {
  const idx = returnFields.findIndex(f => f.id === fieldId);
  if (idx !== -1) {
    returnFields[idx] = { ...returnFields[idx], ...updates };
    persistLocalStorage();
  }
}

export function updateTask(taskId: string, updates: Partial<Task>): void {
  const idx = tasks.findIndex(t => t.id === taskId);
  if (idx !== -1) {
    tasks[idx] = { ...tasks[idx], ...updates };
    persistLocalStorage();
  }
}

export function updateReturnStatus(returnId: string, status: Return['status']): void {
  const idx = returns.findIndex(r => r.id === returnId);
  if (idx !== -1) {
    returns[idx] = { ...returns[idx], status };
    persistLocalStorage();
  }
}

export function addMessage(msg: Message): void {
  messages = [msg, ...messages];
  persistLocalStorage();
}

export function addDocument(doc: Document): void {
  documents = [doc, ...documents];
  persistLocalStorage();
}

export function addTask(t: Task): void {
  tasks = [t, ...tasks];
  persistLocalStorage();
}

// Questionnaire storage & persistence
export function getQuestionnaireAnswers(returnId: string): Record<string, string> {
  return questionnaireAnswers[returnId] || {};
}

export function saveQuestionnaireAnswer(returnId: string, questionId: string, value: string): void {
  if (!questionnaireAnswers[returnId]) {
    questionnaireAnswers[returnId] = {};
  }
  questionnaireAnswers[returnId][questionId] = value;
  persistLocalStorage();
}

export function getCompletedQuestionnaireSections(returnId: string): string[] {
  return completedQuestionnaireSections[returnId] || [];
}

export function markQuestionnaireSectionCompleted(returnId: string, sectionId: string): void {
  if (!completedQuestionnaireSections[returnId]) {
    completedQuestionnaireSections[returnId] = [];
  }
  if (!completedQuestionnaireSections[returnId].includes(sectionId)) {
    completedQuestionnaireSections[returnId].push(sectionId);
    persistLocalStorage();
  }
}

export function onboardClient(data: {
  name: string;
  email: string;
  entityType: 'individual' | 'business';
  taxYear: number;
  assignedPreparerId: string;
}): { client: Client; returnObj: Return; user: User } {
  const newUserId = `user-${Date.now()}`;
  const newClientId = `client-${Date.now()}`;
  const newReturnId = `ret-${Date.now()}`;

  const role: ClientRole = data.entityType === 'business' ? 'business_owner' : 'salaried_employee';

  const newUser: User = {
    id: newUserId,
    name: data.name,
    roles: [role],
    activeRole: role,
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
  };

  const newReturn: Return = {
    id: newReturnId,
    clientId: newClientId,
    taxYear: data.taxYear,
    status: 'gathering_docs',
    assignedPreparerId: data.assignedPreparerId,
    fields: [],
    documents: [],
    tasks: [],
    messages: []
  };

  const newClient: Client = {
    id: newClientId,
    userId: newUserId,
    returns: [newReturn],
    onboardingStatus: 'new'
  };

  users.push(newUser);
  clients.unshift(newClient);
  returns.unshift(newReturn);

  const sampleFields: ReturnField[] = [
    {
      id: `field-${Date.now()}-1`,
      returnId: newReturnId,
      label: 'W-2 Wages & Tips (Box 1)',
      value: '$0.00',
      confidenceScore: 1.0,
      sourceDocumentId: `doc-w2-${newReturnId}`,
      sourcePage: 'Page 1',
      transformation: 'Direct W-2 Box 1 entry',
      dataState: 'ai_generated'
    },
    {
      id: `field-${Date.now()}-2`,
      returnId: newReturnId,
      label: 'Federal Income Tax Withheld (Box 2)',
      value: '$0.00',
      confidenceScore: 1.0,
      sourceDocumentId: `doc-w2-${newReturnId}`,
      sourcePage: 'Page 1',
      transformation: 'Direct W-2 Box 2 entry',
      dataState: 'ai_generated'
    }
  ];

  returnFields.push(...sampleFields);
  newReturn.fields = sampleFields;

  persistLocalStorage();

  return { client: newClient, returnObj: newReturn, user: newUser };
}
