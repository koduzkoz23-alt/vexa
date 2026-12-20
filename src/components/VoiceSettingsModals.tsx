import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Check, Trash2, Volume2, X } from 'lucide-react';
import {
  VOICE_DICTIONARY_MAX_CHARS,
  VOICE_DICTIONARY_MAX_TERMS,
  VOICE_PROFILE_GROUPS,
  addVoiceDictionaryTerm,
  filterVoiceDictionaryTerms,
  removeVoiceDictionaryTerm,
  type VoiceProfileId,
  type VoiceProfileSpec,
  type VoiceSettings,
} from '../lib/voiceSettings.ts';

const SPEECH_RATE_OPTIONS = [
  { value: 0.9, label: '0.9x' },
  { value: 1.0, label: '1.0x' },
  { value: 1.15, label: '1.15x' },
  { value: 1.25, label: '1.25x' },
];

interface VoicePickerModalProps {
  isOpen: boolean;
  selectedVoiceId: VoiceProfileId;
  speechRate: number;
  onSelectVoice: (voiceId: VoiceProfileId) => void;
  onChangeSpeechRate: (rate: number) => void;
  onClose: () => void;
}

export function VoicePickerModal({
  isOpen,
  selectedVoiceId,
  speechRate,
  onSelectVoice,
  onChangeSpeechRate,
  onClose,
}: VoicePickerModalProps) {
  const [draftVoiceId, setDraftVoiceId] = useState<VoiceProfileId>(selectedVoiceId);
  const [draftSpeechRate, setDraftSpeechRate] = useState<number>(speechRate);
  const [previewingId, setPreviewingId] = useState<VoiceProfileId | null>(null);
  const previewTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setDraftVoiceId(selectedVoiceId);
    setDraftSpeechRate(speechRate);
  }, [isOpen, selectedVoiceId, speechRate]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      if (previewTimerRef.current !== null) {
        window.clearTimeout(previewTimerRef.current);
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const previewVoice = (profile: VoiceProfileSpec, rate: number) => {
    if (previewTimerRef.current !== null) {
      window.clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }
    setPreviewingId(profile.id);

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(
          `Merhaba, ben ${profile.name}. Vexa ile konuşmaya hazırım.`
        );
        utterance.lang = profile.lang;
        utterance.pitch = profile.pitch;
        utterance.rate = Math.min(2, Math.max(0.5, rate * profile.rateMultiplier));
        const voices = window.speechSynthesis.getVoices();
        const langPrefix = profile.lang.split('-')[0].toLowerCase();
        const matchingVoice =
          voices.find((v) => v.lang.toLowerCase() === profile.lang.toLowerCase()) ??
          voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
        if (matchingVoice) utterance.voice = matchingVoice;
        utterance.onend = () => setPreviewingId(null);
        utterance.onerror = () => setPreviewingId(null);
        window.speechSynthesis.speak(utterance);
      } catch {
        // Fallback timeout clears preview indicator
      }
    }

    previewTimerRef.current = window.setTimeout(() => {
      setPreviewingId((cur) => (cur === profile.id ? null : cur));
    }, 2200);
  };

  const handleConfirm = () => {
    onSelectVoice(draftVoiceId);
    onChangeSpeechRate(draftSpeechRate);
    onClose();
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
        aria-labelledby="voice-picker-title"
        className="relative z-10 flex max-h-[82vh] w-full max-w-[460px] flex-col rounded-2xl border border-white/12 bg-[#1E1E22] text-zinc-100 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 px-5 pt-4 pb-3">
          <h2
            id="voice-picker-title"
            className="text-[16px] font-semibold text-white"
          >
            Ses
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Ses seçim penceresini kapat"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-4">
          {VOICE_PROFILE_GROUPS.map((group) => (
            <div key={group.id}>
              <h3 className="mb-2 text-[11.5px] font-medium text-zinc-300">
                {group.label}
              </h3>
              <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0B0B0D] divide-y divide-white/[0.08]">
                {group.voices.map((profile) => {
                  const isSelected = profile.id === draftVoiceId;
                  const isPreviewing = previewingId === profile.id;
                  return (
                    <div
                      key={profile.id}
                      className={`flex items-center justify-between gap-2 transition-colors ${
                        isSelected
                          ? 'ring-1 ring-inset ring-[#0285FF] bg-[#0285FF]/[0.06] rounded-[11px]'
                          : 'hover:bg-white/[0.04]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setDraftVoiceId(profile.id);
                          previewVoice(profile, draftSpeechRate);
                        }}
                        aria-pressed={isSelected}
                        className="flex min-w-0 flex-1 items-center gap-2.5 px-3.5 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0285FF]"
                      >
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center">
                          {isSelected && (
                            <Check
                              className="h-3.5 w-3.5 text-white"
                              aria-hidden="true"
                            />
                          )}
                        </span>
                        <span className="truncate text-[13px] font-medium text-white">
                          {profile.name}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => previewVoice(profile, draftSpeechRate)}
                        aria-label={`${profile.name} sesini dinle`}
                        className={`mr-2.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] ${
                          isPreviewing
                            ? 'bg-[#0285FF]/20 text-sky-300'
                            : 'text-zinc-500 hover:bg-white/[0.08] hover:text-zinc-200'
                        }`}
                      >
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Footer: Okuma hızı + İptal / Bitti */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] px-5 py-3.5">
          <div className="flex items-center gap-1.5" aria-label="Okuma hızı">
            {SPEECH_RATE_OPTIONS.map((opt) => {
              const active = Math.abs(draftSpeechRate - opt.value) < 0.01;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setDraftSpeechRate(opt.value)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-mono tabular-nums border transition-colors ${
                    active
                      ? 'border-white/40 bg-white/15 text-white font-semibold'
                      : 'border-white/10 bg-[#121215] text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-8 items-center justify-center rounded-full border border-white/15 bg-[#26262B] px-4 text-[12.5px] font-medium text-white hover:bg-[#303036] transition-colors"
            >
              İptal
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="inline-flex h-8 items-center justify-center rounded-full bg-white px-4 text-[12.5px] font-semibold text-black hover:bg-zinc-200 transition-colors"
            >
              Bitti
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface VoiceDictionaryModalProps {
  isOpen: boolean;
  voicePrefs: VoiceSettings;
  onChangeVoicePrefs: (next: VoiceSettings) => void;
  onClose: () => void;
}

export function VoiceDictionaryModal({
  isOpen,
  voicePrefs,
  onChangeVoicePrefs,
  onClose,
}: VoiceDictionaryModalProps) {
  const [newTerm, setNewTerm] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setNewTerm('');
    setSearchQuery('');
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

  const filteredTerms = useMemo(
    () => filterVoiceDictionaryTerms(voicePrefs.dictionaryTerms, searchQuery),
    [voicePrefs.dictionaryTerms, searchQuery]
  );

  if (!isOpen) return null;

  const isAtCapacity = voicePrefs.dictionaryTerms.length >= VOICE_DICTIONARY_MAX_TERMS;
  const canAdd = Boolean(newTerm.trim()) && !isAtCapacity;

  const handleAdd = (event: FormEvent) => {
    event.preventDefault();
    if (!canAdd) return;
    onChangeVoicePrefs(addVoiceDictionaryTerm(voicePrefs, newTerm));
    setNewTerm('');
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
        aria-labelledby="voice-dictionary-title"
        className="relative z-10 flex max-h-[82vh] w-full max-w-[520px] flex-col rounded-2xl border border-white/12 bg-[#1E1E22] p-5 text-zinc-100 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="voice-dictionary-title"
              className="text-[16px] font-semibold text-white"
            >
              Sesli iletişim sözlüğü
            </h2>
            <p className="mt-1.5 text-[12px] leading-relaxed text-zinc-300">
              Sözlük kapasitesi: {VOICE_DICTIONARY_MAX_TERMS}. Metin
              normalleştirildikten sonra her kelime en fazla{' '}
              {VOICE_DICTIONARY_MAX_CHARS} karakter içerebilir. Emojiler dahil bazı
              karakterler iki veya daha fazla karakter olarak sayılır
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Sesli iletişim sözlüğünü kapat"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleAdd} className="mt-4">
          <label
            htmlFor="voice-dictionary-input"
            className="block text-[12.5px] font-medium text-white mb-2"
          >
            Kelime ekle
          </label>
          <div className="flex items-center gap-2">
            <input
              id="voice-dictionary-input"
              type="text"
              maxLength={VOICE_DICTIONARY_MAX_CHARS}
              value={newTerm}
              onChange={(e) => setNewTerm(e.target.value)}
              placeholder="Söylendiğinde Vexa'nın tanıması gereken kelime"
              className="h-9 min-w-0 flex-1 rounded-lg border border-white/15 bg-[#161619] px-3 text-[12.5px] text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!canAdd}
              className={`inline-flex h-8 shrink-0 items-center justify-center rounded-full px-3.5 text-[12px] font-medium transition-colors whitespace-nowrap ${
                canAdd
                  ? 'bg-white text-black hover:bg-zinc-200 font-semibold'
                  : 'bg-[#4B4B52] text-zinc-200 opacity-60 cursor-not-allowed'
              }`}
            >
              Ekle
            </button>
          </div>
        </form>

        <div className="mt-5 flex flex-col min-h-0">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <span className="text-[12.5px] font-medium text-white">Kelimeler</span>
            <span className="text-[12.5px] font-medium text-white tabular-nums">
              {voicePrefs.dictionaryTerms.length}/{VOICE_DICTIONARY_MAX_TERMS}
            </span>
          </div>

          <label htmlFor="voice-dictionary-search" className="sr-only">
            Kelimelerde ara
          </label>
          <input
            id="voice-dictionary-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Ara"
            className="h-9 w-full rounded-lg border border-white/12 bg-[#161619] px-3 text-[12.5px] text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none mb-2.5"
          />

          <div className="rounded-xl bg-[#0D0D10] border border-white/[0.06] overflow-hidden">
            {voicePrefs.dictionaryTerms.length === 0 ? (
              <div className="py-5 text-center text-[12.5px] font-medium text-white">
                Henüz kelime yok
              </div>
            ) : filteredTerms.length === 0 ? (
              <div className="py-5 text-center text-[12.5px] text-zinc-400">
                Aramanızla eşleşen kelime bulunamadı
              </div>
            ) : (
              <div className="max-h-[210px] overflow-y-auto divide-y divide-white/[0.06]">
                {filteredTerms.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                  >
                    <span className="text-[13px] text-zinc-100 break-words">
                      {entry.term}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeVoicePrefs(
                          removeVoiceDictionaryTerm(voicePrefs, entry.id)
                        )
                      }
                      aria-label={`"${entry.term}" kelimesini sil`}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-rose-400 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
