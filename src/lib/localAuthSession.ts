import {
  deriveUsernameFromIdentity,
  loadAccountProfile,
  saveAccountProfile,
} from './accountSettings.ts';

export type LocalAuthProvider = 'email' | 'phone' | 'apple';

export interface LocalAuthSession {
  uid: string;
  provider: LocalAuthProvider;
  displayName: string;
  email: string;
  phone?: string;
  createdAt: number;
}

interface StoredEmailAccount {
  uid: string;
  email: string;
  displayName: string;
  salt: string;
  passwordHash: string;
  createdAt: number;
}

const ACCOUNTS_STORAGE_KEY = 'vexa_local_auth_accounts_v1';
const ACTIVE_SESSION_STORAGE_KEY = 'vexa_local_auth_session_v1';
const PENDING_OTP_STORAGE_KEY = 'vexa_local_pending_otp_v1';

export const LOCAL_AUTH_UPDATED_EVENT = 'vexa:local-auth-updated';

function randomHex(byteCount: number): string {
  const bytes = new Uint8Array(byteCount);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function hashPasswordWithSalt(password: string, salt: string): Promise<string> {
  const encoded = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

function loadStoredAccounts(): StoredEmailAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StoredEmailAccount[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveStoredAccounts(accounts: StoredEmailAccount[]): void {
  try {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts.slice(0, 20)));
  } catch {
    // Ignore storage issues
  }
}

function syncProfileFromSession(session: LocalAuthSession): void {
  try {
    const current = loadAccountProfile();
    saveAccountProfile({
      ...current,
      fullName: session.displayName || current.fullName,
      customNameSet: true,
      email: session.email || current.email,
      customEmailSet: Boolean(session.email),
      username: deriveUsernameFromIdentity(session.email, session.displayName),
      customUsernameSet: true,
    });
  } catch {
    // Ignore in SSR/tests
  }
}

export function loadActiveLocalSession(): LocalAuthSession | null {
  try {
    const raw = localStorage.getItem(ACTIVE_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LocalAuthSession>;
    if (!parsed.uid || !parsed.provider || !parsed.displayName) {
      return null;
    }
    return {
      uid: parsed.uid,
      provider: parsed.provider,
      displayName: parsed.displayName,
      email: typeof parsed.email === 'string' ? parsed.email : '',
      phone: typeof parsed.phone === 'string' ? parsed.phone : undefined,
      createdAt: typeof parsed.createdAt === 'number' ? parsed.createdAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function setActiveLocalSession(session: LocalAuthSession): LocalAuthSession {
  try {
    localStorage.setItem(ACTIVE_SESSION_STORAGE_KEY, JSON.stringify(session));
    window.dispatchEvent(new CustomEvent(LOCAL_AUTH_UPDATED_EVENT));
  } catch {
    // Ignore storage issues
  }
  syncProfileFromSession(session);
  return session;
}

export function clearActiveLocalSession(): void {
  try {
    localStorage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
    sessionStorage.removeItem(PENDING_OTP_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(LOCAL_AUTH_UPDATED_EVENT));
  } catch {
    // Ignore storage issues
  }
}

export async function authenticateEmailFallback(
  rawEmail: string,
  password: string,
  mode: 'signin' | 'signup'
): Promise<{ ok: true; session: LocalAuthSession } | { ok: false; error: string }> {
  const email = rawEmail.trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Lütfen geçerli bir e-posta adresi girin.' };
  }
  if (password.length < 6) {
    return { ok: false, error: 'Şifreniz en az 6 karakter olmalıdır.' };
  }

  const accounts = loadStoredAccounts();
  const existing = accounts.find((acc) => acc.email === email);

  if (mode === 'signup') {
    if (existing) {
      return {
        ok: false,
        error: 'Bu e-posta adresiyle kayıtlı bir hesabınız zaten var. "Oturum aç" sekmesinden devam edebilirsiniz.',
      };
    }
    const salt = randomHex(16);
    const passwordHash = await hashPasswordWithSalt(password, salt);
    const displayName = email.split('@')[0] || 'Vexa Kullanıcısı';
    const created: StoredEmailAccount = {
      uid: `local-${randomHex(8)}`,
      email,
      displayName,
      salt,
      passwordHash,
      createdAt: Date.now(),
    };
    saveStoredAccounts([created, ...accounts]);
    const session = setActiveLocalSession({
      uid: created.uid,
      provider: 'email',
      displayName: created.displayName,
      email: created.email,
      createdAt: created.createdAt,
    });
    return { ok: true, session };
  }

  if (!existing) {
    return {
      ok: false,
      error: 'Bu e-posta için henüz bir hesap bulunamadı. "Kaydol" sekmesinden hızlıca hesap oluşturabilirsiniz.',
    };
  }

  const candidateHash = await hashPasswordWithSalt(password, existing.salt);
  if (candidateHash !== existing.passwordHash) {
    return { ok: false, error: 'Girdiğiniz şifre hatalı. Lütfen tekrar deneyin.' };
  }

  const session = setActiveLocalSession({
    uid: existing.uid,
    provider: 'email',
    displayName: existing.displayName,
    email: existing.email,
    createdAt: Date.now(),
  });
  return { ok: true, session };
}

export async function updateEmailPasswordFallback(
  rawEmail: string,
  newPassword: string
): Promise<{ ok: true; session: LocalAuthSession } | { ok: false; error: string }> {
  const email = rawEmail.trim().toLowerCase();
  if (newPassword.length < 6) {
    return { ok: false, error: 'Yeni şifreniz en az 6 karakter olmalıdır.' };
  }
  const accounts = loadStoredAccounts();
  const idx = accounts.findIndex((acc) => acc.email === email);
  const salt = randomHex(16);
  const passwordHash = await hashPasswordWithSalt(newPassword, salt);

  if (idx === -1) {
    const displayName = email.split('@')[0] || 'Vexa Kullanıcısı';
    const created: StoredEmailAccount = {
      uid: `local-${randomHex(8)}`,
      email,
      displayName,
      salt,
      passwordHash,
      createdAt: Date.now(),
    };
    saveStoredAccounts([created, ...accounts]);
    const session = setActiveLocalSession({
      uid: created.uid,
      provider: 'email',
      displayName: created.displayName,
      email: created.email,
      createdAt: created.createdAt,
    });
    return { ok: true, session };
  }

  const updated: StoredEmailAccount = {
    ...accounts[idx],
    salt,
    passwordHash,
  };
  const nextAccounts = [...accounts];
  nextAccounts[idx] = updated;
  saveStoredAccounts(nextAccounts);

  const session = setActiveLocalSession({
    uid: updated.uid,
    provider: 'email',
    displayName: updated.displayName,
    email: updated.email,
    createdAt: Date.now(),
  });
  return { ok: true, session };
}

export function normalizePhoneE164(rawPhone: string): string {
  const normalized = rawPhone.replace(/[\s()-]/g, '');
  if (normalized.startsWith('+')) return normalized;
  if (normalized.startsWith('0')) return `+90${normalized.slice(1)}`;
  return `+90${normalized}`;
}

export function issuePhoneOtpFallback(rawPhone: string): {
  ok: true;
  phone: string;
  code: string;
} | {
  ok: false;
  error: string;
} {
  const digits = rawPhone.replace(/\D/g, '');
  if (digits.length < 10) {
    return { ok: false, error: 'Lütfen geçerli bir telefon numarası girin (ör. +90 555 123 45 67).' };
  }
  const phone = normalizePhoneE164(rawPhone);
  const bytes = new Uint32Array(1);
  globalThis.crypto.getRandomValues(bytes);
  const code = String(100000 + (bytes[0] % 900000));

  try {
    sessionStorage.setItem(
      PENDING_OTP_STORAGE_KEY,
      JSON.stringify({ phone, code, expiresAt: Date.now() + 5 * 60 * 1000 })
    );
  } catch {
    // Ignore
  }

  return { ok: true, phone, code };
}

export function verifyPhoneOtpFallback(
  rawPhone: string,
  enteredCode: string
): { ok: true; session: LocalAuthSession } | { ok: false; error: string } {
  const phone = normalizePhoneE164(rawPhone);
  const cleanCode = enteredCode.replace(/\D/g, '');
  if (cleanCode.length !== 6) {
    return { ok: false, error: 'Lütfen 6 haneli doğrulama kodunu girin.' };
  }

  try {
    const raw = sessionStorage.getItem(PENDING_OTP_STORAGE_KEY);
    if (!raw) {
      return { ok: false, error: 'Doğrulama kodu süresi dolmuş. Lütfen yeni kod isteyin.' };
    }
    const parsed = JSON.parse(raw) as { phone: string; code: string; expiresAt: number };
    if (parsed.phone !== phone || parsed.code !== cleanCode || Date.now() > parsed.expiresAt) {
      return { ok: false, error: 'Doğrulama kodu eşleşmedi. Lütfen kodu kontrol edin.' };
    }
    sessionStorage.removeItem(PENDING_OTP_STORAGE_KEY);
  } catch {
    return { ok: false, error: 'Doğrulama kodu kontrol edilemedi.' };
  }

  const last4 = phone.slice(-4);
  const session = setActiveLocalSession({
    uid: `phone-${phone.replace(/\D/g, '').slice(-10)}`,
    provider: 'phone',
    displayName: `Vexa (${last4})`,
    email: '',
    phone,
    createdAt: Date.now(),
  });
  return { ok: true, session };
}

export function signInAppleFallback(rawEmail: string, rawName?: string): {
  ok: true;
  session: LocalAuthSession;
} | {
  ok: false;
  error: string;
} {
  const email = rawEmail.trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Lütfen geçerli bir Apple / iCloud e-posta adresi girin.' };
  }
  const displayName = rawName?.trim() || email.split('@')[0] || 'Apple Kullanıcısı';
  const session = setActiveLocalSession({
    uid: `apple-${randomHex(8)}`,
    provider: 'apple',
    displayName,
    email,
    createdAt: Date.now(),
  });
  return { ok: true, session };
}
