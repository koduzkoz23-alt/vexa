import type { SelectOption } from './personalization.ts';

export type VoiceProfileId =
  | 'maple'
  | 'cove'
  | 'spruce'
  | 'breeze'
  | 'bubbie'
  | 'juniper'
  | 'ember'
  | 'sol'
  | 'sonna'
  | 'miko'
  | 'aube'
  | 'rivage'
  | 'leher'
  | 'neer'
  | 'arbor'
  | 'vale'
  | 'faro'
  | 'tonada'
  | 'arrullo'
  | 'tinta'
  | 'himari'
  | 'rindo'
  | 'hanul'
  | 'haetsal'
  | 'viola'
  | 'rio';

export type VoiceGroupId =
  | 'en-US'
  | 'de-DE'
  | 'fr-FR'
  | 'hi-IN'
  | 'en-GB'
  | 'es-AR'
  | 'es-MX'
  | 'ja-JP'
  | 'ko-KR'
  | 'pt-BR';

export type DictationModeOption = 'off' | 'shortcut';

export interface VoiceProfileSpec {
  id: VoiceProfileId;
  name: string;
  groupId: VoiceGroupId;
  lang: string;
  pitch: number;
  rateMultiplier: number;
}

export interface VoiceProfileGroup {
  id: VoiceGroupId;
  label: string;
  voices: VoiceProfileSpec[];
}

export interface VoiceLanguageSpec {
  value: string;
  label: string;
  speechCode: string;
}

export interface VoiceDictionaryTerm {
  id: string;
  term: string;
  createdAt: number;
}

export interface VoiceRecordingEntry {
  id: string;
  title: string;
  createdAt: number;
  durationSec: number;
}

export interface VoiceSettings {
  voiceId: VoiceProfileId;
  language: string;
  dictationEnabled: boolean;
  dictateInAppMode: DictationModeOption;
  dictationShortcut: string | null;
  alwaysShowLiveTranscript: boolean;
  dictionaryTerms: VoiceDictionaryTerm[];
  recentRecordings: VoiceRecordingEntry[];
}

export const VOICE_SETTINGS_STORAGE_KEY = 'vexa_voice_settings_v1';
export const VOICE_SETTINGS_UPDATED_EVENT = 'vexa-voice-settings-updated';
export const VOICE_DICTIONARY_MAX_TERMS = 30;
export const VOICE_DICTIONARY_MAX_CHARS = 50;

