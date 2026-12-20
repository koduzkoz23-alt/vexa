import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Check, ChevronDown, ChevronUp, Search, X } from 'lucide-react';
import {
  SCHEDULE_FREQUENCY_OPTIONS,
  SCHEDULE_MODEL_OPTIONS,
  SCHEDULE_REASONING_OPTIONS,
  SCHEDULE_TIMEZONE_OPTIONS,
  SCHEDULE_TIME_SLOTS,
  WEEKLY_DAY_LABELS,
  createDefaultTaskDraft,
  formatTimezoneClock,
  getTimezoneShortCode,
  type ScheduledTask,
  type ScheduledTaskDraft,
  type ScheduledTaskTemplate,
} from '../lib/scheduledTasks.ts';

type OpenMenuKind =
  | 'frequency'
  | 'time'
  | 'endCondition'
  | 'timezone'
  | 'model'
  | 'reasoning'
  | null;

interface ScheduleTaskModalProps {
  isOpen: boolean;
  editingTask: ScheduledTask | null;
  initialTemplate: ScheduledTaskTemplate | null;
  onClose: () => void;
  onSave: (draft: ScheduledTaskDraft, editingId: string | null) => void;
}

export function ScheduleTaskModal({
  isOpen,
  editingTask,
  initialTemplate,
  onClose,
  onSave,
}: ScheduleTaskModalProps) {
  const [draft, setDraft] = useState<ScheduledTaskDraft>(createDefaultTaskDraft);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<OpenMenuKind>(null);
  const [tzQuery, setTzQuery] = useState('');

  const modalBodyRef = useRef<HTMLDivElement | null>(null);
  const timeListRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      setDraft({
        title: editingTask.title,
        instructions: editingTask.instructions,
        repeatEnabled: editingTask.repeatEnabled,
        frequency: editingTask.frequency,
        weeklyDay: editingTask.weeklyDay,
        customIntervalDays: editingTask.customIntervalDays,
        time: editingTask.time,
        endCondition: editingTask.endCondition,
        endDate: editingTask.endDate,
        timezone: editingTask.timezone,
        startNewChatEachRun: editingTask.startNewChatEachRun,
        model: editingTask.model,
        reasoningLevel: editingTask.reasoningLevel,
      });
    } else if (initialTemplate) {
      setDraft({
        ...createDefaultTaskDraft(),
        title: initialTemplate.title,
        instructions: initialTemplate.instructions,
        frequency: initialTemplate.defaultFrequency,
        weeklyDay: initialTemplate.defaultWeeklyDay,
        time: initialTemplate.defaultTime,
      });
    } else {
      setDraft(createDefaultTaskDraft());
    }
    setOpenMenu(null);
    setTzQuery('');
    setIsAdvancedOpen(false);
    const id = window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 30);
    return () => window.clearTimeout(id);
  }, [isOpen, editingTask, initialTemplate]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        if (openMenu) {
          setOpenMenu(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, openMenu, onClose]);

  useEffect(() => {
    if (openMenu !== 'time') return;
    const id = window.setTimeout(() => {
      const container = timeListRef.current;
      const activeEl = container?.querySelector('[data-selected="true"]');
      if (container && activeEl instanceof HTMLElement) {
        container.scrollTop = Math.max(0, activeEl.offsetTop - 96);
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, [openMenu]);

  useEffect(() => {
    if (!openMenu) return;
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target?.closest('[data-schedule-dropdown="true"]')) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [openMenu]);

  const filteredTimezones = useMemo(() => {
    const q = tzQuery.trim().toLocaleLowerCase('tr-TR');
    if (!q) return SCHEDULE_TIMEZONE_OPTIONS;
    return SCHEDULE_TIMEZONE_OPTIONS.filter(
      (tz) =>
        tz.label.toLocaleLowerCase('tr-TR').includes(q) ||
        tz.id.toLocaleLowerCase('tr-TR').includes(q) ||
        tz.shortCode.toLocaleLowerCase('tr-TR').includes(q)
    );
  }, [tzQuery]);

  if (!isOpen) return null;

  const frequencyLabel =
    SCHEDULE_FREQUENCY_OPTIONS.find((f) => f.value === draft.frequency)?.label ??
    'Her gün';
  const tzOption =
    SCHEDULE_TIMEZONE_OPTIONS.find((t) => t.id === draft.timezone) ??
    SCHEDULE_TIMEZONE_OPTIONS[0];
  const reasoningLabel =
    SCHEDULE_REASONING_OPTIONS.find((r) => r.value === draft.reasoningLevel)
      ?.label ?? 'Orta';
  const canSubmit = draft.instructions.trim().length > 0;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    onSave(draft, editingTask?.id ?? null);
  };

  const toggleMenu = (kind: Exclude<OpenMenuKind, null>) => {
    setOpenMenu((prev) => (prev === kind ? null : kind));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="schedule-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 backdrop-blur-[2px] p-3 sm:p-4"
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-[468px] flex-col rounded-2xl border border-white/[0.1] bg-[#212126] text-zinc-100 shadow-[0_24px_64px_rgba(0,0,0,0.75)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-4 pb-3">
          <h2
            id="schedule-modal-title"
            className="text-[15.5px] font-semibold tracking-tight text-white"
          >
            {editingTask ? 'Görevi düzenle' : 'Bir görev planla'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div
          ref={modalBodyRef}
          className="flex-1 overflow-y-auto px-5 pb-4 space-y-4"
        >
          {/* Instructions Textarea */}
          <div>
            <label htmlFor="schedule-instructions-input" className="sr-only">
              Talimatlar
            </label>
            <textarea
              ref={textareaRef}
              id="schedule-instructions-input"
              rows={3}
              value={draft.instructions}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, instructions: e.target.value }))
              }
              placeholder="Talimatlar..."
              className="w-full resize-none rounded-xl border border-white/[0.14] bg-[#26262C] px-3.5 py-2.5 text-[13px] leading-relaxed text-white placeholder:text-zinc-400 focus:border-[#0285FF] focus:outline-none"
            />
          </div>

          {/* Primary Schedule Settings Group */}
          <div className="divide-y divide-white/[0.08] rounded-xl border border-white/[0.09] bg-[#26262C]">
            {/* Görevi tekrarla */}
            <div className="flex items-center justify-between gap-3 px-3.5 py-3">
              <span className="text-[13px] font-medium text-zinc-100">
                Görevi tekrarla
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={draft.repeatEnabled}
                aria-label="Görevi tekrarla"
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    repeatEnabled: !prev.repeatEnabled,
                  }))
                }
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                  draft.repeatEnabled ? 'bg-[#0285FF]' : 'bg-[#3F3F46]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                    draft.repeatEnabled
                      ? 'translate-x-[18px]'
                      : 'translate-x-[2px]'
                  }`}
                />
              </button>
            </div>

            {/* Tekrar */}
            {draft.repeatEnabled && (
              <div className="px-3.5 py-2.5 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[13px] text-zinc-200">Tekrar</span>
                  <div className="relative" data-schedule-dropdown="true">
                    <button
                      type="button"
                      aria-haspopup="menu"
                      aria-expanded={openMenu === 'frequency'}
                      onClick={() => toggleMenu('frequency')}
                      className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[13px] font-medium text-zinc-100 hover:bg-white/[0.06] transition-colors"
                    >
                      <span>{frequencyLabel}</span>
                      <ChevronDown
                        className="h-3.5 w-3.5 text-zinc-400"
                        aria-hidden="true"
                      />
                    </button>

                    {openMenu === 'frequency' && (
                      <div
                        role="menu"
                        aria-label="Tekrar sıklığı"
                        className="absolute right-0 top-full z-40 mt-1.5 w-44 rounded-xl border border-white/[0.12] bg-[#2B2B32] p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.8)]"
                      >
                        <div className="px-2.5 py-1.5 text-[11.5px] font-medium text-zinc-400">
                          Sıklık
                        </div>
                        {SCHEDULE_FREQUENCY_OPTIONS.map((opt) => {
                          const selected = draft.frequency === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              role="menuitemradio"
                              aria-checked={selected}
                              onClick={() => {
                                setDraft((prev) => ({
                                  ...prev,
                                  frequency: opt.value,
                                }));
                                setOpenMenu(null);
                              }}
                              className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[12.5px] text-zinc-100 hover:bg-white/[0.08] transition-colors"
                            >
                              <span>{opt.label}</span>
                              {selected && (
                                <Check
                                  className="h-3.5 w-3.5 text-white"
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

                {draft.frequency === 'weekly' && (
                  <div className="flex items-center justify-between gap-2 pt-1 text-[12px]">
                    <span className="text-zinc-400">Haftanın günü</span>
                    <select
                      aria-label="Haftanın günü"
                      value={draft.weeklyDay}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          weeklyDay: Number(e.target.value),
                        }))
                      }
                      className="rounded-lg border border-white/[0.12] bg-[#1E1E24] px-2.5 py-1 text-[12px] text-zinc-100 focus:border-[#0285FF] focus:outline-none"
                    >
                      {WEEKLY_DAY_LABELS.map((dayName, idx) => (
                        <option key={dayName} value={idx}>
                          {dayName}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {draft.frequency === 'custom' && (
                  <div className="flex items-center justify-between gap-2 pt-1 text-[12px]">
                    <span className="text-zinc-400">Aralık (gün)</span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={1}
                        max={90}
                        aria-label="Özel gün aralığı"
                        value={draft.customIntervalDays}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            customIntervalDays: Math.max(
                              1,
                              Math.min(90, Number(e.target.value) || 1)
                            ),
                          }))
                        }
                        className="w-16 rounded-lg border border-white/[0.12] bg-[#1E1E24] px-2 py-1 text-right text-[12px] text-white tabular-nums focus:border-[#0285FF] focus:outline-none"
                      />
                      <span className="text-zinc-400">günde bir</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Saat */}
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
              <span className="text-[13px] text-zinc-200">Saat</span>
              <div className="relative" data-schedule-dropdown="true">
                <button
                  type="button"
                  aria-haspopup="listbox"
                  aria-expanded={openMenu === 'time'}
                  onClick={() => toggleMenu('time')}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[13px] font-medium tabular-nums transition-colors ${
                    openMenu === 'time'
                      ? 'border-[#0285FF] bg-[#1E1E24] text-white'
                      : 'border-transparent text-zinc-100 hover:bg-white/[0.06]'
                  }`}
                >
                  <span>
                    {draft.time} {getTimezoneShortCode(draft.timezone)}
                  </span>
                  <ChevronDown
                    className="h-3.5 w-3.5 text-zinc-400"
                    aria-hidden="true"
                  />
                </button>

                {openMenu === 'time' && (
                  <div
                    ref={timeListRef}
                    role="listbox"
                    aria-label="Saat seçimi"
                    className="absolute right-0 top-full z-40 mt-1.5 max-h-60 w-36 overflow-y-auto rounded-xl border border-white/[0.12] bg-[#2B2B32] p-1 shadow-[0_16px_40px_rgba(0,0,0,0.8)]"
                  >
                    {SCHEDULE_TIME_SLOTS.map((slot) => {
                      const selected = draft.time === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          data-selected={selected ? 'true' : undefined}
                          onClick={() => {
                            setDraft((prev) => ({ ...prev, time: slot }));
                            setOpenMenu(null);
                          }}
                          className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[12.5px] tabular-nums transition-colors ${
                            selected
                              ? 'bg-white/[0.12] font-medium text-white'
                              : 'text-zinc-200 hover:bg-white/[0.08]'
                          }`}
                        >
                          <span>{slot}</span>
                          {selected && (
                            <Check
                              className="h-3.5 w-3.5 text-white"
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

            {/* Tekrar bitişi */}
            {draft.repeatEnabled && (
              <div className="px-3.5 py-2.5 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[13px] text-zinc-200">
                    Tekrar bitişi
                  </span>
                  <div className="relative" data-schedule-dropdown="true">
                    <button
                      type="button"
                      aria-haspopup="menu"
                      aria-expanded={openMenu === 'endCondition'}
                      onClick={() => toggleMenu('endCondition')}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[13px] font-medium transition-colors ${
                        openMenu === 'endCondition'
                          ? 'border-[#0285FF] bg-[#1E1E24] text-white'
                          : 'border-transparent text-zinc-100 hover:bg-white/[0.06]'
                      }`}
                    >
                      <span>
                        {draft.endCondition === 'on_date'
                          ? 'Belirli bir tarihte'
                          : 'Hiçbir zaman'}
                      </span>
                      <ChevronDown
                        className="h-3.5 w-3.5 text-zinc-400"
                        aria-hidden="true"
                      />
                    </button>

                    {openMenu === 'endCondition' && (
                      <div
                        role="menu"
                        aria-label="Tekrar bitişi"
                        className="absolute right-0 top-full z-40 mt-1.5 w-44 rounded-xl border border-white/[0.12] bg-[#2B2B32] p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.8)]"
                      >
                        <button
                          type="button"
                          role="menuitemradio"
                          aria-checked={draft.endCondition === 'never'}
                          onClick={() => {
                            setDraft((prev) => ({
                              ...prev,
                              endCondition: 'never',
                              endDate: '',
                            }));
                            setOpenMenu(null);
                          }}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[12.5px] text-zinc-100 hover:bg-white/[0.08]"
                        >
                          <span>Hiçbir zaman</span>
                          {draft.endCondition === 'never' && (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>
                        <button
                          type="button"
                          role="menuitemradio"
                          aria-checked={draft.endCondition === 'on_date'}
                          onClick={() => {
                            const fallbackDate = new Date(
                              Date.now() + 30 * 86400_000
                            )
                              .toISOString()
                              .slice(0, 10);
                            setDraft((prev) => ({
                              ...prev,
                              endCondition: 'on_date',
                              endDate: prev.endDate || fallbackDate,
                            }));
                            setOpenMenu(null);
                          }}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[12.5px] text-zinc-100 hover:bg-white/[0.08]"
                        >
                          <span>Belirli bir tarihte</span>
                          {draft.endCondition === 'on_date' && (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {draft.endCondition === 'on_date' && (
                  <div className="flex items-center justify-between gap-2 pt-1 text-[12px]">
                    <span className="text-zinc-400">Bitiş tarihi</span>
                    <input
                      type="date"
                      aria-label="Bitiş tarihi"
                      value={draft.endDate}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          endDate: e.target.value,
                        }))
                      }
                      className="rounded-lg border border-white/[0.12] bg-[#1E1E24] px-2.5 py-1 text-[12px] text-zinc-100 focus:border-[#0285FF] focus:outline-none"
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Gelişmiş Collapsible Trigger */}
          <div>
            <button
              type="button"
              aria-expanded={isAdvancedOpen}
              onClick={() => {
                setOpenMenu(null);
                setIsAdvancedOpen((prev) => !prev);
              }}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-zinc-300 hover:text-white transition-colors"
            >
              <span>Gelişmiş</span>
              {isAdvancedOpen ? (
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>

            {isAdvancedOpen && (
              <div className="mt-2.5 divide-y divide-white/[0.08] rounded-xl border border-white/[0.09] bg-[#26262C]">
                {/* Saat dilimi */}
                <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                  <span className="text-[13px] text-zinc-200">Saat dilimi</span>
                  <div className="relative" data-schedule-dropdown="true">
                    <button
                      type="button"
                      aria-haspopup="listbox"
                      aria-expanded={openMenu === 'timezone'}
                      onClick={() => toggleMenu('timezone')}
                      className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[12.5px] font-medium text-zinc-100 hover:bg-white/[0.06] transition-colors"
                    >
                      <span className="max-w-[190px] truncate">
                        {tzOption.label}
                      </span>
                      <ChevronDown
                        className="h-3.5 w-3.5 shrink-0 text-zinc-400"
                        aria-hidden="true"
                      />
                    </button>

                    {openMenu === 'timezone' && (
                      <div
                        role="listbox"
                        aria-label="Saat dilimi listesi"
                        className="absolute right-0 top-full z-40 mt-1.5 w-64 rounded-xl border border-white/[0.12] bg-[#2B2B32] p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.8)]"
                      >
                        <div className="relative mb-1.5">
                          <Search
                            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
                            aria-hidden="true"
                          />
                          <input
                            type="text"
                            value={tzQuery}
                            onChange={(e) => setTzQuery(e.target.value)}
                            placeholder="Saat dilimi ara..."
                            aria-label="Saat dilimi ara"
                            className="h-8 w-full rounded-lg border border-white/[0.1] bg-[#212126] pl-8 pr-2.5 text-[12px] text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none"
                          />
                        </div>
                        <div className="max-h-48 overflow-y-auto space-y-0.5">
                          {filteredTimezones.map((tz) => {
                            const selected = tz.id === draft.timezone;
                            return (
                              <button
                                key={tz.id}
                                type="button"
                                role="option"
                                aria-selected={selected}
                                onClick={() => {
                                  setDraft((prev) => ({
                                    ...prev,
                                    timezone: tz.id,
                                  }));
                                  setOpenMenu(null);
                                }}
                                className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12px] text-zinc-100 hover:bg-white/[0.08] transition-colors"
                              >
                                <span className="min-w-0 truncate">
                                  {tz.label}
                                </span>
                                <span className="flex items-center gap-1.5 shrink-0 text-zinc-400 tabular-nums">
                                  <span>{formatTimezoneClock(tz.id)}</span>
                                  {selected && (
                                    <Check
                                      className="h-3.5 w-3.5 text-white"
                                      aria-hidden="true"
                                    />
                                  )}
                                </span>
                              </button>
                            );
                          })}
                          {filteredTimezones.length === 0 && (
                            <div className="px-2.5 py-2 text-[12px] text-zinc-400">
                              Saat dilimi bulunamadı
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Her çalıştırmayı yeni bir sohbette başlat */}
                <div className="flex items-center justify-between gap-3 px-3.5 py-3">
                  <span className="text-[13px] text-zinc-200">
                    Her çalıştırmayı yeni bir sohbette başlat
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={draft.startNewChatEachRun}
                    aria-label="Her çalıştırmayı yeni bir sohbette başlat"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        startNewChatEachRun: !prev.startNewChatEachRun,
                      }))
                    }
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                      draft.startNewChatEachRun
                        ? 'bg-[#0285FF]'
                        : 'bg-[#3F3F46]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                        draft.startNewChatEachRun
                          ? 'translate-x-[18px]'
                          : 'translate-x-[2px]'
                      }`}
                    />
                  </button>
                </div>

                {/* Model */}
                <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                  <span className="text-[13px] text-zinc-200">Model</span>
                  <div className="relative" data-schedule-dropdown="true">
                    <button
                      type="button"
                      aria-haspopup="menu"
                      aria-expanded={openMenu === 'model'}
                      onClick={() => toggleMenu('model')}
                      className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[12.5px] font-medium text-zinc-100 hover:bg-white/[0.06] transition-colors"
                    >
                      <span>{draft.model}</span>
                      <ChevronDown
                        className="h-3.5 w-3.5 text-zinc-400"
                        aria-hidden="true"
                      />
                    </button>

                    {openMenu === 'model' && (
                      <div
                        role="menu"
                        aria-label="Model seçimi"
                        className="absolute right-0 top-full z-40 mt-1.5 w-52 rounded-xl border border-white/[0.12] bg-[#2B2B32] p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.8)]"
                      >
                        {SCHEDULE_MODEL_OPTIONS.map((modelOpt) => {
                          const selected = draft.model === modelOpt;
                          return (
                            <button
                              key={modelOpt}
                              type="button"
                              role="menuitemradio"
                              aria-checked={selected}
                              onClick={() => {
                                setDraft((prev) => ({
                                  ...prev,
                                  model: modelOpt,
                                }));
                                setOpenMenu(null);
                              }}
                              className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[12.5px] text-zinc-100 hover:bg-white/[0.08] transition-colors"
                            >
                              <span>{modelOpt}</span>
                              {selected && (
                                <Check
                                  className="h-3.5 w-3.5 text-white"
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

                {/* Akıl yürütme düzeyi */}
                <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                  <span className="text-[13px] text-zinc-200">
                    Akıl yürütme düzeyi
                  </span>
                  <div className="relative" data-schedule-dropdown="true">
                    <button
                      type="button"
                      aria-haspopup="menu"
                      aria-expanded={openMenu === 'reasoning'}
                      onClick={() => toggleMenu('reasoning')}
                      className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[12.5px] font-medium text-zinc-100 hover:bg-white/[0.06] transition-colors"
                    >
                      <span>{reasoningLabel}</span>
                      <ChevronDown
                        className="h-3.5 w-3.5 text-zinc-400"
                        aria-hidden="true"
                      />
                    </button>

                    {openMenu === 'reasoning' && (
                      <div
                        role="menu"
                        aria-label="Akıl yürütme düzeyi"
                        className="absolute right-0 top-full z-40 mt-1.5 w-44 rounded-xl border border-white/[0.12] bg-[#2B2B32] p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.8)]"
                      >
                        {SCHEDULE_REASONING_OPTIONS.map((opt) => {
                          const selected = draft.reasoningLevel === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              role="menuitemradio"
                              aria-checked={selected}
                              onClick={() => {
                                setDraft((prev) => ({
                                  ...prev,
                                  reasoningLevel: opt.value,
                                }));
                                setOpenMenu(null);
                              }}
                              className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[12.5px] text-zinc-100 hover:bg-white/[0.08] transition-colors"
                            >
                              <span>{opt.label}</span>
                              {selected && (
                                <Check
                                  className="h-3.5 w-3.5 text-white"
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
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-5 pb-4 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-full border border-white/[0.12] bg-[#2D2D34] px-4 text-[12.5px] font-medium text-zinc-100 hover:bg-[#383840] transition-colors"
          >
            İptal
          </button>
          <button
            type="submit"
            disabled={!canSubmit}
            className="h-9 rounded-full bg-white px-4 text-[12.5px] font-semibold text-black hover:bg-zinc-200 disabled:cursor-not-allowed disabled:bg-zinc-600 disabled:text-zinc-300 transition-colors"
          >
            {editingTask ? 'Kaydet' : 'Oluştur'}
          </button>
        </div>
      </form>
    </div>
  );
}
