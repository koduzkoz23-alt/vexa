import { useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2, Monitor } from 'lucide-react';
import {
  hashSecretSync,
  validatePinInput,
  type SecuritySignInSettings,
} from '../lib/securitySettings.ts';

function SubViewBackBar({ onBack }: { onBack: () => void }) {
  return (
    <div className="mb-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 -ml-2 text-[13px] font-medium text-zinc-300 hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Geri</span>
      </button>
    </div>
  );
}

export function ActiveSessionsSubView({
  settings,
  onUpdate,
  onBack,
}: {
  settings: SecuritySignInSettings;
  onUpdate: (next: SecuritySignInSettings) => void;
  onBack: () => void;
}) {
  const [confirmSignOutAll, setConfirmSignOutAll] = useState(false);

  const handleCloseSession = (sessionId: string) => {
    onUpdate({
      ...settings,
      sessionsReviewed: true,
      sessions: settings.sessions.filter((s) => s.id !== sessionId),
    });
  };

  const handleSignOutAll = () => {
    onUpdate({
      ...settings,
      sessionsReviewed: true,
      sessions: settings.sessions.filter((s) => s.isCurrent),
    });
    setConfirmSignOutAll(false);
  };

  return (
    <div>
      <SubViewBackBar onBack={onBack} />

      <div className="max-w-[680px]">
        <h1 className="text-[22px] font-semibold tracking-tight text-white">
          Aktif oturumlar
        </h1>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-zinc-400">
          Aktif oturumu olan cihazları incele. Güvenilir cihazlar, oturum açma
          onayı istekleri gibi güvenlik bildirimleri alabilir.
        </p>

        <div className="mt-7 divide-y divide-white/[0.08] border-y border-white/[0.08]">
          {settings.sessions.map((session) => (
            <div
              key={session.id}
              className="flex flex-wrap items-center justify-between gap-4 py-4"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <Monitor
                  className="h-4 w-4 shrink-0 text-zinc-400"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="text-[13.5px] font-medium text-white">
                    {session.deviceName}
                  </div>
                  <div className="mt-0.5 text-[12px] text-zinc-400">
                    {session.browserOs} · {session.lastActiveLabel} ·{' '}
                    {session.location}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {session.isCurrent && (
                  <span className="text-[12px] font-medium text-zinc-300">
                    Mevcut oturum
                  </span>
                )}
                <button
                  type="button"
                  disabled={session.isCurrent}
                  onClick={() => handleCloseSession(session.id)}
                  className={`h-8 rounded-full border px-3.5 text-[12.5px] font-medium transition-colors ${
                    session.isCurrent
                      ? 'cursor-not-allowed border-white/[0.08] bg-white/[0.02] text-zinc-500'
                      : 'border-white/[0.14] bg-[#16161B] text-zinc-200 hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  Oturumu kapat
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Tüm oturumları kapat */}
        <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <div className="min-w-0 sm:flex-1">
            <div className="text-[13.5px] font-medium text-white">
              Tüm oturumları kapat
            </div>
            <p className="mt-1 text-[12.5px] leading-relaxed text-zinc-400">
              Bu oturum da dahil olmak üzere tüm cihazlardaki tüm aktif
              oturumları kapat. Bu işlem 30 dakikaya kadar sürebilir.
            </p>
          </div>

          {!confirmSignOutAll ? (
            <button
              type="button"
              onClick={() => setConfirmSignOutAll(true)}
              className="h-9 shrink-0 rounded-full border border-rose-500/35 bg-rose-950/55 px-4 text-[12.5px] font-medium text-rose-200 hover:bg-rose-900/65 transition-colors"
            >
              Tümünde oturumu kapat
            </button>
          ) : (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmSignOutAll(false)}
                className="h-8 rounded-full border border-white/[0.14] px-3 text-[12px] font-medium text-zinc-300 hover:bg-white/[0.08]"
              >
                İptal
              </button>
              <button
                type="button"
                onClick={handleSignOutAll}
                className="h-8 rounded-full bg-rose-600 px-3.5 text-[12px] font-semibold text-white hover:bg-rose-500"
              >
                Onayla
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function SignInConnectionsSubView({
  settings,
  onUpdate,
  onBack,
}: {
  settings: SecuritySignInSettings;
  onUpdate: (next: SecuritySignInSettings) => void;
  onBack: () => void;
}) {
  return (
    <div>
      <SubViewBackBar onBack={onBack} />

      <div className="max-w-[680px]">
        <h1 className="text-[22px] font-semibold tracking-tight text-white">
          Vexa ile oturum aç
        </h1>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-zinc-400">
          Vexa ile giriş yaptığın diğer uygulama ve siteleri gözden
          geçir ve nelere erişebileceklerini yönet
        </p>

        {settings.signInConnections.length === 0 ? (
          <p className="mt-8 text-[13px] text-zinc-400">
            Henüz Vexa ile herhangi bir web sitesinde veya uygulamada
            oturum açmadın. Açtığında burada görünecekler.
          </p>
        ) : (
          <div className="mt-6 divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {settings.signInConnections.map((conn) => (
              <div
                key={conn.id}
                className="flex flex-wrap items-center justify-between gap-4 py-4"
              >
                <div className="min-w-0">
                  <div className="text-[13.5px] font-medium text-white">
                    {conn.appName}
                  </div>
                  <div className="mt-0.5 text-[12.5px] text-zinc-400">
                    {conn.domain}
                    {conn.scopes.length > 0 && (
                      <span className="ml-2 text-zinc-500">
                        · {conn.scopes.join(', ')}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdate({
                      ...settings,
                      signInConnections: settings.signInConnections.filter(
                        (item) => item.id !== conn.id
                      ),
                    })
                  }
                  className="h-8 rounded-full border border-white/[0.14] px-3.5 text-[12px] font-medium text-rose-300 hover:bg-rose-500/15 transition-colors"
                >
                  Erişimi kaldır
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function AccountPinSubView({
  settings,
  onUpdate,
  onBack,
}: {
  settings: SecuritySignInSettings;
  onUpdate: (next: SecuritySignInSettings) => void;
  onBack: () => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [requirePinLocked, setRequirePinLocked] = useState(
    settings.requirePinForLockedChats
  );
  const [error, setError] = useState<string | null>(null);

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
    setPinInput('');
    setPinConfirm('');
    setIsEditing(false);
  };

  return (
    <div>
      <SubViewBackBar onBack={onBack} />

      <div className="max-w-[680px]">
        <h1 className="text-[22px] font-semibold tracking-tight text-white">
          Hesap PIN kodu
        </h1>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-zinc-400">
          Kilitli sohbetlerini tüm cihazlarında korumak için hesap PIN&apos;ini
          kullan.
        </p>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <div className="min-w-0 sm:flex-1">
            <div className="flex items-center gap-2 text-[13.5px] font-medium text-white">
              <span>
                {settings.hasPin
                  ? 'Hesap PIN kodu etkin'
                  : 'Hesap PIN kodu oluştur'}
              </span>
              {settings.hasPin && (
                <span className="inline-flex items-center gap-1 text-[12px] font-medium text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Aktif</span>
                </span>
              )}
            </div>
            <p className="mt-1 text-[12.5px] leading-relaxed text-zinc-400">
              Seçtiğin sohbetleri kilitleyip gizlemek için bir PIN kodu oluştur.
              Sohbet kilitlendikten sonra o sohbetteki yeni mesajlar belleği
              güncellemek için kullanılmaz.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {settings.hasPin && !isEditing && (
              <button
                type="button"
                onClick={() =>
                  onUpdate({
                    ...settings,
                    hasPin: false,
                    pinHash: '',
                  })
                }
                className="h-9 rounded-full border border-rose-500/30 bg-rose-500/10 px-4 text-[12.5px] font-medium text-rose-200 hover:bg-rose-500/20 transition-colors"
              >
                PIN&apos;i kaldır
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setIsEditing((prev) => !prev);
                setError(null);
              }}
              className="h-9 rounded-full border border-white/[0.14] bg-[#16161B] px-4 text-[13px] font-medium text-zinc-100 hover:bg-white/[0.08] transition-colors"
            >
              {isEditing
                ? 'Vazgeç'
                : settings.hasPin
                  ? 'PIN kodunu değiştir'
                  : 'PIN kodu oluştur'}
            </button>
          </div>
        </div>

        {isEditing && (
          <form
            onSubmit={handleSavePin}
            className="mt-6 max-w-[420px] space-y-4 rounded-2xl border border-white/[0.1] bg-[#141418] p-5"
          >
            <div>
              <label
                htmlFor="inline-pin-code-input"
                className="block text-[12.5px] font-medium text-zinc-200"
              >
                PIN kodu (4–8 rakam)
              </label>
              <input
                id="inline-pin-code-input"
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
                className="mt-1.5 h-10 w-full rounded-xl border border-white/[0.14] bg-[#0D0D10] px-3.5 font-mono text-[14px] tracking-widest text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="inline-pin-confirm-input"
                className="block text-[12.5px] font-medium text-zinc-200"
              >
                PIN kodunu onayla
              </label>
              <input
                id="inline-pin-confirm-input"
                type="password"
                inputMode="numeric"
                maxLength={8}
                value={pinConfirm}
                onChange={(e) => {
                  setPinConfirm(e.target.value.replace(/\D/g, ''));
                  if (error) setError(null);
                }}
                placeholder="••••"
                className="mt-1.5 h-10 w-full rounded-xl border border-white/[0.14] bg-[#0D0D10] px-3.5 font-mono text-[14px] tracking-widest text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none"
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

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setError(null);
                }}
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
          </form>
        )}
      </div>
    </div>
  );
}
