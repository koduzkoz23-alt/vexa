import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Pencil,
  ShieldCheck,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  X,
} from 'lucide-react';
import {
  CUSTOM_INSTRUCTIONS_GUIDE_FAQS,
  CUSTOM_INSTRUCTIONS_GUIDE_TOC,
  CUSTOM_INSTRUCTION_EXAMPLE_CARDS,
  CUSTOM_INSTRUCTION_FIELD_SPECS,
  type CustomInstructionExampleCard,
} from '../lib/customInstructionsGuide.ts';
import { BrandEmblem } from './Sidebar.tsx';

export interface ActiveCustomInstructionSummary {
  responseStyle: boolean;
  nickname: boolean;
  occupation: boolean;
  aboutUser: boolean;
  extraNotes: boolean;
}

interface CustomInstructionsGuideModalProps {
  hasActiveInstructions: boolean;
  activeFieldSummary?: ActiveCustomInstructionSummary;
  returnLabel?: string;
  onOpenEditor: () => void;
  onUseExample?: (example: CustomInstructionExampleCard) => void;
  onClose: () => void;
}

export function CustomInstructionsGuideModal({
  hasActiveInstructions,
  activeFieldSummary,
  returnLabel = 'Kişiselleştirmeye dön',
  onOpenEditor,
  onUseExample,
  onClose,
}: CustomInstructionsGuideModalProps) {
  const [activeSectionId, setActiveSectionId] = useState<string>('genel-bakis');
  const [openFaqIds, setOpenFaqIds] = useState<string[]>(['faq-new-chats-only']);
  const [feedbackVote, setFeedbackVote] = useState<'yes' | 'no' | null>(null);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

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
    let current = CUSTOM_INSTRUCTIONS_GUIDE_TOC[0].id;
    for (const item of CUSTOM_INSTRUCTIONS_GUIDE_TOC) {
      const el = sectionRefs.current[item.id];
      if (!el) continue;
      if (el.getBoundingClientRect().top - containerTop <= 140) {
        current = item.id;
      }
    }
    setActiveSectionId(current);
  };

  const activeBadges = activeFieldSummary
    ? [
        { label: 'Yanıt talimatları', active: activeFieldSummary.responseStyle },
        { label: 'Takma ad', active: activeFieldSummary.nickname },
        { label: 'Meslek', active: activeFieldSummary.occupation },
        { label: 'Hakkında daha fazlası', active: activeFieldSummary.aboutUser },
      ].filter((item) => item.active)
    : [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-instructions-guide-title"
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
          <span className="truncate text-zinc-200">Özel talimatlar</span>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-[#121215] px-3.5 text-[12.5px] font-medium text-zinc-100 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />
            <span>{returnLabel}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Özel talimatlar rehberini kapat"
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
            {CUSTOM_INSTRUCTIONS_GUIDE_TOC.map((item) => (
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

      {/* Scrollable Body */}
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
              <span>Kişiselleştirme</span>
            </div>

            <h1
              id="custom-instructions-guide-title"
              className="mt-3 text-[28px] sm:text-[34px] font-semibold tracking-tight text-white leading-[1.15]"
            >
              Vexa Özel Talimatları (SSS)
            </h1>

            <p className="mt-4 text-[15px] leading-[1.7] text-zinc-300">
              Özel talimatlar, tüm sohbetler için Vexa&apos;e ek talimatlar ve
              kalıcı bağlam vermeni sağlar. Tek bir kez tanımladığın hitap biçimi,
              mesleğin, ilgi alanların ve yanıt formatı her yeni konuşmada otomatik
              olarak uygulanır.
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
                Her sohbette kendini, rolünü veya yanıtların ne kadar uzun olması
                gerektiğini yeniden açıklamamak için özel talimatları kullanabilirsin.
                İster teknik derinlik düzeyi ister kısa ve öz yanıt yapısı iste,
                Vexa bu tercihleri temel sistem yönergesine dahil eder.
              </p>

              <div className="mt-5 rounded-2xl border border-white/10 bg-[#0D0D10] px-5 py-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[13.5px] font-semibold text-white">
                      <Sparkles className="h-4 w-4 text-sky-400" aria-hidden="true" />
                      <span>Mevcut durum</span>
                    </div>
                    <p className="mt-1 text-[12.5px] text-zinc-400">
                      {hasActiveInstructions
                        ? 'Özel talimatların şu anda etkin ve tüm sohbetlere uygulanıyor.'
                        : 'Henüz özel talimat eklemedin; istediğin zaman ekleyebilirsin.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenEditor();
                    }}
                    className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-white px-4 text-[12.5px] font-semibold text-black hover:bg-zinc-200 transition-colors"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Özel talimatları düzenle</span>
                  </button>
                </div>

                {activeBadges.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 border-t border-white/[0.08] pt-3">
                    {activeBadges.map((item) => (
                      <span
                        key={item.label}
                        className="inline-flex items-center gap-1 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-[11.5px] text-sky-300"
                      >
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        <span>{item.label}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* 2. Nasıl eklenir? */}
            <section
              ref={(el) => {
                sectionRefs.current['nasil-eklenir'] = el;
              }}
              id="nasil-eklenir"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Özel talimatlar nasıl eklenir?
              </h2>
              <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-[14.5px] leading-relaxed text-zinc-300">
                <li>
                  Sol alt menüden <strong className="text-white">Ayarlar</strong>{' '}
                  ekranını aç ve <strong className="text-white">Kişiselleştirme</strong>{' '}
                  sekmesine geç.
                </li>
                <li>
                  <strong className="text-white">Özel talimatlar</strong> başlığı
                  altındaki <strong className="text-white">Vexa → Düzenle</strong>{' '}
                  düğmesine tıkla.
                </li>
                <li>
                  Ana talimat alanına yanıtların nasıl olmasını istediğini (örneğin
                  &ldquo;Yanıtları kısa tut&rdquo;) yaz ve isteğe bağlı olarak{' '}
                  <strong className="text-white">Takma ad</strong>,{' '}
                  <strong className="text-white">Meslek</strong> ve{' '}
                  <strong className="text-white">Hakkında daha fazlası</strong>{' '}
                  alanlarını doldur.
                </li>
                <li>
                  Sağ üstteki <strong className="text-white">Kaydet</strong> düğmesine
                  basarak talimatlarını etkinleştir.
                </li>
              </ol>
            </section>

            {/* 3. Alanlara neler yazılmalı? */}
            <section
              ref={(el) => {
                sectionRefs.current['alan-rehberi'] = el;
              }}
              id="alan-rehberi"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Alanlara neler yazılmalı?
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Özel talimatlar ekranındaki her alan farklı bir bağlam sunar; tümünü
                doldurman gerekmez, yalnızca faydalı bulduklarını ekleyebilirsin:
              </p>

              <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-[#0A0A0C]">
                <div className="hidden sm:grid sm:grid-cols-[1.1fr_1.4fr_1.3fr] gap-3 border-b border-white/[0.08] bg-[#121216] px-4 py-3 text-[11.5px] font-medium uppercase tracking-wider text-zinc-400">
                  <div>Alan</div>
                  <div>Ne işe yarar?</div>
                  <div>Örnek</div>
                </div>
                <div className="divide-y divide-white/[0.08]">
                  {CUSTOM_INSTRUCTION_FIELD_SPECS.map((spec) => (
                    <div
                      key={spec.id}
                      className="grid grid-cols-1 gap-2 px-4 py-3.5 sm:grid-cols-[1.1fr_1.4fr_1.3fr] sm:gap-3"
                    >
                      <div className="text-[13px] font-medium text-white">
                        {spec.fieldName}
                      </div>
                      <div className="text-[12.5px] leading-relaxed text-zinc-300">
                        {spec.purpose}
                      </div>
                      <div className="text-[12.5px] leading-relaxed text-zinc-400">
                        {spec.example}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 4. Örnek talimat senaryoları */}
            <section
              ref={(el) => {
                sectionRefs.current['ornekler'] = el;
              }}
              id="ornekler"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Örnek talimatlar
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Başlangıç noktası arıyorsan aşağıdaki örneklerden birini inceleyebilir
                ve doğrudan düzenleyiciye aktararak kendi ihtiyacına göre uyarlayabilirsin:
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {CUSTOM_INSTRUCTION_EXAMPLE_CARDS.map((card) => (
                  <div
                    key={card.id}
                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0D0D10] p-4 space-y-3"
                  >
                    <div className="space-y-2">
                      <div className="text-[13.5px] font-semibold text-white">
                        {card.role}
                      </div>
                      <p className="text-[12px] leading-relaxed text-zinc-400">
                        <strong className="text-zinc-200">Hakkında:</strong>{' '}
                        {card.aboutSnippet}
                      </p>
                      <p className="text-[12px] leading-relaxed text-zinc-400">
                        <strong className="text-zinc-200">Yanıt biçimi:</strong>{' '}
                        {card.responseSnippet}
                      </p>
                      <p className="text-[12px] leading-relaxed text-sky-300/90">
                        {card.effect}
                      </p>
                    </div>
                    {onUseExample && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onUseExample(card);
                        }}
                        className="inline-flex h-8 w-fit items-center rounded-full border border-white/15 bg-[#17171B] px-3.5 text-[12px] font-medium text-white hover:bg-white/[0.1] transition-colors"
                      >
                        Bu örneği düzenlemede aç
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* 5. Kapsam ve öncelik */}
            <section
              ref={(el) => {
                sectionRefs.current['kapsam-ve-oncelik'] = el;
              }}
              id="kapsam-ve-oncelik"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Kapsam, yeni sohbetler ve öncelik
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Kaydedilen özel talimatlar bundan sonraki tüm mesajlarında ve yeni
                sohbetlerinde geçerli olur. Belirli bir konuşmada farklı bir biçim
                istersen mesajın içinde doğrudan bunu belirtmen yeterlidir; tekil
                mesaj talebin o yanıt için özel talimatların önüne geçebilir.
              </p>
            </section>

            {/* 6. Sınırlar, düzenleme ve gizlilik */}
            <section
              ref={(el) => {
                sectionRefs.current['gizlilik-ve-silme'] = el;
              }}
              id="gizlilik-ve-silme"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Sınırlar, düzenleme ve gizlilik
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-[#0D0D10] p-4">
                  <div className="text-[13.5px] font-semibold text-white">
                    Karakter sınırları ve verimlilik
                  </div>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">
                    Yanıt talimatları ve Hakkında daha fazlası alanları en fazla{' '}
                    <strong className="text-zinc-200">2.000</strong> karakter, Takma ad{' '}
                    <strong className="text-zinc-200">120</strong> karakter ve Meslek{' '}
                    <strong className="text-zinc-200">200</strong> karakter destekler.
                    Kısa ve net maddeler en tutarlı sonuçları sağlar.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#0D0D10] p-4">
                  <div className="flex items-center gap-2 text-[13.5px] font-semibold text-white">
                    <ShieldCheck className="h-4 w-4 text-sky-400" aria-hidden="true" />
                    <span>Gizlilik ve sıfırlama</span>
                  </div>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">
                    Özel talimatların cihazında saklanır ve yalnızca sohbet yanıtlarını
                    kişiselleştirmek için kullanılır. Dilediğin an alanları silebilir
                    veya güncelleyebilirsin.
                  </p>
                </div>
              </div>
            </section>

            {/* 7. Sık sorulan sorular */}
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
                {CUSTOM_INSTRUCTIONS_GUIDE_FAQS.map((faq) => {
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

              {/* Feedback & Return CTA */}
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
                {CUSTOM_INSTRUCTIONS_GUIDE_TOC.map((item) => {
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
