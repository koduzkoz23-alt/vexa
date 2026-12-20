import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ThumbsDown,
  ThumbsUp,
  UserPlus,
  X,
} from 'lucide-react';
import {
  TRUSTED_CONTACT_DISCLOSURES,
  TRUSTED_CONTACT_FAQS,
  TRUSTED_CONTACT_GUIDE_TOC,
} from '../lib/trustedContact.ts';
import { BrandEmblem } from './Sidebar.tsx';

interface TrustedContactGuideModalProps {
  hasContact: boolean;
  onStartAddContact: () => void;
  onClose: () => void;
}

export function TrustedContactGuideModal({
  hasContact,
  onStartAddContact,
  onClose,
}: TrustedContactGuideModalProps) {
  const [activeSectionId, setActiveSectionId] = useState<string>('genel-bakis');
  const [openFaqIds, setOpenFaqIds] = useState<string[]>(['faq-who-can-be']);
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
    let current = TRUSTED_CONTACT_GUIDE_TOC[0].id;
    for (const item of TRUSTED_CONTACT_GUIDE_TOC) {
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
      aria-labelledby="trusted-contact-guide-title"
      className="fixed inset-0 z-[70] flex flex-col bg-[#000000] text-zinc-100"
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
          <span>Hesap</span>
          <span aria-hidden="true">/</span>
          <span className="text-zinc-200 truncate">Güvenilir kişi</span>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-[#121215] px-3.5 text-[12.5px] font-medium text-zinc-100 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />
            <span>Güvenilir kişiye dön</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Güvenilir kişi rehberini kapat"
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
            {TRUSTED_CONTACT_GUIDE_TOC.map((item) => (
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
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-zinc-400">
              <span>Vexa Yardım Merkezi</span>
              <span aria-hidden="true">·</span>
              <span>Güncellendi: Aralık 2026</span>
              <span aria-hidden="true">·</span>
              <span>Hesap ve Güvenlik</span>
            </div>

            <h1
              id="trusted-contact-guide-title"
              className="mt-3 text-[28px] sm:text-[34px] font-semibold tracking-tight text-white leading-[1.15]"
            >
              Güvenilir Kişi Ekleme ve Yönetme
            </h1>

            <p className="mt-4 text-[15px] leading-[1.7] text-zinc-300">
              <strong className="font-semibold text-white">Güvenilir kişi</strong>,
              18 yaş ve üzeri bireysel Vexa kullanıcılarının güvendikleri bir
              yetişkini (arkadaş, aile üyesi veya yakın bir kişi) acil destek iletişim
              noktası olarak tanımlamasına olanak tanıyan isteğe bağlı bir güvenlik
              özelliğidir.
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
                Her şey bunaltıcı hale geldiğinde kendi başına yardım istemek zor
                olabilir. Otomatik güvenlik sistemleri ve uzman inceleme süreçleri
                Vexa sohbetlerinde kendine zarar verme veya intihar konusunda
                ciddi bir güvenlik endişesi algılarsa, seni tanıyan bu kişiye nasıl
                olduğunu sorması için bildirim gönderilebilir.
              </p>
              {!hasContact && (
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onStartAddContact();
                    }}
                    className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-4 text-[13px] font-semibold text-black hover:bg-zinc-200 transition-colors"
                  >
                    <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hemen güvenilir kişi ekle</span>
                  </button>
                </div>
              )}
            </section>

            {/* 2. Güvenilir kişi ekleme */}
            <section
              ref={(el) => {
                sectionRefs.current['kisi-ekleme-adimlari'] = el;
              }}
              id="kisi-ekleme-adimlari"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Güvenilir kişi ekleme
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Hesabına bir güvenilir kişi davet etmek için şu adımları izle:
              </p>
              <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-[14.5px] leading-relaxed text-zinc-300">
                <li>
                  <strong className="text-white">Ayarlar → Güvenilir kişi</strong>{' '}
                  bölümüne git ve <strong className="text-white">+ Kişi ekle</strong>{' '}
                  düğmesine tıkla.
                </li>
                <li>
                  Bilgilendirme penceresindeki koşulları inceledikten sonra{' '}
                  <strong className="text-white">Kişi ekle</strong> ile devam et.
                </li>
                <li>
                  Seçtiğin yetişkinin <strong className="text-white">Adını</strong>,
                  zorunlu <strong className="text-white">E-posta adresini</strong> ve
                  önerilen <strong className="text-white">Telefon numarasını</strong>{' '}
                  (isteğe bağlı) gir.
                </li>
                <li>
                  18 yaş ve bildirim onay kutusunu işaretleyip{' '}
                  <strong className="text-white">Değişiklikleri kaydet</strong>{' '}
                  seçeneğine bas.
                </li>
              </ol>
              <p className="mt-4 text-[13.5px] leading-relaxed text-zinc-400">
                Davet gönderildiğinde seçilen kişiye e-posta veya iletişim kanalından
                onay bağlantısı iletilir. Kişinin aktif güvenilir kişi olabilmesi için
                7 günlük (1 hafta) süre içinde daveti kabul etmesi gerekir.
              </p>
            </section>

            {/* 3. Bildirimlerde ne paylaşılır? */}
            <section
              ref={(el) => {
                sectionRefs.current['neler-paylasilir'] = el;
              }}
              id="neler-paylasilir"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Bildirimlerde ne paylaşılır?
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Gizliliğin ve sohbet mahremiyetin korunur. Bir bildirim tetiklendiğinde
                paylaşılan ve paylaşılmayan bilgiler aşağıdadır:
              </p>

              <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-[#0A0A0C]">
                <div className="hidden sm:grid sm:grid-cols-[1.2fr_0.8fr_2fr] gap-3 border-b border-white/[0.08] bg-[#121216] px-4 py-3 text-[11.5px] font-medium uppercase tracking-wider text-zinc-400">
                  <div>Bilgi türü</div>
                  <div>Durum</div>
                  <div>Açıklama</div>
                </div>
                <div className="divide-y divide-white/[0.08]">
                  {TRUSTED_CONTACT_DISCLOSURES.map((spec) => (
                    <div
                      key={spec.id}
                      className="grid grid-cols-1 gap-2 px-4 py-3.5 sm:grid-cols-[1.2fr_0.8fr_2fr] sm:gap-3"
                    >
                      <div className="text-[13px] font-medium text-white">
                        {spec.item}
                      </div>
                      <div
                        className={`text-[12.5px] font-medium ${
                          spec.isShared ? 'text-sky-300' : 'text-emerald-300'
                        }`}
                      >
                        {spec.sharedLabel}
                      </div>
                      <div className="text-[12.5px] leading-relaxed text-zinc-400">
                        {spec.description}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 4. Yönetme, değiştirme ve kaldırma */}
            <section
              ref={(el) => {
                sectionRefs.current['yonetme-ve-kaldirma'] = el;
              }}
              id="yonetme-ve-kaldirma"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Yönetme, değiştirme ve kaldırma
              </h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-[#0D0D10] p-4">
                  <h3 className="text-[13.5px] font-semibold text-white">
                    Hesap kapsamı
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">
                    Her uygun kişisel hesapta tek bir güvenilir kişi bulunabilir.
                    Paylaşımlı kurumsal çalışma alanlarında ve anlık ses modunda
                    kullanılamaz.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#0D0D10] p-4">
                  <h3 className="text-[13.5px] font-semibold text-white">
                    Dilediğin an güncelle
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">
                    Güvenilir kişinin bilgilerini düzenleyebilir, bekleyen bir daveti
                    yenileyebilir veya kaydı ayarlar ekranından anında kaldırabilirsin.
                  </p>
                </div>
              </div>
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
                {TRUSTED_CONTACT_FAQS.map((faq) => {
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
                  <span>Güvenilir kişiye dön</span>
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
                {TRUSTED_CONTACT_GUIDE_TOC.map((item) => {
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
