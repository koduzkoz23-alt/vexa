export interface PasskeyCredentialItem {
  id: string;
  label: string;
  deviceType: 'platform' | 'hardware';
  syncCrossDevice?: boolean;
  createdAt: number;
  lastUsedAt: number;
}

export interface ActiveSessionItem {
  id: string;
  deviceName: string;
  browserOs: string;
  location: string;
  ipMasked: string;
  lastActiveLabel: string;
  isCurrent: boolean;
  trusted: boolean;
}

export interface SignInConnectionItem {
  id: string;
  appName: string;
  domain: string;
  scopes: string[];
  connectedAt: number;
}

export type SmsChannel = 'sms' | 'whatsapp';

export interface SecuritySignInSettings {
  passkeys: PasskeyCredentialItem[];
  hasPassword: boolean;
  passwordHash: string;
  passwordUpdatedAt: number | null;
  hasPin: boolean;
  pinHash: string;
  requirePinForLockedChats: boolean;
  totpEnabled: boolean;
  totpSecret: string;
  backupCodes: string[];
  smsEnabled: boolean;
  smsChannel: SmsChannel;
  smsCountryIso: string;
  smsDialCode: string;
  smsPhoneLocal: string;
  sessionsReviewed: boolean;
  sessions: ActiveSessionItem[];
  signInConnections: SignInConnectionItem[];
  advancedSecurityEnrolled: boolean;
  advancedEnrolledAt: number | null;
  advancedRecoveryKeys: string[];
  lockdownMode: boolean;
  enforceCustomAppCsp: boolean;
  enableDeviceCodeAuth: boolean;
}

export const SECURITY_SETTINGS_STORAGE_KEY = 'vexa_security_signin_v1';
export const SECURITY_SETTINGS_UPDATED_EVENT =
  'vexa:security-signin-updated';

