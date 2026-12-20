import type { SettingsSectionId } from './settingsCatalog.ts';

export type HelpResourceTopicId =
  | 'help-center'
  | 'privacy-center'
  | 'release-notes'
  | 'download-apps'
  | 'terms'
  | 'privacy-policy'
  | 'report-bug';

export interface HelpTopicNavItem {
  id: HelpResourceTopicId;
  label: string;
  group: 'kaynaklar' | 'politikalar';
}

export const HELP_TOPIC_NAV_ITEMS: HelpTopicNavItem[] = [
  { id: 'help-center', label: 'Yardım merkezi', group: 'kaynaklar' },
  { id: 'privacy-center', label: 'Gizlilik merkezi', group: 'kaynaklar' },
  { id: 'release-notes', label: 'Sürüm notları', group: 'kaynaklar' },
  { id: 'download-apps', label: 'Uygulamaları indir', group: 'kaynaklar' },
  { id: 'terms', label: 'Hizmet Şartları', group: 'politikalar' },
  { id: 'privacy-policy', label: 'Gizlilik Politikası', group: 'politikalar' },
  { id: 'report-bug', label: 'Hata bildir', group: 'politikalar' },
];

export interface HelpCenterArticle {
  id: string;
  category: string;
  title: string;
  summary: string;
  steps: string[];
  settingsSection?: SettingsSectionId;
  actionLabel?: string;
}

export const HELP_CENTER_REFERENCE_URL =
  'https://help.openai.com/tr-tr/collections/3742473-chatgpt';

export const HELP_CENTER_ARTICLES: HelpCenterArticle[] = [
  {
    id: 'profile-and-sharing',
    category: 'Hesap ve Profil',
    title: 'Profil sayfası, istatistikler ve paylaşım',
    summary:
      'Sol alt hesap menüsündeki Profil ekranından token kullanımınızı, aktif serilerinizi, vitrin sitelerinizi ve görünürlük ayarlarınızı yönetebilirsiniz.',
    steps: [
      'Profilinizi düzenlemek için sağ üstteki Düzenle butonunu açıp fotoğraf yükleyebilir veya avatar stili seçebilirsiniz.',
      'Başkalarının gördükleri bölümünden kullanım istatistikleri, etkinlik grafiği, eklentiler ve içgörüleri tek tek gizleyebilirsiniz.',
      'Paylaş penceresinden Herkese açık profil anahtarını açıp profil bağlantınızı kopyalayabilirsiniz.',
    ],
    settingsSection: 'account',
    actionLabel: 'Hesap ayarlarını aç',
  },
  {
    id: 'plugins-account-connect',
    category: 'Araçlar',
    title: 'Eklentileri e-posta hesabıyla bağlama ve izin onayı',
    summary:
      'Eklentiler doğrudan aktifleşmez; her eklentiyi kullanmadan önce e-posta hesabınızı seçip erişim izinlerini onaylamanız gerekir.',
    steps: [
      'Eklentiler ekranında bir eklentiye tıklayarak örnek istemleri ve detay bilgilerini inceleyin.',
      '+ veya Bağla butonuna basıp mevcut hesabınızı seçin veya yeni bir e-posta adresi girin.',
      'İzin onay ekranında hangi erişim kapsamlarını vereceğinizi belirleyin; bağlı hesapları Ayarlar > Eklentiler üzerinden yönetin.',
    ],
    settingsSection: 'plugins',
    actionLabel: 'Eklenti ayarlarını aç',
  },
  {
    id: 'files-and-context',
    category: 'Bilgi Tabanı',
    title: 'Dosya, belge ve teknik bağlam ekleme',
    summary:
      'Sohbete eklediğiniz kod dosyaları, PDF belgeleri, görseller ve kitaplık notları doğrudan yanıt bağlamına dahil edilir.',
    steps: [
      'Mesaj kutusunun solundaki + simgesini kullanarak görsel, PDF veya kaynak kod dosyası ekleyin.',
      'Kitaplık sekmesinde kendi belgelerinizi ve teknik notlarınızı düzenleyip tek tıkla sohbete aktarın.',
      'Derin düşünme seçeneğini açarak karmaşık kod inceleme ve mimari analizlerde daha kapsamlı yanıtlar alın.',
    ],
  },
  {
    id: 'temporary-chat',
    category: 'Sohbet ve Gizlilik',
    title: 'Geçici sohbet modu nasıl çalışır?',
    summary:
      'Sohbet üst çubuğundaki geçici sohbet simgesiyle başlattığınız görüşmeler Yakın zamanlılar listesine, cihaz belleğine ve buluta kaydedilmez.',
    steps: [
      'Sohbet penceresinin sağ üstündeki kesikli mesaj simgesine tıklayarak Geçici sohbeti açın.',
      'Bu moddayken yazılan mesajlar yalnızca mevcut oturum açık kaldığı sürece ekranda tutulur.',
      'Sayfayı yenilediğinizde veya normal sohbete geçtiğinizde geçici görüşme otomatik olarak temizlenir.',
    ],
  },
  {
    id: 'plans-and-usage',
    category: 'Hesap ve Profil',
    title: 'Planlar, yükseltme ve kullanım kotaları',
    summary:
      'Free, Go, Plus, Pro ve Kurumsal planlarının özelliklerini karşılaştırın ve aylık kullanım haklarınızı takip edin.',
    steps: [
      'Kenar çubuğundaki Yükselt butonundan plan seçeneklerini ve özellik farklarını inceleyebilirsiniz.',
      'Ayarlar > Kullanım bölümünden dönem içi kullanım özetinizi ve sıfırlanma süresini görüntüleyin.',
      'İstediğiniz zaman Ayarlar > Plan ve faturalama ekranından abonelik tercihlerinizi güncelleyin.',
    ],
    settingsSection: 'usage',
    actionLabel: 'Kullanım özetini aç',
  },
  {
    id: 'security-lockdown',
    category: 'Güvenlik',
    title: 'Passkey, YubiKey ve Kısıtlama Modu',
    summary:
      'Hesabınızı kimlik avına dayanıklı geçiş anahtarları, donanım güvenlik anahtarları ve Kısıtlama Modu ile koruyabilirsiniz.',
    steps: [
      'Ayarlar > Güvenlik ve giriş ekranından geçiş anahtarı veya MFA doğrulaması ekleyin.',
      'Yüksek riskli işlemlerde Kısıtlama Modu’nu açarak harici veri sızıntısı vektörlerini sınırlandırın.',
      'Özel eklentiler için İçerik Güvenlik Politikası (CSP) zorunluluğunu aynı bölümden yönetebilirsiniz.',
    ],
    settingsSection: 'security-signin',
    actionLabel: 'Güvenlik ve girişi aç',
  },
  {
    id: 'personalization-memory',
    category: 'Kişiselleştirme',
    title: 'Bellek, yanıt üslubu ve özel talimatlar',
    summary:
      'Vexa’nın yanıt tonunu, emoji ve başlık sıklığını ve sizin hakkınızda hatırlayacağı tercihleri özelleştirin.',
    steps: [
      'Kişiselleştirme sekmesinden Belleği etkinleştirip kayıtlı bellek özetlerini yönetebilirsiniz.',
      'Yanıt üslubu ve biçimi altından Samimiyet, Coşku ve Görsel yanıt düzeylerini seçebilirsiniz.',
      'Özel talimatlar alanına çalışma alanınıza özel kurallar ekleyebilirsiniz.',
    ],
    settingsSection: 'personalization',
    actionLabel: 'Kişiselleştirmeyi aç',
  },
  {
    id: 'maps-and-plugins',
    category: 'Araçlar',
    title: 'Haritalar keşfi ve Eklenti izinleri',
    summary:
      'Haritalar görünümünde isteğe bağlı konum izniyle yakınınızdaki mekanları arayabilir, Eklentiler alanında araç izin politikalarını belirleyebilirsiniz.',
    steps: [
      'Kenar çubuğunu özelleştirerek Haritalar ve Zamanlananlar bölümlerini üst menüye sabitleyebilirsiniz.',
      'Haritalar sayfasında konum paylaşımını dilediğiniz zaman açıp kapatabilirsiniz.',
      'Ayarlar > Eklentiler sekmesinden "Her zaman sor" veya "Yalnızca okuma" politikası seçebilirsiniz.',
    ],
    settingsSection: 'plugins',
    actionLabel: 'Eklenti ayarlarını aç',
  },
  {
    id: 'feedback-and-bugs',
    category: 'Destek',
    title: 'Geri bildirim paylaşma ve hata bildirimi',
    summary:
      'Karşılaştığınız sorunları veya yanıt kalitesiyle ilgili notlarınızı doğrudan Yardım > Hata bildir üzerinden iletin.',
    steps: [
      'Geri bildirim penceresinden ilgili etiketleri (Hata, Kötü sonuç, İyi sonuç, Güvenlik kontrolü vb.) seçin.',
      'Ayrıntıları yazın veya sağ alttaki mikrofon simgesiyle Türkçe sesli dikte kullanın.',
      'Gönderdiğiniz bildirimler kayıt koduyla saklanır ve oturum açıkken bulut hesabınızla eşitlenir.',
    ],
  },
];

