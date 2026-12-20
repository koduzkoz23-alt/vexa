export type TrustedContactStatus = 'pending_invite' | 'active';

export interface TrustedContactRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  consentAccepted: boolean;
  status: TrustedContactStatus;
  invitedAt: number;
  expiresAt: number;
}

export interface TrustedContactTocItem {
  id: string;
  label: string;
}

export interface TrustedContactDisclosureSpec {
  id: string;
  item: string;
  sharedLabel: string;
  isShared: boolean;
  description: string;
}

export interface TrustedContactFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const STORAGE_TRUSTED_CONTACT_KEY = 'vexa_trusted_contact_v1';
export const TRUSTED_CONTACT_UPDATED_EVENT = 'vexa:trusted-contact-updated';
export const INVITE_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000;

export function validateTrustedContactInput(input: {
  name: string;
  email: string;
  phone?: string;
  consentAccepted: boolean;
}): { valid: boolean; error?: string } {
  const cleanName = input.name.trim();
  const cleanEmail = input.email.trim();
  const cleanPhone = (input.phone ?? '').trim();

  if (cleanName.length < 2) {
    return { valid: false, error: 'Lütfen güvenilir kişinin adını ve soyadını girin.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { valid: false, error: 'Lütfen geçerli bir e-posta adresi girin.' };
  }
  if (cleanPhone.length > 0 && cleanPhone.replace(/[\s()+-]/g, '').length < 7) {
    return {
      valid: false,
      error: 'Telefon numarası en az 7 rakam içermeli veya boş bırakılmalıdır.',
    };
  }
  if (!input.consentAccepted) {
    return {
      valid: false,
      error: 'Devam etmek için 18 yaş ve bildirim onay kutusunu işaretleyin.',
    };
  }
  return { valid: true };
}

export function createTrustedContactRecord(
  input: {
    name: string;
    email: string;
    phone?: string;
    consentAccepted: boolean;
  },
  nowMs: number = Date.now()
): TrustedContactRecord {
  const check = validateTrustedContactInput(input);
  if (!check.valid) {
    throw new Error(check.error || 'Geçersiz güvenilir kişi bilgisi.');
  }
  return {
    id: `tc-${nowMs}`,
    name: input.name.trim(),
    email: input.email.trim(),
    phone: (input.phone ?? '').trim(),
    consentAccepted: true,
    status: 'pending_invite',
    invitedAt: nowMs,
    expiresAt: nowMs + INVITE_EXPIRY_MS,
  };
}

export function loadTrustedContact(): TrustedContactRecord | null {
  try {
    const raw = localStorage.getItem(STORAGE_TRUSTED_CONTACT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<TrustedContactRecord> | null;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof parsed.name !== 'string' ||
      typeof parsed.email !== 'string'
    ) {
      return null;
    }
    return {
      id: typeof parsed.id === 'string' ? parsed.id : `tc-${Date.now()}`,
      name: parsed.name,
      email: parsed.email,
      phone: typeof parsed.phone === 'string' ? parsed.phone : '',
      consentAccepted: Boolean(parsed.consentAccepted),
      status: parsed.status === 'active' ? 'active' : 'pending_invite',
      invitedAt:
        typeof parsed.invitedAt === 'number' ? parsed.invitedAt : Date.now(),
      expiresAt:
        typeof parsed.expiresAt === 'number'
          ? parsed.expiresAt
          : Date.now() + INVITE_EXPIRY_MS,
    };
  } catch {
    return null;
  }
}

export function saveTrustedContact(
  record: TrustedContactRecord | null
): TrustedContactRecord | null {
  try {
    if (record) {
      localStorage.setItem(STORAGE_TRUSTED_CONTACT_KEY, JSON.stringify(record));
    } else {
      localStorage.removeItem(STORAGE_TRUSTED_CONTACT_KEY);
    }
  } catch {
    // Ignore storage quota failures
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(TRUSTED_CONTACT_UPDATED_EVENT, { detail: record })
    );
  }
  return record;
}

