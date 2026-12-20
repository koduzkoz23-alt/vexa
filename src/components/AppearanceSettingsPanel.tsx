import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  X,
} from 'lucide-react';
import {
  ACCENT_OPTIONS,
  CODEX_THEME_PRESETS,
  PRIMARY_THEME_PRESET,
  applyThemePresetToSettings,
  getActivePalette,
  getThemePresetById,
  normalizeHexColor,
  parseImportedThemeJson,
  resolveAccentColor,
  serializeThemeConfig,
  toggleSeparateLightDark,
  updateActivePalette,
  type AppearanceSettings,
  type ColorMode,
  type DiffMarkersMode,
  type ReduceMotionMode,
} from '../lib/appearanceSettings.ts';

interface AppearanceSettingsPanelProps {
  prefs: AppearanceSettings;
  onChangePrefs: (next: AppearanceSettings) => void;
}

function ColorModeThumbnail({
  mode,
  selected,
  label,
  onSelect,
}: {
  mode: ColorMode;
  selected: boolean;
  label: string;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={`Renk modu: ${label}`}
      aria-pressed={selected}
      title={label}
      className={`group relative h-[38px] w-[56px] shrink-0 overflow-hidden rounded-[9px] border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] ${
        selected
          ? 'border-[#0285FF] ring-2 ring-[#0285FF]/35'
          : 'border-white/15 hover:border-white/35'
      }`}
    >
      {mode === 'system' ? (
        <div className="flex h-full w-full">
          <div className="w-1/2 bg-[#F4F4F5] p-1.5 flex flex-col justify-between">
            <div className="h-1 w-4 rounded-full bg-zinc-400/70" />
            <div className="space-y-1">
              <div className="h-1 w-full rounded-full bg-blue-500/80" />
              <div className="h-1 w-3/4 rounded-full bg-zinc-400/70" />
            </div>
          </div>
          <div className="w-1/2 bg-[#0B0B0D] p-1.5 flex flex-col justify-between">
            <div className="h-1 w-4 rounded-full bg-zinc-600" />
            <div className="space-y-1">
              <div className="h-1 w-full rounded-full bg-sky-400/80" />
              <div className="h-1 w-3/4 rounded-full bg-zinc-700" />
            </div>
          </div>
        </div>
      ) : mode === 'light' ? (
        <div className="h-full w-full bg-[#F8FAFC] p-1.5 flex flex-col justify-between">
          <div className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-zinc-300" />
            <div className="h-1 w-6 rounded-full bg-zinc-300" />
          </div>
          <div className="space-y-1">
            <div className="h-1 w-8 rounded-full bg-blue-500/85" />
            <div className="h-1 w-6 rounded-full bg-zinc-300" />
          </div>
        </div>
      ) : (
        <div className="h-full w-full bg-[#09090B] p-1.5 flex flex-col justify-between">
          <div className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-zinc-700" />
            <div className="h-1 w-6 rounded-full bg-zinc-700" />
          </div>
          <div className="space-y-1">
            <div className="h-1 w-8 rounded-full bg-sky-400/85" />
            <div className="h-1 w-6 rounded-full bg-zinc-700" />
          </div>
        </div>
      )}
    </button>
  );
}

