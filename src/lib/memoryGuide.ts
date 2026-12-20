export interface MemoryGuideTocItem {
  id: string;
  label: string;
}

export interface MemoryLayerComparisonRow {
  id: string;
  aspect: string;
  savedMemory: string;
  historyReference: string;
}

export interface MemoryRetentionSpec {
  id: string;
  action: string;
  effectLabel: string;
  keepsMemory: boolean;
  detail: string;
}

export interface MemoryPersonalizationScope {
  id: 'chats' | 'files' | 'apps';
  title: string;
  description: string;
}

export interface MemoryGuideFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const MEMORY_GUIDE_TOC: MemoryGuideTocItem[] = [
  { id: 'genel-bakis', label: 'Genel bakış' },
  { id: 'bellegi-etkinlestirme', label: 'Belleği etkinleştirme' },
  { id: 'nasil-calisir', label: 'Bellek nasıl çalışır?' },
  { id: 'kontrol-ve-yonetim', label: 'Kontrol ve yönetim' },
  { id: 'silme-ve-gizlilik', label: 'Silme ve gizlilik' },
  { id: 'ozel-talimatlar-farki', label: 'Özel talimatlar farkı' },
  { id: 'sss', label: 'Sık sorulan sorular' },
];

export const MEMORY_PERSONALIZATION_SCOPES: MemoryPersonalizationScope[] = [
  {
    id: 'chats',
    title: 'Sohbetler ve bağlam',
    description:
      'Konuşmalarda paylaştığın ilgi alanları, anlatım tercihi ve devam eden araştırma başlıkları sonraki yanıtları şekillendirir.',
  },
  {
    id: 'files',
    title: 'Dosyalar ve Kitaplık',
    description:
      'Kitaplığa veya sohbetlere eklediğin belgelerdeki çalışma odağın ve biçim beklentilerin bellek bağlamıyla uyumlu hale getirilir.',
  },
  {
    id: 'apps',
    title: 'Bağlı uygulamalar',
    description:
      'Yetki verdiğin eklenti ve bağlayıcı kaynaklarından gelen iş akışları tercih ettiğin yanıt stiliyle bütünleştirilir.',
  },
];

export const MEMORY_LAYER_COMPARISON: MemoryLayerComparisonRow[] = [
  {
    id: 'scope',
    aspect: 'Ne saklanır?',
    savedMemory:
      'Eski kayıtlı bellekler listesinde tutulan ya da açıkça eklenen tercih, okuma notu ve çalışma hedefleri.',
    historyReference:
      'Bellek özeti ile sohbetler, dosyalar ve kayıt dökümlerinden otomatik güncellenen bağlam.',
  },
  {
    id: 'persistence',
    aspect: 'Güncellenme biçimi',
    savedMemory:
      'Kullanıcı tarafından tek tek eklenip silinene kadar sabit kalır; sohbet silinince otomatik kalkmaz.',
    historyReference:
      'Geliştirilmiş otomatik bellek yeni konuşmalarla birlikte kendini sürekli güncel tutar.',
  },
  {
    id: 'control',
    aspect: 'Doğrudan yönetim',
    savedMemory:
      'Bellek özeti altındaki "kayıtlı belleklerini" bağlantısından aranabilir, sıralanabilir veya silinebilir.',
    historyReference:
      'Bellek özeti > Yönet penceresinden incelenebilir ve Belleği etkinleştir anahtarıyla kontrol edilir.',
  },
];

