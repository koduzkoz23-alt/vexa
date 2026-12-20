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
  PARENTAL_CONTROL_CAPABILITIES,
  PARENTAL_GUIDE_FAQS,
  PARENTAL_GUIDE_TOC,
} from '../lib/parentalControls.ts';
import { BrandEmblem } from './Sidebar.tsx';

interface ParentalControlsGuideModalProps {
  onStartInvite: () => void;
  onClose: () => void;
}

export function ParentalControlsGuideModal({
  onStartInvite,
  onClose,
}: ParentalControlsGuideModalProps) {
  const [activeSectionId, setActiveSectionId] = useState<string>('genel-bakis');
  const [openFaqIds, setOpenFaqIds] = useState<string[]>(['faq-how-many-links']);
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
    let current = PARENTAL_GUIDE_TOC[0].id;
    for (const item of PARENTAL_GUIDE_TOC) {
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
      aria-labelledby="parental-guide-title"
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
          <span className="text-zinc-200 truncate">Ebeveyn denetimleri</span>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-[#121215] px-3.5 text-[12.5px] font-medium text-zinc-100 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />
            <span>Ebeveyn denetimlerine dön</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Ebeveyn denetimleri rehberini kapat"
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
            {PARENTAL_GUIDE_TOC.map((item) => (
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
        className="flex-1 overflow-y-auto scroll-smooth"
      >
        <div className="mx-auto max-w-[1040px] px-5 py-10 sm:px-10 lg:grid lg:grid-cols-[minmax(0,1fr)_240px] lg:gap-12">
          <article className="min-w-0 max-w-[700px]">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-zinc-400">
              <span>Vexa Yardım Merkezi</span>
              <span aria-hidden="true">·</span>
              <span>Güncellendi: Aralık 2026</span>
              <span aria-hidden="true">·</span>
              <span>Aile Güvenliği</span>
            </div>

            <h1
              id="parental-guide-title"
              className="mt-3 text-[28px] sm:text-[34px] font-semibold tracking-tight text-white leading-[1.15]"
            >
              Vexa&apos;de Ebeveyn Denetimlerini Yönetme
            </h1>

            <p className="mt-4 text-[15px] leading-[1.7] text-zinc-300">
              <strong className="font-semibold text-white">
                Ebeveyn denetimleri
              </strong>
              , ebeveyn veya yasal vasilerin genç aile üyelerinin Vexa
              hesaplarını kendi hesaplarına bağlayarak yaşa uygun güvenlik önlemleri
              eklemesine, sessiz saatler/süre sınırları belirlemesine ve özellik
              erişimini düzenlemesine olanak tanır.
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
                Hesap bağlama işlemini hem ebeveyn hem de genç kullanıcı
                başlatabilir. Bir ebeveyn birden fazla genç hesabına bağlanabilir;
                ancak her genç hesabı aynı anda yalnızca tek bir ebeveyn veya vasi
                hesabına bağlı olabilir.
              </p>
              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartInvite();
                  }}
                  className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-4 text-[13px] font-semibold text-black hover:bg-zinc-200 transition-colors"
                >
                  <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Aile üyesi davet et</span>
                </button>
              </div>
            </section>

            {/* 2. Hesapları bağlama adımları */}
            <section
              ref={(el) => {
                sectionRefs.current['hesaplari-baglama'] = el;
              }}
              id="hesaplari-baglama"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Hesapları bağlama adımları
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-[#0D0D10] p-4 space-y-2">
                  <h3 className="text-[14px] font-semibold text-white">
                    Ebeveyn veya Vasi tarafından davet
                  </h3>
                  <ol className="list-decimal space-y-1.5 pl-4 text-[13px] leading-relaxed text-zinc-300">
                    <li>Ayarlar → Ebeveyn denetimleri yolunu aç.</li>
                    <li>
                      <strong className="text-white">+ Aile üyesi ekle</strong>{' '}
                      düğmesine tıkla.
                    </li>
                    <li>
                      E-posta adresi veya ülke kodlu telefon numarasını gir, rolü{' '}
                      <strong className="text-white">Çocuğum</strong> seç.
                    </li>
                    <li>
                      <strong className="text-white">Gönder</strong> düğmesine bas;
                      genç onayladığında kontroller açılır.
                    </li>
                  </ol>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#0D0D10] p-4 space-y-2">
                  <h3 className="text-[14px] font-semibold text-white">
                    Genç kullanıcı tarafından davet
                  </h3>
                  <ol className="list-decimal space-y-1.5 pl-4 text-[13px] leading-relaxed text-zinc-300">
                    <li>Ayarlar → Ebeveyn denetimleri ekranına git.</li>
                    <li>
                      <strong className="text-white">+ Aile üyesi ekle</strong>{' '}
                      seçeneğini aç.
                    </li>
                    <li>
                      Ebeveyninin e-posta veya telefon bilgisini gir, rolü{' '}
                      <strong className="text-white">Ebeveynim veya vasim</strong>{' '}
                      seç.
                    </li>
                    <li>
                      Kabul edildiğinde hangi koruma ayarlarının etkin olduğunu
                      görebilirsin.
                    </li>
                  </ol>
                </div>
              </div>
            </section>

            {/* 3. Yönetilebilen ayarlar ve sınırlar */}
            <section
              ref={(el) => {
                sectionRefs.current['yonetilebilen-ayarlar'] = el;
              }}
              id="yonetilebilen-ayarlar"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Yönetilebilen ayarlar ve sınırlar
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Bağlantı onaylandıktan sonra ebeveynlerin yönetebileceği güvenlik
                araçları ve erişim sınırları aşağıdaki gibidir:
              </p>

              <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-[#0A0A0C]">
                <div className="hidden sm:grid sm:grid-cols-[1.2fr_0.8fr_2fr] gap-3 border-b border-white/[0.08] bg-[#121216] px-4 py-3 text-[11.5px] font-medium uppercase tracking-wider text-zinc-400">
                  <div>Özellik / Alan</div>
                  <div>Erişim</div>
                  <div>Açıklama</div>
                </div>
                <div className="divide-y divide-white/[0.08]">
                  {PARENTAL_CONTROL_CAPABILITIES.map((cap) => (
                    <div
                      key={cap.id}
                      className="grid grid-cols-1 gap-2 px-4 py-3.5 sm:grid-cols-[1.2fr_0.8fr_2fr] sm:gap-3"
                    >
                      <div className="text-[13px] font-medium text-white">
                        {cap.title}
                      </div>
                      <div
                        className={`text-[12.5px] font-medium ${
                          cap.isManaged ? 'text-sky-300' : 'text-emerald-300'
                        }`}
                      >
                        {cap.accessLabel}
                      </div>
                      <div className="text-[12.5px] leading-relaxed text-zinc-400">
                        {cap.description}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 4. Gizlilik ve sohbet mahremiyeti */}
            <section
              ref={(el) => {
                sectionRefs.current['sohbet-mahremiyeti'] = el;
              }}
              id="sohbet-mahremiyeti"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Gizlilik ve sohbet mahremiyeti
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Hesapların bağlanması ebeveyn veya vasilere gencin özel
                sohbetlerini, soru geçmişini ya da gerçek zamanlı konuşma
                dökümlerini görme yetkisi vermez. Yalnızca kendine zarar verme gibi
                nadir ve ciddi güvenlik riskleri tespit edilirse ebeveyne
                bilgilendirme yapılabilir.
              </p>
            </section>

            {/* 5. Davet sorunlarını giderme */}
            <section
              ref={(el) => {
                sectionRefs.current['davet-sorunlari'] = el;
              }}
              id="davet-sorunlari"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Davet sorunlarını giderme
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Davet bağlantısına tıklandığında kabul ekranı doğrudan açılmıyorsa,
                davetin gönderildiği e-posta adresi veya telefon numarasıyla
                ilişkili kişisel Vexa hesabınıza web üzerinden oturum açıp{' '}
                <strong className="text-white">
                  Ayarlar → Ebeveyn denetimleri
                </strong>{' '}
                ekranındaki bekleyen daveti onaylayabilirsiniz.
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
                {PARENTAL_GUIDE_FAQS.map((faq) => {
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
                  <span>Ebeveyn denetimlerine dön</span>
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
                {PARENTAL_GUIDE_TOC.map((item) => {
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