function HexColorChipControl({
  id,
  label,
  value,
  isOpen,
  onToggleOpen,
  onClose,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  isOpen: boolean;
  onToggleOpen: () => void;
  onClose: () => void;
  onChange: (nextHex: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [draftHex, setDraftHex] = useState(value);

  useEffect(() => {
    setDraftHex(value);
  }, [value]);

  useEffect(() => {
    if (!isOpen) return;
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
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [isOpen, onClose]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        id={id}
        type="button"
        aria-label={`${label}: ${value}`}
        aria-expanded={isOpen}
        onClick={onToggleOpen}
        className="inline-flex h-8 min-w-[106px] items-center gap-2 rounded-full border border-white/15 bg-[#121215] px-3 text-[12px] font-mono tabular-nums text-white hover:bg-[#19191E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors"
      >
        <span
          className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/25"
          style={{ backgroundColor: value }}
          aria-hidden="true"
        />
        <span>{value}</span>
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label={`${label} renk seçici`}
          className="absolute right-0 top-full z-40 mt-2 w-[216px] rounded-2xl border border-white/12 bg-[#212126] p-3 shadow-[0_20px_48px_rgba(0,0,0,0.78)]"
        >
          <div className="flex items-center gap-2.5">
            <label htmlFor={`${id}-native`} className="sr-only">
              {label} paleti
            </label>
            <input
              id={`${id}-native`}
              type="color"
              value={value}
              onChange={(e) => {
                const normalized = normalizeHexColor(e.target.value, value);
                setDraftHex(normalized);
                onChange(normalized);
              }}
              className="h-8 w-10 cursor-pointer rounded border border-white/15 bg-transparent p-0.5"
            />
            <label htmlFor={`${id}-hex`} className="sr-only">
              {label} hex kodu
            </label>
            <input
              id={`${id}-hex`}
              type="text"
              maxLength={7}
              value={draftHex}
              onChange={(e) => {
                const raw = e.target.value;
                setDraftHex(raw);
                if (/^#[0-9A-Fa-f]{6}$/.test(raw.trim())) {
                  onChange(raw.trim().toUpperCase());
                }
              }}
              onBlur={() => setDraftHex(value)}
              className="h-8 min-w-0 flex-1 rounded-lg border border-white/15 bg-[#121215] px-2.5 font-mono text-[12px] text-white uppercase focus:border-[#0285FF] focus:outline-none"
            />
          </div>
        </div>
      )}
    </div>
  );
}

function ThemeImportModal({
  isOpen,
  onImport,
  onClose,
}: {
  isOpen: boolean;
  onImport: (jsonText: string) => { ok: true } | { ok: false; error: string };
  onClose: () => void;
}) {
  const [jsonText, setJsonText] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setJsonText('');
    setError(null);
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

  const handleApply = () => {
    const res = onImport(jsonText);
    if (res.ok) {
      onClose();
    } else {
      setError(res.error);
    }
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
        aria-labelledby="theme-import-title"
        className="relative z-10 w-full max-w-[460px] rounded-2xl border border-white/12 bg-[#1E1E22] p-5 text-zinc-100 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="theme-import-title"
              className="text-[16px] font-semibold text-white"
            >
              Temayı içe aktar
            </h2>
            <p className="mt-1 text-[12px] text-zinc-400">
              Kopyalanmış bir tema JSON yapılandırmasını yapıştırarak anında uygula.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tema içe aktarma penceresini kapat"
            className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <label htmlFor="theme-import-textarea" className="sr-only">
          Tema JSON içeriği
        </label>
        <textarea
          id="theme-import-textarea"
          rows={6}
          value={jsonText}
          onChange={(e) => {
            setJsonText(e.target.value);
            setError(null);
          }}
          placeholder='{"backgroundColor":"#0D1117","foregroundColor":"#E6EDF3","accentHex":"#3B82F6"}'
          className="mt-4 w-full rounded-xl border border-white/15 bg-[#121215] p-3 font-mono text-[12px] text-zinc-100 placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none"
        />

        {error && <p className="mt-2 text-[12px] text-rose-400">{error}</p>}

        <div className="mt-4 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 items-center justify-center rounded-full border border-white/15 bg-[#26262B] px-4 text-[12.5px] font-medium text-white hover:bg-[#303036]"
          >
            İptal
          </button>
          <button
            type="button"
            onClick={handleApply}
            disabled={!jsonText.trim()}
            className="inline-flex h-8 items-center justify-center rounded-full bg-white px-4 text-[12.5px] font-semibold text-black hover:bg-zinc-200 disabled:opacity-40"
          >
            Uygula
          </button>
        </div>
      </div>
    </div>
  );
}

export function AppearanceSettingsPanel({
  prefs,
  onChangePrefs,
}: AppearanceSettingsPanelProps) {
  const [openMenu, setOpenMenu] = useState<
    'theme' | 'accent' | 'bg' | 'fg' | null
  >(null);
  const [isCodexSubmenuOpen, setIsCodexSubmenuOpen] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(true);
  const [copiedTheme, setCopiedTheme] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  const themeMenuRef = useRef<HTMLDivElement | null>(null);
  const accentMenuRef = useRef<HTMLDivElement | null>(null);

  const activePalette = getActivePalette(prefs);
  const currentThemePreset = getThemePresetById(activePalette.themeId);
  const currentAccentOption =
    ACCENT_OPTIONS.find((a) => a.id === activePalette.accentPreset) ??
    ACCENT_OPTIONS[0];
  const resolvedAccent = resolveAccentColor(
    activePalette.accentPreset,
    activePalette.customAccentHex
  );

  useEffect(() => {
    if (openMenu !== 'theme' && openMenu !== 'accent') {
      setIsCodexSubmenuOpen(false);
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        openMenu === 'theme' &&
        themeMenuRef.current &&
        !themeMenuRef.current.contains(target)
      ) {
        setOpenMenu(null);
      }
      if (
        openMenu === 'accent' &&
        accentMenuRef.current &&
        !accentMenuRef.current.contains(target)
      ) {
        setOpenMenu(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setOpenMenu(null);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [openMenu]);

  const handleSelectColorMode = (mode: ColorMode) => {
    if (!prefs.separateLightDark) {
      // Keep default Vexa / Codex Açık crisp when switching between light and dark
      if (mode === 'light' && activePalette.themeId === 'vexa') {
        onChangePrefs({
          ...applyThemePresetToSettings(prefs, 'codex-light'),
          colorMode: 'light',
        });
        return;
      }
      if (mode === 'dark' && activePalette.themeId === 'codex-light') {
        onChangePrefs({
          ...applyThemePresetToSettings(prefs, 'vexa'),
          colorMode: 'dark',
        });
        return;
      }
    }
    onChangePrefs({ ...prefs, colorMode: mode });
  };

  const handleCopyTheme = async () => {
    try {
      await navigator.clipboard.writeText(serializeThemeConfig(prefs));
      setCopiedTheme(true);
      window.setTimeout(() => setCopiedTheme(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleImportTheme = (
    rawJson: string
  ): { ok: true } | { ok: false; error: string } => {
    const result = parseImportedThemeJson(rawJson, prefs);
    if (!result.ok) return result;
    onChangePrefs(result.next);
    return { ok: true };
  };

  const contrastPercent = ((prefs.contrast - 20) / 80) * 100;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-[20px] font-semibold tracking-tight text-white">
          Görünüm
        </h1>
        <p className="mt-1 text-[13px] text-zinc-400">
          Uygulamada göreceğin renkleri ve yazı tiplerini seç
        </p>
      </div>

      {/* Görsel stil */}
      <section aria-labelledby="appearance-style-heading">
        <h2
          id="appearance-style-heading"
          className="text-[13.5px] font-semibold text-white mb-3"
        >
          Görsel stil
        </h2>

        <div className="divide-y divide-white/[0.08] border-t border-white/[0.08]">
          {/* Renk modu */}
          <div className="flex flex-wrap items-center justify-between gap-4 py-4">
            <div className="min-w-0">
              <div className="text-[13.5px] font-medium text-white">Renk modu</div>
              <p className="mt-0.5 text-[12px] text-zinc-400">
                Açık veya koyu renkler kullan ya da sistem ayarını uygula
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <ColorModeThumbnail
                mode="system"
                label="Sistem"
                selected={prefs.colorMode === 'system'}
                onSelect={() => handleSelectColorMode('system')}
              />
              <ColorModeThumbnail
                mode="light"
                label="Açık"
                selected={prefs.colorMode === 'light'}
                onSelect={() => handleSelectColorMode('light')}
              />
              <ColorModeThumbnail
                mode="dark"
                label="Koyu"
                selected={prefs.colorMode === 'dark'}
                onSelect={() => handleSelectColorMode('dark')}
              />
            </div>
          </div>

          {/* Tema */}
          <div className="flex flex-wrap items-center justify-between gap-4 py-4">
            <div className="min-w-0">
              <div className="text-[13.5px] font-medium text-white">Tema</div>
              <p className="mt-0.5 text-[12px] text-zinc-400">
                Bir ön ayarla başla, ardından renklerini ve yazı tiplerini düzenle
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsImportModalOpen(true)}
                aria-label="Temayı içe aktar"
                title="Temayı JSON olarak içe aktar"
                className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleCopyTheme}
                aria-label="Temayı kopyala"
                title={copiedTheme ? 'Tema JSON kopyalandı' : 'Tema JSON kopyala'}
                className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors"
              >
                {copiedTheme ? (
                  <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              <div ref={themeMenuRef} className="relative shrink-0">
                <button
                  id="appearance-theme-select"
                  type="button"
                  aria-label={`Tema: ${currentThemePreset.name}`}
                  aria-haspopup="menu"
                  aria-expanded={openMenu === 'theme'}
                  onClick={() =>
                    setOpenMenu((cur) => (cur === 'theme' ? null : 'theme'))
                  }
                  className="inline-flex h-8 items-center gap-2 rounded-full border border-white/15 bg-[#121215] pl-3 pr-3 text-[12.5px] font-medium text-white hover:bg-[#19191E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors whitespace-nowrap"
                >
                  <span
                    className="inline-flex h-4 items-center rounded px-1 text-[10.5px] font-semibold"
                    style={{
                      backgroundColor: currentThemePreset.backgroundColor,
                      color: currentThemePreset.foregroundColor,
                      border: '1px solid rgba(255,255,255,0.16)',
                    }}
                  >
                    Aa
                  </span>
                  <span>{currentThemePreset.name}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-zinc-400 transition-transform ${
                      openMenu === 'theme' ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {openMenu === 'theme' && (
                  <div
                    role="menu"
                    aria-label="Tema seçenekleri"
                    className="absolute right-0 top-full z-40 mt-2 w-[224px] rounded-2xl border border-white/12 bg-[#212126] p-1.5 shadow-[0_20px_48px_rgba(0,0,0,0.78)]"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onChangePrefs(
                          applyThemePresetToSettings(prefs, PRIMARY_THEME_PRESET.id)
                        );
                        setOpenMenu(null);
                      }}
                      className="flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium text-zinc-100 hover:bg-white/[0.08] transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-black text-[10.5px] font-semibold text-white border border-white/15">
                          Aa
                        </span>
                        <span>{PRIMARY_THEME_PRESET.name}</span>
                      </span>
                      {activePalette.themeId === PRIMARY_THEME_PRESET.id && (
                        <Check className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                      )}
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      aria-expanded={isCodexSubmenuOpen}
                      onClick={() => setIsCodexSubmenuOpen(true)}
                      onMouseEnter={() => setIsCodexSubmenuOpen(true)}
                      className="mt-0.5 flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium text-zinc-100 hover:bg-white/[0.08] transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-[#141821] text-[10.5px] font-semibold text-sky-300 border border-white/15">
                          Aa
                        </span>
                        <span>Codex temaları</span>
                      </span>
                      <ChevronRight
                        className={`h-3.5 w-3.5 text-zinc-400 transition-transform ${
                          isCodexSubmenuOpen ? 'rotate-90 sm:rotate-0' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {isCodexSubmenuOpen && (
                      <div
                        role="menu"
                        aria-label="Codex tema listesi"
                        className="mt-1 border-t border-white/[0.08] pt-1 sm:border-t-0 sm:pt-1.5 sm:mt-0 sm:absolute sm:right-full sm:top-0 sm:mr-1.5 sm:w-[216px] sm:rounded-2xl sm:border sm:border-white/12 sm:bg-[#212126] sm:p-1.5 sm:shadow-[0_20px_48px_rgba(0,0,0,0.78)] max-h-[280px] overflow-y-auto"
                      >
                        {CODEX_THEME_PRESETS.map((preset) => {
                          const isSelected = activePalette.themeId === preset.id;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                onChangePrefs(
                                  applyThemePresetToSettings(prefs, preset.id)
                                );
                                setOpenMenu(null);
                              }}
                              className="flex w-full items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left text-[12.5px] font-medium text-zinc-100 hover:bg-white/[0.08] transition-colors"
                            >
                              <span className="flex items-center gap-2">
                                <span
                                  className="inline-flex h-5 w-5 items-center justify-center rounded text-[10px] font-semibold border border-white/15"
                                  style={{
                                    backgroundColor: preset.backgroundColor,
                                    color: preset.foregroundColor,
                                  }}
                                >
                                  Aa
                                </span>
                                <span>{preset.name}</span>
                              </span>
                              {isSelected && (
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
                )}
              </div>
            </div>
          </div>

          {/* Vurgu */}
          <div className="flex flex-wrap items-center justify-between gap-4 py-4">
            <div className="min-w-0">
              <div className="text-[13.5px] font-medium text-white">Vurgu</div>
              <p className="mt-0.5 text-[12px] text-zinc-400">
                Vurguların ve seçili kontrollerin rengini ayarla
              </p>
            </div>

            <div className="flex items-center gap-2">
              {activePalette.accentPreset === 'custom' && (
                <label className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#121215] px-2.5 h-8">
                  <span className="sr-only">Özel vurgu rengi seç</span>
                  <input
                    type="color"
                    value={resolvedAccent}
                    onChange={(e) =>
                      onChangePrefs(
                        updateActivePalette(prefs, {
                          accentPreset: 'custom',
                          customAccentHex: normalizeHexColor(
                            e.target.value,
                            resolvedAccent
                          ),
                        })
                      )
                    }
                    className="h-4 w-4 cursor-pointer rounded-full border-0 bg-transparent p-0"
                  />
                  <span className="font-mono text-[11.5px] text-zinc-300 tabular-nums">
                    {resolvedAccent}
                  </span>
                </label>
              )}

              <div ref={accentMenuRef} className="relative shrink-0">
                <button
                  id="appearance-accent-select"
                  type="button"
                  aria-label={`Vurgu rengi: ${currentAccentOption.label}`}
                  aria-haspopup="listbox"
                  aria-expanded={openMenu === 'accent'}
                  onClick={() =>
                    setOpenMenu((cur) => (cur === 'accent' ? null : 'accent'))
                  }
                  className="inline-flex h-8 items-center gap-2 rounded-full border border-white/15 bg-[#121215] pl-3 pr-3 text-[12.5px] font-medium text-white hover:bg-[#19191E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors whitespace-nowrap"
                >
                  <span
                    className="h-3 w-3 shrink-0 rounded-full border border-white/20"
                    style={{
                      backgroundColor:
                        activePalette.accentPreset === 'custom'
                          ? resolvedAccent
                          : currentAccentOption.swatchColor,
                    }}
                    aria-hidden="true"
                  />
                  <span>{currentAccentOption.label}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-zinc-400 transition-transform ${
                      openMenu === 'accent' ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {openMenu === 'accent' && (
                  <div
                    role="listbox"
                    aria-label="Vurgu renk seçenekleri"
                    className="absolute right-0 top-full z-40 mt-2 w-[196px] rounded-2xl border border-white/12 bg-[#212126] p-1.5 shadow-[0_20px_48px_rgba(0,0,0,0.78)]"
                  >
                    {ACCENT_OPTIONS.map((opt) => {
                      const isSelected = opt.id === activePalette.accentPreset;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            onChangePrefs(
                              updateActivePalette(prefs, {
                                accentPreset: opt.id,
                              })
                            );
                            setOpenMenu(null);
                          }}
                          className="flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium text-zinc-100 hover:bg-white/[0.08] transition-colors"
                        >
                          <span className="flex items-center gap-2.5">
                            {opt.id !== 'custom' ? (
                              <span
                                className="h-3 w-3 shrink-0 rounded-full border border-white/20"
                                style={{ backgroundColor: opt.swatchColor }}
                                aria-hidden="true"
                              />
                            ) : (
                              <span className="w-3 shrink-0" aria-hidden="true" />
                            )}
                            <span>{opt.label}</span>
                          </span>
                          {isSelected && (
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
          </div>

          {/* Arka plan */}
          <div className="flex items-center justify-between gap-4 py-4">
            <div className="min-w-0">
              <div className="text-[13.5px] font-medium text-white">Arka plan</div>
              <p className="mt-0.5 text-[12px] text-zinc-400">
                Uygulama içeriğinin arka plan rengini ayarla
              </p>
            </div>
            <HexColorChipControl
              id="appearance-bg-color"
              label="Arka plan rengi"
              value={activePalette.backgroundColor}
              isOpen={openMenu === 'bg'}
              onToggleOpen={() => setOpenMenu((cur) => (cur === 'bg' ? null : 'bg'))}
              onClose={() => setOpenMenu(null)}
              onChange={(backgroundColor) =>
                onChangePrefs(updateActivePalette(prefs, { backgroundColor }))
              }
            />
          </div>

          {/* Ön plan */}
          <div className="flex items-center justify-between gap-4 py-4">
            <div className="min-w-0">
              <div className="text-[13.5px] font-medium text-white">Ön plan</div>
              <p className="mt-0.5 text-[12px] text-zinc-400">
                Ana metin rengini seç
              </p>
            </div>
            <HexColorChipControl
              id="appearance-fg-color"
              label="Ön plan rengi"
              value={activePalette.foregroundColor}
              isOpen={openMenu === 'fg'}
              onToggleOpen={() => setOpenMenu((cur) => (cur === 'fg' ? null : 'fg'))}
              onClose={() => setOpenMenu(null)}
              onChange={(foregroundColor) =>
                onChangePrefs(updateActivePalette(prefs, { foregroundColor }))
              }
            />
          </div>
        </div>
      </section>

      {/* Gelişmiş */}
      <section aria-labelledby="appearance-advanced-toggle">
        <button
          id="appearance-advanced-toggle"
          type="button"
          aria-expanded={showAdvanced}
          onClick={() => setShowAdvanced((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#0285FF]/60 bg-[#0285FF]/10 px-2 py-0.5 text-[13px] font-semibold text-white hover:bg-[#0285FF]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors"
        >
          <span>Gelişmiş</span>
          <ChevronDown
            className={`h-3.5 w-3.5 text-zinc-300 transition-transform ${
              showAdvanced ? '' : '-rotate-90'
            }`}
            aria-hidden="true"
          />
        </button>

        {showAdvanced && (
          <div className="mt-3 divide-y divide-white/[0.08] border-t border-white/[0.08]">
            {/* Arayüz yazı tipi boyutu */}
            <div className="flex items-center justify-between gap-4 py-4">
              <label htmlFor="appearance-ui-font-size" className="min-w-0 cursor-pointer">
                <div className="text-[13.5px] font-medium text-white">
                  Arayüz yazı tipi boyutu
                </div>
                <p className="mt-0.5 text-[12px] text-zinc-400">
                  Vexa&apos;de kullanılan temel metin boyutunu ayarla
                </p>
              </label>
              <div className="flex items-center gap-2 shrink-0">
                <input
                  id="appearance-ui-font-size"
                  type="number"
                  min={11}
                  max={20}
                  value={prefs.uiFontSize}
                  onChange={(e) => {
                    const num = Number(e.target.value);
                    if (Number.isFinite(num)) {
                      onChangePrefs({
                        ...prefs,
                        uiFontSize: Math.min(20, Math.max(11, Math.round(num))),
                      });
                    }
                  }}
                  className="h-8 w-14 rounded-lg border border-white/15 bg-[#121215] px-2 text-center font-mono text-[12.5px] tabular-nums text-white focus:border-[#0285FF] focus:outline-none"
                />
                <span className="text-[12.5px] text-zinc-400">px</span>
              </div>
            </div>

            {/* Kod yazı tipi boyutu */}
            <div className="flex items-center justify-between gap-4 py-4">
              <label htmlFor="appearance-code-font-size" className="min-w-0 cursor-pointer">
                <div className="text-[13.5px] font-medium text-white">
                  Kod yazı tipi boyutu
                </div>
                <p className="mt-0.5 text-[12px] text-zinc-400">
                  Sohbetler ve değişiklikler genelinde kod için kullanılan temel boyutu
                  ayarla
                </p>
              </label>
              <div className="flex items-center gap-2 shrink-0">
                <input
                  id="appearance-code-font-size"
                  type="number"
                  min={10}
                  max={20}
                  value={prefs.codeFontSize}
                  onChange={(e) => {
                    const num = Number(e.target.value);
                    if (Number.isFinite(num)) {
                      onChangePrefs({
                        ...prefs,
                        codeFontSize: Math.min(20, Math.max(10, Math.round(num))),
                      });
                    }
                  }}
                  className="h-8 w-14 rounded-lg border border-white/15 bg-[#121215] px-2 text-center font-mono text-[12.5px] tabular-nums text-white focus:border-[#0285FF] focus:outline-none"
                />
                <span className="text-[12.5px] text-zinc-400">px</span>
              </div>
            </div>

            {/* Hareketi azalt */}
            <div className="flex flex-wrap items-center justify-between gap-4 py-4">
              <div className="min-w-0">
                <div className="text-[13.5px] font-medium text-white">
                  Hareketi azalt
                </div>
                <p className="mt-0.5 text-[12px] text-zinc-400">
                  Animasyonları azalt veya sisteminle eşleştir
                </p>
              </div>
              <div
                role="group"
                aria-label="Hareketi azalt"
                className="inline-flex items-center rounded-full border border-white/[0.08] bg-[#111114] p-0.5"
              >
                {(
                  [
                    { value: 'system', label: 'Sistem' },
                    { value: 'on', label: 'Açık' },
                    { value: 'off', label: 'Kapalı' },
                  ] as Array<{ value: ReduceMotionMode; label: string }>
                ).map((opt) => {
                  const active = prefs.reduceMotion === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        onChangePrefs({ ...prefs, reduceMotion: opt.value })
                      }
                      className={`h-7 rounded-full px-3 text-[12px] font-medium transition-colors ${
                        active
                          ? 'bg-[#26262B] text-white shadow-sm'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Açık ve koyu modları ayır */}
            <div className="flex items-center justify-between gap-4 py-4">
              <div className="min-w-0">
                <div className="text-[13.5px] font-medium text-white">
                  Açık ve koyu modları ayır
                </div>
                <p className="mt-0.5 text-[12px] text-zinc-400">
                  Her birinin temasını, renklerini ve yazı tipini seç
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={prefs.separateLightDark}
                aria-label="Açık ve koyu modları ayır"
                onClick={() => onChangePrefs(toggleSeparateLightDark(prefs))}
                className={`relative inline-flex h-[22px] w-10 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] ${
                  prefs.separateLightDark ? 'bg-[#0285FF]' : 'bg-[#27272A]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-block h-[18px] w-[18px] rounded-full bg-white shadow transition-transform ${
                    prefs.separateLightDark ? 'translate-x-[20px]' : 'translate-x-[2px]'
                  }`}
                />
              </button>
            </div>

            {/* Kontrast */}
            <div className="flex flex-wrap items-center justify-between gap-4 py-4">
              <label htmlFor="appearance-contrast-slider" className="min-w-0 cursor-pointer">
                <div className="text-[13.5px] font-medium text-white">Kontrast</div>
                <p className="mt-0.5 text-[12px] text-zinc-400">
                  Metin ve kontrollerin arka plana göre ne kadar belirgin olacağını
                  ayarla.
                </p>
              </label>
              <div className="flex items-center gap-3 shrink-0">
                <input
                  id="appearance-contrast-slider"
                  type="range"
                  min={20}
                  max={100}
                  value={prefs.contrast}
                  onChange={(e) =>
                    onChangePrefs({
                      ...prefs,
                      contrast: Number(e.target.value),
                    })
                  }
                  style={{
                    background: `linear-gradient(to right, #0285FF ${contrastPercent}%, #27272A ${contrastPercent}%)`,
                  }}
                  className="h-1.5 w-32 cursor-pointer appearance-none rounded-full accent-white"
                />
                <span className="w-7 text-right font-mono text-[12.5px] tabular-nums text-zinc-200">
                  {prefs.contrast}
                </span>
              </div>
            </div>

            {/* Fark işaretleri */}
            <div className="flex flex-wrap items-center justify-between gap-4 py-4">
              <div className="min-w-0">
                <div className="text-[13.5px] font-medium text-white">
                  Fark işaretleri
                </div>
                <p className="mt-0.5 text-[12px] text-zinc-400">
                  Değişiklikleri renklerle veya +/- işaretleriyle göster
                </p>
              </div>
              <div
                role="group"
                aria-label="Fark işaretleri"
                className="inline-flex items-center rounded-full border border-white/[0.08] bg-[#111114] p-0.5"
              >
                {(
                  [
                    { value: 'color', label: 'Renk' },
                    { value: 'signs', label: '+/-' },
                  ] as Array<{ value: DiffMarkersMode; label: string }>
                ).map((opt) => {
                  const active = prefs.diffMarkers === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        onChangePrefs({ ...prefs, diffMarkers: opt.value })
                      }
                      className={`h-7 rounded-full px-3 text-[12px] font-medium transition-colors ${
                        active
                          ? 'bg-[#26262B] text-white shadow-sm'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      <ThemeImportModal
        isOpen={isImportModalOpen}
        onImport={handleImportTheme}
        onClose={() => setIsImportModalOpen(false)}
      />
    </div>
  );
}
