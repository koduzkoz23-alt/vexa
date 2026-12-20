import { SquareTerminal } from 'lucide-react';

export function triggerOpenKaliDesktop(): void {
  window.dispatchEvent(new CustomEvent('vexa:open-kali'));
}

export function KaliLaunchButton({
  variant = 'header',
  onAfterClick,
}: {
  variant?: 'header' | 'sidebar-footer' | 'menu-item';
  onAfterClick?: () => void;
}) {
  const handleClick = () => {
    triggerOpenKaliDesktop();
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
          <SquareTerminal className="h-4 w-4 text-sky-400 shrink-0" aria-hidden="true" />
          <span className="shrink-0 whitespace-nowrap text-[13.5px] font-medium text-zinc-100">
            Kali Linux
          </span>
          <span className="truncate text-[12.5px] text-zinc-400">
            Masaüstü ve güvenlik araçları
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
        className="mx-3 mb-2 flex items-center justify-between gap-2 rounded-xl border border-sky-500/25 bg-[#0e1522] px-3 py-2 text-left text-[13px] font-medium text-sky-200 hover:border-sky-400/50 hover:bg-[#131d2f] hover:text-white transition-colors"
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <SquareTerminal className="h-4 w-4 text-sky-400 shrink-0" aria-hidden="true" />
          <span className="truncate">Kali Linux Masaüstü</span>
        </span>
        <span className="text-[11px] font-mono text-sky-400 shrink-0">OS</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      title="Kali Linux Masaüstü Ortamını Aç"
      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-sky-500/30 bg-[#0d1524] px-2.5 text-xs font-medium text-sky-300 hover:border-sky-400/60 hover:bg-[#131e33] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 transition-colors whitespace-nowrap shrink-0"
    >
      <SquareTerminal className="h-3.5 w-3.5 text-sky-400 shrink-0" aria-hidden="true" />
      <span>Kali Linux</span>
    </button>
  );
}
