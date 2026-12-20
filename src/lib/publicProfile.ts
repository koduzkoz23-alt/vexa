import type { Conversation, ThinkingMode } from '../types/chat.ts';

export type AvatarPresetId =
  | 'teal'
  | 'mint'
  | 'emerald-ring'
  | 'cyan-grad'
  | 'dotted-teal'
  | 'indigo'
  | 'amber'
  | 'rose';

export type TokenChartMode = 'daily' | 'weekly' | 'cumulative';

export interface ShowcaseSiteItem {
  id: string;
  title: string;
  url: string;
  description: string;
}

export interface PeopleSearchRecord {
  username: string;
  displayName: string;
  searchedAt: string;
}

export interface PublicProfileSettings {
  bio: string;
  avatarPresetId: AvatarPresetId;
  customPhotoDataUrl?: string;
  isPublic: boolean;
  showUsageStats: boolean;
  showActivityGraph: boolean;
  showTopPlugins: boolean;
  showInsights: boolean;
  showcaseSites: ShowcaseSiteItem[];
  recentPeopleSearches: PeopleSearchRecord[];
}

export interface AvatarPresetMeta {
  id: AvatarPresetId;
  label: string;
  containerClass: string;
  textClass: string;
}

export const PUBLIC_PROFILE_STORAGE_KEY = 'vexa_public_profile_v1';
export const PUBLIC_PROFILE_UPDATED_EVENT = 'vexa:public-profile-updated';

export const AVATAR_PRESETS: AvatarPresetMeta[] = [
  {
    id: 'teal',
    label: 'Zümrüt',
    containerClass: 'bg-[#0F9F87]',
    textClass: 'text-white',
  },
  {
    id: 'mint',
    label: 'Turkuaz',
    containerClass: 'bg-gradient-to-br from-[#14B8A6] to-[#0D9488]',
    textClass: 'text-white',
  },
  {
    id: 'emerald-ring',
    label: 'Çerçeveli Yeşil',
    containerClass: 'bg-[#0F9F87] ring-2 ring-[#2DD4BF] ring-offset-2 ring-offset-[#141416]',
    textClass: 'text-white',
  },
  {
    id: 'cyan-grad',
    label: 'Okyanus',
    containerClass: 'bg-gradient-to-br from-[#06B6D4] via-[#0F9F87] to-[#047857]',
    textClass: 'text-white',
  },
  {
    id: 'dotted-teal',
    label: 'Noktalı Halka',
    containerClass: 'bg-[#0F9F87] border-2 border-dashed border-[#5EEAD4]',
    textClass: 'text-white',
  },
  {
    id: 'indigo',
    label: 'İndigo',
    containerClass: 'bg-gradient-to-br from-[#4F46E5] to-[#2563EB]',
    textClass: 'text-white',
  },
  {
    id: 'amber',
    label: 'Kehribar',
    containerClass: 'bg-gradient-to-br from-[#F59E0B] to-[#D97706]',
    textClass: 'text-zinc-950',
  },
  {
    id: 'rose',
    label: 'Mercan',
    containerClass: 'bg-gradient-to-br from-[#F43F5E] to-[#E11D48]',
    textClass: 'text-white',
  },
];

export const DEFAULT_PUBLIC_PROFILE: PublicProfileSettings = {
  bio: '',
  avatarPresetId: 'teal',
  isPublic: false,
  showUsageStats: true,
  showActivityGraph: true,
  showTopPlugins: true,
  showInsights: true,
  showcaseSites: [],
  recentPeopleSearches: [],
};

export function getInitials(fullName: string): string {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'VX';
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toLocaleUpperCase('tr-TR');
  }
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toLocaleUpperCase('tr-TR');
}

export function getProfileShareUrl(username: string): string {
  const safe = username.trim().replace(/^@+/, '').toLowerCase() || 'vexa';
  return `https://vexa.app/u/${encodeURIComponent(safe)}`;
}

