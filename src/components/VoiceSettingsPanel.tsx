import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Trash2 } from 'lucide-react';
import {
  VOICE_DICTIONARY_MAX_TERMS,
  VOICE_LANGUAGE_OPTIONS,
  formatShortcutFromKeyEvent,
  getVoiceProfileById,
  type VoiceSettings,
} from '../lib/voiceSettings.ts';
import { StyleSelectMenu } from './StyleSelectMenu.tsx';
import { VoiceDictionaryModal, VoicePickerModal } from './VoiceSettingsModals.tsx';

interface VoiceSettingsPanelProps {
  voicePrefs: VoiceSettings;
  speechRate: number;
  onChangeVoicePrefs: (next: VoiceSettings) => void;
  onChangeSpeechRate: (rate: number) => void;
}

function BlueToggleSwitch({
  checked,
  label,
  onToggle,
}: {
  checked: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={`relative inline-flex h-[22px] w-10 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
        checked ? 'bg-[#0285FF]' : 'bg-[#27272A]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`inline-block h-[18px] w-[18px] rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-[20px]' : 'translate-x-[2px]'
        }`}
      />
    </button>
  );
}

function DictationShortcutControl({
  voicePrefs,
  isOpen,
  onToggleOpen,
  onClose,
  onChangeVoicePrefs,
}: {
  voicePrefs: VoiceSettings;
  isOpen: boolean;
  onToggleOpen: () => void;
  onClose: () => void;
  onChangeVoicePrefs: (next: VoiceSettings) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [isRecording, setIsRecording] = useState(false);

  const hasShortcut =
    voicePrefs.dictateInAppMode === 'shortcut' && Boolean(voicePrefs.dictationShortcut);
  const triggerLabel = hasShortcut ? voicePrefs.dictationShortcut! : 'Kapalı';

  useEffect(() => {
    if (!isOpen) {
      setIsRecording(false);
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsRecording(false);
        onClose();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        if (isRecording) {
          setIsRecording(false);
        } else {
          onClose();
          triggerRef.current?.focus();
        }
        return;
      }

      if (!isRecording) return;

      event.preventDefault();
      event.stopPropagation();
      const captured = formatShortcutFromKeyEvent(event);
      if (captured) {
        onChangeVoicePrefs({
          ...voicePrefs,
          dictateInAppMode: 'shortcut',
          dictationShortcut: captured,
        });
        setIsRecording(false);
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
  }, [isOpen, isRecording, onChangeVoicePrefs, onClose, voicePrefs]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        ref={triggerRef}
        id="voice-dictate-mode-select"
        type="button"
        aria-label="Vexa'da dikte et"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={onToggleOpen}
        className={`inline-flex h-8 shrink-0 items-center gap-2 rounded-full border pl-3.5 pr-3 text-[12.5px] font-medium text-white transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] ${
          isOpen
            ? 'border-white/30 bg-[#1B1B20]'
            : 'border-white/15 bg-[#121215] hover:bg-[#19191E]'
        }`}
      >
        <span className={hasShortcut ? 'font-mono text-[12px]' : ''}>
          {triggerLabel}
        </span>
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
          aria-label="Vexa'da dikte et seçenekleri"
          className="absolute right-0 top-full z-40 mt-2 w-[216px] rounded-2xl border border-white/12 bg-[#212126] p-1.5 shadow-[0_20px_48px_rgba(0,0,0,0.78)]"
        >
          {isRecording ? (
            <div className="rounded-xl bg-white/[0.06] px-3 py-2.5 text-left">
              <div className="text-[12.5px] font-medium text-sky-300">
                Tuş kombinasyonuna basın...
              </div>
              <div className="mt-1 text-[11px] text-zinc-400">
                Örn. Ctrl+Shift+D veya F8 (Esc iptal)
              </div>
            </div>
          ) : (
            <>
              <button
                type="button"
                role="menuitem"
                onClick={() => setIsRecording(true)}
                className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[13px] font-medium text-zinc-100 hover:bg-white/[0.08] transition-colors"
              >
                <span>Bir kısayol kaydet...</span>
              </button>

              {hasShortcut && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onChangeVoicePrefs({
                      ...voicePrefs,
                      dictateInAppMode: 'off',
                      dictationShortcut: null,
                    });
                    onClose();
                    triggerRef.current?.focus();
                  }}
                  className="mt-0.5 flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[13px] text-zinc-300 hover:bg-white/[0.08] hover:text-white transition-colors"
                >
                  <span>Kapalı</span>
                  {!hasShortcut && (
                    <Check className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                  )}
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

export function VoiceSettingsPanel({
  voicePrefs,
  speechRate,
  onChangeVoicePrefs,
  onChangeSpeechRate,
}: VoiceSettingsPanelProps) {
  const [openMenuId, setOpenMenuId] = useState<'lang' | 'dictate' | null>(null);
  const [isVoicePickerOpen, setIsVoicePickerOpen] = useState(false);
  const [isDictionaryOpen, setIsDictionaryOpen] = useState(false);

  const selectedVoice = getVoiceProfileById(voicePrefs.voiceId);

  return (
    <div className="space-y-9">
      {/* Header */}
      <div>
        <h1 className="text-[20px] font-semibold tracking-tight text-white">Ses</h1>
        <p className="mt-1 text-[13px] text-zinc-400">
          Sesli sohbet ve diktenin kurulumunu yap
        </p>
      </div>

      {/* Section 1: Ses & Dil */}
      <section aria-label="Ses ve dil ayarları">
        <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
          <div className="flex items-center justify-between gap-6 py-4">
            <div className="min-w-0">
              <div className="text-[13.5px] font-medium text-white">Ses</div>
              <p className="mt-0.5 text-[12px] text-zinc-400">
                Sesli sohbet ve sesli okuma için kullanılacak sesi seç
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsVoicePickerOpen(true)}
              aria-label={`Ses seç (${selectedVoice.name})`}
              className="inline-flex h-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#121215] px-4 text-[12.5px] font-medium text-white hover:bg-[#1A1A20] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 transition-colors whitespace-nowrap"
            >
              {selectedVoice.name}
            </button>
          </div>

          <div className="flex items-center justify-between gap-6 py-4">
            <label htmlFor="voice-language-select" className="min-w-0 cursor-pointer">
              <div className="text-[13.5px] font-medium text-white">Dil</div>
              <p className="mt-0.5 text-[12px] text-zinc-400">
                Konuştuğun dili seç veya Vexa&apos;in dili algılamasına izin ver
              </p>
            </label>
            <StyleSelectMenu
              id="voice-language-select"
              label="Dil"
              value={voicePrefs.language}
              options={VOICE_LANGUAGE_OPTIONS}
              menuClassName="w-[260px] sm:w-[260px] max-h-[min(460px,68vh)]"
              isOpen={openMenuId === 'lang'}
              onToggleOpen={() =>
                setOpenMenuId((cur) => (cur === 'lang' ? null : 'lang'))
              }
              onClose={() => setOpenMenuId(null)}
              onChange={(language) =>
                onChangeVoicePrefs({ ...voicePrefs, language })
              }
            />
          </div>
        </div>
      </section>

      {/* Section 2: Dikte */}
      <section aria-labelledby="voice-dictation-heading">
        <h2
          id="voice-dictation-heading"
          className="text-[14px] font-semibold text-white"
        >
          Dikte
        </h2>

        <div className="mt-3 divide-y divide-white/[0.08] border-y border-white/[0.08]">
          <div className="flex items-center justify-between gap-6 py-4">
            <div className="min-w-0">
              <div className="text-[13.5px] font-medium text-white">
                Dikteyi etkinleştir
              </div>
              <p className="mt-0.5 text-[12px] text-zinc-400">
                Sohbet oluşturucuda dikteyi kullan.
              </p>
            </div>
            <BlueToggleSwitch
              checked={voicePrefs.dictationEnabled}
              label="Dikteyi etkinleştir"
              onToggle={() =>
                onChangeVoicePrefs({
                  ...voicePrefs,
                  dictationEnabled: !voicePrefs.dictationEnabled,
                })
              }
            />
          </div>

          <div className="flex items-center justify-between gap-6 py-4">
            <label htmlFor="voice-dictate-mode-select" className="min-w-0 cursor-pointer">
              <div className="text-[13.5px] font-medium text-white">
                Vexa&apos;de dikte et
              </div>
            </label>
            <DictationShortcutControl
              voicePrefs={voicePrefs}
              isOpen={openMenuId === 'dictate'}
              onToggleOpen={() =>
                setOpenMenuId((cur) => (cur === 'dictate' ? null : 'dictate'))
              }
              onClose={() => setOpenMenuId(null)}
              onChangeVoicePrefs={onChangeVoicePrefs}
            />
          </div>

          <div className="flex items-center justify-between gap-6 py-4">
            <div className="min-w-0">
              <div className="text-[13.5px] font-medium text-white">
                Canlı metin dökümünü her zaman göster
              </div>
              <p className="mt-0.5 text-[12px] text-zinc-400">
                Diktenin başından itibaren dökümü göster
              </p>
            </div>
            <BlueToggleSwitch
              checked={voicePrefs.alwaysShowLiveTranscript}
              label="Canlı metin dökümünü her zaman göster"
              onToggle={() =>
                onChangeVoicePrefs({
                  ...voicePrefs,
                  alwaysShowLiveTranscript: !voicePrefs.alwaysShowLiveTranscript,
                })
              }
            />
          </div>
        </div>
      </section>

      {/* Section 3: Yakın zamanlı kayıtlar */}
      <section aria-labelledby="voice-recordings-heading">
        <h2
          id="voice-recordings-heading"
          className="text-[14px] font-semibold text-white"
        >
          Yakın zamanlı kayıtlar
        </h2>

        {voicePrefs.recentRecordings.length === 0 ? (
          <p className="mt-2 text-[12.5px] text-zinc-400">Henüz kayıt yok</p>
        ) : (
          <div className="mt-3 divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {voicePrefs.recentRecordings.map((rec) => (
              <div
                key={rec.id}
                className="flex items-center justify-between gap-4 py-3"
              >
                <div className="min-w-0">
                  <div className="truncate text-[13px] font-medium text-white">
                    {rec.title}
                  </div>
                  <div className="mt-0.5 font-mono text-[11.5px] text-zinc-400 tabular-nums">
                    {rec.durationSec} sn
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onChangeVoicePrefs({
                      ...voicePrefs,
                      recentRecordings: voicePrefs.recentRecordings.filter(
                        (item) => item.id !== rec.id
                      ),
                    })
                  }
                  aria-label={`"${rec.title}" kaydını sil`}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-rose-400 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section 4: Sesli iletişim sözlüğü */}
      <section
        aria-labelledby="voice-dictionary-heading"
        className="border-t border-white/[0.08] pt-5"
      >
        <div className="flex items-center justify-between gap-6">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <h2
                id="voice-dictionary-heading"
                className="text-[13.5px] font-medium text-white"
              >
                Sesli iletişim sözlüğü
              </h2>
              {voicePrefs.dictionaryTerms.length > 0 && (
                <span className="font-mono text-[11.5px] text-zinc-400 tabular-nums">
                  · {voicePrefs.dictionaryTerms.length}/{VOICE_DICTIONARY_MAX_TERMS} kelime
                </span>
              )}
            </div>
            <p className="mt-0.5 text-[12px] text-zinc-400">
              Dikte özelliğinin tanıması gereken kelimeler veya ifadeler
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsDictionaryOpen(true)}
            aria-label="Sesli iletişim sözlüğünü yönet"
            className="inline-flex h-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#121215] px-4 text-[12.5px] font-medium text-white hover:bg-[#1A1A20] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 transition-colors whitespace-nowrap"
          >
            Yönet
          </button>
        </div>
      </section>

      {/* Sub-modals */}
      <VoicePickerModal
        isOpen={isVoicePickerOpen}
        selectedVoiceId={voicePrefs.voiceId}
        speechRate={speechRate}
        onSelectVoice={(voiceId) => onChangeVoicePrefs({ ...voicePrefs, voiceId })}
        onChangeSpeechRate={onChangeSpeechRate}
        onClose={() => setIsVoicePickerOpen(false)}
      />

      <VoiceDictionaryModal
        isOpen={isDictionaryOpen}
        voicePrefs={voicePrefs}
        onChangeVoicePrefs={onChangeVoicePrefs}
        onClose={() => setIsDictionaryOpen(false)}
      />
    </div>
  );
}
