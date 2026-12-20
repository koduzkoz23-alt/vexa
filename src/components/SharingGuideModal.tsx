import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, Trash2, ThumbsDown, ThumbsUp, X } from 'lucide-react';
import type { SharedChatLink } from '../lib/dataControls.ts';
import {
  SHARING_GUIDE_FAQS,
  SHARING_GUIDE_TOC,
  SHARING_INCLUSION_SPECS,
} from '../lib/sharingGuide.ts';
import { BrandEmblem } from './Sidebar.tsx';

interface SharingGuideModalProps {
  sharedLinks: SharedChatLink[];
  onRevokeShareLink: (id: string) => void;
  onClose: () => void;
}

export function SharingGuideModal({
  sharedLinks,
  onRevokeShareLink,
  onClose,
}: SharingGuideModalProps) {
  const [activeSectionId, setActiveSectionId] = useState<string>('genel-bakis');
  const [openFaqIds, setOpenFaqIds] = useState<string[]>(['faq-original-safe']);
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
    let current = SHARING_GUIDE_TOC[0].id;
    for (const item of SHARING_GUIDE_TOC) {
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
      aria-labelledby="sharing-guide-title"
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
          <span>Veri ve Gizlilik</span>
          <span aria-hidden="true">/</span>
          <span className="text-zinc-200 truncate">Paylaşılan bağlantılar</span>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-[#121215] px-3.5 text-[12.5px] font-medium text-zinc-100 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />
            <span>Bağlantılara dön</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Paylaşılan bağlantılar rehberini kapat"
            className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors shrink-0"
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
            {SHARING_GUIDE_TOC.map((item) => (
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
              <span>Paylaşım ve Gizlilik</span>
            </div>

            <h1
              id="sharing-guide-title"
              className="mt-3 text-[28px] sm:text-[34px] font-semibold tracking-tight text-white leading-[1.15]"
            >
              Vexa&apos;de Sohbetleri ve Zamanlanmış Görevleri Paylaşma
            </h1>

            <p className="mt-4 text-[15px] leading-[1.7] text-zinc-300">
              Paylaşılan bağlantılar; Vexa içindeki bir sohbeti, tekil bir yanıtı,
              görseli veya uygun bir zamanlanmış görevi başkalarıyla görüntülenebilir bir bağlantı
              üzerinden paylaşmana olanak tanır. Bağlantılar hesabına erişim vermez; ancak bağlantıya
              sahip kişiler paylaşılan içeriği görebilir.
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
                Bir sohbeti veya görevi paylaştığında, o anki içeriği yansıtan benzersiz bir bağlantı
                oluşturulur. Bağlantıyı paylaşmadan önce metinde kişisel bilgi, iletişim detayı veya
                gizli veri bulunmadığını gözden geçirmen önerilir.
              </p>
            </section>

            {/* 2. Sohbet ve yanıt paylaşma */}
            <section
              ref={(el) => {
                sectionRefs.current['sohbet-paylasimi'] = el;
              }}
              id="sohbet-paylasimi"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Sohbet ve yanıt paylaşma
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Paylaşım seçeneklerine bağlı olarak sohbet geçmişinin tamamını veya yalnızca tek bir
                asistan yanıtını paylaşabilirsin:
              </p>
              <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-[14.5px] leading-relaxed text-zinc-300">
                <li>Paylaşmak istediğin sohbeti veya ilgili mesajı aç.</li>
                <li>
                  <strong className="text-white">Paylaş</strong> seçeneğine dokunarak paylaşılan
                  içeriği ve alıcı kapsamını gözden geçir.
                </li>
                <li>
                  <strong className="text-white">Bağlantı oluştur</strong> veya{' '}
                  <strong className="text-white">Bağlantıyı kopyala</strong> düğmesiyle oluşturulan
                  adresi alıcıya gönder.
                </li>
              </ol>
            </section>

            {/* 3. Zamanlanmış görevleri paylaşma */}
            <section
              ref={(el) => {
                sectionRefs.current['zamanlanmis-gorevler'] = el;
              }}
              id="zamanlanmis-gorevler"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Zamanlanmış görevleri paylaşma
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Aktif veya duraklatılmış zamanlanmış görevler için paylaşım bağlantısı oluşturabilirsin.
                Tamamlanmış görevler veya yalnızca yerel cihazda çalışan görevler için yeni paylaşım
                bağlantısı üretilemez.
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-[#0D0D10] p-4">
                  <h3 className="text-[13.5px] font-semibold text-white">Aktarılan yapı</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">
                    Görev başlığı, tam yönerge metni, tekrar zamanlaması ve özgün saat dilimi
                    alıcının kullanabilmesi için paylaşılır.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#0D0D10] p-4">
                  <h3 className="text-[13.5px] font-semibold text-white">Alıcı gereksinimleri</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">
                    Alıcı görevi kendi hesabıyla zamanlar ve varsa bağlı uygulama izinlerini kendi
                    hesabı üzerinden onaylar.
                  </p>
                </div>
              </div>
            </section>

            {/* 4. Bağlantıya neler dahildir? */}
            <section
              ref={(el) => {
                sectionRefs.current['neler-dahil'] = el;
              }}
              id="neler-dahil"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Bağlantıya neler dahildir?
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Paylaşılan bağlantılar yalnızca seçili içeriğin o anki kopyasını veya görev
                şablonunu gösterir; hesabındaki özel verileri dışarıya açmaz.
              </p>

              <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-[#0A0A0C]">
                <div className="hidden sm:grid sm:grid-cols-[1.2fr_0.9fr_2fr] gap-3 border-b border-white/[0.08] bg-[#121216] px-4 py-3 text-[11.5px] font-medium uppercase tracking-wider text-zinc-400">
                  <div>İçerik türü</div>
                  <div>Durum</div>
                  <div>Açıklama</div>
                </div>
                <div className="divide-y divide-white/[0.08]">
                  {SHARING_INCLUSION_SPECS.map((spec) => (
                    <div
                      key={spec.id}
                      className="grid grid-cols-1 gap-2 px-4 py-3.5 sm:grid-cols-[1.2fr_0.9fr_2fr] sm:gap-3"
                    >
                      <div className="text-[13px] font-medium text-white">{spec.contentType}</div>
                      <div
                        className={`text-[12.5px] font-medium ${
                          spec.isIncluded ? 'text-sky-300' : 'text-emerald-300'
                        }`}
                      >
                        {spec.includedLabel}
                      </div>
                      <div className="text-[12.5px] leading-relaxed text-zinc-400">
                        {spec.description}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 5. Bağlantıları yönetme ve silme */}
            <section
              ref={(el) => {
                sectionRefs.current['yonetim-ve-silme'] = el;
              }}
              id="yonetim-ve-silme"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Bağlantıları yönetme ve silme
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Paylaşılan bir bağlantıyı sildiğinde, bağlantıya sahip kişilerin o içeriği
                görüntülemesi engellenir. Orijinal sohbetin veya zamanlanmış görevin hesabında
                silinmez.
              </p>

              <div className="mt-5 rounded-2xl border border-white/10 bg-[#0D0D10] p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-[14px] font-semibold text-white">
                    Aktif paylaşılan bağlantıların
                  </h3>
                  <span className="text-[12px] text-zinc-400">
                    {sharedLinks.length === 0
                      ? 'Aktif bağlantı yok'
                      : `${sharedLinks.length} aktif bağlantı`}
                  </span>
                </div>

                {sharedLinks.length === 0 ? (
                  <p className="mt-2 text-[13px] text-zinc-400">
                    Şu anda Paylaşılan bağlantılar listende açık bir bağlantı bulunmuyor.
                  </p>
                ) : (
                  <div className="mt-3 divide-y divide-white/[0.08] border-t border-white/[0.08]">
                    {sharedLinks.map((link) => (
                      <div
                        key={link.id}
                        className="flex items-center justify-between gap-3 py-3"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-[13px] font-medium text-white">
                            {link.title}
                          </div>
                          <div className="truncate text-[11.5px] text-zinc-500">{link.url}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRevokeShareLink(link.id)}
                          aria-label={`${link.title} bağlantısını kaldır`}
                          className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full border border-white/15 px-2.5 text-[11.5px] text-zinc-300 hover:bg-rose-500/15 hover:text-rose-300 transition-colors"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          <span>Kaldır</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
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
                {SHARING_GUIDE_FAQS.map((faq) => {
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

              {/* Feedback & Footer Return CTA */}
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
                  <span>Bağlantılara dön</span>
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
                {SHARING_GUIDE_TOC.map((item) => {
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
