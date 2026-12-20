import type { PlanTier } from '../types/chat.ts';

export type AccountAgeGroup = 'adult' | 'teen';

export interface AccountProfile {
  fullName: string;
  customNameSet: boolean;
  username: string;
  customUsernameSet: boolean;
  email: string;
  customEmailSet: boolean;
  ageGroup: AccountAgeGroup;
  builderName: string;
  customBuilderNameSet: boolean;
  builderWebsite: string;
  showBuilderWebsite: boolean;
}

export const ACCOUNT_PROFILE_STORAGE_KEY = 'vexa_account_profile_v1';
export const ACCOUNT_PROFILE_UPDATED_EVENT = 'vexa:account-profile-updated';

export const DEFAULT_ACCOUNT_PROFILE: AccountProfile = {
  fullName: 'Vexa',
  customNameSet: false,
  username: 'vexa',
  customUsernameSet: false,
  email: '',
  customEmailSet: false,
  ageGroup: 'adult',
  builderName: 'Vexa',
  customBuilderNameSet: false,
  builderWebsite: 'vexa.ai',
  showBuilderWebsite: true,
};

export const AGE_GROUP_LABELS: Record<AccountAgeGroup, string> = {
  adult: '18 yaş ve üzeri',
  teen: '13–17 yaş',
};

export const PLAN_TIER_DISPLAY: Record<PlanTier, string> = {
  free: 'Free',
  go: 'Go',
  plus: 'Plus',
  pro: 'Pro',
  business: 'Kurumsal',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USERNAME_REGEX = /^[a-z0-9_]{3,24}$/;

export function deriveUsernameFromIdentity(
  email?: string,
  displayName?: string
): string {
  const source =
    email && email.includes('@')
      ? email.split('@')[0]
      : displayName || 'vexa';
  const cleaned = source
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9_]+/g, '')
    .slice(0, 24);
  if (cleaned.length >= 3) {
    return cleaned;
  }
  return 'vexa';
}

export function validateFullName(raw: string): { ok: boolean; value: string; error?: string } {
  const value = raw.trim().replace(/\s+/g, ' ');
  if (value.length < 2) {
    return {
      ok: false,
      value,
      error: 'Ad en az 2 karakter olmalıdır.',
    };
  }
  if (value.length > 64) {
    return {
      ok: false,
      value,
      error: 'Ad en fazla 64 karakter olabilir.',
    };
  }
  return { ok: true, value };
}

export function normalizeUsernameInput(raw: string): string {
  return raw
    .trim()
    .replace(/^@+/, '')
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '')
    .slice(0, 24);
}

export function validateUsername(raw: string): { ok: boolean; value: string; error?: string } {
  const normalized = raw.trim().replace(/^@+/, '').toLowerCase();
  if (!USERNAME_REGEX.test(normalized)) {
    return {
      ok: false,
      value: normalized,
      error:
        'Kullanıcı adı 3–24 karakter uzunluğunda olmalı ve yalnızca küçük harf, rakam veya alt çizgi (_) içermelidir.',
    };
  }
  return { ok: true, value: normalized };
}

export function validateAccountEmail(raw: string): { ok: boolean; value: string; error?: string } {
  const value = raw.trim().toLowerCase();
  if (!value) {
    return {
      ok: false,
      value,
      error: 'Lütfen geçerli bir e-posta adresi girin.',
    };
  }
  if (!EMAIL_REGEX.test(value)) {
    return {
      ok: false,
      value,
      error: 'E-posta adresi formatı geçersiz görünüyor.',
    };
  }
  return { ok: true, value };
}

export function validateBuilderProfile(
  nameRaw: string,
  websiteRaw: string
): {
  ok: boolean;
  name: string;
  website: string;
  error?: string;
} {
  const name = nameRaw.trim().replace(/\s+/g, ' ');
  const website = websiteRaw.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  if (name.length < 2) {
    return {
      ok: false,
      name,
      website,
      error: 'Oluşturucu görünen adı en az 2 karakter olmalıdır.',
    };
  }
  if (name.length > 64) {
    return {
      ok: false,
      name,
      website,
      error: 'Oluşturucu görünen adı en fazla 64 karakter olabilir.',
    };
  }
  if (website && !/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(website)) {
    return {
      ok: false,
      name,
      website,
      error: 'Geçerli bir alan adı girin (ör. vexa.ai).',
    };
  }
  return { ok: true, name, website };
}

export function loadAccountProfile(): AccountProfile {
  try {
    const raw = localStorage.getItem(ACCOUNT_PROFILE_STORAGE_KEY);
    if (!raw) return DEFAULT_ACCOUNT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<AccountProfile>;
    return {
      fullName:
        typeof parsed.fullName === 'string' && parsed.fullName.trim()
          ? parsed.fullName.trim()
          : DEFAULT_ACCOUNT_PROFILE.fullName,
      customNameSet: Boolean(parsed.customNameSet),
      username:
        typeof parsed.username === 'string' && USERNAME_REGEX.test(parsed.username)
          ? parsed.username
          : DEFAULT_ACCOUNT_PROFILE.username,
      customUsernameSet: Boolean(parsed.customUsernameSet),
      email: typeof parsed.email === 'string' ? parsed.email.trim() : '',
      customEmailSet: Boolean(parsed.customEmailSet),
      ageGroup: parsed.ageGroup === 'teen' ? 'teen' : 'adult',
      builderName:
        typeof parsed.builderName === 'string' && parsed.builderName.trim()
          ? parsed.builderName.trim()
          : DEFAULT_ACCOUNT_PROFILE.builderName,
      customBuilderNameSet: Boolean(parsed.customBuilderNameSet),
      builderWebsite:
        typeof parsed.builderWebsite === 'string'
          ? parsed.builderWebsite.trim()
          : DEFAULT_ACCOUNT_PROFILE.builderWebsite,
      showBuilderWebsite:
        typeof parsed.showBuilderWebsite === 'boolean'
          ? parsed.showBuilderWebsite
          : true,
    };
  } catch {
    return DEFAULT_ACCOUNT_PROFILE;
  }
}

export function saveAccountProfile(next: AccountProfile): AccountProfile {
  try {
    localStorage.setItem(ACCOUNT_PROFILE_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(ACCOUNT_PROFILE_UPDATED_EVENT));
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function resetAccountProfile(): AccountProfile {
  try {
    localStorage.removeItem(ACCOUNT_PROFILE_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(ACCOUNT_PROFILE_UPDATED_EVENT));
  } catch {
    // Ignore
  }
  return DEFAULT_ACCOUNT_PROFILE;
}

export function resolveEffectiveAccountDetails(
  profile: AccountProfile,
  cloudUser?: { displayName: string; email: string } | null
): {
  fullName: string;
  username: string;
  email: string;
  builderName: string;
} {
  const fullName = profile.customNameSet
    ? profile.fullName
    : cloudUser?.displayName?.trim() || profile.fullName;

  const email = profile.customEmailSet
    ? profile.email
    : cloudUser?.email?.trim() || profile.email;

  const username = profile.customUsernameSet
    ? profile.username
    : deriveUsernameFromIdentity(cloudUser?.email || email, fullName);

  const builderName = profile.customBuilderNameSet
    ? profile.builderName
    : fullName;

  return { fullName, username, email, builderName };
}
