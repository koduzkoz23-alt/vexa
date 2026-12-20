import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus.ts';
import {
  usePWAInstall,
  type BeforeInstallPromptEvent,
} from '../hooks/usePWAInstall.ts';

interface PWAInstallButtonProps {
  variant?: 'header-compact' | 'sidebar';
  externalPrompt?: BeforeInstallPromptEvent | null;
  onInstalled?: () => void;
}

export function PWAInstallButton({
  variant = 'header-compact',
  externalPrompt = null,
  onInstalled,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } =
    usePWAInstall(externalPrompt);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [showGuide]);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok) {
        onInstalled?.();
      }
      return;
    }
    setShowGuide(true);
  };

  // Show in header when natively installable OR on iOS/Android mobile devices.
  if (variant === 'header-compact' && !isInstallable && !isIOS && !isAndroid) {
    return null;
  }

  return (
    <>
      {variant === 'sidebar' ? (
        <button
          type="button"
          onClick={() => void handleClick()}
          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] text-sky-300 hover:bg-sky-500/10 hover:text-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 transition-colors whitespace-nowrap"
        >
          <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">Uygulamayı yükle</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => void handleClick()}
          aria-label="Vexa uygulamasını cihaza yükle"
          title="Uygulamayı yükle"
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-2.5 sm:px-3 text-xs font-medium text-zinc-100 hover:bg-white/[0.12] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5 text-sky-400 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Yükle</span>
        </button>
      )}

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
          className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShowGuide(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[400px] rounded-2xl border border-white/12 bg-[#141418] p-6 text-zinc-100 shadow-2xl pb-safe"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="Vexa uygulama simgesi"
                  className="h-11 w-11 rounded-xl border border-white/10 object-cover"
                />
                <div>
                  <h2
                    id="pwa-install-guide-title"
                    className="font-display text-[17px] font-semibold text-white"
                  >
                    Vexa&apos;yı cihazına yükle
                  </h2>
                  <p className="text-[12.5px] text-zinc-400">
                    Ana ekrandan tam ekran uygulama gibi aç
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Kapat"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 space-y-3 text-[13.5px] text-zinc-200">
              {isIOS ? (
                <>
                  <div className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
                    <Share className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
                    <span>
                      <strong>1.</strong> Safari alt çubuğundaki <strong>Paylaş</strong> simgesine dokunun.
                    </span>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
                    <PlusSquare className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
                    <span>
                      <strong>2.</strong> Aşağı kaydırıp <strong>Ana Ekrana Ekle</strong> seçeneğine dokunun.
                    </span>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                    <span>
                      <strong>3.</strong> Sağ üstteki <strong>Ekle</strong> butonuna basarak kurulumu tamamlayın.
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
                    <MoreVertical className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
                    <span>
                      <strong>1.</strong> Tarayıcınızın sağ üstündeki <strong>Menü (⋮)</strong> simgesine dokunun.
                    </span>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
                    <Download className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
                    <span>
                      <strong>2.</strong> <strong>Uygulamayı yükle</strong> veya <strong>Ana ekrana ekle</strong> seçeneğini seçin.
                    </span>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 flex h-10 w-full items-center justify-center rounded-full bg-white text-[13.5px] font-medium text-[#0d0d0d] hover:bg-zinc-200 transition-colors"
            >
              Anladım
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[calc(env(safe-area-inset-bottom,0px)+1rem)] left-4 right-4 sm:right-auto z-[70] flex items-center gap-2 rounded-xl border border-amber-400/35 bg-[#20190c]/95 px-3.5 py-2 text-[12.5px] font-medium text-amber-200 shadow-xl backdrop-blur-md"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
      <span>Çevrimdışı mod — önbellekteki içerik gösteriliyor.</span>
    </div>
  );
}
