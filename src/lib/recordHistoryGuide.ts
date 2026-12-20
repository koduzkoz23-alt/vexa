export type RecordHistoryGuideSectionId =
  | 'genel-bakis'
  | 'nasil-calisir'
  | 'ozel-talimatlar-iliskisi'
  | 'kapsam-ve-oncelik'
  | 'gizlilik-ve-kontrol'
  | 'sss';

export interface RecordHistoryGuideTocItem {
  id: RecordHistoryGuideSectionId;
  label: string;
}

export interface RecordHistoryWorkflowStep {
  id: string;
  stepNumber: string;
  title: string;
  description: string;
}

export interface RecordHistoryLayerComparisonRow {
  id: string;
  layerName: string;
  whenUsed: string;
  priorityRule: string;
  managementPath: string;
}

export interface RecordHistoryPrivacyRule {
  id: string;
  action: string;
  outcome: string;
  detail: string;
}

export interface RecordHistoryFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const RECORD_HISTORY_GUIDE_TOC: RecordHistoryGuideTocItem[] = [
  { id: 'genel-bakis', label: 'Genel bakış' },
  { id: 'nasil-calisir', label: 'Nasıl çalışır?' },
  { id: 'ozel-talimatlar-iliskisi', label: 'Özel talimatlar ile ilişkisi' },
  { id: 'kapsam-ve-oncelik', label: 'Öncelik ve kapsam' },
  { id: 'gizlilik-ve-kontrol', label: 'Gizlilik ve kontrol' },
  { id: 'sss', label: 'Sık sorulan sorular' },
];

export const RECORD_HISTORY_WORKFLOW_STEPS: RecordHistoryWorkflowStep[] = [
  {
    id: 'step-capture',
    stepNumber: '01',
    title: 'Kayıt dökümleri ve notlar düzenlenir',
    description:
      'Toplantı, sesli oturum veya çalışma notlarından oluşan kayıt dökümlerindeki kararlar, tarihler ve açık başlıklar erişilebilir hale getirilir.',
  },
  {
    id: 'step-match',
    stepNumber: '02',
    title: 'Yeni sorunla ilgili bağlam eşleşir',
    description:
      'Bir soru sorduğunda Vexa, yalnızca yanıtı güçlendirecek ilgili kayıt dökümü ve not bölümlerini bağlama dahil eder.',
  },
  {
    id: 'step-align',
    stepNumber: '03',
    title: 'Özel talimatlarla birleşir',
    description:
      'Kayıtlardan gelen içerik; belirlediğin Özel Talimatlar, hitap biçimi ve yanıt formatı kurallarına göre biçimlendirilir.',
  },
  {
    id: 'step-deliver',
    stepNumber: '04',
    title: 'Tekrar gerektirmeyen yanıt üretilir',
    description:
      'Önceki toplantı notlarını her konuşmaya yeniden yapıştırmadan kararlar, aksiyonlar ve özetler üzerinde doğrudan çalışabilirsin.',
  },
];

export const RECORD_HISTORY_EXAMPLE_COMPARE = {
  prompt: 'Geçen haftaki ürün değerlendirmesinde hangi kararları ertelemiştik?',
  whenEnabled:
    'Vexa ilgili kayıt dökümünü ve alınan notları tarar; ertelenen maddeleri sorumlu kişiler ve tarih bağlamıyla, Özel Talimatlarındaki özet formatına uygun biçimde listeler.',
  whenDisabled:
    'Kayıt geçmişi referansı kapalı olduğu için Vexa önceki dökümlere başvurmaz; yanıt verebilmesi için ilgili notları sohbete senin yapıştırman gerekir.',
};

export const RECORD_HISTORY_LAYER_COMPARISON: RecordHistoryLayerComparisonRow[] = [
  {
    id: 'layer-record-history',
    layerName: 'Kayıt geçmişini referans al',
    whenUsed:
      'Önceki sesli kayıt dökümlerindeki konuşma ayrıntıları, toplantı özetleri ve notlardan olgusal bağlam gerektiğinde.',
    priorityRule:
      'Bağlam kaynağıdır; ancak yanıt biçimi ve üslubu Özel Talimatlar ile o anki istemin kurallarına uyar.',
    managementPath: 'Ayarlar → Kişiselleştirme → Kayıt geçmişini referans al',
  },
  {
    id: 'layer-custom-instructions',
    layerName: 'Özel talimatlar',
    whenUsed:
      'Tüm sohbetlerde geçerli rol, hitap biçimi, teknik düzey ve çıktı kurallarını kalıcı olarak belirlemek istediğinde.',
    priorityRule:
      'Kayıtlardan veya bellekten gelen varsayımların önünde sabit davranış çerçevesi sunar.',
    managementPath: 'Ayarlar → Kişiselleştirme → Özel talimatlar → Düzenle',
  },
  {
    id: 'layer-memory',
    layerName: 'Bellek ve kayıtlı bellekler',
    whenUsed:
      'Kişisel çalışma tercihlerinin, uzmanlık alanının ve zamanla güncellenen özet bilgilerinin hatırlanmasında.',
    priorityRule:
      'Belleği etkinleştir açıkken çalışır; kayıt dökümlerini kalıcı tercih profilinle tamamlar.',
    managementPath: 'Ayarlar → Kişiselleştirme → Bellek özeti → Yönet',
  },
];

