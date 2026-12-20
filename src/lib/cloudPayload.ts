import type {
  AppSettings,
  ChatAttachment,
  ChatMessage,
  Conversation,
  PlanTier,
  SiteSourceRef,
} from '../types/chat.ts';
import type { AppearanceSettings } from './appearanceSettings.ts';
import {
  MAX_UPLOAD_SIZE_BYTES,
  extractFileExtension,
  isAllowedUploadExtension,
  type AllowedUploadExtension,
} from './fileValidation.ts';
import type { GeneralSettings } from './generalSettings.ts';
import type { PersonalizationSettings } from './personalization.ts';
import type { VoiceSettings } from './voiceSettings.ts';

export const FIRESTORE_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
export const MAX_FIRESTORE_ID_LEN = 128;
export const MAX_TITLE_LEN = 200;
export const MAX_PREVIEW_LEN = 300;
export const MAX_MESSAGE_CONTENT_LEN = 32000;
export const MAX_SORU_LEN = 16000;
export const MAX_PROJECT_NAME_LEN = 120;
export const MAX_ATTACHMENTS_PER_MSG = 6;
export const MAX_SOURCES_PER_MSG = 12;
export const MAX_ARTIFACT_PREVIEW_LEN = 120000;

export type MesajMod = 'fast' | 'deep' | 'image-gen' | 'web-search' | 'deep-research';
export type SystemLogSource = 'app' | 'api' | 'firestore' | 'ui';
export type SystemLogLevel = 'error' | 'warn';
export type HataKategori = 'arayuz' | 'yanit-kalitesi' | 'hiz' | 'harita' | 'diger';
export type DosyaKind = 'image' | 'file' | 'artifact_html';

export interface CloudAttachmentMeta {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  kind: 'image' | 'file';
}

export interface CloudUserProfileInput {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  planTier: PlanTier;
}

export interface CloudKullaniciProfileDoc {
  uid: string;
  email: string;
  displayName: string;
  photoUrl?: string;
  planTier: PlanTier;
  providerId: string;
}

export interface CloudMesajKaydiDoc {
  id: string;
  uid: string;
  conversationId: string;
  soru: string;
  cevap: string;
  mod: MesajMod;
}

export interface CloudSystemLogDoc {
  id: string;
  uid: string;
  source: SystemLogSource;
  level: SystemLogLevel;
  message: string;
  context?: string;
}

export interface CloudHataBildirimiDoc {
  id: string;
  uid: string;
  category: HataKategori;
  summary: string;
  details: string;
  environmentNote?: string;
  status: 'open';
}

export interface CloudDosyaKaydiDoc {
  id: string;
  uid: string;
  kind: DosyaKind;
  fileName: string;
  extension: AllowedUploadExtension;
  mimeType: string;
  sizeBytes: number;
  artifactId?: string;
  versionNumber?: number;
  versionSummary?: string;
  contentPreview?: string;
}

export interface CloudConversationDoc {
  id: string;
  ownerId: string;
  title: string;
  archived: boolean;
  messageCount: number;
  lastMessagePreview: string;
}

export interface CloudMessageDoc {
  id: string;
  ownerId: string;
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  attachmentMeta?: CloudAttachmentMeta[];
  sources?: SiteSourceRef[];
  isError: boolean;
}

export interface CloudProjectDoc {
  id: string;
  ownerId: string;
  name: string;
}

export interface CloudPreferencesBundle {
  general?: GeneralSettings;
  appearance?: AppearanceSettings;
  voice?: Omit<VoiceSettings, 'recentRecordings'>;
  personalization?: Omit<
    PersonalizationSettings,
    'referencePhotoDataUrl' | 'fullBodyPhotoDataUrl'
  >;
  appSettings?: AppSettings;
  sidebarPrefs?: {
    showImages: boolean;
    showLibrary: boolean;
    showPlugins: boolean;
    showSchedules?: boolean;
    showMaps?: boolean;
    showRecents: boolean;
    showProjects: boolean;
    itemOrder?: string[];
  };
}

export function sanitizeFirestoreId(rawId: string, fallbackPrefix = 'item'): string {
  const cleaned = rawId.trim().replace(/[^a-zA-Z0-9_-]/g, '_');
  if (cleaned.length > 0 && FIRESTORE_ID_REGEX.test(cleaned)) {
    return cleaned.slice(0, MAX_FIRESTORE_ID_LEN);
  }
  return `${fallbackPrefix}-${Date.now()}`.slice(0, MAX_FIRESTORE_ID_LEN);
}

export function sanitizePlanTier(tier: unknown): PlanTier {
  if (
    tier === 'free' ||
    tier === 'go' ||
    tier === 'plus' ||
    tier === 'pro' ||
    tier === 'business'
  ) {
    return tier;
  }
  return 'free';
}

