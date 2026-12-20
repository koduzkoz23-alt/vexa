import { useCallback, useRef, useState } from 'react';
import {
  ExternalLink,
  Loader2,
  LogOut,
  RefreshCw,
  Sparkles,
  SquareTerminal,
  X,
} from 'lucide-react';
import type { ThinkingMode } from '../types/chat.ts';
import { KaliAiAssistantApp } from './kali/KaliDesktopExtras.tsx';

interface KaliLinuxViewProps {
  thinkingMode: ThinkingMode;
  onExitKali: () => void;
  onAskInChat: (prompt: string) => void;
}

const SIMULATOR_PATH = '/en/simulator/kali/';
const EXTERNAL_SIMULATOR_URL = 'https://meulinux.com/en/simulator/kali/';

export function KaliLinuxView({
  thinkingMode,
  onExitKali,
  onAskInChat,
}: KaliLinuxViewProps) {
  const [reloadNonce, setReloadNonce] = useState(0);
  const [isFrameLoading, setIsFrameLoading] = useState(true);
  const [isAiDrawerOpen, setIsAiDrawerOpen] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const iframeSrc = `${SIMULATOR_PATH}?v=${reloadNonce}`;

  const handleReload = useCallback(() => {
    setIsFrameLoading(true);
    setReloadNonce((n) => n + 1);
  }, []);

  return (
    <div className="flex flex-col h-full w-full min-h-0 bg-[#090d14] text-zinc-100 select-none">
      {/* Slim Top Control Strip (never overlaps meuLinux XFCE top panel) */}
      <header className="flex h-10 shrink-0 items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0a0f18] px-3 text-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-sky-500/15 border border-sky-400/30 text-sky-400">
            <SquareTerminal className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="font-semibold tracking-tight text-white truncate">
            Kali Linux
          </span>
          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-mono text-emerald-300 truncate">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
            meulinux.com{SIMULATOR_PATH}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsAiDrawerOpen((prev) => !prev)}
            title="Vexa AI Yardımcı Paneli"
            className={`inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 text-[11.5px] font-medium transition-colors ${
              isAiDrawerOpen
                ? 'border-sky-400/50 bg-sky-500/20 text-sky-200'
                : 'border-white/[0.09] bg-white/[0.04] text-zinc-200 hover:bg-white/[0.08] hover:text-white'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
            <span className="hidden sm:inline">Vexa AI</span>
          </button>

          <button
            type="button"
            onClick={handleReload}
            title="Simülatörü Yenile"
            className="inline-flex h-7 items-center gap-1 rounded-md border border-white/[0.09] bg-white/[0.04] px-2 text-[11.5px] text-zinc-200 hover:bg-white/[0.08] hover:text-white transition-colors"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isFrameLoading ? 'animate-spin text-sky-400' : ''}`}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Yenile</span>
          </button>

          <a
            href={EXTERNAL_SIMULATOR_URL}
            target="_blank"
            rel="noopener noreferrer"
            title="meuLinux Sitesinde Aç"
            className="hidden sm:inline-flex h-7 items-center gap-1 rounded-md border border-white/[0.09] bg-white/[0.04] px-2 text-[11.5px] text-zinc-300 hover:bg-white/[0.08] hover:text-white transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden lg:inline">Kaynak</span>
          </a>

          <button
            type="button"
            onClick={onExitKali}
            className="inline-flex h-7 items-center gap-1.5 rounded-md border border-rose-500/35 bg-rose-500/15 px-2.5 text-[11.5px] font-medium text-rose-200 hover:bg-rose-500/25 hover:text-white transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Vexa&apos;ya Dön</span>
          </button>
        </div>
      </header>

      {/* Main Simulator Stage + Optional Vexa AI Side Drawer */}
      <div className="relative flex flex-1 min-h-0 overflow-hidden">
        <div className="relative flex-1 min-w-0 h-full bg-[#090d14]">
          {isFrameLoading && (
            <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#090d14]/90 backdrop-blur-sm">
              <Loader2 className="h-8 w-8 animate-spin text-sky-400" aria-hidden="true" />
              <div className="text-center">
                <p className="text-sm font-medium text-zinc-100">
                  meuLinux Kali Simülatörüne Bağlanılıyor...
                </p>
                <p className="mt-1 text-xs font-mono text-zinc-400">
                  {EXTERNAL_SIMULATOR_URL}
                </p>
              </div>
            </div>
          )}

          <iframe
            key={iframeSrc}
            ref={iframeRef}
            src={iframeSrc}
            title="meuLinux Kali Linux Online Simulator"
            onLoad={() => setIsFrameLoading(false)}
            allow="clipboard-read; clipboard-write; fullscreen"
            className="h-full w-full border-0 bg-[#090d14]"
          />
        </div>

        {isAiDrawerOpen && (
          <aside className="flex w-full max-w-[360px] shrink-0 flex-col border-l border-white/[0.1] bg-[#0d111a]">
            <div className="flex h-9 shrink-0 items-center justify-between border-b border-white/[0.08] px-3">
              <span className="flex items-center gap-1.5 text-xs font-medium text-sky-300">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Vexa AI Güvenlik Asistanı
              </span>
              <button
                type="button"
                onClick={() => setIsAiDrawerOpen(false)}
                aria-label="Paneli kapat"
                className="rounded p-1 text-zinc-400 hover:bg-white/[0.08] hover:text-white"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-hidden">
              <KaliAiAssistantApp
                thinkingMode={thinkingMode}
                onOpenFullChat={onAskInChat}
              />
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
