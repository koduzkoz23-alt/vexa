export interface SharingGuideTocItem {
  id: string;
  label: string;
}

export interface SharingInclusionSpec {
  id: string;
  contentType: string;
  includedLabel: string;
  isIncluded: boolean;
  description: string;
}

export interface SharingGuideFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const SHARING_GUIDE_TOC: SharingGuideTocItem[] = [
  { id: 'genel-bakis', label: 'Genel bakış' },
  { id: 'sohbet-paylasimi', label: 'Sohbet ve yanıt paylaşma' },
  { id: 'zamanlanmis-gorevler', label: 'Zamanlanmış görevleri paylaşma' },
  { id: 'neler-dahil', label: 'Bağlantıya neler dahildir?' },
  { id: 'yonetim-ve-silme', label: 'Bağlantıları yönetme ve silme' },
  { id: 'sss', label: 'Sık sorulan sorular' },
];

export const SHARING_INCLUSION_SPECS: SharingInclusionSpec[] = [
  {
    id: 'chat-snapshot',
    contentType: 'Sohbet geçmişi veya tekil yanıt',
    includedLabel: 'Dahil edilir',
    isIncluded: true,
    description:
      'Bağlantı oluşturulduğu andaki seçili mesajlar, görseller veya tekil asistan yanıtı anlık görüntü olarak paylaşılır.',
  },
  {
    id: 'scheduled-task-def',
    contentType: 'Zamanlanmış görev yönergesi ve takvim',
    includedLabel: 'Dahil edilir',
    isIncluded: true,
    description:
      'Görevin başlığı, yönerge metni, tekrar zamanlaması ve özgün saat dilimi alıcının kendi hesabında kurabilmesi için aktarılır.',
  },
  {
    id: 'profile-identity',
    contentType: 'Profil adı ve hesap kimliği',
    includedLabel: 'Hariç tutulur',
    isIncluded: false,
    description:
      'Paylaşılan bağlantılar varsayılan olarak hesabına erişim vermez; profil adın, belleğin ve özel talimatların gizli tutulur.',
  },
  {
    id: 'past-runs-plugins',
    contentType: 'Önceki görev çıktıları ve eklenti izinleri',
    includedLabel: 'Hariç tutulur',
    isIncluded: false,
    description:
      'Zamanlanmış görevlerin önceki çalışma sonuçları, yerel dosyalar ve bağlı uygulama yetkileri paylaşılmaz; alıcı kendi hesabıyla çalıştırır.',
  },
];

export const SHARING_GUIDE_FAQS: SharingGuideFaqItem[] = [
  {
    id: 'faq-original-safe',
    question: 'Paylaşılan bir bağlantıyı sildiğimde orijinal sohbetim de silinir mi?',
    answer:
      'Hayır. Paylaşılan bir bağlantının silinmesi yalnızca başkalarının o bağlantı üzerinden içeriği görüntülemesini engeller. Orijinal sohbetin, görsellerin veya zamanlanmış görevin hesabında kalmaya devam eder.',
  },
  {
    id: 'faq-revoke-access',
    question: 'Paylaşılan bağlantıya erişimi nasıl kalıcı olarak kesebilirim?',
    answer:
      'Ayarlar → Veri kontrolleri → Paylaşılan bağlantılar → Yönet yolunu izleyerek dilediğin bağlantıyı silebilirsin. Bağlantı silindikten sonra adrese tıklayan kişiler içeriğe artık erişemez.',
  },
  {
    id: 'faq-task-history',
    question: 'Zamanlanmış bir görevi paylaştığımda geçmiş sonuçlarım karşı tarafa görünür mü?',
    answer:
      'Hayır. Paylaşılan zamanlanmış görev yalnızca görev başlığını, talimatını, çalışma takvimini ve saat dilimini içerir; önceki çalıştırma sonuçların, kayıtlı belleğin veya bağlı uygulama izinlerin paylaşılmaz.',
  },
  {
    id: 'faq-expiration',
    question: 'Paylaşılan bağlantıların otomatik bir son kullanma tarihi var mı?',
    answer:
      'Hayır. Oluşturulan paylaşılan bağlantılar sen onları Paylaşılan bağlantılar ekranından manuel olarak kaldırana kadar aktif kalır; bu yüzden gizli veriler içeren sohbetleri paylaşmadan önce içeriği gözden geçirmen önerilir.',
  },
];
