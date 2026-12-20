export interface CookiePolicyTocItem {
  id: string;
  label: string;
}

export interface CookieCategorySpec {
  id: 'strictly_necessary' | 'analytics' | 'marketing_measurement' | 'personalized_marketing';
  title: string;
  purpose: string;
  examples: string;
  retention: string;
  canDisable: boolean;
}

export interface CookiePolicyFaq {
  id: string;
  question: string;
  answer: string;
}

export const COOKIE_POLICY_TOC: CookiePolicyTocItem[] = [
  { id: 'genel-bakis', label: 'Genel bakış' },
  { id: 'cerez-turleri', label: 'Kullandığımız çerez türleri' },
  { id: 'cerez-kategorileri', label: 'Çerez kategorileri ve örnekler' },
  { id: 'tercihleri-yonetme', label: 'Çerez tercihlerini yönetme' },
  { id: 'guncellemeler', label: 'Güncellemeler ve SSS' },
];

export const COOKIE_CATEGORY_SPECS: CookieCategorySpec[] = [
  {
    id: 'strictly_necessary',
    title: 'Kesinlikle gerekli',
    purpose:
      'Hizmetlerin güvenli biçimde çalışması, oturum bütünlüğü, kimlik doğrulama ve temel ayarların korunması için zorunludur.',
    examples: 'vexa_conversations_v1, vexa_data_controls_v1, oturum belirteci',
    retention: 'Oturum / Kalıcı',
    canDisable: false,
  },
  {
    id: 'analytics',
    title: 'Analitik',
    purpose:
      'Ziyaretçilerin platformu nasıl kullandığını anlamamıza, hata tanılamaya ve arayüz performansını iyileştirmemize yardımcı olur.',
    examples: 'vexa_perf_metrics, oturum-sayfa-olcumu',
    retention: '12 aya kadar',
    canDisable: true,
  },
  {
    id: 'marketing_measurement',
    title: 'Pazarlama ölçümü',
    purpose:
      'Bilim yayınları, bültenler ve kampanya yönlendirmelerinin etkinliğini ölçmek için kullanılır.',
    examples: 'vexa_kampanya_olcumu, yonlendirme_etiketi',
    retention: '90 gün',
    canDisable: true,
  },
  {
    id: 'personalized_marketing',
    title: 'Kişiye özel pazarlama',
    purpose:
      'Vexa’nın üçüncü taraf platformlardaki tanıtım ve duyuru faaliyetlerini ilgi alanlarına göre uyarlamasına yardımcı olur.',
    examples: 'vexa_ilgi_tercihi, kampanya_segmenti',
    retention: '90 gün',
    canDisable: true,
  },
];

export const COOKIE_POLICY_FAQS: CookiePolicyFaq[] = [
  {
    id: 'cookie-faq-block',
    question: 'Tarayıcımdan tüm çerezleri engellersem ne olur?',
    answer:
      'Zorunlu çerezleri veya yerel depolamayı tamamen engellemek; sohbet geçmişinin korunmasını, tercihlerin hatırlanmasını ve bazı güvenlik denetimlerinin düzgün çalışmasını engelleyebilir.',
  },
  {
    id: 'cookie-faq-gpc',
    question: 'Küresel Gizlilik Denetimi (GPC) gibi tarayıcı sinyalleri destekleniyor mu?',
    answer:
      'Evet. Geçerli gizlilik düzenlemelerinin uygulandığı bölgelerde tarayıcın tarafından iletilen tanınmış vazgeçme sinyallerine saygı gösterilir.',
  },
  {
    id: 'cookie-faq-change',
    question: 'Çerez tercihlerimi daha sonra nereden değiştirebilirim?',
    answer:
      'Ayarlar → Veri ve Gizlilik → Veri kontrolleri altındaki Çerez tercihleri veya Pazarlama gizliliği bölümünden tüm isteğe bağlı ayarları dilediğin zaman açıp kapatabilirsin.',
  },
];
