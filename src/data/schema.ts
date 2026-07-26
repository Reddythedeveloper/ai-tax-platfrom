export type ClientRole = 'business_owner' | 'salaried_employee' | 'trader';
export type StaffRole = 'preparer' | 'reviewer';
export type Role = ClientRole | StaffRole;

export const CLIENT_ROLES: ClientRole[] = ['business_owner', 'salaried_employee', 'trader'];

export function isClientRole(role: string): role is ClientRole {
  return CLIENT_ROLES.includes(role as ClientRole);
}


export type ReturnStatus = 'not_started' | 'gathering_docs' | 'in_preparation' | 'pending_review' | 'pending_client_action' | 'filed' | 'blocked';

export type DataState = 'ai_generated' | 'verified' | 'locked' | 'editable' | 'requires_approval';

export type TaskStatus = 'open' | 'in_progress' | 'blocked' | 'done';

export type MessageVisibility = 'internal' | 'client_visible';

export type AIOutputType = 'extraction' | 'recommendation' | 'warning' | 'confidence_score';

export type OnboardingStatus = 'new' | 'in_progress' | 'complete';

export interface User {
  id: string;
  name: string;
  roles: Role[];
  activeRole: Role;
  avatarUrl: string;
}

export interface Client {
  id: string;
  userId: string;
  returns: Return[];  // NOTE: in seed data this will be an array of return IDs for referential integrity
  onboardingStatus: OnboardingStatus;
}

export interface Return {
  id: string;
  clientId: string;
  taxYear: number;
  status: ReturnStatus;
  assignedPreparerId: string;
  fields: ReturnField[];    // NOTE: in seed data this will be an array of field IDs
  documents: Document[];    // NOTE: in seed data this will be an array of doc IDs
  tasks: Task[];            // NOTE: in seed data this will be an array of task IDs
  messages: Message[];      // NOTE: in seed data this will be an array of message IDs
}

export interface ReturnField {
  id: string;
  returnId: string;
  label: string;
  value: string | number;
  sourceDocumentId: string;
  sourcePage: string;
  transformation: string;
  dataState: DataState;
  confidenceScore: number;
}

export interface Document {
  id: string;
  returnId: string;
  name: string;
  type: string;
  pageCount: number;
  uploadedAt: string;
  linkedFieldIds: string[];
}

export interface Task {
  id: string;
  returnId: string;
  title: string;
  ownerRole: Role;
  ownerUserId: string;
  dueDate: string;
  status: TaskStatus;
  linkedDocumentId?: string;
  linkedMessageId?: string;
}

export interface Message {
  id: string;
  returnId: string;
  threadId: string;
  senderId: string;
  visibility: MessageVisibility;
  content: string;
  createdAt: string;
  linkedDocumentId?: string;
  linkedTaskId?: string;
  requiresAction: boolean;
  ownerOfNextAction: string;
}

export interface AIOutput {
  id: string;
  targetEntityId: string;
  type: AIOutputType;
  confidence: number;
  explanation: string;
  evidenceRefs: string[];
  suggestedAction?: string;
}

export interface QuestionnaireQuestion {
  id: string;
  title: string;
  subtitle?: string;
  type: 'yes_no' | 'text' | 'select';
  options?: string[];
  placeholder?: string;
}

export interface QuestionnaireSection {
  id: string;
  title: string;
  description: string;
  questions: QuestionnaireQuestion[];
}

export type QuestionnaireAnswerRecord = Record<string, string>;

