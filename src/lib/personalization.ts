export type BaseToneOption =
  | 'default'
  | 'professional'
  | 'friendly'
  | 'candid'
  | 'quirky'
  | 'efficient'
  | 'cynical';

export type WarmthOption = 'default' | 'high' | 'formal';
export type EnthusiasmOption = 'default' | 'high' | 'calm';
export type EmojiUsageOption = 'default' | 'frequent' | 'none';
export type VisualResponsesOption = 'default' | 'rich' | 'text-focused';
export type HeadingsAndListsOption = 'default' | 'structured' | 'narrative';

export interface SavedMemoryEntry {
  id: string;
  content: string;
  createdAt: number;
}

export interface PersonalizationSettings {
  memoryEnabled: boolean;
  savedMemories: SavedMemoryEntry[];
  referencePhotoDataUrl?: string;
  referencePhotoName?: string;
  fullBodyPhotoDataUrl?: string;
  fullBodyPhotoName?: string;
  baseTone: BaseToneOption;
  warmth: WarmthOption;
  enthusiasm: EnthusiasmOption;
  emojiUsage: EmojiUsageOption;
  visualResponses: VisualResponsesOption;
  headingsAndLists: HeadingsAndListsOption;
  customInstructions: {
    responseStyle: string;
    nickname: string;
    occupation: string;
    aboutUser: string;
  };
  quickResponses: boolean;
  personalizedSuggestions: boolean;
  referenceRecordings: boolean;
  autoWebSearch: boolean;
  voiceEnabled: boolean;
  librarySearch: boolean;
  connectorSearch: boolean;
}

export const PERSONALIZATION_STORAGE_KEY = 'vexa_personalization_v1';
export const PERSONALIZATION_UPDATED_EVENT = 'vexa-personalization-updated';

export const DEFAULT_PERSONALIZATION_SETTINGS: PersonalizationSettings = {
  memoryEnabled: true,
  savedMemories: [],
  baseTone: 'default',
  warmth: 'default',
  enthusiasm: 'default',
  emojiUsage: 'default',
  visualResponses: 'default',
  headingsAndLists: 'default',
  customInstructions: {
    responseStyle: '',
    nickname: '',
    occupation: '',
    aboutUser: '',
  },
  quickResponses: true,
  personalizedSuggestions: true,
  referenceRecordings: true,
  autoWebSearch: true,
  voiceEnabled: true,
  librarySearch: true,
  connectorSearch: false,
};

export interface SelectOption<T extends string> {
  value: T;
  label: string;
  description?: string;
  promptHint?: string;
}

export const BASE_TONE_OPTIONS: Array<SelectOption<BaseToneOption>> = [
  {
    value: 'default',
    label: 'Varsayılan',
    description: 'Hazır ayarlı üslup ve konuşma tonu',
  },
  {
    value: 'professional',
    label: 'Profesyonel',
    description: 'Özenli ve net',
    promptHint: 'Nesnel, özenli, kurumsal ve net bir dil kullan.',
  },
  {
    value: 'friendly',
    label: 'Dostane',
    description: 'Samimi ve hoşsohbet',
    promptHint: 'Samimi, hoşsohbet, sıcak ve doğal bir konuşma üslubu kullan.',
  },
  {
    value: 'candid',
    label: 'İçten',
    description: 'Açık sözlü ve cesaretlendirici',
    promptHint: 'Açık sözlü, dürüst, yapıcı ve cesaretlendirici bir yaklaşım benimse.',
  },
  {
    value: 'quirky',
    label: 'Sıra Dışı',
    description: 'Eğlenceli ve hayal gücü yüksek',
    promptHint: 'Eğlenceli, yaratıcı benzeşimlerle zenginleştirilmiş ve hayal gücü yüksek bir anlatım kullan.',
  },
  {
    value: 'efficient',
    label: 'Pratik',
    description: 'Kısa, öz ve net',
    promptHint: 'Gereksiz uzatmalardan kaçın, kısa, öz ve doğrudan uygulanabilir net yanıtlar ver.',
  },
  {
    value: 'cynical',
    label: 'Sivri Dilli',
    description: 'Eleştirel ve sarkastik',
    promptHint: 'Keskin gözlemler sunan, zekice eleştirel ve hafif alaycı bir ton kullan.',
  },
];

