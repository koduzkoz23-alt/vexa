export type ScheduleFrequency =
  | 'daily'
  | 'weekdays'
  | 'weekly'
  | 'monthly'
  | 'custom';

export type ScheduleEndCondition = 'never' | 'on_date';

export type ScheduleReasoningLevel =
  | 'sinirli'
  | 'orta'
  | 'yuksek'
  | 'cok_yuksek'
  | 'maksimum';

export type ScheduleTaskStatus = 'active' | 'paused' | 'completed';

export type ScheduleStatusFilter = 'all' | ScheduleTaskStatus;

export type ScheduleSortBy = 'default' | 'next_run' | 'updated_at' | 'name';

export type ScheduleModelId =
  | 'Vexa 6 Luna'
  | 'Vexa 5.6 Luna'
  | 'Vexa Hızlı';

export type TemplateIconKey =
  | 'film'
  | 'book'
  | 'party'
  | 'newspaper'
  | 'home'
  | 'article'
  | 'utensils'
  | 'dumbbell'
  | 'gift'
  | 'research'
  | 'wallet'
  | 'shirt'
  | 'weather'
  | 'tag'
  | 'ticket'
  | 'language'
  | 'trend'
  | 'briefcase'
  | 'bell'
  | 'alarm'
  | 'mail'
  | 'scale'
  | 'building'
  | 'cake'
  | 'inbox'
  | 'target'
  | 'package'
  | 'calendar'
  | 'users'
  | 'deals';

export interface ScheduledTask {
  id: string;
  title: string;
  instructions: string;
  repeatEnabled: boolean;
  frequency: ScheduleFrequency;
  weeklyDay: number; // 0 = Pazar .. 6 = Cumartesi
  customIntervalDays: number;
  time: string; // HH:MM
  endCondition: ScheduleEndCondition;
  endDate: string; // YYYY-MM-DD or ''
  timezone: string; // IANA id
  startNewChatEachRun: boolean;
  model: ScheduleModelId;
  reasoningLevel: ScheduleReasoningLevel;
  status: ScheduleTaskStatus;
  nextRunAt: number | null;
  lastRunAt: number | null;
  runCount: number;
  createdAt: number;
  updatedAt: number;
}

export interface ScheduledTaskDraft {
  title?: string;
  instructions: string;
  repeatEnabled: boolean;
  frequency: ScheduleFrequency;
  weeklyDay: number;
  customIntervalDays: number;
  time: string;
  endCondition: ScheduleEndCondition;
  endDate: string;
  timezone: string;
  startNewChatEachRun: boolean;
  model: ScheduleModelId;
  reasoningLevel: ScheduleReasoningLevel;
}

export interface ScheduledTaskTemplate {
  id: string;
  title: string;
  description: string;
  instructions: string;
  iconKey: TemplateIconKey;
  defaultFrequency: ScheduleFrequency;
  defaultWeeklyDay: number;
  defaultTime: string;
}

export interface TimezoneOption {
  id: string;
  label: string;
  shortCode: string;
}

export const SCHEDULED_TASKS_STORAGE_KEY = 'vexa_scheduled_tasks_v2';
export const SCHEDULED_TASKS_UPDATED_EVENT = 'vexa:scheduled-tasks-updated';

export const SCHEDULE_FREQUENCY_OPTIONS: Array<{
  value: ScheduleFrequency;
  label: string;
}> = [
  { value: 'daily', label: 'Her gün' },
  { value: 'weekdays', label: 'Hafta içi' },
  { value: 'weekly', label: 'Haftalık' },
  { value: 'monthly', label: 'Aylık' },
  { value: 'custom', label: 'Özel' },
];

export const WEEKLY_DAY_LABELS: string[] = [
  'Pazar',
  'Pazartesi',
  'Salı',
  'Çarşamba',
  'Perşembe',
  'Cuma',
  'Cumartesi',
];

export const SCHEDULE_MODEL_OPTIONS: ScheduleModelId[] = [
  'Vexa 6 Luna',
  'Vexa 5.6 Luna',
  'Vexa Hızlı',
];

export const SCHEDULE_REASONING_OPTIONS: Array<{
  value: ScheduleReasoningLevel;
  label: string;
}> = [
  { value: 'sinirli', label: 'Sınırlı' },
  { value: 'orta', label: 'Orta' },
  { value: 'yuksek', label: 'Yüksek' },
  { value: 'cok_yuksek', label: 'Çok Yüksek' },
  { value: 'maksimum', label: 'Maksimum' },
];

