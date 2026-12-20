import { useState, useEffect } from 'react';
import { Check, Clock, Play, Sparkles, X } from 'lucide-react';
import {
  loadTasksReminders,
  updateTaskReminderStatus,
  type TaskReminder,
} from '../lib/tasksReminders.ts';

interface ProactiveReminderBannerProps {
  onContinueTask: (task: TaskReminder) => void;
}

export function ProactiveReminderBanner({ onContinueTask }: ProactiveReminderBannerProps) {
  const [tasks, setTasks] = useState<TaskReminder[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const list = loadTasksReminders().filter((t) => t.status === 'pending');
    setTasks(list);
  }, []);

  if (tasks.length === 0) return null;

  const currentTask = tasks[currentIndex] ?? tasks[0];
  if (!currentTask) return null;

  const handleComplete = () => {
    updateTaskReminderStatus(currentTask.id, 'completed');
    setTasks((prev) => prev.filter((t) => t.id !== currentTask.id));
  };

  const handleSnooze = () => {
    updateTaskReminderStatus(currentTask.id, 'snoozed');
    setTasks((prev) => prev.filter((t) => t.id !== currentTask.id));
  };

  const handleContinue = () => {
    onContinueTask(currentTask);
  };

  return (
    <aside
      aria-label="Akıllı Takip Hatırlatması"
      className="mx-auto mb-4 w-full max-w-[740px] rounded-2xl border border-cyan-500/35 bg-gradient-to-r from-cyan-950/40 via-[#121c2e] to-[#101826] p-4 shadow-[0_12px_36px_rgba(0,0,0,0.6)] backdrop-blur-md animate-fadeIn"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-inner">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-semibold text-cyan-400 uppercase tracking-wide">
                Akıllı Takip (Yarım Kalan İş)
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
                <Clock className="h-3 w-3" aria-hidden="true" />
                <span>Hatırlatma</span>
              </span>
            </div>
            <h4 className="text-[15px] font-semibold text-white leading-snug truncate">
              "{currentTask.title}"
            </h4>
            {currentTask.lastNote && (
              <p className="text-[13px] text-zinc-300 line-clamp-1">
                {currentTask.lastNote}
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleSnooze}
          aria-label="Hatırlatmayı kapat"
          className="rounded-lg p-1 text-zinc-400 hover:text-white transition-colors shrink-0"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center justify-end gap-2 pt-2.5 border-t border-cyan-500/15">
        <button
          type="button"
          onClick={handleSnooze}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-[12.5px] font-medium text-zinc-300 hover:bg-white/[0.08] hover:text-white transition-colors"
        >
          <Clock className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
          <span>Ertele</span>
        </button>

        <button
          type="button"
          onClick={handleComplete}
          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-[12.5px] font-medium text-emerald-300 hover:bg-emerald-500/20 transition-colors"
        >
          <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          <span>Tamamlandı</span>
        </button>

        <button
          type="button"
          onClick={handleContinue}
          className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-4 py-1.5 text-[12.5px] font-semibold text-white shadow-lg shadow-cyan-600/30 hover:bg-cyan-500 transition-colors"
        >
          <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
          <span>Devam Et</span>
        </button>
      </div>
    </aside>
  );
}
