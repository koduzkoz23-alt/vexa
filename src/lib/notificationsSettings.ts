export type NotificationChannel = 'push' | 'email';

export type NotificationCategoryId =
  | 'codex'
  | 'groupChats'
  | 'tasks'
  | 'library'
  | 'personalizedTips'
  | 'usage'
  | 'marketing'
  | 'projects'
  | 'health'
  | 'responses';

export interface NotificationCategorySpec {
  id: NotificationCategoryId;
  title: string;
  description: string;
  supportedChannels: NotificationChannel[];
  defaultChannels: NotificationChannel[];
  hasManageTasksLink?: boolean;
}

export interface ScheduledTaskItem {
  id: string;
  title: string;
  schedule: string;
  enabled: boolean;
  createdAt: number;
}

export interface NotificationSettings {
  channels: Record<NotificationCategoryId, NotificationChannel[]>;
  tasks: ScheduledTaskItem[];
}

export const NOTIFICATIONS_STORAGE_KEY = 'vexa_notifications_v1';
export const NOTIFICATIONS_UPDATED_EVENT = 'vexa-notifications-updated';

export const NOTIFICATION_CHANNEL_LABELS: Record<NotificationChannel, string> = {
  push: 'Anlık bildirim',
  email: 'E-posta',
};

const CHANNEL_CANONICAL_ORDER: NotificationChannel[] = ['push', 'email'];

export const NOTIFICATION_CATEGORIES: NotificationCategorySpec[] = [
  {
    id: 'codex',
    title: 'Codex',
    description: 'Codex görevleriyle ilgili bildirim al.',
    supportedChannels: ['push'],
    defaultChannels: ['push'],
  },
  {
    id: 'groupChats',
    title: 'Grup sohbetleri',
    description: 'Grup sohbetlerinden gelen yeni mesajlar için bildirim al.',
    supportedChannels: ['push'],
    defaultChannels: ['push'],
  },
  {
    id: 'tasks',
    title: 'Görevler',
    description: 'Oluşturduğun görevlerde güncelleme olduğunda bildirim al.',
    supportedChannels: ['push', 'email'],
    defaultChannels: ['push', 'email'],
    hasManageTasksLink: true,
  },
  {
    id: 'library',
    title: 'Kitaplık',
    description:
      'Kitaplığında paylaşılan dosyalar, klasörler ve erişim istekleri hakkında bildirim al.',
    supportedChannels: ['push', 'email'],
    defaultChannels: ['email'],
  },
  {
    id: 'personalizedTips',
    title: 'Kişiselleştirilmiş ipuçları',
    description:
      'Vexa ile yaptığın konuşmalardan yola çıkarak faydalı öneriler al.',
    supportedChannels: ['push', 'email'],
    defaultChannels: ['push', 'email'],
  },
  {
    id: 'usage',
    title: 'Kullanım',
    description:
      'Görsel üretimi gibi özelliklerin limiti sıfırlandığında seni bilgilendireceğiz.',
    supportedChannels: ['push', 'email'],
    defaultChannels: ['push', 'email'],
  },
  {
    id: 'marketing',
    title: 'Pazarlama',
    description: "Vexa'nın yeni araç ve özelliklerinden haberdar ol.",
    supportedChannels: ['push', 'email'],
    defaultChannels: ['push'],
  },
  {
    id: 'projects',
    title: 'Projeler',
    description:
      'Paylaşılan bir proje için davet e-postası gönderildiğinde bildirim al.',
    supportedChannels: ['email'],
    defaultChannels: ['email'],
  },
  {
    id: 'health',
    title: 'Sağlık',
    description: 'Sağlık verilerin hazır olduğunda bildirim al.',
    supportedChannels: ['push'],
    defaultChannels: ['push'],
  },
  {
    id: 'responses',
    title: 'Yanıtlar',
    description:
      'Vexa araştırma veya görsel oluşturma gibi zaman alan isteklere yanıt verdiğinde bildirim al.',
    supportedChannels: ['push'],
    defaultChannels: ['push'],
  },
];

function createDefaultChannelsMap(): Record<NotificationCategoryId, NotificationChannel[]> {
  return {
    codex: ['push'],
    groupChats: ['push'],
    tasks: ['push', 'email'],
    library: ['email'],
    personalizedTips: ['push', 'email'],
    usage: ['push', 'email'],
    marketing: ['push'],
    projects: ['email'],
    health: ['push'],
    responses: ['push'],
  };
}

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  channels: createDefaultChannelsMap(),
  tasks: [],
};

