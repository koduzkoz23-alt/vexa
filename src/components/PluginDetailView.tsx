import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronRight,
  Copy,
  ExternalLink,
  Mail,
  Menu,
  MoreHorizontal,
  PanelLeft,
  Plus,
  RefreshCw,
  Sparkles,
  Unplug,
} from 'lucide-react';
import type { PluginItem } from '../data/pluginsCatalog.ts';
import {
  getPluginDetailMeta,
  getPluginPromptSuggestions,
  type PluginAccountConnection,
} from '../lib/pluginsStorage.ts';
import { PluginLogo } from './PluginLogo.tsx';

interface PluginDetailViewProps {
  plugin: PluginItem;
  connection?: PluginAccountConnection;
  isSidebarCollapsedDesktop: boolean;
  onBack: () => void;
  onOpenConnect: (mode?: 'default' | 'switch') => void;
  onDisconnect: () => void;
  onRunPrompt: (prompt: string) => void;
  onOpenMobileSidebar: () => void;
  onToggleDesktopSidebar: () => void;
  onOpenUpgrade: () => void;
}

export function PluginDetailView({
  plugin,
  connection,
  isSidebarCollapsedDesktop,
  onBack,
  onOpenConnect,
  onDisconnect,
  onRunPrompt,
  onOpenMobileSidebar,
  onToggleDesktopSidebar,
  onOpenUpgrade,
}: PluginDetailViewProps) {
  const meta = useMemo(() => getPluginDetailMeta(plugin), [plugin]);
  const suggestions = useMemo(() => getPluginPromptSuggestions(plugin), [plugin]);
  const isConnected = Boolean(connection);

  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);
  const moreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (isMoreOpen && moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setIsMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isMoreOpen]);

  const handleCopyLink = async () => {
    setIsMoreOpen(false);
    try {
      await navigator.clipboard.writeText(meta.websiteUrl);
    } catch {
      // Ignore clipboard unavailability inside sandboxed frames
    }
    setCopiedToast(true);
    window.setTimeout(() => setCopiedToast(false), 1800);
  };

  return (
    <main className="relative flex min-w-0 flex-1 flex-col h-full bg-black text-zinc-100">
      {/* Top Bar with Breadcrumb */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Menüyü aç"
            className="lg:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/[0.07] hover:text-white transition-colors"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          {isSidebarCollapsedDesktop && (
            <button
              type="button"
              onClick={onToggleDesktopSidebar}
              aria-label="Kenar çubuğunu göster"
              className="hidden lg:flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.07] hover:text-white transition-colors"
            >
              <PanelLeft className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
          )}

          <nav aria-label="Sayfa konumu" className="flex min-w-0 items-center gap-1.5 text-[13.5px]">
            <button
              type="button"
              onClick={onBack}
              className="text-zinc-400 hover:text-white transition-colors whitespace-nowrap"
            >
              Eklentiler
            </button>
            <ChevronRight className="h-3.5 w-3.5 text-zinc-600 shrink-0" aria-hidden="true" />
            <span className="truncate font-medium text-zinc-100">{plugin.name}</span>
          </nav>
        </div>

        <button
          type="button"
          onClick={onOpenUpgrade}
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-blue-400 hover:bg-blue-500/10 hover:text-blue-300 transition-colors whitespace-nowrap shrink-0"
        >
          <Sparkles className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
          <span>Yükselt</span>
        </button>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto px-4 pb-20 sm:px-8">
        <div className="mx-auto w-full max-w-[720px] pt-4">
          {/* Header Block */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-4">
              <div className="shrink-0 scale-125 origin-left mr-2">
                <PluginLogo
                  glyph={plugin.glyph}
                  brandBg={plugin.brandBg}
                  brandFg={plugin.brandFg}
                  name={plugin.name}
                />
              </div>
              <div className="min-w-0">
                <h1 className="truncate font-display text-[22px] font-semibold tracking-tight text-white">
                  {plugin.name}
                </h1>
                <p className="mt-0.5 truncate text-[13px] text-zinc-400">
                  Yayınlayan {meta.developer} • {meta.shortTagline}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div ref={moreRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsMoreOpen((prev) => !prev)}
                  aria-label="Diğer seçenekler"
                  aria-expanded={isMoreOpen}
                  aria-haspopup="menu"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-zinc-300 hover:bg-white/[0.08] hover:text-white transition-colors"
                >
                  <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                </button>

                {isMoreOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-11 z-40 w-52 rounded-2xl border border-white/10 bg-[#202024] p-1.5 shadow-2xl"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleCopyLink}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] text-zinc-100 hover:bg-white/[0.08] transition-colors"
                    >
                      <Copy className="h-4 w-4 text-zinc-400 shrink-0" aria-hidden="true" />
                      <span>Bağlantıyı kopyala</span>
                    </button>

                    {isConnected && (
                      <>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setIsMoreOpen(false);
                            onOpenConnect('switch');
                          }}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] text-zinc-100 hover:bg-white/[0.08] transition-colors"
                        >
                          <RefreshCw className="h-4 w-4 text-zinc-400 shrink-0" aria-hidden="true" />
                          <span>Hesabı değiştir</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setIsMoreOpen(false);
                            onDisconnect();
                          }}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] text-rose-300 hover:bg-rose-500/10 transition-colors"
                        >
                          <Unplug className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Bağlantıyı kes</span>
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>

              {isConnected ? (
                <button
                  type="button"
                  onClick={onDisconnect}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-4 text-[13px] font-medium text-emerald-300 hover:bg-emerald-500/25 transition-colors whitespace-nowrap"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Bağlı</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenConnect('default')}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-4 text-[13px] font-semibold text-black hover:bg-zinc-200 transition-colors whitespace-nowrap"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Bağla</span>
                </button>
              )}
            </div>
          </div>

          {/* Connected Account Banner */}
          {connection && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.06] px-4 py-3">
              <div className="flex min-w-0 items-center gap-2.5 text-[13px]">
                <Mail className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
                <span className="truncate text-zinc-200">
                  Bağlı hesap: <span className="font-medium text-white">{connection.email}</span>
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenConnect('switch')}
                  className="text-[12px] font-medium text-zinc-300 hover:text-white underline underline-offset-2 transition-colors"
                >
                  Hesabı değiştir
                </button>
                <span className="text-zinc-600">•</span>
                <button
                  type="button"
                  onClick={onDisconnect}
                  className="text-[12px] font-medium text-rose-300 hover:text-rose-200 transition-colors"
                >
                  Bağlantıyı kes
                </button>
              </div>
            </div>
          )}

          {copiedToast && (
            <div className="mt-3 text-[12px] text-emerald-400" role="status">
              Eklenti bağlantısı panoya kopyalandı.
            </div>
          )}

          {/* Hero Prompt Suggestions Card (matching reference gradient banner) */}
          <div className="mt-6 rounded-[24px] border border-white/[0.08] bg-[radial-gradient(ellipse_at_top_left,_#0D3B66_0%,_#1A1B41_48%,_#131A43_100%)] p-5 sm:p-8 shadow-2xl">
            <div className="mx-auto flex max-w-[460px] flex-col gap-3">
              {suggestions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onRunPrompt(item.text)}
                  className="group flex items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#141418]/90 px-4 py-3.5 text-left backdrop-blur-md hover:border-white/20 hover:bg-[#1A1A20] transition-colors"
                >
                  <div className="min-w-0 text-[13px] leading-snug text-zinc-100">
                    <span className="inline-flex items-center gap-1.5 mr-1.5 align-middle">
                      <span
                        className="inline-block h-2.5 w-2.5 rounded-[3px]"
                        style={{ backgroundColor: plugin.brandBg }}
                        aria-hidden="true"
                      />
                      <span className="font-semibold text-[#60A5FA]">{plugin.name}</span>
                    </span>
                    <span className="text-zinc-200">{item.text}</span>
                  </div>

                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-zinc-300 group-hover:bg-white/[0.16] group-hover:text-white transition-colors">
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <p className="mt-6 text-[13.5px] leading-relaxed text-zinc-300">
            {plugin.description}. Bu eklentiyi Vexa hesabınıza bağlayarak ilgili verilerinizi sohbet bağlamına dahil edebilir, analizler çıkarabilir ve doğrudan istemler üzerinden işlem başlatabilirsiniz.
          </p>

          {/* Applications Section */}
          <section className="mt-8" aria-label="Uygulamalar">
            <h2 className="text-[14.5px] font-semibold text-white">
              Uygulamalar <span className="ml-1 font-normal text-zinc-400">1</span>
            </h2>

            <div className="mt-3.5 flex items-center justify-between gap-3 rounded-2xl border border-white/[0.06] bg-[#0B0B0D] px-3.5 py-3">
              <div className="flex min-w-0 items-center gap-3.5">
                <PluginLogo
                  glyph={plugin.glyph}
                  brandBg={plugin.brandBg}
                  brandFg={plugin.brandFg}
                  name={plugin.name}
                />
                <div className="min-w-0">
                  <div className="truncate text-[13.5px] font-medium text-white">
                    {plugin.name}
                  </div>
                  <div className="truncate text-[12px] text-zinc-400">
                    {meta.appSummary}
                  </div>
                </div>
              </div>
              {connection && (
                <span className="hidden sm:inline-flex items-center gap-1.5 text-[11.5px] font-medium text-emerald-400 shrink-0">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{connection.email}</span>
                </span>
              )}
            </div>
          </section>

          {/* Bilgiler Table */}
          <section className="mt-9" aria-label="Bilgiler">
            <h2 className="border-b border-white/[0.08] pb-3 text-[14.5px] font-semibold text-white">
              Bilgiler
            </h2>

            <dl className="mt-4 space-y-3.5 text-[13px]">
              <div className="grid grid-cols-[150px_minmax(0,1fr)] gap-4">
                <dt className="text-zinc-400">Yetenekler</dt>
                <dd className="font-medium text-zinc-100">{meta.capabilities}</dd>
              </div>
              <div className="grid grid-cols-[150px_minmax(0,1fr)] gap-4">
                <dt className="text-zinc-400">Geliştirici</dt>
                <dd className="font-medium text-zinc-100">{meta.developer}</dd>
              </div>
              <div className="grid grid-cols-[150px_minmax(0,1fr)] gap-4">
                <dt className="text-zinc-400">Kategori</dt>
                <dd className="font-medium text-zinc-100">{meta.categoryLabel}</dd>
              </div>
              <div className="grid grid-cols-[150px_minmax(0,1fr)] gap-4">
                <dt className="text-zinc-400">Sürüm</dt>
                <dd className="font-medium text-zinc-100">{meta.version}</dd>
              </div>
              <div className="grid grid-cols-[150px_minmax(0,1fr)] gap-4">
                <dt className="text-zinc-400">Web sitesi</dt>
                <dd>
                  <a
                    href={meta.websiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-white transition-colors"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </dd>
              </div>
              <div className="grid grid-cols-[150px_minmax(0,1fr)] gap-4">
                <dt className="text-zinc-400">Gizlilik Politikası</dt>
                <dd>
                  <a
                    href={meta.privacyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-white transition-colors"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </dd>
              </div>
              <div className="grid grid-cols-[150px_minmax(0,1fr)] gap-4">
                <dt className="text-zinc-400">Hizmet Şartları</dt>
                <dd>
                  <a
                    href={meta.termsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-white transition-colors"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </dd>
              </div>
            </dl>
          </section>

          {/* Bottom Legal Notice */}
          <p className="mt-8 border-t border-white/[0.08] pt-5 text-[11.5px] leading-relaxed text-zinc-500">
            {plugin.name} ile bağlantı kurulduğunda Vexa, isteklerinize bağlam sağlamak üzere ilgili sohbetleri ve seçtiğiniz izin kapsamındaki verileri bu uygulamayla eşleştirebilir. Bu verilerin kullanımı ilgili hizmetin şartlarına ve gizlilik politikasına tabidir. İstediğiniz zaman Ayarlar &gt; Eklentiler bölümünden tercihlerinizi yönetebilir veya bağlantıyı kesebilirsiniz.
          </p>
        </div>
      </div>
    </main>
  );
}
