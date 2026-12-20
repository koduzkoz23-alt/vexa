import type { PluginItem } from '../data/pluginsCatalog.ts';
import type { ComposerToolMode, Conversation } from '../types/chat.ts';

export type ComposerBuiltinToolId =
  | 'upload'
  | 'library'
  | 'image-gen'
  | 'web-search'
  | 'project'
  | 'deep-research'
  | 'sketch'
  | 'think'
  | 'ats'
  | 'interview';

export interface ComposerBuiltinToolMeta {
  id: ComposerBuiltinToolId;
  title: string;
  subtitle: string;
  shortcut?: string;
}

export const COMPOSER_BUILTIN_TOOLS: ComposerBuiltinToolMeta[] = [
  {
    id: 'upload',
    title: 'Fotoğraf ve dosya ekle',
    subtitle: 'Bilgisayarından yükle',
    shortcut: 'Ctrl+U',
  },
  {
    id: 'library',
    title: 'Kitaplıktan ekle',
    subtitle: 'Dosyalarına göz at ve arama yap',
  },
  {
    id: 'ats',
    title: 'ATS CV Analizi',
    subtitle: 'Uyum skoru ve eksik anahtar kelimeleri bul',
    shortcut: '/ats',
  },
  {
    id: 'interview',
    title: 'Mülakat Simülasyonu',
    subtitle: 'Canlı sorularla mülakat provası yap',
    shortcut: '/mulakat',
  },
  {
    id: 'image-gen',
    title: 'Görsel oluştur',
    subtitle: 'Her şeyi görselleştir',
  },
  {
    id: 'web-search',
    title: 'Web araması',
    subtitle: 'Gerçek zamanlı haberler ve bilgiler bul',
  },
  {
    id: 'project',
    title: 'Projede çalış',
    subtitle: 'Bir projede sohbet başlat',
  },
  {
    id: 'deep-research',
    title: 'Derin araştırma',
    subtitle: 'Ayrıntılı rapor al',
  },
  {
    id: 'sketch',
    title: 'Çiz',
    subtitle: 'Görsel çiz ve ekle',
  },
  {
    id: 'think',
    title: 'Düşün',
    subtitle: 'Ayrıntılı yanıtlar için',
  },
];

export const COMPOSER_TOOL_MODE_LABELS: Record<ComposerToolMode, string> = {
  'image-gen': 'Görsel oluştur',
  'web-search': 'Web araması',
  'deep-research': 'Derin araştırma',
};

function isSameLocalDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function formatMessageTimestampTr(
  timestampMs: number,
  nowMs: number = Date.now()
): string {
  const safeTs = Number.isFinite(timestampMs) ? timestampMs : nowMs;
  const target = new Date(safeTs);
  const now = new Date(nowMs);
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  const timeStr = new Intl.DateTimeFormat('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(target);

  if (isSameLocalDay(target, now)) {
    return `bugün, ${timeStr}`;
  }
  if (isSameLocalDay(target, yesterday)) {
    return `dün, ${timeStr}`;
  }

  const dateStr = new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'short',
    year: target.getFullYear() === now.getFullYear() ? undefined : 'numeric',
  }).format(target);

  return `${dateStr}, ${timeStr}`;
}

export function sortConversationsWithPins(conversations: Conversation[]): Conversation[] {
  return [...conversations].sort((a, b) => {
    const aPinned = Boolean(a.pinned);
    const bPinned = Boolean(b.pinned);
    if (aPinned !== bPinned) {
      return aPinned ? -1 : 1;
    }
    return b.updatedAt - a.updatedAt;
  });
}

export function forkConversationAtMessage(
  source: Conversation,
  messageId: string,
  nowMs: number = Date.now()
): Conversation | null {
  const targetIndex = source.messages.findIndex((m) => m.id === messageId);
  if (targetIndex < 0) return null;

  const slicedMessages = source.messages.slice(0, targetIndex + 1).map((m, idx) => ({
    ...m,
    id: `${m.id}-fork-${nowMs}-${idx}`,
  }));

  const baseTitle = (source.title || 'Sohbet').replace(/\s*\(Dal\)$/i, '').trim();
  const forkTitle = `${baseTitle} (Dal)`.slice(0, 64);

  return {
    id: `conv-${nowMs}-${Math.random().toString(36).slice(2, 7)}`,
    title: forkTitle,
    messages: slicedMessages,
    createdAt: nowMs,
    updatedAt: nowMs,
    projectId: source.projectId,
  };
}

export function filterComposerMenuItems(
  tools: ComposerBuiltinToolMeta[],
  plugins: PluginItem[],
  connectedPluginIds: string[],
  query: string
): {
  tools: ComposerBuiltinToolMeta[];
  plugins: PluginItem[];
} {
  const q = query.trim().toLocaleLowerCase('tr-TR');
  if (!q) {
    const connectedSet = new Set(connectedPluginIds);
    const prioritized = plugins.filter((p) => connectedSet.has(p.id));
    const fallbackPlugin =
      prioritized.length > 0
        ? prioritized.slice(0, 3)
        : plugins.filter((p) => p.id === 'kamu-sermayesi').slice(0, 1);
    return {
      tools,
      plugins: fallbackPlugin,
    };
  }

  return {
    tools: tools.filter(
      (t) =>
        t.title.toLocaleLowerCase('tr-TR').includes(q) ||
        t.subtitle.toLocaleLowerCase('tr-TR').includes(q)
    ),
    plugins: plugins
      .filter(
        (p) =>
          p.name.toLocaleLowerCase('tr-TR').includes(q) ||
          p.description.toLocaleLowerCase('tr-TR').includes(q)
      )
      .slice(0, 8),
  };
}

export function buildComposerDirectivePrefix(
  toolMode: ComposerToolMode | null,
  selectedPluginName: string | null
): string {
  const parts: string[] = [];
  if (toolMode === 'image-gen') {
    parts.push('[Görsel oluşturma modu: Kullanıcının tarifine uygun ayrıntılı görsel kompozisyonu, stil önerileri ve uygulanabilir sahne/prompt planı sun.]');
  } else if (toolMode === 'web-search') {
    parts.push('[Web araması modu: Güncel, doğrulanabilir kaynak odaklı ve net yapılandırılmış bilgi sun.]');
  } else if (toolMode === 'deep-research') {
    parts.push('[Derin araştırma modu: Çok boyutlu analiz, kanıta dayalı karşılaştırma ve kapsamlı rapor yapısı kullan.]');
  }
  if (selectedPluginName) {
    parts.push(`[Etkin eklenti bağlamı: ${selectedPluginName}]`);
  }
  return parts.join(' ');
}
