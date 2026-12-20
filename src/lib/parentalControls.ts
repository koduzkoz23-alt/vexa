export type FamilyInviteRole = 'parent' | 'child';
export type FamilyContactMethod = 'email' | 'phone';
export type FamilyLinkStatus = 'pending' | 'linked';

export interface ChildControlSettings {
  reduceSensitiveContent: boolean;
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  disableVoiceMode: boolean;
  disableImageGeneration: boolean;
  disableMemory: boolean;
}

export interface FamilyMemberLink {
  id: string;
  role: FamilyInviteRole;
  contactMethod: FamilyContactMethod;
  contactValue: string;
  countryIso?: string;
  dialCode?: string;
  status: FamilyLinkStatus;
  invitedAt: number;
  controls: ChildControlSettings;
}

export interface ParentalGuideTocItem {
  id: string;
  label: string;
}

export interface ParentalControlCapabilitySpec {
  id: string;
  title: string;
  accessLabel: string;
  isManaged: boolean;
  description: string;
}

export interface ParentalGuideFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const STORAGE_PARENTAL_CONTROLS_KEY =
  'vexa_parental_controls_v1';
export const PARENTAL_CONTROLS_UPDATED_EVENT =
  'vexa:parental-controls-updated';

export const DEFAULT_CHILD_CONTROLS: ChildControlSettings = {
  reduceSensitiveContent: true,
  quietHoursEnabled: false,
  quietHoursStart: '22:00',
  quietHoursEnd: '07:00',
  disableVoiceMode: false,
  disableImageGeneration: false,
  disableMemory: false,
};

export function validateFamilyInvite(input: {
  contactMethod: FamilyContactMethod;
  emailValue: string;
  phoneValue: string;
  dialCode: string;
  role: FamilyInviteRole | null;
}): { valid: boolean; normalizedContact?: string; error?: string } {
  if (!input.role) {
    return {
      valid: false,
      error: 'Lütfen davet edeceğiniz kişinin rolünü seçin.',
    };
  }

  if (input.contactMethod === 'email') {
    const cleanEmail = input.emailValue.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return {
        valid: false,
        error: 'Lütfen geçerli bir e-posta adresi girin.',
      };
    }
    return { valid: true, normalizedContact: cleanEmail };
  }

  const cleanPhone = input.phoneValue.trim();
  const digits = cleanPhone.replace(/\D/g, '');
  if (digits.length < 6 || digits.length > 15) {
    return {
      valid: false,
      error: 'Lütfen seçili ülke koduna uygun geçerli bir telefon numarası girin.',
    };
  }
  return {
    valid: true,
    normalizedContact: `${input.dialCode} ${cleanPhone}`,
  };
}

export function createFamilyMemberLink(
  input: {
    role: FamilyInviteRole;
    contactMethod: FamilyContactMethod;
    emailValue: string;
    phoneValue: string;
    countryIso?: string;
    dialCode: string;
  },
  nowMs: number = Date.now()
): FamilyMemberLink {
  const check = validateFamilyInvite({
    contactMethod: input.contactMethod,
    emailValue: input.emailValue,
    phoneValue: input.phoneValue,
    dialCode: input.dialCode,
    role: input.role,
  });
  if (!check.valid || !check.normalizedContact) {
    throw new Error(check.error ?? 'Geçersiz aile daveti.');
  }

  return {
    id: `fam-${nowMs}`,
    role: input.role,
    contactMethod: input.contactMethod,
    contactValue: check.normalizedContact,
    countryIso: input.contactMethod === 'phone' ? input.countryIso : undefined,
    dialCode: input.contactMethod === 'phone' ? input.dialCode : undefined,
    status: 'pending',
    invitedAt: nowMs,
    controls: { ...DEFAULT_CHILD_CONTROLS },
  };
}

export function loadFamilyMembers(): FamilyMemberLink[] {
  try {
    const raw = localStorage.getItem(STORAGE_PARENTAL_CONTROLS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is FamilyMemberLink =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as FamilyMemberLink).id === 'string' &&
          typeof (item as FamilyMemberLink).contactValue === 'string'
      )
      .map((item) => ({
        ...item,
        controls: {
          ...DEFAULT_CHILD_CONTROLS,
          ...(item.controls ?? {}),
        },
      }));
  } catch {
    return [];
  }
}

