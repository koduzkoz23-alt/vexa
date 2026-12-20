import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { SidebarVisibilityPrefs } from '../lib/sidebarPrefs.ts';

export type { SidebarVisibilityPrefs };

interface CustomizeSidebarModalProps {
  isOpen: boolean;
  prefs: SidebarVisibilityPrefs;
  onChange: (next: SidebarVisibilityPrefs) => void;
  onClose: () => void;
}

const ITEMS: Array<{
  key: 'showImages' | 'showLibrary' | 'showPlugins' | 'showSchedules' | 'showMaps' | 'showRecents' | 'showProjects';
  label: string;
}> = [
  { key: 'showImages', label: 'Görseller' },
  { key: 'showLibrary', label: 'Kitaplık' },
  { key: 'showPlugins', label: 'Eklentiler' },
  { key: 'showSchedules', label: 'Zamanlananlar' },
  { key: 'showMaps', label: 'Haritalar' },
  { key: 'showRecents', label: 'Yakın zamanlılar' },
  { key: 'showProjects', label: 'Projeler' },
];

export function CustomizeSidebarModal({
  isOpen,
  prefs,
  onChange,
  onClose,
}: CustomizeSidebarModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/80" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="customize-sidebar-title"
        className="relative z-10 w-full max-w-sm rounded-2xl border border-white/10 bg-[#18181B] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
          <h2 id="customize-sidebar-title" className="font-display text-base font-semibold text-white">
            Kenar çubuğunu özelleştir
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Özelleştirmeyi kapat"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          {ITEMS.map((item) => {
            const enabled = prefs[item.key];
            return (
              <label
                key={item.key}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#121215] px-3.5 py-2.5 cursor-pointer hover:bg-white/[0.04] transition-colors"
              >
                <span className="text-sm text-zinc-200">{item.label}</span>
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={(e) =>
                    onChange({
                      ...prefs,
                      [item.key]: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-blue-500 rounded cursor-pointer"
                />
              </label>
            );
          })}
        </div>

        <div className="border-t border-white/[0.08] px-5 py-3 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-white px-4 py-1.5 text-sm font-medium text-black hover:bg-zinc-200 transition-colors"
          >
            Tamam
          </button>
        </div>
      </div>
    </div>
  );
}
