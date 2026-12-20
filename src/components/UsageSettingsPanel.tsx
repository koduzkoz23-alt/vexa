import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Info,
  RotateCcw,
} from 'lucide-react';
import type { Conversation, PlanTier } from '../types/chat.ts';
import {
  USAGE_GROUP_BY_OPTIONS,
  computeFeatureUsageSeries,
  computeMessageVolumeSeries,
  computeMonthlyQuotaOverview,
  computeRollingWindowLimits,
  computeToolActivitySummary,
  loadUsageResetHistory,
  saveUsageResetHistory,
  type UsageGroupBy,
  type UsageRangeDays,
  type UsageResetEvent,
  type UsageSeriesBar,
  type UsageTabId,
  type MessageBreakdownMode,
} from '../lib/usageAnalytics.ts';

interface UsageSettingsPanelProps {
  activePlan: PlanTier;
  conversations: Conversation[];
  onOpenUpgrade: () => void;
}

interface UsageBarChartProps {
  bars: UsageSeriesBar[];
  primaryLabel: string;
  secondaryLabel: string;
  ariaLabel: string;
}

function UsageBarChart({
  bars,
  primaryLabel,
  secondaryLabel,
  ariaLabel,
}: UsageBarChartProps) {
  const maxVal = Math.max(
    1,
    ...bars.map((bar) => bar.primaryValue + bar.secondaryValue)
  );
  const chartHeight = 128;
  const chartWidth = Math.max(280, bars.length * 40);
  const paddingTop = 10;
  const paddingBottom = 2;
  const plotHeight = chartHeight - paddingTop - paddingBottom;
  const slotWidth = chartWidth / Math.max(1, bars.length);
  const barWidth = Math.min(20, Math.max(8, slotWidth * 0.48));
  const labelStride = bars.length > 10 ? 5 : 1;

  return (
    <div className="space-y-3">
      <div className="w-full overflow-x-auto">
        <div className="min-w-[280px]">
          <svg
            role="img"
            aria-label={ariaLabel}
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            className="h-[132px] w-full block"
            preserveAspectRatio="none"
          >
            {[0, 0.5, 1].map((ratio) => {
              const y = paddingTop + plotHeight * (1 - ratio);
              return (
                <line
                  key={ratio}
                  x1={0}
                  y1={y}
                  x2={chartWidth}
                  y2={y}
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth={1}
                />
              );
            })}

            {bars.map((bar, index) => {
              const total = bar.primaryValue + bar.secondaryValue;
              const x = index * slotWidth + (slotWidth - barWidth) / 2;
              const totalHeight = (total / maxVal) * plotHeight;
              const primaryHeight = (bar.primaryValue / maxVal) * plotHeight;
              const secondaryHeight = totalHeight - primaryHeight;
              const primaryY = paddingTop + plotHeight - primaryHeight;
              const secondaryY = primaryY - secondaryHeight;

              return (
                <g key={bar.key}>
                  <title>
                    {`${bar.label}: ${total} (${primaryLabel}: ${bar.primaryValue}, ${secondaryLabel}: ${bar.secondaryValue})`}
                  </title>
                  {bar.primaryValue > 0 && (
                    <rect
                      x={x}
                      y={primaryY}
                      width={barWidth}
                      height={Math.max(3, primaryHeight)}
                      rx={secondaryHeight > 0 ? 1 : 3}
                      fill="#F4F4F5"
                    />
                  )}
                  {bar.secondaryValue > 0 && (
                    <rect
                      x={x}
                      y={secondaryY}
                      width={barWidth}
                      height={Math.max(3, secondaryHeight)}
                      rx={3}
                      fill="#3B82F6"
                    />
                  )}
                </g>
              );
            })}
          </svg>

          <div
            className="mt-2 grid gap-1 text-center font-mono text-[10.5px] text-zinc-400 tabular-nums"
            style={{
              gridTemplateColumns: `repeat(${Math.max(1, bars.length)}, minmax(0, 1fr))`,
            }}
          >
            {bars.map((bar, index) => {
              const showLabel =
                index % labelStride === 0 || index === bars.length - 1;
              return (
                <span key={bar.key} className="truncate">
                  {showLabel ? bar.label : ''}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-5 text-[12px] text-zinc-400">
        <div className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-zinc-100" aria-hidden="true" />
          <span>{primaryLabel}</span>
        </div>
        <div className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#3B82F6]" aria-hidden="true" />
          <span>{secondaryLabel}</span>
        </div>
      </div>
    </div>
  );
}

function formatResetTimestamp(ms: number): string {
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toISOString();
  }
}

export function UsageSettingsPanel({
  activePlan,
  conversations,
  onOpenUpgrade,
}: UsageSettingsPanelProps) {
  const [activeTab, setActiveTab] = useState<UsageTabId>('overview');
  const [resetHistory, setResetHistory] = useState<UsageResetEvent[]>(() =>
    loadUsageResetHistory()
  );
  const [isResetHistoryOpen, setIsResetHistoryOpen] = useState(false);

  const [creditRange, setCreditRange] = useState<UsageRangeDays>('7g');
  const [creditGroupBy, setCreditGroupBy] = useState<UsageGroupBy>('feature');
  const [creditPeriodOffset, setCreditPeriodOffset] = useState(0);

  const [planHistoryGroupBy, setPlanHistoryGroupBy] =
    useState<UsageGroupBy>('feature');
  const [isPlanInfoOpen, setIsPlanInfoOpen] = useState(false);

  const [toolRange, setToolRange] = useState<UsageRangeDays>('7g');
  const [messageRange, setMessageRange] = useState<UsageRangeDays>('7g');
  const [messageMode, setMessageMode] =
    useState<MessageBreakdownMode>('model');

  const [openDropdown, setOpenDropdown] = useState<
    'creditGroup' | 'planGroup' | null
  >(null);

  const creditGroupRef = useRef<HTMLDivElement | null>(null);
  const planGroupRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!openDropdown) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        openDropdown === 'creditGroup' &&
        creditGroupRef.current &&
        !creditGroupRef.current.contains(target)
      ) {
        setOpenDropdown(null);
      }
      if (
        openDropdown === 'planGroup' &&
        planGroupRef.current &&
        !planGroupRef.current.contains(target)
      ) {
        setOpenDropdown(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setOpenDropdown(null);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [openDropdown]);

  const overview = useMemo(
    () =>
      computeMonthlyQuotaOverview({
        plan: activePlan,
        conversations,
        resetHistory,
      }),
    [activePlan, conversations, resetHistory]
  );

  const featureSeries = useMemo(
    () =>
      computeFeatureUsageSeries({
        conversations,
        range: creditRange,
        offset: creditPeriodOffset,
        groupBy: creditGroupBy,
      }),
    [conversations, creditRange, creditPeriodOffset, creditGroupBy]
  );

  const rollingLimits = useMemo(
    () =>
      computeRollingWindowLimits({
        conversations,
        plan: activePlan,
        resetHistory,
        groupBy: planHistoryGroupBy,
      }),
    [conversations, activePlan, resetHistory, planHistoryGroupBy]
  );

  const toolActivity = useMemo(
    () =>
      computeToolActivitySummary({
        conversations,
        range: toolRange,
      }),
    [conversations, toolRange]
  );

  const messageSeries = useMemo(
    () =>
      computeMessageVolumeSeries({
        conversations,
        range: messageRange,
        mode: messageMode,
      }),
    [conversations, messageRange, messageMode]
  );

  const handleApplyReset = () => {
    if (overview.availableResetGrants <= 0 || overview.usedCredits <= 0) {
      return;
    }
    const nextEvent: UsageResetEvent = {
      id: `rst-${Date.now()}`,
      createdAt: Date.now(),
      scope: 'all',
      note: 'Aylık ve pencere limitleri yenilendi',
    };
    const nextHistory = [nextEvent, ...resetHistory];
    setResetHistory(nextHistory);
    saveUsageResetHistory(nextHistory);
    setIsResetHistoryOpen(true);
  };

  const creditGroupLabel =
    USAGE_GROUP_BY_OPTIONS.find((opt) => opt.value === creditGroupBy)?.label ??
    'Özelliğe göre';
  const planGroupLabel =
    USAGE_GROUP_BY_OPTIONS.find((opt) => opt.value === planHistoryGroupBy)
      ?.label ?? 'Özelliğe göre';

  const triggerPillClass =
    'inline-flex h-8 max-w-full items-center gap-2 rounded-full border border-white/[0.12] bg-[#1E1E22] px-3.5 text-[12.5px] font-medium text-zinc-100 hover:bg-[#27272D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors whitespace-nowrap shrink-0';

  const rangeButtonClass = (active: boolean) =>
    `px-2 py-1 text-[12.5px] transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] ${
      active
        ? 'font-semibold text-white'
        : 'font-normal text-zinc-400 hover:text-zinc-200'
    }`;

  return (
    <div className="space-y-8">
      {/* Header & Tabs */}
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight text-white">
          Kullanım
        </h1>
        <p className="mt-1 text-[13.5px] text-zinc-400">
          Kullanımını takip et ve limitlerini kontrol et
        </p>

        <div
          role="tablist"
          aria-label="Kullanım görünümleri"
          className="mt-5 inline-flex items-center gap-1"
        >
          <button
            type="button"
            role="tab"
            id="usage-tab-overview"
            aria-selected={activeTab === 'overview'}
            aria-controls="usage-panel-overview"
            onClick={() => setActiveTab('overview')}
            className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] ${
              activeTab === 'overview'
                ? 'border border-white/[0.12] bg-[#212126] text-white'
                : 'border border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Genel bakış
          </button>
          <button
            type="button"
            role="tab"
            id="usage-tab-analytics"
            aria-selected={activeTab === 'analytics'}
            aria-controls="usage-panel-analytics"
            onClick={() => setActiveTab('analytics')}
            className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] ${
              activeTab === 'analytics'
                ? 'border border-white/[0.12] bg-[#212126] text-white'
                : 'border border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Analizler
          </button>
        </div>
      </div>

      {activeTab === 'overview' ? (
        <div
          id="usage-panel-overview"
          role="tabpanel"
          aria-labelledby="usage-tab-overview"
          className="space-y-9"
        >
          {/* Planın */}
          <section aria-labelledby="usage-plan-heading">
            <h2
              id="usage-plan-heading"
              className="mb-3 text-[14.5px] font-semibold text-white"
            >
              Planın
            </h2>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-4">
              <div>
                <div className="text-[13.5px] font-semibold text-white">
                  {overview.spec.displayName}
                </div>
                <div className="mt-0.5 text-[12.5px] text-zinc-400 tabular-nums">
                  {overview.spec.monthlyPriceLabel}
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenUpgrade}
                className={triggerPillClass}
              >
                Planları görüntüle
              </button>
            </div>
          </section>

          {/* Plan limitleri */}
          <section aria-labelledby="usage-limits-heading">
            <h2
              id="usage-limits-heading"
              className="text-[14.5px] font-semibold text-white"
            >
              Plan limitleri
            </h2>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-zinc-400">
              Derin Analiz, Kod İncelemesi ve Çalışma Alanı görevleri için
              Vexa genelinde ortak kullanılır.
              <br />
              Sohbet modundaki standart konuşmalar dahil değildir. Kullanım
              hakkını artırmak için{' '}
              <button
                type="button"
                onClick={onOpenUpgrade}
                className="text-[#3B82F6] hover:text-[#60A5FA] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] rounded"
              >
                planını yükselt
              </button>
              .
            </p>

            <div className="mt-4 rounded-2xl border border-white/[0.10] bg-[#0B0B0D] p-4">
              <div className="text-[13px] font-semibold text-white">
                Aylık kullanım limiti
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-4 text-[12px] text-zinc-400 font-mono tabular-nums">
                <span>{overview.countdownLabel}</span>
                <span className="text-zinc-200">
                  %{overview.remainingPercent} kaldı
                </span>
              </div>

              <div
                role="progressbar"
                aria-label="Aylık kullanım limiti"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={overview.remainingPercent}
                className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.10]"
              >
                <div
                  className="h-full rounded-full bg-white transition-all duration-300"
                  style={{ width: `${overview.remainingPercent}%` }}
                />
              </div>
            </div>
          </section>

          {/* Kullanım limiti sıfırlamaları */}
          <section aria-labelledby="usage-resets-heading">
            <h2
              id="usage-resets-heading"
              className="text-[14.5px] font-semibold text-white"
            >
              Kullanım limiti sıfırlamaları
            </h2>
            <p className="mt-1 text-[12.5px] text-zinc-400">
              5 saatlik limitini, haftalık limitini veya her ikisini de
              yenilemek için bir sıfırlama hakkı kullan
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
              <div className="flex flex-wrap items-center gap-4">
                <span className="text-[13px] text-zinc-300 tabular-nums">
                  {overview.availableResetGrants} tane kullanılabilir
                </span>

                <button
                  type="button"
                  onClick={() => setIsResetHistoryOpen((cur) => !cur)}
                  aria-expanded={isResetHistoryOpen}
                  className="text-[13px] font-semibold text-white hover:text-zinc-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] rounded"
                >
                  Geçmiş
                </button>

                {overview.availableResetGrants > 0 &&
                  overview.usedCredits > 0 && (
                    <button
                      type="button"
                      onClick={handleApplyReset}
                      className="inline-flex h-7 items-center gap-1.5 rounded-full border border-white/[0.14] bg-[#1E1E22] px-3 text-[12px] font-medium text-white hover:bg-[#27272D] transition-colors"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>Hakkı kullan</span>
                    </button>
                  )}
              </div>

              <span className="text-[12px] text-zinc-400">Son 30 gün</span>
            </div>

            {overview.recentResets.length === 0 ? (
              <div className="py-6 text-center text-[13px] text-zinc-400">
                {isResetHistoryOpen
                  ? 'Geçmiş kaydı bulunamadı — son 30 günde sıfırlama hakkı kullanılmadı'
                  : 'Son 30 günde birikmiş yenileme etkinliği yok'}
              </div>
            ) : (
              <div className="divide-y divide-white/[0.06] py-1">
                {(isResetHistoryOpen
                  ? overview.recentResets
                  : overview.recentResets.slice(0, 3)
                ).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 py-3 text-[12.5px]"
                  >
                    <span className="text-zinc-200">{item.note}</span>
                    <span className="font-mono text-zinc-400 tabular-nums">
                      {formatResetTimestamp(item.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : (
        <div
          id="usage-panel-analytics"
          role="tabpanel"
          aria-labelledby="usage-tab-analytics"
          className="space-y-9"
        >
          {/* Kullanım geçmişi */}
          <section aria-labelledby="usage-credit-history-heading">
            <h2
              id="usage-credit-history-heading"
              className="text-[14.5px] font-semibold text-white"
            >
              Kullanım geçmişi
            </h2>
            <p className="mt-1 text-[12.5px] leading-relaxed text-zinc-400">
              Derin Analiz, Kod İncelemesi ve diğer ajan tabanlı görevlerde
              planındaki kullanım haklarının nasıl tüketildiğini gör. Sohbet
              modundaki konuşmalar dahil değildir.
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div
                className="inline-flex items-center gap-1"
                role="group"
                aria-label="Kullanım geçmişi aralığı"
              >
                <button
                  type="button"
                  onClick={() => {
                    setCreditRange('7g');
                    setCreditPeriodOffset(0);
                  }}
                  aria-pressed={creditRange === '7g'}
                  className={rangeButtonClass(creditRange === '7g')}
                >
                  7g
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCreditRange('30g');
                    setCreditPeriodOffset(0);
                  }}
                  aria-pressed={creditRange === '30g'}
                  className={rangeButtonClass(creditRange === '30g')}
                >
                  30g
                </button>
              </div>

              <div ref={creditGroupRef} className="relative">
                <button
                  type="button"
                  aria-label={`Kullanım geçmişi gruplaması: ${creditGroupLabel}`}
                  aria-haspopup="menu"
                  aria-expanded={openDropdown === 'creditGroup'}
                  onClick={() =>
                    setOpenDropdown((cur) =>
                      cur === 'creditGroup' ? null : 'creditGroup'
                    )
                  }
                  className={triggerPillClass}
                >
                  <span>{creditGroupLabel}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-zinc-400 transition-transform duration-150 ${
                      openDropdown === 'creditGroup' ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {openDropdown === 'creditGroup' && (
                  <div
                    role="menu"
                    aria-label="Kullanım geçmişi gruplaması"
                    className="absolute right-0 top-full z-40 mt-2 w-[220px] rounded-2xl border border-white/12 bg-[#212126] p-1.5 shadow-[0_20px_48px_rgba(0,0,0,0.78)]"
                  >
                    {USAGE_GROUP_BY_OPTIONS.map((opt) => {
                      const selected = creditGroupBy === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          role="menuitemradio"
                          aria-checked={selected}
                          onClick={() => {
                            setCreditGroupBy(opt.value);
                            setOpenDropdown(null);
                          }}
                          className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] transition-colors ${
                            selected
                              ? 'bg-white/[0.08] font-medium text-white'
                              : 'text-zinc-200 hover:bg-white/[0.06] hover:text-white'
                          }`}
                        >
                          <span>{opt.label}</span>
                          {selected && (
                            <Check
                              className="h-3.5 w-3.5 shrink-0 text-white"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <span className="font-mono text-[12.5px] font-medium text-zinc-300 tabular-nums">
                {featureSeries.periodLabel}
              </span>

              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setCreditPeriodOffset((cur) => cur + 1)}
                  aria-label="Önceki dönem"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={creditPeriodOffset === 0}
                  onClick={() =>
                    setCreditPeriodOffset((cur) => Math.max(0, cur - 1))
                  }
                  aria-label="Sonraki dönem"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white disabled:opacity-35 disabled:pointer-events-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF]"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {featureSeries.totalUnits === 0 ? (
              <div className="py-16 text-center text-[13px] text-zinc-400">
                Bu dönemde kullanım kaydedilmedi
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <UsageBarChart
                  bars={featureSeries.bars}
                  primaryLabel="Derin Akıl Yürütme"
                  secondaryLabel="Dosya & Görsel Analizi"
                  ariaLabel="Seçilen dönemdeki kullanım hakları grafiği"
                />

                <div className="divide-y divide-white/[0.06] border-t border-white/[0.08]">
                  {featureSeries.breakdown.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-4 py-2.5 text-[12.5px]"
                    >
                      <span className="text-zinc-200">{row.label}</span>
                      <span className="font-mono text-zinc-400 tabular-nums">
                        {row.count} birim ({row.sharePercent}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Plan kullanım geçmişi */}
          <section
            aria-labelledby="usage-plan-history-heading"
            className="border-t border-white/[0.08] pt-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2">
                <h2
                  id="usage-plan-history-heading"
                  className="text-[14.5px] font-semibold text-white"
                >
                  Plan kullanım geçmişi
                </h2>
                <button
                  type="button"
                  onClick={() => setIsPlanInfoOpen((cur) => !cur)}
                  aria-label="Plan kullanım geçmişi hakkında bilgi"
                  aria-expanded={isPlanInfoOpen}
                  className="flex h-5 w-5 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF]"
                >
                  <Info className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div ref={planGroupRef} className="relative">
                <button
                  type="button"
                  aria-label={`Plan kullanım geçmişi gruplaması: ${planGroupLabel}`}
                  aria-haspopup="menu"
                  aria-expanded={openDropdown === 'planGroup'}
                  onClick={() =>
                    setOpenDropdown((cur) =>
                      cur === 'planGroup' ? null : 'planGroup'
                    )
                  }
                  className={`${triggerPillClass} max-w-[175px]`}
                >
                  <span className="truncate">{planGroupLabel}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 shrink-0 text-zinc-400 transition-transform duration-150 ${
                      openDropdown === 'planGroup' ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {openDropdown === 'planGroup' && (
                  <div
                    role="menu"
                    aria-label="Plan kullanım geçmişi gruplaması"
                    className="absolute right-0 top-full z-40 mt-2 w-[220px] rounded-2xl border border-white/12 bg-[#212126] p-1.5 shadow-[0_20px_48px_rgba(0,0,0,0.78)]"
                  >
                    {USAGE_GROUP_BY_OPTIONS.map((opt) => {
                      const selected = planHistoryGroupBy === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          role="menuitemradio"
                          aria-checked={selected}
                          onClick={() => {
                            setPlanHistoryGroupBy(opt.value);
                            setOpenDropdown(null);
                          }}
                          className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] transition-colors ${
                            selected
                              ? 'bg-white/[0.08] font-medium text-white'
                              : 'text-zinc-200 hover:bg-white/[0.06] hover:text-white'
                          }`}
                        >
                          <span>{opt.label}</span>
                          {selected && (
                            <Check
                              className="h-3.5 w-3.5 shrink-0 text-white"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {isPlanInfoOpen && (
              <div className="mt-3 rounded-xl border border-white/[0.10] bg-[#141417] px-3.5 py-2.5 text-[12px] leading-relaxed text-zinc-300">
                5 saatlik limitler anlık yoğunluk pencerelerini, haftalık
                limitler ise son 7 günlük toplam gelişmiş analiz kullanımını
                takip eder.
              </div>
            )}

            <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <div className="border-b border-white/[0.08] pb-2 text-[12.5px] font-medium text-white">
                  5 saatlik limitler
                </div>
                {rollingLimits.fiveHourUsed === 0 ? (
                  <div className="py-8 text-center text-[13px] text-zinc-400">
                    Limit geçmişi henüz kullanılamıyor
                  </div>
                ) : (
                  <div className="space-y-3 pt-3">
                    <div className="flex items-center justify-between font-mono text-[12px] text-zinc-300 tabular-nums">
                      <span>Son 5 saat</span>
                      <span>
                        {rollingLimits.fiveHourUsed} /{' '}
                        {rollingLimits.fiveHourLimit} birim
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.10]">
                      <div
                        className="h-full rounded-full bg-white"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round(
                              (rollingLimits.fiveHourUsed /
                                rollingLimits.fiveHourLimit) *
                                100
                            )
                          )}%`,
                        }}
                      />
                    </div>
                    <div className="space-y-1.5 pt-1">
                      {rollingLimits.fiveHourBreakdown.map((row) => (
                        <div
                          key={row.label}
                          className="flex items-center justify-between text-[12px]"
                        >
                          <span className="text-zinc-300">{row.label}</span>
                          <span className="font-mono text-zinc-400 tabular-nums">
                            {row.count} ({row.sharePercent}%)
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <div className="border-b border-white/[0.08] pb-2 text-[12.5px] font-medium text-white">
                  Haftalık limitler
                </div>
                {rollingLimits.weeklyUsed === 0 ? (
                  <div className="py-8 text-center text-[13px] text-zinc-400">
                    Limit geçmişi henüz kullanılamıyor
                  </div>
                ) : (
                  <div className="space-y-3 pt-3">
                    <div className="flex items-center justify-between font-mono text-[12px] text-zinc-300 tabular-nums">
                      <span>Son 7 gün</span>
                      <span>
                        {rollingLimits.weeklyUsed} /{' '}
                        {rollingLimits.weeklyLimit} birim
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.10]">
                      <div
                        className="h-full rounded-full bg-[#3B82F6]"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round(
                              (rollingLimits.weeklyUsed /
                                rollingLimits.weeklyLimit) *
                                100
                            )
                          )}%`,
                        }}
                      />
                    </div>
                    <div className="space-y-1.5 pt-1">
                      {rollingLimits.weeklyBreakdown.map((row) => (
                        <div
                          key={row.label}
                          className="flex items-center justify-between text-[12px]"
                        >
                          <span className="text-zinc-300">{row.label}</span>
                          <span className="font-mono text-zinc-400 tabular-nums">
                            {row.count} ({row.sharePercent}%)
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Araç etkinliği */}
          <section
            aria-labelledby="usage-tool-activity-heading"
            className="border-t border-white/[0.08] pt-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.08] pb-3">
              <div>
                <h2
                  id="usage-tool-activity-heading"
                  className="text-[14.5px] font-semibold text-white"
                >
                  Araç etkinliği
                </h2>
                <p className="mt-0.5 text-[12.5px] text-zinc-400 tabular-nums">
                  Zaman içinde hangi eklentilerin ve becerilerin kullanıldığını
                  gör. Güncellenme: {toolActivity.updatedAtUtcLabel}
                </p>
              </div>

              <div
                className="inline-flex items-center gap-1"
                role="group"
                aria-label="Araç etkinliği aralığı"
              >
                <button
                  type="button"
                  onClick={() => setToolRange('7g')}
                  aria-pressed={toolRange === '7g'}
                  className={rangeButtonClass(toolRange === '7g')}
                >
                  7g
                </button>
                <button
                  type="button"
                  onClick={() => setToolRange('30g')}
                  aria-pressed={toolRange === '30g'}
                  className={rangeButtonClass(toolRange === '30g')}
                >
                  30g
                </button>
              </div>
            </div>

            {toolActivity.totalCalls === 0 ? (
              <div className="py-8 text-center text-[13px] text-zinc-400">
                Bu dönemde kullanılan eklenti çağrısı veya beceri yok
              </div>
            ) : (
              <div className="divide-y divide-white/[0.06] pt-2">
                {toolActivity.tools.map((tool) => {
                  const pct = Math.round(
                    (tool.calls / toolActivity.totalCalls) * 100
                  );
                  return (
                    <div key={tool.id} className="space-y-1.5 py-3">
                      <div className="flex items-center justify-between gap-4 text-[12.5px]">
                        <span className="text-zinc-200">{tool.name}</span>
                        <span className="font-mono text-zinc-400 tabular-nums">
                          {tool.calls} çağrı (%{pct})
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                        <div
                          className="h-full rounded-full bg-zinc-200"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Mesajlar */}
          <section
            aria-labelledby="usage-messages-heading"
            className="border-t border-white/[0.08] pt-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
              <div>
                <h2
                  id="usage-messages-heading"
                  className="text-[14.5px] font-semibold text-white"
                >
                  Mesajlar
                </h2>
                <p className="mt-0.5 text-[12.5px] text-zinc-400">
                  Zaman içinde gönderilen mesaj sayısını takip et
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div
                  className="inline-flex items-center gap-1"
                  role="group"
                  aria-label="Mesaj grafiği aralığı"
                >
                  <button
                    type="button"
                    onClick={() => setMessageRange('7g')}
                    aria-pressed={messageRange === '7g'}
                    className={rangeButtonClass(messageRange === '7g')}
                  >
                    7g
                  </button>
                  <button
                    type="button"
                    onClick={() => setMessageRange('30g')}
                    aria-pressed={messageRange === '30g'}
                    className={rangeButtonClass(messageRange === '30g')}
                  >
                    30g
                  </button>
                </div>

                <div
                  role="group"
                  aria-label="Mesaj dağılım ekseni"
                  className="inline-flex items-center rounded-full border border-white/[0.10] bg-[#141417] p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => setMessageMode('model')}
                    aria-pressed={messageMode === 'model'}
                    className={`rounded-full px-3 py-1 text-[12px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] ${
                      messageMode === 'model'
                        ? 'bg-[#212126] text-white'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    Modele göre
                  </button>
                  <button
                    type="button"
                    onClick={() => setMessageMode('surface')}
                    aria-pressed={messageMode === 'surface'}
                    className={`rounded-full px-3 py-1 text-[12px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] ${
                      messageMode === 'surface'
                        ? 'bg-[#212126] text-white'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    Yüzeye göre
                  </button>
                </div>
              </div>
            </div>

            {messageSeries.totalMessages === 0 ? (
              <div className="py-8 text-center text-[13px] text-zinc-400">
                Bu dönemde mesaj yok
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <UsageBarChart
                  bars={messageSeries.bars}
                  primaryLabel={messageSeries.primaryLabel}
                  secondaryLabel={messageSeries.secondaryLabel}
                  ariaLabel="Seçilen dönemdeki gönderilen mesaj sayısı grafiği"
                />

                <div className="grid grid-cols-1 gap-3 border-t border-white/[0.08] pt-3 sm:grid-cols-2">
                  <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#0B0B0D] px-3.5 py-2.5 text-[12.5px]">
                    <span className="text-zinc-300">
                      {messageSeries.primaryLabel}
                    </span>
                    <span className="font-mono font-medium text-white tabular-nums">
                      {messageSeries.primaryCount}
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#0B0B0D] px-3.5 py-2.5 text-[12.5px]">
                    <span className="text-zinc-300">
                      {messageSeries.secondaryLabel}
                    </span>
                    <span className="font-mono font-medium text-white tabular-nums">
                      {messageSeries.secondaryCount}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