export function filterHelpCenterArticles(
  articles: HelpCenterArticle[],
  query: string
): HelpCenterArticle[] {
  const q = query.trim().toLocaleLowerCase('tr-TR');
  if (!q) return articles;
  return articles.filter(
    (item) =>
      item.title.toLocaleLowerCase('tr-TR').includes(q) ||
      item.summary.toLocaleLowerCase('tr-TR').includes(q) ||
      item.category.toLocaleLowerCase('tr-TR').includes(q) ||
      item.steps.some((step) => step.toLocaleLowerCase('tr-TR').includes(q))
  );
}

export interface PrivacyCenterPillar {
  id: string;
  title: string;
  description: string;
  settingsSection: SettingsSectionId;
  actionLabel: string;
}

export const PRIVACY_CENTER_PILLARS: PrivacyCenterPillar[] = [
  {
    id: 'data-controls',
    title: 'Veri kontrolleri ve sohbet dışa aktarma',
    description:
      'Tüm sohbet geçmişinizi JSON olarak dışa aktarabilir, görüşmeleri topluca arşivleyebilir veya kalıcı olarak silebilirsiniz.',
    settingsSection: 'data-controls',
    actionLabel: 'Veri kontrollerini aç',
  },
  {
    id: 'cloud-sync-consent',
    title: 'Bulut eşitleme yalnızca doğrulanmış hesapla çalışır',
    description:
      'Google ile oturum açılmadığında sohbetler ve tercihler yalnızca kendi tarayıcınızın yerel depolamasında saklanır; geçici sohbetler hiçbir yere kaydedilmez.',
    settingsSection: 'account',
    actionLabel: 'Hesap ayarlarını incele',
  },
  {
    id: 'location-transparency',
    title: 'Haritalar ve Web araması konum şeffaflığı',
    description:
      'Konum bilgisi yalnızca siz Haritalar ekranında "Konumunu paylaş" iznini verdiğinizde kullanılır ve dilediğiniz anda iptal edilebilir.',
    settingsSection: 'safety-wellbeing',
    actionLabel: 'Güvenlik ve esenliği aç',
  },
  {
    id: 'memory-boundaries',
    title: 'Bellek ve kayıt geçmişi denetimi',
    description:
      'Kişiselleştirme belleğini istediğiniz zaman kapatabilir, saklanan bellek girdilerini tek tek inceleyip silebilirsiniz.',
    settingsSection: 'personalization',
    actionLabel: 'Bellek ayarlarını aç',
  },
];