export function sanitizeMesajMod(mod: unknown): MesajMod {
  if (
    mod === 'fast' ||
    mod === 'deep' ||
    mod === 'image-gen' ||
    mod === 'web-search' ||
    mod === 'deep-research'
  ) {
    return mod;
  }
  return 'fast';
}

export function sanitizeHataKategori(cat: unknown): HataKategori {
  if (
    cat === 'arayuz' ||
    cat === 'yanit-kalitesi' ||
    cat === 'hiz' ||
    cat === 'harita' ||
    cat === 'diger'
  ) {
    return cat;
  }
  return 'diger';
}

const utf8Encoder = new TextEncoder();

export function truncateUtf8Bytes(value: string, maxBytes: number): string {
  if (!value || maxBytes <= 0) return '';
  if (value.length * 3 <= maxBytes) {
    return value;
  }
  if (utf8Encoder.encode(value).length <= maxBytes) {
    return value;
  }
  let bytes = 0;
  let endIndex = 0;
  for (const char of value) {
    const charBytes = utf8Encoder.encode(char).length;
    if (bytes + charBytes > maxBytes) {
      break;
    }
    bytes += charBytes;
    endIndex += char.length;
  }
  return value.slice(0, endIndex);
}

export function buildUserProfilePayload(input: CloudUserProfileInput): CloudUserProfileInput {
  const uid = sanitizeFirestoreId(input.uid, 'user');
  const email = truncateUtf8Bytes(input.email.trim(), 320);
  const displayName = truncateUtf8Bytes(input.displayName.trim() || 'Vexa Kullanıcısı', 120);
  const payload: CloudUserProfileInput = {
    uid,
    email,
    displayName,
    planTier: sanitizePlanTier(input.planTier),
  };
  if (typeof input.photoURL === 'string' && input.photoURL.trim().length > 0) {
    payload.photoURL = truncateUtf8Bytes(input.photoURL.trim(), 1024);
  }
  return payload;
}

export function buildKullaniciProfilePayload(input: {
  uid: string;
  email: string;
  displayName: string;
  photoUrl?: string;
  planTier: PlanTier;
  providerId?: string;
}): CloudKullaniciProfileDoc {
  const uid = sanitizeFirestoreId(input.uid, 'user');
  const email = truncateUtf8Bytes(input.email.trim(), 320);
  const displayName = truncateUtf8Bytes(input.displayName.trim() || 'Vexa Kullanıcısı', 120);
  const providerId = truncateUtf8Bytes(input.providerId?.trim() || 'google.com', 64);

  const payload: CloudKullaniciProfileDoc = {
    uid,
    email,
    displayName,
    planTier: sanitizePlanTier(input.planTier),
    providerId,
  };
  if (typeof input.photoUrl === 'string' && input.photoUrl.trim().length > 0) {
    payload.photoUrl = truncateUtf8Bytes(input.photoUrl.trim(), 1024);
  }
  return payload;
}

export function buildMesajKaydiPayload(input: {
  id: string;
  uid: string;
  conversationId: string;
  soru: string;
  cevap: string;
  mod: unknown;
}): CloudMesajKaydiDoc {
  return {
    id: sanitizeFirestoreId(input.id, 'mesaj'),
    uid: sanitizeFirestoreId(input.uid, 'user'),
    conversationId: sanitizeFirestoreId(input.conversationId, 'conv'),
    soru: truncateUtf8Bytes(String(input.soru ?? ''), MAX_SORU_LEN),
    cevap: truncateUtf8Bytes(String(input.cevap ?? ''), MAX_MESSAGE_CONTENT_LEN),
    mod: sanitizeMesajMod(input.mod),
  };
}

export function buildSystemLogPayload(input: {
  id: string;
  uid: string;
  source: SystemLogSource;
  level?: SystemLogLevel;
  message: string;
  context?: string;
}): CloudSystemLogDoc {
  const doc: CloudSystemLogDoc = {
    id: sanitizeFirestoreId(input.id, 'log'),
    uid: sanitizeFirestoreId(input.uid, 'user'),
    source:
      input.source === 'api' || input.source === 'firestore' || input.source === 'ui'
        ? input.source
        : 'app',
    level: input.level === 'warn' ? 'warn' : 'error',
    message: truncateUtf8Bytes(
      String(input.message || 'Bilinmeyen hata').trim() || 'Bilinmeyen hata',
      1000
    ),
  };
  if (typeof input.context === 'string' && input.context.trim().length > 0) {
    doc.context = truncateUtf8Bytes(input.context.trim(), 2000);
  }
  return doc;
}