export const TRUSTED_CONTACT_GUIDE_TOC: TrustedContactTocItem[] = [
  { id: 'genel-bakis', label: 'Genel bakış' },
  { id: 'kisi-ekleme-adimlari', label: 'Güvenilir kişi ekleme' },
  { id: 'neler-paylasilir', label: 'Bildirimlerde ne paylaşılır?' },
  { id: 'yonetme-ve-kaldirma', label: 'Yönetme, değiştirme ve kaldırma' },
  { id: 'sss', label: 'Sık sorulan sorular' },
];

export const TRUSTED_CONTACT_DISCLOSURES: TrustedContactDisclosureSpec[] = [
  {
    id: 'general-reason',
    item: 'Genel güvenlik uyarısı nedeni',
    sharedLabel: 'Paylaşılır',
    isShared: true,
    description:
      'Yalnızca kendine zarar verme veya intihar konusunda ciddi bir güvenlik endişesi algılandığı ve nasıl olduğunu sorması gerektiği iletilir.',
  },
  {
    id: 'account-display-name',
    item: 'Senin adın / davet bağlamı',
    sharedLabel: 'Paylaşılır',
    isShared: true,
    description:
      'Güvenilir kişinin kimin için destek çağrısı aldığını anlayabilmesi adına davet ettiğin kimlik bilgisi bildirime eklenir.',
  },
  {
    id: 'chat-transcripts',
    item: 'Sohbet dökümleri ve mesaj içerikleri',
    sharedLabel: 'Paylaşılmaz',
    isShared: false,
    description:
      'Konuşmalarının metin dökümleri, eklediğin dosyalar veya başka sohbet geçmişlerin kesinlikle güvenilir kişiyle paylaşılmaz.',
  },
  {
    id: 'emergency-dispatch',
    item: 'Acil müdahale yükümlülüğü',
    sharedLabel: 'Kapsam dışı',
    isShared: false,
    description:
      'Güvenilir kişiden acil durumları yönetmesi ya da tek destek kaynağın olması beklenmez; yalnızca seni dinleyip destek bulmana yardımcı olur.',
  },
];

export const TRUSTED_CONTACT_FAQS: TrustedContactFaqItem[] = [
  {
    id: 'faq-who-can-be',
    question: 'Kimleri güvenilir kişi olarak ekleyebilirim?',
    answer:
      'En az 18 yaşında olan güvendiğin bir arkadaşını, aile üyenizi veya başka bir yetişkini davet edebilirsin. Kişisel hesap başına aynı anda bir güvenilir kişi tanımlanabilir.',
  },
  {
    id: 'faq-invite-expiry',
    question: 'Davet edilen kişi ne kadar sürede onay vermelidir?',
    answer:
      'E-posta veya SMS ile gönderilen davetin ardından seçtiğin kişinin 7 gün (1 hafta) içinde daveti kabul etmesi gerekir. Kabul etmediği veya reddettiği durumda bildirim gönderilmez.',
  },
  {
    id: 'faq-transcript-privacy',
    question: 'Güvenilir kişim sohbetlerimi okuyabilir mi?',
    answer:
      'Hayır. Güvenilir kişin hiçbir zaman sohbet geçmişine veya mesaj dökümlerine erişemez. Olası bir bildirimde yalnızca genel endişe nedeni paylaşılır ve seninle iletişime geçmesi teşvik edilir.',
  },
  {
    id: 'faq-workspace-availability',
    question: 'Bu özellik hangi hesap ve modlarda kullanılabilir?',
    answer:
      'Güvenilir kişi özelliği 18 yaş ve üzeri bireysel Vexa hesapları için isteğe bağlıdır. Kurumsal paylaşımlı çalışma alanlarında ve anlık sesli sohbet modunda şu anda yer almamaktadır.',
  },
  {
    id: 'faq-change-remove',
    question: 'Güvenilir kişimi istediğim zaman değiştirebilir veya silebilir miyim?',
    answer:
      'Evet. Ayarlar → Güvenilir kişi ekranından dilediğin zaman kişiyi düzenleyebilir, yeni bir davet gönderebilir veya kaydı tek tıkla kaldırabilirsin.',
  },
];
