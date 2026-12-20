import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Info,
  Mail,
  UserCircle2,
  X,
} from 'lucide-react';
import type { PluginItem } from '../data/pluginsCatalog.ts';
import {
  getDisplayNameFromEmail,
  getPluginPermissionScopes,
  getPluginProviderLabel,
  validatePluginEmail,
  type SavedPluginEmail,
} from '../lib/pluginsStorage.ts';
import { PluginLogo } from './PluginLogo.tsx';

export type PluginConnectStep = 'choose-account' | 'enter-email' | 'consent';

export interface ActiveVexaAccountSummary {
  email: string;
  displayName: string;
  photoURL?: string;
}

interface PluginConnectModalProps {
  plugin: PluginItem;
  savedEmails: SavedPluginEmail[];
  activeUser?: ActiveVexaAccountSummary | null;
  initialEmail?: string;
  initialStep?: PluginConnectStep;
  onClose: () => void;
  onComplete: (result: {
    email: string;
    displayName: string;
    grantedScopes: string[];
  }) => void;
}

const AVATAR_COLORS = [
  'bg-violet-600 text-white',
  'bg-purple-600 text-white',
  'bg-blue-600 text-white',
  'bg-emerald-600 text-white',
  'bg-amber-600 text-white',
  'bg-rose-600 text-white',
];

