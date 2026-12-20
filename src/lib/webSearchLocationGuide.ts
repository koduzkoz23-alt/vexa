export type WebSearchGuideSectionId =
  | 'genel-bakis'
  | 'paylasilan-bilgiler'
  | 'bellek-ve-arama'
  | 'konum'
  | 'konum-yonetimi'
  | 'yerel-sonuclar'
  | 'sss';

export interface WebSearchGuideTocItem {
  id: WebSearchGuideSectionId;
  label: string;
}

export interface LocationDataHandlingRow {
  id: string;
  dataItem: string;
  handlingLabel: string;
  sharedWithProviders: boolean;
  description: string;
}

export interface SearchMemoryRewriteExample {
  id: string;
  scenario: string;
  userPrompt: string;
  memorySignal: string;
  queryWithoutMemory: string;
  queryWithMemory: string;
}

export interface WebSearchGuideFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const WEB_SEARCH_GUIDE_TOC: WebSearchGuideTocItem[] = [
  { id: 'genel-bakis', label: 'Genel bakış' },
  { id: 'paylasilan-bilgiler', label: 'Arama sağlayıcılarıyla paylaşılan bilgiler' },
  { id: 'bellek-ve-arama', label: 'Bellek ile arama kişiselleştirme' },
  { id: 'konum', label: 'Konum' },
  { id: 'konum-yonetimi', label: 'Konum paylaşımını yönetme' },
  { id: 'yerel-sonuclar', label: 'Yerel arama sonuçlarını iyileştirme' },
  { id: 'sss', label: 'Sık sorulan sorular' },
];

export const LOCATION_DATA_HANDLING_ROWS: LocationDataHandlingRow[] = [
  {
    id: 'disassociated-query',
    dataItem: 'Ayrıştırılmış arama sorgusu',
    handlingLabel: 'Paylaşılabilir',
    sharedWithProviders: true,
    description:
      'Sohbet bağlamından bağımsız, yalnızca güncel bilgi getirmek için yeniden yazılmış sade arama ifadesi harici arama sağlayıcılarına iletilir.',
  },
  {
    id: 'memory-query-context',
    dataItem: 'Bellekten türetilen arama tercihi',
    handlingLabel: 'Yalnızca anahtar kelime',
    sharedWithProviders: true,
    description:
      'Bellek ve Web araması açıkken ilgi alanın veya tercih ettiğin düzey gibi kısa bir ipucu yalnızca arama ifadesini netleştirmek için eklenebilir; ham bellek listen gönderilmez.',
  },
  {
    id: 'general-location',
    dataItem: 'IP tabanlı genel konum',
    handlingLabel: 'Paylaşılabilir',
    sharedWithProviders: true,
    description:
      'Şehir veya bölge düzeyindeki yaklaşık konum bağlamı; hava durumu, yerel bilim etkinlikleri ve yakınındaki önerileri iyileştirmek için kullanılabilir.',
  },
  {
    id: 'precise-location',
    dataItem: 'Hassas konum izni',
    handlingLabel: 'Tercihe bağlı',
    sharedWithProviders: false,
    description:
      'Yalnızca Veri kontrollerindeki Konum ayarını açtığında ve tarayıcı izni verdiğinde yerel önerilerin isabetini artırmak için değerlendirilir.',
  },
  {
    id: 'raw-ip-identity',
    dataItem: 'Gerçek IP adresi ve hesap profili',
    handlingLabel: 'Paylaşılmaz',
    sharedWithProviders: false,
    description:
      'Doğrudan IP adresin, adın, sohbet geçmişin veya Vexa hesap kimliğin üçüncü taraf arama iş ortaklarına aktarılmaz.',
  },
];

export const SEARCH_MEMORY_REWRITE_EXAMPLES: SearchMemoryRewriteExample[] = [
  {
    id: 'astro-level',
    scenario: 'Araştırma düzeyi tercihi',
    userPrompt: 'Bu hafta açıklanan en yeni ötegezegen bulgularını özetle',
    memorySignal: 'Kullanıcı astrofizik alanında teknik ve hakemli kaynakları tercih ediyor',
    queryWithoutMemory: 'yeni ötegezegen keşifleri 2026',
    queryWithMemory: '2026 ötegezegen spektroskopi astrofizik araştırmaları',
  },
  {
    id: 'dev-stack',
    scenario: 'Çalışma aracı bağlamı',
    userPrompt: 'Yeni sürüm notlarını ve uyumluluk değişikliklerini kontrol et',
    memorySignal: 'Kullanıcı TypeScript ve Linux ortamında geliştirme yapıyor',
    queryWithoutMemory: 'son sürüm notları uyumluluk değişiklikleri',
    queryWithMemory: 'TypeScript Linux runtime son sürüm değişiklik notları',
  },
];

export const WEB_SEARCH_GUIDE_FAQS: WebSearchGuideFaqItem[] = [
  {
    id: 'faq-memory-search-personalization',
    question:
      'Vexa arama sağlayıcılarına gönderilen sorguları kişiselleştirmek için Belleğimi nasıl kullanır?',
    answer:
      'Belleği etkinleştir açık olduğunda Vexa, sorunun yanıtını daha isabetli bulabilmek için belleğindeki ilgili tercihleri (örneğin çalıştığın alan veya teknik düzey) kısa arama anahtar sözcüklerine dönüştürebilir. Kayıtlı bellek listenin tamamı, özel talimatların ya da kişisel profilin arama sağlayıcılarıyla paylaşılmaz.',
  },
  {
    id: 'faq-disable-memory-search',
    question: 'Arama sorgularının Bellek ile kişiselleştirilmesini nasıl durdurabilirim?',
    answer:
      'Ayarlar → Kişiselleştirme bölümünden "Belleği etkinleştir" anahtarını kapattığında Vexa arama sorgularını artık belleğine göre uyarlamaz. Dilersen yalnızca "Web araması" anahtarını kapatarak otomatik web aramalarını da durdurabilirsin.',
  },
  {
    id: 'faq-offline-city',
    question: 'Konum ayarım kapalıyken yine de yerel sonuç alabilir miyim?',
    answer:
      'Evet. Konum paylaşımını kapalı tutsan bile soruna doğrudan şehir, ilçe veya ülke adını ekleyerek (örneğin "İzmir haftalık gökyüzü gözlem saatleri") ilgili bölgeye yönelik güncel arama sonuçları alabilirsin.',
  },
  {
    id: 'faq-raw-ip',
    question: 'Gerçek IP adresim harici arama sağlayıcılarıyla paylaşılıyor mu?',
    answer:
      'Hayır. Vexa, yalnızca bölgesel sonuçları iyileştirmek amacıyla IP adresinden türetilen genel konum bağlamını kullanabilir; ham IP adresin ve kişisel hesap bilgilerin üçüncü taraf arama sağlayıcılarına iletilmez.',
  },
  {
    id: 'faq-query-rewrite',
    question: 'Sohbetimde yazdığım cümle olduğu gibi arama motoruna mı gönderilir?',
    answer:
      'Hayır. Sistem, kişisel sohbet geçmişini aktarmadan yalnızca aranan konuyu yansıtan kısa ve kimliğinden arındırılmış bir arama sorgusu oluşturarak güncel kaynakları tarar.',
  },
];
