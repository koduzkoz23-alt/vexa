export interface AppLanguageOption {
  code: string;
  label: string;
  nativeName?: string;
  keywords?: string;
}

export interface GeneralSettings {
  appLanguage: string;
  higherReasoningEnabled: boolean;
}

export const GENERAL_SETTINGS_STORAGE_KEY = 'vexa_general_settings_v1';
export const GENERAL_SETTINGS_UPDATED_EVENT = 'vexa-general-settings-updated';

export const AUTO_LANGUAGE_OPTION: AppLanguageOption = {
  code: 'auto',
  label: 'Otomatik algıla',
  keywords: 'auto otomatik sistem varsayilan default',
};

export const NAMED_APP_LANGUAGES: AppLanguageOption[] = [
  { code: 'sq-AL', label: 'Arnavutça', nativeName: 'Shqip', keywords: 'albanian' },
  { code: 'ms-MY', label: 'Bahasa Melayu', nativeName: 'Melayu', keywords: 'malay malayca' },
  { code: 'my-MM', label: 'Birman dili', nativeName: 'မြန်မာ', keywords: 'burmese myanmar' },
  { code: 'bs-BA', label: 'Bosanski', nativeName: 'Boşnakça', keywords: 'bosnian bosnakca' },
  { code: 'ca-ES', label: 'Català', nativeName: 'Katalanca', keywords: 'catalan katalanca' },
  { code: 'cs-CZ', label: 'Čeština', nativeName: 'Çekçe', keywords: 'czech cekce' },
  { code: 'da-DK', label: 'Dansk', nativeName: 'Danca', keywords: 'danish danca' },
  { code: 'de-DE', label: 'Deutsch', nativeName: 'Almanca', keywords: 'german alman almanca' },
  { code: 'en-US', label: 'English (US)', nativeName: 'İngilizce (ABD)', keywords: 'ingilizce english us' },
  { code: 'en-GB', label: 'English (UK)', nativeName: 'İngilizce (BK)', keywords: 'ingilizce english uk' },
  { code: 'id-ID', label: 'Endonezce', nativeName: 'Bahasa Indonesia', keywords: 'indonesian endonezya' },
  { code: 'et-EE', label: 'Estonca', nativeName: 'Eesti', keywords: 'estonian' },
  { code: 'fa-IR', label: 'Farsça', nativeName: 'فارسی', keywords: 'persian farsca' },
  { code: 'fil-PH', label: 'Filipince', nativeName: 'Filipino', keywords: 'filipino filipinli tagalog' },
  { code: 'fi-FI', label: 'Fince', nativeName: 'Suomi', keywords: 'finnish' },
  { code: 'fr-CA', label: 'Français (Canada)', nativeName: 'Fransızca (Kanada)', keywords: 'french fransizca kanada' },
  { code: 'fr-FR', label: 'Français (France)', nativeName: 'Fransızca (Fransa)', keywords: 'french fransizca fransa' },
  { code: 'ka-GE', label: 'Gürcüce', nativeName: 'ქართული', keywords: 'georgian gurcuce' },
  { code: 'hi-Latn', label: 'Hinglish', nativeName: 'Hinglish', keywords: 'hindi english' },
  { code: 'nl-NL', label: 'Hollandaca', nativeName: 'Nederlands', keywords: 'dutch hollanda felemenkce' },
  { code: 'hr-HR', label: 'Hrvatski', nativeName: 'Hırvatça', keywords: 'croatian hirvatca' },
  { code: 'es-ES', label: 'İspanyolca', nativeName: 'Español', keywords: 'spanish ispanyolca' },
  { code: 'sv-SE', label: 'İsveççe', nativeName: 'Svenska', keywords: 'swedish isvecce' },
  { code: 'it-IT', label: 'İtalyanca', nativeName: 'Italiano', keywords: 'italian italyan italyanca' },
  { code: 'is-IS', label: 'İzlandaca', nativeName: 'Íslenska', keywords: 'icelandic izlandaca' },
  { code: 'pl-PL', label: 'Lehçe', nativeName: 'Polski', keywords: 'polish polski lehce' },
  { code: 'lv-LV', label: 'Letonca', nativeName: 'Latviešu', keywords: 'latvian latviesu' },
  { code: 'lt-LT', label: 'Litvanca', nativeName: 'Lietuvių', keywords: 'lithuanian lietuviu' },
  { code: 'hu-HU', label: 'Macarca', nativeName: 'Magyar', keywords: 'hungarian magyar macarca' },
  { code: 'mk-MK', label: 'Makedonca', nativeName: 'Македонски', keywords: 'macedonian makedonca' },
  { code: 'mn-MN', label: 'Moğolca', nativeName: 'Монгол', keywords: 'mongolian mogolca' },
  { code: 'nb-NO', label: 'Norsk bokmål', nativeName: 'Norveççe', keywords: 'norwegian norvecce' },
  { code: 'pt-BR', label: 'Português (Brasil)', nativeName: 'Portekizce (Brezilya)', keywords: 'portuguese portekizce brezilya' },
  { code: 'pt-PT', label: 'Portekizce', nativeName: 'Português', keywords: 'portuguese portekizce' },
  { code: 'ro-RO', label: 'Rumence', nativeName: 'Română', keywords: 'romanian rumence' },
  { code: 'ru-RU', label: 'Rusça', nativeName: 'Русский', keywords: 'russian rusca' },
  { code: 'sr-RS', label: 'Sırpça', nativeName: 'Српски', keywords: 'serbian sirpca' },
  { code: 'sk-SK', label: 'Slovakça', nativeName: 'Slovenčina', keywords: 'slovak slovakca' },
  { code: 'sl-SI', label: 'Slovence', nativeName: 'Slovenščina', keywords: 'slovenian slovence' },
  { code: 'th-TH', label: 'Tayca', nativeName: 'ไทย', keywords: 'thai tayca' },
  { code: 'tr-TR', label: 'Türkçe', nativeName: 'Türkçe', keywords: 'turkish turkce' },
  { code: 'uk-UA', label: 'Ukraynaca', nativeName: 'Українська', keywords: 'ukrainian ukraynaca' },
  { code: 'ur-PK', label: 'Urduca', nativeName: 'اردو', keywords: 'urdu urduca' },
  { code: 'vi-VN', label: 'Vietnamca', nativeName: 'Tiếng Việt', keywords: 'vietnamese vietnamca' },
  { code: 'el-GR', label: 'Yunanca', nativeName: 'Ελληνικά', keywords: 'greek yunanca' },
  { code: 'ar-SA', label: 'Arapça', nativeName: 'العربية', keywords: 'arabic arapca' },
  { code: 'az-AZ', label: 'Azerbaycan dili', nativeName: 'Azərbaycan', keywords: 'azerbaijani azerice' },
  { code: 'bn-BD', label: 'Bengalce', nativeName: 'বাংলা', keywords: 'bengali bengalce' },
  { code: 'bg-BG', label: 'Bulgarca', nativeName: 'Български', keywords: 'bulgarian bulgarca' },
  { code: 'hi-IN', label: 'Hintçe', nativeName: 'हिन्दी', keywords: 'hindi hintce' },
  { code: 'he-IL', label: 'İbranice', nativeName: 'עברית', keywords: 'hebrew ibranice' },
  { code: 'ja-JP', label: 'Japonca', nativeName: '日本語', keywords: 'japanese japonca' },
  { code: 'ko-KR', label: 'Korece', nativeName: '한국어', keywords: 'korean korece' },
  { code: 'zh-CN', label: 'Çince (Basitleştirilmiş)', nativeName: '简体中文', keywords: 'chinese mandarin basitleştirilmiş cince' },
  { code: 'zh-TW', label: 'Çince (Geleneksel - Tayvan)', nativeName: '繁體中文（台灣）', keywords: 'chinese traditional taiwan cince' },
  { code: 'zh-HK', label: 'Çince (Geleneksel - Hong Kong)', nativeName: '繁體中文（香港）', keywords: 'chinese traditional hong kong cince' },
];