export const PRIVACY_PORTAL_REFERENCE_URL =
  'https://privacy.openai.com/policies/tr/';
export const HELP_HOME_REFERENCE_URL = 'https://help.openai.com/tr-tr';

export interface PrivacyCenterSubCard {
  id:
    | 'memory'
    | 'personalized-ads'
    | 'location'
    | 'temporary-chat'
    | 'locked-chats'
    | 'plugins-apps'
    | 'mfa'
    | 'model-improvement'
    | 'export-delete';
  title: string;
  description: string;
  settingsSection: SettingsSectionId;
  actionType?: 'temporary-chat' | 'settings';
}

export interface PrivacyCenterOptionItem {
  id: 'personalized' | 'chat-privacy' | 'data-usage';
  title: string;
  summary: string;
  subCards: PrivacyCenterSubCard[];
}

export const PRIVACY_CENTER_OPTIONS: PrivacyCenterOptionItem[] = [
  {
    id: 'personalized',
    title: 'Kişiselleştirilmiş sohbetler ve reklamlar',
    summary:
      'Vexa’nın yanıt verme, ayrıntıları hatırlama ve sana uyum sağlama şeklini özelleştir.',
    subCards: [
      {
        id: 'memory',
        title: 'Bellek',
        description:
          'Vexa, sohbetler arasında faydalı ayrıntıları hatırlayabilir. Böylece aldığın yanıtlar zamanla sana daha özel hâle gelir.',
        settingsSection: 'personalization',
      },
      {
        id: 'personalized-ads',
        title: 'Kişiselleştirilmiş reklamlar',
        description:
          'Gördüğün reklamları kişiselleştirmek için verilerinin kullanılıp kullanılmayacağını seç.',
        settingsSection: 'data-controls',
      },
      {
        id: 'location',
        title: 'Konum',
        description:
          'Vexa’nın konum bilgilerini nasıl kullandığı hakkında daha fazla bilgi edin.',
        settingsSection: 'safety-wellbeing',
      },
    ],
  },
  {
    id: 'chat-privacy',
    title: 'Sohbet gizliliği',
    summary:
      'Sohbetlerinin nasıl kaydedildiğini, hatırlandığını ve korunduğunu kontrol et.',
    subCards: [
      {
        id: 'temporary-chat',
        title: 'Geçici sohbet',
        description:
          'Sohbet geçmişine veya belleğe kaydedilmeyen bir konuşma başlat.',
        settingsSection: 'data-controls',
        actionType: 'temporary-chat',
      },
      {
        id: 'locked-chats',
        title: 'Kilitli sohbetler',
        description:
          'Sohbetlerini PIN koduyla, yüz tanımayla veya parmak izinle koru.',
        settingsSection: 'security-signin',
      },
    ],
  },
  {
    id: 'data-usage',
    title: 'Veri kullanımı ve erişimi',
    summary:
      'Verilerinin nasıl kullanıldığını yönet ve hesabını güvende tutmaya yardımcı ol.',
    subCards: [
      {
        id: 'plugins-apps',
        title: 'Eklentiler ve uygulamalar',
        description:
          'Vexa’yı en sevdiğin araçlara bağladığında verilerin nasıl paylaşıldığı hakkında daha fazla bilgi edin.',
        settingsSection: 'plugins',
      },
      {
        id: 'mfa',
        title: 'Çok faktörlü kimlik doğrulama (MFA)',
        description:
          'Oturum açarken hesabını korumaya yardımcı olacak ek bir doğrulama adımı ekle.',
        settingsSection: 'security-signin',
      },
      {
        id: 'model-improvement',
        title: 'Model iyileştirme',
        description:
          'Sohbetlerinin Vexa’nın gelecekteki modellerini geliştirmeye yardımcı olup olmayacağını seç.',
        settingsSection: 'data-controls',
      },
      {
        id: 'export-delete',
        title: 'Verilerini dışa aktar veya sil',
        description:
          'Verilerinin bir kopyasını indir, sohbetleri sil veya hesabını kalıcı olarak sil.',
        settingsSection: 'data-controls',
      },
    ],
  },
];

export interface PrivacyApproachCardItem {
  id: 'no-sell' | 'keep-safe' | 'you-control' | 'model-training';
  title: string;
  description: string;
  highlights: string[];
  settingsSection: SettingsSectionId;
  actionLabel: string;
}

