import { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import {
  SECURITY_SETTINGS_UPDATED_EVENT,
  loadSecuritySettings,
  saveSecuritySettings,
  type SecuritySignInSettings,
} from '../lib/securitySettings.ts';
import { loadAccountProfile } from '../lib/accountSettings.ts';
import { SecurityGuideModal } from './SecurityGuideModal.tsx';
import {
  SecuritySigninModals,
  type ActiveSecurityModalKind,
} from './SecuritySigninModals.tsx';
import { AdvancedAccountSecurityModal } from './AdvancedAccountSecurityModal.tsx';
import {
  AccountPinSubView,
  ActiveSessionsSubView,
  SignInConnectionsSubView,
} from './SecuritySigninSubViews.tsx';
import { PasskeysSubView } from './PasskeyManagementViews.tsx';

function SecuritySwitch({
  id,
  checked,
  label,
  onToggle,
}: {
  id: string;
  checked: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={`relative inline-flex h-[22px] w-10 shrink-0 items-center rounded-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] ${
        checked ? 'bg-[#0285FF]' : 'bg-[#2C2C32]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`inline-block h-[18px] w-[18px] rounded-full bg-white shadow transition-transform duration-150 ${
          checked ? 'translate-x-[20px]' : 'translate-x-[2px]'
        }`}
      />
    </button>
  );
}

export function SecuritySigninPanel() {
  const [settings, setSettings] = useState<SecuritySignInSettings>(() =>
    loadSecuritySettings()
  );
  const [activeModal, setActiveModal] =
    useState<ActiveSecurityModalKind | null>(null);
  const [subView, setSubView] = useState<
    'passkeys' | 'sessions' | 'connections' | 'pin' | null
  >(null);
  const [isAdvancedModalOpen, setIsAdvancedModalOpen] = useState(false);
  const [guideFocusId, setGuideFocusId] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setSettings(loadSecuritySettings());
    window.addEventListener(SECURITY_SETTINGS_UPDATED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(SECURITY_SETTINGS_UPDATED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const commit = (next: SecuritySignInSettings) => {
    setSettings(saveSecuritySettings(next));
  };

  const hasPasskey = settings.passkeys.length > 0;

  const openSessionsView = () => {
    if (!settings.sessionsReviewed) {
      commit({ ...settings, sessionsReviewed: true });
    }
    setSubView('sessions');
  };

  if (subView === 'passkeys') {
    const accountEmail = loadAccountProfile().email;
    return (
      <PasskeysSubView
        settings={settings}
        userEmail={accountEmail}
        onUpdate={commit}
        onBack={() => setSubView(null)}
      />
    );
  }

  if (subView === 'sessions') {
    return (
      <ActiveSessionsSubView
        settings={settings}
        onUpdate={commit}
        onBack={() => setSubView(null)}
      />
    );
  }

  if (subView === 'connections') {
    return (
      <SignInConnectionsSubView
        settings={settings}
        onUpdate={commit}
        onBack={() => setSubView(null)}
      />
    );
  }

  if (subView === 'pin') {
    return (
      <AccountPinSubView
        settings={settings}
        onUpdate={commit}
        onBack={() => setSubView(null)}
      />
    );
  }

  return (
    <div className="space-y-9">
      {/* Header */}
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight text-white">
          Güvenlik ve giriş
        </h1>
        <p className="mt-1 text-[13.5px] text-zinc-400">
          Oturum açma yöntemini ve hangi uygulamaların hesabına erişebileceğini
          yönet
        </p>
      </div>

      {/* Güvenlik önerileri */}
      <section aria-labelledby="security-recommendations-heading">
        <h2
          id="security-recommendations-heading"
          className="text-[13.5px] font-semibold text-white"
        >
          Güvenlik önerileri
        </h2>

        <div className="mt-3 divide-y divide-white/[0.08] overflow-hidden rounded-xl border border-white/[0.1] bg-[#141418]">
          <button
            type="button"
            onClick={() => setSubView('passkeys')}
            className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left hover:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0285FF] transition-colors"
          >
            <div className="min-w-0">
              <div className="text-[13.5px] font-medium text-white">
                Geçiş anahtarı ekle
              </div>
              <div className="mt-0.5 text-[12.5px] text-zinc-400">
                Daha hızlı ve daha güvenli oturum aç.
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span
                className={`text-[12px] font-medium ${
                  hasPasskey ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {hasPasskey ? 'Tamamlandı' : 'Önerilen'}
              </span>
              <ChevronRight
                className="h-4 w-4 text-zinc-400"
                aria-hidden="true"
              />
            </div>
          </button>

          <button
            type="button"
            onClick={openSessionsView}
            className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left hover:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0285FF] transition-colors"
          >
            <div className="min-w-0">
              <div className="text-[13.5px] font-medium text-white">
                Oturumunun açık olduğu cihazları incele
              </div>
              <div className="mt-0.5 text-[12.5px] text-zinc-400">
                Tanımadığın cihazlardaki oturumları kapat.
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span
                className={`text-[12px] font-medium ${
                  settings.sessionsReviewed
                    ? 'text-emerald-400'
                    : 'text-amber-400'
                }`}
              >
                {settings.sessionsReviewed ? 'İncelendi' : 'Önerilen'}
              </span>
              <ChevronRight
                className="h-4 w-4 text-zinc-400"
                aria-hidden="true"
              />
            </div>
          </button>
        </div>
      </section>

      {/* Oturum açma yöntemlerin */}
      <section aria-labelledby="signin-methods-heading">
        <h2
          id="signin-methods-heading"
          className="border-b border-white/[0.08] pb-3 text-[13.5px] font-semibold text-white"
        >
          Oturum açma yöntemlerin
        </h2>

        <div className="divide-y divide-white/[0.08] border-b border-white/[0.08]">
          <button
            type="button"
            onClick={() => setSubView('passkeys')}
            className="flex w-full items-center justify-between gap-4 py-4 text-left hover:bg-white/[0.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] rounded-lg px-2 -mx-2 transition-colors"
          >
            <div className="min-w-0">
              <div className="text-[13.5px] font-medium text-white">
                Geçiş anahtarları ve güvenlik anahtarları
              </div>
              <div className="mt-0.5 text-[12.5px] text-zinc-400">
                Parolalar yerine kimlik avına dayanıklı bir yöntem kullan
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-zinc-200 shrink-0">
              <span>
                {hasPasskey ? `${settings.passkeys.length} anahtar` : 'Ekle'}
              </span>
              <ChevronRight
                className="h-4 w-4 text-zinc-400"
                aria-hidden="true"
              />
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('password')}
            className="flex w-full items-center justify-between gap-4 py-4 text-left hover:bg-white/[0.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] rounded-lg px-2 -mx-2 transition-colors"
          >
            <div className="min-w-0">
              <div className="text-[13.5px] font-medium text-white">Parola</div>
              <div className="mt-0.5 text-[12.5px] text-zinc-400">
                {settings.advancedSecurityEnrolled
                  ? 'Gelişmiş Hesap Güvenliği etkin olduğu için parola ile oturum açma kısıtlıdır'
                  : 'Oturum açmak için kullandığın şifreyi yönet'}
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-zinc-200 shrink-0">
              <span>{settings.hasPassword ? 'Değiştir' : 'Ekle'}</span>
              <ChevronRight
                className="h-4 w-4 text-zinc-400"
                aria-hidden="true"
              />
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSubView('pin')}
            className="flex w-full items-center justify-between gap-4 py-4 text-left hover:bg-white/[0.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] rounded-lg px-2 -mx-2 transition-colors"
          >
            <div className="min-w-0">
              <div className="text-[13.5px] font-medium text-white">
                Hesap PIN kodu
              </div>
              <div className="mt-0.5 text-[12.5px] text-zinc-400">
                Kilitli sohbetlerine nasıl erişeceğini kontrol et.
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-zinc-200 shrink-0">
              {settings.hasPin && <span>Etkin</span>}
              <ChevronRight
                className="h-4 w-4 text-zinc-400"
                aria-hidden="true"
              />
            </span>
          </button>
        </div>
      </section>

      {/* Çok faktörlü kimlik doğrulama (MFA) */}
      <section aria-labelledby="mfa-heading">
        <h2
          id="mfa-heading"
          className="border-b border-white/[0.08] pb-3 text-[13.5px] font-semibold text-white"
        >
          Çok faktörlü kimlik doğrulama (MFA)
        </h2>

        <div className="divide-y divide-white/[0.08] border-b border-white/[0.08]">
          <div className="flex items-center justify-between gap-6 py-4">
            <div className="min-w-0 flex-1">
              <div className="text-[13.5px] font-medium text-white">
                Kimlik doğrulama uygulaması
              </div>
              <div className="mt-0.5 text-[12.5px] text-zinc-400">
                Kimlik doğrulama uygulamasındaki tek kullanımlık kodları kullan
              </div>
            </div>

            <SecuritySwitch
              id="sec-totp-toggle"
              checked={settings.totpEnabled}
              label="Kimlik doğrulama uygulaması"
              onToggle={() => {
                if (settings.totpEnabled) {
                  commit({ ...settings, totpEnabled: false });
                } else {
                  setActiveModal('totp');
                }
              }}
            />
          </div>

          <div className="flex items-center justify-between gap-6 py-4">
            <div className="min-w-0 flex-1">
              <div className="text-[13.5px] font-medium text-white">
                Kısa mesaj
              </div>
              <div className="mt-0.5 text-[12.5px] text-zinc-400">
                {settings.advancedSecurityEnrolled
                  ? 'Gelişmiş Hesap Güvenliği etkin olduğu için SMS girişi ve kurtarma devre dışı bırakıldı.'
                  : 'Ülke koduna bağlı olarak 6 haneli doğrulama kodlarını SMS veya WhatsApp üzerinden al.'}
                {settings.smsEnabled && settings.smsPhoneLocal && (
                  <span className="ml-2 font-mono tabular-nums text-zinc-300">
                    ({settings.smsDialCode} {settings.smsPhoneLocal})
                  </span>
                )}
              </div>
            </div>

            <SecuritySwitch
              id="sec-sms-toggle"
              checked={settings.smsEnabled}
              label="Kısa mesaj"
              onToggle={() => {
                if (settings.smsEnabled) {
                  commit({ ...settings, smsEnabled: false });
                } else {
                  setActiveModal('sms');
                }
              }}
            />
          </div>
        </div>
      </section>

      {/* Oturumlar */}
      <section aria-labelledby="sessions-heading">
        <h2
          id="sessions-heading"
          className="border-b border-white/[0.08] pb-3 text-[13.5px] font-semibold text-white"
        >
          Oturumlar
        </h2>

        <div className="border-b border-white/[0.08]">
          <button
            type="button"
            onClick={openSessionsView}
            className="flex w-full items-center justify-between gap-6 py-4 text-left hover:bg-white/[0.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] rounded-lg px-2 -mx-2 transition-colors"
          >
            <div className="min-w-0 flex-1">
              <div className="text-[13.5px] font-medium text-white">
                Aktif oturumlar
              </div>
              <div className="mt-0.5 text-[12.5px] leading-relaxed text-zinc-400">
                Hesabına erişen tüm cihazları görüntüle. Aktif oturumları
                inceleyebilir, güvenilir cihazları kaldırabilir veya tüm
                oturumları sonlandırmak için Tümünde oturumu kapat seçeneğini
                kullanabilirsin.
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-[13px] font-medium text-zinc-200 shrink-0">
              <span>{settings.sessions.length}</span>
              <ChevronRight
                className="h-4 w-4 text-zinc-400"
                aria-hidden="true"
              />
            </span>
          </button>
        </div>
      </section>

      {/* Oturum açma bağlantıları */}
      <section aria-labelledby="signin-connections-heading">
        <h2
          id="signin-connections-heading"
          className="border-b border-white/[0.08] pb-3 text-[13.5px] font-semibold text-white"
        >
          Oturum açma bağlantıları
        </h2>

        <div className="border-b border-white/[0.08]">
          <button
            type="button"
            onClick={() => setSubView('connections')}
            className="flex w-full items-center justify-between gap-6 py-4 text-left hover:bg-white/[0.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] rounded-lg px-2 -mx-2 transition-colors"
          >
            <div className="min-w-0 flex-1">
              <div className="text-[13.5px] font-medium text-white">
                Vexa ile oturum aç
              </div>
              <div className="mt-0.5 text-[12.5px] text-zinc-400">
                Vexa ile giriş yaptığın diğer uygulama ve siteleri gözden
                geçir ve nelere erişebileceklerini yönet
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-[13px] font-medium text-zinc-200 shrink-0">
              <span>{settings.signInConnections.length}</span>
              <ChevronRight
                className="h-4 w-4 text-zinc-400"
                aria-hidden="true"
              />
            </span>
          </button>
        </div>
      </section>

      {/* Gelişmiş güvenlik */}
      <section aria-labelledby="advanced-security-heading">
        <h2
          id="advanced-security-heading"
          className="border-b border-white/[0.08] pb-3 text-[13.5px] font-semibold text-white"
        >
          Gelişmiş güvenlik
        </h2>

        <div className="divide-y divide-white/[0.08] border-b border-white/[0.08]">
          <button
            type="button"
            onClick={() => setIsAdvancedModalOpen(true)}
            className="flex w-full items-center justify-between gap-6 py-4 text-left hover:bg-white/[0.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] rounded-lg px-2 -mx-2 transition-colors"
          >
            <div className="min-w-0 flex-1">
              <div className="text-[13.5px] font-medium text-white">
                Gelişmiş hesap güvenliği
              </div>
              <div className="mt-0.5 text-[12.5px] text-zinc-400">
                {settings.advancedSecurityEnrolled
                  ? 'Program etkin · Yalnızca geçiş anahtarı ve donanım anahtarıyla oturum açma zorunlu.'
                  : 'Hesabına yetkisiz erişimi önlemek için daha güçlü oturum açma korumaları ve ek önlemler kullan.'}
              </div>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 text-[13px] font-medium shrink-0 ${
                settings.advancedSecurityEnrolled
                  ? 'text-emerald-400'
                  : 'text-zinc-200'
              }`}
            >
              <span>
                {settings.advancedSecurityEnrolled ? 'Etkin' : 'Kaydol'}
              </span>
              <ChevronRight
                className="h-4 w-4 text-zinc-400"
                aria-hidden="true"
              />
            </span>
          </button>

          <div className="flex items-center justify-between gap-6 py-4">
            <div className="min-w-0 flex-1">
              <div className="text-[13.5px] font-medium text-white">
                Kısıtlama modu
              </div>
              <div className="mt-0.5 text-[12.5px] leading-relaxed text-zinc-400">
                İnternete veya harici hizmetlere bağlanabilen özellikleri
                kısıtlayarak hassas verileri prompt enjeksiyonu saldırılarından
                korumaya yardımcı olur.{' '}
                <button
                  type="button"
                  onClick={() => setGuideFocusId('kisitlama-modu')}
                  className="text-zinc-200 underline underline-offset-2 hover:text-white transition-colors"
                >
                  Daha fazla bilgi edin
                </button>
              </div>
            </div>

            <SecuritySwitch
              id="sec-lockdown-toggle"
              checked={settings.lockdownMode}
              label="Kısıtlama modu"
              onToggle={() =>
                commit({ ...settings, lockdownMode: !settings.lockdownMode })
              }
            />
          </div>
        </div>
      </section>

      {/* Uygulama güvenliği */}
      <section aria-labelledby="app-security-heading">
        <h2
          id="app-security-heading"
          className="border-b border-white/[0.08] pb-3 text-[13.5px] font-semibold text-white"
        >
          Uygulama güvenliği
        </h2>

        <div className="divide-y divide-white/[0.08] border-b border-white/[0.08]">
          <div className="flex items-center justify-between gap-6 py-4">
            <div className="min-w-0 flex-1">
              <div className="text-[13.5px] font-medium text-white">
                Özel uygulamalar için CSP&apos;yi zorunlu kıl
              </div>
              <div className="mt-0.5 text-[12.5px] leading-relaxed text-zinc-400">
                Etkinleştirildiğinde, CSP tanımlanmamış özel uygulamalara
                sınırsız ağ erişimi yerine üretim ortamındakiyle aynı kısıtlı
                varsayılan CSP uygulanır.{' '}
                <button
                  type="button"
                  onClick={() => setGuideFocusId('csp-zorunlulugu')}
                  className="text-zinc-200 underline underline-offset-2 hover:text-white transition-colors"
                >
                  Daha fazla bilgi edin
                </button>
              </div>
            </div>

            <SecuritySwitch
              id="sec-csp-toggle"
              checked={settings.enforceCustomAppCsp}
              label="Özel uygulamalar için CSP'yi zorunlu kıl"
              onToggle={() =>
                commit({
                  ...settings,
                  enforceCustomAppCsp: !settings.enforceCustomAppCsp,
                })
              }
            />
          </div>

          <div className="flex items-center justify-between gap-6 py-4">
            <div className="min-w-0 flex-1">
              <div className="text-[13.5px] font-medium text-white">
                Vexa Kodlama, Excel, PowerPoint ve Word için cihaz koduyla
                oturum açmayı etkinleştir
              </div>
              <div className="mt-0.5 text-[12.5px] leading-relaxed text-zinc-400">
                Uzak veya grafik arayüzü olmayan ortamlarda Vexa
                Kodlama&apos;da ya da Excel, PowerPoint ve Word&apos;deki
                Vexa&apos;da tarayıcı üzerinden oturum açmak için cihaz
                kodlarını kullan. Cihaz kodları kimlik avı yoluyla
                ele geçirilebileceğinden dikkatli ol. Cihaz kodlarını asla
                paylaşma.
              </div>
            </div>

            <SecuritySwitch
              id="sec-device-code-toggle"
              checked={settings.enableDeviceCodeAuth}
              label="Cihaz koduyla oturum açmayı etkinleştir"
              onToggle={() =>
                commit({
                  ...settings,
                  enableDeviceCodeAuth: !settings.enableDeviceCodeAuth,
                })
              }
            />
          </div>
        </div>
      </section>

      {activeModal && (
        <SecuritySigninModals
          kind={activeModal}
          settings={settings}
          onUpdate={commit}
          onClose={() => setActiveModal(null)}
        />
      )}

      {isAdvancedModalOpen && (
        <AdvancedAccountSecurityModal
          settings={settings}
          onUpdate={commit}
          onClose={() => setIsAdvancedModalOpen(false)}
        />
      )}

      {guideFocusId && (
        <SecurityGuideModal
          focusSectionId={guideFocusId}
          lockdownMode={settings.lockdownMode}
          enforceCustomAppCsp={settings.enforceCustomAppCsp}
          onToggleLockdown={() =>
            commit({ ...settings, lockdownMode: !settings.lockdownMode })
          }
          onToggleCsp={() =>
            commit({
              ...settings,
              enforceCustomAppCsp: !settings.enforceCustomAppCsp,
            })
          }
          onClose={() => setGuideFocusId(null)}
        />
      )}
    </div>
  );
}
