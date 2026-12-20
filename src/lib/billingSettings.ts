export type PaymentBrand =
  | 'visa'
  | 'mastercard'
  | 'discover'
  | 'amex'
  | 'apple_pay'
  | 'google_pay'
  | 'card';

export type TransactionStatus = 'paid' | 'void';

export interface BillingTransaction {
  id: string;
  invoiceNumber: string;
  planTitle: string;
  dateLabel: string;
  longDateLabel: string;
  status: TransactionStatus;
  amountLabel: string;
  subtotalLabel: string;
  taxLabel: string;
  periodLabel: string;
  paymentSummary: string;
}

export interface BillingProfile {
  email: string;
  name: string;
  addressLine: string;
  cityPostal: string;
  country: string;
}

export interface PaymentMethodItem {
  id: string;
  brand: PaymentBrand;
  brandLabel: string;
  last4?: string;
  expMonth?: string;
  expYear?: string;
  walletLabel?: string;
  isDefault: boolean;
}

export interface BillingSettingsState {
  profile: BillingProfile;
  paymentMethods: PaymentMethodItem[];
  transactions: BillingTransaction[];
}

export interface CardFormInput {
  cardNumber: string;
  expiry: string;
  cvc: string;
  fullName: string;
  country: string;
  address: string;
  linkEmail?: string;
}

export interface ValidatedCardResult {
  ok: true;
  brand: PaymentBrand;
  brandLabel: string;
  last4: string;
  expMonth: string;
  expYear: string;
}

export interface InvalidCardResult {
  ok: false;
  error: string;
}

export const BILLING_STORAGE_KEY = 'vexa_billing_v1';

export const BILLING_COUNTRIES: string[] = [
  'Afganistan',
  'Almanya',
  'Amerika Birleşik Devletleri',
  'Andorra',
  'Arjantin',
  'Arnavutluk',
  'Avustralya',
  'Avusturya',
  'Azerbaycan',
  'Bahreyn',
  'Bangladeş',
  'Belçika',
  'Birleşik Arap Emirlikleri',
  'Birleşik Krallık',
  'Bosna-Hersek',
  'Brezilya',
  'Bulgaristan',
  'Çekya',
  'Çin',
  'Danimarka',
  'Endonezya',
  'Estonya',
  'Fas',
  'Filipinler',
  'Finlandiya',
  'Fransa',
  'Güney Afrika',
  'Güney Kore',
  'Gürcistan',
  'Hırvatistan',
  'Hindistan',
  'Hollanda',
  'Irak',
  'İrlanda',
  'İspanya',
  'İsrail',
  'İsveç',
  'İsviçre',
  'İtalya',
  'İzlanda',
  'Japonya',
  'Kanada',
  'Katar',
  'Kazakistan',
  'Kenya',
  'Kıbrıs',
  'Kolombiya',
  'Kuveyt',
  'Letonya',
  'Litvanya',
  'Lübnan',
  'Lüksemburg',
  'Macaristan',
  'Malezya',
  'Malta',
  'Meksika',
  'Mısır',
  'Moğolistan',
  'Norveç',
  'Özbekistan',
  'Pakistan',
  'Peru',
  'Polonya',
  'Portekiz',
  'Romanya',
  'Rusya',
  'Sırbistan',
  'Singapur',
  'Slovakya',
  'Slovenya',
  'Solomon Adaları',
  'Somali',
  'Sri Lanka',
  'Sudan',
  'Surinam',
  'Suudi Arabistan',
  'Svalbard ve Jan Mayen',
  'Şili',
  'Tacikistan',
  'Tanzanya',
  'Tayland',
  'Tayvan',
  'Timor-Leste',
  'Togo',
  'Tokelau',
  'Tonga',
  'Trinidad ve Tobago',
  'Tunus',
  'Turks ve Caicos Adaları',
  'Tuvalu',
  'Türkiye',
  'Türkmenistan',
  'Uganda',
  'Ukrayna',
  'Umman',
  'Uruguay',
  'Ürdün',
  'Vatikan',
  'Vietnam',
  'Wallis ve Futuna',
  'Yemen',
  'Yeni Kaledonya',
  'Yeni Zelanda',
  'Yunanistan',
  'Zambiya',
  'Zimbabve',
];