export const PRIVACY_CENTER_APPROACH_CARDS: PrivacyApproachCardItem[] = [
  {
    id: 'no-sell',
    title: 'Verilerini satmıyoruz',
    description:
      'Sohbetlerin, yüklediğin belgeler, profil bilgilerin veya kullanım alışkanlıkların hiçbir koşulda veri aracılarına ya da reklamverenlere satılmaz.',
    highlights: [
      'Kişisel veriler üzerinden reklam profillemesi yapılmaz.',
      'Veriler yalnızca talep ettiğin hizmeti çalıştırmak için işlenir.',
    ],
    settingsSection: 'data-controls',
    actionLabel: 'Veri kontrollerini aç',
  },
  {
    id: 'keep-safe',
    title: 'Bilgilerini güvende tutuyoruz',
    description:
      'Erişim kontrolleri, kimlik doğrulama ve katı güvenlik kurallarıyla çalışma alanı verilerini yetkisiz erişimlere karşı koruyoruz.',
    highlights: [
      'Geçiş anahtarı (Passkey) ve çok faktörlü doğrulama (MFA) desteği sunulur.',
      'Yüksek riskli işlemlerde Kısıtlama Modu etkinleştirilebilir.',
    ],
    settingsSection: 'security-signin',
    actionLabel: 'Güvenlik ve girişi aç',
  },
  {
    id: 'you-control',
    title: 'Verilerinin kontrolü sende',
    description:
      'Hangi sohbetlerin saklanacağına, hangi eklentilerin erişim alacağına ve profilinde nelerin görüneceğine doğrudan sen karar verirsin.',
    highlights: [
      'Sohbetlerini dışa aktarabilir, arşivleyebilir veya kalıcı olarak silebilirsin.',
      'Bağlı eklenti izinlerini dilediğin an iptal edebilirsin.',
    ],
    settingsSection: 'data-controls',
    actionLabel: 'Ayarları yönet',
  },
  {
    id: 'model-training',
    title:
      'Sohbetlerinin modellerimizi geliştirmek için kullanılıp kullanılmayacağına sen karar verirsin',
    description:
      'Model iyileştirme tercihlerini Veri kontrolleri ekranından istediğin zaman açıp kapatabilir, hassas konularda Geçici sohbet kullanabilirsin.',
    highlights: [
      'Geçici sohbetler iyileştirme ve eğitim süreçlerinden tamamen hariç tutulur.',
      'Tercih değişikliği ileriye dönük olarak hemen uygulanır.',
    ],
    settingsSection: 'data-controls',
    actionLabel: 'Veri tercihlerini aç',
  },
];

export interface PrivacyGuideArticle {
  id: 'world-knowledge' | 'account-security' | 'privacy-filter' | 'lockdown-mode';
  title: string;
  category: 'Gizlilik' | 'Güvenlik';
  readTime: string;
  summary: string;
  sections: Array<{ heading: string; body: string }>;
  settingsSection?: SettingsSectionId;
  actionLabel?: string;
}

export const PRIVACY_CENTER_ARTICLES: PrivacyGuideArticle[] = [
  {
    id: 'world-knowledge',
    title: 'Vexa gizliliği korurken dünya hakkında nasıl bilgi edinir?',
    category: 'Gizlilik',
    readTime: '8 dk okuma süresi',
    summary:
      'Güncel web aramaları, harita sorguları ve kaynak özetleri oluşturulurken kimlik bilgilerin ve özel sohbet geçmişin nasıl izole tutulur?',
    sections: [
      {
        heading: 'Sorgu düzeyinde veri izolasyonu',
        body: 'Bir araştırma veya güncel bilgi araması yaptığında yalnızca konuyu temsil eden kısa arama ifadesi kullanılır. Hesap kimliğin, e-posta adresin veya önceki özel sohbetlerin arama kaynağına iletilmez.',
      },
      {
        heading: 'Açık rızalı konum erişimi',
        body: 'Haritalar keşfinde konum bilgisi yalnızca sen "Konumunu paylaş" seçeneğini onayladığında kullanılır ve dilediğin an tarayıcı ya da uygulama içinden kapatılabilir.',
      },
      {
        heading: 'Şeffaf kaynak bağlantıları',
        body: 'Dış kaynaklardan alınan bilgiler mümkün olduğunda doğrudan kaynak bağlantısıyla birlikte gösterilir; böylece doğruluğu kendin teyit edebilirsin.',
      },
    ],
    settingsSection: 'safety-wellbeing',
    actionLabel: 'Güvenlik ve esenliği aç',
  },
  {
    id: 'account-security',
    title: 'Gelişmiş Hesap Güvenliği ile tanış',
    category: 'Güvenlik',
    readTime: '8 dk okuma süresi',
    summary:
      'Geçiş anahtarı (Passkey), çok faktörlü doğrulama ve aktif oturum yönetimiyle Vexa hesabını en yüksek seviyede koru.',
    sections: [
      {
        heading: 'Kimlik avına dayanıklı oturum açma',
        body: 'Parola yerine cihazının biyometrik doğrulaması veya donanım güvenlik anahtarı (ör. YubiKey) ile oturum açarak hesap ele geçirme riskini en aza indir.',
      },
      {
        heading: 'Aktif cihaz ve oturum denetimi',
        body: 'Tanımadığın bir oturum gördüğünde Güvenlik ve giriş ekranından ilgili bağlantıyı anında sonlandırabilirsin.',
      },
      {
        heading: 'Eklenti başına en az yetki ilkesi',
        body: 'Bağladığın her eklenti yalnızca onayladığın erişim kapsamıyla çalışır; ihtiyacın kalmayan bağlantıları tek tıkla kaldır.',
      },
    ],
    settingsSection: 'security-signin',
    actionLabel: 'Güvenlik ve girişi aç',
  },
  {
    id: 'privacy-filter',
    title: 'Vexa Gizlilik Filtresi ile tanış',
    category: 'Gizlilik',
    readTime: '8 dk okuma süresi',
    summary:
      'Sohbet sırasında hassas bilgileri, geçici notları ve paylaşım izinlerini tek bakışta yönetmeni sağlayan katmanlı koruma yaklaşımı.',
    sections: [
      {
        heading: 'Geçici sohbetle iz bırakmayan çalışma',
        body: 'Hassas taslaklar veya tek seferlik sorular için üst çubuktan Geçici sohbeti açarak görüşmenin yerel belleğe ve buluta yazılmasını engelleyebilirsin.',
      },
      {
        heading: 'Profil ve paylaşım sınırları',
        body: 'Profil ekranındaki Başkalarının gördükleri anahtarlarıyla kullanım istatistiklerini, etkinlik grafiğini, eklentileri ve içgörüleri tek tek gizleyebilirsin.',
      },
      {
        heading: 'İstek ve veri saklama şeffaflığı',
        body: 'Geri bildirim ve veri talebi ekranları üzerinden gönderdiğin tüm kayıtlar açık bir kodla listelenir ve dilediğin an incelenebilir.',
      },
    ],
    settingsSection: 'data-controls',
    actionLabel: 'Veri kontrollerini aç',
  },
  {
    id: 'lockdown-mode',
    title: 'Kısıtlama moduyla tanış',
    category: 'Güvenlik',
    readTime: '8 dk okuma süresi',
    summary:
      'Kritik belgeler ve yüksek gizlilik gerektiren projeler üzerinde çalışırken harici veri çıkışını sınırlayan sıkılaştırılmış güvenlik profili.',
    sections: [
      {
        heading: 'Harici eklenti ve ağ kısıtlaması',
        body: 'Kısıtlama Modu etkinleştirildiğinde güvenilmeyen dış bağlantılar ve yüksek yetkili eklenti çağrıları sınırlandırılır veya açık onay ister.',
      },
      {
        heading: 'İçerik Güvenlik Politikası (CSP) zorunluluğu',
        body: 'Özel uygulamalar ve araç bağlantıları sıkı CSP kuralları altında çalıştırılarak istenmeyen komut enjeksiyonları önlenir.',
      },
      {
        heading: 'Ne zaman kullanılmalı?',
        body: 'Müşteri sırları, kaynak kod denetimleri veya hassas kurumsal belgelerle çalışırken Kısıtlama Modu’nu açman önerilir.',
      },
    ],
    settingsSection: 'security-signin',
    actionLabel: 'Kısıtlama ayarlarına git',
  },
];