export const VOICE_PROFILE_GROUPS: VoiceProfileGroup[] = [
  {
    id: 'en-US',
    label: 'İngilizce (Amerika Birleşik Devletleri)',
    voices: [
      { id: 'maple', name: 'Maple', groupId: 'en-US', lang: 'en-US', pitch: 1.04, rateMultiplier: 1.0 },
      { id: 'cove', name: 'Cove', groupId: 'en-US', lang: 'en-US', pitch: 0.96, rateMultiplier: 1.0 },
      { id: 'spruce', name: 'Spruce', groupId: 'en-US', lang: 'en-US', pitch: 0.94, rateMultiplier: 0.96 },
      { id: 'breeze', name: 'Breeze', groupId: 'en-US', lang: 'en-US', pitch: 1.08, rateMultiplier: 1.03 },
      { id: 'bubbie', name: 'Bubbie', groupId: 'en-US', lang: 'en-US', pitch: 1.12, rateMultiplier: 1.02 },
      { id: 'juniper', name: 'Juniper', groupId: 'en-US', lang: 'en-US', pitch: 1.06, rateMultiplier: 0.99 },
      { id: 'ember', name: 'Ember', groupId: 'en-US', lang: 'en-US', pitch: 1.02, rateMultiplier: 1.02 },
      { id: 'sol', name: 'Sol', groupId: 'en-US', lang: 'en-US', pitch: 1.1, rateMultiplier: 1.01 },
    ],
  },
  {
    id: 'de-DE',
    label: 'Alman aksanı',
    voices: [
      { id: 'sonna', name: 'Sonna', groupId: 'de-DE', lang: 'de-DE', pitch: 1.03, rateMultiplier: 0.99 },
      { id: 'miko', name: 'Miko', groupId: 'de-DE', lang: 'de-DE', pitch: 0.95, rateMultiplier: 0.98 },
    ],
  },
  {
    id: 'fr-FR',
    label: 'Fransız aksanı',
    voices: [
      { id: 'aube', name: 'Aube', groupId: 'fr-FR', lang: 'fr-FR', pitch: 1.05, rateMultiplier: 1.0 },
      { id: 'rivage', name: 'Rivage', groupId: 'fr-FR', lang: 'fr-FR', pitch: 0.97, rateMultiplier: 0.98 },
    ],
  },
  {
    id: 'hi-IN',
    label: 'Hint aksanı',
    voices: [
      { id: 'leher', name: 'Leher', groupId: 'hi-IN', lang: 'hi-IN', pitch: 1.04, rateMultiplier: 1.0 },
      { id: 'neer', name: 'Neer', groupId: 'hi-IN', lang: 'hi-IN', pitch: 0.96, rateMultiplier: 0.99 },
    ],
  },
  {
    id: 'en-GB',
    label: 'İngilizce (Birleşik Krallık)',
    voices: [
      { id: 'arbor', name: 'Arbor', groupId: 'en-GB', lang: 'en-GB', pitch: 0.92, rateMultiplier: 0.97 },
      { id: 'vale', name: 'Vale', groupId: 'en-GB', lang: 'en-GB', pitch: 1.0, rateMultiplier: 0.98 },
    ],
  },
  {
    id: 'es-AR',
    label: 'İspanyolca (Arjantin)',
    voices: [
      { id: 'faro', name: 'Faro', groupId: 'es-AR', lang: 'es-AR', pitch: 0.98, rateMultiplier: 1.0 },
      { id: 'tonada', name: 'Tonada', groupId: 'es-AR', lang: 'es-AR', pitch: 1.05, rateMultiplier: 1.01 },
    ],
  },
  {
    id: 'es-MX',
    label: 'İspanyolca (Meksika)',
    voices: [
      { id: 'arrullo', name: 'Arrullo', groupId: 'es-MX', lang: 'es-MX', pitch: 1.04, rateMultiplier: 0.99 },
      { id: 'tinta', name: 'Tinta', groupId: 'es-MX', lang: 'es-MX', pitch: 0.95, rateMultiplier: 1.0 },
    ],
  },
  {
    id: 'ja-JP',
    label: 'Japon aksanı',
    voices: [
      { id: 'himari', name: 'Himari', groupId: 'ja-JP', lang: 'ja-JP', pitch: 1.07, rateMultiplier: 1.01 },
      { id: 'rindo', name: 'Rindō', groupId: 'ja-JP', lang: 'ja-JP', pitch: 0.96, rateMultiplier: 0.98 },
    ],
  },
  {
    id: 'ko-KR',
    label: 'Kore aksanı',
    voices: [
      { id: 'hanul', name: 'Hanul', groupId: 'ko-KR', lang: 'ko-KR', pitch: 1.01, rateMultiplier: 1.0 },
      { id: 'haetsal', name: 'Haetsal', groupId: 'ko-KR', lang: 'ko-KR', pitch: 1.06, rateMultiplier: 1.02 },
    ],
  },
  {
    id: 'pt-BR',
    label: 'Portekizce (Brezilya)',
    voices: [
      { id: 'viola', name: 'Viola', groupId: 'pt-BR', lang: 'pt-BR', pitch: 1.04, rateMultiplier: 1.0 },
      { id: 'rio', name: 'Rio', groupId: 'pt-BR', lang: 'pt-BR', pitch: 0.96, rateMultiplier: 1.01 },
    ],
  },
];

export const VOICE_PROFILES: VoiceProfileSpec[] = VOICE_PROFILE_GROUPS.flatMap(
  (group) => group.voices
);

