export interface CustomInstructionsGuideTocItem {
  id: string;
  label: string;
}

export interface CustomInstructionFieldSpec {
  id: 'response-style' | 'nickname' | 'occupation' | 'about-user';
  fieldName: string;
  purpose: string;
  example: string;
}

export interface CustomInstructionExampleCard {
  id: string;
  role: string;
  aboutSnippet: string;
  responseSnippet: string;
  effect: string;
}

export interface CustomInstructionsGuideFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const CUSTOM_INSTRUCTIONS_GUIDE_TOC: CustomInstructionsGuideTocItem[] = [
  { id: 'genel-bakis', label: 'Genel bakış' },
  { id: 'nasil-eklenir', label: 'Nasıl eklenir?' },
  { id: 'alan-rehberi', label: 'Alanlara neler yazılmalı?' },
  { id: 'ornekler', label: 'Örnek talimatlar' },
  { id: 'kapsam-ve-oncelik', label: 'Kapsam ve öncelik' },
  { id: 'gizlilik-ve-silme', label: 'Sınırlar, düzenleme ve gizlilik' },
  { id: 'sss', label: 'Sık sorulan sorular' },
];

export const CUSTOM_INSTRUCTION_FIELD_SPECS: CustomInstructionFieldSpec[] = [
  {
    id: 'response-style',
    fieldName: 'Yanıt talimatları (ana metin alanı)',
    purpose:
      'Vexa’nın yanıt uzunluğu, dili, anlatım biçimi, kaynak kullanımı veya üslup kurallarını belirler.',
    example: 'Örneğin, yanıtları kısa tut; karmaşık konuları 3 maddede özetle.',
  },
  {
    id: 'nickname',
    fieldName: 'Takma ad',
    purpose: 'Asistanın sohbet sırasında sana hangi isim veya unvanla hitap edeceğini seçer.',
    example: 'Berk, Kaşif veya Dr. Yılmaz',
  },
  {
    id: 'occupation',
    fieldName: 'Meslek',
    purpose:
      'Örneklerin, teknik derinliğin ve açıklamaların uzmanlık alanına uygun seçilmesini sağlar.',
    example: 'Astrofizik öğrencisi, yazılım mimarı veya fen bilimleri öğretmeni',
  },
  {
    id: 'about-user',
    fieldName: 'Hakkında daha fazlası',
    purpose:
      'Yanıtlarda dikkate alınacak ilgi alanlarını, çalışma hedeflerini, değerlerini veya öğrenme tercihlerini aktarır.',
    example: 'Uzay teknolojileriyle ilgileniyorum, açıklamaların görsel benzetmeler içermesini severim.',
  },
];

export const CUSTOM_INSTRUCTION_EXAMPLE_CARDS: CustomInstructionExampleCard[] = [
  {
    id: 'science-research',
    role: 'Bilimsel Araştırma',
    aboutSnippet: 'Fizik yüksek lisans öğrencisiyim; astrofizik ve kuantum optiği çalışıyorum.',
    responseSnippet: 'Önce 2 cümlelik sezgisel bir özet ver, ardından denklemsel mantığı açıkla.',
    effect: 'Temel kavramları tekrar etmeden doğrudan akademik düzeyde yanıtlar üretir.',
  },
  {
    id: 'software-engineering',
    role: 'Yazılım & Sistem Geliştirme',
    aboutSnippet: 'TypeScript, Node.js ve dağıtık sistemler üzerine çalışıyorum.',
    responseSnippet: 'Varsayımları kısaca belirt, doğrudan uygulanabilir ve temiz kod örnekleri sun.',
    effect: 'Giriş cümlelerini kısaltır, tip güvenli ve üretime hazır çözümlere odaklanır.',
  },
  {
    id: 'education-learning',
    role: 'Öğrenme ve Anlatım',
    aboutSnippet: 'Konuları günlük yaşam analojileri ve adım adım örneklerle daha kolay öğreniyorum.',
    responseSnippet: 'Jargonu sadeleştir, her yeni terimi bir örnekle açıkla ve sonunda 3 soru sor.',
    effect: 'Soyut konuları anlaşılır kılar ve aktif öğrenmeyi destekler.',
  },
  {
    id: 'executive-brief',
    role: 'Kısa ve Net Özet',
    aboutSnippet: 'Yoğun toplantı günlerinde hızlı karar alabilmem için net özetlere ihtiyacım var.',
    responseSnippet: 'Yanıtları kısa tut; en başta 3 maddelik karar özeti ver.',
    effect: 'Uzun açıklamalar yerine taranabilir ve aksiyon odaklı yanıtlar oluşturur.',
  },
];

export const CUSTOM_INSTRUCTIONS_GUIDE_FAQS: CustomInstructionsGuideFaqItem[] = [
  {
    id: 'faq-new-chats-only',
    question: 'Özel talimatlarımı güncellediğimde mevcut sohbetlerim değişir mi?',
    answer:
      'Güncellediğin özel talimatlar yeni başlattığın tüm sohbetlerde ve mevcut sohbette göndereceğin yeni mesajlarda hemen dikkate alınır; ancak daha önce üretilmiş eski mesajlar geriye dönük olarak değişmez.',
  },
  {
    id: 'faq-partial-fields',
    question: 'Tüm alanları doldurmam zorunlu mu?',
    answer:
      'Hayır. Yalnızca senin için anlamlı olan alanları doldurabilirsin. Örneğin sadece yanıt talimatları kutusuna "Yanıtları kısa tut" yazıp Takma ad veya Meslek alanlarını boş bırakabilirsin.',
  },
  {
    id: 'faq-character-limits',
    question: 'Özel talimatlar alanlarında karakter sınırı var mı?',
    answer:
      'Evet. Yanıt talimatları ve Hakkında daha fazlası alanlarının her biri en fazla 2.000 karakter, Takma ad 120 karakter ve Meslek alanı 200 karakter alabilir. Kısa, net ve birbirini tekrar etmeyen kurallar en tutarlı sonucu verir.',
  },
  {
    id: 'faq-single-chat-override',
    question: 'Tek bir sohbette özel talimatlarımın dışına çıkabilir miyim?',
    answer:
      'Evet. Belirli bir mesajda farklı bir biçim veya ton istersen (örneğin "Bu yanıtı uzun ve hikâyeleştirerek yaz"), istemindeki doğrudan talep o yanıt için genel özel talimatlarının önüne geçer.',
  },
  {
    id: 'faq-vs-memory-and-tone',
    question: 'Özel talimatlar, Bellek ve Temel üslup seçenekleriyle nasıl birlikte çalışır?',
    answer:
      'Temel üslup ve ton genel konuşma karakterini, Bellek zaman içinde öğrenilen olguları, Özel talimatlar ise değişmeyen açık kurallarını belirler. Üçü birlikte tutarlı bir yanıt profili oluşturur.',
  },
  {
    id: 'faq-clear-instructions',
    question: 'Özel talimatları nasıl sıfırlayabilirim?',
    answer:
      'Ayarlar → Kişiselleştirme → Özel talimatlar → Düzenle ekranına gidip alanların içeriğini sildikten sonra sağ üstteki Kaydet düğmesine basman yeterlidir.',
  },
];