export interface ReleaseNoteEntry {
  id: string;
  dateLabel: string;
  title: string;
  summary: string;
  highlights: string[];
}

export const RELEASE_NOTES_REFERENCE_URL =
  'https://help.openai.com/tr-tr/articles/6825453-chatgpt-release-notes';

export const RELEASE_NOTES: ReleaseNoteEntry[] = [
  {
    id: 'release-profile-feedback',
    dateLabel: '19 Aralık 2026',
    title: 'Profil sayfası, Geri bildirim paylaş ve güncel politikalar',
    summary:
      'Token ve seri istatistiklerinizi görebileceğiniz tam kapsamlı profil ekranı, sesli dikte destekli geri bildirim penceresi ve yenilenen yasal politika sayfaları eklendi.',
    highlights: [
      'Profil ekranına Günlük / Haftalık / Kümülatif etkinlik grafiği, Vitrin, En iyi eklentiler, İçgörüler, Kişi ara ve Profilini paylaş eklendi.',
      'Düzenle paneli üzerinden fotoğraf yükleme, avatar stili seçimi, biyografi ve görünürlük anahtarları kullanıma sunuldu.',
      'Yardım > Hata bildir ekranı etiketli Geri bildirim paylaş penceresine dönüştürüldü ve Türkçe sesli giriş desteği eklendi.',
      'Gizlilik Politikası ve Hizmet Şartları kapsamlı Türkçe başlıklar ve resmi referans bağlantılarıyla güncellendi.',
    ],
  },
  {
    id: 'release-plugins-auth',
    dateLabel: '18 Aralık 2026',
    title: 'Hesap bağlı eklenti akışı ve geliştirilmiş oturum açma',
    summary:
      'Eklentiler artık e-posta hesabı bağlantısı ve izin onayı sonrasında etkinleşiyor; giriş ekranı Google, Apple, Telefon ve E-posta seçenekleriyle yenilendi.',
    highlights: [
      'Her eklenti için örnek istemler, uygulamalar ve bilgi tablosunu içeren tam sayfa detay görünümü eklendi.',
      'Bir hesap seçin, e-posta girişi ve kapsam bazlı izin onay adımları eklendi; bağlı hesaplar Ayarlar > Eklentiler ekranından yönetilebiliyor.',
      'Oturum açma ekranı tam sayfa modern tasarımla güncellendi.',
    ],
  },
  {
    id: 'release-profile-help',
    dateLabel: 'Aralık 2026',
    title: 'Hesap menüsü, Yardım merkezi ve Geçici sohbet',
    summary:
      'Sol alt hesap menüsü yeniden düzenlendi ve geçmişe kaydedilmeyen Geçici sohbet modu eklendi.',
    highlights: [
      'Yardım alt menüsüne Yardım merkezi, Gizlilik merkezi, Sürüm notları, Uygulamaları indir, Hizmet Şartları, Gizlilik Politikası ve Hata bildir eklendi.',
      'Kişiselleştirme, Profil ve Klavye kısayollarına doğrudan tek tıkla geçiş sağlandı.',
      'Üst çubuğa yerel depolama ve buluttan hariç tutulan Geçici sohbet anahtarı eklendi.',
    ],
  },
  {
    id: 'release-maps-sidebar',
    dateLabel: 'Aralık 2026',
    title: 'Etkileşimli Haritalar ve kenar çubuğu özelleştirme',
    summary:
      'Koyu temalı Google Haritalar keşif deneyimi ve satır içi kenar çubuğu düzenleme kullanıma sunuldu.',
    highlights: [
      'Yakındaki mekan arama, keşif kartları ve açık rızalı konum paylaşımı eklendi.',
      'Daha fazla > Kenar çubuğunu özelleştir ile üst gezinme öğelerini gizleme, sabitleme ve sıralama desteği getirildi.',
    ],
  },
  {
    id: 'release-security-csp',
    dateLabel: 'Kasım 2026',
    title: 'Gelişmiş hesap güvenliği, Kısıtlama Modu ve CSP',
    summary:
      'Yüksek güvenlik gereksinimleri için donanım anahtarı, geçiş anahtarı ve eklenti güvenlik kuralları güçlendirildi.',
    highlights: [
      'Passkey yönetimi, YubiKey rehberi ve Kısıtlama Modu denetimleri eklendi.',
      'Özel uygulamalar ve MCP eklentileri için İçerik Güvenlik Politikası (CSP) zorunluluğu getirildi.',
    ],
  },
];

