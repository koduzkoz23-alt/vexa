import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Pencil,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  SEND_MESSAGE_KEY_OPTIONS,
  SHORTCUT_FILTER_TABS,
  clearConflictingBindings,
  createDefaultKeyboardShortcutsState,
  filterKeyboardShortcutSections,
  findShortcutConflicts,
  formatShortcutFromKeyEvent,
  hasCustomKeyboardShortcuts,
  loadKeyboardShortcutsState,
  removeShortcutBinding,
  saveKeyboardShortcutsState,
  setShortcutBinding,
  type KeyboardShortcutsState,
  type SendMessageKeyMode,
  type ShortcutConflict,
  type ShortcutFilterTabId,
} from '../lib/keyboardShortcuts.ts';

interface EditingTarget {
  shortcutId: string;
  bindingIndex: number;
  label: string;
}

interface PendingConflict {
  shortcutId: string;
  bindingIndex: number;
  combo: string;
  conflicts: ShortcutConflict[];
}

export function KeyboardSettingsPanel() {
  const [shortcutsState, setShortcutsState] = useState<KeyboardShortcutsState>(
    loadKeyboardShortcutsState
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<ShortcutFilterTabId>('all');
  const [isSendMenuOpen, setIsSendMenuOpen] = useState(false);
  const [editingTarget, setEditingTarget] = useState<EditingTarget | null>(null);
  const [pendingConflict, setPendingConflict] = useState<PendingConflict | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const sendMenuRef = useRef<HTMLDivElement | null>(null);
  const statusTimerRef = useRef<number | null>(null);

  const pushStatus = (msg: string) => {
    setStatusMessage(msg);
    if (statusTimerRef.current) {
      window.clearTimeout(statusTimerRef.current);
    }
    statusTimerRef.current = window.setTimeout(() => {
      setStatusMessage(null);
    }, 2600);
  };

  useEffect(() => {
    return () => {
      if (statusTimerRef.current) {
        window.clearTimeout(statusTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    saveKeyboardShortcutsState(shortcutsState);
  }, [shortcutsState]);

  useEffect(() => {
    if (!isSendMenuOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        sendMenuRef.current &&
        !sendMenuRef.current.contains(event.target as Node)
      ) {
        setIsSendMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setIsSendMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEscape, true);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEscape, true);
    };
  }, [isSendMenuOpen]);

  useEffect(() => {
    if (!editingTarget) return;

    const handleCaptureKeyDown = (event: KeyboardEvent) => {
      event.preventDefault();
      event.stopPropagation();

      if (
        event.key === 'Escape' &&
        !event.ctrlKey &&
        !event.altKey &&
        !event.shiftKey &&
        !event.metaKey
      ) {
        setEditingTarget(null);
        return;
      }

      const formatted = formatShortcutFromKeyEvent(event);
      if (!formatted) {
        return;
      }

      const conflicts = findShortcutConflicts(
        formatted,
        shortcutsState.bindingsById,
        editingTarget.shortcutId
      );

      if (conflicts.length > 0) {
        setPendingConflict({
          shortcutId: editingTarget.shortcutId,
          bindingIndex: editingTarget.bindingIndex,
          combo: formatted,
          conflicts,
        });
        setEditingTarget(null);
        return;
      }

      setShortcutsState((prev) =>
        setShortcutBinding(
          prev,
          editingTarget.shortcutId,
          editingTarget.bindingIndex,
          formatted
        )
      );
      setEditingTarget(null);
      setPendingConflict(null);
      pushStatus(`"${editingTarget.label}" kısayolu ${formatted} olarak güncellendi.`);
    };

    window.addEventListener('keydown', handleCaptureKeyDown, true);
    return () => {
      window.removeEventListener('keydown', handleCaptureKeyDown, true);
    };
  }, [editingTarget, shortcutsState.bindingsById]);

  const isCustomized = useMemo(
    () => hasCustomKeyboardShortcuts(shortcutsState),
    [shortcutsState]
  );

  const visibleSections = useMemo(
    () =>
      filterKeyboardShortcutSections(
        activeTab,
        searchQuery,
        shortcutsState.bindingsById
      ),
    [activeTab, searchQuery, shortcutsState.bindingsById]
  );

  const currentSendOption =
    SEND_MESSAGE_KEY_OPTIONS.find(
      (opt) => opt.value === shortcutsState.sendMessageKey
    ) ?? SEND_MESSAGE_KEY_OPTIONS[0];

  const handleSelectSendMode = (mode: SendMessageKeyMode) => {
    setShortcutsState((prev) => ({
      ...prev,
      sendMessageKey: mode,
    }));
    setIsSendMenuOpen(false);
    const chosen = SEND_MESSAGE_KEY_OPTIONS.find((o) => o.value === mode);
    if (chosen) {
      pushStatus(`Mesaj gönderme tuşu "${chosen.shortLabel}" olarak ayarlandı.`);
    }
  };

  const handleRemoveBinding = (
    shortcutId: string,
    bindingIndex: number,
    label: string
  ) => {
    setPendingConflict(null);
    setEditingTarget(null);
    setShortcutsState((prev) =>
      removeShortcutBinding(prev, shortcutId, bindingIndex)
    );
    pushStatus(`"${label}" kısayolu temizlendi.`);
  };

  const handleResolveConflictReplace = () => {
    if (!pendingConflict) return;
    setShortcutsState((prev) => {
      const cleared = clearConflictingBindings(
        prev,
        pendingConflict.combo,
        pendingConflict.shortcutId
      );
      return setShortcutBinding(
        cleared,
        pendingConflict.shortcutId,
        pendingConflict.bindingIndex,
        pendingConflict.combo
      );
    });
    pushStatus(`Kısayol ${pendingConflict.combo} olarak atandı.`);
    setPendingConflict(null);
  };

  const handleResetDefaults = () => {
    setEditingTarget(null);
    setPendingConflict(null);
    setShortcutsState(createDefaultKeyboardShortcutsState());
    pushStatus('Tüm kısayollar varsayılan ayarlara sıfırlandı.');
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold tracking-tight text-white">
            Klavye
          </h1>
          <p className="mt-1 text-[13px] text-zinc-400">
            Klavye kısayollarını gözden geçir ve değiştir
          </p>
        </div>

        {statusMessage && (
          <div
            role="status"
            aria-live="polite"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#121215] px-3 py-1 text-[12px] text-zinc-200"
          >
            <Check className="h-3.5 w-3.5 text-blue-400 shrink-0" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        )}
      </div>

      {/* Search Bar */}
      <div className="mt-6">
        <div className="relative flex h-10 items-center rounded-full border border-white/15 bg-[#0A0A0D] px-3.5 focus-within:border-white/30 transition-colors">
          <Search className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Kısayolları ara"
            aria-label="Kısayolları ara"
            className="ml-2.5 w-full bg-transparent text-[13px] text-white placeholder:text-zinc-500 focus:outline-none"
          />

          <div className="ml-2 flex items-center gap-1.5 shrink-0">
            {searchQuery.trim().length > 0 && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Aramayı temizle"
                className="flex h-6 w-6 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={handleResetDefaults}
              aria-label="Varsayılan kısayollara sıfırla"
              title="Varsayılan kısayollara sıfırla"
              className={`flex h-6 w-6 items-center justify-center rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                isCustomized
                  ? 'border-white/30 bg-white/10 text-white hover:bg-white/20'
                  : 'border-white/15 bg-transparent text-zinc-400 hover:bg-white/[0.08] hover:text-white'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          className="mt-3 flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Kısayol kategorileri"
        >
          {SHORTCUT_FILTER_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[32px] whitespace-nowrap shrink-0 rounded-full px-3 py-1 text-[12px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  isActive
                    ? 'bg-white text-black'
                    : 'border border-white/10 bg-[#121215] text-zinc-300 hover:bg-white/[0.08] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sections */}
      {visibleSections.length === 0 ? (
        <div className="mt-8 border-t border-white/[0.08] pt-8 text-center">
          <p className="text-[13px] font-medium text-zinc-200">
            Aramanızla eşleşen kısayol bulunamadı
          </p>
          <p className="mt-1 text-[12px] text-zinc-400">
            Farklı bir anahtar kelime deneyin veya tüm kategorilere geri dönün.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setActiveTab('all');
            }}
            className="mt-4 inline-flex h-8 items-center rounded-full border border-white/15 bg-[#121215] px-4 text-[12px] font-medium text-white hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
          >
            Filtreleri temizle
          </button>
        </div>
      ) : (
        <div className="mt-7 space-y-8">
          {visibleSections.map((section) => (
            <section key={section.id} aria-labelledby={`shortcut-cat-${section.id}`}>
              <h2
                id={`shortcut-cat-${section.id}`}
                className="mb-2.5 text-[14px] font-semibold text-white"
              >
                {section.label}
              </h2>

              <div className="divide-y divide-white/[0.07] border-t border-white/[0.08]">
                {section.includeSendMessageRow && (
                  <div className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium text-white">
                        Mesaj gönder
                      </p>
                      <p className="mt-0.5 text-[12px] leading-relaxed text-zinc-400">
                        Enter'ın ne zaman prompt göndereceğini veya yeni satır ekleyeceğini seç
                      </p>
                    </div>

                    <div
                      ref={sendMenuRef}
                      className="relative flex justify-start sm:w-[240px] sm:shrink-0 sm:justify-end"
                    >
                      <button
                        type="button"
                        onClick={() => setIsSendMenuOpen((prev) => !prev)}
                        aria-haspopup="menu"
                        aria-expanded={isSendMenuOpen}
                        aria-label="Mesaj gönderme tuşunu seç"
                        className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-[#121215] px-3.5 text-[12px] font-medium text-white hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>{currentSendOption.shortLabel}</span>
                        <ChevronDown className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                      </button>

                      {isSendMenuOpen && (
                        <div
                          role="menu"
                          aria-label="Mesaj gönderme seçenekleri"
                          className="absolute left-0 top-full z-30 mt-2 w-64 rounded-2xl border border-white/15 bg-[#16161A] p-1.5 shadow-2xl sm:left-auto sm:right-0"
                        >
                          {SEND_MESSAGE_KEY_OPTIONS.map((option) => {
                            const selected =
                              shortcutsState.sendMessageKey === option.value;
                            return (
                              <button
                                key={option.value}
                                type="button"
                                role="menuitemradio"
                                aria-checked={selected}
                                onClick={() => handleSelectSendMode(option.value)}
                                className="flex w-full items-start justify-between gap-3 rounded-xl px-3 py-2 text-left hover:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
                              >
                                <div className="min-w-0">
                                  <p className="text-[13px] font-medium text-white">
                                    {option.label}
                                  </p>
                                  <p className="mt-0.5 text-[11px] leading-snug text-zinc-400">
                                    {option.description}
                                  </p>
                                </div>
                                {selected && (
                                  <Check
                                    className="mt-0.5 h-4 w-4 shrink-0 text-white"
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
                )}

                {section.items.map((item) => {
                  const bindings = shortcutsState.bindingsById[item.id] ?? [];
                  const hasConflictHere =
                    pendingConflict && pendingConflict.shortcutId === item.id;
                  const isEditingNew =
                    editingTarget &&
                    editingTarget.shortcutId === item.id &&
                    editingTarget.bindingIndex === 0 &&
                    bindings.length === 0;

                  return (
                    <div key={item.id} className="py-3.5">
                      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] font-medium text-white">
                            {item.label}
                          </p>
                          <p className="mt-0.5 text-[12px] leading-relaxed text-zinc-400">
                            {item.description}
                          </p>
                        </div>

                        <div className="flex flex-col gap-1.5 sm:w-[240px] sm:shrink-0">
                          {bindings.length === 0 ? (
                            <div className="flex items-center justify-between gap-2">
                              {isEditingNew ? (
                                <div className="flex items-center gap-1.5">
                                  <span
                                    role="status"
                                    className="inline-flex items-center rounded-md border border-blue-500/70 bg-blue-500/15 px-2.5 py-1 text-[11px] font-medium text-blue-200 whitespace-nowrap"
                                  >
                                    Tuşlara basın...
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setEditingTarget(null)}
                                    aria-label="Kısayol düzenlemeyi iptal et"
                                    className="flex h-6 w-6 items-center justify-center rounded-md text-zinc-400 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                  >
                                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center gap-2">
                                  <span className="text-[12px] text-zinc-400">
                                    Atanmadı
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setPendingConflict(null);
                                      setEditingTarget({
                                        shortcutId: item.id,
                                        bindingIndex: 0,
                                        label: item.label,
                                      });
                                    }}
                                    aria-label={`${item.label} için kısayol ata`}
                                    title="Kısayol ata"
                                    className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
                                  >
                                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                </div>
                              )}
                              <span className="w-7 shrink-0" aria-hidden="true" />
                            </div>
                          ) : (
                            bindings.map((combo, idx) => {
                              const isEditingSlot =
                                editingTarget &&
                                editingTarget.shortcutId === item.id &&
                                editingTarget.bindingIndex === idx;

                              return (
                                <div
                                  key={`${item.id}-${idx}-${combo}`}
                                  className="flex items-center justify-between gap-2"
                                >
                                  {isEditingSlot ? (
                                    <div className="flex items-center gap-1.5">
                                      <span
                                        role="status"
                                        className="inline-flex items-center rounded-md border border-blue-500/70 bg-blue-500/15 px-2.5 py-1 text-[11px] font-medium text-blue-200 whitespace-nowrap"
                                      >
                                        Tuşlara basın...
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => setEditingTarget(null)}
                                        aria-label="Kısayol düzenlemeyi iptal et"
                                        className="flex h-6 w-6 items-center justify-center rounded-md text-zinc-400 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                      >
                                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-2 min-w-0">
                                      <kbd className="inline-flex min-h-[24px] items-center rounded-md border border-white/10 bg-[#18181C] px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-200 tabular-nums whitespace-nowrap">
                                        {combo}
                                      </kbd>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setPendingConflict(null);
                                          setEditingTarget({
                                            shortcutId: item.id,
                                            bindingIndex: idx,
                                            label: item.label,
                                          });
                                        }}
                                        aria-label={`${item.label} (${combo}) kısayolunu düzenle`}
                                        title="Kısayolu düzenle"
                                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-zinc-400 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
                                      >
                                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                      </button>
                                    </div>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleRemoveBinding(item.id, idx, item.label)
                                    }
                                    aria-label={`${item.label} (${combo}) kısayolunu kaldır`}
                                    title="Kısayolu kaldır"
                                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-zinc-400 hover:bg-white/[0.08] hover:text-rose-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>

                      {hasConflictHere && pendingConflict && (
                        <div
                          role="alert"
                          className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[12px] text-amber-200"
                        >
                          <span>
                            <strong className="font-mono font-semibold text-white">
                              {pendingConflict.combo}
                            </strong>{' '}
                            zaten &ldquo;{pendingConflict.conflicts[0].label}&rdquo; için atanmış.
                          </span>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => setPendingConflict(null)}
                              className="rounded-full border border-white/15 bg-transparent px-3 py-1 text-[11px] font-medium text-zinc-200 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                            >
                              İptal
                            </button>
                            <button
                              type="button"
                              onClick={handleResolveConflictReplace}
                              className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-black hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                            >
                              Değiştir
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