export const RECORD_HISTORY_PRECEDENCE_LEVELS = [
  {
    rank: '1. Öncelik',
    title: 'Mevcut sohbet istemin',
    detail:
      'Tek bir mesajda "Kayıt notlarını değil yalnızca şu metni baz al" veya farklı bir format istersen anlık talebin önceliklidir.',
  },
  {
    rank: '2. Öncelik',
    title: 'Özel talimatlar ve üslup ayarları',
    detail:
      'Yanıtların dili, uzunluğu, Takma ad ve Meslek bağlamı kayıt dökümlerinden gelen metinlerin nasıl sunulacağını belirler.',
  },
  {
    rank: '3. Öncelik',
    title: 'Kayıt dökümleri, notlar ve Bellek',
    detail:
      'Kayıt geçmişini referans al açıkken ilgili döküm ve notlar destekleyici bilgi olarak kullanılır; çelişki halinde güncel istemin geçerlidir.',
  },
];

export const RECORD_HISTORY_PRIVACY_RULES: RecordHistoryPrivacyRule[] = [
  {
    id: 'rule-toggle-off',
    action: 'Kayıt geçmişini referans al anahtarını kapatmak',
    outcome: 'Döküm ve notların kendisi silinmez',
    detail:
      'Vexa yeni yanıtlarda önceki kayıt dökümlerini ve notları taramayı hemen durdurur; mevcut kayıtların arşivinde kalmaya devam eder.',
  },
  {
    id: 'rule-delete-note',
    action: 'Belirli bir kayıt dökümünü veya notu silmek',
    outcome: 'İlgili içerik artık referans alınmaz',
    detail:
      'Bir kayıt veya not kalıcı olarak silindiğinde sonraki sohbet yanıtlarında o belgedeki bilgilere bir daha başvurulmaz.',
  },
  {
    id: 'rule-quick-response',
    action: 'Hızlı yanıtlar / Geçici bağlam',
    outcome: 'Kişisel kayıtlar dahil edilmez',
    detail:
      'Kişiselleştirmeyi devre dışı bırakan hızlı yanıt akışları veya kapalı bellek/referans ayarları önceki kayıt geçmişine erişmez.',
  },
  {
    id: 'rule-custom-override',
    action: 'Özel talimatlarla kapsamı daraltmak',
    outcome: 'Davranış kuralı her sohbette uygulanır',
    detail:
      'Özel talimatlar alanına örneğin "Toplantı notlarından yalnızca aksiyon maddelerini çıkar" gibi net kurallar yazarak çıktı biçimini sabitleyebilirsin.',
  },
];

export const RECORD_HISTORY_GUIDE_FAQS: RecordHistoryFaqItem[] = [
  {
    id: 'faq-what-is-referenced',
    question: 'Kayıt geçmişini referans al ayarı tam olarak neleri kapsar?',
    answer:
      'Bu ayar açıkken Vexa, daha önce oluşturduğun ses/toplantı kayıt dökümlerini ve bu kayıtlara bağlı notları yeni sorularını yanıtlarken ilgili bağlam olarak kullanabilir. Böylece geçmiş toplantılardaki kararları veya açık soruları her defasında yeniden aktarman gerekmez.',
  },
  {
    id: 'faq-custom-instructions-synergy',
    question: 'Özel talimatlar ile kayıt geçmişi referansı birlikte nasıl çalışır?',
    answer:
      'Özel talimatlar Vexa’nın sana nasıl yanıt vereceğini (örneğin kısa maddeler, teknik derinlik veya hitap şekli) belirler. Kayıt geçmişi referansı ise yanıtın içinde kullanılacak geçmiş döküm ve not bilgisini sağlar. İki özellik birbirini tamamlar; kayıt notları Özel Talimatlarında belirlediğin kuralların yerini almaz.',
  },
  {
    id: 'faq-disable-impact',
    question: 'Bu ayarı kapatırsam kayıtlarım veya notlarım silinir mi?',
    answer:
      'Hayır. Anahtarı kapattığında yalnızca Vexa’nın sohbet yanıtları üretirken önceki kayıt dökümlerini ve notları referans alması durdurulur. Kaydedilmiş dökümlerin ve notların silinmez; ayarı yeniden açtığında tekrar referans verilebilir hale gelir.',
  },
  {
    id: 'faq-single-chat-ignore',
    question: 'Tek bir sohbette kayıt dökümlerimin kullanılmasını istemiyorsam ne yapabilirim?',
    answer:
      'İlgili mesajında yalnızca sohbete eklediğin metne veya genel bilgiye dayanmasını istediğini açıkça belirtebilirsin. Geçici olarak tüm sohbetlerde referansı durdurmak içinse rehber üzerindeki veya Kişiselleştirme ekranındaki anahtarı kapatman yeterlidir.',
  },
  {
    id: 'faq-memory-vs-records',
    question: 'Belleği etkinleştir ile Kayıt geçmişini referans al arasındaki fark nedir?',
    answer:
      'Bellek, senin hakkında öğrenilen genel çalışma tercihlerini ve kayıtlı olguları kapsar. Kayıt geçmişini referans al ise özellikle geçmiş kayıt dökümlerine ve toplantı/çalışma notlarına atıfta bulunma yetkisini kontrol eder; ikisini birbirinden bağımsız olarak yönetebilirsin.',
  },
];
