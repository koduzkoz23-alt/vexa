import { Scale } from 'lucide-react';

export function triggerOpenProlexLegal(): void {
  window.dispatchEvent(new CustomEvent('vexa:open-prolex'));
}

export function ProlexLaunchButton({
  variant = 'header',
  onAfterClick,
}: {
  variant?: 'header' | 'sidebar-footer' | 'menu-item';
  onAfterClick?: () => void;
}) {
  const handleClick = () => {
    triggerOpenProlexLegal();
    onAfterClick?.();
  };

  if (variant === 'menu-item') {
    return (
      <button
        type="button"
        role="menuitem"
        onClick={handleClick}
        className="flex w-full items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors text-zinc-200 hover:bg-white/[0.08] hover:text-white"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <Scale className="h-4 w-4 text-[#d4a853] shrink-0" aria-hidden="true" />
          <span className="shrink-0 whitespace-nowrap text-[13.5px] font-medium text-zinc-100">
            Prolex Hukuk
          </span>
          <span className="truncate text-[12.5px] text-zinc-400">
            Mevzuat, içtihat ve dilekçe stüdyosu
          </span>
        </div>
      </button>
    );
  }

  if (variant === 'sidebar-footer') {
    return (
      <button
        type="button"
        onClick={handleClick}
        className="mx-3 mb-2 flex items-center justify-between gap-2 rounded-xl border border-[#d4a853]/25 bg-[#12100b] px-3 py-2 text-left text-[13px] font-medium text-amber-100 hover:border-[#d4a853]/50 hover:bg-[#1a160d] hover:text-white transition-colors"
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <Scale className="h-4 w-4 text-[#d4a853] shrink-0" aria-hidden="true" />
          <span className="truncate">Prolex Hukuk</span>
        </span>
        <span className="text-[11px] font-medium text-[#d4a853] shrink-0">Hukuk</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      title="Prolex Hukuk Çalışma Alanını Aç"
      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#d4a853]/30 bg-[#14110b] px-2.5 text-xs font-medium text-amber-200 hover:border-[#d4a853]/60 hover:bg-[#1d180f] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a853] transition-colors whitespace-nowrap shrink-0"
    >
      <Scale className="h-3.5 w-3.5 text-[#d4a853] shrink-0" aria-hidden="true" />
      <span>Hukuk</span>
    </button>
  );
}
