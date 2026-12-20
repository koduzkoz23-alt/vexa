import type { PluginPermissionPolicy } from './settingsCatalog.ts';

export interface GuideSectionLink {
  id: string;
  label: string;
}

export interface PermissionMatrixRow {
  id: PluginPermissionPolicy | 'allow_all';
  title: string;
  shortDesc: string;
  readAccess: string;
  writeAccess: string;
  sensitiveTools: string;
  availableInDefaultMenu: boolean;
  detailedNotes: string;
}

export interface GuideFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const PERMISSION_GUIDE_TOC: GuideSectionLink[] = [
  { id: 'genel-bakis', label: 'Genel bakış' },
  { id: 'varsayilan-izinler', label: 'Varsayılan izinleri ayarlama' },
  { id: 'izin-seceneklerini-anlama', label: 'İzin seçeneklerini anlama' },
  { id: 'eklenti-bazli-izinler', label: 'Eklenti bazlı izinler' },
  { id: 'calisma-alani', label: 'Yönetilen çalışma alanları' },
  { id: 'sss', label: 'Sık sorulan sorular' },
];

export const PERMISSION_OPTION_DETAILS: PermissionMatrixRow[] = [
  {
    id: 'always_ask',
    title: 'Her zaman sor',
    shortDesc: 'Okumadan veya değişiklik yapmadan önce sor',
    readAccess: 'Her seferinde onay ister',
    writeAccess: 'Her seferinde onay ister',
    sensitiveTools: 'Açık onay gerektirir',
    availableInDefaultMenu: true,
    detailedNotes:
      'Vexa, bağlı eklentiden bir bilgi okumadan ya da herhangi bir işlem gerçekleştirmeden önce mutlaka onayını ister. Hassas veri kaynakları için en sıkı denetim düzeyidir.',
  },
  {
    id: 'read_only',
    title: 'Yalnızca okuma yapan araçlara izin ver',
    shortDesc: 'Sormadan oku, ancak değişiklik yapmadan önce sor',
    readAccess: 'Otomatik izinli',
    writeAccess: 'Her seferinde onay ister',
    sensitiveTools: 'Açık onay gerektirir',
    availableInDefaultMenu: true,
    detailedNotes:
      'Vexa, bağlı hesaptaki içerikleri ek bir bildirim çıkarmadan arayabilir ve okuyabilir. Ancak kayıt oluşturma, düzenleme, gönderme veya silme gibi değişiklik yapan her araçtan önce onay ister.',
  },
  {
    id: 'allow_low_risk',
    title: 'Düşük riskli araçlara izin ver',
    shortDesc: 'Düşük riskli araçları otomatik olarak onayla, ancak hassas araçlar reddedilebilir',
    readAccess: 'Otomatik izinli',
    writeAccess: 'Düşük riskliler otomatik; diğerleri onaylı',
    sensitiveTools: 'Onay ister veya reddedilebilir',
    availableInDefaultMenu: true,
    detailedNotes:
      'Eklenti sağlayıcısı veya sistem tarafından düşük riskli olarak sınıflandırılan araçlar kesintisiz biçimde çalıştırılır. Daha yüksek etki taşıyan veya hassas araçlar için onay istenir ya da güvenlik politikası gereği reddedilebilir.',
  },
  {
    id: 'allow_all',
    title: 'Tüm araçlara izin ver',
    shortDesc: 'Yalnızca desteklenen belirli eklentilerde eklenti bazlı sunulabilir',
    readAccess: 'Otomatik izinli',
    writeAccess: 'Otomatik izinli',
    sensitiveTools: 'Onaysız çalışabilir (Yüksek risk)',
    availableInDefaultMenu: false,
    detailedNotes:
      'Desteklenen tüm okuma ve yazma araçlarının ek onay penceresi olmadan çalışmasına izin verir. Yüksek risk barındırdığı için hesap veya çalışma alanı genelindeki Varsayılan izin menüsünde sunulmaz; yalnızca uygun görülen eklentilerin bireysel ayarlarında yer alabilir.',
  },
];

export const PERMISSION_GUIDE_FAQS: GuideFaqItem[] = [
  {
    id: 'faq-connection',
    question: 'Varsayılan izni değiştirmek bağlı eklenti hesaplarımı etkiler mi?',
    answer:
      'Evet, bireysel bir geçersiz kılma ayarlamadığın bağlı eklentiler seçtiğin varsayılan izin düzeyini temel alır. Ancak izin düzeyini değiştirmek mevcut OAuth oturumunu veya hesap bağlantısını koparmaz; yalnızca araç çağrılarındaki onay davranışını günceller.',
  },
  {
    id: 'faq-allow-all',
    question: '“Tüm araçlara izin ver” seçeneği neden Varsayılan izin menüsünde görünmüyor?',
    answer:
      'Tüm araçlara koşulsuz onay vermek veri bütünlüğü ve hesap güvenliği açısından yüksek risk taşır. Bu nedenle hesap veya çalışma alanı genelindeki Varsayılan izin menüsünde yalnızca güvenli üç politika sunulur.',
  },
  {
    id: 'faq-disconnect',
    question: 'Bir eklentinin erişimini tamamen nasıl kaldırırım?',
    answer:
      'Ayarlar → Entegrasyonlar → Eklentiler ekranındaki yüklü eklentiler listesinden ilgili eklentiyi seçip bağlantıyı kaldırabilirsin. Bağlantı kesildiğinde Vexa ilgili hesaptan artık veri okuyamaz veya işlem yapamaz.',
  },
  {
    id: 'faq-workspace',
    question: 'Bazı izin seçenekleri neden kilitli veya kullanılamaz görünüyor?',
    answer:
      'Bir ekip veya kurum çalışma alanı kullanıyorsan yöneticiler güvenlik politikaları kapsamında üst izin sınırları belirleyebilir. Çalışma alanı politikası kullanıcı tercihlerinden her zaman önceliklidir.',
  },
];
