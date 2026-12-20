import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CalendarClock, Check, ChevronDown, Plus, Trash2, X } from 'lucide-react';
import {
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_CHANNEL_LABELS,
  addScheduledTask,
  formatNotificationChannelsLabel,
  removeScheduledTask,
  toggleNotificationChannel,
  toggleScheduledTask,
  type NotificationCategorySpec,
  type NotificationChannel,
  type NotificationSettings,
} from '../lib/notificationsSettings.ts';

interface NotificationsSettingsPanelProps {
  prefs: NotificationSettings;
  onChangePrefs: (next: NotificationSettings) => void;
}

const TASK_SCHEDULE_PRESETS = ['Her gün 09:00', 'Haftalık (Pazartesi)', 'Aylık'];

function NotificationChannelMenu({
  spec,
  selectedChannels,
  isOpen,
  onToggleOpen,
  onClose,
  onToggleChannel,
}: {
  spec: NotificationCategorySpec;
  selectedChannels: NotificationChannel[];
  isOpen: boolean;
  onToggleOpen: () => void;
  onClose: () => void;
  onToggleChannel: (channel: NotificationChannel) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [openUpward, setOpenUpward] = useState(false);

  const labelText = formatNotificationChannelsLabel(selectedChannels);

  useEffect(() => {
    if (!isOpen) return;

    const triggerEl = triggerRef.current;
    if (triggerEl) {
      const rect = triggerEl.getBoundingClientRect();
      const estimatedMenuHeight = spec.supportedChannels.length * 42 + 16;
      const spaceBelow = window.innerHeight - rect.bottom;
      setOpenUpward(spaceBelow < estimatedMenuHeight && rect.top > estimatedMenuHeight);
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        onClose();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onClose();
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [isOpen, onClose, spec.supportedChannels.length]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        ref={triggerRef}
        id={`notif-channel-${spec.id}`}
        type="button"
        aria-label={`${spec.title} bildirim kanalları`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={onToggleOpen}
        className={`inline-flex h-8 shrink-0 items-center gap-2 rounded-full border pl-3.5 pr-3 text-[12.5px] font-medium text-white transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] ${
          isOpen
            ? 'border-white/30 bg-[#1B1B20]'
            : 'border-white/15 bg-[#121215] hover:bg-[#19191E]'
        }`}
      >
        <span>{labelText}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-zinc-400 transition-transform duration-100 ${
            isOpen ? 'rotate-180 text-zinc-200' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-label={`${spec.title} seçenekleri`}
          className={`absolute right-0 z-40 w-[192px] rounded-2xl border border-white/12 bg-[#212126] p-1.5 shadow-[0_20px_48px_rgba(0,0,0,0.78)] ${
            openUpward ? 'bottom-full mb-2' : 'top-full mt-2'
          }`}
        >
          {spec.supportedChannels.map((channel) => {
            const checked = selectedChannels.includes(channel);
            return (
              <button
                key={channel}
                type="button"
                role="menuitemcheckbox"
                aria-checked={checked}
                onClick={() => onToggleChannel(channel)}
                className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-[13px] font-medium text-zinc-100 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:bg-white/[0.1] transition-colors"
              >
                <span>{NOTIFICATION_CHANNEL_LABELS[channel]}</span>
                {checked && (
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
  );
}

function NotificationTasksModal({
  isOpen,
  prefs,
  onChangePrefs,
  onClose,
}: {
  isOpen: boolean;
  prefs: NotificationSettings;
  onChangePrefs: (next: NotificationSettings) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState('');
  const [schedule, setSchedule] = useState(TASK_SCHEDULE_PRESETS[0]);

  useEffect(() => {
    if (!isOpen) return;
    setTitle('');
    setSchedule(TASK_SCHEDULE_PRESETS[0]);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return;
    onChangePrefs(addScheduledTask(prefs, title, schedule));
    setTitle('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="notifications-tasks-title"
        className="relative z-10 flex max-h-[82vh] w-full max-w-[540px] flex-col rounded-2xl border border-white/12 bg-[#1E1E22] p-5 text-zinc-100 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="notifications-tasks-title"
              className="text-[16px] font-semibold text-white"
            >
              Görevleri yönet
            </h2>
            <p className="mt-1 text-[12.5px] text-zinc-400">
              Vexa&apos;in senin için zamanladığı görevleri görüntüle veya
              yeni bir görev ekle.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Görev yönetimini kapat"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="notif-task-title-input" className="sr-only">
              Görev adı
            </label>
            <input
              id="notif-task-title-input"
              type="text"
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Örn. Günlük kozmoloji özeti hazırla"
              className="h-9 min-w-[200px] flex-1 rounded-lg border border-white/15 bg-[#161619] px-3 text-[12.5px] text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none"
            />
            <label htmlFor="notif-task-schedule-select" className="sr-only">
              Sıklık
            </label>
            <select
              id="notif-task-schedule-select"
              value={schedule}
              onChange={(e) => setSchedule(e.target.value)}
              className="h-9 rounded-lg border border-white/15 bg-[#161619] px-2.5 text-[12px] text-zinc-200 focus:border-[#0285FF] focus:outline-none"
            >
              {TASK_SCHEDULE_PRESETS.map((preset) => (
                <option key={preset} value={preset}>
                  {preset}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={!title.trim()}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-white px-3.5 text-[12px] font-semibold text-black hover:bg-zinc-200 disabled:opacity-40 transition-colors whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ekle</span>
            </button>
          </div>
        </form>

        <div className="mt-4 flex-1 overflow-y-auto rounded-xl border border-white/[0.06] bg-[#0D0D10]">
          {prefs.tasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
              <CalendarClock
                className="h-5 w-5 text-zinc-500 mb-2"
                aria-hidden="true"
              />
              <p className="text-[13px] font-medium text-white">
                Henüz zamanlanmış görev yok
              </p>
              <p className="mt-1 text-[12px] text-zinc-400">
                Eklediğin görevler tamamlandığında seçtiğin kanallardan bildirim
                alırsın.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {prefs.tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-3"
                >
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-medium text-white">
                      {task.title}
                    </div>
                    <div className="mt-0.5 text-[11.5px] text-zinc-400">
                      {task.schedule}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={task.enabled}
                      aria-label={`"${task.title}" görevini ${task.enabled ? 'duraklat' : 'etkinleştir'}`}
                      onClick={() => onChangePrefs(toggleScheduledTask(prefs, task.id))}
                      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                        task.enabled ? 'bg-[#0285FF]' : 'bg-[#27272A]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                          task.enabled ? 'translate-x-[18px]' : 'translate-x-[2px]'
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangePrefs(removeScheduledTask(prefs, task.id))}
                      aria-label={`"${task.title}" görevini sil`}
                      className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-rose-400 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 items-center justify-center rounded-full border border-white/15 bg-[#26262B] px-4 text-[12.5px] font-medium text-white hover:bg-[#303036] transition-colors"
          >
            Kapat
          </button>
        </div>
      </div>
    </div>
  );
}

export function NotificationsSettingsPanel({
  prefs,
  onChangePrefs,
}: NotificationsSettingsPanelProps) {
  const [openMenuId, setOpenMenuId] = useState<NotificationCategorySpec['id'] | null>(
    null
  );
  const [isTasksModalOpen, setIsTasksModalOpen] = useState(false);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-[20px] font-semibold tracking-tight text-white">
          Bildirimler
        </h1>
        <p className="mt-1 text-[13px] text-zinc-400">
          Hangi bildirimleri alacağını ve bunları nasıl alacağını seç
        </p>
      </div>

      <section aria-labelledby="notifications-group-heading">
        <h2
          id="notifications-group-heading"
          className="text-[13.5px] font-semibold text-white mb-3"
        >
          Vexa bildirimleri
        </h2>

        <div className="divide-y divide-white/[0.08] border-t border-white/[0.08]">
          {NOTIFICATION_CATEGORIES.map((spec) => {
            const selectedChannels = prefs.channels[spec.id] ?? spec.defaultChannels;
            return (
              <div
                key={spec.id}
                className="flex items-center justify-between gap-6 py-4"
              >
                <div className="min-w-0">
                  <div className="text-[13.5px] font-medium text-white">
                    {spec.title}
                  </div>
                  <p className="mt-0.5 text-[12px] leading-relaxed text-zinc-400">
                    {spec.description}
                  </p>
                  {spec.hasManageTasksLink && (
                    <button
                      type="button"
                      onClick={() => setIsTasksModalOpen(true)}
                      className="mt-1 inline-block text-[12px] text-zinc-300 underline underline-offset-2 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] rounded"
                    >
                      Görevleri yönet
                    </button>
                  )}
                </div>

                <NotificationChannelMenu
                  spec={spec}
                  selectedChannels={selectedChannels}
                  isOpen={openMenuId === spec.id}
                  onToggleOpen={() =>
                    setOpenMenuId((cur) => (cur === spec.id ? null : spec.id))
                  }
                  onClose={() => setOpenMenuId(null)}
                  onToggleChannel={(channel) =>
                    onChangePrefs(toggleNotificationChannel(prefs, spec.id, channel))
                  }
                />
              </div>
            );
          })}
        </div>
      </section>

      <NotificationTasksModal
        isOpen={isTasksModalOpen}
        prefs={prefs}
        onChangePrefs={onChangePrefs}
        onClose={() => setIsTasksModalOpen(false)}
      />
    </div>
  );
}