export const SCHEDULE_TIMEZONE_OPTIONS: TimezoneOption[] = [
  { id: 'Europe/Istanbul', label: 'Türkiye Standart Saati', shortCode: 'TSİ' },
  { id: 'Asia/Dubai', label: 'Körfez Standart Saati', shortCode: 'GST' },
  { id: 'Asia/Karachi', label: 'Pakistan Standart Saati', shortCode: 'PKT' },
  { id: 'Asia/Dhaka', label: 'Bangladeş Standart Saati', shortCode: 'BST' },
  { id: 'Asia/Bangkok', label: 'Hindiçin Saati', shortCode: 'ICT' },
  { id: 'Europe/Berlin', label: 'Orta Avrupa Saati', shortCode: 'CET' },
  { id: 'Europe/London', label: 'İngiltere / Greenwich Saati', shortCode: 'GMT' },
  { id: 'UTC', label: 'Eşgüdümlü Evrensel Saat (UTC)', shortCode: 'UTC' },
  { id: 'America/New_York', label: 'Doğu Amerika Saati', shortCode: 'EST' },
  { id: 'America/Los_Angeles', label: 'Pasifik Saati', shortCode: 'PST' },
  { id: 'Asia/Tokyo', label: 'Japonya Standart Saati', shortCode: 'JST' },
];

export const STATUS_FILTER_OPTIONS: Array<{
  value: ScheduleStatusFilter;
  label: string;
}> = [
  { value: 'all', label: 'Tümü' },
  { value: 'active', label: 'Aktif' },
  { value: 'paused', label: 'Duraklatıldı' },
  { value: 'completed', label: 'Tamamlandı' },
];

export const SORT_BY_OPTIONS: Array<{
  value: ScheduleSortBy;
  label: string;
}> = [
  { value: 'default', label: 'Varsayılan' },
  { value: 'next_run', label: 'Sonraki çalıştırma' },
  { value: 'updated_at', label: 'Son güncellenenler' },
  { value: 'name', label: 'Ad' },
];

export function generateTimeSlots15Min(): string[] {
  const slots: string[] = [];
  for (let h = 0; h < 24; h += 1) {
    for (let m = 0; m < 60; m += 15) {
      slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
    }
  }
  return slots;
}

export const SCHEDULE_TIME_SLOTS = generateTimeSlots15Min();

export function getTimezoneShortCode(tzId: string): string {
  return (
    SCHEDULE_TIMEZONE_OPTIONS.find((item) => item.id === tzId)?.shortCode ?? 'TSİ'
  );
}

export function formatTimezoneClock(tzId: string, nowMs = Date.now()): string {
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: tzId,
    }).format(new Date(nowMs));
  } catch {
    return '09:00';
  }
}

export function createDefaultTaskDraft(): ScheduledTaskDraft {
  return {
    title: '',
    instructions: '',
    repeatEnabled: true,
    frequency: 'daily',
    weeklyDay: 1,
    customIntervalDays: 3,
    time: '09:00',
    endCondition: 'never',
    endDate: '',
    timezone: 'Europe/Istanbul',
    startNewChatEachRun: false,
    model: 'Vexa 6 Luna',
    reasoningLevel: 'orta',
  };
}

export function deriveTaskTitle(instructions: string, explicitTitle?: string): string {
  const trimmedExplicit = (explicitTitle ?? '').trim();
  if (trimmedExplicit) return trimmedExplicit.slice(0, 100);
  const firstLine = instructions
    .trim()
    .split(/\r?\n/)[0]
    ?.replace(/\s+/g, ' ')
    .trim();
  if (!firstLine) return 'Zamanlanmış görev';
  if (firstLine.length <= 68) return firstLine;
  return `${firstLine.slice(0, 65).trim()}...`;
}