export function buildHataBildirimiPayload(input: {
  id: string;
  uid: string;
  category: unknown;
  summary: string;
  details: string;
  environmentNote?: string;
}): CloudHataBildirimiDoc {
  const doc: CloudHataBildirimiDoc = {
    id: sanitizeFirestoreId(input.id, 'rapor'),
    uid: sanitizeFirestoreId(input.uid, 'user'),
    category: sanitizeHataKategori(input.category),
    summary: truncateUtf8Bytes(
      String(input.summary || 'Hata bildirimi').trim() || 'Hata bildirimi',
      120
    ),
    details: truncateUtf8Bytes(
      String(input.details || '').trim() || 'Detay belirtilmedi.',
      2000
    ),
    status: 'open',
  };
  if (typeof input.environmentNote === 'string' && input.environmentNote.trim().length > 0) {
    doc.environmentNote = truncateUtf8Bytes(input.environmentNote.trim(), 240);
  }
  return doc;
}

export function buildDosyaKaydiPayload(input: {
  id: string;
  uid: string;
  kind: DosyaKind;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  artifactId?: string;
  versionNumber?: number;
  versionSummary?: string;
  contentPreview?: string;
}): CloudDosyaKaydiDoc | null {
  const cleanName = truncateUtf8Bytes(
    String(input.fileName || 'dosya.txt').trim() || 'dosya.txt',
    180
  );
  const ext = extractFileExtension(cleanName);
  if (!isAllowedUploadExtension(ext)) {
    return null;
  }

  const boundedSize = Math.floor(Number(input.sizeBytes));
  if (!Number.isFinite(boundedSize) || boundedSize < 0 || boundedSize > MAX_UPLOAD_SIZE_BYTES) {
    return null;
  }

  const doc: CloudDosyaKaydiDoc = {
    id: sanitizeFirestoreId(input.id, 'dosya'),
    uid: sanitizeFirestoreId(input.uid, 'user'),
    kind:
      input.kind === 'image' || input.kind === 'artifact_html' ? input.kind : 'file',
    fileName: cleanName,
    extension: ext,
    mimeType: truncateUtf8Bytes(
      String(input.mimeType || 'application/octet-stream').trim() || 'application/octet-stream',
      120
    ),
    sizeBytes: boundedSize,
  };

  if (typeof input.artifactId === 'string' && input.artifactId.trim().length > 0) {
    doc.artifactId = sanitizeFirestoreId(input.artifactId, 'art');
  }
  if (typeof input.versionNumber === 'number' && Number.isFinite(input.versionNumber)) {
    doc.versionNumber = Math.min(500, Math.max(1, Math.floor(input.versionNumber)));
  }
  if (typeof input.versionSummary === 'string' && input.versionSummary.trim().length > 0) {
    doc.versionSummary = truncateUtf8Bytes(input.versionSummary.trim(), 200);
  }
  if (typeof input.contentPreview === 'string' && input.contentPreview.length > 0) {
    doc.contentPreview = truncateUtf8Bytes(input.contentPreview, MAX_ARTIFACT_PREVIEW_LEN);
  }

  return doc;
}

export function stripAttachmentBinaryData(attachments?: ChatAttachment[]): CloudAttachmentMeta[] {
  if (!Array.isArray(attachments) || attachments.length === 0) {
    return [];
  }
  return attachments.slice(0, MAX_ATTACHMENTS_PER_MSG).map((att, idx) => ({
    id: sanitizeFirestoreId(att.id || `att-${idx}`, 'att'),
    name: truncateUtf8Bytes(String(att.name || 'dosya'), 180),
    mimeType: truncateUtf8Bytes(String(att.mimeType || 'application/octet-stream'), 120),
    size: Number.isFinite(att.size) && att.size >= 0 ? Math.floor(att.size) : 0,
    kind: att.kind === 'image' ? 'image' : 'file',
  }));
}

export function sanitizeSources(sources?: SiteSourceRef[]): SiteSourceRef[] {
  if (!Array.isArray(sources) || sources.length === 0) {
    return [];
  }
  return sources.slice(0, MAX_SOURCES_PER_MSG).map((src) => {
    const clean: SiteSourceRef = {
      title: truncateUtf8Bytes(String(src.title || 'Vexa'), 200),
      url: truncateUtf8Bytes(String(src.url || 'https://vexa.ai'), 1024),
      kind: src.kind === 'page' || src.kind === 'post' ? src.kind : 'home',
    };
    if (typeof src.publishedAt === 'string' && src.publishedAt.trim().length > 0) {
      clean.publishedAt = truncateUtf8Bytes(src.publishedAt.trim(), 64);
    }
    return clean;
  });
}

