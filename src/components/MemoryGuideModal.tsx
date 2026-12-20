import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Brain,
  ChevronDown,
  FolderOpen,
  MessageSquare,
  Plug,
  SlidersHorizontal,
  ThumbsDown,
  ThumbsUp,
  X,
} from 'lucide-react';
import {
  MEMORY_GUIDE_FAQS,
  MEMORY_GUIDE_TOC,
  MEMORY_LAYER_COMPARISON,
  MEMORY_PERSONALIZATION_SCOPES,
  MEMORY_RETENTION_SPECS,
} from '../lib/memoryGuide.ts';
import { BrandEmblem } from './Sidebar.tsx';

export type MemoryGuideSectionId =
  | 'genel-bakis'
  | 'bellegi-etkinlestirme'
  | 'nasil-calisir'
  | 'kontrol-ve-yonetim'
  | 'silme-ve-gizlilik'
  | 'ozel-talimatlar-farki'
  | 'sss';

interface MemoryGuideModalProps {
  initialSectionId?: MemoryGuideSectionId;
  memoryEnabled: boolean;
  referenceRecordings: boolean;
  savedMemoryCount: number;
  onToggleMemory: () => void;
  onToggleReferenceRecordings: () => void;
  onOpenMemoryManager: () => void;
  onOpenCustomInstructions: () => void;
  onClose: () => void;
}

