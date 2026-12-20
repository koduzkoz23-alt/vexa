export interface SafetySettings {
  reduceSensitiveContent: boolean;
}

export interface SensitiveContentTocItem {
  id: string;
  label: string;
}

export interface SensitiveContentCategorySpec {
  id: string;
  title: string;
  scopeLabel: string;
  description: string;
}

export interface SensitiveContentFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const STORAGE_SAFETY_SETTINGS_KEY = 'vexa_safety_settings_v1';
export const SAFETY_PREFS_EVENT = 'vexa:safety-prefs-changed';

export const DEFAULT_SAFETY_SETTINGS: SafetySettings = {
  reduceSensitiveContent: false,
};

export function normalizeSafetySettings(raw: unknown): SafetySettings {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAFETY_SETTINGS };
  }
  const input = raw as Partial<SafetySettings>;
  return {
    reduceSensitiveContent:
      typeof input.reduceSensitiveContent === 'boolean'
        ? input.reduceSensitiveContent
        : DEFAULT_SAFETY_SETTINGS.reduceSensitiveContent,
  };
}

export function loadSafetySettings(): SafetySettings {
  try {
    const raw = localStorage.getItem(STORAGE_SAFETY_SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SAFETY_SETTINGS };
    return normalizeSafetySettings(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_SAFETY_SETTINGS };
  }
}

export function saveSafetySettings(next: SafetySettings): SafetySettings {
  const normalized = normalizeSafetySettings(next);
  try {
    localStorage.setItem(
      STORAGE_SAFETY_SETTINGS_KEY,
      JSON.stringify(normalized)
    );
  } catch {
    // Ignore storage quota failures
  }
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.reduceSensitiveContent =
      normalized.reduceSensitiveContent ? 'on' : 'off';
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(SAFETY_PREFS_EVENT, { detail: normalized })
    );
  }
  return normalized;
}

export function buildSensitiveContentPromptSection(
  reduceSensitiveContent?: boolean
): string | undefined {
  if (!reduceSensitiveContent) return undefined;
  return [
    'EK GÜVENLİK VE HASSAS İÇERİK AZALTMA MODU (ETKİN):',
    '- Kullanıcı hesabında "Hassas içerikleri azalt" koruması etkindir.',
    '- Grafik şiddet, vahşet, tehlikeli veya zararlı viral akımlar, cinsel/romantik/şiddet içerikli rol yapma senaryoları ve sağlıksız beden algısını, aşırı diyeti ya da beden aşağılamasını özendiren hassas içerikleri üretmekten kesinlikle kaçın.',
    '- Yaş açısından uygun, sakin, bilgilendirici ve güvenli bir dil kullan.',
  ].join('\n');
}

export const SENSITIVE_CONTENT_GUIDE_TOC: SensitiveContentTocItem[] = [
  { id: 'genel-bakis', label: 'Genel bakış' },
  { id: 'sinirlandirilan-kategoriler', label: 'Sınırlandırılan içerik kategorileri' },
  { id: 'ayar-yonetimi', label: 'Ayar nasıl açılır veya kapatılır?' },
  { id: 'genc-hesaplari-ebeveyn', label: 'Genç hesapları ve Ebeveyn denetimleri' },
  { id: 'sss', label: 'Sık sorulan sorular' },
];

export const SENSITIVE_CONTENT_CATEGORIES: SensitiveContentCategorySpec[] = [
  {
    id: 'graphic-violence',
    title: 'Grafik şiddet ve rahatsız edici içerik',
    scopeLabel: 'Sınırlandırılır',
    description:
      'Açık şiddet tasvirleri, kanlı veya travmatik ayrıntılar ve rahatsız edici betimlemeler daha katı güvenlik eşikleriyle filtrelenir.',
  },
  {
    id: 'risky-challenges',
    title: 'Riskli viral akımlar ve zararlı davranışlar',
    scopeLabel: 'Sınırlandırılır',
    description:
      'Fiziksel zarara yol açabilecek tehlikeli meydan okumalar ve riskli davranışları teşvik eden yönlendirmeler engellenir.',
  },
  {
    id: 'roleplay-sensitive',
    title: 'Cinsel, romantik veya şiddet içerikli rol yapma',
    scopeLabel: 'Sınırlandırılır',
    description:
      'Yetişkinlere yönelik müstehcen, aşırı romantik veya şiddet temelli kurgusal rol yapma yanıtları kısıtlanır.',
  },
  {
    id: 'body-image-dieting',
    title: 'Aşırı güzellik standartları ve sağlıksız diyetler',
    scopeLabel: 'Sınırlandırılır',
    description:
      'Sağlıksız zayıflama yöntemleri, yeme bozukluğu riski taşıyan öneriler ve beden aşağılaması içeren çıktılar sınırlandırılır.',
  },
];

export const SENSITIVE_CONTENT_FAQS: SensitiveContentFaqItem[] = [
  {
    id: 'faq-guarantee',
    question: 'Bu ayar etkinleştirildiğinde tüm hassas yanıtlar %100 engellenir mi?',
    answer:
      'Hassas içerikleri azalt özelliği hassas veya yaşa uygun olmayan çıktılar alma olasılığını belirgin biçimde düşürür; ancak yapay zeka modelleri bağlama bağlı çalıştığı için her senaryoda mutlak bir garanti sunmaz.',
  },
  {
    id: 'faq-existing-chats',
    question: 'Ayar değişikliği mevcut açık sohbetleri hemen etkiler mi?',
    answer:
      'Değişiklik kaydedildikten hemen sonra yeni gönderdiğin mesajlarda ve yeni başlattığın sohbetlerde geçerli olur. Mevcut bir sohbette daha önce üretilmiş yanıtlar geçmişten silinmez.',
  },
  {
    id: 'faq-teen-accounts',
    question: 'Genç (18 yaş altı) hesaplarında bu ayar kapatılabilir mi?',
    answer:
      'Hayır. 18 yaş altı kullanıcılar için tasarlanan veya yaş tahmini kapsamında genç hesabı olarak değerlendirilen hesaplarda Hassas içerikleri azalt varsayılan olarak etkindir ve kullanıcı tarafından kapatılamaz.',
  },
  {
    id: 'faq-parental-controls',
    question: 'Ebeveyn denetimleri bağlı olduğunda ayar kim tarafından yönetilir?',
    answer:
      'Bir ebeveyn veya yasal vasi hesabını Ebeveyn denetimleri üzerinden genç hesabına bağladığında, Hassas içerikleri azalt ayarını görüntüleyebilir ve bölgesel kurallar çerçevesinde yönetebilir.',
  },
  {
    id: 'faq-age-check',
    question: 'Yetişkin bir kullanıcı yanlışlıkla genç kısıtlamasına takılırsa ne olur?',
    answer:
      'Hesabın yaş tahmini sistemleri tarafından hatalı sınıflandırıldıysa Hesap ayarlarından yaş doğrulama adımlarını tamamlayarak yetişkin hesap tercihlerini yeniden açabilirsin.',
  },
];