export function buildDefaultSessions(): ActiveSessionItem[] {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const isMac = /Mac/i.test(ua);
  const isWin = /Windows/i.test(ua);
  const isLinux = /Linux/i.test(ua) && !/Android/i.test(ua);
  const os = isMac ? 'macos' : isWin ? 'windows' : isLinux ? 'linux' : 'web';

  let currentTimeStr = 'Şimdi aktif';
  try {
    const formatted = new Intl.DateTimeFormat('tr-TR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());
    currentTimeStr = formatted.replace(',', ' saat');
  } catch {
    currentTimeStr = 'Şimdi aktif';
  }

  return [
    {
      id: 'session-current',
      deviceName: 'Vexa Web',
      browserOs: `Computer · ${os}`,
      location: 'İstanbul, 34',
      ipMasked: '176.240.•••.42',
      lastActiveLabel: currentTimeStr,
      isCurrent: true,
      trusted: true,
    },
    {
      id: 'session-windows-recent',
      deviceName: 'Vexa Web',
      browserOs: 'Computer · windows',
      location: 'Bursa, 16',
      ipMasked: '95.70.•••.18',
      lastActiveLabel: '10 Ara 2026 saat 21:09',
      isCurrent: false,
      trusted: false,
    },
    {
      id: 'session-linux-secondary',
      deviceName: 'Vexa Web',
      browserOs: 'Computer · linux',
      location: 'Ankara, 06',
      ipMasked: '88.234.•••.19',
      lastActiveLabel: '23 Eki 2026 saat 01:41',
      isCurrent: false,
      trusted: false,
    },
  ];
}

export const DEFAULT_SECURITY_SIGNIN_SETTINGS: SecuritySignInSettings = {
  passkeys: [],
  hasPassword: false,
  passwordHash: '',
  passwordUpdatedAt: null,
  hasPin: false,
  pinHash: '',
  requirePinForLockedChats: true,
  totpEnabled: false,
  totpSecret: '',
  backupCodes: [],
  smsEnabled: false,
  smsChannel: 'sms',
  smsCountryIso: 'TR',
  smsDialCode: '+90',
  smsPhoneLocal: '',
  sessionsReviewed: false,
  sessions: buildDefaultSessions(),
  signInConnections: [],
  advancedSecurityEnrolled: false,
  advancedEnrolledAt: null,
  advancedRecoveryKeys: [],
  lockdownMode: false,
  enforceCustomAppCsp: false,
  enableDeviceCodeAuth: false,
};

export function hashSecretSync(secret: string): string {
  // Deterministic non-reversible digest so raw passwords/PINs are never stored
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  const salted = `kz_sec_v1:${secret}`;
  for (let i = 0; i < salted.length; i += 1) {
    const c = salted.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0)
    .toString(16)
    .padStart(8, '0')}`;
}

export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  valid: boolean;
  error?: string;
}

export function evaluatePasswordStrength(raw: string): PasswordStrengthResult {
  if (raw.length < 8) {
    return {
      score: raw.length > 0 ? 1 : 0,
      label: 'En az 8 karakter',
      valid: false,
      error: 'Parola en az 8 karakter uzunluğunda olmalıdır.',
    };
  }
  let score = 1;
  if (/[a-z]/.test(raw) && /[A-Z]/.test(raw)) score += 1;
  if (/\d/.test(raw)) score += 1;
  if (/[^a-zA-Z0-9]/.test(raw) || raw.length >= 12) score += 1;

  const clamped = Math.min(4, score) as 1 | 2 | 3 | 4;
  const labels: Record<1 | 2 | 3 | 4, string> = {
    1: 'Zayıf',
    2: 'Orta',
    3: 'Güçlü',
    4: 'Çok güçlü',
  };
  return {
    score: clamped,
    label: labels[clamped],
    valid: true,
  };
}

export function validatePinInput(raw: string): { ok: boolean; value: string; error?: string } {
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 4 || digits.length > 8) {
    return {
      ok: false,
      value: digits,
      error: 'PIN kodu 4 ila 8 rakamdan oluşmalıdır.',
    };
  }
  if (/^(\d)\1+$/.test(digits)) {
    return {
      ok: false,
      value: digits,
      error: 'Lütfen tüm rakamları aynı olmayan daha güvenli bir PIN seçin.',
    };
  }
  return { ok: true, value: digits };
}

export function generateTotpSecret(): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const groups: string[] = [];
  for (let g = 0; g < 4; g += 1) {
    let part = '';
    for (let i = 0; i < 4; i += 1) {
      part += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    groups.push(part);
  }
  return groups.join(' ');
}

export function generateBackupCodes(): string[] {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const codes: string[] = [];
  for (let i = 0; i < 6; i += 1) {
    let a = '';
    let b = '';
    for (let j = 0; j < 4; j += 1) {
      a += chars[Math.floor(Math.random() * chars.length)];
      b += chars[Math.floor(Math.random() * chars.length)];
    }
    codes.push(`${a}-${b}`);
  }
  return codes;
}

export function generateAdvancedRecoveryKeys(): string[] {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const keys: string[] = [];
  for (let k = 0; k < 2; k += 1) {
    const groups: string[] = ['KZRK'];
    for (let g = 0; g < 4; g += 1) {
      let chunk = '';
      for (let i = 0; i < 4; i += 1) {
        chunk += chars[Math.floor(Math.random() * chars.length)];
      }
      groups.push(chunk);
    }
    keys.push(groups.join('-'));
  }
  return keys;
}

export interface AdvancedEligibilityStatus {
  totalKeys: number;
  hasMinimumTwoKeys: boolean;
  hasCrossDeviceOrHardware: boolean;
  eligible: boolean;
}

export function checkAdvancedSecurityEligibility(
  passkeys: PasskeyCredentialItem[]
): AdvancedEligibilityStatus {
  const totalKeys = passkeys.length;
  const hasMinimumTwoKeys = totalKeys >= 2;
  const hasCrossDeviceOrHardware = passkeys.some(
    (k) => k.deviceType === 'hardware' || Boolean(k.syncCrossDevice)
  );
  return {
    totalKeys,
    hasMinimumTwoKeys,
    hasCrossDeviceOrHardware,
    eligible: hasMinimumTwoKeys && hasCrossDeviceOrHardware,
  };
}

export function normalizeSecuritySettings(
  raw: Partial<SecuritySignInSettings> | null | undefined
): SecuritySignInSettings {
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_SECURITY_SIGNIN_SETTINGS,
      sessions: buildDefaultSessions(),
    };
  }

  return {
    passkeys: Array.isArray(raw.passkeys) ? raw.passkeys : [],
    hasPassword: Boolean(raw.hasPassword),
    passwordHash: typeof raw.passwordHash === 'string' ? raw.passwordHash : '',
    passwordUpdatedAt:
      typeof raw.passwordUpdatedAt === 'number' ? raw.passwordUpdatedAt : null,
    hasPin: Boolean(raw.hasPin),
    pinHash: typeof raw.pinHash === 'string' ? raw.pinHash : '',
    requirePinForLockedChats:
      typeof raw.requirePinForLockedChats === 'boolean'
        ? raw.requirePinForLockedChats
        : true,
    totpEnabled: Boolean(raw.totpEnabled),
    totpSecret: typeof raw.totpSecret === 'string' ? raw.totpSecret : '',
    backupCodes: Array.isArray(raw.backupCodes) ? raw.backupCodes : [],
    smsEnabled: Boolean(raw.smsEnabled),
    smsChannel: raw.smsChannel === 'whatsapp' ? 'whatsapp' : 'sms',
    smsCountryIso:
      typeof raw.smsCountryIso === 'string' && raw.smsCountryIso
        ? raw.smsCountryIso
        : 'TR',
    smsDialCode:
      typeof raw.smsDialCode === 'string' && raw.smsDialCode
        ? raw.smsDialCode
        : '+90',
    smsPhoneLocal: typeof raw.smsPhoneLocal === 'string' ? raw.smsPhoneLocal : '',
    sessionsReviewed: Boolean(raw.sessionsReviewed),
    sessions:
      Array.isArray(raw.sessions) && raw.sessions.length > 0
        ? raw.sessions
        : buildDefaultSessions(),
    signInConnections: Array.isArray(raw.signInConnections)
      ? raw.signInConnections
      : [],
    advancedSecurityEnrolled: Boolean(raw.advancedSecurityEnrolled),
    advancedEnrolledAt:
      typeof raw.advancedEnrolledAt === 'number' ? raw.advancedEnrolledAt : null,
    advancedRecoveryKeys: Array.isArray(raw.advancedRecoveryKeys)
      ? raw.advancedRecoveryKeys
      : [],
    lockdownMode: Boolean(raw.lockdownMode),
    enforceCustomAppCsp: Boolean(raw.enforceCustomAppCsp),
    enableDeviceCodeAuth: Boolean(raw.enableDeviceCodeAuth),
  };
}

export function loadSecuritySettings(): SecuritySignInSettings {
  try {
    const raw = localStorage.getItem(SECURITY_SETTINGS_STORAGE_KEY);
    if (!raw) return normalizeSecuritySettings(null);
    return normalizeSecuritySettings(
      JSON.parse(raw) as Partial<SecuritySignInSettings>
    );
  } catch {
    return normalizeSecuritySettings(null);
  }
}

export function saveSecuritySettings(
  next: SecuritySignInSettings
): SecuritySignInSettings {
  const normalized = normalizeSecuritySettings(next);
  try {
    localStorage.setItem(
      SECURITY_SETTINGS_STORAGE_KEY,
      JSON.stringify(normalized)
    );
    window.dispatchEvent(new CustomEvent(SECURITY_SETTINGS_UPDATED_EVENT));
  } catch {
    // Ignore storage errors
  }
  return normalized;
}

export interface SecurityGuideSection {
  id: string;
  title: string;
  summary: string;
  bullets: string[];
}

export interface LockdownImpactRow {
  id: string;
  feature: string;
  statusLabel: string;
  severity: 'restricted' | 'disabled' | 'allowed';
  description: string;
}

export interface CspDirectiveSpec {
  id: string;
  field: string;
  httpDirective: string;
  purpose: string;
  examples: string;
}

export interface SecurityFaqItem {
  id: string;
  question: string;
  answer: string;
}

export type SecurityGuideTopicId = 'kisitlama-modu' | 'csp-zorunlulugu';

export const SECURITY_GUIDE_TOC: Record<
  SecurityGuideTopicId,
  Array<{ id: string; label: string }>
> = {
  'kisitlama-modu': [
    { id: 'genel-bakis', label: 'Genel bakış' },
    { id: 'neden-gerekli', label: 'Prompt enjeksiyonu ve veri sızıntısı' },
    { id: 'etkilenen-ozellikler', label: 'Kısıtlanan özellikler ve araçlar' },
    { id: 'yuksek-risk-etiketleri', label: 'Yüksek Risk etiketleri ve yönetim' },
    { id: 'sss', label: 'Sık sorulan sorular' },
  ],
  'csp-zorunlulugu': [
    { id: 'genel-bakis', label: 'Genel bakış ve sandbox mimarisi' },
    { id: 'csp-alanlari', label: 'CSP yapılandırma alanları' },
    { id: 'mcp-ornek', label: 'MCP sunucu yapılandırma örneği' },
    { id: 'uretim-kurallari', label: 'Zorunlu CSP ve en iyi uygulamalar' },
    { id: 'sss', label: 'Sık sorulan sorular' },
  ],
};

export const LOCKDOWN_IMPACT_ROWS: LockdownImpactRow[] = [
  {
    id: 'web-browsing',
    feature: 'Web arama ve tarama',
    statusLabel: 'Yalnızca önbellek',
    severity: 'restricted',
    description:
      'Canlı harici web istekleri engellenir; yalnızca doğrulanmış önbellek (cached) sonuçları kullanılabilir.',
  },
  {
    id: 'deep-research-agent',
    feature: 'Derin Araştırma ve Ajan Modu',
    statusLabel: 'Devre dışı',
    severity: 'disabled',
    description:
      'Harici web sitelerinde otonom gezinme ve çok adımlı ajan görevleri durdurulur.',
  },
  {
    id: 'external-images',
    feature: 'Harici görseller ve medya',
    statusLabel: 'Devre dışı',
    severity: 'disabled',
    description:
      'İnternet üzerindeki harici URL’lerden görsel çekilmesi veya yanıt içinde yüklenmesi engellenir.',
  },
  {
    id: 'canvas-network',
    feature: 'Kodlama / Tuval ağ erişimi',
    statusLabel: 'Engellendi',
    severity: 'disabled',
    description:
      'Çalışma alanı veya Tuval içinde üretilen kodların dış ağ istekleri göndermesine izin verilmez.',
  },
  {
    id: 'file-downloads',
    feature: 'Dosya indirme ve dış veri analizi',
    statusLabel: 'Kısıtlı',
    severity: 'restricted',
    description:
      'Veri analizi araçlarının dış kaynaklardan dosya indirmesi veya harici uç noktalara çıktı göndermesi kısıtlanır.',
  },
  {
    id: 'connectors-plugins',
    feature: 'Bağlayıcılar ve yüksek riskli eklentiler',
    statusLabel: 'Politikaya tabi',
    severity: 'restricted',
    description:
      'Veri çıkış riski taşıyan üçüncü taraf bağlayıcılar engellenir veya Yüksek Risk uyarısıyla sınırlandırılır.',
  },
];

export const LOCKDOWN_FAQS: SecurityFaqItem[] = [
  {
    id: 'faq-lockdown-who',
    question: 'Kısıtlama modunu kimler etkinleştirmelidir?',
    answer:
      'Hassas kurumsal veriler, kaynak kodları, müşteri kayıtları veya gizli belgelerle çalışan uzmanlar, yöneticiler ve hedefli saldırılara açık yüksek riskli hesaplar için önerilir.',
  },
  {
    id: 'faq-lockdown-prompt',
    question: 'Kısıtlama modu prompt enjeksiyonunu tamamen engeller mi?',
    answer:
      'Kısıtlama modu kötü amaçlı yönergelerin bağlama girmesini değil, saldırının son aşaması olan verilerin harici sunuculara sızdırılmasını (data exfiltration) deterministik ağ kısıtlamalarıyla engeller.',
  },
  {
    id: 'faq-lockdown-toggle',
    question: 'Kısıtlama modunu istediğim zaman kapatabilir miyim?',
    answer:
      'Evet. Bireysel hesaplarda Ayarlar → Güvenlik ve giriş → Gelişmiş güvenlik altından dilediğin an açıp kapatabilirsin. Kurumsal çalışma alanlarında yönetici politikası geçerli olabilir.',
  },
  {
    id: 'faq-lockdown-memory',
    question: 'Kısıtlama modu açıkken mevcut sohbetlerim ve belleğim korunur mu?',
    answer:
      'Evet. Mevcut sohbet geçmişin ve yerel bellek ayarların silinmez; yalnızca internete veya dış hizmetlere veri çıkışı yapabilen araçlar geçici olarak kısıtlanır.',
  },
];

export const CSP_DIRECTIVE_SPECS: CspDirectiveSpec[] = [
  {
    id: 'connect-domains',
    field: 'connectDomains',
    httpDirective: 'connect-src',
    purpose:
      'İstemci tarafından başlatılan fetch(), XMLHttpRequest, WebSocket (wss://), EventSource ve sendBeacon ağ isteklerini denetler.',
    examples: 'https://api.ornek.com, wss://akis.ornek.com',
  },
  {
    id: 'resource-domains',
    field: 'resourceDomains',
    httpDirective: 'script-src, style-src, img-src, font-src, media-src',
    purpose:
      'Arayüz bileşeni içine yüklenen statik betikleri, CSS dosyalarını, görselleri, yazı tiplerini ve medya varlıklarını denetler.',
    examples: 'https://cdn.jsdelivr.net, https://fonts.googleapis.com',
  },
  {
    id: 'frame-domains',
    field: 'frameDomains',
    httpDirective: 'frame-src / child-src',
    purpose:
      'Özel uygulama arayüzü içinde alt <iframe> olarak gömülebilecek güvenilir üçüncü taraf kökenleri sınırlar.',
    examples: 'https://harita.ornek.com',
  },
  {
    id: 'base-uri-domains',
    field: 'baseUriDomains',
    httpDirective: 'base-uri',
    purpose:
      'Belge içindeki göreli URL çözümlemeleri için izin verilen temel adresleri tanımlar; belirtilmezse yalnızca kendi kökeniyle sınırlandırılır.',
    examples: 'Varsayılan olarak self politikası uygulanır',
  },
  {
    id: 'redirect-domains',
    field: 'redirectDomains',
    httpDirective: 'Yönlendirme politikası',
    purpose:
      'Kimlik doğrulama veya harici bağlantı geçişleri sırasında izin verilen yönlendirme hedeflerini kontrol eder.',
    examples: 'https://auth.ornek.com',
  },
];

export const MCP_CSP_JSON_EXAMPLE = `{
  "contents": [
    {
      "uri": "ui://widgets/panel.html",
      "mimeType": "text/html",
      "text": "<html>...</html>",
      "_meta": {
        "ui": {
          "domain": "https://app.vexa.ai",
          "csp": {
            "connectDomains": [
              "https://api.vexa.ai",
              "wss://stream.vexa.ai"
            ],
            "resourceDomains": [
              "https://cdn.jsdelivr.net",
              "https://fonts.googleapis.com"
            ],
            "frameDomains": [],
            "redirectDomains": [
              "https://auth.vexa.ai"
            ]
          }
        }
      }
    }
  ]
}`;

export const CSP_FAQS: SecurityFaqItem[] = [
  {
    id: 'faq-csp-why-toggle',
    question: '"Özel uygulamalar için CSP\'yi zorunlu kıl" seçeneği ne işe yarar?',
    answer:
      'Geliştirme veya test aşamasındaki bazı özel uygulamalarda CSP başlığı tanımlanmamış olabilir. Bu ayar açıldığında söz konusu uygulamalara sınırsız ağ erişimi verilmez; bunun yerine üretim ortamındaki kısıtlı varsayılan CSP politikası uygulanır.',
  },
  {
    id: 'faq-csp-both',
    question: 'Bir servisi neden hem connectDomains hem resourceDomains içine eklemeliyim?',
    answer:
      'Harita, dosya depolama veya medya CDN hizmetleri aynı alan adı ağacından hem JSON API yanıtı (fetch) hem de görsel/harita karosu (img-src) sunabilir. Bu durumda iki alanın da tanımlanması gerekir.',
  },
  {
    id: 'faq-csp-debug',
    question: 'CSP engellemesini geliştirici araçlarında nasıl teşhis ederim?',
    answer:
      'Tarayıcı konsolunda "Refused to connect to..." veya "Refused to load the script..." hatası görüldüğünde, hatada belirtilen direktife göre connectDomains veya resourceDomains listesine ilgili HTTPS kökenini eklemeniz gerekir.',
  },
];

export const SECURITY_GUIDE_SECTIONS: SecurityGuideSection[] = [
  {
    id: 'kisitlama-modu',
    title: 'Kısıtlama modu nasıl çalışır?',
    summary:
      'Kısıtlama modu, hassas veya gizli içeriklerle çalışırken Vexa içinde internete ve harici servislere erişen araçları deterministik olarak sınırlar.',
    bullets: [
      'Canlı web tarama yalnızca önbellekteki içerikle sınırlandırılır; Derin Araştırma, Ajan Modu, harici görsel çekme ve dosya indirme devre dışı bırakılır.',
      'Kötü amaçlı bağlantılar veya gömülü yönergeler yoluyla oluşabilecek prompt enjeksiyonu ve harici veri sızıntısı risklerini azaltır.',
      'Yüksek Risk etiketi taşıyan bağlayıcılar kısıtlanır; ihtiyacın kalmadığında Ayarlar > Güvenlik ve giriş altından kapatabilirsin.',
    ],
  },
  {
    id: 'csp-zorunlulugu',
    title: 'Özel uygulamalar için İçerik Güvenliği Politikası (CSP)',
    summary:
      'MCP tabanlı özel uygulama arayüzleri yalıtılmış bir sandbox iframe içinde çalışır; CSP kuralları yalnızca açıkça izin verilen alan adlarıyla iletişim kurulmasını sağlar.',
    bullets: [
      'connectDomains (fetch/XHR/WebSocket), resourceDomains (betik/stil/görsel) ve frameDomains (alt iframe) alanlarıyla ağ erişimini sıkılaştırır.',
      'CSP tanımlanmamış özel uygulamalara sınırsız ağ erişimi vermek yerine üretim ortamındaki katı varsayılan politikayı uygular.',
    ],
  },
  {
    id: 'cihaz-kodu',
    title: 'Cihaz koduyla oturum açma güvenliği',
    summary:
      'Uzak sunucularda, terminal ortamlarında veya ofis eklentilerinde tarayıcı üzerinden güvenli oturum açmak için tek kullanımlık cihaz kodları kullanılır.',
    bullets: [
      'Cihaz kodunu yalnızca kendi başlattığın bir oturum açma isteğinde Vexa doğrulama sayfasına gir.',
      'Kimlik avı saldırılarına karşı başka bir kişinin gönderdiği bağlantılarla veya kodlarla asla oturum onaylama.',
    ],
  },
];

export interface YubiKeyPartnerBundle {
  id: 'vexa-dual-pack' | 'yubikey-5c-nfc' | 'security-key-c-nfc';
  name: string;
  subtitle: string;
  badge?: string;
  includes: string[];
  protocols: string;
  partnerPriceTry: number;
  regularPriceTry: number;
  discountPercent: number;
  passkeyOnlyProfile: boolean;
}

export interface YubiKeyPartnerOrder {
  orderRef: string;
  bundleId: YubiKeyPartnerBundle['id'];
  bundleName: string;
  quantity: number;
  totalTry: number;
  recipientName: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  createdAt: number;
  status: 'Talep Oluşturuldu';
}

export const YUBIKEY_ORDERS_STORAGE_KEY = 'vexa_yubikey_orders_v1';

export const YUBIKEY_PARTNER_BUNDLES: YubiKeyPartnerBundle[] = [
  {
    id: 'vexa-dual-pack',
    name: "Vexa × YubiKey 2'li Güvenlik Paketi",
    subtitle: 'YubiKey C Nano + YubiKey C NFC · Salt Geçiş Anahtarı Profili',
    badge: 'Önerilen İş Ortaklığı Paketi',
    includes: [
      '1× YubiKey C Nano (Vexa Sürümü — USB-C portta sabit kullanım)',
      '1× YubiKey C NFC (Vexa Sürümü — USB-C ve temassız NFC)',
      'Gelişmiş Hesap Güvenliği için hazır birincil + çevrimdışı yedek anahtar çifti',
    ],
    protocols: 'FIDO2 / WebAuthn (Passkey-only sertleştirilmiş profil)',
    partnerPriceTry: 6950,
    regularPriceTry: 9850,
    discountPercent: 29,
    passkeyOnlyProfile: true,
  },
  {
    id: 'yubikey-5c-nfc',
    name: 'YubiKey 5C NFC',
    subtitle: 'USB-C & NFC · Çoklu Protokol Donanım Anahtarı',
    includes: [
      '1× YubiKey 5C NFC',
      'FIDO2, WebAuthn, FIDO U2F, PIV ve OpenPGP desteği',
      'IP68 suya ve toza dayanıklı, pilsiz gövde',
    ],
    protocols: 'FIDO2, WebAuthn, U2F, OATH-TOTP, PIV',
    partnerPriceTry: 4750,
    regularPriceTry: 5400,
    discountPercent: 12,
    passkeyOnlyProfile: false,
  },
  {
    id: 'security-key-c-nfc',
    name: 'Security Key C NFC by Yubico',
    subtitle: 'USB-C & NFC · FIDO2/WebAuthn Temel Anahtar',
    includes: [
      '1× Security Key C NFC',
      'Yalnızca FIDO2 / WebAuthn geçiş anahtarı kimlik doğrulaması',
      'Mobil ve masaüstü tarayıcılarla tak-çalıştır uyum',
    ],
    protocols: 'FIDO2 / WebAuthn, FIDO U2F',
    partnerPriceTry: 3500,
    regularPriceTry: 3950,
    discountPercent: 11,
    passkeyOnlyProfile: true,
  },
];

export function generateYubiKeyOrderRef(): string {
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let suffix = '';
  const bytes = new Uint8Array(6);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
    for (let i = 0; i < 6; i += 1) {
      suffix += alphabet[bytes[i] % alphabet.length];
    }
  } else {
    for (let i = 0; i < 6; i += 1) {
      suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
  }
  return `VX-YK-${suffix}`;
}

export function loadYubiKeyOrders(): YubiKeyPartnerOrder[] {
  try {
    const raw = localStorage.getItem(YUBIKEY_ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as YubiKeyPartnerOrder[]) : [];
  } catch {
    return [];
  }
}

export function saveYubiKeyOrder(
  order: YubiKeyPartnerOrder
): YubiKeyPartnerOrder[] {
  const existing = loadYubiKeyOrders();
  const next = [order, ...existing].slice(0, 12);
  try {
    localStorage.setItem(YUBIKEY_ORDERS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