export const VOICE_LANGUAGES: VoiceLanguageSpec[] = [
  { value: 'auto', label: 'Otomatik algıla', speechCode: 'tr-TR' },
  { value: 'af-ZA', label: 'Afrikaanca', speechCode: 'af-ZA' },
  { value: 'de-DE', label: 'Almanca', speechCode: 'de-DE' },
  { value: 'am-ET', label: 'Amharca', speechCode: 'am-ET' },
  { value: 'ar-SA', label: 'Arapça', speechCode: 'ar-SA' },
  { value: 'az-AZ', label: 'Azerbaycan dili', speechCode: 'az-AZ' },
  { value: 'zh-CN', label: 'Basitleştirilmiş Çince', speechCode: 'zh-CN' },
  { value: 'be-BY', label: 'Belarusça', speechCode: 'be-BY' },
  { value: 'bn-BD', label: 'Bengalce', speechCode: 'bn-BD' },
  { value: 'my-MM', label: 'Birman dili', speechCode: 'my-MM' },
  { value: 'bs-BA', label: 'Boşnakça', speechCode: 'bs-BA' },
  { value: 'bg-BG', label: 'Bulgarca', speechCode: 'bg-BG' },
  { value: 'cs-CZ', label: 'Çekçe', speechCode: 'cs-CZ' },
  { value: 'da-DK', label: 'Danca', speechCode: 'da-DK' },
  { value: 'id-ID', label: 'Endonezce', speechCode: 'id-ID' },
  { value: 'hy-AM', label: 'Ermenice', speechCode: 'hy-AM' },
  { value: 'et-EE', label: 'Estonca', speechCode: 'et-EE' },
  { value: 'fa-IR', label: 'Farsça', speechCode: 'fa-IR' },
  { value: 'nl-NL', label: 'Felemenkçe', speechCode: 'nl-NL' },
  { value: 'fil-PH', label: 'Filipince', speechCode: 'fil-PH' },
  { value: 'fi-FI', label: 'Fince', speechCode: 'fi-FI' },
  { value: 'fr-FR', label: 'Fransızca', speechCode: 'fr-FR' },
  { value: 'cy-GB', label: 'Galce', speechCode: 'cy-GB' },
  { value: 'gl-ES', label: 'Galiçyaca', speechCode: 'gl-ES' },
  { value: 'zh-HK', label: 'Geleneksel Çince (Hong Kong)', speechCode: 'zh-HK' },
  { value: 'zh-TW', label: 'Geleneksel Çince (Tayvan)', speechCode: 'zh-TW' },
  { value: 'gu-IN', label: 'Güceratça', speechCode: 'gu-IN' },
  { value: 'ka-GE', label: 'Gürcüce', speechCode: 'ka-GE' },
  { value: 'hr-HR', label: 'Hırvatça', speechCode: 'hr-HR' },
  { value: 'hi-IN', label: 'Hintçe', speechCode: 'hi-IN' },
  { value: 'he-IL', label: 'İbranice', speechCode: 'he-IL' },
  { value: 'en-US', label: 'İngilizce', speechCode: 'en-US' },
  { value: 'ga-IE', label: 'İrlandaca', speechCode: 'ga-IE' },
  { value: 'es-ES', label: 'İspanyolca', speechCode: 'es-ES' },
  { value: 'sv-SE', label: 'İsveççe', speechCode: 'sv-SE' },
  { value: 'it-IT', label: 'İtalyanca', speechCode: 'it-IT' },
  { value: 'is-IS', label: 'İzlandaca', speechCode: 'is-IS' },
  { value: 'ja-JP', label: 'Japonca', speechCode: 'ja-JP' },
  { value: 'kn-IN', label: 'Kannada dili', speechCode: 'kn-IN' },
  { value: 'yue-Hant-HK', label: 'Kantonca (Geleneksel Çince)', speechCode: 'yue-Hant-HK' },
  { value: 'ca-ES', label: 'Katalanca', speechCode: 'ca-ES' },
  { value: 'kk-KZ', label: 'Kazakça', speechCode: 'kk-KZ' },
  { value: 'ko-KR', label: 'Korece', speechCode: 'ko-KR' },
  { value: 'pl-PL', label: 'Lehçe', speechCode: 'pl-PL' },
  { value: 'lv-LV', label: 'Letonca', speechCode: 'lv-LV' },
  { value: 'lt-LT', label: 'Litvanca', speechCode: 'lt-LT' },
  { value: 'hu-HU', label: 'Macarca', speechCode: 'hu-HU' },
  { value: 'mk-MK', label: 'Makedonca', speechCode: 'mk-MK' },
  { value: 'ml-IN', label: 'Malayalam dili', speechCode: 'ml-IN' },
  { value: 'ms-MY', label: 'Malayca', speechCode: 'ms-MY' },
  { value: 'cmn-Hans-CN', label: 'Mandarin Çincesi', speechCode: 'zh-CN' },
  { value: 'mi-NZ', label: 'Maori dili', speechCode: 'mi-NZ' },
  { value: 'mr-IN', label: 'Marathi dili', speechCode: 'mr-IN' },
  { value: 'mn-MN', label: 'Moğolca', speechCode: 'mn-MN' },
  { value: 'ne-NP', label: 'Nepalce', speechCode: 'ne-NP' },
  { value: 'no-NO', label: 'Norveççe', speechCode: 'nb-NO' },
  { value: 'nb-NO', label: 'Norveççe Bokmål', speechCode: 'nb-NO' },
  { value: 'pt-PT', label: 'Portekizce', speechCode: 'pt-PT' },
  { value: 'ro-RO', label: 'Rumence', speechCode: 'ro-RO' },
  { value: 'ru-RU', label: 'Rusça', speechCode: 'ru-RU' },
  { value: 'sr-RS', label: 'Sırpça', speechCode: 'sr-RS' },
  { value: 'sk-SK', label: 'Slovakça', speechCode: 'sk-SK' },
  { value: 'sl-SI', label: 'Slovence', speechCode: 'sl-SI' },
  { value: 'so-SO', label: 'Somalice', speechCode: 'so-SO' },
  { value: 'sw-KE', label: 'Svahili dili', speechCode: 'sw-KE' },
  { value: 'ta-IN', label: 'Tamilce', speechCode: 'ta-IN' },
  { value: 'th-TH', label: 'Tayca', speechCode: 'th-TH' },
  { value: 'te-IN', label: 'Telugu dili', speechCode: 'te-IN' },
  { value: 'tr-TR', label: 'Türkçe', speechCode: 'tr-TR' },
  { value: 'uk-UA', label: 'Ukraynaca', speechCode: 'uk-UA' },
  { value: 'ur-PK', label: 'Urduca', speechCode: 'ur-PK' },
  { value: 'vi-VN', label: 'Vietnamca', speechCode: 'vi-VN' },
  { value: 'el-GR', label: 'Yunanca', speechCode: 'el-GR' },
];

