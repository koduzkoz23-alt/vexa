import type { SelectablePhoto } from '../components/ImageTemplateModal.tsx';
import type { Conversation, PlanTier } from '../types/chat.ts';
import { classifyFileCategory } from './libraryHelpers.ts';
import type { SavedLibraryFile } from './mediaStorage.ts';

export interface StorageEntryItem {
  id: string;
  sourceId: string;
  kind: 'file' | 'image';
  origin: 'library' | 'chat';
  name: string;
  mimeType: string;
  sizeBytes: number;
  createdAt?: number;
  conversationTitle?: string;
  previewUrl?: string;
}

export interface StorageBreakdownSummary {
  quotaBytes: number;
  usedBytes: number;
  percentUsed: number;
  fileBytes: number;
  imageBytes: number;
  files: StorageEntryItem[];
  images: StorageEntryItem[];
}

export function getStorageQuotaBytes(plan: PlanTier): number {
  switch (plan) {
    case 'free':
      return 512 * 1024 * 1024;
    case 'go':
      return 2 * 1024 * 1024 * 1024;
    case 'plus':
      return 5 * 1024 * 1024 * 1024;
    case 'pro':
      return 20 * 1024 * 1024 * 1024;
    case 'business':
      return 50 * 1024 * 1024 * 1024;
  }
}

export function formatStorageSizeTr(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) {
    return `${Math.round(bytes).toLocaleString('tr-TR')} B`;
  }
  if (bytes < 1024 * 1024) {
    const kb = bytes / 1024;
    return kb < 100
      ? `${kb.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} KB`
      : `${Math.round(kb).toLocaleString('tr-TR')} KB`;
  }
  if (bytes < 1024 * 1024 * 1024) {
    const mb = bytes / (1024 * 1024);
    if (mb < 10) {
      return `${mb.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MB`;
    }
    if (mb < 100) {
      return `${mb.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} MB`;
    }
    return `${Math.round(mb).toLocaleString('tr-TR')} MB`;
  }
  const gb = bytes / (1024 * 1024 * 1024);
  return `${gb.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} GB`;
}

function estimateBase64Bytes(base64Data?: string): number {
  if (!base64Data) return 0;
  return Math.max(0, Math.round((base64Data.length * 3) / 4));
}

export function buildStorageBreakdown(params: {
  plan: PlanTier;
  libraryFiles: SavedLibraryFile[];
  referencePhotos: SelectablePhoto[];
  conversations: Conversation[];
}): StorageBreakdownSummary {
  const { plan, libraryFiles, referencePhotos, conversations } = params;
  const files: StorageEntryItem[] = [];
  const images: StorageEntryItem[] = [];

  for (const file of libraryFiles) {
    const sizeBytes =
      typeof file.size === 'number' && file.size > 0
        ? file.size
        : estimateBase64Bytes(file.base64Data);
    const cat = file.category ?? classifyFileCategory(file.name, file.mimeType);
    if (cat === 'image') {
      images.push({
        id: `lib-img-${file.id}`,
        sourceId: file.id,
        kind: 'image',
        origin: 'library',
        name: file.name,
        mimeType: file.mimeType,
        sizeBytes,
        createdAt: file.createdAt,
        previewUrl: file.base64Data
          ? `data:${file.mimeType || 'image/png'};base64,${file.base64Data}`
          : undefined,
      });
    } else {
      files.push({
        id: `lib-file-${file.id}`,
        sourceId: file.id,
        kind: 'file',
        origin: 'library',
        name: file.name,
        mimeType: file.mimeType,
        sizeBytes,
        createdAt: file.createdAt,
      });
    }
  }

  for (const photo of referencePhotos) {
    const sizeBytes =
      typeof photo.size === 'number' && photo.size > 0
        ? photo.size
        : estimateBase64Bytes(photo.base64Data);
    images.push({
      id: `ref-img-${photo.id}`,
      sourceId: photo.id,
      kind: 'image',
      origin: 'library',
      name: photo.name,
      mimeType: photo.mimeType,
      sizeBytes,
      previewUrl: photo.previewUrl,
    });
  }

  for (const conv of conversations) {
    for (const msg of conv.messages) {
      for (const att of msg.attachments ?? []) {
        const sizeBytes =
          typeof att.size === 'number' && att.size > 0
            ? att.size
            : estimateBase64Bytes(att.base64Data);
        if (att.kind === 'image') {
          images.push({
            id: `chat-img-${msg.id}-${att.id}`,
            sourceId: att.id,
            kind: 'image',
            origin: 'chat',
            name: att.name,
            mimeType: att.mimeType,
            sizeBytes,
            createdAt: msg.createdAt,
            conversationTitle: conv.title,
            previewUrl: att.previewUrl,
          });
        } else {
          files.push({
            id: `chat-file-${msg.id}-${att.id}`,
            sourceId: att.id,
            kind: 'file',
            origin: 'chat',
            name: att.name,
            mimeType: att.mimeType,
            sizeBytes,
            createdAt: msg.createdAt,
            conversationTitle: conv.title,
          });
        }
      }
    }
  }

  const fileBytes = files.reduce((sum, item) => sum + item.sizeBytes, 0);
  const imageBytes = images.reduce((sum, item) => sum + item.sizeBytes, 0);
  const usedBytes = fileBytes + imageBytes;
  const quotaBytes = getStorageQuotaBytes(plan);
  const percentUsed =
    usedBytes <= 0 ? 0 : Math.min(100, Math.max(1.5, (usedBytes / quotaBytes) * 100));

  return {
    quotaBytes,
    usedBytes,
    percentUsed,
    fileBytes,
    imageBytes,
    files,
    images,
  };
}