export const MEMORY_RETENTION_SPECS: MemoryRetentionSpec[] = [
  {
    id: 'toggle-off',
    action: 'Belleği etkinleştir ayarını kapatmak',
    effectLabel: 'Mevcut kayıtlar korunur',
    keepsMemory: true,
    detail:
      'Vexa yeni yanıtlarda belleğini kullanmayı durdurur ancak daha önce eklediğin kayıtlı bellekler otomatik silinmez.',
  },
  {
    id: 'delete-chat',
    action: 'Tek bir sohbeti silmek',
    effectLabel: 'Kayıtlı bellek korunur',
    keepsMemory: true,
    detail:
      'Bir sohbeti sildiğinde yalnızca o konuşma kaldırılır; o sırada eklediğin veya yönettiğin kayıtlı bellek girdileri silinmez.',
  },
  {
    id: 'delete-memory-item',
    action: 'Bellek özeti > Yönet içinden öğe silmek',
    effectLabel: 'Kalıcı olarak silinir',
    keepsMemory: false,
    detail:
      'Silinen tekil bellek veya Tümünü temizle işlemi anında uygulanır ve sonraki yanıtlarda bir daha kullanılmaz.',
  },
  {
    id: 'quick-response',
    action: 'Hızlı yanıtlar / Geçici bağlam',
    effectLabel: 'Bellek kullanılmaz',
    keepsMemory: false,
    detail:
      'Hızlı genel yanıtlar veya belleğin kapalı olduğu oturumlar kişisel profiline ya da kayıtlı belleklerine başvurmaz.',
  },
];

export const MEMORY_GUIDE_FAQS: MemoryGuideFaqItem[] = [
  {
    id: 'faq-enable-memory-scope',
    question: 'Belleği etkinleştir seçeneği sohbetleri, dosyaları ve bağlı uygulamaları nasıl etkiler?',
    answer:
      'Bu seçenek açıkken Vexa, çalışma alanındaki sohbet tercihlerini, Kitaplık dosyalarına dair çalışma alışkanlıklarını ve yetkili bağlı uygulamalardan gelen bağlamı birleştirerek daha tutarlı yanıtlar üretir. Anahtarı kapattığında mevcut kayıtların silinmez ancak bu kişisel sinyaller yeni yanıtlarda kullanılmaz.',
  },
  {
    id: 'faq-delete-chat-vs-memory',
    question: 'Bir sohbeti sildiğimde kayıtlı belleklerim de silinir mi?',
    answer:
      'Hayır. Kayıtlı bellekler sohbet geçmişinden ayrı olarak saklanır. Bir sohbeti silmek yalnızca o konuşma dizisini kaldırır; bir bilgiyi tamamen unutturmak için Ayarlar → Kişiselleştirme → Bellek özeti → Yönet ekranından ilgili kaydı silmelisin.',
  },
  {
    id: 'faq-disable-memory',
    question: 'Belleği kapatırsam daha önce kaydettiğim bilgiler hemen silinir mi?',
    answer:
      'Hayır. Belleği etkinleştir anahtarını kapatmak yalnızca asistanın mevcut ve yeni sohbetlerde belleğe erişmesini durdurur. Kayıtlı belleklerin sen onları Yönet penceresinden silene kadar saklanmaya devam eder.',
  },
  {
    id: 'faq-search-personalization',
    question: 'Vexa web araması yaparken belleğimi nasıl kullanır?',
    answer:
      'Bellek ve Web araması açık olduğunda Vexa, arama sorgularını ilgi alanların veya çalışma bağlamınla daha uyumlu hale getirebilir. Aramaların genel kalmasını istersen Belleği etkinleştir veya Web araması seçeneğini dilediğin an kapatabilirsin.',
  },
  {
    id: 'faq-custom-instructions-diff',
    question: 'Kayıtlı bellekler ile Özel talimatlar arasındaki fark nedir?',
    answer:
      'Özel talimatlar tüm yanıtların tonunu, yapısını ve senin hakkındaki temel kuralları sabit olarak tanımlar. Kayıtlı bellekler ise zaman içinde çalışma alanına eklediğin spesifik bilgi parçalarını ve tercihleri esnek biçimde tutar.',
  },
  {
    id: 'faq-all-memories-clear',
    question: 'Tüm kayıtlı belleklerimi tek seferde nasıl temizlerim?',
    answer:
      'Kişiselleştirme ekranında Bellek özeti satırındaki Yönet düğmesine tıkla ve sol alttaki Tümünü temizle düğmesini seç. Bu işlem tüm kayıtlı bellek girdilerini anında sıfırlar.',
  },
];