export const APP_LANGUAGE_OPTIONS: AppLanguageOption[] = [
  AUTO_LANGUAGE_OPTION,
  ...NAMED_APP_LANGUAGES,
];

export const DEFAULT_GENERAL_SETTINGS: GeneralSettings = {
  appLanguage: 'auto',
  higherReasoningEnabled: true,
};

export function normalizeGeneralSettings(raw: unknown): GeneralSettings {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_GENERAL_SETTINGS };
  }
  const input = raw as Partial<GeneralSettings>;
  const appLanguage =
    typeof input.appLanguage === 'string' &&
    APP_LANGUAGE_OPTIONS.some((opt) => opt.code === input.appLanguage)
      ? input.appLanguage
      : DEFAULT_GENERAL_SETTINGS.appLanguage;

  return {
    appLanguage,
    higherReasoningEnabled:
      typeof input.higherReasoningEnabled === 'boolean'
        ? input.higherReasoningEnabled
        : DEFAULT_GENERAL_SETTINGS.higherReasoningEnabled,
  };
}

export function loadGeneralSettings(): GeneralSettings {
  try {
    const raw = localStorage.getItem(GENERAL_SETTINGS_STORAGE_KEY);
    if (!raw) return normalizeGeneralSettings(null);
    return normalizeGeneralSettings(JSON.parse(raw));
  } catch {
    return normalizeGeneralSettings(null);
  }
}