export const VOICE_LANGUAGE_OPTIONS: Array<SelectOption<string>> = VOICE_LANGUAGES.map(
  (item) => ({
    value: item.value,
    label: item.label,
  })
);

export const DICTATION_MODE_OPTIONS: Array<SelectOption<DictationModeOption>> = [
  { value: 'off', label: 'Kapalı' },
  { value: 'shortcut', label: 'Bir kısayol kaydet...' },
];

export const DEFAULT_VOICE_SETTINGS: VoiceSettings = {
  voiceId: 'maple',
  language: 'auto',
  dictationEnabled: true,
  dictateInAppMode: 'off',
  dictationShortcut: null,
  alwaysShowLiveTranscript: false,
  dictionaryTerms: [],
  recentRecordings: [],
};

export function normalizeDictionaryTermText(raw: string): string {
  return raw.normalize('NFKC').trim().slice(0, VOICE_DICTIONARY_MAX_CHARS);
}

export function normalizeVoiceSettings(raw: unknown): VoiceSettings {
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_VOICE_SETTINGS,
      dictionaryTerms: [],
      recentRecordings: [],
    };
  }

  const input = raw as Omit<Partial<VoiceSettings>, 'dictateInAppMode'> & {
    dictateInAppMode?: string;
  };

  const voiceId = VOICE_PROFILES.some((v) => v.id === input.voiceId)
    ? (input.voiceId as VoiceProfileId)
    : DEFAULT_VOICE_SETTINGS.voiceId;

  const language = VOICE_LANGUAGES.some((o) => o.value === input.language)
    ? (input.language as string)
    : DEFAULT_VOICE_SETTINGS.language;

  const rawShortcut =
    typeof input.dictationShortcut === 'string' && input.dictationShortcut.trim()
      ? input.dictationShortcut.trim().slice(0, 40)
      : null;

  let dictateInAppMode: DictationModeOption = DEFAULT_VOICE_SETTINGS.dictateInAppMode;
  if (
    input.dictateInAppMode === 'shortcut' ||
    input.dictateInAppMode === 'push-to-talk' ||
    input.dictateInAppMode === 'auto-start'
  ) {
    dictateInAppMode = rawShortcut ? 'shortcut' : 'off';
  }

  const dictionaryTerms: VoiceDictionaryTerm[] = Array.isArray(input.dictionaryTerms)
    ? input.dictionaryTerms
        .filter(
          (item): item is VoiceDictionaryTerm =>
            Boolean(item) &&
            typeof item.id === 'string' &&
            typeof item.term === 'string' &&
            normalizeDictionaryTermText(item.term).length > 0
        )
        .slice(0, VOICE_DICTIONARY_MAX_TERMS)
        .map((item) => ({
          id: item.id,
          term: normalizeDictionaryTermText(item.term),
          createdAt: typeof item.createdAt === 'number' ? item.createdAt : Date.now(),
        }))
    : [];

  const recentRecordings: VoiceRecordingEntry[] = Array.isArray(input.recentRecordings)
    ? input.recentRecordings
        .filter(
          (item): item is VoiceRecordingEntry =>
            Boolean(item) &&
            typeof item.id === 'string' &&
            typeof item.title === 'string' &&
            item.title.trim().length > 0
        )
        .slice(0, 25)
        .map((item) => ({
          id: item.id,
          title: item.title.trim().slice(0, 120),
          createdAt: typeof item.createdAt === 'number' ? item.createdAt : Date.now(),
          durationSec:
            typeof item.durationSec === 'number' && item.durationSec >= 0
              ? item.durationSec
              : 0,
        }))
    : [];

  return {
    voiceId,
    language,
    dictationEnabled:
      typeof input.dictationEnabled === 'boolean'
        ? input.dictationEnabled
        : DEFAULT_VOICE_SETTINGS.dictationEnabled,
    dictateInAppMode,
    dictationShortcut: dictateInAppMode === 'shortcut' ? rawShortcut : null,
    alwaysShowLiveTranscript:
      typeof input.alwaysShowLiveTranscript === 'boolean'
        ? input.alwaysShowLiveTranscript
        : DEFAULT_VOICE_SETTINGS.alwaysShowLiveTranscript,
    dictionaryTerms,
    recentRecordings,
  };
}

