import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  KeyRound,
  Laptop,
  Search,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import {
  ALL_COUNTRY_CALLING_CODES,
  filterCountryCallingCodes,
  getCountryCallingCodeByIso,
} from '../lib/countryCallingCodes.ts';
import {
  evaluatePasswordStrength,
  generateBackupCodes,
  generateTotpSecret,
  hashSecretSync,
  validatePinInput,
  type SecuritySignInSettings,
  type SmsChannel,
} from '../lib/securitySettings.ts';

export type ActiveSecurityModalKind =
  | 'passkeys'
  | 'password'
  | 'pin'
  | 'totp'
  | 'sms'
  | 'sessions'
  | 'connections';

interface SecuritySigninModalsProps {
  kind: ActiveSecurityModalKind;
  settings: SecuritySignInSettings;
  onUpdate: (next: SecuritySignInSettings) => void;
  onClose: () => void;
}

function DeterministicQrSvg({ seed }: { seed: string }) {
  const cells = useMemo(() => {
    const size = 15;
    const grid: boolean[] = [];
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i += 1) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        const inTopLeft = r < 4 && c < 4;
        const inTopRight = r < 4 && c >= size - 4;
        const inBottomLeft = r >= size - 4 && c < 4;
        if (inTopLeft || inTopRight || inBottomLeft) {
          const lr = r < 4 ? r : r - (size - 4);
          const lc = c < 4 ? c : c - (size - 4);
          const border = lr === 0 || lr === 3 || lc === 0 || lc === 3;
          const center = lr >= 1 && lr <= 2 && lc >= 1 && lc <= 2;
          grid.push(border || center);
        } else {
          hash ^= r * 31 + c * 17;
          hash = Math.imul(hash, 16777619);
          grid.push(((hash >>> 0) & 1) === 1);
        }
      }
    }
    return grid;
  }, [seed]);

  return (
    <svg
      viewBox="0 0 15 15"
      className="h-28 w-28 rounded-lg bg-white p-2 text-zinc-950"
      role="img"
      aria-label="Kimlik doğrulama QR kodu"
    >
      {cells.map((filled, idx) => {
        if (!filled) return null;
        const x = idx % 15;
        const y = Math.floor(idx / 15);
        return <rect key={idx} x={x} y={y} width={0.92} height={0.92} fill="#111827" />;
      })}
    </svg>
  );
}

