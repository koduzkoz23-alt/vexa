import { useEffect, useRef, useState } from 'react';
import {
  Check,
  FileText,
  Folder,
  ListTodo,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { ProjectWorkspaceMeta } from '../lib/projectWorkspace.ts';

interface ProjectModalProps {
  isOpen: boolean;
  projectId: string | null;
  projectName: string;
  projectMeta: ProjectWorkspaceMeta | undefined;
  onClose: () => void;
  onSaveProjectMeta: (meta: ProjectWorkspaceMeta) => void;
}

export function ProjectModal({
  isOpen,
  projectId,
  projectName,
  projectMeta,
  onClose,
  onSaveProjectMeta,
}: ProjectModalProps) {
  const [instructions, setInstructions] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [tasks, setTasks] = useState<ProjectWorkspaceMeta['tasks']>([]);
  const [files, setFiles] = useState<NonNullable<ProjectWorkspaceMeta['files']>>([]);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen || !projectId) return;
    setInstructions(projectMeta?.customInstructions ?? '');
    setTasks(projectMeta?.tasks ?? [
      { id: 't-1', projectId, title: 'Proje mimarisini ve gereksinimleri tanımla', completed: true, createdAt: Date.now() },
      { id: 't-2', projectId, title: 'İlk kod bloklarını ve bileşenleri test et', completed: false, createdAt: Date.now() },
      { id: 't-3', projectId, title: 'Dokümantasyon ve dışa aktarım kontrollerini yap', completed: false, createdAt: Date.now() },
    ]);
    setFiles(projectMeta?.files ?? []);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, projectId, projectMeta]);

  if (!isOpen || !projectId) return null;

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTaskTitle.trim();
    if (!title) return;
    const newTask = {
      id: `task-${Date.now()}`,
      projectId,
      title,
      completed: false,
      createdAt: Date.now(),
    };
    setTasks((prev) => [...(prev ?? []), newTask]);
    setNewTaskTitle('');
  };

  const handleToggleTask = (taskId: string) => {
    setTasks((prev) =>
      (prev ?? []).map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks((prev) => (prev ?? []).filter((t) => t.id !== taskId));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploaded = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (!uploaded.length) return;

    for (const f of uploaded) {
      const textContent = await f.text().catch(() => '');
      const newFile = {
        id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: f.name,
        content: textContent.slice(0, 30000),
      };
      setFiles((prev) => [...prev, newFile]);
    }
  };

  const handleDeleteFile = (fileId: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  const handleSave = () => {
    onSaveProjectMeta({
      id: projectId,
      name: projectName,
      customInstructions: instructions,
      files,
      tasks,
      createdAt: projectMeta?.createdAt ?? Date.now(),
    });
    onClose();
  };

  const completedCount = tasks?.filter((t) => t.completed).length ?? 0;
  const totalCount = tasks?.length ?? 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        className="relative z-10 flex max-h-[90vh] w-full max-w-[680px] flex-col rounded-3xl border border-white/10 bg-[#161619] p-6 shadow-2xl overflow-y-auto"
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-400">
              <Folder className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="project-modal-title"
                className="font-display text-lg font-semibold text-white"
              >
                {projectName} · Proje Çalışma Alanı
              </h2>
              <p className="text-[12.5px] text-zinc-400">
                Ortak hafıza, özel talimatlar, yüklenen dosyalar ve yapılacaklar listesi.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Pencereyi kapat"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-6">
          {/* Custom Instructions */}
          <section className="space-y-2">
            <label htmlFor="project-instructions" className="block text-[13.5px] font-medium text-zinc-200">
              Özel Proje Talimatları (Ortak Hafıza)
            </label>
            <p className="text-[12px] text-zinc-400">
              Bu projede başlatılan tüm sohbetlerde asistan bu talimatları otomatik olarak dikkate alır.
            </p>
            <textarea
              id="project-instructions"
              rows={3}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Örn: Bu projede TypeScript, Tailwind CSS ve Vexa mimari standartlarına uyulmalıdır..."
              className="w-full rounded-2xl border border-white/10 bg-[#101013] p-3 text-[13.5px] text-zinc-100 placeholder:text-zinc-600 focus:border-white/25 focus:outline-none resize-none"
            />
          </section>

          {/* Tasks / Reminders (tasks_reminders) */}
          <section className="space-y-3 rounded-2xl border border-white/10 bg-[#111115] p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ListTodo className="h-4 w-4 text-sky-400" aria-hidden="true" />
                <span className="text-[13.5px] font-medium text-white">
                  Yapılacaklar / Kalan İşler ({completedCount}/{totalCount})
                </span>
              </div>
              <span className="text-[11.5px] font-mono text-zinc-400">
                {totalCount - completedCount} adım kaldı
              </span>
            </div>

            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
              {tasks?.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-black/30 px-3 py-2 border border-white/[0.05]"
                >
                  <button
                    type="button"
                    onClick={() => handleToggleTask(t.id)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left text-[13px]"
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded transition-colors ${
                        t.completed ? 'bg-blue-600 text-white' : 'border border-zinc-600 bg-transparent'
                      }`}
                    >
                      {t.completed && <Check className="h-3 w-3 stroke-[3]" />}
                    </span>
                    <span className={`truncate ${t.completed ? 'line-through text-zinc-500' : 'text-zinc-200'}`}>
                      {t.title}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteTask(t.id)}
                    className="text-zinc-500 hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddTask} className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Yeni yapılacak görev ekle..."
                className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#17171B] px-3 py-2 text-[12.5px] text-white placeholder:text-zinc-500 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-black hover:bg-zinc-200 transition-colors shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Ekle</span>
              </button>
            </form>
          </section>

          {/* Project Files */}
          <section className="space-y-2">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleFileUpload}
              className="hidden"
            />
            <div className="flex items-center justify-between">
              <span className="text-[13.5px] font-medium text-zinc-200">
                Projeye Özel Dosyalar ({files.length})
              </span>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Dosya Yükle</span>
              </button>
            </div>

            {files.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {files.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#101013] p-2.5"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="h-4 w-4 text-cyan-400 shrink-0" />
                      <span className="truncate text-xs font-medium text-zinc-200">{file.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteFile(file.id)}
                      className="text-zinc-500 hover:text-rose-400 transition-colors"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3 border-t border-white/[0.08] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-[13px] font-medium text-zinc-300 hover:bg-white/10 transition-colors"
          >
            İptal
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-5 py-2 text-[13px] font-semibold text-black hover:bg-zinc-200 transition-colors"
          >
            <Sparkles className="h-4 w-4" />
            <span>Kaydet ve Uygula</span>
          </button>
        </div>
      </div>
    </div>
  );
}