export const WARMTH_OPTIONS: Array<SelectOption<WarmthOption>> = [
  {
    value: 'high',
    label: 'Daha fazla',
    description: 'Daha sıcak ve cana yakın',
    promptHint: 'İçten, cana yakın, sıcak ve empati kurabilen bir ton benimse.',
  },
  { value: 'default', label: 'Varsayılan' },
  {
    value: 'formal',
    label: 'Daha az',
    description: 'Daha profesyonel ve olgulara dayalı',
    promptHint: 'Daha mesafeli, profesyonel ve doğrudan olgulara dayalı yanıt ver.',
  },
];

export const ENTHUSIASM_OPTIONS: Array<SelectOption<EnthusiasmOption>> = [
  {
    value: 'high',
    label: 'Daha fazla',
    description: 'Daha enerjik ve heyecanlı',
    promptHint: 'Enerjik, keşfetme heyecanını yansıtan ve dinamik bir ton kullan.',
  },
  { value: 'default', label: 'Varsayılan' },
  {
    value: 'calm',
    label: 'Daha az',
    description: 'Daha sakin ve nötr',
    promptHint: 'Ünlem ve abartılardan uzak, daha sakin, dingin ve nötr bir üslup koru.',
  },
];

export const EMOJI_USAGE_OPTIONS: Array<SelectOption<EmojiUsageOption>> = [
  {
    value: 'frequent',
    label: 'Daha fazla',
    description: 'Daha fazla emoji kullanımı',
    promptHint: 'Uygun yerlerde anlatımı destekleyen daha fazla emoji kullanabilirsin.',
  },
  { value: 'default', label: 'Varsayılan' },
  {
    value: 'none',
    label: 'Daha az',
    description: 'Daha az emoji kullanımı',
    promptHint: 'Yanıtlarda emoji kullanımını en aza indir veya hiç kullanma.',
  },
];

export const VISUAL_RESPONSES_OPTIONS: Array<SelectOption<VisualResponsesOption>> = [
  {
    value: 'rich',
    label: 'Daha fazla',
    description: 'Daha fazla görsel ve etkileşimli içerik',
    promptHint: 'Mümkün olduğunda tablolar, karşılaştırma blokları ve görsel özetler sun.',
  },
  { value: 'default', label: 'Varsayılan' },
  {
    value: 'text-focused',
    label: 'Daha az',
    description: 'Sade ve metin odaklı yanıtlar',
    promptHint: 'Sade ve metin odaklı anlatım tercih et, ek görsel bloklardan kaçın.',
  },
];

export const HEADINGS_AND_LISTS_OPTIONS: Array<SelectOption<HeadingsAndListsOption>> = [
  {
    value: 'structured',
    label: 'Daha fazla',
    description: 'Net biçimlendirme ve liste kullanımı',
    promptHint: 'Yanıtları net alt başlıklar ve madde işaretli listelerle yapılandır.',
  },
  { value: 'default', label: 'Varsayılan' },
  {
    value: 'narrative',
    label: 'Daha az',
    description: 'Listeler yerine daha çok paragraf',
    promptHint: 'Madde listeleri yerine akıcı ve bütüncül paragraflar halinde yaz.',
  },
];