export function MemoryGuideModal({
  initialSectionId = 'genel-bakis',
  memoryEnabled,
  referenceRecordings,
  savedMemoryCount,
  onToggleMemory,
  onToggleReferenceRecordings,
  onOpenMemoryManager,
  onOpenCustomInstructions,
  onClose,
}: MemoryGuideModalProps) {
  const [activeSectionId, setActiveSectionId] = useState<string>(initialSectionId);
  const [openFaqIds, setOpenFaqIds] = useState<string[]>([
    'faq-delete-chat-vs-memory',
  ]);
  const [feedbackVote, setFeedbackVote] = useState<'yes' | 'no' | null>(null);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    if (initialSectionId === 'genel-bakis') return;
    const raf = window.requestAnimationFrame(() => {
      const container = scrollContainerRef.current;
      const target = sectionRefs.current[initialSectionId];
      if (container && target) {
        const containerTop = container.getBoundingClientRect().top;
        const targetTop = target.getBoundingClientRect().top;
        container.scrollTop = Math.max(
          0,
          container.scrollTop + (targetTop - containerTop) - 24
        );
        setActiveSectionId(initialSectionId);
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [initialSectionId]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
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
    let current = MEMORY_GUIDE_TOC[0].id;
    for (const item of MEMORY_GUIDE_TOC) {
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
      aria-labelledby="memory-guide-title"
      className="fixed inset-0 z-[60] flex flex-col bg-[#000000] text-zinc-100"
    >
      {/* Top 3-zone Help Center Header */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-white/[0.08] bg-[#000000] px-4 sm:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <BrandEmblem sizeClass="h-5 w-5" />
          <span className="truncate text-[13.5px] font-medium tracking-tight text-white whitespace-nowrap">
            <span className="sm:hidden">Yardım Merkezi</span>
            <span className="hidden sm:inline">Vexa Yardım Merkezi</span>
          </span>
        </div>

        <nav
          aria-label="Yardım makalesi konumu"
          className="hidden md:flex items-center gap-2 truncate text-[12.5px] text-zinc-400"
        >
          <span>Yardım Merkezi</span>
          <span aria-hidden="true">/</span>
          <span>Kişiselleştirme</span>
          <span aria-hidden="true">/</span>
          <span className="truncate text-zinc-200">Vexa Belleği</span>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-[#121215] px-3.5 text-[12.5px] font-medium text-zinc-100 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />
            <span>Kişiselleştirmeye dön</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Bellek yardım makalesini kapat"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Mobile Table of Contents Disclosure */}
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
            {MEMORY_GUIDE_TOC.map((item) => (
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

      {/* Scrollable Help Center Body */}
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
              <span>Bellek ve Kişiselleştirme</span>
            </div>

            <h1
              id="memory-guide-title"
              className="mt-3 text-[28px] sm:text-[34px] font-semibold tracking-tight text-white leading-[1.15]"
            >
              Vexa&apos;de Bellek ve Kişiselleştirme (SSS)
            </h1>

            <p className="mt-4 text-[15px] leading-[1.7] text-zinc-300">
              Vexa belleği, konuşmalar arasında tercihlerini, çalışma alanlarını
              ve paylaştığın önemli ayrıntıları hatırlayarak yanıtlarını senin için
              daha tutarlı ve kişisel hale getirir. Bellek her zaman senin kontrolündedir:
              dilediğin zaman açabilir, tekil kayıtları silebilir veya tümünü
              temizleyebilirsin.
            </p>

            {/* 1. Genel bakış */}
            <section
              ref={(el) => {
                sectionRefs.current['genel-bakis'] = el;
              }}
              id="genel-bakis"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Genel bakış
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Bellek etkin olduğunda Vexa, her yeni sohbette kendini baştan
                tanıtmana gerek kalmadan ilgi alanlarını ve anlatım beklentilerini
                hatırlar. Örneğin bilimsel konularda sade benzetmeler istediğini ya da
                akademik kaynak bağlantıları tercih ettiğini öğrendiğinde sonraki
                yanıtlarını buna göre şekillendirir.
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-[#0D0D10] p-4">
                  <div className="flex items-center gap-2 text-[13.5px] font-semibold text-white">
                    <Brain className="h-4 w-4 text-sky-400" aria-hidden="true" />
                    <span>Sohbetler arası süreklilik</span>
                  </div>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">
                    Kayıtlı tercihlerin yeni başlattığın sohbetlerde otomatik olarak
                    dikkate alınır.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#0D0D10] p-4">
                  <div className="flex items-center gap-2 text-[13.5px] font-semibold text-white">
                    <SlidersHorizontal
                      className="h-4 w-4 text-sky-400"
                      aria-hidden="true"
                    />
                    <span>Tam kullanıcı kontrolü</span>
                  </div>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">
                    Her bir bellek kaydını görebilir, düzenleyebilir veya tek tıkla
                    devre dışı bırakabilirsin.
                  </p>
                </div>
              </div>
            </section>

            {/* 2. Belleği etkinleştirme ve kişiselleştirme kapsamı */}
            <section
              ref={(el) => {
                sectionRefs.current['bellegi-etkinlestirme'] = el;
              }}
              id="bellegi-etkinlestirme"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[20px] font-semibold tracking-tight text-white">
                  Belleği etkinleştirme ve kişiselleştirme kapsamı
                </h2>
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium ${
                    memoryEnabled
                      ? 'border-sky-500/35 bg-sky-500/10 text-sky-300'
                      : 'border-white/15 bg-white/[0.04] text-zinc-400'
                  }`}
                >
                  {memoryEnabled ? 'Şu anda etkin' : 'Şu anda kapalı'}
                </span>
              </div>

              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                <strong className="text-white">Belleği etkinleştir</strong> seçeneği açık
                olduğunda Vexa; konuşmalarından, yüklediğin dosyalardan ve izin
                verdiğin bağlı uygulamalardan öğrendiği çalışma bağlamını birleştirerek
                deneyimini kişiselleştirir.
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0D0D10] px-5 py-4">
                <div className="min-w-0 flex-1">
                  <div className="text-[13.5px] font-medium text-white">
                    Belleği etkinleştir
                  </div>
                  <p className="mt-0.5 text-[12.5px] text-zinc-400">
                    Sohbetlere, dosyalara ve bağlı uygulamalara göre kişiselleştirmeyi
                    buradan anlık olarak açıp kapatabilirsin.
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={memoryEnabled}
                    aria-label="Belleği etkinleştirme rehber anahtarı"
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
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {MEMORY_PERSONALIZATION_SCOPES.map((scope) => {
                  const Icon =
                    scope.id === 'chats'
                      ? MessageSquare
                      : scope.id === 'files'
                        ? FolderOpen
                        : Plug;
                  return (
                    <div
                      key={scope.id}
                      className="rounded-2xl border border-white/10 bg-[#0D0D10] p-4"
                    >
                      <div className="flex items-center gap-2 text-[13.5px] font-semibold text-white">
                        <Icon
                          className="h-4 w-4 shrink-0 text-sky-400"
                          aria-hidden="true"
                        />
                        <span>{scope.title}</span>
                      </div>
                      <p className="mt-1.5 text-[12.5px] leading-relaxed text-zinc-400">
                        {scope.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 3. Bellek nasıl çalışır? */}
            <section
              ref={(el) => {
                sectionRefs.current['nasil-calisir'] = el;
              }}
              id="nasil-calisir"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Bellek nasıl çalışır?
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Vexa&apos;de kişiselleştirme birbirini tamamlayan iki katmanla
                çalışır: açıkça saklanan <strong className="text-white">kayıtlı bellekler</strong>{' '}
                ve konuşma ile kayıt dökümlerinden yararlanan{' '}
                <strong className="text-white">geçmiş referansları</strong>.
              </p>

              <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-[#0A0A0C]">
                <div className="hidden sm:grid sm:grid-cols-[0.9fr_1.3fr_1.3fr] gap-3 border-b border-white/[0.08] bg-[#121216] px-4 py-3 text-[11.5px] font-medium uppercase tracking-wider text-zinc-400">
                  <div>Özellik</div>
                  <div>Kayıtlı bellekler</div>
                  <div>Sohbet &amp; kayıt referansı</div>
                </div>
                <div className="divide-y divide-white/[0.08]">
                  {MEMORY_LAYER_COMPARISON.map((row) => (
                    <div
                      key={row.id}
                      className="grid grid-cols-1 gap-2 px-4 py-3.5 sm:grid-cols-[0.9fr_1.3fr_1.3fr] sm:gap-3"
                    >
                      <div className="text-[13px] font-medium text-white">
                        {row.aspect}
                      </div>
                      <div className="text-[12.5px] leading-relaxed text-zinc-300">
                        {row.savedMemory}
                      </div>
                      <div className="text-[12.5px] leading-relaxed text-zinc-400">
                        {row.historyReference}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 3. Kontrol ve yönetim */}
            <section
              ref={(el) => {
                sectionRefs.current['kontrol-ve-yonetim'] = el;
              }}
              id="kontrol-ve-yonetim"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Bellek nasıl kontrol edilir ve yönetilir?
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Aşağıdaki canlı kontrolleri kullanarak Vexa belleğini doğrudan
                bu rehber üzerinden açıp kapatabilir veya kayıtlı bellek listeni hemen
                düzenleyebilirsin:
              </p>

              <div className="mt-5 divide-y divide-white/[0.08] rounded-2xl border border-white/10 bg-[#0D0D10]">
                <div className="flex items-center justify-between gap-4 px-5 py-4">
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-medium text-white">
                      Belleği etkinleştir
                    </div>
                    <p className="mt-0.5 text-[12.5px] text-zinc-400">
                      Kayıtlı belleklerinin yeni sohbetlerde kullanılıp kullanılmayacağını
                      belirle.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={memoryEnabled}
                    aria-label="Rehber üzerinden belleği etkinleştir"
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

                <div className="flex items-center justify-between gap-4 px-5 py-4">
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-medium text-white">
                      Kayıt geçmişini referans al
                    </div>
                    <p className="mt-0.5 text-[12.5px] text-zinc-400">
                      Önceki kayıt dökümlerinin ve notların yanıtlara bağlam sağlamasına
                      izin ver.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={referenceRecordings}
                    aria-label="Rehber üzerinden kayıt geçmişini referans al"
                    onClick={onToggleReferenceRecordings}
                    className={`relative inline-flex h-[22px] w-10 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                      referenceRecordings ? 'bg-[#0285FF]' : 'bg-[#27272A]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`inline-block h-[18px] w-[18px] rounded-full bg-white shadow transition-transform ${
                        referenceRecordings ? 'translate-x-[20px]' : 'translate-x-[2px]'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                  <div>
                    <div className="text-[13.5px] font-medium text-white">
                      Hızlı yönetim araçları
                    </div>
                    <p className="mt-0.5 text-[12.5px] text-zinc-400">
                      Şu anda {savedMemoryCount} kayıtlı bellek girdin bulunuyor.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenMemoryManager();
                      }}
                      className="inline-flex h-8 items-center rounded-full border border-white/15 bg-[#16161B] px-3.5 text-[12.5px] font-medium text-white hover:bg-white/[0.1] transition-colors"
                    >
                      Kayıtlı bellekleri yönet
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenCustomInstructions();
                      }}
                      className="inline-flex h-8 items-center rounded-full border border-white/15 bg-[#16161B] px-3.5 text-[12.5px] font-medium text-white hover:bg-white/[0.1] transition-colors"
                    >
                      Özel talimatları düzenle
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* 4. Silme ve gizlilik */}
            <section
              ref={(el) => {
                sectionRefs.current['silme-ve-gizlilik'] = el;
              }}
              id="silme-ve-gizlilik"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Silme, arama kişiselleştirme ve gizlilik
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Bellek kayıtları sohbet dizilerinden ayrı tutulduğu için yaptığın her
                işlemin kapsamı farklıdır. Ayrıca Vexa, arama sorgularını
                daha isabetli hale getirmek amacıyla bellek bağlamını kullanabilir;
                bunu dilediğin zaman Kişiselleştirme ayarlarından kapatabilirsin.
              </p>

              <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-[#0A0A0C]">
                <div className="hidden sm:grid sm:grid-cols-[1.2fr_0.9fr_1.9fr] gap-3 border-b border-white/[0.08] bg-[#121216] px-4 py-3 text-[11.5px] font-medium uppercase tracking-wider text-zinc-400">
                  <div>İşlem</div>
                  <div>Etki</div>
                  <div>Açıklama</div>
                </div>
                <div className="divide-y divide-white/[0.08]">
                  {MEMORY_RETENTION_SPECS.map((spec) => (
                    <div
                      key={spec.id}
                      className="grid grid-cols-1 gap-2 px-4 py-3.5 sm:grid-cols-[1.2fr_0.9fr_1.9fr] sm:gap-3"
                    >
                      <div className="text-[13px] font-medium text-white">
                        {spec.action}
                      </div>
                      <div
                        className={`text-[12.5px] font-medium ${
                          spec.keepsMemory ? 'text-sky-300' : 'text-emerald-300'
                        }`}
                      >
                        {spec.effectLabel}
                      </div>
                      <div className="text-[12.5px] leading-relaxed text-zinc-400">
                        {spec.detail}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 5. Özel talimatlar farkı */}
            <section
              ref={(el) => {
                sectionRefs.current['ozel-talimatlar-farki'] = el;
              }}
              id="ozel-talimatlar-farki"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Bellek ile Özel talimatlar arasındaki fark
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                <strong className="text-white">Özel talimatlar</strong>, her yanıtta
                uyulmasını istediğin sabit kuralları ve format tercihlerini (örneğin
                &ldquo;Önce 2 cümle özet sun&rdquo; veya rol tanımın) belirlemek için en
                uygun araçtır. <strong className="text-white">Kayıtlı bellekler</strong>{' '}
                ise zamanla eklediğin veya güncellediğin kısa olguları ve çalışma
                bağlamını esnek biçimde tutar. İkisi birlikte çalışarak yanıtların hem
                üslubunu hem de bilgi bağlamını kişiselleştirir.
              </p>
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
                {MEMORY_GUIDE_FAQS.map((faq) => {
                  const isOpen = openFaqIds.includes(faq.id);
                  return (
                    <div key={faq.id}>
                      <button
                        type="button"
                        onClick={() => toggleFaq(faq.id)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left text-[13.5px] font-medium text-white hover:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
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

              {/* Feedback & Footer Return CTA */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6">
                <div className="flex items-center gap-3">
                  <span className="text-[12.5px] text-zinc-400">
                    Bu makale yardımcı oldu mu?
                  </span>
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
                  <span>Kişiselleştirmeye dön</span>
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
                {MEMORY_GUIDE_TOC.map((item) => {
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
