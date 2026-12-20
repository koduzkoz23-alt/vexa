import type { Conversation, PlanTier } from '../types/chat.ts';
import { shouldElevateReasoningLevel } from './generalSettings.ts';

export type UsageTabId = 'overview' | 'analytics';
export type UsageRangeDays = '7g' | '30g';
export type UsageGroupBy = 'feature' | 'model' | 'platform' | 'turn_start';
export type MessageBreakdownMode = 'model' | 'surface';

export interface PlanUsageSpec {
  id: PlanTier;
  displayName: string;
  monthlyPriceLabel: string;
  monthlyCredits: number;
  fiveHourCredits: number;
  weeklyCredits: number;
  monthlyResetGrants: number;
}

export interface UsageResetEvent {
  id: string;
  createdAt: number;
  scope: 'all';
  note: string;
}

export interface UsageSeriesBar {
  key: string;
  label: string;
  primaryValue: number;
  secondaryValue: number;
  total: number;
}

export interface UsageBreakdownRow {
  label: string;
  count: number;
  sharePercent: number;
}

export const USAGE_RESET_HISTORY_KEY = 'vexa_usage_resets_v1';

export const USAGE_GROUP_BY_OPTIONS: Array<{
  value: UsageGroupBy;
  label: string;
}> = [
  { value: 'feature', label: 'Özelliğe göre' },
  { value: 'model', label: 'Modele göre' },
  { value: 'platform', label: 'Platforma göre' },
  { value: 'turn_start', label: 'Tur başlangıcına göre' },
];

export const PLAN_USAGE_SPECS: Record<PlanTier, PlanUsageSpec> = {
  free: {
    id: 'free',
    displayName: 'Vexa Free',
    monthlyPriceLabel: '$0 / ay',
    monthlyCredits: 60,
    fiveHourCredits: 12,
    weeklyCredits: 30,
    monthlyResetGrants: 0,
  },
  go: {
    id: 'go',
    displayName: 'Vexa Go',
    monthlyPriceLabel: '$6 / ay',
    monthlyCredits: 240,
    fiveHourCredits: 40,
    weeklyCredits: 120,
    monthlyResetGrants: 1,
  },
  plus: {
    id: 'plus',
    displayName: 'Vexa Plus',
    monthlyPriceLabel: '$20 / ay',
    monthlyCredits: 600,
    fiveHourCredits: 90,
    weeklyCredits: 300,
    monthlyResetGrants: 2,
  },
  pro: {
    id: 'pro',
    displayName: 'Vexa Pro',
    monthlyPriceLabel: '$200 / ay',
    monthlyCredits: 2500,
    fiveHourCredits: 400,
    weeklyCredits: 1200,
    monthlyResetGrants: 5,
  },
  business: {
    id: 'business',
    displayName: 'Vexa Business',
    monthlyPriceLabel: '$30 / ay',
    monthlyCredits: 1200,
    fiveHourCredits: 180,
    weeklyCredits: 600,
    monthlyResetGrants: 3,
  },
};

export function loadUsageResetHistory(): UsageResetEvent[] {
  try {
    const raw = localStorage.getItem(USAGE_RESET_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is UsageResetEvent =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as UsageResetEvent).id === 'string' &&
          typeof (item as UsageResetEvent).createdAt === 'number'
      )
      .slice(0, 50);
  } catch {
    return [];
  }
}

