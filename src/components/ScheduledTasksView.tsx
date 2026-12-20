import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlarmClock,
  BadgePercent,
  Bell,
  BookOpen,
  BookMarked,
  Briefcase,
  Building2,
  Cake,
  Calendar,
  CalendarCheck2,
  Check,
  ChevronRight,
  Clapperboard,
  Dumbbell,
  Gift,
  Home,
  Inbox,
  Languages,
  ListFilter,
  Mail,
  Menu,
  Microscope,
  Newspaper,
  Package,
  PanelLeft,
  PartyPopper,
  Pause,
  Pencil,
  Play,
  Plus,
  Scale,
  Search,
  Shirt,
  Sun,
  Tag,
  Target,
  Ticket,
  Trash2,
  TrendingUp,
  Users,
  Utensils,
  Wallet,
  X,
} from 'lucide-react';
import {
  loadNotificationSettings,
  saveNotificationSettings,
} from '../lib/notificationsSettings.ts';
import { KaliLaunchButton } from './kali/KaliLaunchButton.tsx';
import { ProlexLaunchButton } from './legal/ProlexLaunchButton.tsx';
import {
  SCHEDULED_TASKS_UPDATED_EVENT,
  SCHEDULED_TASK_TEMPLATES,
  SORT_BY_OPTIONS,
  STATUS_FILTER_OPTIONS,
  computeNextRunTimestamp,
  createScheduledTaskFromDraft,
  deriveTaskTitle,
  filterAndSortTasks,
  filterTemplates,
  formatCadenceLabelTr,
  formatNextRunLabelTr,
  formatReasoningLabelTr,
  formatTaskStatusLabelTr,
  loadScheduledTasks,
  saveScheduledTasks,
  type ScheduleSortBy,
  type ScheduleStatusFilter,
  type ScheduledTask,
  type ScheduledTaskDraft,
  type ScheduledTaskTemplate,
  type TemplateIconKey,
} from '../lib/scheduledTasks.ts';
import { ScheduleTaskModal } from './ScheduleTaskModal.tsx';

interface ScheduledTasksViewProps {
  isSidebarCollapsedDesktop: boolean;
  onOpenMobileSidebar: () => void;
  onToggleDesktopSidebar: () => void;
  onRunTaskInChat: (task: ScheduledTask) => void;
}

const TEMPLATE_ICON_MAP: Record<
  TemplateIconKey,
  { Icon: typeof Clapperboard; colorClass: string }
> = {
  film: { Icon: Clapperboard, colorClass: 'text-emerald-400 bg-emerald-500/12' },
  book: { Icon: BookMarked, colorClass: 'text-amber-300 bg-amber-500/12' },
  party: { Icon: PartyPopper, colorClass: 'text-pink-400 bg-pink-500/12' },
  newspaper: { Icon: Newspaper, colorClass: 'text-zinc-200 bg-white/[0.08]' },
  home: { Icon: Home, colorClass: 'text-amber-200 bg-amber-500/12' },
  article: { Icon: BookOpen, colorClass: 'text-sky-300 bg-sky-500/12' },
  utensils: { Icon: Utensils, colorClass: 'text-emerald-300 bg-emerald-500/12' },
  dumbbell: { Icon: Dumbbell, colorClass: 'text-cyan-300 bg-cyan-500/12' },
  gift: { Icon: Gift, colorClass: 'text-rose-300 bg-rose-500/12' },
  research: { Icon: Microscope, colorClass: 'text-indigo-300 bg-indigo-500/12' },
  wallet: { Icon: Wallet, colorClass: 'text-yellow-300 bg-yellow-500/12' },
  shirt: { Icon: Shirt, colorClass: 'text-sky-300 bg-sky-500/12' },
  weather: { Icon: Sun, colorClass: 'text-amber-300 bg-amber-500/12' },
  tag: { Icon: Tag, colorClass: 'text-rose-300 bg-rose-500/12' },
  ticket: { Icon: Ticket, colorClass: 'text-violet-300 bg-violet-500/12' },
  language: { Icon: Languages, colorClass: 'text-teal-300 bg-teal-500/12' },
  trend: { Icon: TrendingUp, colorClass: 'text-sky-300 bg-sky-500/12' },
  briefcase: { Icon: Briefcase, colorClass: 'text-amber-300 bg-amber-500/12' },
  bell: { Icon: Bell, colorClass: 'text-sky-300 bg-sky-500/12' },
  alarm: { Icon: AlarmClock, colorClass: 'text-rose-300 bg-rose-500/12' },
  mail: { Icon: Mail, colorClass: 'text-blue-300 bg-blue-500/12' },
  scale: { Icon: Scale, colorClass: 'text-amber-300 bg-amber-500/12' },
  building: { Icon: Building2, colorClass: 'text-sky-200 bg-sky-500/12' },
  cake: { Icon: Cake, colorClass: 'text-pink-300 bg-pink-500/12' },
  inbox: { Icon: Inbox, colorClass: 'text-zinc-200 bg-white/[0.08]' },
  target: { Icon: Target, colorClass: 'text-orange-300 bg-orange-500/12' },
  package: { Icon: Package, colorClass: 'text-amber-300 bg-amber-500/12' },
  calendar: { Icon: Calendar, colorClass: 'text-rose-300 bg-rose-500/12' },
  users: { Icon: Users, colorClass: 'text-orange-300 bg-orange-500/12' },
  deals: { Icon: BadgePercent, colorClass: 'text-emerald-300 bg-emerald-500/12' },
};

