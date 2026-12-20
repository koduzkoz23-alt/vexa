import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, ThumbsDown, ThumbsUp, X } from 'lucide-react';
import {
  LOCATION_DATA_HANDLING_ROWS,
  SEARCH_MEMORY_REWRITE_EXAMPLES,
  WEB_SEARCH_GUIDE_FAQS,
  WEB_SEARCH_GUIDE_TOC,
  type WebSearchGuideSectionId,
} from '../lib/webSearchLocationGuide.ts';
import { BrandEmblem } from './Sidebar.tsx';

interface WebSearchLocationGuideModalProps {
  initialSectionId?: WebSearchGuideSectionId;
  returnLabel?: string;
  locationEnabled?: boolean;
  onToggleLocation?: () => void;
  memoryEnabled?: boolean;
  autoWebSearch?: boolean;
  onToggleMemory?: () => void;
  onToggleAutoWebSearch?: () => void;
  onClose: () => void;
}

export function WebSearchLocationGuideModal({
  initialSectionId = 'konum',
  returnLabel = 'Veri kontrollerine dön',
  locationEnabled = true,
  onToggleLocation,
  memoryEnabled = true,
  autoWebSearch = true,
  onToggleMemory,
  onToggleAutoWebSearch,
  onClose,
}: WebSearchLocationGuideModalProps) {
  const [activeSectionId, setActiveSectionId] = useState<string>(initialSectionId);
  const [openFaqIds, setOpenFaqIds] = useState<string[]>([
    initialSectionId === 'bellek-ve-arama'
      ? 'faq-memory-search-personalization'
      : 'faq-offline-city',
  ]);
  const [feedbackVote, setFeedbackVote] = useState<'yes' | 'no' | null>(null);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  // Jump directly to requested Help Center anchor on mount
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const container = scrollContainerRef.current;
      const target = sectionRefs.current[initialSectionId];
      if (container && target) {
        const containerTop = container.getBoundingClientRect().top;
        const targetTop = target.getBoundingClientRect().top;
        container.scrollTop = Math.max(0, container.scrollTop + (targetTop - containerTop) - 24);
        setActiveSectionId(initialSectionId);
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [initialSectionId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  const scrollToSection = (id: string) => {
    setActiveSectionId(id);
    setMobileTocOpen(false);
    const target = sectionRefs.current[id];
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const toggleFaq = (id: string) => {
    setOpenFaqIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const containerTop = container.getBoundingClientRect().top;
    let current = WEB_SEARCH_GUIDE_TOC[0].id;
    for (const item of WEB_SEARCH_GUIDE_TOC) {
      const el = sectionRefs.current[item.id];
      if (!el) continue;
      if (el.getBoundingClientRect().top - containerTop <= 140) {
        current = item.id;
      }
    }
    setActiveSectionId(current);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="web-search-guide-title"
      className="fixed inset-0 z-[60] flex flex-col bg-[#000000] text-zinc-100"
    >
      {/* Top 3-zone Help Center Header */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-white/[0.08] bg-[#000000] px-4 sm:px-8">
        <div className="flex items-center gap-2.5 min-w-0">
          <BrandEmblem sizeClass="h-5 w-5" />
          <span className="truncate text-[13.5px] font-medium tracking-tight text-white whitespace-nowrap">
            <span className="sm:hidden">Yardım Merkezi</span>
            <span className="hidden sm:inline">Vexa Yardım Merkezi</span>
          </span>
        </div>

        <nav
          aria-label="Yardım makalesi konumu"
          className="hidden md:flex items-center gap-2 text-[12.5px] text-zinc-400 truncate"
        >
          <span>Yardım Merkezi</span>
          <span aria-hidden="true">/</span>
          <span>Web Araması</span>
          <span aria-hidden="true">/</span>
          <span className="text-zinc-200 truncate">
            {initialSectionId === 'bellek-ve-arama'
              ? 'Bellek ile Arama'
              : 'Konum'}
          </span>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-[#121215] px-3.5 text-[12.5px] font-medium text-zinc-100 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />
            <span>{returnLabel}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Web araması yardım rehberini kapat"
            className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Mobile Table of Contents Bar */}
      <div className="border-b border-white/[0.08] bg-[#060608] px-4 py-2.5 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileTocOpen((prev) => !prev)}
          aria-expanded={mobileTocOpen}
          className="flex w-full items-center justify-between text-[12.5px] font-medium text-zinc-200"
        >
          <span>Bu makalede</span>
          <ChevronDown
            className={`h-4 w-4 text-zinc-400 transition-transform ${
              mobileTocOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>
        {mobileTocOpen && (
          <nav aria-label="Makale içindekiler" className="mt-2 space-y-1 pb-1">
            {WEB_SEARCH_GUIDE_TOC.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-[12.5px] transition-colors ${
                  activeSectionId === item.id
                    ? 'bg-white/[0.08] font-medium text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}
      </div>

      {/* Scrollable Article Layout */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto"
      >
        <div className="mx-auto max-w-[1040px] px-5 py-10 sm:px-10 lg:grid lg:grid-cols-[minmax(0,1fr)_240px] lg:gap-12">
          <article className="min-w-0 max-w-[700px]">
            {/* Unboxed Editorial Metadata */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-zinc-400">
              <span>Vexa Yardım Merkezi</span>
              <span aria-hidden="true">·</span>
              <span>Güncellendi: Aralık 2026</span>
              <span aria-hidden="true">·</span>
              <span>Web Araması ve Gizlilik</span>
            </div>

            <h1
              id="web-search-guide-title"
              className="mt-3 text-[28px] sm:text-[34px] font-semibold tracking-tight text-white leading-[1.15]"
            >
              Vexa ile Web&apos;de Arama Yapma
            </h1>

            <p className="mt-4 text-[15px] leading-[1.7] text-zinc-300">
              Vexa; güncel astronomi gelişmeleri, yerel hava durumu, gözlem etkinlikleri
              ve gerçek zamanlı web bilgileri gerektiren sorularda web aramasından yararlanır. Bu
              sayfa, arama sorgularının ve konum bilgilerinin nasıl işlendiğini ve tercihlerini nasıl
              yönetebileceğini açıklar.
            </p>

            {/* 1. Genel bakış */}
            <section
              ref={(el) => {
                sectionRefs.current['genel-bakis'] = el;
              }}
              id="genel-bakis"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">Genel bakış</h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Güncel olaylar, yakınındaki gökyüzü gözlem koşulları veya belirli bir bölgedeki
                etkinlikler hakkında soru sorduğunda Vexa, yanıtını desteklemek için
                güncel web kaynaklarını ve <span className="text-white">vexa.ai</span>{' '}
                arşivini birlikte tarayabilir. Yanıtlarda yararlanılan kaynaklar şeffaf biçimde
                listelenir.
              </p>
            </section>

            {/* 2. Arama sağlayıcılarıyla paylaşılan bilgiler */}
            <section
              ref={(el) => {
                sectionRefs.current['paylasilan-bilgiler'] = el;
              }}
              id="paylasilan-bilgiler"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Arama sağlayıcılarıyla paylaşılan bilgiler
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                İlgili ve güncel sonuçlar döndürebilmek için istemin, kişisel sohbet geçmişinden
                ayrıştırılmış kısa bir arama sorgusuna dönüştürülür ve harici arama sağlayıcılarıyla
                paylaşılabilir. Bu süreçte kişisel verilerin ve hesap kimliğin korunur.
              </p>

              <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-[#0A0A0C]">
                <div className="hidden sm:grid sm:grid-cols-[1.2fr_0.9fr_2fr] gap-3 border-b border-white/[0.08] bg-[#121216] px-4 py-3 text-[11.5px] font-medium uppercase tracking-wider text-zinc-400">
                  <div>Veri öğesi</div>
                  <div>Durum</div>
                  <div>Açıklama</div>
                </div>
                <div className="divide-y divide-white/[0.08]">
                  {LOCATION_DATA_HANDLING_ROWS.map((row) => (
                    <div
                      key={row.id}
                      className="grid grid-cols-1 gap-2 px-4 py-3.5 sm:grid-cols-[1.2fr_0.9fr_2fr] sm:gap-3"
                    >
                      <div className="text-[13px] font-medium text-white">{row.dataItem}</div>
                      <div
                        className={`text-[12.5px] font-medium ${
                          row.sharedWithProviders
                            ? 'text-sky-300'
                            : row.id === 'precise-location'
                              ? 'text-zinc-200'
                              : 'text-emerald-300'
                        }`}
                      >
                        {row.handlingLabel}
                      </div>
                      <div className="text-[12.5px] leading-relaxed text-zinc-400">
                        {row.description}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 3. Bellek ile arama sorgularını kişiselleştirme */}
            <section
              ref={(el) => {
                sectionRefs.current['bellek-ve-arama'] = el;
              }}
              id="bellek-ve-arama"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[22px] font-semibold tracking-tight text-white">
                  Bellek ile arama sorgularını kişiselleştirme
                </h2>
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium ${
                    memoryEnabled && autoWebSearch
                      ? 'border-sky-500/35 bg-sky-500/10 text-sky-300'
                      : 'border-white/15 bg-white/[0.04] text-zinc-300'
                  }`}
                >
                  {memoryEnabled && autoWebSearch
                    ? 'Sorgu kişiselleştirme açık'
                    : !autoWebSearch
                      ? 'Web araması kapalı'
                      : 'Bellek kapalı'}
                </span>
              </div>

              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                <strong className="text-white">Belleği etkinleştir</strong> açık olduğunda
                Vexa, harici arama sağlayıcılarına gönderilen sorguları senin
                ilgi alanlarına ve çalışma bağlamına göre daha isabetli hale getirebilir.
                Bu süreçte kayıtlı bellek listenin tamamı ya da sohbet geçmişin
                paylaşılmaz; yalnızca arama ifadesini netleştiren kısa terimler kullanılır.
              </p>

              {(onToggleMemory || onToggleAutoWebSearch) && (
                <div className="mt-5 divide-y divide-white/[0.08] rounded-2xl border border-white/10 bg-[#0D0D10]">
                  {onToggleMemory && (
                    <div className="flex items-center justify-between gap-4 px-5 py-4">
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-medium text-white">
                          Belleği etkinleştir
                        </div>
                        <p className="mt-0.5 text-[12.5px] text-zinc-400">
                          Arama sorgularının bellek bağlamıyla kişiselleştirilmesine izin ver.
                        </p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={memoryEnabled}
                        aria-label="Arama rehberinde belleği etkinleştir"
                        onClick={onToggleMemory}
                        className={`relative inline-flex h-[22px] w-10 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                          memoryEnabled ? 'bg-[#0285FF]' : 'bg-[#27272A]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`inline-block h-[18px] w-[18px] rounded-full bg-white shadow transition-transform ${
                            memoryEnabled ? 'translate-x-[20px]' : 'translate-x-[2px]'
                          }`}
                        />
                      </button>
                    </div>
                  )}
                  {onToggleAutoWebSearch && (
                    <div className="flex items-center justify-between gap-4 px-5 py-4">
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-medium text-white">
                          Web araması
                        </div>
                        <p className="mt-0.5 text-[12.5px] text-zinc-400">
                          Vexa&apos;in yanıtlar için web&apos;de otomatik olarak arama
                          yapmasına izin ver.
                        </p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={autoWebSearch}
                        aria-label="Arama rehberinde web aramasını etkinleştir"
                        onClick={onToggleAutoWebSearch}
                        className={`relative inline-flex h-[22px] w-10 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                          autoWebSearch ? 'bg-[#0285FF]' : 'bg-[#27272A]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`inline-block h-[18px] w-[18px] rounded-full bg-white shadow transition-transform ${
                            autoWebSearch ? 'translate-x-[20px]' : 'translate-x-[2px]'
                          }`}
                        />
                      </button>
                    </div>
                  )}
                </div>
              )}

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {SEARCH_MEMORY_REWRITE_EXAMPLES.map((ex) => (
                  <div
                    key={ex.id}
                    className="rounded-2xl border border-white/10 bg-[#0D0D10] p-4 space-y-2.5"
                  >
                    <div className="text-[12px] font-medium text-sky-300">
                      {ex.scenario}
                    </div>
                    <div className="text-[13px] font-medium text-white">
                      &ldquo;{ex.userPrompt}&rdquo;
                    </div>
                    <div className="text-[12px] text-zinc-400">
                      Bellek sinyali: {ex.memorySignal}
                    </div>
                    <div className="rounded-xl border border-white/[0.08] bg-[#141418] px-3 py-2">
                      <div className="text-[11px] uppercase tracking-wider text-zinc-400">
                        {memoryEnabled
                          ? 'Gönderilen kişiselleştirilmiş sorgu'
                          : 'Bellek kapalıyken gönderilen sorgu'}
                      </div>
                      <div className="mt-1 font-mono text-[12px] text-zinc-100">
                        {memoryEnabled ? ex.queryWithMemory : ex.queryWithoutMemory}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 3. Konum */}
            <section
              ref={(el) => {
                sectionRefs.current['konum'] = el;
              }}
              id="konum"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[22px] font-semibold tracking-tight text-white">Konum</h2>
                <span className="text-[12px] font-medium text-zinc-400">
                  Mevcut durum:{' '}
                  <span className={locationEnabled ? 'text-sky-300' : 'text-zinc-200'}>
                    {locationEnabled ? 'Açık' : 'Kapalı'}
                  </span>
                </span>
              </div>

              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Vexa; yerel öneriler, haberler, gözlem koşulları ve hava durumu gibi
                coğrafi bağlam gerektiren yanıtları iyileştirmek amacıyla IP adresinden türetilen
                genel konum bilgisini (şehir, bölge veya ülke düzeyi) otomatik olarak kullanabilir.
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-[#0D0D10] p-4">
                  <h3 className="text-[13.5px] font-semibold text-white">
                    Genel konum bağlamı
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">
                    Bölgesel sonuçların tutarlı olması için yalnızca yaklaşık şehir veya bölge
                    bilgisi arama sorgusuyla eşleştirilebilir.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#0D0D10] p-4">
                  <h3 className="text-[13.5px] font-semibold text-white">
                    Gerçek IP adresi gizliliği
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">
                    Gerçek IP adresin doğrudan üçüncü taraf arama iş ortaklarına iletilmez; yalnızca
                    genelleştirilmiş bölge bağlamı kullanılır.
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-white/10 bg-[#0D0D10] p-4">
                <div className="text-[13px] font-medium text-white">
                  Sorgu yeniden yazma örneği
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-zinc-400">
                  &quot;Bu gece yakınımda gökyüzü gözlemi için hava açık mı?&quot; gibi bir soru
                  sorduğunda, sistem sohbet geçmişini aktarmadan yalnızca{' '}
                  <span className="font-mono text-[12px] text-zinc-200">
                    [Bölge] hava durumu ve bulut oranı
                  </span>{' '}
                  biçiminde sadeleştirilmiş bir arama sorgusu oluşturur.
                </p>
              </div>
            </section>

            {/* 4. Konum paylaşımını yönetme */}
            <section
              ref={(el) => {
                sectionRefs.current['konum-yonetimi'] = el;
              }}
              id="konum-yonetimi"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Konum paylaşımını yönetme
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Hassas ve yerel kişiselleştirilmiş öneriler için konum kullanımını dilediğin zaman
                aşağıdaki denetimden veya <strong className="text-white">Veri kontrolleri</strong>{' '}
                ekranından açıp kapatabilirsin.
              </p>

              {onToggleLocation ? (
                <div className="mt-5 rounded-2xl border border-white/10 bg-[#0D0D10] p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold text-white">
                        Etkin konum tercihin
                      </div>
                      <p className="mt-1 text-[12.5px] leading-relaxed text-zinc-400">
                        Etkinleştirildiğinde konumun, Vexa&apos;in yerel öneriler, haberler ve
                        hava durumu gibi daha alakalı bilgiler sunmasına yardımcı olur. Bu değişiklik
                        Veri kontrolleri ayarlarınla anında senkronize edilir.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={locationEnabled}
                      aria-label="Konum erişimi"
                      onClick={onToggleLocation}
                      className={`relative mt-0.5 inline-flex h-[22px] w-[38px] shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                        locationEnabled ? 'bg-[#0A84FF]' : 'bg-[#2E2E34]'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                          locationEnabled ? 'translate-x-[19px]' : 'translate-x-[3px]'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-5 rounded-2xl border border-white/10 bg-[#0D0D10] p-4 text-[13px] text-zinc-300">
                  Hassas konum paylaşımını dilediğin zaman{' '}
                  <strong className="text-white">
                    Ayarlar → Veri ve Gizlilik → Veri kontrolleri
                  </strong>{' '}
                  bölümünden açıp kapatabilirsin.
                </div>
              )}

              <ul className="mt-4 list-disc space-y-2 pl-5 text-[14px] leading-relaxed text-zinc-300">
                <li>
                  <strong className="text-white">Uygulama içi kontrol:</strong> Ayarlar → Veri ve
                  Gizlilik → Veri kontrolleri → Konum satırından tek tıkla Aç/Kapat yapabilirsin.
                </li>
                <li>
                  <strong className="text-white">Tarayıcı ve cihaz izinleri:</strong> Tarayıcının
                  site izinlerinden konum erişimini sıfırladığında hassas cihaz konumu paylaşımı
                  durur.
                </li>
              </ul>
            </section>

            {/* 5. Yerel arama sonuçlarını iyileştirme */}
            <section
              ref={(el) => {
                sectionRefs.current['yerel-sonuclar'] = el;
              }}
              id="yerel-sonuclar"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Yerel arama sonuçlarını iyileştirme
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Otomatik konum paylaşımını kapalı tutmayı tercih ediyorsan bile, istemine açıkça
                şehir veya bölge adını ekleyerek yüksek isabetli yerel yanıtlar alabilirsin.
              </p>
              <div className="mt-4 rounded-2xl border border-white/10 bg-[#0D0D10] px-4 py-3.5 text-[13px] text-zinc-300">
                Örnek istem:{' '}
                <span className="font-mono text-[12.5px] text-white">
                  &quot;Ankara için bu hafta sonu akşam gökyüzü gözlem koşulları nasıl?&quot;
                </span>
              </div>
            </section>

            {/* 6. Sık sorulan sorular */}
            <section
              ref={(el) => {
                sectionRefs.current['sss'] = el;
              }}
              id="sss"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Sık sorulan sorular
              </h2>
              <div className="mt-4 divide-y divide-white/[0.08] rounded-2xl border border-white/10 bg-[#0A0A0C]">
                {WEB_SEARCH_GUIDE_FAQS.map((faq) => {
                  const isOpen = openFaqIds.includes(faq.id);
                  return (
                    <div key={faq.id}>
                      <button
                        type="button"
                        onClick={() => toggleFaq(faq.id)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left text-[13.5px] font-medium text-white hover:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <div className="px-4 pb-4 text-[13px] leading-relaxed text-zinc-400">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Article Feedback & Footer Return CTA */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6">
                <div className="flex items-center gap-3">
                  <span className="text-[12.5px] text-zinc-400">Bu makale yardımcı oldu mu?</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setFeedbackVote('yes')}
                      aria-pressed={feedbackVote === 'yes'}
                      aria-label="Evet, yardımcı oldu"
                      className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[12px] transition-colors ${
                        feedbackVote === 'yes'
                          ? 'border-white/40 bg-white/15 text-white'
                          : 'border-white/15 text-zinc-300 hover:bg-white/[0.06]'
                      }`}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Evet</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFeedbackVote('no')}
                      aria-pressed={feedbackVote === 'no'}
                      aria-label="Hayır, yardımcı olmadı"
                      className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[12px] transition-colors ${
                        feedbackVote === 'no'
                          ? 'border-white/40 bg-white/15 text-white'
                          : 'border-white/15 text-zinc-300 hover:bg-white/[0.06]'
                      }`}
                    >
                      <ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Hayır</span>
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-4 text-[12.5px] font-semibold text-black hover:bg-zinc-200 transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{returnLabel}</span>
                </button>
              </div>
            </section>
          </article>

          {/* Sticky Desktop Table of Contents */}
          <aside className="hidden lg:block">
            <div className="sticky top-8 border-l border-white/10 pl-4">
              <div className="text-[12px] font-semibold tracking-tight text-white">
                Bu makalede
              </div>
              <nav aria-label="Makale içindekiler" className="mt-3 space-y-2">
                {WEB_SEARCH_GUIDE_TOC.map((item) => {
                  const isActive = activeSectionId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => scrollToSection(item.id)}
                      className={`block w-full text-left text-[12.5px] leading-snug transition-colors ${
                        isActive
                          ? 'font-medium text-white'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