export function saveUsageResetHistory(events: UsageResetEvent[]): void {
  try {
    localStorage.setItem(
      USAGE_RESET_HISTORY_KEY,
      JSON.stringify(events.slice(0, 50))
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function computeMonthlyResetCountdown(nowMs: number = Date.now()): {
  days: number;
  hours: number;
  label: string;
} {
  const now = new Date(nowMs);
  const nextMonthStart = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    1,
    0,
    0,
    0,
    0
  );
  const diffMs = Math.max(0, nextMonthStart.getTime() - nowMs);
  const totalHours = Math.floor(diffMs / (60 * 60 * 1000));
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  return {
    days,
    hours,
    label: `${days} gün ${hours} sa. sonra sıfırlanır`,
  };
}

function getStartOfMonthMs(nowMs: number): number {
  const now = new Date(nowMs);
  return new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0).getTime();
}

function getLatestResetAfter(
  events: UsageResetEvent[],
  sinceMs: number
): number {
  let latest = sinceMs;
  for (const ev of events) {
    if (ev.createdAt > latest) {
      latest = ev.createdAt;
    }
  }
  return latest;
}

export function isQualifyingFeatureMessage(
  msg: Conversation['messages'][number]
): boolean {
  if (msg.role !== 'user') return false;
  if ((msg.attachments?.length ?? 0) > 0) return true;
  return (
    shouldElevateReasoningLevel({
      thinkingMode: 'fast',
      higherReasoningEnabled: true,
      queryText: msg.content,
      hasAttachments: false,
    }) === 'high'
  );
}

export function computeMonthlyQuotaOverview(params: {
  plan: PlanTier;
  conversations: Conversation[];
  resetHistory: UsageResetEvent[];
  nowMs?: number;
}): {
  spec: PlanUsageSpec;
  usedCredits: number;
  remainingCredits: number;
  remainingPercent: number;
  countdownLabel: string;
  availableResetGrants: number;
  recentResets: UsageResetEvent[];
} {
  const nowMs = params.nowMs ?? Date.now();
  const spec = PLAN_USAGE_SPECS[params.plan];
  const monthStart = getStartOfMonthMs(nowMs);
  const effectiveSince = getLatestResetAfter(params.resetHistory, monthStart);

  let usedCredits = 0;
  for (const conv of params.conversations) {
    for (const msg of conv.messages) {
      if (msg.createdAt < effectiveSince || msg.createdAt > nowMs) continue;
      if (msg.role === 'user') {
        const attachmentWeight = (msg.attachments?.length ?? 0) * 2;
        const elevatedWeight = isQualifyingFeatureMessage(msg) ? 2 : 0;
        usedCredits += attachmentWeight + elevatedWeight;
      }
    }
  }

  const clampedUsed = Math.min(spec.monthlyCredits, usedCredits);
  const remainingCredits = Math.max(0, spec.monthlyCredits - clampedUsed);
  const remainingPercent = Math.max(
    0,
    Math.min(100, Math.round((remainingCredits / spec.monthlyCredits) * 100))
  );

  const monthResets = params.resetHistory.filter(
    (ev) => ev.createdAt >= monthStart && ev.createdAt <= nowMs
  );
  const availableResetGrants = Math.max(
    0,
    spec.monthlyResetGrants - monthResets.length
  );

  const thirtyDaysAgo = nowMs - 30 * 24 * 60 * 60 * 1000;
  const recentResets = params.resetHistory.filter(
    (ev) => ev.createdAt >= thirtyDaysAgo && ev.createdAt <= nowMs
  );

  return {
    spec,
    usedCredits: clampedUsed,
    remainingCredits,
    remainingPercent,
    countdownLabel: computeMonthlyResetCountdown(nowMs).label,
    availableResetGrants,
    recentResets,
  };
}

function startOfUtcOrLocalDay(ms: number): number {
  const d = new Date(ms);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

const TR_SHORT_MONTHS = [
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

export function formatTurkishRangeLabel(startMs: number, endMs: number): string {
  const s = new Date(startMs);
  const e = new Date(endMs);
  const sDay = s.getDate();
  const eDay = e.getDate();
  const sMonth = TR_SHORT_MONTHS[s.getMonth()];
  const eMonth = TR_SHORT_MONTHS[e.getMonth()];
  const sYear = s.getFullYear();
  const eYear = e.getFullYear();

  if (sYear === eYear && sMonth === eMonth) {
    return `${sDay}–${eDay} ${eMonth} ${eYear}`;
  }
  if (sYear === eYear) {
    return `${sDay} ${sMonth}–${eDay} ${eMonth} ${eYear}`;
  }
  return `${sDay} ${sMonth} ${sYear}–${eDay} ${eMonth} ${eYear}`;
}

export function computePeriodBounds(
  range: UsageRangeDays,
  offset: number,
  nowMs: number = Date.now()
): {
  startMs: number;
  endMs: number;
  dayCount: number;
  label: string;
} {
  const dayCount = range === '7g' ? 7 : 30;
  const safeOffset = Math.max(0, Math.floor(offset));
  const todayStart = startOfUtcOrLocalDay(nowMs);
  const endDayStart = todayStart - safeOffset * dayCount * 24 * 60 * 60 * 1000;
  const startMs = endDayStart - (dayCount - 1) * 24 * 60 * 60 * 1000;
  const endMs = endDayStart + (24 * 60 * 60 * 1000 - 1);

  return {
    startMs,
    endMs,
    dayCount,
    label: formatTurkishRangeLabel(startMs, endDayStart),
  };
}

function formatDayShort(dayStartMs: number): string {
  const d = new Date(dayStartMs);
  return `${d.getDate()} ${TR_SHORT_MONTHS[d.getMonth()]}`;
}

export function computeFeatureUsageSeries(params: {
  conversations: Conversation[];
  range: UsageRangeDays;
  offset: number;
  groupBy: UsageGroupBy;
  nowMs?: number;
}): {
  periodLabel: string;
  totalUnits: number;
  bars: UsageSeriesBar[];
  breakdown: UsageBreakdownRow[];
} {
  const nowMs = params.nowMs ?? Date.now();
  const bounds = computePeriodBounds(params.range, params.offset, nowMs);
  const dayBuckets = new Map<number, { primary: number; secondary: number }>();

  for (let i = 0; i < bounds.dayCount; i += 1) {
    const dayMs = bounds.startMs + i * 24 * 60 * 60 * 1000;
    dayBuckets.set(dayMs, { primary: 0, secondary: 0 });
  }

  const groupTotals = new Map<string, number>();
  let totalUnits = 0;

  for (const conv of params.conversations) {
    for (const msg of conv.messages) {
      if (msg.role !== 'user') continue;
      if (msg.createdAt < bounds.startMs || msg.createdAt > bounds.endMs) {
        continue;
      }
      if (!isQualifyingFeatureMessage(msg)) continue;

      const hasAttachment = (msg.attachments?.length ?? 0) > 0;
      const units = (msg.attachments?.length ?? 0) * 2 + 2;
      totalUnits += units;

      const dayKey = startOfUtcOrLocalDay(msg.createdAt);
      const bucket = dayBuckets.get(dayKey);
      if (bucket) {
        if (hasAttachment) {
          bucket.secondary += units;
        } else {
          bucket.primary += units;
        }
      }

      let label = 'Derin Akıl Yürütme';
      if (params.groupBy === 'feature') {
        label = hasAttachment ? 'Dosya & Görsel Analizi' : 'Derin Akıl Yürütme';
      } else if (params.groupBy === 'model') {
        label = 'Gemini 4 Hydrogen';
      } else if (params.groupBy === 'platform') {
        label = 'Vexa Web';
      } else {
        const hour = new Date(msg.createdAt).getHours();
        label = `${String(hour).padStart(2, '0')}:00 Turu`;
      }
      groupTotals.set(label, (groupTotals.get(label) ?? 0) + units);
    }
  }

  const bars: UsageSeriesBar[] = Array.from(dayBuckets.entries()).map(
    ([dayMs, counts]) => ({
      key: String(dayMs),
      label: formatDayShort(dayMs),
      primaryValue: counts.primary,
      secondaryValue: counts.secondary,
      total: counts.primary + counts.secondary,
    })
  );

  const breakdown: UsageBreakdownRow[] = Array.from(groupTotals.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([label, count]) => ({
      label,
      count,
      sharePercent: totalUnits > 0 ? Math.round((count / totalUnits) * 100) : 0,
    }));

  return {
    periodLabel: bounds.label,
    totalUnits,
    bars,
    breakdown,
  };
}

export function computeRollingWindowLimits(params: {
  conversations: Conversation[];
  plan: PlanTier;
  resetHistory: UsageResetEvent[];
  groupBy: UsageGroupBy;
  nowMs?: number;
}): {
  fiveHourUsed: number;
  fiveHourLimit: number;
  fiveHourBreakdown: UsageBreakdownRow[];
  weeklyUsed: number;
  weeklyLimit: number;
  weeklyBreakdown: UsageBreakdownRow[];
} {
  const nowMs = params.nowMs ?? Date.now();
  const spec = PLAN_USAGE_SPECS[params.plan];
  const fiveHourSince = getLatestResetAfter(
    params.resetHistory,
    nowMs - 5 * 60 * 60 * 1000
  );
  const weeklySince = getLatestResetAfter(
    params.resetHistory,
    nowMs - 7 * 24 * 60 * 60 * 1000
  );

  const tallyWindow = (sinceMs: number) => {
    const map = new Map<string, number>();
    let total = 0;

    for (const conv of params.conversations) {
      for (const msg of conv.messages) {
        if (msg.role !== 'user') continue;
        if (msg.createdAt < sinceMs || msg.createdAt > nowMs) continue;
        if (!isQualifyingFeatureMessage(msg)) continue;

        const hasAttachment = (msg.attachments?.length ?? 0) > 0;
        const units = (msg.attachments?.length ?? 0) * 2 + 2;
        total += units;

        let label = 'Derin Akıl Yürütme';
        if (params.groupBy === 'feature') {
          label = hasAttachment ? 'Dosya & Görsel Analizi' : 'Derin Akıl Yürütme';
        } else if (params.groupBy === 'model') {
          label = 'Gemini 4 Hydrogen';
        } else if (params.groupBy === 'platform') {
          label = 'Vexa Web';
        } else {
          const hour = new Date(msg.createdAt).getHours();
          label = `${String(hour).padStart(2, '0')}:00 Turu`;
        }
        map.set(label, (map.get(label) ?? 0) + units);
      }
    }

    const rows: UsageBreakdownRow[] = Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([label, count]) => ({
        label,
        count,
        sharePercent: total > 0 ? Math.round((count / total) * 100) : 0,
      }));

    return { total, rows };
  };

  const fiveHour = tallyWindow(fiveHourSince);
  const weekly = tallyWindow(weeklySince);

  return {
    fiveHourUsed: fiveHour.total,
    fiveHourLimit: spec.fiveHourCredits,
    fiveHourBreakdown: fiveHour.rows,
    weeklyUsed: weekly.total,
    weeklyLimit: spec.weeklyCredits,
    weeklyBreakdown: weekly.rows,
  };
}

export function computeToolActivitySummary(params: {
  conversations: Conversation[];
  range: UsageRangeDays;
  nowMs?: number;
}): {
  updatedAtUtcLabel: string;
  totalCalls: number;
  tools: Array<{ id: string; name: string; calls: number }>;
} {
  const nowMs = params.nowMs ?? Date.now();
  const d = new Date(nowMs);
  const utcDay = d.getUTCDate();
  const utcMonth = TR_SHORT_MONTHS[d.getUTCMonth()];
  const utcHour = String(d.getUTCHours()).padStart(2, '0');
  const utcMin = String(d.getUTCMinutes()).padStart(2, '0');
  const updatedAtUtcLabel = `${utcDay} ${utcMonth} ${utcHour}:${utcMin} UTC`;

  const bounds = computePeriodBounds(params.range, 0, nowMs);
  let groundingCalls = 0;
  let attachmentCalls = 0;

  for (const conv of params.conversations) {
    for (const msg of conv.messages) {
      if (msg.createdAt < bounds.startMs || msg.createdAt > bounds.endMs) {
        continue;
      }
      if (msg.role === 'assistant' && (msg.sources?.length ?? 0) > 0) {
        groundingCalls += 1;
      }
      if (msg.role === 'user' && (msg.attachments?.length ?? 0) > 0) {
        attachmentCalls += msg.attachments?.length ?? 0;
      }
    }
  }

  const tools: Array<{ id: string; name: string; calls: number }> = [];
  if (groundingCalls > 0) {
    tools.push({
      id: 'vexa-site-grounding',
      name: 'Vexa Site Doğrulaması',
      calls: groundingCalls,
    });
  }
  if (attachmentCalls > 0) {
    tools.push({
      id: 'multimodal-inspector',
      name: 'Çok Modlu Dosya ve Görsel İnceleyici',
      calls: attachmentCalls,
    });
  }

  return {
    updatedAtUtcLabel,
    totalCalls: groundingCalls + attachmentCalls,
    tools,
  };
}

export function computeMessageVolumeSeries(params: {
  conversations: Conversation[];
  range: UsageRangeDays;
  mode: MessageBreakdownMode;
  nowMs?: number;
}): {
  totalMessages: number;
  primaryLabel: string;
  secondaryLabel: string;
  primaryCount: number;
  secondaryCount: number;
  bars: UsageSeriesBar[];
} {
  const nowMs = params.nowMs ?? Date.now();
  const bounds = computePeriodBounds(params.range, 0, nowMs);
  const dayBuckets = new Map<number, { primary: number; secondary: number }>();

  for (let i = 0; i < bounds.dayCount; i += 1) {
    const dayMs = bounds.startMs + i * 24 * 60 * 60 * 1000;
    dayBuckets.set(dayMs, { primary: 0, secondary: 0 });
  }

  let primaryCount = 0;
  let secondaryCount = 0;

  for (const conv of params.conversations) {
    for (const msg of conv.messages) {
      if (msg.role !== 'user') continue;
      if (msg.createdAt < bounds.startMs || msg.createdAt > bounds.endMs) {
        continue;
      }

      const dayKey = startOfUtcOrLocalDay(msg.createdAt);
      const bucket = dayBuckets.get(dayKey);
      const isSecondary =
        params.mode === 'model'
          ? isQualifyingFeatureMessage(msg)
          : (msg.attachments?.length ?? 0) > 0;

      if (isSecondary) {
        secondaryCount += 1;
        if (bucket) bucket.secondary += 1;
      } else {
        primaryCount += 1;
        if (bucket) bucket.primary += 1;
      }
    }
  }

  const bars: UsageSeriesBar[] = Array.from(dayBuckets.entries()).map(
    ([dayMs, counts]) => ({
      key: String(dayMs),
      label: formatDayShort(dayMs),
      primaryValue: counts.primary,
      secondaryValue: counts.secondary,
      total: counts.primary + counts.secondary,
    })
  );

  return {
    totalMessages: primaryCount + secondaryCount,
    primaryLabel:
      params.mode === 'model'
        ? 'Gemini 4 Hydrogen (Hızlı)'
        : 'Sohbet Çalışma Alanı',
    secondaryLabel:
      params.mode === 'model'
        ? 'Gemini 4 Hydrogen (Derin)'
        : 'Dosya & Görsel Analizi',
    primaryCount,
    secondaryCount,
    bars,
  };
}