export function SecuritySigninModals({
  kind,
  settings,
  onUpdate,
  onClose,
}: SecuritySigninModalsProps) {
  // Passkey state
  const [passkeyLabel, setPasskeyLabel] = useState('Bu Cihaz (Biyometrik)');
  const [passkeyDeviceType, setPasskeyDeviceType] = useState<'platform' | 'hardware'>('platform');
  const [passkeySyncCrossDevice, setPasskeySyncCrossDevice] = useState(true);

  // Password state
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');

  // PIN state
  const [pinInput, setPinInput] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [requirePinLocked, setRequirePinLocked] = useState(
    settings.requirePinForLockedChats
  );

  // TOTP state
  const [totpSecretDraft] = useState(() =>
    settings.totpSecret || generateTotpSecret()
  );
  const [totpVerifyCode, setTotpVerifyCode] = useState('');
  const [backupCodesDraft] = useState(() =>
    settings.backupCodes.length > 0 ? settings.backupCodes : generateBackupCodes()
  );
  const [copiedSecret, setCopiedSecret] = useState(false);

  // SMS MFA state
  const [smsChannel, setSmsChannel] = useState<SmsChannel>(settings.smsChannel);
  const [smsCountryIso, setSmsCountryIso] = useState(settings.smsCountryIso);
  const [smsPhoneLocal, setSmsPhoneLocal] = useState(settings.smsPhoneLocal);
  const [isCountryOpen, setIsCountryOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const countryDropdownRef = useRef<HTMLDivElement | null>(null);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (isCountryOpen) {
          setIsCountryOpen(false);
          return;
        }
        event.stopPropagation();
        event.stopImmediatePropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isCountryOpen, onClose]);

  useEffect(() => {
    if (!isCountryOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        countryDropdownRef.current &&
        !countryDropdownRef.current.contains(event.target as Node)
      ) {
        setIsCountryOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isCountryOpen]);

  const selectedCountry = useMemo(
    () => getCountryCallingCodeByIso(smsCountryIso) ?? ALL_COUNTRY_CALLING_CODES[0],
    [smsCountryIso]
  );
  const filteredCountries = useMemo(
    () => filterCountryCallingCodes(countrySearch),
    [countrySearch]
  );

  const pwStrength = evaluatePasswordStrength(newPw);

  const titles: Record<ActiveSecurityModalKind, string> = {
    passkeys: 'Geçiş anahtarları ve güvenlik anahtarları',
    password: settings.hasPassword ? 'Parolayı değiştir' : 'Parola ekle',
    pin: 'Hesap PIN kodu',
    totp: 'Kimlik doğrulama uygulaması',
    sms: 'Kısa mesaj ile doğrulama (SMS / WhatsApp)',
    sessions: 'Aktif oturumlar',
    connections: 'Vexa ile oturum aç',
  };

  const handleAddPasskey = (e: FormEvent) => {
    e.preventDefault();
    const label = passkeyLabel.trim();
    if (label.length < 2) {
      setError('Lütfen anahtar için açıklayıcı bir ad girin.');
      return;
    }
    const now = Date.now();
    const nextItem = {
      id: `pk-${now}-${Math.random().toString(36).slice(2, 6)}`,
      label,
      deviceType: passkeyDeviceType,
      syncCrossDevice:
        passkeyDeviceType === 'platform' ? passkeySyncCrossDevice : false,
      createdAt: now,
      lastUsedAt: now,
    };
    onUpdate({
      ...settings,
      passkeys: [nextItem, ...settings.passkeys],
    });
    setPasskeyLabel('');
    setError(null);
  };

  const handleSavePassword = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (settings.hasPassword && hashSecretSync(currentPw) !== settings.passwordHash) {
      setError('Mevcut parolanız eşleşmiyor.');
      return;
    }
    if (!pwStrength.valid) {
      setError(pwStrength.error ?? 'Parola gereksinimlerini karşılamıyor.');
      return;
    }
    if (newPw !== confirmPw) {
      setError('Yeni parolalar birbiriyle eşleşmiyor.');
      return;
    }
    onUpdate({
      ...settings,
      hasPassword: true,
      passwordHash: hashSecretSync(newPw),
      passwordUpdatedAt: Date.now(),
    });
    onClose();
  };

  const handleSavePin = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const check = validatePinInput(pinInput);
    if (!check.ok) {
      setError(check.error ?? 'Geçersiz PIN kodu.');
      return;
    }
    if (check.value !== pinConfirm.replace(/\D/g, '')) {
      setError('PIN kodları birbiriyle eşleşmiyor.');
      return;
    }
    onUpdate({
      ...settings,
      hasPin: true,
      pinHash: hashSecretSync(check.value),
      requirePinForLockedChats: requirePinLocked,
    });
    onClose();
  };

  const handleEnableTotp = (e: FormEvent) => {
    e.preventDefault();
    const digits = totpVerifyCode.replace(/\D/g, '');
    if (digits.length !== 6) {
      setError('Lütfen doğrulama uygulamanızdaki 6 haneli kodu girin.');
      return;
    }
    onUpdate({
      ...settings,
      totpEnabled: true,
      totpSecret: totpSecretDraft,
      backupCodes: backupCodesDraft,
    });
    onClose();
  };

  const handleSaveSms = (e: FormEvent) => {
    e.preventDefault();
    const digits = smsPhoneLocal.replace(/\D/g, '');
    if (digits.length < 6 || digits.length > 15) {
      setError('Lütfen geçerli bir telefon numarası girin.');
      return;
    }
    onUpdate({
      ...settings,
      smsEnabled: true,
      smsChannel,
      smsCountryIso: selectedCountry.iso,
      smsDialCode: selectedCountry.dialCode,
      smsPhoneLocal: digits,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="security-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-[150] flex items-center justify-center bg-black/75 backdrop-blur-[2px] p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-[480px] rounded-2xl border border-white/[0.12] bg-[#212126] p-6 text-zinc-100 shadow-2xl ${
          kind === 'sms' ? 'overflow-visible' : 'max-h-[88vh] overflow-y-auto'
        }`}
      >
        <div className="flex items-center justify-between gap-4">
          <h2
            id="security-modal-title"
            className="text-[17px] font-semibold tracking-tight text-white"
          >
            {titles[kind]}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Güvenlik penceresini kapat"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* 1. PASSKEYS */}
        {kind === 'passkeys' && (
          <div className="mt-4 space-y-5">
            <p className="text-[12.5px] leading-relaxed text-zinc-400">
              Geçiş anahtarları (Passkey) ve donanım güvenlik anahtarları,
              parola yazmadan biyometrik doğrulama veya fiziksel anahtar ile
              kimlik avına dayanıklı oturum açmanı sağlar.
            </p>

            {settings.passkeys.length > 0 && (
              <div className="divide-y divide-white/[0.08] rounded-xl border border-white/[0.1] bg-[#16161A]">
                {settings.passkeys.map((pk) => (
                  <div
                    key={pk.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <KeyRound
                        className="h-4 w-4 shrink-0 text-sky-400"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <div className="truncate text-[13px] font-medium text-white">
                          {pk.label}
                        </div>
                        <div className="text-[11.5px] text-zinc-400">
                          {pk.deviceType === 'hardware'
                            ? 'Donanım güvenlik anahtarı'
                            : pk.syncCrossDevice
                              ? 'Çoklu cihaz senkronize Passkey'
                              : 'Yerel cihaz geçiş anahtarı'}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate({
                          ...settings,
                          passkeys: settings.passkeys.filter(
                            (item) => item.id !== pk.id
                          ),
                        })
                      }
                      aria-label={`${pk.label} anahtarını kaldır`}
                      className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/[0.08] hover:text-rose-400 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleAddPasskey} className="space-y-3.5">
              <div>
                <label
                  htmlFor="passkey-label-input"
                  className="block text-[12.5px] font-medium text-zinc-200"
                >
                  Anahtar etiketi
                </label>
                <input
                  id="passkey-label-input"
                  type="text"
                  value={passkeyLabel}
                  onChange={(e) => {
                    setPasskeyLabel(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Örn. Dizüstü Touch ID veya YubiKey"
                  className="mt-1.5 h-10 w-full rounded-xl border border-white/[0.14] bg-[#16161A] px-3.5 text-[13.5px] text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'platform', label: 'Cihaz Passkey' },
                    { id: 'hardware', label: 'Donanım Anahtarı' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPasskeyDeviceType(opt.id)}
                    className={`rounded-xl border px-3 py-2 text-[12.5px] font-medium transition-colors ${
                      passkeyDeviceType === opt.id
                        ? 'border-[#0285FF] bg-[#0285FF]/15 text-white'
                        : 'border-white/[0.1] bg-[#16161A] text-zinc-300 hover:border-white/20'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {passkeyDeviceType === 'platform' && (
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#16161A] px-3.5 py-2.5">
                  <span className="text-[12.5px] text-zinc-300">
                    Bulut ile çoklu cihaz senkronizasyonu (iCloud / Google)
                  </span>
                  <input
                    type="checkbox"
                    checked={passkeySyncCrossDevice}
                    onChange={(e) => setPasskeySyncCrossDevice(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#0285FF]"
                  />
                </label>
              )}

              {error && (
                <p role="alert" className="text-[12px] text-rose-400">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-9 rounded-full border border-white/[0.14] px-4 text-[13px] font-medium text-zinc-200 hover:bg-white/[0.08]"
                >
                  Kapat
                </button>
                <button
                  type="submit"
                  className="h-9 rounded-full bg-white px-4 text-[13px] font-semibold text-black hover:bg-zinc-200"
                >
                  Anahtar ekle
                </button>
              </div>
            </form>
          </div>
        )}

        {/* 2. PASSWORD */}
        {kind === 'password' && (
          <form onSubmit={handleSavePassword} className="mt-4 space-y-4">
            {settings.hasPassword && (
              <div>
                <label
                  htmlFor="current-pw-input"
                  className="block text-[12.5px] font-medium text-zinc-200"
                >
                  Mevcut parola
                </label>
                <input
                  id="current-pw-input"
                  type="password"
                  value={currentPw}
                  onChange={(e) => {
                    setCurrentPw(e.target.value);
                    if (error) setError(null);
                  }}
                  className="mt-1.5 h-10 w-full rounded-xl border border-white/[0.14] bg-[#16161A] px-3.5 text-[13.5px] text-white focus:border-[#0285FF] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="new-pw-input"
                className="block text-[12.5px] font-medium text-zinc-200"
              >
                Yeni parola
              </label>
              <input
                id="new-pw-input"
                type="password"
                autoFocus
                value={newPw}
                onChange={(e) => {
                  setNewPw(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="En az 8 karakter"
                className="mt-1.5 h-10 w-full rounded-xl border border-white/[0.14] bg-[#16161A] px-3.5 text-[13.5px] text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none"
              />
              {newPw.length > 0 && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex flex-1 gap-1">
                    {[1, 2, 3, 4].map((step) => (
                      <div
                        key={step}
                        className={`h-1 flex-1 rounded-full ${
                          pwStrength.score >= step
                            ? pwStrength.score >= 3
                              ? 'bg-emerald-400'
                              : 'bg-amber-400'
                            : 'bg-white/10'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[11.5px] text-zinc-400">
                    {pwStrength.label}
                  </span>
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="confirm-pw-input"
                className="block text-[12.5px] font-medium text-zinc-200"
              >
                Yeni parolayı onayla
              </label>
              <input
                id="confirm-pw-input"
                type="password"
                value={confirmPw}
                onChange={(e) => {
                  setConfirmPw(e.target.value);
                  if (error) setError(null);
                }}
                className="mt-1.5 h-10 w-full rounded-xl border border-white/[0.14] bg-[#16161A] px-3.5 text-[13.5px] text-white focus:border-[#0285FF] focus:outline-none"
              />
            </div>

            {error && (
              <p role="alert" className="text-[12px] text-rose-400">
                {error}
              </p>
            )}

            <div className="flex items-center justify-between gap-2 pt-2">
              {settings.hasPassword ? (
                <button
                  type="button"
                  onClick={() => {
                    onUpdate({
                      ...settings,
                      hasPassword: false,
                      passwordHash: '',
                      passwordUpdatedAt: null,
                    });
                    onClose();
                  }}
                  className="text-[12.5px] font-medium text-rose-300 hover:text-rose-200"
                >
                  Parolayı kaldır
                </button>
              ) : (
                <span />
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-9 rounded-full border border-white/[0.14] px-4 text-[13px] font-medium text-zinc-200 hover:bg-white/[0.08]"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="h-9 rounded-full bg-white px-4 text-[13px] font-semibold text-black hover:bg-zinc-200"
                >
                  Kaydet
                </button>
              </div>
            </div>
          </form>
        )}

        {/* 3. ACCOUNT PIN */}
        {kind === 'pin' && (
          <form onSubmit={handleSavePin} className="mt-4 space-y-4">
            <p className="text-[12.5px] leading-relaxed text-zinc-400">
              Kilitli sohbetlerine erişirken ek doğrulama istemek için 4–8
              haneli bir hesap PIN kodu belirle.
            </p>

            <div>
              <label
                htmlFor="pin-code-input"
                className="block text-[12.5px] font-medium text-zinc-200"
              >
                PIN kodu (4–8 rakam)
              </label>
              <input
                id="pin-code-input"
                type="password"
                inputMode="numeric"
                maxLength={8}
                autoFocus
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value.replace(/\D/g, ''));
                  if (error) setError(null);
                }}
                placeholder="••••"
                className="mt-1.5 h-10 w-full rounded-xl border border-white/[0.14] bg-[#16161A] px-3.5 text-[14px] font-mono tracking-widest text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="pin-confirm-input"
                className="block text-[12.5px] font-medium text-zinc-200"
              >
                PIN kodunu onayla
              </label>
              <input
                id="pin-confirm-input"
                type="password"
                inputMode="numeric"
                maxLength={8}
                value={pinConfirm}
                onChange={(e) => {
                  setPinConfirm(e.target.value.replace(/\D/g, ''));
                  if (error) setError(null);
                }}
                placeholder="••••"
                className="mt-1.5 h-10 w-full rounded-xl border border-white/[0.14] bg-[#16161A] px-3.5 text-[14px] font-mono tracking-widest text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none"
              />
            </div>

            <label className="flex cursor-pointer items-center justify-between gap-3 pt-1">
              <span className="text-[12.5px] text-zinc-300">
                Kilitli sohbetleri açarken PIN iste
              </span>
              <input
                type="checkbox"
                checked={requirePinLocked}
                onChange={(e) => setRequirePinLocked(e.target.checked)}
                className="h-4 w-4 rounded accent-[#0285FF]"
              />
            </label>

            {error && (
              <p role="alert" className="text-[12px] text-rose-400">
                {error}
              </p>
            )}

            <div className="flex items-center justify-between gap-2 pt-2">
              {settings.hasPin ? (
                <button
                  type="button"
                  onClick={() => {
                    onUpdate({
                      ...settings,
                      hasPin: false,
                      pinHash: '',
                    });
                    onClose();
                  }}
                  className="text-[12.5px] font-medium text-rose-300 hover:text-rose-200"
                >
                  PIN&apos;i kaldır
                </button>
              ) : (
                <span />
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-9 rounded-full border border-white/[0.14] px-4 text-[13px] font-medium text-zinc-200 hover:bg-white/[0.08]"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="h-9 rounded-full bg-white px-4 text-[13px] font-semibold text-black hover:bg-zinc-200"
                >
                  Kaydet
                </button>
              </div>
            </div>
          </form>
        )}

        {/* 4. AUTHENTICATOR APP (TOTP) */}
        {kind === 'totp' && (
          <form onSubmit={handleEnableTotp} className="mt-4 space-y-4">
            <p className="text-[12.5px] leading-relaxed text-zinc-400">
              Kimlik doğrulama uygulamanızla (Google Authenticator, Authy vb.)
              QR kodunu tarayın veya kurulum anahtarını girin.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4 rounded-xl border border-white/[0.1] bg-[#16161A] p-4">
              <DeterministicQrSvg seed={totpSecretDraft} />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="text-[11.5px] text-zinc-400">
                  Manuel kurulum anahtarı
                </div>
                <div className="rounded-lg bg-black/40 px-2.5 py-1.5 font-mono text-[12px] tracking-wider text-white break-all">
                  {totpSecretDraft}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard
                      ?.writeText(totpSecretDraft.replace(/\s+/g, ''))
                      .catch(() => {});
                    setCopiedSecret(true);
                    setTimeout(() => setCopiedSecret(false), 1800);
                  }}
                  className="inline-flex items-center gap-1.5 text-[12px] text-sky-400 hover:text-sky-300"
                >
                  {copiedSecret ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Kopyalandı</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Anahtarı kopyala</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div>
              <div className="text-[12px] font-medium text-zinc-300">
                Tek kullanımlık kurtarma kodları
              </div>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5 rounded-xl border border-white/[0.08] bg-[#16161A] p-2.5 font-mono text-[11.5px] text-zinc-300">
                {backupCodesDraft.map((code) => (
                  <div key={code} className="px-1.5 py-0.5">
                    {code}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="totp-verify-input"
                className="block text-[12.5px] font-medium text-zinc-200"
              >
                6 haneli doğrulama kodu
              </label>
              <input
                id="totp-verify-input"
                type="text"
                inputMode="numeric"
                maxLength={6}
                autoFocus
                value={totpVerifyCode}
                onChange={(e) => {
                  setTotpVerifyCode(e.target.value.replace(/\D/g, ''));
                  if (error) setError(null);
                }}
                placeholder="000000"
                className="mt-1.5 h-10 w-full rounded-xl border border-white/[0.14] bg-[#16161A] px-3.5 font-mono text-[15px] tracking-[0.25em] text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none"
              />
            </div>

            {error && (
              <p role="alert" className="text-[12px] text-rose-400">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="h-9 rounded-full border border-white/[0.14] px-4 text-[13px] font-medium text-zinc-200 hover:bg-white/[0.08]"
              >
                İptal
              </button>
              <button
                type="submit"
                className="h-9 rounded-full bg-white px-4 text-[13px] font-semibold text-black hover:bg-zinc-200"
              >
                Doğrula ve etkinleştir
              </button>
            </div>
          </form>
        )}

        {/* 5. SMS / WHATSAPP MFA */}
        {kind === 'sms' && (
          <form onSubmit={handleSaveSms} className="mt-4 space-y-4">
            <p className="text-[12.5px] leading-relaxed text-zinc-400">
              Ülke koduna bağlı olarak 6 haneli tek kullanımlık doğrulama
              kodlarını SMS veya WhatsApp üzerinden al.
            </p>

            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'sms', label: 'SMS Kısa Mesaj' },
                  { id: 'whatsapp', label: 'WhatsApp' },
                ] as const
              ).map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSmsChannel(ch.id)}
                  className={`rounded-xl border px-3 py-2 text-[12.5px] font-medium transition-colors ${
                    smsChannel === ch.id
                      ? 'border-[#0285FF] bg-[#0285FF]/15 text-white'
                      : 'border-white/[0.1] bg-[#16161A] text-zinc-300 hover:border-white/20'
                  }`}
                >
                  {ch.label}
                </button>
              ))}
            </div>

            <div>
              <label
                htmlFor="sms-phone-input"
                className="block text-[12.5px] font-medium text-zinc-200"
              >
                Telefon numarası
              </label>

              <div className="relative mt-1.5 flex items-center">
                <div ref={countryDropdownRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setIsCountryOpen((prev) => !prev)}
                    aria-expanded={isCountryOpen}
                    aria-label="Ülke kodu seç"
                    className="flex h-10 items-center gap-1.5 rounded-l-xl border border-r-0 border-white/[0.14] bg-[#18181D] px-3 text-[13px] font-medium text-white hover:bg-[#23232A] transition-colors"
                  >
                    <span className="font-mono text-[11.5px] text-zinc-400">
                      {selectedCountry.iso}
                    </span>
                    <span className="font-mono tabular-nums">
                      {selectedCountry.dialCode}
                    </span>
                    <ChevronDown
                      className="h-3.5 w-3.5 text-zinc-400"
                      aria-hidden="true"
                    />
                  </button>

                  {isCountryOpen && (
                    <div className="absolute left-0 top-11 z-40 w-[300px] rounded-xl border border-white/[0.14] bg-[#1B1B20] shadow-2xl overflow-hidden">
                      <div className="border-b border-white/[0.08] p-2">
                        <div className="relative flex items-center">
                          <Search
                            className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-zinc-400"
                            aria-hidden="true"
                          />
                          <input
                            type="search"
                            value={countrySearch}
                            onChange={(e) => setCountrySearch(e.target.value)}
                            placeholder="Ülke veya kod ara (+90)..."
                            aria-label="Ülke veya kod ara"
                            autoFocus
                            className="h-8 w-full rounded-lg border border-white/[0.12] bg-[#111115] pl-8 pr-2.5 text-[12.5px] text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none"
                          />
                        </div>
                      </div>
                      <div className="max-h-52 overflow-y-auto py-1">
                        {filteredCountries.map((country) => {
                          const active = country.iso === selectedCountry.iso;
                          return (
                            <button
                              key={country.iso}
                              type="button"
                              onClick={() => {
                                setSmsCountryIso(country.iso);
                                setIsCountryOpen(false);
                                setCountrySearch('');
                              }}
                              className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[12.5px] transition-colors ${
                                active
                                  ? 'bg-[#0285FF]/20 text-white'
                                  : 'text-zinc-200 hover:bg-white/[0.07]'
                              }`}
                            >
                              <span className="flex min-w-0 items-center gap-2">
                                <span className="w-6 shrink-0 font-mono text-[11px] text-zinc-400">
                                  {country.iso}
                                </span>
                                <span className="truncate">{country.nameTr}</span>
                              </span>
                              <span className="shrink-0 font-mono text-[12px] text-zinc-400 tabular-nums">
                                {country.dialCode}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <input
                  id="sms-phone-input"
                  type="tel"
                  value={smsPhoneLocal}
                  onChange={(e) => {
                    setSmsPhoneLocal(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="555 000 00 00"
                  className="h-10 flex-1 rounded-r-xl border border-white/[0.14] bg-[#16161A] px-3.5 text-[13.5px] font-mono tabular-nums text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="text-[12px] text-rose-400">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="h-9 rounded-full border border-white/[0.14] px-4 text-[13px] font-medium text-zinc-200 hover:bg-white/[0.08]"
              >
                İptal
              </button>
              <button
                type="submit"
                className="h-9 rounded-full bg-white px-4 text-[13px] font-semibold text-black hover:bg-zinc-200"
              >
                Etkinleştir
              </button>
            </div>
          </form>
        )}

        {/* 6. ACTIVE SESSIONS */}
        {kind === 'sessions' && (
          <div className="mt-4 space-y-4">
            <p className="text-[12.5px] leading-relaxed text-zinc-400">
              Hesabına erişen aktif cihazları inceleyebilir, güvenilir cihaz
              durumunu güncelleyebilir veya tanımadığın oturumları sonlandırabilirsin.
            </p>

            <div className="divide-y divide-white/[0.08] rounded-xl border border-white/[0.1] bg-[#16161A]">
              {settings.sessions.map((session) => (
                <div
                  key={session.id}
                  className="flex items-start justify-between gap-3 px-4 py-3.5"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    {session.isCurrent ? (
                      <Laptop
                        className="mt-0.5 h-4 w-4 shrink-0 text-sky-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <Smartphone
                        className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400"
                        aria-hidden="true"
                      />
                    )}
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[13px] font-medium text-white">
                          {session.deviceName}
                        </span>
                        {session.isCurrent && (
                          <span className="text-[11.5px] font-medium text-emerald-400">
                            · Mevcut oturum
                          </span>
                        )}
                      </div>
                      <div className="text-[12px] text-zinc-400">
                        {session.browserOs} · {session.location}
                      </div>
                      <div className="text-[11.5px] font-mono tabular-nums text-zinc-500">
                        {session.ipMasked} · {session.lastActiveLabel}
                      </div>
                    </div>
                  </div>

                  {!session.isCurrent && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate({
                          ...settings,
                          sessionsReviewed: true,
                          sessions: settings.sessions.filter(
                            (s) => s.id !== session.id
                          ),
                        })
                      }
                      className="shrink-0 rounded-full border border-white/[0.12] px-2.5 py-1 text-[11.5px] font-medium text-rose-300 hover:bg-rose-500/15 transition-colors"
                    >
                      Oturumu kapat
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              {settings.sessions.length > 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    onUpdate({
                      ...settings,
                      sessionsReviewed: true,
                      sessions: settings.sessions.filter((s) => s.isCurrent),
                    })
                  }
                  className="h-9 rounded-full border border-rose-500/30 bg-rose-500/10 px-4 text-[12.5px] font-medium text-rose-300 hover:bg-rose-500/20 transition-colors"
                >
                  Tümünde oturumu kapat
                </button>
              ) : (
                <span className="text-[12px] text-emerald-400">
                  Yalnızca bu cihazda oturum açık
                </span>
              )}

              <button
                type="button"
                onClick={() => {
                  onUpdate({ ...settings, sessionsReviewed: true });
                  onClose();
                }}
                className="h-9 rounded-full bg-white px-4 text-[13px] font-semibold text-black hover:bg-zinc-200"
              >
                Tamam
              </button>
            </div>
          </div>
        )}

        {/* 7. SIGN-IN CONNECTIONS */}
        {kind === 'connections' && (
          <div className="mt-4 space-y-4">
            <p className="text-[12.5px] leading-relaxed text-zinc-400">
              &ldquo;Vexa ile oturum aç&rdquo; özelliğini kullanarak
              yetkilendirdiğin üçüncü taraf uygulama ve web siteleri burada
              listelenir.
            </p>

            {settings.signInConnections.length === 0 ? (
              <div className="rounded-xl border border-white/[0.08] bg-[#16161A] px-4 py-6 text-center space-y-1">
                <div className="text-[13.5px] font-medium text-zinc-200">
                  Bağlı uygulama veya site yok
                </div>
                <p className="text-[12px] text-zinc-400">
                  Henüz Vexa hesabınla harici bir uygulamada oturum
                  açmadın.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-white/[0.08] rounded-xl border border-white/[0.1] bg-[#16161A]">
                {settings.signInConnections.map((conn) => (
                  <div
                    key={conn.id}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium text-white">
                        {conn.appName}
                      </div>
                      <div className="text-[12px] text-zinc-400">
                        {conn.domain}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate({
                          ...settings,
                          signInConnections: settings.signInConnections.filter(
                            (c) => c.id !== conn.id
                          ),
                        })
                      }
                      className="rounded-full border border-white/[0.12] px-3 py-1 text-[11.5px] font-medium text-rose-300 hover:bg-rose-500/15"
                    >
                      Erişimi kaldır
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={onClose}
                className="h-9 rounded-full bg-white px-4 text-[13px] font-semibold text-black hover:bg-zinc-200"
              >
                Kapat
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
