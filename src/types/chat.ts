export type AttachmentKind = 'image' | 'file';

export interface ChatAttachment {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  kind: AttachmentKind;
  /** Base64 data without data: prefix (for images/PDFs/audio sent to Gemini) */
  base64Data?: string;
  /** Preview URL (data URL) for local image rendering */
  previewUrl?: string;
  /** Decoded UTF-8 text content for plain-text documents (.txt, .md, .csv, .json) */
  textContent?: string;
}

export interface SiteSourceRef {
  title: string;
  url: string;
  kind: 'page' | 'post' | 'home';
  publishedAt?: string;
}

export type MessageFeedback = 'up' | 'down';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: number;
  attachments?: ChatAttachment[];
  sources?: SiteSourceRef[];
  isError?: boolean;
  feedback?: MessageFeedback;
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
  archived?: boolean;
  temporary?: boolean;
  pinned?: boolean;
  locked?: boolean;
  projectId?: string;
}

export type SyncIntervalMinutes = 0 | 5 | 15 | 30 | 60;
export type ThinkingMode = 'fast' | 'deep';
export type ComposerToolMode = 'image-gen' | 'web-search' | 'deep-research';
export type PlanTier = 'free' | 'go' | 'plus' | 'pro' | 'business';

export interface AppSettings {
  syncIntervalMinutes: SyncIntervalMinutes;
  extraSiteNotes: string;
  speechRate: number;
}

export interface SiteSyncStatus {
  siteUrl: string;
  docCount: number;
  pageCount: number;
  postCount: number;
  lastSyncedAt: string | null;
  isSyncing: boolean;
  lastError: string | null;
}

export interface SiteDocSummary {
  id: string;
  title: string;
  url: string;
  kind: 'page' | 'post' | 'home';
  publishedAt?: string;
}