export const CUSTOM_INSTRUCTION_PRESETS: Array<{
  label: string;
  nickname: string;
  occupation: string;
  aboutUser: string;
  responseStyle: string;
}> = [
  {
    label: 'Astrofizik ve Bilim Okuru',
    nickname: 'Kaşif',
    occupation: 'Astrofizik ve bilim araştırmacısı',
    aboutUser:
      'Astronomi, kuantum fiziği ve uzay teknolojileri üzerine derinlemesine okumalar yapıyorum.',
    responseStyle:
      'Kavramları önce sezgisel bir benzetmeyle anlat, ardından bilimsel temelini ve ilgili Vexa kaynaklarını özetle.',
  },
  {
    label: 'Yazılım ve Sistem Geliştiricisi',
    nickname: 'Geliştirici',
    occupation: 'Full-stack yazılım mühendisi',
    aboutUser:
      'Web teknolojileri, yapay zeka entegrasyonları ve temiz mimari üzerine çalışıyorum.',
    responseStyle:
      'Doğrudan uygulanabilir teknik öneriler ver, varsayımları açıkça belirt ve gereksiz giriş cümlelerini atla.',
  },
  {
    label: 'Sade ve Yönetici Özeti',
    nickname: '',
    occupation: 'Ürün ve strateji lideri',
    aboutUser:
      'Yoğun çalışma temposunda hızlı, yapılandırılmış ve güvenilir özetlere ihtiyaç duyuyorum.',
    responseStyle:
      'Yanıtları kısa tut; her yanıtın başında 2 cümlelik ana özet sun, ardından kısa maddelerle detaya in.',
  },
];

function sanitizeEnum<T extends string>(
  value: unknown,
  allowed: ReadonlyArray<SelectOption<T>>,
  fallback: T,
  aliases?: Record<string, T>
): T {
  if (typeof value === 'string') {
    const resolved = aliases?.[value] ?? value;
    const found = allowed.find((opt) => opt.value === resolved);
    if (found) return found.value;
  }
  return fallback;
}

export function normalizePersonalizationSettings(
  raw: unknown
): PersonalizationSettings {
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_PERSONALIZATION_SETTINGS,
      savedMemories: [],
      customInstructions: { ...DEFAULT_PERSONALIZATION_SETTINGS.customInstructions },
    };
  }

  const input = raw as Partial<PersonalizationSettings>;
  const savedMemories: SavedMemoryEntry[] = Array.isArray(input.savedMemories)
    ? input.savedMemories
        .filter(
          (item): item is SavedMemoryEntry =>
            Boolean(item) &&
            typeof item.id === 'string' &&
            typeof item.content === 'string' &&
            item.content.trim().length > 0
        )
        .slice(0, 60)
        .map((item) => ({
          id: item.id,
          content: item.content.trim().slice(0, 500),
          createdAt: typeof item.createdAt === 'number' ? item.createdAt : Date.now(),
        }))
    : [];

  const nickname =
    typeof input.customInstructions?.nickname === 'string'
      ? input.customInstructions.nickname.slice(0, 120)
      : '';
  const occupation =
    typeof input.customInstructions?.occupation === 'string'
      ? input.customInstructions.occupation.slice(0, 200)
      : '';
  const aboutUser =
    typeof input.customInstructions?.aboutUser === 'string'
      ? input.customInstructions.aboutUser.slice(0, 2000)
      : '';
  const responseStyle =
    typeof input.customInstructions?.responseStyle === 'string'
      ? input.customInstructions.responseStyle.slice(0, 2000)
      : '';

  return {
    memoryEnabled:
      typeof input.memoryEnabled === 'boolean'
        ? input.memoryEnabled
        : DEFAULT_PERSONALIZATION_SETTINGS.memoryEnabled,
    savedMemories,
    referencePhotoDataUrl:
      typeof input.referencePhotoDataUrl === 'string' &&
      input.referencePhotoDataUrl.startsWith('data:image/')
        ? input.referencePhotoDataUrl
        : undefined,
    referencePhotoName:
      typeof input.referencePhotoName === 'string'
        ? input.referencePhotoName.slice(0, 120)
        : undefined,
    fullBodyPhotoDataUrl:
      typeof input.fullBodyPhotoDataUrl === 'string' &&
      input.fullBodyPhotoDataUrl.startsWith('data:image/')
        ? input.fullBodyPhotoDataUrl
        : undefined,
    fullBodyPhotoName:
      typeof input.fullBodyPhotoName === 'string'
        ? input.fullBodyPhotoName.slice(0, 120)
        : undefined,
    baseTone: sanitizeEnum(input.baseTone, BASE_TONE_OPTIONS, 'default', {
      scientific: 'professional',
      concise: 'efficient',
      creative: 'quirky',
    }),
    warmth: sanitizeEnum(input.warmth, WARMTH_OPTIONS, 'default', {
      balanced: 'default',
    }),
    enthusiasm: sanitizeEnum(input.enthusiasm, ENTHUSIASM_OPTIONS, 'default', {
      medium: 'default',
    }),
    emojiUsage: sanitizeEnum(input.emojiUsage, EMOJI_USAGE_OPTIONS, 'default', {
      occasional: 'default',
    }),
    visualResponses: sanitizeEnum(input.visualResponses, VISUAL_RESPONSES_OPTIONS, 'default'),
    headingsAndLists: sanitizeEnum(
      input.headingsAndLists,
      HEADINGS_AND_LISTS_OPTIONS,
      'default'
    ),
    customInstructions: {
      responseStyle,
      nickname,
      occupation,
      aboutUser,
    },
    quickResponses:
      typeof input.quickResponses === 'boolean'
        ? input.quickResponses
        : DEFAULT_PERSONALIZATION_SETTINGS.quickResponses,
    personalizedSuggestions:
      typeof input.personalizedSuggestions === 'boolean'
        ? input.personalizedSuggestions
        : DEFAULT_PERSONALIZATION_SETTINGS.personalizedSuggestions,
    referenceRecordings:
      typeof input.referenceRecordings === 'boolean'
        ? input.referenceRecordings
        : DEFAULT_PERSONALIZATION_SETTINGS.referenceRecordings,
    autoWebSearch:
      typeof input.autoWebSearch === 'boolean'
        ? input.autoWebSearch
        : DEFAULT_PERSONALIZATION_SETTINGS.autoWebSearch,
    voiceEnabled:
      typeof input.voiceEnabled === 'boolean'
        ? input.voiceEnabled
        : DEFAULT_PERSONALIZATION_SETTINGS.voiceEnabled,
    librarySearch:
      typeof input.librarySearch === 'boolean'
        ? input.librarySearch
        : DEFAULT_PERSONALIZATION_SETTINGS.librarySearch,
    connectorSearch:
      typeof input.connectorSearch === 'boolean'
        ? input.connectorSearch
        : DEFAULT_PERSONALIZATION_SETTINGS.connectorSearch,
  };
}