function getAvatarColor(email: string): string {
  let hash = 0;
  for (let i = 0; i < email.length; i++) {
    hash = (hash * 31 + email.charCodeAt(i)) >>> 0;
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

function VexaEmblem() {
  return (
    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white shadow-sm">
      <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
        <path
          d="M7.5 8.5L16 24.5L24.5 8.5"
          fill="none"
          stroke="#09090B"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="16" cy="9.5" r="2.2" fill="#2563EB" />
      </svg>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.73-4.96H1.26v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.37-2.29v-3.1H1.26A12 12 0 0 0 0 12c0 1.94.46 3.77 1.26 5.39l4.01-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.26 6.61l4.01 3.1c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export function PluginConnectModal({
  plugin,
  savedEmails,
  activeUser,
  initialEmail,
  initialStep,
  onClose,
  onComplete,
}: PluginConnectModalProps) {
  const providerLabel = useMemo(() => getPluginProviderLabel(plugin), [plugin]);
  const isGoogleProvider = providerLabel === 'Google';
  const scopes = useMemo(() => getPluginPermissionScopes(plugin), [plugin]);

  const accountOptions = useMemo<SavedPluginEmail[]>(() => {
    const seen = new Set<string>();
    const list: SavedPluginEmail[] = [];

    if (activeUser?.email && validatePluginEmail(activeUser.email).valid) {
      const normalized = activeUser.email.trim().toLowerCase();
      seen.add(normalized);
      list.push({
        email: normalized,
        displayName: activeUser.displayName || getDisplayNameFromEmail(normalized),
        photoURL: activeUser.photoURL,
        signedOut: false,
      });
    }

    for (const item of savedEmails) {
      const normalized = item.email.trim().toLowerCase();
      if (!normalized || seen.has(normalized)) continue;
      if (!validatePluginEmail(normalized).valid) continue;
      seen.add(normalized);
      list.push({ ...item, email: normalized });
    }

    return list;
  }, [activeUser, savedEmails]);

  const computedInitialStep: PluginConnectStep =
    initialStep ?? (accountOptions.length > 0 ? 'choose-account' : 'enter-email');

  const [step, setStep] = useState<PluginConnectStep>(computedInitialStep);
  const [selectedEmail, setSelectedEmail] = useState<string>(initialEmail ?? '');
  const [selectedName, setSelectedName] = useState<string>(
    initialEmail ? getDisplayNameFromEmail(initialEmail) : ''
  );
  const [emailInput, setEmailInput] = useState<string>(initialEmail ?? '');
  const [nameInput, setNameInput] = useState<string>('');
  const [emailError, setEmailError] = useState<string | null>(null);

  const [checkedScopes, setCheckedScopes] = useState<string[]>(() =>
    scopes.map((scope) => scope.id)
  );
  const [expandedScopeIds, setExpandedScopeIds] = useState<string[]>([]);
  const [consentError, setConsentError] = useState<string | null>(null);
  const [showInfoDetail, setShowInfoDetail] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const allScopesSelected =
    scopes.length > 0 && scopes.every((scope) => checkedScopes.includes(scope.id));

  const toggleAllScopes = () => {
    setConsentError(null);
    if (allScopesSelected) {
      setCheckedScopes([]);
    } else {
      setCheckedScopes(scopes.map((scope) => scope.id));
    }
  };

  const toggleScope = (scopeId: string) => {
    setConsentError(null);
    setCheckedScopes((prev) =>
      prev.includes(scopeId)
        ? prev.filter((id) => id !== scopeId)
        : [...prev, scopeId]
    );
  };

  const toggleScopeDetails = (scopeId: string) => {
    setExpandedScopeIds((prev) =>
      prev.includes(scopeId)
        ? prev.filter((id) => id !== scopeId)
        : [...prev, scopeId]
    );
  };

  const handleSelectAccount = (account: SavedPluginEmail) => {
    setSelectedEmail(account.email);
    setSelectedName(account.displayName || getDisplayNameFromEmail(account.email));
    setEmailInput(account.email);
    setConsentError(null);
    setStep('consent');
  };

  const handleEmailSubmit = (event: FormEvent) => {
    event.preventDefault();
    const validation = validatePluginEmail(emailInput);
    if (!validation.valid) {
      setEmailError(validation.error ?? 'Geçerli bir e-posta adresi girin.');
      return;
    }
    setEmailError(null);
    setSelectedEmail(validation.normalized);
    setSelectedName(
      nameInput.trim() || getDisplayNameFromEmail(validation.normalized)
    );
    setConsentError(null);
    setStep('consent');
  };

  const handleConsentSubmit = () => {
    if (checkedScopes.length === 0) {
      setConsentError('Devam etmek için en az bir erişim izni seçin.');
      return;
    }
    const validation = validatePluginEmail(selectedEmail);
    if (!validation.valid) {
      setStep('enter-email');
      setEmailError('Devam etmek için geçerli bir e-posta adresi girin.');
      return;
    }
    onComplete({
      email: validation.normalized,
      displayName: selectedName || getDisplayNameFromEmail(validation.normalized),
      grantedScopes: checkedScopes,
    });
  };

  const headerLabel = isGoogleProvider
    ? 'Google ile oturum açın'
    : `${providerLabel} ile hesap bağlayın`;

  const consentTitle = isGoogleProvider
    ? 'Vexa, Google Hesabınıza ek erişim istiyor'
    : `Vexa, ${providerLabel} hesabınıza erişim istiyor`;

  const selectedInitial = (selectedName || selectedEmail || 'H')
    .charAt(0)
    .toLocaleUpperCase('tr-TR');

  return (
    <div
      className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#1A1A1C]/92 p-4 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="plugin-connect-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[820px]"
      >
        <div className="overflow-hidden rounded-[26px] border border-white/10 bg-[#0F0F10] shadow-[0_32px_90px_rgba(0,0,0,0.75)]">
          {/* Top Provider Strip */}
          <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] bg-[#161618] px-6 py-3">
            <div className="flex items-center gap-2.5 text-[13px] font-medium text-zinc-200">
              {isGoogleProvider ? (
                <GoogleMark />
              ) : (
                <Mail className="h-4 w-4 text-blue-400 shrink-0" aria-hidden="true" />
              )}
              <span>{headerLabel}</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Kapat"
              className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Step 1: Account Chooser (matching reference "Bir hesap seçin") */}
          {step === 'choose-account' && (
            <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-8 px-7 py-9 sm:px-10 sm:py-11">
              <div className="flex flex-col items-start">
                <VexaEmblem />
                <h2
                  id="plugin-connect-title"
                  className="mt-6 text-[30px] font-medium leading-tight tracking-tight text-white"
                >
                  Bir hesap seçin
                </h2>
                <p className="mt-3 text-[14.5px] text-zinc-300">
                  <span className="font-medium text-[#8AB4F8]">Vexa</span>{' '}
                  uygulamasına devam edin
                </p>
                <p className="mt-2 text-[12.5px] text-zinc-500">
                  {plugin.name} eklentisini etkinleştirmek için hesabınızı seçin veya yeni bir e-posta girin.
                </p>
              </div>

              <div className="flex flex-col justify-between">
                <div className="divide-y divide-white/[0.1] border-b border-white/[0.1]">
                  {accountOptions.map((account) => {
                    const initial = (account.displayName || account.email)
                      .charAt(0)
                      .toLocaleUpperCase('tr-TR');
                    return (
                      <button
                        key={account.email}
                        type="button"
                        onClick={() => handleSelectAccount(account)}
                        className="flex w-full items-center justify-between gap-3 py-3.5 text-left hover:bg-white/[0.04] px-2 -mx-2 rounded-xl transition-colors"
                      >
                        <div className="flex min-w-0 items-center gap-3.5">
                          {account.photoURL ? (
                            <img
                              src={account.photoURL}
                              alt=""
                              className="h-8 w-8 rounded-full object-cover shrink-0"
                            />
                          ) : (
                            <span
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold ${getAvatarColor(
                                account.email
                              )}`}
                            >
                              {initial}
                            </span>
                          )}
                          <div className="min-w-0">
                            <div className="truncate text-[13.5px] font-medium text-white">
                              {account.displayName}
                            </div>
                            <div className="truncate text-[12.5px] text-zinc-400">
                              {account.email}
                            </div>
                          </div>
                        </div>

                        {account.signedOut && (
                          <span className="shrink-0 text-[11.5px] text-zinc-400">
                            Oturum kapatıldı
                          </span>
                        )}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => {
                      setEmailInput('');
                      setEmailError(null);
                      setStep('enter-email');
                    }}
                    className="flex w-full items-center gap-3.5 py-3.5 text-left hover:bg-white/[0.04] px-2 -mx-2 rounded-xl transition-colors"
                  >
                    <UserCircle2
                      className="h-6 w-6 text-zinc-300 shrink-0 ml-1"
                      aria-hidden="true"
                    />
                    <span className="text-[13.5px] font-medium text-zinc-100">
                      Başka bir hesap kullan
                    </span>
                  </button>
                </div>

                <p className="mt-7 text-[12.5px] leading-relaxed text-zinc-400">
                  Bu uygulamayı kullanmadan önce Vexa uygulamasının{' '}
                  <span className="font-medium text-[#8AB4F8]">
                    Gizlilik Politikası
                  </span>
                  ’nı ve{' '}
                  <span className="font-medium text-[#8AB4F8]">
                    Hizmet Şartları
                  </span>
                  ’nı inceleyebilirsiniz.
                </p>
              </div>
            </div>
          )}

          {/* Step 2: Email Entry */}
          {step === 'enter-email' && (
            <form
              onSubmit={handleEmailSubmit}
              className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-8 px-7 py-9 sm:px-10 sm:py-11"
            >
              <div className="flex flex-col items-start">
                <VexaEmblem />
                <h2
                  id="plugin-connect-title"
                  className="mt-6 text-[28px] font-medium leading-tight tracking-tight text-white"
                >
                  Hesabınızı bağlayın
                </h2>
                <p className="mt-3 text-[14px] leading-relaxed text-zinc-300">
                  <span className="font-medium text-[#8AB4F8]">{plugin.name}</span>{' '}
                  eklentisini aktifleştirmek için kullanacağınız e-posta adresini girin.
                </p>
                <div className="mt-5 flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-[#161619] px-3.5 py-2.5">
                  <PluginLogo
                    glyph={plugin.glyph}
                    brandBg={plugin.brandBg}
                    brandFg={plugin.brandFg}
                    name={plugin.name}
                  />
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-medium text-white">
                      {plugin.name}
                    </div>
                    <div className="truncate text-[11.5px] text-zinc-400">
                      {providerLabel} bağlantısı
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between space-y-5">
                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="plugin-connect-email"
                      className="block text-[12.5px] font-medium text-zinc-300 mb-1.5"
                    >
                      E-posta adresi
                    </label>
                    <input
                      id="plugin-connect-email"
                      type="email"
                      autoFocus
                      autoComplete="email"
                      value={emailInput}
                      onChange={(e) => {
                        setEmailInput(e.target.value);
                        if (emailError) setEmailError(null);
                      }}
                      placeholder={
                        isGoogleProvider ? 'adiniz@gmail.com' : 'adiniz@ornek.com'
                      }
                      className="h-11 w-full rounded-xl border border-white/15 bg-[#161618] px-4 text-[14px] text-white placeholder:text-zinc-500 focus:border-[#8AB4F8] focus:outline-none focus:ring-1 focus:ring-[#8AB4F8]"
                    />
                    {emailError && (
                      <p className="mt-2 text-[12.5px] text-rose-400" role="alert">
                        {emailError}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="plugin-connect-name"
                      className="block text-[12.5px] font-medium text-zinc-400 mb-1.5"
                    >
                      Görünen ad (isteğe bağlı)
                    </label>
                    <input
                      id="plugin-connect-name"
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder="Örn. Berk Kartal"
                      className="h-11 w-full rounded-xl border border-white/12 bg-[#161618] px-4 text-[14px] text-white placeholder:text-zinc-500 focus:border-[#8AB4F8] focus:outline-none focus:ring-1 focus:ring-[#8AB4F8]"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <p className="text-[12px] leading-relaxed text-zinc-400">
                    Bir sonraki adımda {plugin.name} eklentisinin hangi verilere erişebileceğini tek tek seçebileceksiniz.
                  </p>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    {accountOptions.length > 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setEmailError(null);
                          setStep('choose-account');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[13px] font-medium text-zinc-300 hover:bg-white/[0.08] hover:text-white transition-colors"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Geri</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onClose}
                        className="rounded-full border border-white/15 px-5 py-2 text-[13px] font-medium text-zinc-200 hover:bg-white/[0.08] transition-colors"
                      >
                        İptal
                      </button>
                    )}

                    <button
                      type="submit"
                      className="rounded-full bg-[#8AB4F8] px-6 py-2 text-[13px] font-semibold text-[#0B1220] hover:bg-[#AECBFA] transition-colors whitespace-nowrap"
                    >
                      Devam et
                    </button>
                  </div>
                </div>
              </div>
            </form>
          )}

          {/* Step 3: Permission Consent Screen (matching reference "ek erişim istiyor") */}
          {step === 'consent' && (
            <div className="grid grid-cols-1 md:grid-cols-[minmax(0,0.88fr)_minmax(0,1.25fr)] gap-8 px-7 py-8 sm:px-10 sm:py-10">
              <div className="flex flex-col items-start">
                <VexaEmblem />
                <h2
                  id="plugin-connect-title"
                  className="mt-6 text-[28px] sm:text-[31px] font-medium leading-[1.2] tracking-tight text-white"
                >
                  {consentTitle}
                </h2>

                <button
                  type="button"
                  onClick={() =>
                    setStep(accountOptions.length > 0 ? 'choose-account' : 'enter-email')
                  }
                  title="Hesabı değiştir"
                  className="mt-5 inline-flex max-w-full items-center gap-2.5 rounded-full border border-white/15 bg-[#161618] py-1.5 pl-1.5 pr-3.5 text-left hover:bg-white/[0.07] transition-colors"
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${getAvatarColor(
                      selectedEmail
                    )}`}
                  >
                    {selectedInitial}
                  </span>
                  <span className="truncate text-[13px] text-zinc-100">
                    {selectedEmail}
                  </span>
                </button>
              </div>

              <div className="flex flex-col">
                <h3 className="text-[16.5px] font-medium leading-snug text-zinc-100">
                  <span className="text-[#8AB4F8]">Vexa</span> uygulamasının
                  nelere erişebileceğini belirleyin
                </h3>

                {/* Select all checkbox */}
                <label className="mt-5 flex cursor-pointer items-center gap-3.5 border-b border-white/[0.14] pb-3.5 select-none">
                  <input
                    type="checkbox"
                    checked={allScopesSelected}
                    onChange={toggleAllScopes}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border transition-colors ${
                      allScopesSelected
                        ? 'border-[#8AB4F8] bg-[#8AB4F8] text-[#0B1220]'
                        : 'border-zinc-400 bg-transparent'
                    }`}
                  >
                    {allScopesSelected && <Check className="h-3 w-3 stroke-[3]" />}
                  </span>
                  <span className="text-[13.5px] text-zinc-100">Tümünü seç</span>
                </label>

                {/* Individual Scope Rows */}
                <div className="divide-y divide-white/[0.1] border-b border-white/[0.1]">
                  {scopes.map((scope) => {
                    const isChecked = checkedScopes.includes(scope.id);
                    const isExpanded = expandedScopeIds.includes(scope.id);

                    return (
                      <div key={scope.id} className="py-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 flex-1 items-start gap-3">
                            <div className="mt-0.5 shrink-0 scale-75 origin-top-left -mr-2 -mb-2">
                              <PluginLogo
                                glyph={plugin.glyph}
                                brandBg={plugin.brandBg}
                                brandFg={plugin.brandFg}
                                name={plugin.name}
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-[13.5px] leading-snug text-zinc-200">
                                {scope.title}
                              </p>
                              <button
                                type="button"
                                onClick={() => toggleScopeDetails(scope.id)}
                                className="mt-1 inline-flex items-center gap-1 text-[12.5px] font-medium text-[#8AB4F8] hover:underline"
                              >
                                <span>
                                  {isExpanded
                                    ? 'Ayrıntıları gizle'
                                    : 'Erişim ayrıntılarını göster'}
                                </span>
                                {isExpanded ? (
                                  <ChevronUp className="h-3 w-3" aria-hidden="true" />
                                ) : (
                                  <ChevronDown className="h-3 w-3" aria-hidden="true" />
                                )}
                              </button>
                              {isExpanded && (
                                <p className="mt-2 rounded-xl bg-white/[0.04] px-3 py-2 text-[12px] leading-relaxed text-zinc-300">
                                  {scope.details}
                                </p>
                              )}
                            </div>
                          </div>

                          <label className="mt-1 flex cursor-pointer items-center shrink-0">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleScope(scope.id)}
                              aria-label={scope.title}
                              className="sr-only"
                            />
                            <span
                              aria-hidden="true"
                              className={`flex h-4 w-4 items-center justify-center rounded-[3px] border transition-colors ${
                                isChecked
                                  ? 'border-[#8AB4F8] bg-[#8AB4F8] text-[#0B1220]'
                                  : 'border-zinc-400 bg-transparent hover:border-zinc-200'
                              }`}
                            >
                              {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                            </span>
                          </label>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Blue Info Banner */}
                <div className="mt-5 rounded-2xl bg-[#16418A]/85 px-4 py-3.5 text-white">
                  <div className="flex items-start gap-2.5">
                    <Info
                      className="mt-0.5 h-4 w-4 shrink-0 text-blue-100"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium">
                        Vexa uygulaması yalnızca seçtiğiniz izinleri kullanır
                      </div>
                      <p className="mt-1 text-[12px] leading-relaxed text-blue-100/90">
                        İzinlerinizi istediğiniz zaman{' '}
                        <button
                          type="button"
                          onClick={() => setShowInfoDetail((prev) => !prev)}
                          className="underline underline-offset-2 hover:text-white"
                        >
                          Ayarlar &gt; Eklentiler
                        </button>{' '}
                        bölümünden güncelleyebilir veya kaldırabilirsiniz.
                      </p>
                      {showInfoDetail && (
                        <p className="mt-2 border-t border-white/15 pt-2 text-[11.5px] leading-relaxed text-blue-100/90">
                          Bu bağlantı yalnızca {selectedEmail} adresiyle eşleştirilir. Bağlantıyı kestiğinizde tüm yerel yetki kayıtları hemen silinir.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Trust Copy */}
                <div className="mt-5 space-y-2.5 text-[12px] leading-relaxed text-zinc-400">
                  <p className="text-[13.5px] font-medium text-zinc-200">
                    Vexa uygulamasına güvendiğinizden emin olun
                  </p>
                  <p>
                    Vexa tarafından verilerinizin nasıl işleneceğini ve korunacağını anlamak için{' '}
                    <span className="text-[#8AB4F8]">Gizlilik Politikası</span> ve{' '}
                    <span className="text-[#8AB4F8]">Hizmet Şartları</span>’nı inceleyin.
                  </p>
                </div>

                {consentError && (
                  <p className="mt-3 text-[12.5px] text-rose-400" role="alert">
                    {consentError}
                  </p>
                )}

                {/* Action Buttons */}
                <div className="mt-6 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="h-10 rounded-full border border-white/25 bg-transparent text-[13px] font-medium text-[#8AB4F8] hover:bg-white/[0.06] transition-colors"
                  >
                    İptal
                  </button>
                  <button
                    type="button"
                    onClick={handleConsentSubmit}
                    className={`h-10 rounded-full text-[13px] font-medium transition-colors ${
                      checkedScopes.length > 0
                        ? 'border border-[#8AB4F8] bg-[#8AB4F8] text-[#0B1220] hover:bg-[#AECBFA]'
                        : 'border border-white/20 bg-transparent text-zinc-400 hover:bg-white/[0.05]'
                    }`}
                  >
                    Devam Et
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Minimal Modal Footer */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 px-2 text-[12px] text-zinc-400">
          <span>Türkçe</span>
          <div className="flex items-center gap-5">
            <span>Yardım</span>
            <span>Gizlilik</span>
            <span>Şartlar</span>
          </div>
        </div>
      </div>
    </div>
  );
}