function sanitizeChannels(
  rawList: unknown,
  spec: NotificationCategorySpec
): NotificationChannel[] {
  if (!Array.isArray(rawList)) {
    return [...spec.defaultChannels];
  }
  const allowed = new Set<NotificationChannel>(spec.supportedChannels);
  const picked = new Set<NotificationChannel>();
  for (const item of rawList) {
    if ((item === 'push' || item === 'email') && allowed.has(item)) {
      picked.add(item);
    }
  }
  return CHANNEL_CANONICAL_ORDER.filter((ch) => picked.has(ch));
}

export function normalizeNotificationSettings(raw: unknown): NotificationSettings {
  if (!raw || typeof raw !== 'object') {
    return {
      channels: createDefaultChannelsMap(),
      tasks: [],
    };
  }

  const input = raw as Partial<NotificationSettings>;
  const channels = createDefaultChannelsMap();

  if (input.channels && typeof input.channels === 'object') {
    for (const spec of NOTIFICATION_CATEGORIES) {
      if (Object.prototype.hasOwnProperty.call(input.channels, spec.id)) {
        channels[spec.id] = sanitizeChannels(input.channels[spec.id], spec);
      }
    }
  }

  const tasks: ScheduledTaskItem[] = Array.isArray(input.tasks)
    ? input.tasks
        .filter(
          (item): item is ScheduledTaskItem =>
            Boolean(item) &&
            typeof item.id === 'string' &&
            typeof item.title === 'string' &&
            item.title.trim().length > 0
        )
        .slice(0, 50)
        .map((item) => ({
          id: item.id,
          title: item.title.trim().slice(0, 120),
          schedule:
            typeof item.schedule === 'string' && item.schedule.trim()
              ? item.schedule.trim().slice(0, 60)
              : 'Günlük',
          enabled: typeof item.enabled === 'boolean' ? item.enabled : true,
          createdAt: typeof item.createdAt === 'number' ? item.createdAt : Date.now(),
        }))
    : [];

  return { channels, tasks };
}

export function loadNotificationSettings(): NotificationSettings {
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
    if (!raw) return normalizeNotificationSettings(null);
    return normalizeNotificationSettings(JSON.parse(raw));
  } catch {
    return normalizeNotificationSettings(null);
  }
}

export function saveNotificationSettings(next: NotificationSettings): void {
  const normalized = normalizeNotificationSettings(next);
  try {
    localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage quota errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(NOTIFICATIONS_UPDATED_EVENT, { detail: normalized })
    );
  }
}

export function formatNotificationChannelsLabel(
  channels: ReadonlyArray<NotificationChannel>
): string {
  const ordered = CHANNEL_CANONICAL_ORDER.filter((ch) => channels.includes(ch));
  if (ordered.length === 0) return 'Kapalı';
  return ordered.map((ch) => NOTIFICATION_CHANNEL_LABELS[ch]).join(', ');
}

export function toggleNotificationChannel(
  settings: NotificationSettings,
  categoryId: NotificationCategoryId,
  channel: NotificationChannel
): NotificationSettings {
  const spec = NOTIFICATION_CATEGORIES.find((c) => c.id === categoryId);
  if (!spec || !spec.supportedChannels.includes(channel)) {
    return settings;
  }
  const current = settings.channels[categoryId] ?? [];
  const exists = current.includes(channel);
  const nextList = exists
    ? current.filter((c) => c !== channel)
    : CHANNEL_CANONICAL_ORDER.filter(
        (c) => c === channel || current.includes(c)
      );

  return {
    ...settings,
    channels: {
      ...settings.channels,
      [categoryId]: nextList,
    },
  };
}

export function addScheduledTask(
  settings: NotificationSettings,
  rawTitle: string,
  rawSchedule: string
): NotificationSettings {
  const title = rawTitle.trim().slice(0, 120);
  if (!title) return settings;
  const schedule = rawSchedule.trim().slice(0, 60) || 'Günlük';

  const task: ScheduledTaskItem = {
    id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    schedule,
    enabled: true,
    createdAt: Date.now(),
  };

  return {
    ...settings,
    tasks: [task, ...settings.tasks].slice(0, 50),
  };
}

export function toggleScheduledTask(
  settings: NotificationSettings,
  taskId: string
): NotificationSettings {
  return {
    ...settings,
    tasks: settings.tasks.map((t) =>
      t.id === taskId ? { ...t, enabled: !t.enabled } : t
    ),
  };
}

export function removeScheduledTask(
  settings: NotificationSettings,
  taskId: string
): NotificationSettings {
  return {
    ...settings,
    tasks: settings.tasks.filter((t) => t.id !== taskId),
  };
}