function syncNotificationTasksMirror(tasks: ScheduledTask[]): void {
  try {
    const notif = loadNotificationSettings();
    saveNotificationSettings({
      ...notif,
      tasks: tasks.map((t) => ({
        id: t.id,
        title: t.title,
        schedule: formatCadenceLabelTr(t),
        enabled: t.status === 'active',
        createdAt: t.createdAt,
      })),
    });
  } catch {
    // Non-critical mirror sync
  }
}

export function ScheduledTasksView({
  isSidebarCollapsedDesktop,
  onOpenMobileSidebar,
  onToggleDesktopSidebar,
  onRunTaskInChat,
}: ScheduledTasksViewProps) {
  const [tasks, setTasks] = useState<ScheduledTask[]>(loadScheduledTasks);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ScheduleStatusFilter>('all');
  const [sortBy, setSortBy] = useState<ScheduleSortBy>('default');

  const [isFilterMenuOpen, setIsFilterMenuOpen] = useState(false);
  const [activeFilterSubmenu, setActiveFilterSubmenu] = useState<
    'status' | 'sort' | null
  >('status');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<ScheduledTask | null>(null);
  const [selectedTemplate, setSelectedTemplate] =
    useState<ScheduledTaskTemplate | null>(null);

  const filterMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sync = () => setTasks(loadScheduledTasks());
    window.addEventListener(SCHEDULED_TASKS_UPDATED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(SCHEDULED_TASKS_UPDATED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  useEffect(() => {
    if (!isFilterMenuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!filterMenuRef.current?.contains(event.target as Node)) {
        setIsFilterMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setIsFilterMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [isFilterMenuOpen]);

  const commitTasks = (next: ScheduledTask[]) => {
    const saved = saveScheduledTasks(next);
    setTasks(saved);
    syncNotificationTasksMirror(saved);
  };

  const handleSaveModal = (draft: ScheduledTaskDraft, editingId: string | null) => {
    const now = Date.now();
    if (editingId) {
      const updatedList = tasks.map((item) => {
        if (item.id !== editingId) return item;
        const instructions = draft.instructions.trim();
        return {
          ...item,
          title: deriveTaskTitle(instructions, draft.title),
          instructions,
          repeatEnabled: draft.repeatEnabled,
          frequency: draft.frequency,
          weeklyDay: draft.weeklyDay,
          customIntervalDays: draft.customIntervalDays,
          time: draft.time,
          endCondition: draft.endCondition,
          endDate: draft.endCondition === 'on_date' ? draft.endDate : '',
          timezone: draft.timezone,
          startNewChatEachRun: draft.startNewChatEachRun,
          model: draft.model,
          reasoningLevel: draft.reasoningLevel,
          nextRunAt:
            item.status === 'active'
              ? computeNextRunTimestamp(draft, now)
              : item.nextRunAt,
          updatedAt: now,
        };
      });
      commitTasks(updatedList);
    } else {
      const created = createScheduledTaskFromDraft(draft, now);
      commitTasks([created, ...tasks]);
    }
    setIsModalOpen(false);
    setEditingTask(null);
    setSelectedTemplate(null);
  };

  const handleTogglePause = (taskId: string) => {
    const now = Date.now();
    commitTasks(
      tasks.map((task) => {
        if (task.id !== taskId) return task;
        const nextStatus = task.status === 'active' ? 'paused' : 'active';
        return {
          ...task,
          status: nextStatus,
          nextRunAt:
            nextStatus === 'active'
              ? computeNextRunTimestamp(task, now)
              : task.nextRunAt,
          updatedAt: now,
        };
      })
    );
  };

  const handleRunNow = (task: ScheduledTask) => {
    const now = Date.now();
    const nextList = tasks.map((item) => {
      if (item.id !== task.id) return item;
      const nextStatus = item.repeatEnabled ? item.status : 'completed';
      return {
        ...item,
        status: nextStatus,
        lastRunAt: now,
        runCount: item.runCount + 1,
        nextRunAt: item.repeatEnabled
          ? computeNextRunTimestamp(item, now + 60_000)
          : null,
        updatedAt: now,
      };
    });
    commitTasks(nextList);
    onRunTaskInChat(task);
  };

  const handleDeleteTask = (taskId: string) => {
    commitTasks(tasks.filter((task) => task.id !== taskId));
  };

  const openCreateEmpty = () => {
    setEditingTask(null);
    setSelectedTemplate(null);
    setIsModalOpen(true);
  };

  const openFromTemplate = (template: ScheduledTaskTemplate) => {
    setEditingTask(null);
    setSelectedTemplate(template);
    setIsModalOpen(true);
  };

  const openEditTask = (task: ScheduledTask) => {
    setSelectedTemplate(null);
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const visibleTasks = useMemo(
    () =>
      filterAndSortTasks(tasks, {
        statusFilter,
        sortBy,
        query: searchQuery,
      }),
    [tasks, statusFilter, sortBy, searchQuery]
  );

  const visibleTemplates = useMemo(
    () => filterTemplates(SCHEDULED_TASK_TEMPLATES, searchQuery),
    [searchQuery]
  );

  const hasActiveFilterOrSort = statusFilter !== 'all' || sortBy !== 'default';

  return (
    <div className="flex flex-1 flex-col min-w-0 h-full bg-black text-[#ECECEC]">
      {/* Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Menüyü aç"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/[0.08] lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          {isSidebarCollapsedDesktop && (
            <button
              type="button"
              onClick={onToggleDesktopSidebar}
              aria-label="Kenar çubuğunu aç"
              className="hidden lg:flex h-9 w-9 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/[0.08]"
            >
              <PanelLeft className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
          )}

          <h1 className="text-[18px] font-semibold tracking-tight text-white whitespace-nowrap">
            Zamanlananlar
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Filter & Sort Menu */}
          <div ref={filterMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setIsFilterMenuOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={isFilterMenuOpen}
              aria-label="Filtrele ve sırala"
              className={`relative flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                isFilterMenuOpen || hasActiveFilterOrSort
                  ? 'border-white/25 bg-[#1C1C22] text-white'
                  : 'border-white/[0.1] bg-[#0D0D10] text-zinc-300 hover:bg-white/[0.08]'
              }`}
            >
              <ListFilter className="h-4 w-4" aria-hidden="true" />
            </button>

            {isFilterMenuOpen && (
              <div
                role="menu"
                aria-label="Filtreleme ve sıralama menüsü"
                className="absolute right-0 top-full z-40 mt-2 flex flex-col sm:flex-row items-start gap-1.5"
              >
                {/* Root Filter/Sort Panel */}
                <div className="w-52 rounded-2xl border border-white/[0.12] bg-[#212126] p-1.5 shadow-[0_18px_48px_rgba(0,0,0,0.82)]">
                  <div className="px-2.5 py-1.5 text-[11.5px] font-medium text-zinc-400">
                    Filtreleme ölçütü
                  </div>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveFilterSubmenu('status')}
                    onClick={() =>
                      setActiveFilterSubmenu((prev) =>
                        prev === 'status' ? null : 'status'
                      )
                    }
                    className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-[13px] transition-colors ${
                      activeFilterSubmenu === 'status'
                        ? 'bg-[#2C2C34] text-white border border-white/[0.12]'
                        : 'text-zinc-200 hover:bg-white/[0.07]'
                    }`}
                  >
                    <span>Durum</span>
                    <ChevronRight
                      className="h-3.5 w-3.5 text-zinc-400"
                      aria-hidden="true"
                    />
                  </button>

                  <div className="my-1.5 border-t border-white/[0.08]" />

                  <button
                    type="button"
                    onMouseEnter={() => setActiveFilterSubmenu('sort')}
                    onClick={() =>
                      setActiveFilterSubmenu((prev) =>
                        prev === 'sort' ? null : 'sort'
                      )
                    }
                    className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-[13px] transition-colors ${
                      activeFilterSubmenu === 'sort'
                        ? 'bg-[#2C2C34] text-white border border-white/[0.12]'
                        : 'text-zinc-200 hover:bg-white/[0.07]'
                    }`}
                  >
                    <span>Sıralama ölçütü</span>
                    <ChevronRight
                      className="h-3.5 w-3.5 text-zinc-400"
                      aria-hidden="true"
                    />
                  </button>
                </div>

                {/* Cascading Sub-Panel */}
                {activeFilterSubmenu && (
                  <div
                    role="menu"
                    aria-label={
                      activeFilterSubmenu === 'status'
                        ? 'Durum filtresi'
                        : 'Sıralama ölçütü'
                    }
                    className="w-52 rounded-2xl border border-white/[0.12] bg-[#212126] p-1.5 shadow-[0_18px_48px_rgba(0,0,0,0.82)]"
                  >
                    {activeFilterSubmenu === 'status'
                      ? STATUS_FILTER_OPTIONS.map((opt) => {
                          const selected = statusFilter === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              role="menuitemradio"
                              aria-checked={selected}
                              onClick={() => {
                                setStatusFilter(opt.value);
                                setIsFilterMenuOpen(false);
                              }}
                              className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-[13px] text-zinc-100 hover:bg-white/[0.08] transition-colors"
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
                        })
                      : SORT_BY_OPTIONS.map((opt) => {
                          const selected = sortBy === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              role="menuitemradio"
                              aria-checked={selected}
                              onClick={() => {
                                setSortBy(opt.value);
                                setIsFilterMenuOpen(false);
                              }}
                              className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-[13px] text-zinc-100 hover:bg-white/[0.08] transition-colors"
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
            )}
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Arama"
              aria-label="Zamanlanan görevlerde ara"
              className="h-9 w-36 sm:w-52 rounded-full border border-white/[0.12] bg-[#0D0D10] pl-8 pr-7 text-[13px] text-white placeholder:text-zinc-400 focus:border-[#0285FF] focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Aramayı temizle"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* + Ekle CTA */}
          <button
            type="button"
            onClick={openCreateEmpty}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-white px-4 text-[13px] font-semibold text-black hover:bg-zinc-200 transition-colors whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Ekle</span>
          </button>

          <ProlexLaunchButton variant="header" />
          <KaliLaunchButton variant="header" />
        </div>
      </header>

      {/* Main Scrollable Area */}
      <div className="flex-1 overflow-y-auto px-4 pb-14 pt-4 sm:px-6">
        <div className="mx-auto w-full max-w-[760px] space-y-8">
          {/* Scheduled Tasks Section OR Empty Hero */}
          {tasks.length === 0 ? (
            <section
              aria-label="Görev planlama başlangıcı"
              className="flex flex-col items-center justify-center pt-4 pb-2 text-center"
            >
              <CalendarCheck2
                className="h-6 w-6 text-zinc-200"
                aria-hidden="true"
              />
              <h2 className="mt-3 text-[16px] font-semibold text-white">
                Bir görev planla
              </h2>
              <p className="mt-1 text-[12.5px] text-zinc-400">
                Vexa, devam eden görevleri senin yerine halledebilir.
              </p>
            </section>
          ) : (
            <section aria-labelledby="active-scheduled-tasks-heading">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 text-[13px]">
                  <h2
                    id="active-scheduled-tasks-heading"
                    className="font-semibold text-white"
                  >
                    Planlanmış görevlerin
                  </h2>
                  <span className="text-zinc-500" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-zinc-400 tabular-nums">
                    {visibleTasks.length} görev
                  </span>
                </div>

                {hasActiveFilterOrSort && (
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter('all');
                      setSortBy('default');
                    }}
                    className="text-[12px] text-sky-400 hover:text-sky-300 underline underline-offset-2"
                  >
                    Filtreyi temizle
                  </button>
                )}
              </div>

              {visibleTasks.length === 0 ? (
                <div className="rounded-xl border border-white/[0.08] bg-[#0B0B0E] px-5 py-7 text-center">
                  <p className="text-[13.5px] font-medium text-white">
                    Seçili filtre veya aramayla eşleşen görev bulunamadı
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter('all');
                      setSortBy('default');
                      setSearchQuery('');
                    }}
                    className="mt-3 inline-flex h-8 items-center rounded-full border border-white/[0.14] px-3.5 text-[12px] font-medium text-zinc-200 hover:bg-white/[0.06]"
                  >
                    Tüm görevleri göster
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-white/[0.08] rounded-2xl border border-white/[0.1] bg-[#0B0B0E]">
                  {visibleTasks.map((task) => {
                    const statusColor =
                      task.status === 'active'
                        ? 'text-emerald-400'
                        : task.status === 'paused'
                          ? 'text-amber-400'
                          : 'text-sky-400';

                    return (
                      <div
                        key={task.id}
                        className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="truncate text-[14px] font-medium text-white">
                              {task.title}
                            </h3>
                          </div>

                          <p className="mt-1 line-clamp-1 text-[12.5px] text-zinc-400">
                            {task.instructions}
                          </p>

                          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-zinc-400 tabular-nums">
                            <span className={`font-medium ${statusColor}`}>
                              {formatTaskStatusLabelTr(task.status)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{formatCadenceLabelTr(task)}</span>
                            <span aria-hidden="true">·</span>
                            <span>
                              Sonraki: {formatNextRunLabelTr(task.nextRunAt)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {task.model} ({formatReasoningLabelTr(task.reasoningLevel)})
                            </span>
                            {task.runCount > 0 && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{task.runCount} çalıştırma</span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleRunNow(task)}
                            aria-label={`"${task.title}" görevini şimdi çalıştır`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#16161B] px-2.5 text-[12px] font-medium text-zinc-100 hover:bg-white/[0.1] transition-colors whitespace-nowrap"
                          >
                            <Play className="h-3 w-3" aria-hidden="true" />
                            <span>Çalıştır</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleTogglePause(task.id)}
                            aria-label={
                              task.status === 'active'
                                ? `"${task.title}" görevini duraklat`
                                : `"${task.title}" görevini sürdür`
                            }
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.1] text-zinc-300 hover:bg-white/[0.08] hover:text-white transition-colors"
                          >
                            {task.status === 'active' ? (
                              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Play className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditTask(task)}
                            aria-label={`"${task.title}" görevini düzenle`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.1] text-zinc-300 hover:bg-white/[0.08] hover:text-white transition-colors"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteTask(task.id)}
                            aria-label={`"${task.title}" görevini sil`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.1] text-zinc-400 hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-300 transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* Preset Suggestion Cards Grid (2 columns on desktop) */}
          <section aria-label="Önerilen görev şablonları">
            {tasks.length > 0 && (
              <h2 className="mb-3 text-[13px] font-semibold text-zinc-300">
                Hazır görev şablonları
              </h2>
            )}

            {visibleTemplates.length === 0 ? (
              <div className="rounded-xl border border-white/[0.08] bg-[#0B0B0E] px-5 py-6 text-center text-[13px] text-zinc-400">
                &ldquo;{searchQuery}&rdquo; aramasıyla eşleşen şablon bulunamadı.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                {visibleTemplates.map((tpl) => {
                  const iconSpec = TEMPLATE_ICON_MAP[tpl.iconKey];
                  const IconComp = iconSpec.Icon;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => openFromTemplate(tpl)}
                      className="flex items-start gap-3.5 rounded-xl border border-white/[0.09] bg-[#050507] p-4 text-left hover:border-white/25 hover:bg-[#0D0D12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors"
                    >
                      <div
                        aria-hidden="true"
                        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${iconSpec.colorClass}`}
                      >
                        <IconComp className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-semibold text-white">
                          {tpl.title}
                        </div>
                        <p className="mt-1 text-[12px] leading-relaxed text-zinc-400">
                          {tpl.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>

      <ScheduleTaskModal
        isOpen={isModalOpen}
        editingTask={editingTask}
        initialTemplate={selectedTemplate}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
          setSelectedTemplate(null);
        }}
        onSave={handleSaveModal}
      />
    </div>
  );
}
