import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BellRing,
  Check,
  CheckCircle2,
  Copy,
  DatabaseZap,
  Download,
  KeyRound,
  Lock,
  Plus,
  RefreshCw,
  Shield,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  checkAdvancedSecurityEligibility,
  generateAdvancedRecoveryKeys,
  type PasskeyCredentialItem,
  type SecuritySignInSettings,
} from '../lib/securitySettings.ts';

interface AdvancedAccountSecurityModalProps {
  settings: SecuritySignInSettings;
  onUpdate: (next: SecuritySignInSettings) => void;
  onClose: () => void;
}

type WizardStep = 'overview' | 'keys' | 'recovery' | 'enrolled';

function formatDateTr(ms: number | null): string {
  if (!ms) return '';
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toISOString().slice(0, 10);
  }
}

export function AdvancedAccountSecurityModal({
  settings,
  onUpdate,
  onClose,
}: AdvancedAccountSecurityModalProps) {
  const [step, setStep] = useState<WizardStep>(() =>
    settings.advancedSecurityEnrolled ? 'enrolled' : 'overview'
  );
  const [newKeyLabel, setNewKeyLabel] = useState('');
  const [newKeyKind, setNewKeyKind] = useState<'synced' | 'hardware' | 'local'>(
    'synced'
  );
  const [keyError, setKeyError] = useState<string | null>(null);

  const [recoveryKeysDraft, setRecoveryKeysDraft] = useState<string[]>(() =>
    settings.advancedRecoveryKeys.length > 0
      ? settings.advancedRecoveryKeys
      : generateAdvancedRecoveryKeys()
  );
  const [savedConfirmed, setSavedConfirmed] = useState(false);
  const [copiedKeys, setCopiedKeys] = useState(false);
  const [confirmUnenroll, setConfirmUnenroll] = useState(false);
  const [showEnrolledKeys, setShowEnrolledKeys] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        event.stopImmediatePropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [onClose]);

  const eligibility = checkAdvancedSecurityEligibility(settings.passkeys);

  const handleAddKey = (e: FormEvent) => {
    e.preventDefault();
    const label = newKeyLabel.trim();
    if (label.length < 2) {
      setKeyError('Lütfen anahtar için en az 2 karakterlik bir ad girin.');
      return;
    }
    const now = Date.now();
    const newItem: PasskeyCredentialItem = {
      id: `pk-aas-${now}-${Math.random().toString(36).slice(2, 6)}`,
      label,
      deviceType: newKeyKind === 'hardware' ? 'hardware' : 'platform',
      syncCrossDevice: newKeyKind === 'synced',
      createdAt: now,
      lastUsedAt: now,
    };
    onUpdate({
      ...settings,
      passkeys: [newItem, ...settings.passkeys],
    });
    setNewKeyLabel('');
    setKeyError(null);
  };

  const handleRemoveKey = (id: string) => {
    onUpdate({
      ...settings,
      passkeys: settings.passkeys.filter((k) => k.id !== id),
    });
  };

  const handleCopyRecoveryKeys = () => {
    const content = recoveryKeysDraft.join('\n');
    navigator.clipboard?.writeText(content).catch(() => {});
    setCopiedKeys(true);
    setTimeout(() => setCopiedKeys(false), 1800);
  };

  const handleDownloadRecoveryKeys = () => {
    const body = [
      'Vexa — Gelişmiş Hesap Güvenliği Kurtarma Anahtarları',
      `Oluşturulma: ${new Date().toLocaleString('tr-TR')}`,
      '',
      ...recoveryKeysDraft.map((k, idx) => `Kurtarma Anahtarı ${idx + 1}: ${k}`),
      '',
      'UYARI: Bu anahtarları çevrimdışı ve güvenli bir yerde saklayın. Paylaşmayın.',
    ].join('\n');
    const blob = new Blob([body], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vexa-kurtarma-anahtarlari.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCompleteEnrollment = () => {
    if (!eligibility.eligible || !savedConfirmed) return;
    onUpdate({
      ...settings,
      advancedSecurityEnrolled: true,
      advancedEnrolledAt: Date.now(),
      advancedRecoveryKeys: recoveryKeysDraft,
    });
    setStep('enrolled');
  };

  const handleRegenerateKeys = () => {
    const nextKeys = generateAdvancedRecoveryKeys();
    setRecoveryKeysDraft(nextKeys);
    onUpdate({
      ...settings,
      advancedRecoveryKeys: nextKeys,
    });
  };

  const handleUnenroll = () => {
    onUpdate({
      ...settings,
      advancedSecurityEnrolled: false,
      advancedEnrolledAt: null,
    });
    setConfirmUnenroll(false);
    setStep('overview');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="aas-modal-title"
      className="fixed inset-0 z-[155] flex flex-col bg-[#0F0F12] text-zinc-100"
    >
      {/* Top Bar */}
      <header className="flex shrink-0 items-center justify-between gap-4 border-b border-white/[0.08] bg-[#141418] px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#1E1E24] px-3 py-1.5 text-[12.5px] font-medium text-zinc-100 hover:bg-[#27272F] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Güvenlik ve girişe dön</span>
          </button>
          <span className="hidden truncate text-[13.5px] font-semibold text-white sm:inline">
            Gelişmiş Hesap Güvenliği
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Gelişmiş hesap güvenliği ekranını kapat"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white transition-colors"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-8 sm:px-8">
        <div className="mx-auto max-w-3xl space-y-8">
          {/* STEP 1: OVERVIEW */}
          {step === 'overview' && (
            <>
              <div className="space-y-3 border-b border-white/[0.08] pb-7">
                <div className="inline-flex items-center gap-2 text-[12.5px] font-medium text-sky-400">
                  <Shield className="h-4 w-4" aria-hidden="true" />
                  <span>Vexa Koruma Programı</span>
                </div>
                <h1
                  id="aas-modal-title"
                  className="text-[26px] font-semibold tracking-tight text-white"
                >
                  Vexa Gelişmiş Hesap Güvenliği
                </h1>
                <p className="text-[14.5px] leading-relaxed text-zinc-300">
                  Hedefli kimlik avı saldırılarına, hesap ele geçirme
                  girişimlerine ve yetkisiz veri erişimlerine karşı en yüksek
                  düzeyde koruma isteyen kişisel hesaplar için tasarlanmış isteğe
                  bağlı güvenlik katmanıdır.
                </p>
              </div>

              <div className="space-y-5">
                <h2 className="text-[15px] font-semibold text-white">
                  Etkinleştirildiğinde hesabında neler değişir?
                </h2>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/[0.09] bg-[#15151A] p-4 space-y-2">
                    <div className="flex items-center gap-2 text-[13.5px] font-semibold text-white">
                      <KeyRound
                        className="h-4 w-4 text-sky-400"
                        aria-hidden="true"
                      />
                      <span>Kimlik avına dayanıklı oturum açma</span>
                    </div>
                    <p className="text-[12.5px] leading-relaxed text-zinc-400">
                      Geleneksel parola, SMS kodları ve standart e-posta girişi
                      devre dışı bırakılır. Oturum açma yalnızca geçiş
                      anahtarları (Passkey) veya FIDO güvenlik anahtarlarıyla
                      yapılır.
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/[0.09] bg-[#15151A] p-4 space-y-2">
                    <div className="flex items-center gap-2 text-[13.5px] font-semibold text-white">
                      <Lock
                        className="h-4 w-4 text-sky-400"
                        aria-hidden="true"
                      />
                      <span>Sıkılaştırılmış hesap kurtarma</span>
                    </div>
                    <p className="text-[12.5px] leading-relaxed text-zinc-400">
                      E-posta veya telefon ele geçirme riskini önlemek için
                      standart SMS/e-posta kurtarma kapatılır; kurtarma yalnızca
                      yedek anahtarlar ve çevrimdışı kurtarma anahtarlarıyla
                      sağlanır.
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/[0.09] bg-[#15151A] p-4 space-y-2">
                    <div className="flex items-center gap-2 text-[13.5px] font-semibold text-white">
                      <BellRing
                        className="h-4 w-4 text-sky-400"
                        aria-hidden="true"
                      />
                      <span>Kısa oturumlar ve giriş uyarıları</span>
                    </div>
                    <p className="text-[12.5px] leading-relaxed text-zinc-400">
                      Açık kalma penceresini azaltmak için oturum süreleri
                      kısaltılır, her yeni oturum açma denemesinde zorunlu
                      e-posta uyarısı gönderilir ve aktif cihazlar izlenir.
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/[0.09] bg-[#15151A] p-4 space-y-2">
                    <div className="flex items-center gap-2 text-[13.5px] font-semibold text-white">
                      <DatabaseZap
                        className="h-4 w-4 text-sky-400"
                        aria-hidden="true"
                      />
                      <span>Otomatik eğitim dışı &amp; birleşik koruma</span>
                    </div>
                    <p className="text-[12.5px] leading-relaxed text-zinc-400">
                      Sohbetlerinin model ve sistem eğitimi için kullanılması
                      otomatik olarak durdurulur; aynı güvenlik seviyesi Vexa
                      Kodlama ortamını da kapsar.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-4 flex items-start gap-3">
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
                  aria-hidden="true"
                />
                <div className="text-[12.5px] leading-relaxed text-amber-100/90">
                  <strong className="font-semibold text-amber-200">
                    Önemli sorumluluk notu:
                  </strong>{' '}
                  Gelişmiş Hesap Güvenliği kişisel hesaplar içindir (kurumsal
                  yönetilen alan adları hariç). Tüm geçiş anahtarlarınızı ve
                  çevrimdışı kurtarma anahtarlarınızı kaybederseniz destek ekibi
                  hesabınızı kurtaramaz.
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-10 rounded-full border border-white/[0.14] px-5 text-[13.5px] font-medium text-zinc-200 hover:bg-white/[0.08] transition-colors"
                >
                  Vazgeç
                </button>
                <button
                  type="button"
                  onClick={() => setStep('keys')}
                  className="h-10 rounded-full bg-white px-6 text-[13.5px] font-semibold text-black hover:bg-zinc-200 transition-colors"
                >
                  Kuruluma başla
                </button>
              </div>
            </>
          )}

          {/* STEP 2: SIGN-IN KEYS REQUIREMENT */}
          {step === 'keys' && (
            <>
              <div className="space-y-2 border-b border-white/[0.08] pb-6">
                <div className="text-[12px] font-medium text-zinc-400">
                  Adım 1 / 2 · Kimlik Avına Dayanıklı Anahtarlar
                </div>
                <h1
                  id="aas-modal-title"
                  className="text-[22px] font-semibold tracking-tight text-white"
                >
                  En az iki güvenli oturum açma anahtarı ayarla
                </h1>
                <p className="text-[13.5px] leading-relaxed text-zinc-400">
                  Tek bir cihaza bağlı erişim kaybını önlemek için en az 2
                  anahtar eklemeli ve bunlardan en az birinin çoklu cihazla
                  senkronize veya donanım güvenlik anahtarı olmasını
                  sağlamalısın.
                </p>
              </div>

              {/* Live Requirement Checklist */}
              <div className="rounded-xl border border-white/[0.1] bg-[#15151A] p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-3 text-[13px]">
                  <span className="flex items-center gap-2 text-zinc-200">
                    {eligibility.hasMinimumTwoKeys ? (
                      <CheckCircle2
                        className="h-4 w-4 text-emerald-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <span className="h-4 w-4 rounded-full border border-zinc-500 inline-block" />
                    )}
                    <span>En az 2 geçiş veya güvenlik anahtarı eklenmiş olmalı</span>
                  </span>
                  <span className="font-mono text-[12px] text-zinc-400 tabular-nums">
                    {eligibility.totalKeys} / 2
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-[13px]">
                  <span className="flex items-center gap-2 text-zinc-200">
                    {eligibility.hasCrossDeviceOrHardware ? (
                      <CheckCircle2
                        className="h-4 w-4 text-emerald-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <span className="h-4 w-4 rounded-full border border-zinc-500 inline-block" />
                    )}
                    <span>
                      En az 1 çoklu cihaz senkronizasyonlu Passkey veya donanım
                      anahtarı
                    </span>
                  </span>
                  <span
                    className={`text-[12px] font-medium ${
                      eligibility.hasCrossDeviceOrHardware
                        ? 'text-emerald-400'
                        : 'text-amber-400'
                    }`}
                  >
                    {eligibility.hasCrossDeviceOrHardware ? 'Sağlandı' : 'Gerekli'}
                  </span>
                </div>
              </div>

              {/* Existing Keys */}
              {settings.passkeys.length > 0 && (
                <div className="divide-y divide-white/[0.08] rounded-xl border border-white/[0.1] bg-[#15151A]">
                  {settings.passkeys.map((pk) => (
                    <div
                      key={pk.id}
                      className="flex items-center justify-between gap-3 px-4 py-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <KeyRound
                          className="h-4 w-4 shrink-0 text-sky-400"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <div className="truncate text-[13.5px] font-medium text-white">
                            {pk.label}
                          </div>
                          <div className="text-[12px] text-zinc-400">
                            {pk.deviceType === 'hardware'
                              ? 'Donanım Güvenlik Anahtarı (FIDO2)'
                              : pk.syncCrossDevice
                                ? 'Çoklu Cihaz Senkronize Passkey'
                                : 'Yerel Cihaz Passkey'}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveKey(pk.id)}
                        aria-label={`${pk.label} anahtarını kaldır`}
                        className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/[0.08] hover:text-rose-400 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Add Key Form */}
              <form
                onSubmit={handleAddKey}
                className="rounded-xl border border-white/[0.1] bg-[#15151A] p-4 space-y-4"
              >
                <div className="text-[13.5px] font-semibold text-white">
                  Yeni güvenlik anahtarı veya geçiş anahtarı ekle
                </div>

                <div className="grid gap-2 sm:grid-cols-3">
                  {(
                    [
                      {
                        id: 'synced',
                        title: 'Senkronize Passkey',
                        desc: 'iCloud / Google Şifre Yöneticisi',
                      },
                      {
                        id: 'hardware',
                        title: 'Donanım Anahtarı',
                        desc: 'YubiKey / FIDO2 USB-NFC',
                      },
                      {
                        id: 'local',
                        title: 'Yerel Cihaz Passkey',
                        desc: 'Yalnızca bu tarayıcı/cihaz',
                      },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setNewKeyKind(opt.id)}
                      className={`rounded-xl border p-3 text-left transition-colors ${
                        newKeyKind === opt.id
                          ? 'border-[#0285FF] bg-[#0285FF]/15'
                          : 'border-white/[0.1] bg-[#101014] hover:border-white/20'
                      }`}
                    >
                      <div className="text-[12.5px] font-medium text-white">
                        {opt.title}
                      </div>
                      <div className="mt-0.5 text-[11px] text-zinc-400">
                        {opt.desc}
                      </div>
                    </button>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={newKeyLabel}
                    onChange={(e) => {
                      setNewKeyLabel(e.target.value);
                      if (keyError) setKeyError(null);
                    }}
                    placeholder={
                      newKeyKind === 'hardware'
                        ? 'Örn. YubiKey 5C Yedek'
                        : newKeyKind === 'synced'
                          ? 'Örn. iCloud Keychain / Google Passkey'
                          : 'Örn. İş Dizüstü Bilgisayarı'
                    }
                    aria-label="Yeni anahtar adı"
                    className="h-10 flex-1 rounded-xl border border-white/[0.14] bg-[#0E0E12] px-3.5 text-[13.5px] text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-white/[0.12] px-4 text-[13px] font-medium text-white hover:bg-white/[0.2] transition-colors shrink-0"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Anahtar ekle</span>
                  </button>
                </div>

                {keyError && (
                  <p role="alert" className="text-[12px] text-rose-400">
                    {keyError}
                  </p>
                )}
              </form>

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    setStep(settings.advancedSecurityEnrolled ? 'enrolled' : 'overview')
                  }
                  className="h-10 rounded-full border border-white/[0.14] px-5 text-[13.5px] font-medium text-zinc-200 hover:bg-white/[0.08]"
                >
                  Geri
                </button>
                {settings.advancedSecurityEnrolled ? (
                  <button
                    type="button"
                    onClick={() => setStep('enrolled')}
                    className="h-10 rounded-full bg-white px-6 text-[13.5px] font-semibold text-black hover:bg-zinc-200 transition-colors"
                  >
                    Tamamlandı
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!eligibility.eligible}
                    onClick={() => setStep('recovery')}
                    className="h-10 rounded-full bg-white px-6 text-[13.5px] font-semibold text-black hover:bg-zinc-200 disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-400 transition-colors"
                  >
                    Kurtarma anahtarlarına geç
                  </button>
                )}
              </div>
            </>
          )}

          {/* STEP 3: RECOVERY KEYS */}
          {step === 'recovery' && (
            <>
              <div className="space-y-2 border-b border-white/[0.08] pb-6">
                <div className="text-[12px] font-medium text-zinc-400">
                  Adım 2 / 2 · Çevrimdışı Kurtarma Anahtarları
                </div>
                <h1
                  id="aas-modal-title"
                  className="text-[22px] font-semibold tracking-tight text-white"
                >
                  Kurtarma anahtarlarını güvenli bir yere kaydet
                </h1>
                <p className="text-[13.5px] leading-relaxed text-zinc-400">
                  Kayıt tamamlandığında SMS ve e-posta ile hesap kurtarma devre
                  dışı bırakılır. Tüm cihaz ve donanım anahtarlarını kaybedersen
                  yalnızca bu kurtarma anahtarlarıyla hesabına erişebilirsin.
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.12] bg-[#15151A] p-5 space-y-4">
                <div className="space-y-2.5">
                  {recoveryKeysDraft.map((rk, idx) => (
                    <div
                      key={rk}
                      className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.08] bg-[#0D0D10] px-3.5 py-2.5"
                    >
                      <span className="text-[12px] text-zinc-400">
                        Anahtar {idx + 1}
                      </span>
                      <span className="font-mono text-[13px] tracking-wider text-white">
                        {rk}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopyRecoveryKeys}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/[0.14] bg-white/[0.06] px-4 text-[12.5px] font-medium text-white hover:bg-white/[0.12] transition-colors"
                  >
                    {copiedKeys ? (
                      <>
                        <Check
                          className="h-3.5 w-3.5 text-emerald-400"
                          aria-hidden="true"
                        />
                        <span>Kopyalandı</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Tümünü kopyala</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadRecoveryKeys}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/[0.14] bg-white/[0.06] px-4 text-[12.5px] font-medium text-white hover:bg-white/[0.12] transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Dosya olarak indir (.txt)</span>
                  </button>
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/[0.1] bg-[#15151A] p-4">
                <input
                  type="checkbox"
                  checked={savedConfirmed}
                  onChange={(e) => setSavedConfirmed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#0285FF]"
                />
                <span className="text-[13px] leading-relaxed text-zinc-200">
                  Kurtarma anahtarlarımı güvenli ve çevrimdışı bir yerde
                  sakladım. Tüm geçiş anahtarlarımı ve kurtarma anahtarlarımı
                  kaybedersem hesabımın kurtarılamayacağını anlıyorum.
                </span>
              </label>

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('keys')}
                  className="h-10 rounded-full border border-white/[0.14] px-5 text-[13.5px] font-medium text-zinc-200 hover:bg-white/[0.08]"
                >
                  Geri
                </button>
                <button
                  type="button"
                  disabled={!savedConfirmed}
                  onClick={handleCompleteEnrollment}
                  className="h-10 rounded-full bg-white px-6 text-[13.5px] font-semibold text-black hover:bg-zinc-200 disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-400 transition-colors"
                >
                  Onayla ve kaydol
                </button>
              </div>
            </>
          )}

          {/* STEP 4: ENROLLED MANAGEMENT CONSOLE */}
          {step === 'enrolled' && (
            <>
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.08] pb-6">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-2 text-[13px] font-medium text-emerald-400">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Gelişmiş Hesap Güvenliği Etkin</span>
                  </div>
                  <h1
                    id="aas-modal-title"
                    className="text-[24px] font-semibold tracking-tight text-white"
                  >
                    Hesabın en yüksek koruma altında
                  </h1>
                  {settings.advancedEnrolledAt && (
                    <p className="text-[12.5px] text-zinc-400">
                      Kayıt tarihi: {formatDateTr(settings.advancedEnrolledAt)}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setStep('keys')}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/[0.14] bg-[#1B1B20] px-4 text-[12.5px] font-medium text-white hover:bg-[#25252C] transition-colors"
                >
                  <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Anahtarları yönet ({settings.passkeys.length})</span>
                </button>
              </div>

              <div className="divide-y divide-white/[0.08] rounded-xl border border-white/[0.1] bg-[#15151A]">
                {[
                  {
                    title: 'Parola ve SMS oturum açma kısıtlı',
                    desc: 'Yalnızca geçiş anahtarları ve FIDO güvenlik anahtarları kabul edilir.',
                  },
                  {
                    title: 'E-posta ve SMS hesap kurtarma kapalı',
                    desc: 'Hesap kurtarma yalnızca çevrimdışı kurtarma anahtarlarıyla yapılır.',
                  },
                  {
                    title: 'Oturum izleme ve bildirimler aktif',
                    desc: 'Kısa oturum süreleri ve her giriş denemesi için zorunlu e-posta uyarısı açık.',
                  },
                  {
                    title: 'Model eğitiminden otomatik çıkıldı',
                    desc: 'Sohbetlerin Vexa model ve sistem geliştirme eğitiminde kullanılmaz.',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex items-start justify-between gap-4 px-4 py-3.5"
                  >
                    <div>
                      <div className="text-[13.5px] font-medium text-white">
                        {item.title}
                      </div>
                      <div className="mt-0.5 text-[12.5px] text-zinc-400">
                        {item.desc}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[12px] font-medium text-emerald-400 shrink-0">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Aktif</span>
                    </span>
                  </div>
                ))}
              </div>

              {/* Recovery Keys Management */}
              <div className="rounded-xl border border-white/[0.1] bg-[#15151A] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-medium text-white">
                      Çevrimdışı kurtarma anahtarları
                    </div>
                    <div className="mt-0.5 text-[12.5px] text-zinc-400">
                      Mevcut kurtarma anahtarlarını görüntüle, indir veya yenile
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowEnrolledKeys((prev) => !prev)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/[0.14] px-3 text-[12px] font-medium text-zinc-200 hover:bg-white/[0.08]"
                    >
                      <span>{showEnrolledKeys ? 'Gizle' : 'Görüntüle'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadRecoveryKeys}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/[0.14] px-3 text-[12px] font-medium text-zinc-200 hover:bg-white/[0.08]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>İndir</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleRegenerateKeys}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/[0.14] px-3 text-[12px] font-medium text-zinc-200 hover:bg-white/[0.08]"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Yenile</span>
                    </button>
                  </div>
                </div>

                {showEnrolledKeys && (
                  <div className="space-y-2 border-t border-white/[0.08] pt-3">
                    {recoveryKeysDraft.map((rk, idx) => (
                      <div
                        key={rk}
                        className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.08] bg-[#0D0D10] px-3 py-2"
                      >
                        <span className="text-[12px] text-zinc-400">
                          Anahtar {idx + 1}
                        </span>
                        <span className="font-mono text-[12.5px] tracking-wider text-white">
                          {rk}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Unenroll section */}
              {!confirmUnenroll ? (
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
                  <div>
                    <div className="text-[13.5px] font-medium text-white">
                      Programdan ayrıl
                    </div>
                    <div className="mt-0.5 text-[12.5px] text-zinc-400">
                      Gelişmiş Hesap Güvenliği korumasını devre dışı bırak
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfirmUnenroll(true)}
                    className="h-9 rounded-full border border-rose-500/30 bg-rose-500/10 px-4 text-[12.5px] font-medium text-rose-300 hover:bg-rose-500/20 transition-colors shrink-0"
                  >
                    Ayrıl
                  </button>
                </div>
              ) : (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 space-y-3">
                  <div className="text-[13px] font-medium text-rose-200">
                    Gelişmiş Hesap Güvenliği&apos;nden ayrılmak istediğine emin
                    misin? Parola/SMS oturum açma kısıtlaması ve zorunlu geçiş
                    anahtarı kuralı kaldırılacak.
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmUnenroll(false)}
                      className="h-8 rounded-full border border-white/[0.15] px-3.5 text-[12px] font-medium text-zinc-200 hover:bg-white/[0.08]"
                    >
                      Vazgeç
                    </button>
                    <button
                      type="button"
                      onClick={handleUnenroll}
                      className="h-8 rounded-full bg-red-600 px-3.5 text-[12px] font-semibold text-white hover:bg-red-500"
                    >
                      Onayla ve ayrıl
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