export interface AppDownloadGuide {
  id: string;
  platform: string;
  browser: string;
  steps: string[];
}

export const APP_DOWNLOAD_GUIDES: AppDownloadGuide[] = [
  {
    id: 'desktop-chrome-edge',
    platform: 'Masaüstü (Windows / macOS / Linux)',
    browser: 'Chrome, Edge veya Brave',
    steps: [
      'Adres çubuğunun sağındaki "Yükle" (monitör + aşağı ok) simgesine tıklayın veya tarayıcı menüsünden Uygulama Olarak Yükle seçeneğini açın.',
      'Vexa masaüstünüzde ve görev çubuğunuzda bağımsız bir uygulama penceresi olarak açılacaktır.',
    ],
  },
  {
    id: 'android-chrome',
    platform: 'Android',
    browser: 'Google Chrome',
    steps: [
      'Sağ üstteki üç nokta menüsüne dokunun.',
      '"Ana ekrana ekle" veya "Uygulamayı yükle" seçeneğini onaylayın.',
    ],
  },
  {
    id: 'ios-safari',
    platform: 'iPhone ve iPad',
    browser: 'Safari',
    steps: [
      'Alt araç çubuğundaki Paylaş simgesine dokunun.',
      'Aşağı kaydırıp "Ana Ekrana Ekle" seçeneğini seçin ve Ekle butonuna dokunun.',
    ],
  },
];

export interface PolicyDocumentSection {
  id: string;
  heading: string;
  paragraphs: string[];
}

export const PRIVACY_POLICY_REFERENCE_URL =
  'https://openai.com/tr-TR/policies/row-privacy-policy/';
export const TERMS_OF_SERVICE_REFERENCE_URL =
  'https://openai.com/tr-TR/policies/row-terms-of-use/';