export function loadPersonalizationSettings(): PersonalizationSettings {
  try {
    const raw = localStorage.getItem(PERSONALIZATION_STORAGE_KEY);
    if (!raw) return normalizePersonalizationSettings(null);
    return normalizePersonalizationSettings(JSON.parse(raw));
  } catch {
    return normalizePersonalizationSettings(null);
  }
}

export function savePersonalizationSettings(next: PersonalizationSettings): void {
  const normalized = normalizePersonalizationSettings(next);
  try {
    localStorage.setItem(PERSONALIZATION_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage quota errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(PERSONALIZATION_UPDATED_EVENT, { detail: normalized })
    );
  }
}

export function addSavedMemory(
  settings: PersonalizationSettings,
  rawContent: string
): PersonalizationSettings {
  const content = rawContent.trim().slice(0, 500);
  if (!content) return settings;
  const entry: SavedMemoryEntry = {
    id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    content,
    createdAt: Date.now(),
  };
  return {
    ...settings,
    savedMemories: [entry, ...settings.savedMemories].slice(0, 60),
  };
}

export function removeSavedMemory(
  settings: PersonalizationSettings,
  id: string
): PersonalizationSettings {
  return {
    ...settings,
    savedMemories: settings.savedMemories.filter((m) => m.id !== id),
  };
}

export type MemorySortOrder = 'newest' | 'oldest' | 'alpha';

export function filterAndSortSavedMemories(
  entries: ReadonlyArray<SavedMemoryEntry>,
  query: string,
  sortOrder: MemorySortOrder = 'newest'
): SavedMemoryEntry[] {
  const normalizedQuery = query.trim().toLocaleLowerCase('tr-TR');
  const filtered = normalizedQuery
    ? entries.filter((entry) =>
        entry.content.toLocaleLowerCase('tr-TR').includes(normalizedQuery)
      )
    : [...entries];

  if (sortOrder === 'oldest') {
    return filtered.sort((a, b) => a.createdAt - b.createdAt);
  }
  if (sortOrder === 'alpha') {
    return filtered.sort((a, b) =>
      a.content.localeCompare(b.content, 'tr-TR', { sensitivity: 'base' })
    );
  }
  return filtered.sort((a, b) => b.createdAt - a.createdAt);
}