export function saveGeneralSettings(next: GeneralSettings): void {
  const normalized = normalizeGeneralSettings(next);
  try {
    localStorage.setItem(GENERAL_SETTINGS_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage quota errors
  }
  applyGeneralSettingsToDocument(normalized);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(GENERAL_SETTINGS_UPDATED_EVENT, { detail: normalized })
    );
  }
}

export function getAppLanguageOption(code: string): AppLanguageOption {
  return (
    APP_LANGUAGE_OPTIONS.find((opt) => opt.code === code) ?? AUTO_LANGUAGE_OPTION
  );
}

export function filterAppLanguages(query: string): AppLanguageOption[] {
  const q = query.trim().toLocaleLowerCase('tr-TR');
  if (!q) return APP_LANGUAGE_OPTIONS;
  return APP_LANGUAGE_OPTIONS.filter((opt) => {
    const haystack = [opt.label, opt.nativeName ?? '', opt.keywords ?? '', opt.code]
      .join(' ')
      .toLocaleLowerCase('tr-TR');
    return haystack.includes(q);
  });
}

export function resolveEffectiveAppLangTag(appLanguage: string): string {
  if (appLanguage !== 'auto') {
    return appLanguage;
  }
  if (typeof navigator !== 'undefined' && navigator.language) {
    return navigator.language;
  }
  return 'tr-TR';
}

export function applyGeneralSettingsToDocument(settings: GeneralSettings): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = resolveEffectiveAppLangTag(settings.appLanguage);
  document.documentElement.dataset.higherReasoning = settings.higherReasoningEnabled
    ? 'on'
    : 'off';
}

const COMPLEX_REASONING_PATTERN =
  /\b(neden|nasıl|karşılaştır|kanıtla|kanıt|türet|analiz|hesapla|kuantum|görelilik|termodinamik|paradoks|denklem|farkı nedir|adım adım|explain|compare|derive|analyze|architecture|trade-?off)\b/i;

export function shouldElevateReasoningLevel(params: {
  thinkingMode: 'fast' | 'deep';
  higherReasoningEnabled: boolean;
  queryText: string;
  hasAttachments?: boolean;
}): 'low' | 'high' {
  if (params.thinkingMode === 'deep') {
    return 'high';
  }
  if (!params.higherReasoningEnabled) {
    return 'low';
  }
  const trimmed = params.queryText.trim();
  const questionCount = (trimmed.match(/\?/g) ?? []).length;
  if (
    params.hasAttachments ||
    trimmed.length >= 160 ||
    questionCount >= 2 ||
    (trimmed.includes('\n') && trimmed.length >= 60) ||
    COMPLEX_REASONING_PATTERN.test(trimmed)
  ) {
    return 'high';
  }
  return 'low';
}