export const TERMS_OF_SERVICE_SECTIONS: PolicyDocumentSection[] = [
  {
    id: 'terms-eligibility',
    heading: '1. Kimler Kullanabilir ve Hesap Kaydı',
    paragraphs: [
      'Vexa hizmetlerini kullanabilmek için bulunduğunuz ülkede sözleşme yapabilecek yasal yaşta (veya en az 13 yaşında ve yasal vasi iznine sahip) olmanız gerekir.',
      'Hesap bilgilerinizin doğruluğundan ve giriş kimlik bilgilerinizin güvenliğinden siz sorumlusunuz. Hesabınızda yetkisiz bir erişim fark ettiğinizde Güvenlik ve giriş ekranından parolanızı veya oturumlarınızı hemen yenileyin.',
    ],
  },
  {
    id: 'terms-scope',
    heading: '2. Hizmetin Kapsamı ve Yasaklanan Kullanımlar',
    paragraphs: [
      'Vexa; yazılım geliştirme, teknik araştırma, belge analizi, görsel oluşturma ve harita tabanlı keşif araçları sunar.',
      'Hizmeti yürürlükteki yasalara aykırı amaçlarla, zararlı yazılım yaymak, başkalarının gizliliğini veya fikri mülkiyet haklarını ihlal etmek, güvenlik önlemlerini aşmaya çalışmak ya da hizmeti aşırı yükleyecek otomatik saldırılar düzenlemek için kullanamazsınız.',
    ],
  },
  {
    id: 'terms-content',
    heading: '3. İçerik, Girdi ve Yapay Zekâ Çıktıları',
    paragraphs: [
      'Vexa’ya gönderdiğiniz istemler, dosyalar ve görseller (Girdi) ile üretilen yanıtlar (Çıktı) bir arada İçerik olarak kabul edilir. Yürürlükteki yasalar kapsamında Girdi üzerindeki haklarınız size aittir.',
      'Yapay zekâ çıktıları olasılıksal olarak üretilir ve her zaman tam doğruluk garantisi taşımaz. Hukuki, tıbbi, mali veya kritik mühendislik kararlarında çıktıları birincil kaynaklardan doğrulamanız önerilir.',
    ],
  },
  {
    id: 'terms-ip',
    heading: '4. Fikri Mülkiyet ve Marka Hakları',
    paragraphs: [
      'Vexa arayüzü, logosu, yazılım bileşenleri ve hizmet altyapısı üzerindeki tüm haklar ilgili hak sahiplerine aittir. Bu şartlar size yalnızca hizmeti kişisel veya kurumsal çalışma alanınızda kullanmanız için sınırlı bir erişim hakkı tanır.',
    ],
  },
  {
    id: 'terms-billing',
    heading: '5. Ücretli Planlar, Faturalandırma ve İptal',
    paragraphs: [
      'Free dışındaki planlar (Go, Plus, Pro, Kurumsal) seçtiğiniz döneme göre faturalandırılır. Aboneliğinizi Ayarlar > Plan ve faturalama bölümünden dilediğiniz zaman yükseltebilir, düşürebilir veya bir sonraki dönem için iptal edebilirsiniz.',
      'Ücret iade ve vergi koşulları yürürlükteki tüketici mevzuatına ve seçtiğiniz ödeme sağlayıcısının şartlarına tabidir.',
    ],
  },
  {
    id: 'terms-plugins-maps',
    heading: '6. Bağlı Eklentiler ve Üçüncü Taraf Hizmetler',
    paragraphs: [
      'Etkinleştirdiğiniz üçüncü taraf eklentiler (takvim, e-posta, bulut depolama vb.) ve harita sorguları yalnızca onay verdiğiniz izin kapsamıyla çalışır. Her üçüncü taraf hizmetin kendi şartları ve gizlilik politikaları ayrıca geçerlidir.',
      'Eklenti bağlantılarını ve hesap izinlerini Ayarlar > Eklentiler bölümünden istediğiniz an kaldırabilirsiniz.',
    ],
  },
  {
    id: 'terms-warranty',
    heading: '7. Garanti Reddi ve Sorumluluğun Sınırlandırılması',
    paragraphs: [
      'Hizmetler yürürlükteki yasaların izin verdiği azami ölçüde "olduğu gibi" ve "mevcut haliyle" sunulur. Kesintisiz, hatasız veya belirli bir amaca tam uygun çalışma garantisi verilmez.',
      'Dolaylı, arızi, özel veya veri kaybından doğan zararlardan yasal sınırların izin verdiği ölçüde sorumluluk kabul edilmez.',
    ],
  },
  {
    id: 'terms-termination',
    heading: '8. Askıya Alma, Fesih ve Değişiklikler',
    paragraphs: [
      'Hizmeti dilediğiniz zaman kullanmayı bırakabilir veya hesabınızı kapatabilirsiniz. Kullanım şartlarının ciddi şekilde ihlali halinde hesap erişimi geçici veya kalıcı olarak sınırlandırılabilir.',
      'Bu şartlarda önemli bir değişiklik yapıldığında uygulama üzerinden bildirim yapılır; hizmeti kullanmaya devam etmeniz güncel şartları kabul ettiğiniz anlamına gelir.',
    ],
  },
];