export interface MemorySummaryHighlight {
  id: string;
  label: string;
  value: string;
}

export function buildMemorySummaryHighlights(
  prefs: PersonalizationSettings
): MemorySummaryHighlight[] {
  const items: MemorySummaryHighlight[] = [];
  if (prefs.customInstructions.nickname.trim()) {
    items.push({
      id: 'nickname',
      label: 'Hitap şekli',
      value: prefs.customInstructions.nickname.trim(),
    });
  }
  if (prefs.customInstructions.occupation.trim()) {
    items.push({
      id: 'occupation',
      label: 'Meslek ve odak alanı',
      value: prefs.customInstructions.occupation.trim(),
    });
  }
  if (prefs.customInstructions.aboutUser.trim()) {
    items.push({
      id: 'about',
      label: 'İlgi alanları ve bağlam',
      value: prefs.customInstructions.aboutUser.trim(),
    });
  }
  if (prefs.savedMemories.length > 0) {
    items.push({
      id: 'saved-count',
      label: 'Eski kayıtlı bellekler',
      value: `${prefs.savedMemories.length} kayıtlı not`,
    });
  }
  return items;
}

export function buildPersonalizationPromptSection(
  prefs: PersonalizationSettings
): string {
  const lines: string[] = [];

  const pushHint = <T extends string>(
    value: T,
    options: ReadonlyArray<SelectOption<T>>,
    prefix: string
  ) => {
    const opt = options.find((o) => o.value === value);
    if (opt?.promptHint) {
      lines.push(`- ${prefix}: ${opt.promptHint}`);
    }
  };

  pushHint(prefs.baseTone, BASE_TONE_OPTIONS, 'Temel üslup');
  pushHint(prefs.warmth, WARMTH_OPTIONS, 'Samimiyet');
  pushHint(prefs.enthusiasm, ENTHUSIASM_OPTIONS, 'Coşku');
  pushHint(prefs.emojiUsage, EMOJI_USAGE_OPTIONS, 'Emoji kullanımı');
  pushHint(prefs.visualResponses, VISUAL_RESPONSES_OPTIONS, 'Görsel düzen');
  pushHint(prefs.headingsAndLists, HEADINGS_AND_LISTS_OPTIONS, 'Yapı ve listeler');

  const nickname = prefs.customInstructions.nickname.trim();
  const occupation = prefs.customInstructions.occupation.trim();
  const aboutUser = prefs.customInstructions.aboutUser.trim();
  const responseStyle = prefs.customInstructions.responseStyle.trim();
  if (nickname) {
    lines.push(`- Kullanıcıya hitap şekli (Takma ad): ${nickname}`);
  }
  if (occupation) {
    lines.push(`- Kullanıcının mesleği / alanı: ${occupation}`);
  }
  if (aboutUser) {
    lines.push(`- Kullanıcı hakkında bağlam: ${aboutUser}`);
  }
  if (responseStyle) {
    lines.push(`- Özel yanıt talimatları: ${responseStyle}`);
  }

  if (prefs.memoryEnabled && prefs.savedMemories.length > 0) {
    lines.push('- Kullanıcının kayıtlı bellekleri:');
    for (const mem of prefs.savedMemories.slice(0, 15)) {
      lines.push(`  * ${mem.content}`);
    }
  } else if (!prefs.memoryEnabled) {
    lines.push(
      '- Bellek durumu: Bellek kapalı; kullanıcı profiline veya önceki sohbet varsayımlarına dayanma.'
    );
  }

  if (!prefs.referenceRecordings) {
    lines.push(
      '- Kayıt geçmişi referansı: Kapalı; önceki kayıt dökümlerini ve notları yanıtlarda referans alma.'
    );
  }

  if (lines.length === 0) return '';

  return [
    'KULLANICI KİŞİSELLEŞTİRME TERCİHLERİ:',
    ...lines,
  ].join('\n');
}
