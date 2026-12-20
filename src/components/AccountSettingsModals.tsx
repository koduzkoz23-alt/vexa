import { useEffect, useState, type FormEvent } from 'react';
import { AlertTriangle, Check, Globe, LogIn, LogOut, X } from 'lucide-react';
import {
  AGE_GROUP_LABELS,
  normalizeUsernameInput,
  validateAccountEmail,
  validateBuilderProfile,
  validateFullName,
  validateUsername,
  type AccountAgeGroup,
  type AccountProfile,
} from '../lib/accountSettings.ts';
import type { CloudUserSummary } from './Sidebar.tsx';

export type AccountEditModalKind =
  | 'name'
  | 'username'
  | 'email'
  | 'age'
  | 'builder'
  | 'delete';

interface AccountEditModalProps {
  kind: AccountEditModalKind;
  profile: AccountProfile;
  effective: {
    fullName: string;
    username: string;
    email: string;
    builderName: string;
  };
  cloudUser?: CloudUserSummary | null;
  authReady?: boolean;
  onSignInGoogle?: () => void;
  onSignOutGoogle?: () => void;
  onSaveProfile: (next: AccountProfile) => void;
  onConfirmDeleteAccount: () => void;
  onClose: () => void;
}

export function AccountEditModal({
  kind,
  profile,
  effective,
  cloudUser,
  authReady,
  onSignInGoogle,
  onSignOutGoogle,
  onSaveProfile,
  onConfirmDeleteAccount,
  onClose,
}: AccountEditModalProps) {
  const [nameInput, setNameInput] = useState(effective.fullName);
  const [usernameInput, setUsernameInput] = useState(effective.username);
  const [emailInput, setEmailInput] = useState(effective.email);
  const [ageGroupInput, setAgeGroupInput] = useState<AccountAgeGroup>(
    profile.ageGroup
  );
  const [builderNameInput, setBuilderNameInput] = useState(effective.builderName);
  const [builderWebsiteInput, setBuilderWebsiteInput] = useState(
    profile.builderWebsite
  );
  const [showWebsiteInput, setShowWebsiteInput] = useState(
    profile.showBuilderWebsite
  );
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [error, setError] = useState<string | null>(null);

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

  const titles: Record<AccountEditModalKind, string> = {
    name: 'Adı düzenle',
    username: 'Kullanıcı adını düzenle',
    email: 'E-posta adresini düzenle',
    age: 'Yaş aralığını seç',
    builder: 'Asistan oluşturucu profili',
    delete: 'Hesabı kalıcı olarak sil',
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (kind === 'name') {
      const check = validateFullName(nameInput);
      if (!check.ok) {
        setError(check.error ?? 'Geçersiz ad.');
        return;
      }
      onSaveProfile({
        ...profile,
        fullName: check.value,
        customNameSet: true,
      });
      return;
    }

    if (kind === 'username') {
      const check = validateUsername(usernameInput);
      if (!check.ok) {
        setError(check.error ?? 'Geçersiz kullanıcı adı.');
        return;
      }
      onSaveProfile({
        ...profile,
        username: check.value,
        customUsernameSet: true,
      });
      return;
    }

    if (kind === 'email') {
      const check = validateAccountEmail(emailInput);
      if (!check.ok) {
        setError(check.error ?? 'Geçersiz e-posta adresi.');
        return;
      }
      onSaveProfile({
        ...profile,
        email: check.value,
        customEmailSet: true,
      });
      return;
    }

    if (kind === 'age') {
      onSaveProfile({
        ...profile,
        ageGroup: ageGroupInput,
      });
      return;
    }

    if (kind === 'builder') {
      const check = validateBuilderProfile(builderNameInput, builderWebsiteInput);
      if (!check.ok) {
        setError(check.error ?? 'Geçersiz oluşturucu bilgisi.');
        return;
      }
      onSaveProfile({
        ...profile,
        builderName: check.name,
        customBuilderNameSet: true,
        builderWebsite: check.website,
        showBuilderWebsite: showWebsiteInput,
      });
      return;
    }

    if (kind === 'delete') {
      if (deleteConfirmText.trim().toUpperCase() !== 'SİL' && deleteConfirmText.trim().toUpperCase() !== 'SIL') {
        setError('Devam etmek için onay kutusuna SİL yazın.');
        return;
      }
      onConfirmDeleteAccount();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-edit-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-[150] flex items-center justify-center bg-black/75 backdrop-blur-[2px] p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] rounded-2xl border border-white/[0.12] bg-[#212126] p-6 text-zinc-100 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4">
          <h2
            id="account-edit-modal-title"
            className="text-[17px] font-semibold tracking-tight text-white"
          >
            {titles[kind]}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Düzenleme penceresini kapat"
            className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {kind === 'name' && (
            <div>
              <label
                htmlFor="account-fullname-input"
                className="block text-[13px] font-medium text-zinc-200"
              >
                Görünen ad
              </label>
              <input
                id="account-fullname-input"
                type="text"
                autoFocus
                maxLength={64}
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Adın ve soyadın"
                className="mt-2 h-11 w-full rounded-xl border border-white/[0.14] bg-[#16161A] px-3.5 text-[14px] text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none"
              />
              <p className="mt-2 text-[12px] leading-relaxed text-zinc-400">
                Bu ad hesabınla ve çalışma alanındaki profil gösteriminle
                ilişkilendirilir.
              </p>
            </div>
          )}

          {kind === 'username' && (
            <div>
              <label
                htmlFor="account-username-input"
                className="block text-[13px] font-medium text-zinc-200"
              >
                Benzersiz kullanıcı adı
              </label>
              <div className="relative mt-2 flex items-center">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 text-[14px] font-medium text-zinc-400"
                >
                  @
                </span>
                <input
                  id="account-username-input"
                  type="text"
                  autoFocus
                  maxLength={24}
                  value={usernameInput}
                  onChange={(e) => {
                    setUsernameInput(normalizeUsernameInput(e.target.value));
                    if (error) setError(null);
                  }}
                  placeholder="kullaniciadi"
                  className="h-11 w-full rounded-xl border border-white/[0.14] bg-[#16161A] pl-8 pr-3.5 text-[14px] font-mono text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none"
                />
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-zinc-400">
                Vexa&apos;deki benzersiz kullanıcı adın. Küçük harf,
                rakam ve alt çizgi (_) kullanabilirsin.
              </p>
            </div>
          )}

          {kind === 'email' && (
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="account-email-input"
                  className="block text-[13px] font-medium text-zinc-200"
                >
                  E-posta adresi
                </label>
                <input
                  id="account-email-input"
                  type="email"
                  autoFocus
                  value={emailInput}
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="ad@e-posta.com"
                  className="mt-2 h-11 w-full rounded-xl border border-white/[0.14] bg-[#16161A] px-3.5 text-[14px] text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none"
                />
                <p className="mt-2 text-[12px] leading-relaxed text-zinc-400">
                  Hesap bildirimleri ve kurtarma adımları için kullanılan birincil
                  e-posta adresi.
                </p>
              </div>

              {authReady && (onSignInGoogle || onSignOutGoogle) && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#18181C] px-3.5 py-2.5">
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-medium text-zinc-200">
                      Google hesabı bağlantısı
                    </div>
                    <div className="truncate text-[11.5px] text-zinc-400">
                      {cloudUser
                        ? `Bağlı: ${cloudUser.email}`
                        : 'Henüz Google hesabı bağlanmadı'}
                    </div>
                  </div>
                  {cloudUser ? (
                    <button
                      type="button"
                      onClick={() => {
                        onSignOutGoogle?.();
                        onClose();
                      }}
                      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-white/15 px-3 text-[12px] font-medium text-zinc-200 hover:bg-white/[0.08] transition-colors"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Çıkış yap</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        onSignInGoogle?.();
                        onClose();
                      }}
                      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-white px-3 text-[12px] font-semibold text-black hover:bg-zinc-200 transition-colors"
                    >
                      <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Bağla</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {kind === 'age' && (
            <div className="space-y-3">
              <p className="text-[12.5px] leading-relaxed text-zinc-400">
                Hesap koruma önlemlerini ve hassas içerik filtrelerini doğru
                uygulayabilmemiz için uygun yaş aralığını seç.
              </p>

              <div className="space-y-2">
                {(['adult', 'teen'] as const).map((option) => {
                  const selected = ageGroupInput === option;
                  return (
                    <label
                      key={option}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                        selected
                          ? 'border-[#0285FF] bg-[#0285FF]/10'
                          : 'border-white/[0.1] bg-[#16161A] hover:border-white/20'
                      }`}
                    >
                      <input
                        type="radio"
                        name="account-age-group"
                        value={option}
                        checked={selected}
                        onChange={() => setAgeGroupInput(option)}
                        className="sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                          selected
                            ? 'border-white bg-white'
                            : 'border-zinc-500 bg-transparent'
                        }`}
                      >
                        {selected && (
                          <span className="h-2 w-2 rounded-full bg-[#16161A]" />
                        )}
                      </span>
                      <div>
                        <div className="text-[13.5px] font-medium text-white">
                          {AGE_GROUP_LABELS[option]}
                        </div>
                        <div className="mt-0.5 text-[12px] text-zinc-400">
                          {option === 'adult'
                            ? 'Standart yetişkin hesabı koruma ve güvenlik tercihleri uygulanır.'
                            : 'Gençler için güçlendirilmiş içerik filtreleri ve ek koruma önlemleri uygulanır.'}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {kind === 'builder' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-white/[0.08] bg-[#16161A] p-3.5">
                <div className="text-[11px] font-medium text-zinc-400">
                  Önizleme
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[14px] font-semibold text-white">
                      {builderNameInput.trim() || 'Vexa'}
                    </div>
                    {showWebsiteInput && builderWebsiteInput.trim() && (
                      <div className="mt-0.5 inline-flex items-center gap-1 text-[12px] text-zinc-400">
                        <Globe className="h-3 w-3" aria-hidden="true" />
                        <span>
                          {builderWebsiteInput
                            .trim()
                            .replace(/^https?:\/\//i, '')}
                        </span>
                      </div>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-emerald-400">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Doğrulanmış</span>
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="account-builder-name"
                  className="block text-[13px] font-medium text-zinc-200"
                >
                  Oluşturucu görünen adı
                </label>
                <input
                  id="account-builder-name"
                  type="text"
                  autoFocus
                  maxLength={64}
                  value={builderNameInput}
                  onChange={(e) => {
                    setBuilderNameInput(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Oluşturucu adın"
                  className="mt-1.5 h-10 w-full rounded-xl border border-white/[0.14] bg-[#16161A] px-3.5 text-[13.5px] text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="account-builder-website"
                  className="block text-[13px] font-medium text-zinc-200"
                >
                  Web sitesi alan adı
                </label>
                <input
                  id="account-builder-website"
                  type="text"
                  value={builderWebsiteInput}
                  onChange={(e) => {
                    setBuilderWebsiteInput(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="vexa.ai"
                  className="mt-1.5 h-10 w-full rounded-xl border border-white/[0.14] bg-[#16161A] px-3.5 text-[13.5px] text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-center justify-between gap-3 pt-1">
                <span className="text-[12.5px] text-zinc-300">
                  Web sitesini oluşturucu profilinde göster
                </span>
                <input
                  type="checkbox"
                  checked={showWebsiteInput}
                  onChange={(e) => setShowWebsiteInput(e.target.checked)}
                  className="h-4 w-4 rounded border-white/20 bg-[#16161A] accent-[#0285FF]"
                />
              </label>
            </div>
          )}

          {kind === 'delete' && (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-xl border border-red-500/25 bg-red-500/10 p-3.5">
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-red-400"
                  aria-hidden="true"
                />
                <div className="text-[12.5px] leading-relaxed text-red-200">
                  Bu işlem geri alınamaz. Tüm sohbet geçmişin, arşivlerin,
                  bellek kayıtların ve yerel hesap ayarların kalıcı olarak
                  silinecek.
                </div>
              </div>

              <div>
                <label
                  htmlFor="account-delete-confirm-input"
                  className="block text-[13px] font-medium text-zinc-200"
                >
                  Onaylamak için kutuya <span className="font-semibold text-white">SİL</span> yaz
                </label>
                <input
                  id="account-delete-confirm-input"
                  type="text"
                  autoFocus
                  value={deleteConfirmText}
                  onChange={(e) => {
                    setDeleteConfirmText(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="SİL"
                  className="mt-2 h-11 w-full rounded-xl border border-white/[0.14] bg-[#16161A] px-3.5 text-[14px] text-white placeholder:text-zinc-500 focus:border-red-400 focus:outline-none"
                />
              </div>
            </div>
          )}

          {error && (
            <p role="alert" className="text-[12.5px] text-rose-400">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-full border border-white/[0.14] px-4 text-[13px] font-medium text-zinc-200 hover:bg-white/[0.08] transition-colors"
            >
              İptal
            </button>
            {kind === 'delete' ? (
              <button
                type="submit"
                className="h-9 rounded-full bg-red-600 px-4 text-[13px] font-semibold text-white hover:bg-red-500 transition-colors"
              >
                Hesabı kalıcı olarak sil
              </button>
            ) : (
              <button
                type="submit"
                className="h-9 rounded-full bg-white px-4 text-[13px] font-semibold text-black hover:bg-zinc-200 transition-colors"
              >
                Kaydet
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
