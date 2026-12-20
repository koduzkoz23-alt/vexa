export interface TaskReminder {
  id: string;
  title: string;
  projectId?: string;
  status: 'pending' | 'completed' | 'snoozed';
  dueDate?: number;
  lastNote?: string;
  createdAt: number;
}

export const STORAGE_TASKS_REMINDERS_KEY = 'vexa_tasks_reminders_v1';

export function loadTasksReminders(): TaskReminder[] {
  try {
    const raw = localStorage.getItem(STORAGE_TASKS_REMINDERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as TaskReminder[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore
  }

  // Default initial reminder so users immediately see the smart tracking banner in action
  const defaults: TaskReminder[] = [
    {
      id: 'tr-default-1',
      title: 'FiveM sunucu script optimizasyonu ve MySQL veritabanı entegrasyonu',
      status: 'pending',
      dueDate: Date.now() + 86400000, // tomorrow
      lastNote: 'Sorgular yazıldı fakat bağlantı havuzu (pool) test edilecek.',
      createdAt: Date.now() - 3600000,
    },
  ];
  saveTasksReminders(defaults);
  return defaults;
}

export function saveTasksReminders(items: TaskReminder[]): void {
  try {
    localStorage.setItem(STORAGE_TASKS_REMINDERS_KEY, JSON.stringify(items));
  } catch {
    // Ignore
  }
}

export function addTaskReminder(title: string, projectId?: string, note?: string): TaskReminder {
  const items = loadTasksReminders();
  const newItem: TaskReminder = {
    id: `tr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: title.trim(),
    projectId,
    status: 'pending',
    dueDate: Date.now() + 86400000 * 2,
    lastNote: note?.trim() || 'Yeni eklenen akıllı takip görevi',
    createdAt: Date.now(),
  };
  const updated = [newItem, ...items];
  saveTasksReminders(updated);
  return newItem;
}

export function updateTaskReminderStatus(id: string, status: TaskReminder['status']): TaskReminder[] {
  const items = loadTasksReminders();
  const updated = items.map((item) => (item.id === id ? { ...item, status } : item));
  saveTasksReminders(updated);
  return updated;
}