export function getProfileDisplayUrl(username: string): string {
  const safe = username.trim().replace(/^@+/, '').toLowerCase() || 'vexa';
  return `vexa.app/u/${safe}`;
}

export function estimateTokens(text: string): number {
  const len = text.trim().length;
  if (len === 0) return 0;
  return Math.max(1, Math.ceil(len / 4));
}

export function formatCompactTokens(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '0';
  if (value >= 1_000_000) {
    const millions = (value / 1_000_000).toFixed(1).replace('.', ',');
    return `${millions.replace(/,0$/, '')} Mn`;
  }
  if (value >= 10_000) {
    const thousands = (value / 1_000).toFixed(1).replace('.', ',');
    return `${thousands.replace(/,0$/, '')} B`;
  }
  return value.toLocaleString('tr-TR');
}

export function validateShowcaseSite(
  titleRaw: string,
  urlRaw: string
): {
  ok: boolean;
  title: string;
  url: string;
  error?: string;
} {
  const title = titleRaw.trim();
  let url = urlRaw.trim();
  if (!title) {
    return { ok: false, title, url, error: 'Lütfen site başlığını girin.' };
  }
  if (!url) {
    return { ok: false, title, url, error: 'Lütfen geçerli bir URL girin.' };
  }
  if (!/^https?:\/\//i.test(url)) {
    url = `https://${url}`;
  }
  try {
    const parsed = new URL(url);
    if (!parsed.hostname.includes('.')) {
      return { ok: false, title, url, error: 'Geçerli bir alan adı girin (ör. ornek.com).' };
    }
    return { ok: true, title: title.slice(0, 60), url: parsed.toString() };
  } catch {
    return { ok: false, title, url, error: 'Geçerli bir web adresi girin.' };
  }
}

