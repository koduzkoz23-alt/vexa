import type { Conversation } from '../types/chat.ts';

export interface DataControlPreferences {
  improveModel: boolean;
  locationEnabled: boolean;
  adPersonalization: boolean;
  cookiesAnalytics: boolean;
  marketingMeasurement: boolean;
  personalizedMarketing: boolean;
}

export interface AdHistoryItem {
  id: string;
  title: string;
  advertiser: string;
  viewedAt: number;
}

export interface SharedChatLink {
  id: string;
  conversationId: string;
  title: string;
  url: string;
  createdAt: number;
}

export interface ContactAppAccessItem {
  id: string;
  appName: string;
  scope: string;
  enabled: boolean;
}

export const DEFAULT_DATA_CONTROL_PREFS: DataControlPreferences = {
  improveModel: true,
  locationEnabled: false,
  adPersonalization: false,
  cookiesAnalytics: true,
  marketingMeasurement: true,
  personalizedMarketing: true,
};

const STORAGE_DATA_CONTROLS_KEY = 'vexa_data_controls_v1';
const STORAGE_SHARED_LINKS_KEY = 'vexa_shared_links_v1';
const STORAGE_CONTACT_ACCESS_KEY = 'vexa_contact_access_v1';
const STORAGE_AD_HISTORY_KEY = 'vexa_ad_history_v1';

export function loadDataControlPrefs(): DataControlPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_DATA_CONTROLS_KEY);
    if (raw) {
      return {
        ...DEFAULT_DATA_CONTROL_PREFS,
        ...(JSON.parse(raw) as Partial<DataControlPreferences>),
      };
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_DATA_CONTROL_PREFS;
}

export function saveDataControlPrefs(prefs: DataControlPreferences): void {
  try {
    localStorage.setItem(STORAGE_DATA_CONTROLS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore
  }
}

export function loadAdHistory(): AdHistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_AD_HISTORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AdHistoryItem[];
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch {
    // Ignore
  }
  return [];
}

export function saveAdHistory(items: AdHistoryItem[]): void {
  try {
    localStorage.setItem(STORAGE_AD_HISTORY_KEY, JSON.stringify(items));
  } catch {
    // Ignore
  }
}

export function loadSharedLinks(): SharedChatLink[] {
  try {
    const raw = localStorage.getItem(STORAGE_SHARED_LINKS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SharedChatLink[];
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch {
    // Ignore
  }
  return [];
}

export function saveSharedLinks(links: SharedChatLink[]): void {
  try {
    localStorage.setItem(STORAGE_SHARED_LINKS_KEY, JSON.stringify(links));
  } catch {
    // Ignore
  }
}

export function loadContactAppAccess(): ContactAppAccessItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_CONTACT_ACCESS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ContactAppAccessItem[];
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch {
    // Ignore
  }
  return [];
}

export function saveContactAppAccess(items: ContactAppAccessItem[]): void {
  try {
    localStorage.setItem(STORAGE_CONTACT_ACCESS_KEY, JSON.stringify(items));
  } catch {
    // Ignore
  }
}

export function createSharedLinkForConversation(conv: Conversation): SharedChatLink {
  const token = `${conv.id.slice(-6)}-${Math.random().toString(36).slice(2, 7)}`;
  return {
    id: `share-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    conversationId: conv.id,
    title: conv.title || 'Paylaşılan sohbet',
    url: `https://vexa.ai/p/paylasim.html?ref=${encodeURIComponent(token)}`,
    createdAt: Date.now(),
  };
}

export function revokeSharedLinkById(
  links: SharedChatLink[],
  id: string
): SharedChatLink[] {
  return links.filter((item) => item.id !== id);
}

export function archiveAllNonEmptyConversations(
  conversations: Conversation[]
): Conversation[] {
  return conversations.map((conv) =>
    conv.messages.length > 0 ? { ...conv, archived: true } : conv
  );
}

export function unarchiveConversationById(
  conversations: Conversation[],
  id: string
): Conversation[] {
  return conversations.map((conv) =>
    conv.id === id ? { ...conv, archived: false } : conv
  );
}

export function revokeContactAppAccessById(
  items: ContactAppAccessItem[],
  id: string
): ContactAppAccessItem[] {
  return items.filter((item) => item.id !== id);
}