export function computeNextRunTimestamp(
  draft: Pick<
    ScheduledTaskDraft,
    'repeatEnabled' | 'frequency' | 'weeklyDay' | 'customIntervalDays' | 'time' | 'endCondition' | 'endDate'
  >,
  fromMs = Date.now()
): number | null {
  const [hhRaw, mmRaw] = (draft.time || '09:00').split(':');
  const hh = Number.isFinite(Number(hhRaw)) ? Math.min(23, Math.max(0, Number(hhRaw))) : 9;
  const mm = Number.isFinite(Number(mmRaw)) ? Math.min(59, Math.max(0, Number(mmRaw))) : 0;

  const candidate = new Date(fromMs);
  candidate.setSeconds(0, 0);
  candidate.setHours(hh, mm, 0, 0);

  if (candidate.getTime() <= fromMs) {
    candidate.setDate(candidate.getDate() + 1);
  }

  if (draft.repeatEnabled) {
    if (draft.frequency === 'weekdays') {
      while (candidate.getDay() === 0 || candidate.getDay() === 6) {
        candidate.setDate(candidate.getDate() + 1);
      }
    } else if (draft.frequency === 'weekly') {
      const targetDay =
        typeof draft.weeklyDay === 'number' && draft.weeklyDay >= 0 && draft.weeklyDay <= 6
          ? draft.weeklyDay
          : 1;
      while (candidate.getDay() !== targetDay) {
        candidate.setDate(candidate.getDate() + 1);
      }
    } else if (draft.frequency === 'monthly') {
      const baseDay = new Date(fromMs).getDate();
      if (candidate.getDate() !== baseDay && candidate.getTime() <= fromMs) {
        candidate.setMonth(candidate.getMonth() + 1);
      }
    } else if (draft.frequency === 'custom') {
      const interval = Math.max(1, Math.min(90, draft.customIntervalDays || 2));
      if (interval > 1) {
        candidate.setTime(fromMs);
        candidate.setSeconds(0, 0);
        candidate.setHours(hh, mm, 0, 0);
        if (candidate.getTime() <= fromMs) {
          candidate.setDate(candidate.getDate() + interval);
        }
      }
    }
  }

  if (draft.endCondition === 'on_date' && draft.endDate) {
    const endLimit = new Date(`${draft.endDate}T23:59:59`);
    if (!Number.isNaN(endLimit.getTime()) && candidate.getTime() > endLimit.getTime()) {
      return null;
    }
  }

  return candidate.getTime();
}

export function formatCadenceLabelTr(task: ScheduledTask): string {
  const tzCode = getTimezoneShortCode(task.timezone);
  const timePart = `${task.time} ${tzCode}`;
  if (!task.repeatEnabled) {
    return `Tek seferlik · ${timePart}`;
  }
  switch (task.frequency) {
    case 'daily':
      return `Her gün · ${timePart}`;
    case 'weekdays':
      return `Hafta içi · ${timePart}`;
    case 'weekly':
      return `Her ${WEEKLY_DAY_LABELS[task.weeklyDay] ?? 'Hafta'} · ${timePart}`;
    case 'monthly':
      return `Aylık · ${timePart}`;
    case 'custom':
      return `${task.customIntervalDays} günde bir · ${timePart}`;
  }
}

export function formatNextRunLabelTr(nextRunAt: number | null): string {
  if (!nextRunAt) return 'Planlı çalıştırma yok';
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    })
      .format(new Date(nextRunAt))
      .replace(',', ' saat');
  } catch {
    return new Date(nextRunAt).toISOString().slice(0, 16);
  }
}

export function formatReasoningLabelTr(level: ScheduleReasoningLevel): string {
  return (
    SCHEDULE_REASONING_OPTIONS.find((opt) => opt.value === level)?.label ?? 'Orta'
  );
}

export function formatTaskStatusLabelTr(status: ScheduleTaskStatus): string {
  if (status === 'active') return 'Aktif';
  if (status === 'paused') return 'Duraklatıldı';
  return 'Tamamlandı';
}

