export type AnswerLengthPref = 'concise' | 'balanced' | 'comprehensive';
export type StudyDepthPref = 'standard' | 'mbbs';
export type MessageFeedback = 'up' | 'down' | null;

export const MAX_AI_ATTACHMENTS = 3;
export const MAX_AI_FILE_BYTES = 4 * 1024 * 1024; // 4 MB per attachment

export const ALLOWED_AI_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'application/pdf',
  'text/plain',
  'text/markdown',
  'text/csv',
  'application/json',
]);

export interface AiAttachment {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  base64Data: string;
  previewUrl?: string;
}

export interface AiMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  createdAt: number;
  attachments?: Array<{
    id: string;
    name: string;
    mimeType: string;
    size: number;
    previewUrl?: string;
  }>;
  error?: boolean;
  stopped?: boolean;
  feedback?: MessageFeedback;
}

export interface AiConversation {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: AiMessage[];
}

export interface AiPersonalization {
  userName: string;
  language: string;
  answerLength: AnswerLengthPref;
  studyDepth: StudyDepthPref;
  customInstructions: string;
  saveHistoryLocally: boolean;
}

export const DEFAULT_AI_PERSONALIZATION: AiPersonalization = {
  userName: '',
  language: 'English',
  answerLength: 'balanced',
  studyDepth: 'standard',
  customInstructions: '',
  saveHistoryLocally: true,
};

export interface AiStatusResponse {
  configured: boolean;
  model: string;
}