export interface ActivityDotCell {
  dateKey: string;
  label: string;
  tokens: number;
  displayValue: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface ProfileTokenAnalytics {
  totalTokens: number;
  peakDailyTokens: number;
  longestStreakDays: number;
  currentStreakDays: number;
  weeks: ActivityDotCell[][];
  monthLabels: Array<{ label: string; weekIndex: number }>;
  totalMessages: number;
}

const TR_MONTH_LABELS = [
  'Oca',
  'Şub',
  'Mar',
  'Nis',
  'May',
  'Haz',
  'Tem',
  'Ağu',
  'Eyl',
  'Eki',
  'Kas',
  'Ara',
];

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

function toLocalDayKey(ms: number): string {
  const d = new Date(ms);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getLocalDayStartMs(ms: number): number {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

function formatDayTooltip(ms: number): string {
  const d = new Date(ms);
  return `${d.getDate()} ${TR_MONTH_LABELS[d.getMonth()]} ${d.getFullYear()}`;
}

function computeIntensityLevel(value: number, maxVal: number): 0 | 1 | 2 | 3 | 4 {
  if (value <= 0 || maxVal <= 0) return 0;
  const ratio = value / maxVal;
  if (ratio >= 0.75) return 4;
  if (ratio >= 0.5) return 3;
  if (ratio >= 0.25) return 2;
  return 1;
}

export function computeProfileTokenAnalytics(
  conversations: Conversation[],
  mode: TokenChartMode,
  nowMs: number = Date.now(),
  weekCount: number = 52
): ProfileTokenAnalytics {
  const dailyMap = new Map<string, number>();
  let totalTokens = 0;
  let totalMessages = 0;

  for (const conv of conversations) {
    if (conv.temporary) continue;
    for (const msg of conv.messages) {
      if (msg.isError) continue;
      const tokens = estimateTokens(msg.content);
      if (tokens <= 0) continue;
      totalTokens += tokens;
      totalMessages += 1;
      const key = toLocalDayKey(msg.createdAt);
      dailyMap.set(key, (dailyMap.get(key) ?? 0) + tokens);
    }
  }

  let peakDailyTokens = 0;
  for (const v of dailyMap.values()) {
    if (v > peakDailyTokens) peakDailyTokens = v;
  }

  // Compute streaks based on sorted active day timestamps
  const activeDayMsSet = new Set<number>();
  for (const conv of conversations) {
    if (conv.temporary) continue;
    for (const msg of conv.messages) {
      if (!msg.isError && msg.content.trim().length > 0) {
        activeDayMsSet.add(getLocalDayStartMs(msg.createdAt));
      }
    }
  }

  const sortedActiveDays = Array.from(activeDayMsSet).sort((a, b) => a - b);
  let longestStreakDays = 0;
  let running = 0;
  for (let i = 0; i < sortedActiveDays.length; i += 1) {
    if (i === 0) {
      running = 1;
    } else {
      const diffDays = Math.round((sortedActiveDays[i] - sortedActiveDays[i - 1]) / ONE_DAY_MS);
      running = diffDays === 1 ? running + 1 : 1;
    }
    if (running > longestStreakDays) longestStreakDays = running;
  }

  const todayStart = getLocalDayStartMs(nowMs);
  let currentStreakDays = 0;
  let cursor = activeDayMsSet.has(todayStart)
    ? todayStart
    : activeDayMsSet.has(todayStart - ONE_DAY_MS)
      ? todayStart - ONE_DAY_MS
      : -1;
  while (cursor > 0 && activeDayMsSet.has(cursor)) {
    currentStreakDays += 1;
    cursor -= ONE_DAY_MS;
  }

  // Build 7 x weekCount grid ending on today
  const totalDays = weekCount * 7;
  const startDayMs = todayStart - (totalDays - 1) * ONE_DAY_MS;

  const flatValues: Array<{ ms: number; key: string; tokens: number; displayValue: number }> = [];
  let runningCumulative = 0;

  for (let i = 0; i < totalDays; i += 1) {
    const dayMs = startDayMs + i * ONE_DAY_MS;
    const key = toLocalDayKey(dayMs);
    const dayTokens = dailyMap.get(key) ?? 0;
    runningCumulative += dayTokens;
    flatValues.push({
      ms: dayMs,
      key,
      tokens: dayTokens,
      displayValue: mode === 'cumulative' ? runningCumulative : dayTokens,
    });
  }

  // For weekly mode, assign week sum to all active days in that week
  if (mode === 'weekly') {
    for (let w = 0; w < weekCount; w += 1) {
      const slice = flatValues.slice(w * 7, w * 7 + 7);
      const weekSum = slice.reduce((acc, item) => acc + item.tokens, 0);
      for (const item of slice) {
        item.displayValue = weekSum;
      }
    }
  }

  let maxDisplay = 0;
  for (const item of flatValues) {
    if (item.displayValue > maxDisplay) maxDisplay = item.displayValue;
  }

  const weeks: ActivityDotCell[][] = [];
  const monthLabels: Array<{ label: string; weekIndex: number }> = [];
  let lastSeenMonth = -1;

  for (let w = 0; w < weekCount; w += 1) {
    const weekCells: ActivityDotCell[] = [];
    const firstDayOfWeek = new Date(flatValues[w * 7].ms);
    const m = firstDayOfWeek.getMonth();
    if (m !== lastSeenMonth) {
      monthLabels.push({ label: TR_MONTH_LABELS[m], weekIndex: w });
      lastSeenMonth = m;
    }

    for (let d = 0; d < 7; d += 1) {
      const item = flatValues[w * 7 + d];
      weekCells.push({
        dateKey: item.key,
        label: formatDayTooltip(item.ms),
        tokens: item.tokens,
        displayValue: item.displayValue,
        level: computeIntensityLevel(item.displayValue, maxDisplay),
      });
    }
    weeks.push(weekCells);
  }

  return {
    totalTokens,
    peakDailyTokens,
    longestStreakDays,
    currentStreakDays,
    weeks,
    monthLabels,
    totalMessages,
  };
}

export function computeProfileInsights(params: {
  conversations: Conversation[];
  connectedPluginCount: number;
  customSkillCount: number;
  thinkingMode: ThinkingMode;
}): {
  fastModeLabel: string;
  topReasoningLabel: string;
  discoveredSkillsCount: number;
  usedSkillsCount: number;
} {
  let userMessages = 0;
  let attachmentTurns = 0;
  let deepPrompts = 0;

  for (const conv of params.conversations) {
    if (conv.temporary) continue;
    for (const msg of conv.messages) {
      if (msg.role === 'user') {
        userMessages += 1;
        if ((msg.attachments?.length ?? 0) > 0) {
          attachmentTurns += 1;
        }
        if (msg.content.length > 260) {
          deepPrompts += 1;
        }
      }
    }
  }

  const fastModeLabel =
    userMessages > 0 ? `${userMessages.toLocaleString('tr-TR')} istem` : 'Kullanılmadı';

  const topReasoningLabel =
    userMessages === 0
      ? 'Kullanılmadı'
      : params.thinkingMode === 'deep' || deepPrompts >= Math.ceil(userMessages / 2)
        ? 'Derin'
        : 'Hızlı';

  const discoveredSkillsCount = Math.max(1, params.customSkillCount + params.connectedPluginCount);
  const usedSkillsCount =
    params.connectedPluginCount +
    params.customSkillCount +
    (attachmentTurns > 0 ? 1 : 0) +
    (userMessages > 0 ? 1 : 0);

  return {
    fastModeLabel,
    topReasoningLabel,
    discoveredSkillsCount,
    usedSkillsCount: Math.max(1, usedSkillsCount),
  };
}

export function loadPublicProfile(): PublicProfileSettings {
  try {
    const raw = localStorage.getItem(PUBLIC_PROFILE_STORAGE_KEY);
    if (!raw) return DEFAULT_PUBLIC_PROFILE;
    const parsed = JSON.parse(raw) as Partial<PublicProfileSettings>;
    const validPreset = AVATAR_PRESETS.some((p) => p.id === parsed.avatarPresetId)
      ? (parsed.avatarPresetId as AvatarPresetId)
      : 'teal';

    return {
      bio: typeof parsed.bio === 'string' ? parsed.bio.slice(0, 200) : '',
      avatarPresetId: validPreset,
      customPhotoDataUrl:
        typeof parsed.customPhotoDataUrl === 'string' &&
        parsed.customPhotoDataUrl.startsWith('data:image/')
          ? parsed.customPhotoDataUrl
          : undefined,
      isPublic: Boolean(parsed.isPublic),
      showUsageStats:
        typeof parsed.showUsageStats === 'boolean' ? parsed.showUsageStats : true,
      showActivityGraph:
        typeof parsed.showActivityGraph === 'boolean' ? parsed.showActivityGraph : true,
      showTopPlugins:
        typeof parsed.showTopPlugins === 'boolean' ? parsed.showTopPlugins : true,
      showInsights:
        typeof parsed.showInsights === 'boolean' ? parsed.showInsights : true,
      showcaseSites: Array.isArray(parsed.showcaseSites)
        ? parsed.showcaseSites
            .filter(
              (s): s is ShowcaseSiteItem =>
                Boolean(s) &&
                typeof s.id === 'string' &&
                typeof s.title === 'string' &&
                typeof s.url === 'string'
            )
            .slice(0, 6)
        : [],
      recentPeopleSearches: Array.isArray(parsed.recentPeopleSearches)
        ? parsed.recentPeopleSearches
            .filter(
              (r): r is PeopleSearchRecord =>
                Boolean(r) &&
                typeof r.username === 'string' &&
                typeof r.displayName === 'string'
            )
            .slice(0, 6)
        : [],
    };
  } catch {
    return DEFAULT_PUBLIC_PROFILE;
  }
}

export function savePublicProfile(next: PublicProfileSettings): PublicProfileSettings {
  try {
    localStorage.setItem(PUBLIC_PROFILE_STORAGE_KEY, JSON.stringify(next));
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new CustomEvent(PUBLIC_PROFILE_UPDATED_EVENT));
    }
  } catch {
    // Ignore storage quota errors
  }
  return next;
}