export const PRIVACY_POLICY_SECTIONS: PolicyDocumentSection[] = [
  {
    id: 'privacy-collected',
    heading: '1. Topladığımız ve İşlediğimiz Kişisel Veriler',
    paragraphs: [
      'Hesap bilgileri: Oturum açtığınızda adınız, e-posta adresiniz, kullanıcı adınız ve isteğe bağlı profil fotoğrafınız işlenir.',
      'Kullanıcı içeriği: Sohbetlerde paylaştığınız istemler, eklediğiniz belgeler, görseller ve geri bildirim metinleri yalnızca hizmetin sunulması amacıyla işlenir.',
      'Teknik ve kullanım verileri: Dil tercihi, tema ayarları, bağlı eklenti kimlikleri ve temel hata kayıtları uygulamanın kararlılığını sağlamak için kullanılır.',
    ],
  },
  {
    id: 'privacy-usage',
    heading: '2. Kişisel Verileri Nasıl Kullanıyoruz?',
    paragraphs: [
      'Hizmetleri sunmak, sürdürmek, yanıt hızını iyileştirmek, güvenlik ihlallerini ve kötüye kullanımı önlemek için verilerinizi işleriz.',
      'Geri bildirim paylaş ekranından gönderdiğiniz hata ve kalite bildirimleri, arayüz aksaklıklarını gidermek ve yanıt kalitesini artırmak için değerlendirilir.',
    ],
  },
  {
    id: 'privacy-temporary',
    heading: '3. Depolama Modeli, Geçici Sohbet ve Çerezler',
    paragraphs: [
      'Vexa, sohbet geçmişinizi ve çalışma alanı tercihlerinizi varsayılan olarak tarayıcınızın yerel depolamasında saklar. Doğrulanmış hesapla oturum açtığınızda kayıtlarınız Firebase Firestore üzerinden cihazlarınız arasında eşitlenir.',
      'Geçici sohbet modu açıkken yazılan mesajlar yerel depolamaya veya bulut veritabanına kaydedilmez. Çerez tercihlerinizi Veri kontrolleri ekranından istediğiniz zaman yönetebilirsiniz.',
    ],
  },
  {
    id: 'privacy-location-media',
    heading: '4. Konum Verileri, Sesli Giriş ve Yüklenen Dosyalar',
    paragraphs: [
      'Haritalar ekranında konumunuz yalnızca açıkça izin verdiğinizde sorgulanır ve yakın çevre sonuçlarını göstermek için kullanılır.',
      'Sesli dikte (tr-TR) tarayıcınızın yerel konuşma tanıma servisiyle çalışır; mikrofon yalnızca siz simgeye bastığınızda etkinleşir.',
    ],
  },
  {
    id: 'privacy-sharing',
    heading: '5. Verilerin Paylaşımı ve Güvenlik Önlemleri',
    paragraphs: [
      'Kişisel verileriniz satılmaz. Veriler yalnızca hizmeti sağlamak için gerekli altyapı sağlayıcılarıyla, yasal zorunluluk durumlarında yetkili makamlarla veya sizin açıkça bağladığınız eklenti hesaplarıyla paylaşılır.',
      'Erişim kontrolleri, kimlik doğrulama ve veri doğrulama kuralları ile yetkisiz erişimlere karşı koruma uygulanır.',
    ],
  },
  {
    id: 'privacy-retention',
    heading: '6. Saklama Süresi ve Kullanıcı Haklarınız',
    paragraphs: [
      'Verileriniz hesabınız aktif olduğu sürece veya hizmetin sunulması için gerekli olan süre boyunca saklanır.',
      'Yürürlükteki veri koruma mevzuatı kapsamında verilerinize erişme, düzeltme, dışa aktarma ve silme haklarına sahipsiniz. Ayarlar > Veri kontrolleri bölümünden tüm sohbetlerinizi dışa aktarabilir veya kalıcı olarak silebilirsiniz.',
    ],
  },
  {
    id: 'privacy-updates',
    heading: '7. Politika Güncellemeleri ve İletişim',
    paragraphs: [
      'Bu Gizlilik Politikası zaman zaman güncellenebilir. Güncel sürüm ve yürürlük tarihi her zaman bu ekranda yayımlanır.',
      'Gizlilikle ilgili sorularınız veya bildirimleriniz için Yardım > Hata bildir ekranını veya aşağıdaki resmi referans bağlantısını kullanabilirsiniz.',
    ],
  },
];

export type BugReportCategory =
  | 'sohbet'
  | 'arayuz'
  | 'haritalar'
  | 'guvenlik'
  | 'performans'
  | 'diger';

export const BUG_REPORT_CATEGORIES: Array<{
  value: BugReportCategory;
  label: string;
}> = [
  { value: 'sohbet', label: 'Sohbet ve yanıt akışı' },
  { value: 'arayuz', label: 'Kenar çubuğu ve arayüz düzeni' },
  { value: 'haritalar', label: 'Haritalar ve konum' },
  { value: 'guvenlik', label: 'Hesap, güvenlik ve eklentiler' },
  { value: 'performans', label: 'Hız ve yanıt performansı' },
  { value: 'diger', label: 'Diğer' },
];

export interface FeedbackQuickTag {
  id: string;
  label: string;
  category: BugReportCategory;
}

export const FEEDBACK_QUICK_TAGS: FeedbackQuickTag[] = [
  { id: 'hata', label: 'Hata', category: 'arayuz' },
  { id: 'kotu-sonuc', label: 'Kötü sonuç', category: 'sohbet' },
  { id: 'iyi-sonuc', label: 'İyi sonuç', category: 'sohbet' },
  { id: 'guvenlik-kontrolu', label: 'Güvenlik kontrolü', category: 'guvenlik' },
  { id: 'arastirma-basarisizligi', label: 'Araştırma başarısızlığı', category: 'performans' },
  { id: 'diger', label: 'Diğer', category: 'diger' },
];

export interface SubmittedBugReport {
  id: string;
  category: BugReportCategory;
  summary: string;
  details: string;
  environmentNote: string;
  createdAt: string;
}

export const BUG_REPORTS_STORAGE_KEY = 'vexa_bug_reports_v1';

export function validateBugReportDraft(input: {
  summary: string;
  details: string;
}): string | null {
  if (input.summary.trim().length < 4) {
    return 'Lütfen en az 4 karakterlik kısa bir başlık yazın.';
  }
  if (input.details.trim().length < 10) {
    return 'Lütfen sorunu tekrar edebilmemiz için en az 10 karakterlik açıklama ekleyin.';
  }
  return null;
}

export function loadSubmittedBugReports(): SubmittedBugReport[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(BUG_REPORTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SubmittedBugReport[];
    return Array.isArray(parsed) ? parsed.slice(0, 10) : [];
  } catch {
    return [];
  }
}

export function createBugReportEntry(input: {
  category: BugReportCategory;
  summary: string;
  details: string;
  environmentNote: string;
}): SubmittedBugReport {
  const randomCode = Math.random().toString(36).slice(2, 6).toUpperCase();
  return {
    id: `VX-${Date.now().toString(36).toUpperCase()}-${randomCode}`,
    category: input.category,
    summary: input.summary.trim().slice(0, 120),
    details: input.details.trim().slice(0, 2000),
    environmentNote: input.environmentNote.trim().slice(0, 240),
    createdAt: new Date().toISOString(),
  };
}

export function persistSubmittedBugReport(
  entry: SubmittedBugReport
): SubmittedBugReport[] {
  const next = [entry, ...loadSubmittedBugReports()].slice(0, 10);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(BUG_REPORTS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  return next;
}
