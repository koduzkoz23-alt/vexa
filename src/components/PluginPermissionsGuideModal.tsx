import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, ChevronDown, ThumbsDown, ThumbsUp, X } from 'lucide-react';
import {
  PERMISSION_GUIDE_FAQS,
  PERMISSION_GUIDE_TOC,
  PERMISSION_OPTION_DETAILS,
} from '../lib/pluginPermissionsGuide.ts';
import type { PluginPermissionPolicy } from '../lib/settingsCatalog.ts';
import { BrandEmblem } from './Sidebar.tsx';

interface PluginPermissionsGuideModalProps {
  currentPolicy: PluginPermissionPolicy;
  onSelectPolicy: (policy: PluginPermissionPolicy) => void;
  onClose: () => void;
}

export function PluginPermissionsGuideModal({
  currentPolicy,
  onSelectPolicy,
  onClose,
}: PluginPermissionsGuideModalProps) {
  const [activeSectionId, setActiveSectionId] = useState<string>('genel-bakis');
  const [openFaqIds, setOpenFaqIds] = useState<string[]>(['faq-allow-all']);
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
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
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
    let current = PERMISSION_GUIDE_TOC[0].id;
    for (const item of PERMISSION_GUIDE_TOC) {
      const el = sectionRefs.current[item.id];
      if (!el) continue;
      const offsetTop = el.getBoundingClientRect().top - containerTop;
      if (offsetTop <= 140) {
        current = item.id;
      }
    }
    setActiveSectionId(current);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="permissions-guide-title"
      className="fixed inset-0 z-50 flex flex-col bg-[#000000] text-zinc-100"
    >
      {/* Top Help Center Navigation Bar (3 clean zones) */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-6 border-b border-white/[0.08] bg-[#000000] px-4 sm:px-8">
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
          <span>Eklentiler</span>
          <span aria-hidden="true">/</span>
          <span className="text-zinc-200 truncate">Eklenti izinlerini yönetme</span>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-[#121215] px-3.5 text-[12.5px] font-medium text-zinc-100 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />
            <span>Ayarlara dön</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yardım rehberini kapat"
            className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Mobile Table of Contents Disclosure */}
      <div className="lg:hidden border-b border-white/[0.08] bg-[#070709] px-4 py-2.5">
        <button
          type="button"
          onClick={() => setMobileTocOpen((prev) => !prev)}
          aria-expanded={mobileTocOpen}
          className="flex w-full items-center justify-between text-left text-[12.5px] font-medium text-zinc-200"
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
          <ul className="mt-2 space-y-1 border-t border-white/[0.06] pt-2">
            {PERMISSION_GUIDE_TOC.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className={`block w-full py-1 text-left text-[12.5px] ${
                    activeSectionId === item.id
                      ? 'font-medium text-white'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Main Editorial Content + Sticky Right Table of Contents */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-5 py-8 sm:px-10 sm:py-12"
      >
        <div className="mx-auto max-w-5xl lg:grid lg:grid-cols-[minmax(0,1fr)_220px] lg:gap-14">
          {/* Article Column */}
          <article className="min-w-0 max-w-[700px]">
            {/* Unboxed Metadata Kicker */}
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-zinc-400">
              <span>Eklentiler ve Entegrasyonlar</span>
              <span aria-hidden="true">·</span>
              <span>Güvenlik ve Onay Politikaları</span>
              <span aria-hidden="true">·</span>
              <span>Vexa</span>
            </div>

            <h1
              id="permissions-guide-title"
              className="mt-3 text-2xl sm:text-[32px] font-semibold leading-tight tracking-tight text-white text-balance"
            >
              Vexa’da eklenti izinlerini yönetme
            </h1>

            <p className="mt-3 text-[15px] leading-relaxed text-zinc-300">
              Bağlı hesapların ve harici eklentilerin verilerine ne zaman erişebileceğini, ne
              zaman senden onay isteyeceğini ve hangi eylemleri gerçekleştirebileceğini yönet.
            </p>

            {/* Quick Section Jump Strip (Clean text links) */}
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-white/[0.08] py-3.5 text-[12.5px]">
              <span className="text-zinc-500">Hızlı erişim:</span>
              <button
                type="button"
                onClick={() => scrollToSection('izin-seceneklerini-anlama')}
                className="font-medium text-zinc-200 underline underline-offset-4 hover:text-white transition-colors"
              >
                İzin seçeneklerini anlama
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('varsayilan-izinler')}
                className="text-zinc-300 hover:text-white hover:underline underline-offset-4 transition-colors"
              >
                Varsayılan izinleri ayarlama
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('calisma-alani')}
                className="text-zinc-300 hover:text-white hover:underline underline-offset-4 transition-colors"
              >
                Çalışma alanı politikaları
              </button>
            </div>

            {/* Section 1: Genel bakış */}
            <section
              id="genel-bakis"
              ref={(el) => {
                sectionRefs.current['genel-bakis'] = el;
              }}
              className="scroll-mt-8 pt-8"
            >
              <h2 className="text-[19px] font-semibold tracking-tight text-white">
                Genel bakış
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Eklenti izinleri, Vexa’ın bağlı bir harici hesaptan bilgi okuyacağı veya
                senin adına bir eylem gerçekleştireceği durumlarda nasıl davranacağını belirler.
                Okuma ve yazma araçları üzerindeki onay kurallarını ihtiyacına göre sıkılaştırabilir
                ya da düşük riskli adımları hızlandırabilirsin.
              </p>
              <div className="mt-4 rounded-xl border border-white/10 bg-[#0A0A0D] px-4 py-3.5 text-[13.5px] leading-relaxed text-zinc-300">
                <strong className="font-medium text-white">Önemli not:</strong> İzin ayarları,
                bir eklenti hesabı bağlandıktan sonra o entegrasyonun sohbet içinde nasıl
                kullanılacağını denetler. Tek başına hesap bağlantısı kurmaz, harici servisteki
                mevcut erişim haklarını genişletmez ve çalışma alanı yöneticilerinin belirlediği
                güvenlik politikalarını geçersiz kılmaz.
              </div>
            </section>

            {/* Section 2: Varsayılan izinleri ayarlama */}
            <section
              id="varsayilan-izinler"
              ref={(el) => {
                sectionRefs.current['varsayilan-izinler'] = el;
              }}
              className="scroll-mt-8 border-t border-white/[0.08] mt-9 pt-8"
            >
              <h2 className="text-[19px] font-semibold tracking-tight text-white">
                Varsayılan izinleri ayarlama
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Henüz tekil bir geçersiz kılma uygulanmamış tüm bağlı eklentiler için genel onay
                davranışını tek yerden belirleyebilirsin:
              </p>

              <ol className="mt-4 space-y-2.5 pl-5 list-decimal text-[14px] leading-relaxed text-zinc-300">
                <li>
                  Sol alttaki hesap menüsünden veya <strong className="text-white">Eklentiler</strong>{' '}
                  sayfasındaki <strong className="text-white">Yönet</strong> düğmesinden{' '}
                  <strong className="text-white">Ayarlar</strong> ekranını aç.
                </li>
                <li>
                  Sol menüdeki <strong className="text-white">Entegrasyonlar</strong> başlığı
                  altından <strong className="text-white">Eklentiler</strong> sekmesini seç.
                </li>
                <li>
                  <strong className="text-white">Varsayılan izin</strong> satırındaki açılır
                  menüye tıkla ve tercih ettiğin politikayı seç.
                </li>
              </ol>

              {/* Live Interactive Policy Selector synced with App Settings */}
              <div className="mt-6 rounded-xl border border-white/10 bg-[#0A0A0D] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
                  <div>
                    <div className="text-[13px] font-medium text-white">
                      Etkin varsayılan izin tercihin
                    </div>
                    <div className="text-[12px] text-zinc-400">
                      Buradan yaptığın seçim Ayarlar → Eklentiler ekranına anında yansır.
                    </div>
                  </div>
                </div>
                <div className="mt-2 divide-y divide-white/[0.06]">
                  {PERMISSION_OPTION_DETAILS.filter((item) => item.availableInDefaultMenu).map(
                    (option) => {
                      const policyId = option.id as PluginPermissionPolicy;
                      const isActive = currentPolicy === policyId;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => onSelectPolicy(policyId)}
                          aria-pressed={isActive}
                          className={`flex w-full items-start justify-between gap-3 py-2.5 px-2.5 text-left rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                            isActive ? 'bg-white/[0.06]' : 'hover:bg-white/[0.03]'
                          }`}
                        >
                          <div>
                            <div className="text-[13px] font-medium text-white">
                              {option.title}
                            </div>
                            <div className="mt-0.5 text-[12px] text-zinc-400">
                              {option.shortDesc}
                            </div>
                          </div>
                          {isActive && (
                            <Check
                              className="mt-0.5 h-4 w-4 shrink-0 text-white"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>
            </section>

            {/* Section 3: İzin seçeneklerini anlama (#understand-permission-options equivalent) */}
            <section
              id="izin-seceneklerini-anlama"
              ref={(el) => {
                sectionRefs.current['izin-seceneklerini-anlama'] = el;
              }}
              className="scroll-mt-8 border-t border-white/[0.08] mt-9 pt-8"
            >
              <h2 className="text-[19px] font-semibold tracking-tight text-white">
                İzin seçeneklerini anlama
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Hesabına, seçtiğin eklentiye ve çalışma alanı politikalarına bağlı olarak şu izin
                düzeyleriyle karşılaşabilirsin:
              </p>

              {/* Detailed List of All 4 Options */}
              <div className="mt-5 divide-y divide-white/[0.08] border-y border-white/[0.08]">
                {PERMISSION_OPTION_DETAILS.map((option) => (
                  <div key={option.id} className="py-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-[15px] font-semibold text-white">{option.title}</h3>
                      <span className="text-[12px] text-zinc-400">
                        {option.availableInDefaultMenu
                          ? 'Varsayılan izin menüsünde kullanılabilir'
                          : 'Yalnızca eklenti bazlı sunulabilir'}
                      </span>
                    </div>
                    <p className="mt-1 text-[12.5px] text-zinc-400 italic">{option.shortDesc}</p>
                    <p className="mt-2 text-[14px] leading-[1.65] text-zinc-300">
                      {option.detailedNotes}
                    </p>
                  </div>
                ))}
              </div>

              {/* Clean Comparison Matrix Table */}
              <div className="mt-7">
                <h3 className="text-[14px] font-semibold text-white">
                  Karşılaştırmalı izin özeti
                </h3>
                <div className="mt-3 overflow-x-auto rounded-xl border border-white/10">
                  <table className="w-full min-w-[540px] border-collapse text-left text-[12.5px]">
                    <thead>
                      <tr className="border-b border-white/10 bg-[#0A0A0D] text-zinc-300">
                        <th className="py-2.5 px-3.5 font-medium">İzin seçeneği</th>
                        <th className="py-2.5 px-3.5 font-medium">Okuma araçları</th>
                        <th className="py-2.5 px-3.5 font-medium">Değişiklik yapma</th>
                        <th className="py-2.5 px-3.5 font-medium">Hassas araçlar</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.07] text-zinc-300">
                      {PERMISSION_OPTION_DETAILS.map((row) => (
                        <tr key={row.id} className="hover:bg-white/[0.02]">
                          <td className="py-2.5 px-3.5 font-medium text-white">{row.title}</td>
                          <td className="py-2.5 px-3.5">{row.readAccess}</td>
                          <td className="py-2.5 px-3.5">{row.writeAccess}</td>
                          <td className="py-2.5 px-3.5">{row.sensitiveTools}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* Section 4: Eklenti bazlı izinler */}
            <section
              id="eklenti-bazli-izinler"
              ref={(el) => {
                sectionRefs.current['eklenti-bazli-izinler'] = el;
              }}
              className="scroll-mt-8 border-t border-white/[0.08] mt-9 pt-8"
            >
              <h2 className="text-[19px] font-semibold tracking-tight text-white">
                Eklenti bazlı izinler
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Her eklenti aynı düzeyde güven veya otomasyon gerektirmez. Örneğin belge okuyan bir
                araştırma eklentisi için <strong className="text-white">Düşük riskli araçlara izin ver</strong>{' '}
                kullanırken, e-posta gönderen veya kod deposu yöneten bir entegrasyon için{' '}
                <strong className="text-white">Her zaman sor</strong> kuralını uygulayabilirsin.
              </p>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Bir eklenti için özel ayar tanımladığında bu tercih, yalnızca o eklenti için genel{' '}
                <strong className="text-white">Varsayılan izin</strong> ayarını geçersiz kılar;
                ancak yönetilen çalışma alanı kurallarının dışına çıkamaz.
              </p>
            </section>

            {/* Section 5: Yönetilen çalışma alanları */}
            <section
              id="calisma-alani"
              ref={(el) => {
                sectionRefs.current['calisma-alani'] = el;
              }}
              className="scroll-mt-8 border-t border-white/[0.08] mt-9 pt-8"
            >
              <h2 className="text-[19px] font-semibold tracking-tight text-white">
                Yönetilen çalışma alanları
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Bir kurum, üniversite veya ekip çalışma alanı (Business / Kurumsal) içindeysen,
                kullanılabilir eklentiler ve izin tavanları çalışma alanı yöneticileri tarafından
                merkezi olarak yönetilebilir.
              </p>
              <ul className="mt-3 space-y-2 pl-5 list-disc text-[14px] leading-relaxed text-zinc-300">
                <li>Yöneticiler hangi eklentilerin kurulabileceğini veya bağlanabileceğini kısıtlayabilir.</li>
                <li>Kurumsal güvenlik politikası belirli araç türleri için zorunlu onay şartı getirebilir.</li>
                <li>Çalışma alanı politikası tarafından kapatılan seçenekler kişisel ayarlarda seçilemez.</li>
              </ul>
            </section>

            {/* Section 6: Sık sorulan sorular */}
            <section
              id="sss"
              ref={(el) => {
                sectionRefs.current['sss'] = el;
              }}
              className="scroll-mt-8 border-t border-white/[0.08] mt-9 pt-8"
            >
              <h2 className="text-[19px] font-semibold tracking-tight text-white">
                Sık sorulan sorular
              </h2>
              <div className="mt-4 divide-y divide-white/[0.08] border-y border-white/[0.08]">
                {PERMISSION_GUIDE_FAQS.map((faq) => {
                  const isOpen = openFaqIds.includes(faq.id);
                  return (
                    <div key={faq.id} className="py-3.5">
                      <button
                        type="button"
                        onClick={() => toggleFaq(faq.id)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 text-left text-[14px] font-medium text-white hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm"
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
                        <p className="mt-2.5 text-[13.5px] leading-relaxed text-zinc-300">
                          {faq.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Article Footer: Feedback & Return */}
            <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6 pb-8">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-[13px] text-zinc-400">Bu rehber yardımcı oldu mu?</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFeedbackVote('yes')}
                    aria-pressed={feedbackVote === 'yes'}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-medium transition-colors ${
                      feedbackVote === 'yes'
                        ? 'border-white bg-white text-black'
                        : 'border-white/15 text-zinc-300 hover:bg-white/[0.08]'
                    }`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Evet</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFeedbackVote('no')}
                    aria-pressed={feedbackVote === 'no'}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-medium transition-colors ${
                      feedbackVote === 'no'
                        ? 'border-white bg-white text-black'
                        : 'border-white/15 text-zinc-300 hover:bg-white/[0.08]'
                    }`}
                  >
                    <ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hayır</span>
                  </button>
                </div>
                {feedbackVote && (
                  <span className="text-[12px] text-zinc-400">
                    Geri bildiriminiz için teşekkürler.
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-4 text-[13px] font-semibold text-black hover:bg-zinc-200 transition-colors whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Eklenti ayarlarına dön</span>
              </button>
            </footer>
          </article>

          {/* Sticky Right Table of Contents ("Bu makalede") */}
          <aside aria-label="Makale içindekiler" className="hidden lg:block">
            <div className="sticky top-8 border-l border-white/[0.08] pl-4">
              <div className="text-[12px] font-semibold text-white">Bu makalede</div>
              <nav className="mt-3 space-y-1.5">
                {PERMISSION_GUIDE_TOC.map((item) => {
                  const isActive = activeSectionId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => scrollToSection(item.id)}
                      className={`block w-full text-left text-[12.5px] leading-snug py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm ${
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