export function loadVoiceSettings(): VoiceSettings {
  try {
    const raw = localStorage.getItem(VOICE_SETTINGS_STORAGE_KEY);
    if (!raw) return normalizeVoiceSettings(null);
    return normalizeVoiceSettings(JSON.parse(raw));
  } catch {
    return normalizeVoiceSettings(null);
  }
}

export function saveVoiceSettings(next: VoiceSettings): void {
  const normalized = normalizeVoiceSettings(next);
  try {
    localStorage.setItem(VOICE_SETTINGS_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage quota errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(VOICE_SETTINGS_UPDATED_EVENT, { detail: normalized })
    );
  }
}

export function getVoiceProfileById(id: VoiceProfileId): VoiceProfileSpec {
  return VOICE_PROFILES.find((v) => v.id === id) ?? VOICE_PROFILES[0];
}

export function resolveSpeechRecognitionLang(option: string): string {
  const match = VOICE_LANGUAGES.find((item) => item.value === option);
  return match?.speechCode ?? 'tr-TR';
}

export function addVoiceDictionaryTerm(
  settings: VoiceSettings,
  rawTerm: string
): VoiceSettings {
  if (settings.dictionaryTerms.length >= VOICE_DICTIONARY_MAX_TERMS) {
    return settings;
  }

  const term = normalizeDictionaryTermText(rawTerm);
  if (!term) return settings;

  const normalizedNew = term.toLocaleLowerCase('tr-TR');
  const alreadyExists = settings.dictionaryTerms.some(
    (entry) => entry.term.toLocaleLowerCase('tr-TR') === normalizedNew
  );
  if (alreadyExists) return settings;

  const entry: VoiceDictionaryTerm = {
    id: `vdict-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    term,
    createdAt: Date.now(),
  };

  return {
    ...settings,
    dictionaryTerms: [entry, ...settings.dictionaryTerms].slice(
      0,
      VOICE_DICTIONARY_MAX_TERMS
    ),
  };
}

export function removeVoiceDictionaryTerm(
  settings: VoiceSettings,
  id: string
): VoiceSettings {
  return {
    ...settings,
    dictionaryTerms: settings.dictionaryTerms.filter((t) => t.id !== id),
  };
}

export function filterVoiceDictionaryTerms(
  terms: ReadonlyArray<VoiceDictionaryTerm>,
  query: string
): VoiceDictionaryTerm[] {
  const clean = query.trim().toLocaleLowerCase('tr-TR');
  if (!clean) return [...terms];
  return terms.filter((entry) =>
    entry.term.toLocaleLowerCase('tr-TR').includes(clean)
  );
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function applyVoiceDictionaryCorrections(
  transcript: string,
  terms: ReadonlyArray<VoiceDictionaryTerm>
): string {
  if (!transcript || terms.length === 0) return transcript;
  let output = transcript;
  const sortedTerms = [...terms].sort((a, b) => b.term.length - a.term.length);
  for (const entry of sortedTerms) {
    const clean = entry.term.trim();
    if (!clean) continue;
    const regex = new RegExp(`(?<!\\p{L})${escapeRegExp(clean)}(?!\\p{L})`, 'giu');
    output = output.replace(regex, clean);
  }
  return output;
}

const MODIFIER_KEYS = new Set([
  'Control',
  'Shift',
  'Alt',
  'Meta',
  'OS',
  'CapsLock',
  'NumLock',
  'ScrollLock',
]);

export interface ShortcutKeyInput {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
}

export function formatShortcutFromKeyEvent(event: ShortcutKeyInput): string | null {
  if (!event.key || MODIFIER_KEYS.has(event.key)) return null;

  const isFunctionKey = /^F\d{1,2}$/i.test(event.key);
  const hasModifier = event.ctrlKey || event.metaKey || event.altKey;
  if (!hasModifier && !isFunctionKey) return null;

  const parts: string[] = [];
  if (event.ctrlKey) parts.push('Ctrl');
  if (event.metaKey) parts.push('Cmd');
  if (event.altKey) parts.push('Alt');
  if (event.shiftKey) parts.push('Shift');

  let keyLabel = event.key;
  if (keyLabel === ' ') {
    keyLabel = 'Space';
  } else if (keyLabel.length === 1) {
    keyLabel = keyLabel.toUpperCase();
  }
  parts.push(keyLabel);

  return parts.join('+');
}

export function matchesDictationShortcut(
  event: ShortcutKeyInput,
  shortcut: string | null
): boolean {
  if (!shortcut) return false;
  const formatted = formatShortcutFromKeyEvent(event);
  if (!formatted) return false;
  return formatted.toLowerCase() === shortcut.toLowerCase();
}