export function createScheduledTaskFromDraft(
  draft: ScheduledTaskDraft,
  nowMs = Date.now()
): ScheduledTask {
  const instructions = draft.instructions.trim();
  const title = deriveTaskTitle(instructions, draft.title);
  return {
    id: `sch-${nowMs}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    instructions,
    repeatEnabled: draft.repeatEnabled,
    frequency: draft.frequency,
    weeklyDay: draft.weeklyDay,
    customIntervalDays: Math.max(1, draft.customIntervalDays || 3),
    time: draft.time || '09:00',
    endCondition: draft.endCondition,
    endDate: draft.endCondition === 'on_date' ? draft.endDate : '',
    timezone: draft.timezone || 'Europe/Istanbul',
    startNewChatEachRun: draft.startNewChatEachRun,
    model: draft.model || 'Vexa 6 Luna',
    reasoningLevel: draft.reasoningLevel || 'orta',
    status: 'active',
    nextRunAt: computeNextRunTimestamp(draft, nowMs),
    lastRunAt: null,
    runCount: 0,
    createdAt: nowMs,
    updatedAt: nowMs,
  };
}

export function filterAndSortTasks(
  tasks: ScheduledTask[],
  opts: {
    statusFilter: ScheduleStatusFilter;
    sortBy: ScheduleSortBy;
    query: string;
  }
): ScheduledTask[] {
  const q = opts.query.trim().toLocaleLowerCase('tr-TR');
  const filtered = tasks.filter((task) => {
    if (opts.statusFilter !== 'all' && task.status !== opts.statusFilter) {
      return false;
    }
    if (!q) return true;
    return (
      task.title.toLocaleLowerCase('tr-TR').includes(q) ||
      task.instructions.toLocaleLowerCase('tr-TR').includes(q)
    );
  });

  if (opts.sortBy === 'default') return filtered;

  return [...filtered].sort((a, b) => {
    if (opts.sortBy === 'name') {
      return a.title.localeCompare(b.title, 'tr-TR');
    }
    if (opts.sortBy === 'updated_at') {
      return b.updatedAt - a.updatedAt;
    }
    // next_run
    const aTime = a.nextRunAt ?? Number.MAX_SAFE_INTEGER;
    const bTime = b.nextRunAt ?? Number.MAX_SAFE_INTEGER;
    return aTime - bTime;
  });
}

export function filterTemplates(
  templates: ScheduledTaskTemplate[],
  query: string
): ScheduledTaskTemplate[] {
  const q = query.trim().toLocaleLowerCase('tr-TR');
  if (!q) return templates;
  return templates.filter(
    (item) =>
      item.title.toLocaleLowerCase('tr-TR').includes(q) ||
      item.description.toLocaleLowerCase('tr-TR').includes(q)
  );
}

export function normalizeScheduledTasks(raw: unknown): ScheduledTask[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is Partial<ScheduledTask> =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as Partial<ScheduledTask>).instructions === 'string' &&
        (item as Partial<ScheduledTask>).instructions!.trim().length > 0
    )
    .slice(0, 100)
    .map((item) => {
      const instructions = item.instructions!.trim();
      const frequency: ScheduleFrequency =
        item.frequency === 'daily' ||
        item.frequency === 'weekdays' ||
        item.frequency === 'weekly' ||
        item.frequency === 'monthly' ||
        item.frequency === 'custom'
          ? item.frequency
          : 'daily';
      const status: ScheduleTaskStatus =
        item.status === 'active' || item.status === 'paused' || item.status === 'completed'
          ? item.status
          : 'active';
      const now = Date.now();
      return {
        id:
          typeof item.id === 'string' && item.id
            ? item.id
            : `sch-${now}-${Math.random().toString(36).slice(2, 6)}`,
        title: deriveTaskTitle(instructions, item.title),
        instructions,
        repeatEnabled: typeof item.repeatEnabled === 'boolean' ? item.repeatEnabled : true,
        frequency,
        weeklyDay:
          typeof item.weeklyDay === 'number' && item.weeklyDay >= 0 && item.weeklyDay <= 6
            ? item.weeklyDay
            : 1,
        customIntervalDays:
          typeof item.customIntervalDays === 'number' && item.customIntervalDays >= 1
            ? item.customIntervalDays
            : 3,
        time: typeof item.time === 'string' && /^\d{2}:\d{2}$/.test(item.time) ? item.time : '09:00',
        endCondition: item.endCondition === 'on_date' ? 'on_date' : 'never',
        endDate: typeof item.endDate === 'string' ? item.endDate : '',
        timezone:
          typeof item.timezone === 'string' && item.timezone
            ? item.timezone
            : 'Europe/Istanbul',
        startNewChatEachRun: Boolean(item.startNewChatEachRun),
        model:
          item.model === 'Vexa 6 Luna' ||
          item.model === 'Vexa 5.6 Luna' ||
          item.model === 'Vexa Hızlı'
            ? item.model
            : 'Vexa 6 Luna',
        reasoningLevel:
          item.reasoningLevel === 'sinirli' ||
          item.reasoningLevel === 'orta' ||
          item.reasoningLevel === 'yuksek' ||
          item.reasoningLevel === 'cok_yuksek' ||
          item.reasoningLevel === 'maksimum'
            ? item.reasoningLevel
            : 'orta',
        status,
        nextRunAt:
          typeof item.nextRunAt === 'number' || item.nextRunAt === null
            ? item.nextRunAt
            : null,
        lastRunAt: typeof item.lastRunAt === 'number' ? item.lastRunAt : null,
        runCount: typeof item.runCount === 'number' ? item.runCount : 0,
        createdAt: typeof item.createdAt === 'number' ? item.createdAt : now,
        updatedAt: typeof item.updatedAt === 'number' ? item.updatedAt : now,
      };
    });
}

export function loadScheduledTasks(): ScheduledTask[] {
  try {
    const raw = localStorage.getItem(SCHEDULED_TASKS_STORAGE_KEY);
    if (!raw) return [];
    return normalizeScheduledTasks(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveScheduledTasks(tasks: ScheduledTask[]): ScheduledTask[] {
  const normalized = normalizeScheduledTasks(tasks);
  try {
    localStorage.setItem(SCHEDULED_TASKS_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore quota errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(SCHEDULED_TASKS_UPDATED_EVENT, { detail: normalized })
    );
  }
  return normalized;
}

export const SCHEDULED_TASK_TEMPLATES: ScheduledTaskTemplate[] = [
  {
    id: 'tpl-watch-tonight',
    title: 'Ne izlesem?',
    description: 'Her cuma akşamı benim için üç film veya dizi seç.',
    instructions:
      'Her cuma akşamı farklı türlerden üç film veya dizi öner; her biri için kısa konusu, süresi ve neden izlemeye değer olduğunu belirt.',
    iconKey: 'film',
    defaultFrequency: 'weekly',
    defaultWeeklyDay: 5,
    defaultTime: '19:00',
  },
  {
    id: 'tpl-book-rec',
    title: 'Bir kitap öner',
    description: 'Her ay benim için zevklerime uygun üç kitap seç.',
    instructions:
      'Her ay edebiyat, bilim ve kurgu-dışı dengesiyle üç kitap öner; okuma süresi tahmini ve ana temasını özetle.',
    iconKey: 'book',
    defaultFrequency: 'monthly',
    defaultWeeklyDay: 1,
    defaultTime: '10:00',
  },
  {
    id: 'tpl-weekend-plan',
    title: 'Hafta sonumu planla',
    description:
      'Her perşembe bana yakın çevremde hafta sonu yapabileceklerime dair öneriler gönder.',
    instructions:
      'Her perşembe açık hava, kültür-sanat ve dinlenme odaklı pratik bir hafta sonu etkinlik planı hazırla.',
    iconKey: 'party',
    defaultFrequency: 'weekly',
    defaultWeeklyDay: 4,
    defaultTime: '18:00',
  },
  {
    id: 'tpl-daily-news',
    title: 'Güncel haberler',
    description: 'Her gün bana ilgilendiğim konulardaki haberlerin özetini gönder.',
    instructions:
      'Her sabah bilim, teknoloji ve gündem başlıklarındaki en önemli gelişmeleri maddeler halinde özetle.',
    iconKey: 'newspaper',
    defaultFrequency: 'daily',
    defaultWeeklyDay: 1,
    defaultTime: '08:30',
  },
  {
    id: 'tpl-tidy-home',
    title: 'Evimi düzenle',
    description: 'Her cumartesi bana 15 dakikalık bir ev işi öner.',
    instructions:
      'Her cumartesi sabahı yaşam alanını düzenlemek için 15 dakikada tamamlanabilecek net bir mikro görev öner.',
    iconKey: 'home',
    defaultFrequency: 'weekly',
    defaultWeeklyDay: 6,
    defaultTime: '10:30',
  },
  {
    id: 'tpl-weekend-read',
    title: 'Hafta sonu okuyacak bir şey bul',
    description: 'Her cumartesi okumam için bana harika bir makale gönder.',
    instructions:
      'Her cumartesi kozmoloji, felsefe veya derin teknoloji üzerine derinlemesine bir makale özeti ve okuma rehberi sun.',
    iconKey: 'article',
    defaultFrequency: 'weekly',
    defaultWeeklyDay: 6,
    defaultTime: '09:30',
  },
  {
    id: 'tpl-weekday-dinners',
    title: 'Hafta içi akşam yemeklerini planla',
    description:
      'Her hafta beş akşam yemeği planla ve market alışverişi listemi hazırla.',
    instructions:
      'Pazartesiden cumaya beş dengeli akşam yemeği menüsü planla ve malzemeleri reyonlara göre gruplandırılmış alışveriş listesi olarak çıkar.',
    iconKey: 'utensils',
    defaultFrequency: 'weekly',
    defaultWeeklyDay: 0,
    defaultTime: '17:00',
  },
  {
    id: 'tpl-workout-plan',
    title: 'Antrenman planla',
    description: 'Haftalık antrenmanlarımı hedeflerime ve programıma göre planla.',
    instructions:
      'Her hafta güç, kardiyo ve esneklik günlerini içeren dengeli bir haftalık egzersiz programı oluştur.',
    iconKey: 'dumbbell',
    defaultFrequency: 'weekly',
    defaultWeeklyDay: 0,
    defaultTime: '19:00',
  },
  {
    id: 'tpl-gift-plan',
    title: 'Doğum günü için hediye planı yap',
    description:
      'Hediyeleri ve kutlamaları haftalar önceden planlamama yardım et.',
    instructions:
      'Yaklaşan özel günler için kişisel ilgi alanlarına göre hediye fikirleri, bütçe seçenekleri ve hazırlık takvimi oluştur.',
    iconKey: 'gift',
    defaultFrequency: 'weekly',
    defaultWeeklyDay: 1,
    defaultTime: '12:00',
  },
  {
    id: 'tpl-new-research',
    title: 'Yeni araştırmalar bul',
    description:
      'Her cuma ilgilendiğim konulardaki yeni araştırmaları bana gönder.',
    instructions:
      'Her cuma astrofizik, yapay zekâ ve temel bilimlerde yayımlanan güncel akademik çalışmaları sade bir özetle aktar.',
    iconKey: 'research',
    defaultFrequency: 'weekly',
    defaultWeeklyDay: 5,
    defaultTime: '14:00',
  },
  {
    id: 'tpl-budget-template',
    title: 'Bütçe oluştur',
    description: 'Her ay bana yeni, boş bir bütçe şablonu gönder.',
    instructions:
      'Her ayın başında sabit giderler, birikim hedefi ve esnek harcamalar için temiz bir aylık bütçe tablosu hazırla.',
    iconKey: 'wallet',
    defaultFrequency: 'monthly',
    defaultWeeklyDay: 1,
    defaultTime: '09:00',
  },
  {
    id: 'tpl-outfit-ideas',
    title: 'Kombin fikirleri',
    description: 'Her gün hava durumuna göre kıyafetlerimden bir kombin seç.',
    instructions:
      'Günün hava sıcaklığı ve yağış durumuna uygun, rahat ve şık katmanlı giyim önerisi ver.',
    iconKey: 'shirt',
    defaultFrequency: 'daily',
    defaultWeeklyDay: 1,
    defaultTime: '07:30',
  },
  {
    id: 'tpl-weather-plan',
    title: 'Hava durumuna göre plan yap',
    description: 'Her sabah bana üç günlük hava durumu tahminini göster.',
    instructions:
      'Her sabah önümüzdeki üç günün hava durumu trendini özetle ve dış mekân planları için kısa uyarılar ekle.',
    iconKey: 'weather',
    defaultFrequency: 'daily',
    defaultWeeklyDay: 1,
    defaultTime: '08:00',
  },
  {
    id: 'tpl-find-coupons',
    title: 'İndirimleri bul',
    description: 'Her hafta en sevdiğim mağazaların kuponlarını bul.',
    instructions:
      'Her hafta favori kategorilerimdeki güncel kampanyaları, sezon indirimlerini ve dikkat edilecek koşulları listele.',
    iconKey: 'tag',
    defaultFrequency: 'weekly',
    defaultWeeklyDay: 3,
    defaultTime: '11:00',
  },
  {
    id: 'tpl-concerts',
    title: 'Konser bul',
    description:
      'Her hafta bana hitap edecek yeni konserler olup olmadığını kontrol et.',
    instructions:
      'Her hafta şehrimdeki yeni açıklanan konser, festival ve sahne etkinliklerini tarih sırasıyla derle.',
    iconKey: 'ticket',
    defaultFrequency: 'weekly',
    defaultWeeklyDay: 2,
    defaultTime: '16:00',
  },
  {
    id: 'tpl-learn-language',
    title: 'Dil öğren',
    description: 'Bana her gün seviyeme uygun, 10 dakikadan kısa bir ders gönder.',
    instructions:
      'Her gün 5 yeni kelime, 2 örnek cümle ve kısa bir diyalog alıştırmasından oluşan 10 dakikalık yabancı dil dersi hazırla.',
    iconKey: 'language',
    defaultFrequency: 'daily',
    defaultWeeklyDay: 1,
    defaultTime: '09:00',
  },
  {
    id: 'tpl-industry-news',
    title: 'Sektör haberlerini takip et',
    description: 'Her hafta sektörümde nelerin değiştiğini açıkla.',
    instructions:
      'Her hafta sektördeki yeni regülasyonları, ürün duyurularını ve önemli trend değişimlerini analiz et.',
    iconKey: 'trend',
    defaultFrequency: 'weekly',
    defaultWeeklyDay: 1,
    defaultTime: '09:00',
  },
  {
    id: 'tpl-find-jobs',
    title: 'İş bul',
    description: 'Her pazartesi ve perşembe bana uygun yeni iş ilanlarını gönder.',
    instructions:
      'Uzmanlık alanıma uygun öne çıkan açık pozisyonları, aranan temel becerileri ve başvuru ipuçlarını özetle.',
    iconKey: 'briefcase',
    defaultFrequency: 'weekly',
    defaultWeeklyDay: 1,
    defaultTime: '10:00',
  },
  {
    id: 'tpl-track-topic',
    title: 'Bir konuyu takip et',
    description:
      'Önemsediğim bir konuda önemli değişiklikler olduğunda bana haber ver.',
    instructions:
      'Belirlediğim ana konu başlığındaki yeni gelişmeleri kontrol et ve yalnızca kayda değer güncellemeleri özetle.',
    iconKey: 'bell',
    defaultFrequency: 'daily',
    defaultWeeklyDay: 1,
    defaultTime: '18:00',
  },
  {
    id: 'tpl-price-alerts',
    title: 'Fiyat alarmları',
    description:
      'Fiyatları her gün kontrol et ve ilgilendiğim ürünün fiyatı düştüğünde bana haber ver.',
    instructions:
      'Takip listemdeki ürünlerin fiyat hareketlerini değerlendir ve belirgin düşüşlerde karşılaştırmalı özet sun.',
    iconKey: 'tag',
    defaultFrequency: 'daily',
    defaultWeeklyDay: 1,
    defaultTime: '13:00',
  },
  {
    id: 'tpl-free-trials',
    title: 'Ücretsiz denemeleri takip et',
    description:
      'Deneme sürem bitmeden önce bir hizmeti kullanmaya devam edip etmeyeceğime karar vermem için bana iki gün tanı.',
    instructions:
      'Yaklaşan abonelik yenilemelerini ve deneme süresi bitişlerini iki gün öncesinden iptal veya devam seçenekleriyle hatırlat.',
    iconKey: 'alarm',
    defaultFrequency: 'daily',
    defaultWeeklyDay: 1,
    defaultTime: '09:30',
  },
  {
    id: 'tpl-work-emails',
    title: 'İş e-postalarını kontrol et',
    description:
      'Hafta içi her güne acil e-postalar, vermem gereken yanıtlar ve sonraki adımlarla başla.',
    instructions:
      'Hafta içi her sabah öncelikli aksiyon maddelerini aciliyet sırasına göre sınıflandır ve kısa yanıt taslakları oluştur.',
    iconKey: 'mail',
    defaultFrequency: 'weekdays',
    defaultWeeklyDay: 1,
    defaultTime: '08:30',
  },
  {
    id: 'tpl-compare-products',
    title: 'Ürünleri karşılaştır',
    description:
      'Listemdeki ürünleri her hafta kontrol et ve önemli değişiklikleri bildir.',
    instructions:
      'Karşılaştırma listemdeki ürünlerin teknik özellik, kullanıcı puanı ve fiyat-performans değişikliklerini tabloyla özetle.',
    iconKey: 'scale',
    defaultFrequency: 'weekly',
    defaultWeeklyDay: 3,
    defaultTime: '15:00',
  },
  {
    id: 'tpl-company-news',
    title: 'Şirket haberlerini takip et',
    description:
      'Her gün kontrol et ve şirketim hakkındaki önemli haberleri öne çıkar.',
    instructions:
      'Kurumum veya takip ettiğim organizasyon hakkındaki basın bültenlerini, duyuruları ve öne çıkan yansımaları özetle.',
    iconKey: 'building',
    defaultFrequency: 'daily',
    defaultWeeklyDay: 1,
    defaultTime: '09:00',
  },
  {
    id: 'tpl-job-applications',
    title: 'İş başvuruları',
    description:
      'Her hafta başvuru güncellemelerini, mülakat tarihlerini ve takip adımlarını derle.',
    instructions:
      'Devam eden başvuru süreçlerini durumlarına göre özetle, yaklaşan görüşmeler için hazırlık soruları öner.',
    iconKey: 'briefcase',
    defaultFrequency: 'weekly',
    defaultWeeklyDay: 5,
    defaultTime: '17:00',
  },
  {
    id: 'tpl-birthdays',
    title: 'Doğum günlerini hatırla',
    description:
      'Doğum günlerini bana önceden hatırlat ki hediye bulup plan yapacak zamanım olsun.',
    instructions:
      'Önümüzdeki 14 gün içinde yaklaşan doğum günlerini listele ve her kişi için kısa bir kutlama mesajı ile hediye fikri öner.',
    iconKey: 'cake',
    defaultFrequency: 'weekly',
    defaultWeeklyDay: 1,
    defaultTime: '09:00',
  },
  {
    id: 'tpl-organize-emails',
    title: 'E-postalarını düzenle',
    description:
      'Her hafta istenmeyen e-postaları arşivle ve önemli olanları sakla.',
    instructions:
      'Haftalık gelen kutusu temizliği için abonelikten çıkılacak bültenleri ve yanıt bekleyen önemli konuları kategorize et.',
    iconKey: 'inbox',
    defaultFrequency: 'weekly',
    defaultWeeklyDay: 5,
    defaultTime: '16:30',
  },
  {
    id: 'tpl-competitors',
    title: 'Rakiplerimi takip et',
    description: 'Önemli lansmanları ve değişiklikleri bana bildir.',
    instructions:
      'Rakip ürünlerin yeni özellik duyurularını, fiyatlama güncellemelerini ve konumlandırma hamlelerini haftalık özetle.',
    iconKey: 'target',
    defaultFrequency: 'weekly',
    defaultWeeklyDay: 1,
    defaultTime: '11:00',
  },
  {
    id: 'tpl-track-packages',
    title: 'Kargoları takip et',
    description:
      'Teslimat güncellemeleri, son iade tarihleri ve yenilemeler için gelen kutumu her gün kontrol et.',
    instructions:
      'Aktif teslimatları, yaklaşan iade pencerelerini ve planlı abonelik yenilemelerini günlük takip listesi halinde sun.',
    iconKey: 'package',
    defaultFrequency: 'daily',
    defaultWeeklyDay: 1,
    defaultTime: '12:00',
  },
  {
    id: 'tpl-deadlines',
    title: 'Son tarihleri takip et',
    description:
      'Her hafta yaklaşan son teslim tarihlerimi gözden geçir ve neleri hazırlamam gerektiğini belirt.',
    instructions:
      'Önümüzdeki iki haftanın kritik teslim tarihlerini önem sırasına koy ve her biri için ilk hazırlık adımını çıkar.',
    iconKey: 'calendar',
    defaultFrequency: 'weekly',
    defaultWeeklyDay: 1,
    defaultTime: '08:45',
  },
  {
    id: 'tpl-family-todos',
    title: 'Ailenin yapılacaklar listesi',
    description:
      'Her pazar günü son tarihleri, yanıtları ve ailenin yapılacak işlerini tek bir listede topla.',
    instructions:
      'Her pazar günü ev işleri, okul/etkinlik takvimi ve aile içi koordinasyon maddelerini tek bir haftalık yapılacaklar listesinde topla.',
    iconKey: 'users',
    defaultFrequency: 'weekly',
    defaultWeeklyDay: 0,
    defaultTime: '18:00',
  },
  {
    id: 'tpl-inbox-deals',
    title: 'İndirim bul',
    description:
      'Her gün gelen kutumda yararlanmaya değer fırsatlar ara; sağlayacakları tasarrufu ve varsa dikkat etmem gereken noktaları belirt.',
    instructions:
      'Günlük fırsatları incele; gerçek indirim oranını, minimum harcama şartlarını ve son geçerlilik tarihini net şekilde vurgula.',
    iconKey: 'deals',
    defaultFrequency: 'daily',
    defaultWeeklyDay: 1,
    defaultTime: '14:00',
  },
];