export function buildConversationPayload(
  uid: string,
  conv: Conversation
): CloudConversationDoc {
  const ownerId = sanitizeFirestoreId(uid, 'user');
  const id = sanitizeFirestoreId(conv.id, 'conv');
  const title = truncateUtf8Bytes(conv.title.trim() || 'Yeni sohbet', MAX_TITLE_LEN) || 'Yeni sohbet';
  const nonEmptyMessages = conv.messages.filter((m) => m.content.trim().length > 0);
  const latestContent = nonEmptyMessages[nonEmptyMessages.length - 1]?.content ?? '';
  const lastMessagePreview = truncateUtf8Bytes(
    latestContent.replace(/\s+/g, ' ').trim(),
    MAX_PREVIEW_LEN
  );
  const messageCount = Math.min(1000, Math.max(0, Math.floor(conv.messages.length)));

  return {
    id,
    ownerId,
    title,
    archived: Boolean(conv.archived),
    messageCount,
    lastMessagePreview,
  };
}

export function buildMessagePayload(
  uid: string,
  conversationId: string,
  msg: ChatMessage
): CloudMessageDoc {
  const ownerId = sanitizeFirestoreId(uid, 'user');
  const safeConvId = sanitizeFirestoreId(conversationId, 'conv');
  const id = sanitizeFirestoreId(msg.id, 'msg');
  const attachmentMeta = stripAttachmentBinaryData(msg.attachments);
  const sources = sanitizeSources(msg.sources);

  const docData: CloudMessageDoc = {
    id,
    ownerId,
    conversationId: safeConvId,
    role: msg.role === 'assistant' ? 'assistant' : 'user',
    content: truncateUtf8Bytes(String(msg.content ?? ''), MAX_MESSAGE_CONTENT_LEN),
    isError: Boolean(msg.isError),
  };

  if (attachmentMeta.length > 0) {
    docData.attachmentMeta = attachmentMeta;
  }
  if (sources.length > 0) {
    docData.sources = sources;
  }

  return docData;
}

export function buildProjectPayload(
  uid: string,
  project: { id: string; name: string }
): CloudProjectDoc {
  return {
    id: sanitizeFirestoreId(project.id, 'proj'),
    ownerId: sanitizeFirestoreId(uid, 'user'),
    name: truncateUtf8Bytes(project.name.trim() || 'Adsız Proje', MAX_PROJECT_NAME_LEN) || 'Adsız Proje',
  };
}

export function sanitizePreferencesForCloud(bundle: CloudPreferencesBundle): CloudPreferencesBundle {
  const result: CloudPreferencesBundle = {};

  if (bundle.general) {
    result.general = {
      appLanguage: String(bundle.general.appLanguage || 'auto').slice(0, 32),
      higherReasoningEnabled: Boolean(bundle.general.higherReasoningEnabled),
    };
  }
  if (bundle.appearance) {
    result.appearance = { ...bundle.appearance };
  }
  if (bundle.voice) {
    result.voice = { ...bundle.voice };
  }
  if (bundle.personalization) {
    const p = bundle.personalization;
    result.personalization = {
      ...p,
      savedMemories: Array.isArray(p.savedMemories)
        ? p.savedMemories.slice(0, 50).map((m) => ({
            id: sanitizeFirestoreId(m.id, 'mem'),
            content: String(m.content || '').slice(0, 600),
            createdAt: Number.isFinite(m.createdAt) ? m.createdAt : Date.now(),
          }))
        : [],
    };
  }
  if (bundle.appSettings) {
    result.appSettings = {
      syncIntervalMinutes: bundle.appSettings.syncIntervalMinutes,
      extraSiteNotes: String(bundle.appSettings.extraSiteNotes || '').slice(0, 8000),
      speechRate: Number.isFinite(bundle.appSettings.speechRate)
        ? bundle.appSettings.speechRate
        : 1.0,
    };
  }
  if (bundle.sidebarPrefs) {
    result.sidebarPrefs = {
      showImages: Boolean(bundle.sidebarPrefs.showImages),
      showLibrary: Boolean(bundle.sidebarPrefs.showLibrary),
      showPlugins: Boolean(bundle.sidebarPrefs.showPlugins),
      showSchedules: Boolean(bundle.sidebarPrefs.showSchedules),
      showMaps: Boolean(bundle.sidebarPrefs.showMaps),
      showRecents: Boolean(bundle.sidebarPrefs.showRecents),
      showProjects: Boolean(bundle.sidebarPrefs.showProjects),
      itemOrder: Array.isArray(bundle.sidebarPrefs.itemOrder)
        ? bundle.sidebarPrefs.itemOrder
            .filter((item): item is string => typeof item === 'string')
            .slice(0, 10)
        : undefined,
    };
  }

  return result;
}
