import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowUpDown,
  Brain,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  addSavedMemory,
  buildMemorySummaryHighlights,
  filterAndSortSavedMemories,
  removeSavedMemory,
  type MemorySortOrder,
  type PersonalizationSettings,
} from '../lib/personalization.ts';

export type MemoryModalMode = 'saved' | 'summary';

interface MemoryManagerModalProps {
  isOpen: boolean;
  initialMode?: MemoryModalMode;
  prefs: PersonalizationSettings;
  onChangePrefs: (next: PersonalizationSettings) => void;
  onOpenGuide: () => void;
  onOpenCustomInstructions: () => void;
  onClose: () => void;
}

const SORT_LABELS: Record<MemorySortOrder, string> = {
  newest: 'En yeni',
  oldest: 'En eski',
  alpha: 'A-Z',
};

export function MemoryManagerModal({
  isOpen,
  initialMode = 'saved',
  prefs,
  onChangePrefs,
  onOpenGuide,
  onOpenCustomInstructions,
  onClose,
}: MemoryManagerModalProps) {
  const [mode, setMode] = useState<MemoryModalMode>(initialMode);
  const [newMemory, setNewMemory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<MemorySortOrder>('newest');
  const [showAddForm, setShowAddForm] = useState(false);
  const [isOverflowOpen, setIsOverflowOpen] = useState(false);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const overflowRef = useRef<HTMLDivElement | null>(null);
  const addInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setMode(initialMode);
    setNewMemory('');
    setSearchQuery('');
    setSortOrder('newest');
    setShowAddForm(false);
    setIsOverflowOpen(false);
    setConfirmClearAll(false);
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (!isOpen) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        if (isOverflowOpen) {
          setIsOverflowOpen(false);
          return;
        }
        onClose();
      }
    };
    window.addEventListener('keydown', onEscape, true);
    return () => window.removeEventListener('keydown', onEscape, true);
  }, [isOpen, isOverflowOpen, onClose]);

  useEffect(() => {
    if (!isOverflowOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        overflowRef.current &&
        !overflowRef.current.contains(event.target as Node)
      ) {
        setIsOverflowOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOverflowOpen]);

  const filteredMemories = useMemo(
    () => filterAndSortSavedMemories(prefs.savedMemories, searchQuery, sortOrder),
    [prefs.savedMemories, searchQuery, sortOrder]
  );

  const summaryHighlights = useMemo(
    () => buildMemorySummaryHighlights(prefs),
    [prefs]
  );

  if (!isOpen) return null;

  const handleAddMemory = (event: FormEvent) => {
    event.preventDefault();
    if (!newMemory.trim()) return;
    onChangePrefs(addSavedMemory(prefs, newMemory));
    setNewMemory('');
    setShowAddForm(false);
  };

  const cycleSortOrder = () => {
    setSortOrder((prev) =>
      prev === 'newest' ? 'oldest' : prev === 'oldest' ? 'alpha' : 'newest'
    );
  };

  const openInlineAddForm = () => {
    setIsOverflowOpen(false);
    setShowAddForm(true);
    window.requestAnimationFrame(() => addInputRef.current?.focus());
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="memory-manager-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div className="flex max-h-[86vh] w-full max-w-[540px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#212124] shadow-[0_24px_80px_rgba(0,0,0,0.88)]">
        {/* Clean Header */}
        <div className="flex items-center justify-between gap-4 px-5 pt-4 pb-3">
          <h2
            id="memory-manager-title"
            className="text-[16px] font-semibold tracking-tight text-white"
          >
            {mode === 'saved' ? 'Kayıtlı bellekler' : 'Bellek özeti'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={
              mode === 'saved'
                ? 'Kayıtlı bellekler penceresini kapat'
                : 'Bellek özeti penceresini kapat'
            }
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {mode === 'saved' ? (
          <div className="flex flex-1 flex-col overflow-hidden px-5 pb-5">
            {/* Reference Legacy Upgrade Banner */}
            <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.08] bg-[#2B2B30]/80 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <p className="text-[12px] leading-relaxed text-zinc-200">
                Bu, bellek özelliğinin artık kullanılmayan eski bir sürümüdür.
                Vexa&apos;in geliştirilmiş bellek özelliği otomatik olarak
                güncel kalır; böylece daha alakalı ve faydalı yanıtlar sağlar.{' '}
                <button
                  type="button"
                  onClick={onOpenGuide}
                  className="text-zinc-100 underline underline-offset-2 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded"
                >
                  Daha fazla bilgi edin
                </button>
              </p>
              <button
                type="button"
                onClick={() => {
                  if (!prefs.memoryEnabled) {
                    onChangePrefs({ ...prefs, memoryEnabled: true });
                  }
                  setMode('summary');
                }}
                className="inline-flex h-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#35353A] px-3.5 text-[12px] font-medium text-white hover:bg-[#414147] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 transition-colors whitespace-nowrap"
              >
                Bu deneyime geri dön
              </button>
            </div>

            {/* Search Pill + Sort + Overflow Controls Row */}
            <div className="mt-4 flex items-center justify-between gap-2.5">
              <div className="relative min-w-0 flex-1 sm:max-w-[260px]">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Bellek ara"
                  aria-label="Bellek ara"
                  className="h-9 w-full rounded-full border border-white/12 bg-[#17171A] pl-9 pr-3.5 text-[13px] text-white placeholder:text-zinc-400 focus:border-white/30 focus:outline-none"
                />
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={cycleSortOrder}
                  title={`Sıralama: ${SORT_LABELS[sortOrder]}`}
                  aria-label={`Bellek sıralaması: ${SORT_LABELS[sortOrder]}`}
                  className="inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-[11.5px] text-zinc-400 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 transition-colors"
                >
                  <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">{SORT_LABELS[sortOrder]}</span>
                </button>

                <div ref={overflowRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setIsOverflowOpen((prev) => !prev)}
                    aria-expanded={isOverflowOpen}
                    aria-haspopup="menu"
                    aria-label="Bellek işlemleri menüsü"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 transition-colors"
                  >
                    <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                  </button>

                  {isOverflowOpen && (
                    <div
                      role="menu"
                      aria-label="Bellek işlemleri"
                      className="absolute right-0 top-10 z-20 min-w-[210px] rounded-xl border border-white/12 bg-[#18181B] p-1.5 shadow-2xl"
                    >
                      <button
                        type="button"
                        role="menuitem"
                        onClick={openInlineAddForm}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[12.5px] text-zinc-200 hover:bg-white/[0.08] hover:text-white transition-colors"
                      >
                        <Plus className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                        <span>Yeni bellek ekle</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setIsOverflowOpen(false);
                          setMode('summary');
                        }}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[12.5px] text-zinc-200 hover:bg-white/[0.08] hover:text-white transition-colors"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                        <span>Bellek özetini görüntüle</span>
                      </button>

                      {prefs.savedMemories.length > 0 && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setIsOverflowOpen(false);
                            setConfirmClearAll(true);
                          }}
                          className="mt-0.5 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[12.5px] text-rose-300 hover:bg-rose-500/15 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Tüm bellekleri temizle</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Inline Confirmation for Clear All */}
            {confirmClearAll && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-950/25 px-3.5 py-2.5">
                <span className="text-[12px] text-rose-200">
                  Tüm kayıtlı bellekler kalıcı olarak silinsin mi?
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(false)}
                    className="rounded-full border border-white/15 px-3 py-1 text-[11.5px] font-medium text-zinc-200 hover:bg-white/[0.08]"
                  >
                    Vazgeç
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onChangePrefs({ ...prefs, savedMemories: [] });
                      setConfirmClearAll(false);
                    }}
                    className="rounded-full bg-rose-500 px-3 py-1 text-[11.5px] font-semibold text-white hover:bg-rose-400"
                  >
                    Evet, temizle
                  </button>
                </div>
              </div>
            )}

            {/* Inline Quick-Add Memory Bar */}
            {showAddForm && (
              <form onSubmit={handleAddMemory} className="mt-3 flex items-center gap-2">
                <input
                  ref={addInputRef}
                  type="text"
                  value={newMemory}
                  onChange={(e) => setNewMemory(e.target.value)}
                  placeholder="Örn. Kuantum konularında sade analojilerle anlatımı tercih ederim"
                  aria-label="Yeni bellek bilgisi ekle"
                  className="h-9 min-w-0 flex-1 rounded-xl border border-white/15 bg-[#161619] px-3 text-[12.5px] text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex h-9 shrink-0 items-center rounded-xl bg-white px-3.5 text-[12px] font-semibold text-black hover:bg-zinc-200 transition-colors"
                >
                  Ekle
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setNewMemory('');
                  }}
                  aria-label="Bellek ekleme formunu kapat"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 text-zinc-400 hover:bg-white/[0.08] hover:text-white"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </form>
            )}

            {/* Clean Divided Memories List */}
            <div className="mt-4 flex-1 overflow-y-auto pr-1">
              {filteredMemories.length === 0 ? (
                <div className="rounded-2xl border border-white/[0.08] bg-[#18181B] px-5 py-8 text-center">
                  <p className="text-[13px] font-medium text-zinc-200">
                    {prefs.savedMemories.length === 0
                      ? 'Henüz kayıtlı bir bellek bilgisi yok'
                      : 'Aramanızla eşleşen bellek bulunamadı'}
                  </p>
                  <p className="mt-1 text-[12px] leading-relaxed text-zinc-400">
                    {prefs.savedMemories.length === 0
                      ? 'Çalışma tercihlerini veya bilimsel ilgi alanlarını buradan ekleyebilirsin.'
                      : 'Farklı bir anahtar kelime deneyebilir veya yeni bir bellek kaydı ekleyebilirsin.'}
                  </p>
                  {!showAddForm && (
                    <button
                      type="button"
                      onClick={openInlineAddForm}
                      className="mt-4 inline-flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-[#27272B] px-3.5 text-[12px] font-medium text-white hover:bg-[#323238] transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Yeni bellek ekle</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="divide-y divide-white/[0.08] border-t border-white/[0.08]">
                  {filteredMemories.map((entry) => (
                    <div
                      key={entry.id}
                      className="group flex items-start justify-between gap-3 py-3.5"
                    >
                      <p className="text-[13.5px] leading-relaxed text-zinc-100">
                        {entry.content}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          onChangePrefs(removeSavedMemory(prefs, entry.id))
                        }
                        aria-label={`Belleği sil: ${entry.content.slice(0, 28)}`}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-zinc-400 opacity-75 hover:bg-rose-500/15 hover:text-rose-400 hover:opacity-100 focus-visible:opacity-100 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Automatic Bellek Özeti View */
          <div className="flex flex-1 flex-col overflow-hidden px-5 pb-5">
            <div className="flex-1 space-y-4 overflow-y-auto">
              <div className="rounded-2xl border border-white/[0.08] bg-[#18181B] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-[13.5px] font-semibold text-white">
                    <Brain className="h-4 w-4 text-sky-400" aria-hidden="true" />
                    <span>Geliştirilmiş otomatik bellek</span>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                      prefs.memoryEnabled
                        ? 'border-sky-500/35 bg-sky-500/10 text-sky-300'
                        : 'border-white/15 bg-white/[0.04] text-zinc-400'
                    }`}
                  >
                    {prefs.memoryEnabled ? 'Etkin' : 'Kapalı'}
                  </span>
                </div>
                <p className="mt-2 text-[12.5px] leading-relaxed text-zinc-300">
                  Vexa sohbetlerinden, dosyalarından, kayıt geçmişinden ve
                  özel talimatlarından öğrendiği bağlamı otomatik olarak güncel
                  tutar.{' '}
                  <button
                    type="button"
                    onClick={onOpenGuide}
                    className="text-[#3B82F6] hover:text-[#60A5FA] hover:underline rounded"
                  >
                    Daha fazla bilgi edin
                  </button>
                </p>
              </div>

              {summaryHighlights.length > 0 ? (
                <div className="divide-y divide-white/[0.08] rounded-2xl border border-white/[0.08] bg-[#18181B]">
                  {summaryHighlights.map((item) => (
                    <div key={item.id} className="px-4 py-3">
                      <div className="text-[11.5px] font-medium text-zinc-400">
                        {item.label}
                      </div>
                      <div className="mt-0.5 text-[13px] leading-relaxed text-zinc-100">
                        {item.value}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-white/[0.08] bg-[#18181B] px-4 py-5 text-center">
                  <p className="text-[13px] text-zinc-200">
                    Henüz özetlenecek kişisel bağlam kaydı bulunmuyor.
                  </p>
                  <p className="mt-1 text-[12px] text-zinc-400">
                    Kalıcı kurallar için özel talimatları kullanabilir veya eski
                    kayıtlı belleklerini düzenleyebilirsin.
                  </p>
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-white/[0.08] pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMode('saved')}
                  className="inline-flex h-8 items-center rounded-full border border-white/15 bg-[#2A2A2F] px-3.5 text-[12px] font-medium text-white hover:bg-[#35353B] transition-colors"
                >
                  Eski kayıtlı bellekleri yönet
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCustomInstructions();
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-[#18181B] px-3.5 text-[12px] font-medium text-zinc-200 hover:bg-white/[0.08] transition-colors"
                >
                  <Pencil className="h-3 w-3" aria-hidden="true" />
                  <span>Özel talimatlar</span>
                </button>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-8 items-center rounded-full bg-white px-4 text-[12px] font-semibold text-black hover:bg-zinc-200 transition-colors"
              >
                Tamam
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
