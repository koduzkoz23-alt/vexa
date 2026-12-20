import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  X,
} from 'lucide-react';
import {
  SENSITIVE_CONTENT_CATEGORIES,
  SENSITIVE_CONTENT_FAQS,
  SENSITIVE_CONTENT_GUIDE_TOC,
} from '../lib/safetySettings.ts';
import { BrandEmblem } from './Sidebar.tsx';

interface SensitiveContentGuideModalProps {
  reduceSensitiveContent: boolean;
  onToggleReduceSensitiveContent: (next: boolean) => void;
  onClose: () => void;
}

export function SensitiveContentGuideModal({
  reduceSensitiveContent,
  onToggleReduceSensitiveContent,
  onClose,
}: SensitiveContentGuideModalProps) {
  const [activeSectionId, setActiveSectionId] = useState<string>('genel-bakis');
  const [openFaqIds, setOpenFaqIds] = useState<string[]>(['faq-guarantee']);
  const [feedbackVote, setFeedbackVote] = useState<'yes' | 'no' | null>(null);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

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
    let current = SENSITIVE_CONTENT_GUIDE_TOC[0].id;
    for (const item of SENSITIVE_CONTENT_GUIDE_TOC) {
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
      aria-labelledby="sensitive-content-guide-title"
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
          <span>Güvenlik ve esenlik</span>
          <span aria-hidden="true">/</span>
          <span className="text-zinc-200 truncate">Hassas içerikleri azalt</span>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-[#121215] px-3.5 text-[12.5px] font-medium text-zinc-100 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />
            <span>Güvenlik ve esenliğe dön</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Hassas içerikleri azalt rehberini kapat"
            className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors shrink-0"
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
            {SENSITIVE_CONTENT_GUIDE_TOC.map((item) => (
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
        className="flex-1 overflow-y-auto scroll-smooth"
      >
        <div className="mx-auto max-w-[1040px] px-5 py-10 sm:px-10 lg:grid lg:grid-cols-[minmax(0,1fr)_240px] lg:gap-12">
          <article className="min-w-0 max-w-[700px]">
            {/* Unboxed Editorial Metadata */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-zinc-400">
              <span>Vexa Yardım Merkezi</span>
              <span aria-hidden="true">·</span>
              <span>Güncellendi: Aralık 2026</span>
              <span aria-hidden="true">·</span>
              <span>Güvenlik ve Esenlik</span>
            </div>

            <h1
              id="sensitive-content-guide-title"
              className="mt-3 text-[28px] sm:text-[34px] font-semibold tracking-tight text-white leading-[1.15]"
            >
              Vexa&apos;de Hassas İçerikleri Azaltma
            </h1>

            <p className="mt-4 text-[15px] leading-[1.7] text-zinc-300">
              <strong className="font-semibold text-white">Hassas içerikleri azalt</strong> özelliği,
              Vexa yanıtlarında açık, grafik veya yaş açısından hassas olabilecek
              içerikleri sınırlamak için ek güvenlik önlemleri uygulayan bir koruma ayarıdır.
            </p>

            {/* Live interactive setting card */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0D0D10] p-4 sm:p-5">
              <div className="flex items-start gap-3 min-w-0">
                <ShieldCheck
                  className="mt-0.5 h-5 w-5 shrink-0 text-sky-400"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="text-[13.5px] font-semibold text-white">
                    Mevcut hesap durumun:{' '}
                    <span
                      className={
                        reduceSensitiveContent ? 'text-sky-400' : 'text-zinc-300'
                      }
                    >
                      {reduceSensitiveContent ? 'Etkin' : 'Devre dışı'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[12.5px] leading-relaxed text-zinc-400">
                    {reduceSensitiveContent
                      ? 'Yeni mesajlarında hassas konular için ek güvenlik filtreleri devrede.'
                      : 'Standart güvenlik önlemleri aktif; istersen ek hassas içerik korumasını şimdi açabilirsin.'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={reduceSensitiveContent}
                aria-label="Hassas içerikleri azalt durumunu değiştir"
                onClick={() =>
                  onToggleReduceSensitiveContent(!reduceSensitiveContent)
                }
                className={`relative inline-flex h-[22px] w-10 shrink-0 items-center rounded-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] ${
                  reduceSensitiveContent ? 'bg-[#0285FF]' : 'bg-[#2C2C32]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-block h-[18px] w-[18px] rounded-full bg-white shadow transition-transform duration-150 ${
                    reduceSensitiveContent
                      ? 'translate-x-[20px]'
                      : 'translate-x-[2px]'
                  }`}
                />
              </button>
            </div>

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
                Bu seçenek etkinleştirildiğinde Vexa, hassas temalar içeren istemlere
                daha temkinli yaklaşır ve gerektiğinde yönlendirmeyi güvenli, bilgilendirici bir
                çerçeveye taşır. Hassas çıktılar alma olasılığını belirgin biçimde azaltır; ancak
                yapay zeka yanıtlarının bağlama bağlı doğası nedeniyle her durum için %100 kesin
                bir garanti vermez.
              </p>
            </section>

            {/* 2. Sınırlandırılan içerik kategorileri */}
            <section
              ref={(el) => {
                sectionRefs.current['sinirlandirilan-kategoriler'] = el;
              }}
              id="sinirlandirilan-kategoriler"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Sınırlandırılan içerik kategorileri
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Hassas içerikleri azalt açıkken model özellikle aşağıdaki alanlarda daha sıkı
                güvenlik korumaları uygular:
              </p>

              <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-[#0A0A0C]">
                <div className="hidden sm:grid sm:grid-cols-[1.2fr_0.8fr_2fr] gap-3 border-b border-white/[0.08] bg-[#121216] px-4 py-3 text-[11.5px] font-medium uppercase tracking-wider text-zinc-400">
                  <div>Kategori</div>
                  <div>Koruma durumu</div>
                  <div>Kapsam</div>
                </div>
                <div className="divide-y divide-white/[0.08]">
                  {SENSITIVE_CONTENT_CATEGORIES.map((category) => (
                    <div
                      key={category.id}
                      className="grid grid-cols-1 gap-2 px-4 py-3.5 sm:grid-cols-[1.2fr_0.8fr_2fr] sm:gap-3"
                    >
                      <div className="text-[13px] font-medium text-white">
                        {category.title}
                      </div>
                      <div className="text-[12.5px] font-medium text-sky-300">
                        {category.scopeLabel}
                      </div>
                      <div className="text-[12.5px] leading-relaxed text-zinc-400">
                        {category.description}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 3. Ayar nasıl açılır veya kapatılır? */}
            <section
              ref={(el) => {
                sectionRefs.current['ayar-yonetimi'] = el;
              }}
              id="ayar-yonetimi"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Ayar nasıl açılır veya kapatılır?
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Tercihini kontrol etmek veya güncellemek için şu adımları izle:
              </p>
              <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-[14.5px] leading-relaxed text-zinc-300">
                <li>
                  Vexa sol alt menüsünden{' '}
                  <strong className="text-white">Ayarlar</strong> ekranını aç.
                </li>
                <li>
                  Hesap grubu altındaki{' '}
                  <strong className="text-white">Güvenlik ve esenlik</strong> bölümünü seç.
                </li>
                <li>
                  <strong className="text-white">Hassas içerikleri azalt</strong> anahtarını aç
                  veya kapat.
                </li>
              </ol>
              <p className="mt-4 text-[13.5px] leading-relaxed text-zinc-400">
                Yaptığın değişiklik kısa bir süre içinde etkinleşir ve yeni sohbetlerle birlikte
                sonrasında göndereceğin istemlere uygulanır.
              </p>
            </section>

            {/* 4. Genç hesapları ve Ebeveyn denetimleri */}
            <section
              ref={(el) => {
                sectionRefs.current['genc-hesaplari-ebeveyn'] = el;
              }}
              id="genc-hesaplari-ebeveyn"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Genç hesapları ve Ebeveyn denetimleri
              </h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-[#0D0D10] p-4">
                  <h3 className="text-[13.5px] font-semibold text-white">
                    18 yaş altı genç hesapları
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">
                    18 yaşın altında olduğu belirlenen veya tahmin edilen hesaplarda Hassas
                    içerikleri azalt varsayılan olarak etkindir ve kullanıcı tarafından kapatılamaz.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#0D0D10] p-4">
                  <h3 className="text-[13.5px] font-semibold text-white">
                    Ebeveyn ve vasi denetimi
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">
                    Ebeveyn denetimleri üzerinden bağlanan ebeveynler, genç hesabının güvenlik
                    ayarlarını görüntüleyebilir ve bölgesel kurallar ölçüsünde düzenleyebilir.
                  </p>
                </div>
              </div>
              <p className="mt-4 text-[13.5px] leading-relaxed text-zinc-400">
                Yetişkin bir kullanıcının hesabı yaş tahmini tarafından yanlışlıkla genç kapsamına
                alınırsa, Hesap ayarlarındaki yaş doğrulama adımı tamamlanarak yetişkin tercihleri
                geri açılabilir.
              </p>
            </section>

            {/* 5. Sık sorulan sorular */}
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
                {SENSITIVE_CONTENT_FAQS.map((faq) => {
                  const isOpen = openFaqIds.includes(faq.id);
                  return (
                    <div key={faq.id}>
                      <button
                        type="button"
                        onClick={() => toggleFaq(faq.id)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left text-[13.5px] font-medium text-white hover:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF]"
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
                  <span>Güvenlik ve esenliğe dön</span>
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
                {SENSITIVE_CONTENT_GUIDE_TOC.map((item) => {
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
