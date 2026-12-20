import { useEffect, useState } from 'react';
import {
  SAFETY_PREFS_EVENT,
  loadSafetySettings,
  saveSafetySettings,
  type SafetySettings,
} from '../lib/safetySettings.ts';
import { SensitiveContentGuideModal } from './SensitiveContentGuideModal.tsx';

export function SafetyWellbeingPanel() {
  const [prefs, setPrefs] = useState<SafetySettings>(() =>
    loadSafetySettings()
  );
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  useEffect(() => {
    const syncPrefs = () => {
      setPrefs(loadSafetySettings());
    };
    window.addEventListener(SAFETY_PREFS_EVENT, syncPrefs);
    window.addEventListener('storage', syncPrefs);
    return () => {
      window.removeEventListener(SAFETY_PREFS_EVENT, syncPrefs);
      window.removeEventListener('storage', syncPrefs);
    };
  }, []);

  const handleToggleReduceSensitive = (nextValue: boolean) => {
    const saved = saveSafetySettings({
      ...prefs,
      reduceSensitiveContent: nextValue,
    });
    setPrefs(saved);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight text-white">
          Güvenlik ve esenlik
        </h1>
      </div>

      <div className="border-t border-white/[0.08]">
        <div className="flex items-center justify-between gap-6 py-5">
          <div className="min-w-0 flex-1 pr-4">
            <div className="text-[13.5px] font-medium text-white">
              Hassas içerikleri azalt
            </div>
            <p className="mt-1 text-[12.5px] leading-relaxed text-zinc-400">
              Vexa&apos;de hassas konular için ekstra güvenlik önlemleri
              ekle ve belirli içerik türlerini sınırla.
            </p>
            <button
              type="button"
              onClick={() => setIsGuideOpen(true)}
              className="mt-1 inline-block text-[12.5px] text-zinc-300 underline underline-offset-2 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] rounded transition-colors"
            >
              Daha fazla bilgi edin
            </button>
          </div>

          <button
            id="safety-reduce-sensitive-toggle"
            type="button"
            role="switch"
            aria-checked={prefs.reduceSensitiveContent}
            aria-label="Hassas içerikleri azalt"
            onClick={() =>
              handleToggleReduceSensitive(!prefs.reduceSensitiveContent)
            }
            className={`relative inline-flex h-[22px] w-10 shrink-0 items-center rounded-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] ${
              prefs.reduceSensitiveContent ? 'bg-[#0285FF]' : 'bg-[#2C2C32]'
            }`}
          >
            <span
              aria-hidden="true"
              className={`inline-block h-[18px] w-[18px] rounded-full bg-white shadow transition-transform duration-150 ${
                prefs.reduceSensitiveContent
                  ? 'translate-x-[20px]'
                  : 'translate-x-[2px]'
              }`}
            />
          </button>
        </div>
      </div>

      {isGuideOpen && (
        <SensitiveContentGuideModal
          reduceSensitiveContent={prefs.reduceSensitiveContent}
          onToggleReduceSensitiveContent={handleToggleReduceSensitive}
          onClose={() => setIsGuideOpen(false)}
        />
      )}
    </div>
  );
}