export const DEFAULT_BILLING_STATE: BillingSettingsState = {
  profile: {
    email: 'faturalama@vexa.ai',
    name: 'Vexa Üyesi',
    addressLine: 'Atatürk Bulvarı No: 42',
    cityPostal: 'Çankaya, Ankara, 06680',
    country: 'Türkiye',
  },
  paymentMethods: [
    {
      id: 'pm-default-discover',
      brand: 'discover',
      brandLabel: 'Discover',
      last4: '7316',
      expMonth: '08',
      expYear: '29',
      isDefault: true,
    },
  ],
  transactions: [
    {
      id: 'tx-2026-03',
      invoiceNumber: 'KZ26WWA-0002',
      planTitle: 'Vexa Plus',
      dateLabel: '18.03.2026',
      longDateLabel: '18 Mart 2026',
      status: 'void',
      amountLabel: '$24,00',
      subtotalLabel: '$24,00',
      taxLabel: '$0,00',
      periodLabel: '18 Mar – 18 Nis 2026',
      paymentSummary: 'Discover •••• 7316',
    },
    {
      id: 'tx-2026-02',
      invoiceNumber: 'KZ26WWA-0001',
      planTitle: 'Vexa Plus',
      dateLabel: '18.02.2026',
      longDateLabel: '18 Şubat 2026',
      status: 'paid',
      amountLabel: '$0,00',
      subtotalLabel: '$0,00',
      taxLabel: '$0,00',
      periodLabel: '18 Şub – 18 Mar 2026',
      paymentSummary: 'Discover •••• 7316',
    },
  ],
};

export function detectCardBrand(rawNumber: string): {
  brand: PaymentBrand;
  brandLabel: string;
} {
  const digits = rawNumber.replace(/\D/g, '');
  if (/^4/.test(digits)) {
    return { brand: 'visa', brandLabel: 'Visa' };
  }
  if (/^(5[1-5]|222[1-9]|22[3-9]|2[3-6]|27[01]|2720)/.test(digits)) {
    return { brand: 'mastercard', brandLabel: 'Mastercard' };
  }
  if (/^(6011|65|64[4-9])/.test(digits)) {
    return { brand: 'discover', brandLabel: 'Discover' };
  }
  if (/^3[47]/.test(digits)) {
    return { brand: 'amex', brandLabel: 'American Express' };
  }
  return { brand: 'card', brandLabel: 'Banka / Kredi Kartı' };
}

export function formatCardNumberInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function formatExpiryInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
}

export function validateCardForm(
  input: CardFormInput
): ValidatedCardResult | InvalidCardResult {
  const digits = input.cardNumber.replace(/\D/g, '');
  if (digits.length < 15 || digits.length > 16) {
    return {
      ok: false,
      error: 'Lütfen 15 veya 16 haneli geçerli bir kart numarası girin.',
    };
  }

  const expiryDigits = input.expiry.replace(/\D/g, '');
  if (expiryDigits.length !== 4) {
    return {
      ok: false,
      error: 'Son kullanma tarihini AA / YY biçiminde girin.',
    };
  }
  const month = Number(expiryDigits.slice(0, 2));
  const year = Number(expiryDigits.slice(2, 4));
  if (!Number.isFinite(month) || month < 1 || month > 12 || !Number.isFinite(year)) {
    return {
      ok: false,
      error: 'Geçerli bir son kullanma ayı (01-12) girin.',
    };
  }

  const cvcDigits = input.cvc.replace(/\D/g, '');
  if (cvcDigits.length < 3 || cvcDigits.length > 4) {
    return {
      ok: false,
      error: '3 veya 4 haneli güvenlik kodunu (CVC) girin.',
    };
  }

  if (!input.fullName.trim()) {
    return { ok: false, error: 'Kart sahibinin ad ve soyadını girin.' };
  }

  if (!input.address.trim()) {
    return { ok: false, error: 'Fatura adresini girin.' };
  }

  const { brand, brandLabel } = detectCardBrand(digits);
  return {
    ok: true,
    brand,
    brandLabel,
    last4: digits.slice(-4),
    expMonth: expiryDigits.slice(0, 2),
    expYear: expiryDigits.slice(2, 4),
  };
}

export function normalizeBillingSettings(raw: unknown): BillingSettingsState {
  if (!raw || typeof raw !== 'object') {
    return {
      profile: { ...DEFAULT_BILLING_STATE.profile },
      paymentMethods: DEFAULT_BILLING_STATE.paymentMethods.map((m) => ({ ...m })),
      transactions: DEFAULT_BILLING_STATE.transactions.map((t) => ({ ...t })),
    };
  }

  const input = raw as Partial<BillingSettingsState>;
  const rawProfile: Partial<BillingProfile> = input.profile ?? {};
  const profile: BillingProfile = {
    email:
      typeof rawProfile.email === 'string' && rawProfile.email.trim()
        ? rawProfile.email.trim()
        : DEFAULT_BILLING_STATE.profile.email,
    name:
      typeof rawProfile.name === 'string' && rawProfile.name.trim()
        ? rawProfile.name.trim()
        : DEFAULT_BILLING_STATE.profile.name,
    addressLine:
      typeof rawProfile.addressLine === 'string' && rawProfile.addressLine.trim()
        ? rawProfile.addressLine.trim()
        : DEFAULT_BILLING_STATE.profile.addressLine,
    cityPostal:
      typeof rawProfile.cityPostal === 'string'
        ? rawProfile.cityPostal.trim()
        : DEFAULT_BILLING_STATE.profile.cityPostal,
    country:
      typeof rawProfile.country === 'string' &&
      BILLING_COUNTRIES.includes(rawProfile.country)
        ? rawProfile.country
        : DEFAULT_BILLING_STATE.profile.country,
  };

  const paymentMethods = Array.isArray(input.paymentMethods)
    ? input.paymentMethods.filter(
        (m): m is PaymentMethodItem =>
          Boolean(m) && typeof m.id === 'string' && typeof m.brandLabel === 'string'
      )
    : DEFAULT_BILLING_STATE.paymentMethods.map((m) => ({ ...m }));

  const transactions = Array.isArray(input.transactions)
    ? input.transactions.filter(
        (t): t is BillingTransaction =>
          Boolean(t) && typeof t.id === 'string' && typeof t.invoiceNumber === 'string'
      )
    : DEFAULT_BILLING_STATE.transactions.map((t) => ({ ...t }));

  return { profile, paymentMethods, transactions };
}