export function saveFamilyMembers(
  members: FamilyMemberLink[]
): FamilyMemberLink[] {
  try {
    localStorage.setItem(
      STORAGE_PARENTAL_CONTROLS_KEY,
      JSON.stringify(members)
    );
  } catch {
    // Ignore storage quota failures
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(PARENTAL_CONTROLS_UPDATED_EVENT, { detail: members })
    );
  }
  return members;
}

export const PARENTAL_GUIDE_TOC: ParentalGuideTocItem[] = [
  { id: 'genel-bakis', label: 'Genel bakış' },
  { id: 'hesaplari-baglama', label: 'Hesapları bağlama adımları' },
  { id: 'yonetilebilen-ayarlar', label: 'Yönetilebilen ayarlar ve sınırlar' },
  { id: 'sohbet-mahremiyeti', label: 'Gizlilik ve sohbet mahremiyeti' },
  { id: 'davet-sorunlari', label: 'Davet sorunlarını giderme' },
  { id: 'sss', label: 'Sık sorulan sorular' },
];

export const PARENTAL_CONTROL_CAPABILITIES: ParentalControlCapabilitySpec[] = [
  {
    id: 'sensitive-content',
    title: 'Hassas içerikleri azaltma',
    accessLabel: 'Yönetilebilir',
    isManaged: true,
    description:
      'Genç hesabı için ek güvenlik filtrelerini etkin tutar; yaşa uygun olmayan ve grafik içerikleri sınırlar.',
  },
  {
    id: 'quiet-hours',
    title: 'Sessiz saatler ve süre sınırları',
    accessLabel: 'Yönetilebilir',
    isManaged: true,
    description:
      'Belirlenen saat dilimleri arasında (ör. uyku veya ders çalışma saatleri) Vexa kullanımını sınırlar.',
  },
  {
    id: 'features-limits',
    title: 'Ses, bellek ve görsel oluşturma',
    accessLabel: 'Yönetilebilir',
    isManaged: true,
    description:
      'Sesli sohbet modu, kalıcı bellek ve görsel üretim özelliklerinin genç hesabında açık olup olmayacağını belirler.',
  },
  {
    id: 'chat-transcripts',
    title: 'Sohbet geçmişi ve mesaj dökümleri',
    accessLabel: 'Erişilmez',
    isManaged: false,
    description:
      'Ebeveynler çocuğunun özel sohbet metinlerini, soru geçmişini veya anlık etkinliklerini okuyamaz.',
  },
];

export const PARENTAL_GUIDE_FAQS: ParentalGuideFaqItem[] = [
  {
    id: 'faq-how-many-links',
    question: 'Bir aile içinde kaç hesap birbirine bağlanabilir?',
    answer:
      'Bir ebeveyn veya vasi hesabı birden fazla çocuk hesabına bağlanabilir; ancak her genç hesabı aynı anda yalnızca bir ebeveyn ya da vasi hesabıyla eşleştirilebilir.',
  },
  {
    id: 'faq-who-initiates',
    question: 'Bağlantı davetini kim başlatabilir?',
    answer:
      'Hem ebeveyn/vasi ("Çocuğum" seçeneğiyle) hem de genç ("Ebeveynim veya vasim" seçeneğiyle) Ayarlar → Ebeveyn denetimleri üzerinden e-posta veya uluslararası telefon numarası ile davet gönderebilir.',
  },
  {
    id: 'faq-privacy',
    question: 'Ebeveyn denetimleri etkinleştirildiğinde sohbetlerim ebeveynime görünür mü?',
    answer:
      'Hayır. Hesapların bağlanması ebeveynlere genç hesabının özel sohbetlerini veya sohbet geçmişini görüntüleme yetkisi vermez. Yalnızca ciddi güvenlik riski durumlarında temel güvenlik bildirimleri paylaşılır.',
  },
  {
    id: 'faq-unlink',
    question: 'Hesaplar arasındaki bağlantı nasıl kaldırılır?',
    answer:
      'İki taraftan herhangi biri istediği zaman Ayarlar → Ebeveyn denetimleri bölümünden ilgili aile üyesi kartındaki "Bağlantıyı kaldır" düğmesine tıklayarak eşleşmeyi sonlandırabilir.',
  },
  {
    id: 'faq-invite-missing',
    question: 'Davet bağlantısına tıklandığında kabul ekranı açılmıyorsa ne yapılmalı?',
    answer:
      'Davetin gönderildiği e-posta adresi veya telefon numarasıyla ilişkili kişisel Vexa hesabına web üzerinden giriş yapın ve Ayarlar → Ebeveyn denetimleri ekranından bekleyen daveti doğrudan kabul edin.',
  },
];
