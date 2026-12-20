import { useEffect, useState } from 'react';
import { LogIn, LogOut, Pencil } from 'lucide-react';
import {
  ACCOUNT_PROFILE_UPDATED_EVENT,
  AGE_GROUP_LABELS,
  PLAN_TIER_DISPLAY,
  loadAccountProfile,
  resetAccountProfile,
  resolveEffectiveAccountDetails,
  saveAccountProfile,
  type AccountProfile,
} from '../lib/accountSettings.ts';
import type { PlanTier } from '../types/chat.ts';
import {
  AccountEditModal,
  type AccountEditModalKind,
} from './AccountSettingsModals.tsx';
import type { CloudUserSummary } from './Sidebar.tsx';

interface AccountSettingsPanelProps {
  activePlan: PlanTier;
  cloudUser?: CloudUserSummary | null;
  authReady?: boolean;
  authError?: string | null;
  onSignInGoogle?: () => void;
  onSignOutGoogle?: () => void;
  onOpenUpgrade: () => void;
  onDeleteAllChats?: () => void;
}

export function AccountSettingsPanel({
  activePlan,
  cloudUser,
  authReady,
  authError,
  onSignInGoogle,
  onSignOutGoogle,
  onOpenUpgrade,
  onDeleteAllChats,
}: AccountSettingsPanelProps) {
  const [profile, setProfile] = useState<AccountProfile>(() =>
    loadAccountProfile()
  );
  const [activeModal, setActiveModal] = useState<AccountEditModalKind | null>(
    null
  );

  useEffect(() => {
    const sync = () => setProfile(loadAccountProfile());
    window.addEventListener(ACCOUNT_PROFILE_UPDATED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(ACCOUNT_PROFILE_UPDATED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const effective = resolveEffectiveAccountDetails(profile, cloudUser);

  const handleSaveProfile = (next: AccountProfile) => {
    setProfile(saveAccountProfile(next));
    setActiveModal(null);
  };

  const handleConfirmDeleteAccount = () => {
    onDeleteAllChats?.();
    setProfile(resetAccountProfile());
    if (cloudUser && onSignOutGoogle) {
      onSignOutGoogle();
    }
    setActiveModal(null);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight text-white">
          Hesap
        </h1>
        <p className="mt-1 text-[13.5px] text-zinc-400">
          Hesap bilgilerini gözden geçir
        </p>
      </div>

      {/* Ayrıntılar */}
      <section aria-labelledby="account-details-heading">
        <h2
          id="account-details-heading"
          className="border-b border-white/[0.08] pb-3 text-[14px] font-semibold text-white"
        >
          Ayrıntılar
        </h2>

        <div className="divide-y divide-white/[0.08] border-b border-white/[0.08]">
          {/* Ad */}
          <div className="flex items-center justify-between gap-4 py-4">
            <div className="min-w-0">
              <div className="text-[13.5px] font-medium text-white">Ad</div>
              <div className="mt-0.5 text-[12.5px] text-zinc-400">
                Hesabınla ilişkili ad
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <span className="text-[13px] font-medium text-zinc-200 max-w-[200px] truncate">
                {effective.fullName}
              </span>
              <button
                type="button"
                onClick={() => setActiveModal('name')}
                aria-label="Adı düzenle"
                className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Kullanıcı adı */}
          <div className="flex items-center justify-between gap-4 py-4">
            <div className="min-w-0">
              <div className="text-[13.5px] font-medium text-white">
                Kullanıcı adı
              </div>
              <div className="mt-0.5 text-[12.5px] text-zinc-400">
                Vexa&apos;deki benzersiz kullanıcı adın
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <span className="text-[13px] font-medium text-zinc-200 max-w-[200px] truncate">
                @{effective.username}
              </span>
              <button
                type="button"
                onClick={() => setActiveModal('username')}
                aria-label="Kullanıcı adını düzenle"
                className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* E-posta */}
          <div className="flex items-center justify-between gap-4 py-4">
            <div className="min-w-0">
              <div className="text-[13.5px] font-medium text-white">E-posta</div>
              <div className="mt-0.5 text-[12.5px] text-zinc-400">
                Hesabına bağlı e-posta adresi
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <span
                className={`text-[13px] max-w-[240px] truncate ${
                  effective.email
                    ? 'font-medium text-zinc-200'
                    : 'text-zinc-500'
                }`}
              >
                {effective.email || 'E-posta ekle'}
              </span>
              <button
                type="button"
                onClick={() => setActiveModal('email')}
                aria-label="E-postayı düzenle"
                className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Plan */}
          <div className="flex items-center justify-between gap-4 py-4">
            <div className="min-w-0">
              <div className="text-[13.5px] font-medium text-white">Plan</div>
              <div className="mt-0.5 text-[12.5px] text-zinc-400">
                Mevcut çalışma alanının planı
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenUpgrade}
              aria-label="Planı görüntüle veya yükselt"
              className="rounded-lg px-2 py-1 text-[13px] font-medium text-zinc-200 hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors shrink-0"
            >
              {PLAN_TIER_DISPLAY[activePlan]}
            </button>
          </div>

          {/* Yaş */}
          <div className="flex items-center justify-between gap-4 py-4">
            <div className="min-w-0">
              <div className="text-[13.5px] font-medium text-white">Yaş</div>
              <div className="mt-0.5 text-[12.5px] text-zinc-400">
                Hesap koruma önlemlerini uygulamak için kullanılan yaş aralığı
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveModal('age')}
              aria-label="Yaş aralığını düzenle"
              className="rounded-lg px-2 py-1 text-[13px] font-medium text-zinc-200 hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors shrink-0"
            >
              {AGE_GROUP_LABELS[profile.ageGroup]}
            </button>
          </div>
        </div>
      </section>

      {/* Asistan oluşturucu profili */}
      <div className="flex items-center justify-between gap-4 pt-2">
        <div className="min-w-0">
          <div className="text-[13.5px] font-medium text-white">
            Asistan oluşturucu profili
          </div>
          <div className="mt-0.5 text-[12.5px] text-zinc-400">
            Oluşturucu profilindeki görünen ad
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span className="text-[13px] font-medium text-zinc-200 max-w-[200px] truncate">
            {effective.builderName}
          </span>
          <button
            type="button"
            onClick={() => setActiveModal('builder')}
            aria-label="Oluşturucu profilini düzenle"
            className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Hesabı sil */}
      <div className="flex items-center justify-between gap-4 pt-2">
        <div className="min-w-0">
          <div className="text-[13.5px] font-medium text-white">Hesabı sil</div>
          <div className="mt-0.5 text-[12.5px] text-zinc-400">
            Hesabını ve verilerini kalıcı olarak sil
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActiveModal('delete')}
          className="inline-flex h-8 shrink-0 items-center justify-center rounded-full border border-[#F28B82]/20 bg-[#3A1619] px-4 text-[12.5px] font-medium text-[#F28B82] hover:bg-[#4D1C20] hover:text-[#FCA5A5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 transition-colors"
        >
          Sil
        </button>
      </div>

      {/* Bulut oturumu (temiz alt bölüm) */}
      {authReady && (onSignInGoogle || onSignOutGoogle) && (
        <section
          aria-label="Bulut senkronizasyonu"
          className="border-t border-white/[0.08] pt-4"
        >
          <div className="py-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="text-[13.5px] font-medium text-white">
                  {cloudUser ? 'Google bulut oturumu' : 'Bulut senkronizasyonu'}
                </div>
                <div className="mt-0.5 text-[12.5px] text-zinc-400">
                  {cloudUser
                    ? `${cloudUser.email} · Sohbetler ve ayarlar bulutla senkronize ediliyor`
                    : 'Sohbetlerini ve ayarlarını cihazlar arası kaydetmek için Google ile giriş yap'}
                </div>
              </div>

              {cloudUser ? (
                <button
                  type="button"
                  onClick={onSignOutGoogle}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/[0.14] bg-[#19191D] px-3.5 text-[12.5px] font-medium text-zinc-100 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors shrink-0"
                >
                  <LogOut className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                  <span>Çıkış yap</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSignInGoogle}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3.5 text-[12.5px] font-semibold text-black hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors shrink-0"
                >
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Google ile giriş yap</span>
                </button>
              )}
            </div>

            {authError && (
              <p role="alert" className="text-[12px] text-rose-400">
                {authError}
              </p>
            )}
          </div>
        </section>
      )}

      {activeModal && (
        <AccountEditModal
          kind={activeModal}
          profile={profile}
          effective={effective}
          cloudUser={cloudUser}
          authReady={authReady}
          onSignInGoogle={onSignInGoogle}
          onSignOutGoogle={onSignOutGoogle}
          onSaveProfile={handleSaveProfile}
          onConfirmDeleteAccount={handleConfirmDeleteAccount}
          onClose={() => setActiveModal(null)}
        />
      )}
    </div>
  );
}
