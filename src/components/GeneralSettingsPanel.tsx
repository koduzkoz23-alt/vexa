import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import {
  filterAppLanguages,
  getAppLanguageOption,
  type GeneralSettings,
} from '../lib/generalSettings.ts';
import {
  KEYBOARD_PREFS_EVENT,
  SEND_MESSAGE_KEY_OPTIONS,
  loadKeyboardShortcutsState,
  saveKeyboardShortcutsState,
  type SendMessageKeyMode,
} from '../lib/keyboardShortcuts.ts';
import { getSettingsUiCopy } from '../lib/settingsLocalization.ts';

interface GeneralSettingsPanelProps {
  prefs: GeneralSettings;
  onChangePrefs: (next: GeneralSettings) => void;
}

export function GeneralSettingsPanel({
  prefs,
  onChangePrefs,
}: GeneralSettingsPanelProps) {
  const [openMenu, setOpenMenu] = useState<'language' | 'send' | null>(null);
  const [langSearch, setLangSearch] = useState('');
  const [sendMessageKey, setSendMessageKey] = useState<SendMessageKeyMode>(
    () => loadKeyboardShortcutsState().sendMessageKey
  );

  const langMenuRef = useRef<HTMLDivElement | null>(null);
  const sendMenuRef = useRef<HTMLDivElement | null>(null);
  const langSearchInputRef = useRef<HTMLInputElement | null>(null);

  const copy = useMemo(
    () => getSettingsUiCopy(prefs.appLanguage),
    [prefs.appLanguage]
  );

  useEffect(() => {
    const syncKeyboard = () => {
      setSendMessageKey(loadKeyboardShortcutsState().sendMessageKey);
    };
    window.addEventListener(KEYBOARD_PREFS_EVENT, syncKeyboard);
    window.addEventListener('storage', syncKeyboard);
    return () => {
      window.removeEventListener(KEYBOARD_PREFS_EVENT, syncKeyboard);
      window.removeEventListener('storage', syncKeyboard);
    };
  }, []);

  useEffect(() => {
    if (!openMenu) return;

    if (openMenu === 'language') {
      setLangSearch('');
      window.setTimeout(() => langSearchInputRef.current?.focus(), 0);
    }

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        openMenu === 'language' &&
        langMenuRef.current &&
        !langMenuRef.current.contains(target)
      ) {
        setOpenMenu(null);
      }
      if (
        openMenu === 'send' &&
        sendMenuRef.current &&
        !sendMenuRef.current.contains(target)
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

  const currentLanguageOption = getAppLanguageOption(prefs.appLanguage);
  const currentLanguageLabel =
    currentLanguageOption.code === 'auto'
      ? copy.general.autoDetectLabel
      : currentLanguageOption.label;
  const filteredLanguages = useMemo(
    () => filterAppLanguages(langSearch),
    [langSearch]
  );

  const currentSendOption =
    copy.general.sendOptions[sendMessageKey] ?? copy.general.sendOptions.enter;

  const handleSelectSendMode = (mode: SendMessageKeyMode) => {
    const currentState = loadKeyboardShortcutsState();
    saveKeyboardShortcutsState({
      ...currentState,
      sendMessageKey: mode,
    });
    setSendMessageKey(mode);
    setOpenMenu(null);
  };

  const triggerPillClass =
    'inline-flex h-8 max-w-full items-center gap-2 rounded-full border border-white/[0.12] bg-[#1E1E22] px-3.5 text-[12.5px] font-medium text-zinc-100 hover:bg-[#27272D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors whitespace-nowrap shrink-0';

  return (
    <div className="space-y-9">
      {/* Header */}
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight text-white">
          {copy.general.title}
        </h1>
        <p className="mt-1 text-[13.5px] text-zinc-400">
          {copy.general.subtitle}
        </p>
      </div>

      {/* Primary General Controls */}
      <section aria-labelledby="general-primary-heading">
        <h2
          id="general-primary-heading"
          className="mb-3 text-[14px] font-semibold text-white"
        >
          {copy.general.sectionGeneral}
        </h2>

        <div className="divide-y divide-white/[0.08] border-t border-white/[0.08]">
          {/* Uygulama dili */}
          <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <div className="min-w-0 flex-1">
              <div className="text-[13.5px] font-medium text-white">
                {copy.general.appLanguageTitle}
              </div>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-zinc-400">
                {copy.general.appLanguageDesc}
              </p>
            </div>

            <div ref={langMenuRef} className="relative self-start sm:self-auto shrink-0">
              <button
                id="general-language-select"
                type="button"
                aria-label={`${copy.general.appLanguageTitle}: ${currentLanguageLabel}`}
                aria-haspopup="listbox"
                aria-expanded={openMenu === 'language'}
                onClick={() =>
                  setOpenMenu((cur) => (cur === 'language' ? null : 'language'))
                }
                className={`${triggerPillClass} sm:max-w-[240px]`}
              >
                <span className="truncate">{currentLanguageLabel}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 text-zinc-400 transition-transform duration-150 ${
                    openMenu === 'language' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {openMenu === 'language' && (
                <div className="absolute left-0 sm:left-auto sm:right-0 top-full z-40 mt-2 w-[260px] overflow-hidden rounded-2xl border border-white/12 bg-[#212126] shadow-[0_20px_48px_rgba(0,0,0,0.78)]">
                  <div className="border-b border-white/[0.08] px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Search
                        className="h-3.5 w-3.5 shrink-0 text-zinc-400"
                        aria-hidden="true"
                      />
                      <input
                        ref={langSearchInputRef}
                        type="text"
                        value={langSearch}
                        onChange={(e) => setLangSearch(e.target.value)}
                        placeholder={copy.general.languageSearchPlaceholder}
                        aria-label={copy.general.languageSearchPlaceholder}
                        className="w-full bg-transparent text-[12.5px] text-white placeholder:text-zinc-500 focus:outline-none"
                      />
                      {langSearch.trim().length > 0 && (
                        <button
                          type="button"
                          onClick={() => setLangSearch('')}
                          aria-label={copy.general.clearLanguageSearch}
                          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white"
                        >
                          <X className="h-3 w-3" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div
                    role="listbox"
                    aria-label={copy.general.appLanguageTitle}
                    className="max-h-[280px] overflow-y-auto p-1.5 space-y-0.5"
                  >
                    {filteredLanguages.length === 0 ? (
                      <p className="px-3 py-4 text-center text-[12px] text-zinc-400">
                        {copy.general.noLanguageMatch}
                      </p>
                    ) : (
                      filteredLanguages.map((opt) => {
                        const isSelected = opt.code === prefs.appLanguage;
                        const optionLabel =
                          opt.code === 'auto'
                            ? copy.general.autoDetectLabel
                            : opt.label;
                        return (
                          <button
                            key={opt.code}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => {
                              onChangePrefs({ ...prefs, appLanguage: opt.code });
                              setOpenMenu(null);
                            }}
                            className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] transition-colors ${
                              isSelected
                                ? 'bg-white/[0.08] font-medium text-white'
                                : 'text-zinc-200 hover:bg-white/[0.06] hover:text-white'
                            }`}
                          >
                            <span className="truncate">{optionLabel}</span>
                            {isSelected && (
                              <Check
                                className="h-3.5 w-3.5 shrink-0 text-white"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Mesaj gönder */}
          <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <div className="min-w-0 flex-1">
              <div className="text-[13.5px] font-medium text-white">
                {copy.general.sendMessageTitle}
              </div>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-zinc-400">
                {copy.general.sendMessageDesc}
              </p>
            </div>

            <div ref={sendMenuRef} className="relative self-start sm:self-auto shrink-0">
              <button
                id="general-send-key-select"
                type="button"
                aria-label={`${copy.general.sendMessageTitle}: ${currentSendOption.shortLabel}`}
                aria-haspopup="menu"
                aria-expanded={openMenu === 'send'}
                onClick={() =>
                  setOpenMenu((cur) => (cur === 'send' ? null : 'send'))
                }
                className={`${triggerPillClass} sm:max-w-[260px]`}
              >
                <span className="truncate">{currentSendOption.shortLabel}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 text-zinc-400 transition-transform duration-150 ${
                    openMenu === 'send' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {openMenu === 'send' && (
                <div
                  role="menu"
                  aria-label={copy.general.sendMessageTitle}
                  className="absolute left-0 sm:left-auto sm:right-0 top-full z-40 mt-2 w-[280px] rounded-2xl border border-white/12 bg-[#212126] p-1.5 shadow-[0_20px_48px_rgba(0,0,0,0.78)]"
                >
                  {SEND_MESSAGE_KEY_OPTIONS.map((option) => {
                    const selected = sendMessageKey === option.value;
                    const localizedLabel =
                      copy.general.sendOptions[option.value]?.label ?? option.label;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="menuitemradio"
                        aria-checked={selected}
                        onClick={() => handleSelectSendMode(option.value)}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-[13px] transition-colors ${
                          selected
                            ? 'bg-white/[0.08] font-medium text-white'
                            : 'text-zinc-200 hover:bg-white/[0.06] hover:text-white'
                        }`}
                      >
                        <span className="min-w-0 flex-1">{localizedLabel}</span>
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

          {/* Daha yüksek akıl yürütme düzeyi */}
          <div className="flex items-center justify-between gap-6 py-4">
            <div className="min-w-0 flex-1 pr-4">
              <div className="text-[13.5px] font-medium text-white">
                {copy.general.higherReasoningTitle}
              </div>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-zinc-400">
                {copy.general.higherReasoningDesc}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={prefs.higherReasoningEnabled}
              aria-label={copy.general.higherReasoningTitle}
              onClick={() =>
                onChangePrefs({
                  ...prefs,
                  higherReasoningEnabled: !prefs.higherReasoningEnabled,
                })
              }
              className={`relative inline-flex h-[22px] w-10 shrink-0 items-center rounded-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] ${
                prefs.higherReasoningEnabled ? 'bg-[#0285FF]' : 'bg-[#2C2C32]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`inline-block h-[18px] w-[18px] rounded-full bg-white shadow transition-transform duration-150 ${
                  prefs.higherReasoningEnabled
                    ? 'translate-x-[20px]'
                    : 'translate-x-[2px]'
                }`}
              />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