export function loadBillingSettings(): BillingSettingsState {
  try {
    const raw = localStorage.getItem(BILLING_STORAGE_KEY);
    if (!raw) return normalizeBillingSettings(null);
    return normalizeBillingSettings(JSON.parse(raw));
  } catch {
    return normalizeBillingSettings(null);
  }
}

export function saveBillingSettings(next: BillingSettingsState): void {
  const normalized = normalizeBillingSettings(next);
  try {
    localStorage.setItem(BILLING_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage quota errors
  }
}

export function addCardPaymentMethod(
  state: BillingSettingsState,
  validated: ValidatedCardResult
): BillingSettingsState {
  const hasAny = state.paymentMethods.length > 0;
  const newMethod: PaymentMethodItem = {
    id: `pm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    brand: validated.brand,
    brandLabel: validated.brandLabel,
    last4: validated.last4,
    expMonth: validated.expMonth,
    expYear: validated.expYear,
    isDefault: !hasAny,
  };
  return {
    ...state,
    paymentMethods: [...state.paymentMethods, newMethod],
  };
}

export function addExpressWalletMethod(
  state: BillingSettingsState,
  wallet: 'apple_pay' | 'google_pay'
): BillingSettingsState {
  const brandLabel = wallet === 'apple_pay' ? 'Apple Pay' : 'Google Pay';
  const existing = state.paymentMethods.find((m) => m.brand === wallet);
  if (existing) {
    return setDefaultPaymentMethod(state, existing.id);
  }
  const hasAny = state.paymentMethods.length > 0;
  const newMethod: PaymentMethodItem = {
    id: `pm-${wallet}-${Date.now()}`,
    brand: wallet,
    brandLabel,
    walletLabel: 'Hızlı Ödeme Cüzdanı',
    isDefault: !hasAny,
  };
  return {
    ...state,
    paymentMethods: [...state.paymentMethods, newMethod],
  };
}

export function setDefaultPaymentMethod(
  state: BillingSettingsState,
  methodId: string
): BillingSettingsState {
  return {
    ...state,
    paymentMethods: state.paymentMethods.map((m) => ({
      ...m,
      isDefault: m.id === methodId,
    })),
  };
}

export function removePaymentMethod(
  state: BillingSettingsState,
  methodId: string
): BillingSettingsState {
  const filtered = state.paymentMethods.filter((m) => m.id !== methodId);
  if (filtered.length > 0 && !filtered.some((m) => m.isDefault)) {
    filtered[0] = { ...filtered[0], isDefault: true };
  }
  return {
    ...state,
    paymentMethods: filtered,
  };
}

export function updateBillingProfile(
  state: BillingSettingsState,
  profile: BillingProfile
): BillingSettingsState {
  return {
    ...state,
    profile: {
      email: profile.email.trim(),
      name: profile.name.trim(),
      addressLine: profile.addressLine.trim(),
      cityPostal: profile.cityPostal.trim(),
      country: BILLING_COUNTRIES.includes(profile.country)
        ? profile.country
        : state.profile.country,
    },
  };
}

export function buildInvoiceDocumentText(
  tx: BillingTransaction,
  profile: BillingProfile,
  kind: 'invoice' | 'receipt'
): string {
  const docTitle = kind === 'invoice' ? 'FATURA' : 'ÖDEME MAKBUZU';
  const statusLabel = tx.status === 'paid' ? 'Ödendi' : 'Geçersiz';
  return [
    `VEXA — ${docTitle}`,
    '========================================',
    `Belge Numarası : ${tx.invoiceNumber}`,
    `Durum          : ${statusLabel}`,
    `Tarih          : ${tx.longDateLabel}`,
    `Plan           : ${tx.planTitle}`,
    `Hizmet Dönemi  : ${tx.periodLabel}`,
    `Ödeme Yöntemi  : ${tx.paymentSummary}`,
    '----------------------------------------',
    `Müşteri        : ${profile.name}`,
    `E-posta        : ${profile.email}`,
    `Adres          : ${profile.addressLine}, ${profile.cityPostal}, ${profile.country}`,
    '----------------------------------------',
    `Ara Toplam     : ${tx.subtotalLabel}`,
    `Vergi          : ${tx.taxLabel}`,
    `Toplam         : ${tx.amountLabel}`,
    '========================================',
    'Vexa Platformu',
  ].join('\n');
}
