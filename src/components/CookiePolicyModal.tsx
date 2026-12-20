import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, X } from 'lucide-react';
import {
  COOKIE_CATEGORY_SPECS,
  COOKIE_POLICY_FAQS,
  COOKIE_POLICY_TOC,
} from '../lib/cookiePolicyGuide.ts';
import type { DataControlPreferences } from '../lib/dataControls.ts';
import { BrandEmblem } from './Sidebar.tsx';

interface CookiePolicyModalProps {
  prefs: DataControlPreferences;
  onUpdatePrefs: (next: DataControlPreferences) => void;
  onClose: () => void;
}

export function CookiePolicyModal({
  prefs,
  onUpdatePrefs,
  onClose,
}: CookiePolicyModalProps) {
  const [activeSectionId, setActiveSectionId] = useState<string>('genel-bakis');
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [openFaqIds, setOpenFaqIds] = useState<string[]>(['cookie-faq-change']);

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

  const handleScroll = () => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const containerTop = container.getBoundingClientRect().top;
    let current = COOKIE_POLICY_TOC[0].id;
    for (const item of COOKIE_POLICY_TOC) {
      const el = sectionRefs.current[item.id];
      if (!el) continue;
      if (el.getBoundingClientRect().top - containerTop <= 140) {
        current = item.id;
      }
    }
    setActiveSectionId(current);
  };

  const toggleFaq = (id: string) => {
    setOpenFaqIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const getCategoryEnabled = (
    id: (typeof COOKIE_CATEGORY_SPECS)[number]['id']
  ): boolean => {
    switch (id) {
      case 'strictly_necessary':
        return true;
      case 'analytics':
        return prefs.cookiesAnalytics;
      case 'marketing_measurement':
        return prefs.marketingMeasurement;
      case 'personalized_marketing':
        return prefs.personalizedMarketing;
    }
  };

  const toggleCategory = (id: (typeof COOKIE_CATEGORY_SPECS)[number]['id']) => {
    switch (id) {
      case 'strictly_necessary':
        return;
      case 'analytics':
        onUpdatePrefs({ ...prefs, cookiesAnalytics: !prefs.cookiesAnalytics });
        return;
      case 'marketing_measurement':
        onUpdatePrefs({ ...prefs, marketingMeasurement: !prefs.marketingMeasurement });
        return;
      case 'personalized_marketing':
        onUpdatePrefs({ ...prefs, personalizedMarketing: !prefs.personalizedMarketing });
        return;
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cookie-policy-title"
      className="fixed inset-0 z-[60] flex flex-col bg-[#000000] text-zinc-100"
    >
      {/* Top 3-zone Policy Header */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-white/[0.08] bg-[#000000] px-4 sm:px-8">
        <div className="flex items-center gap-2.5 min-w-0">
          <BrandEmblem sizeClass="h-5 w-5" />
          <span className="truncate text-[13.5px] font-medium tracking-tight text-white whitespace-nowrap">
            <span className="sm:hidden">Politikalar</span>
            <span className="hidden sm:inline">Vexa Politikalar</span>
          </span>
        </div>

        <nav
          aria-label="Politika konumu"
          className="hidden md:flex items-center gap-2 text-[12.5px] text-zinc-400 truncate"
        >
          <span>Gizlilik ve Politikalar</span>
          <span aria-hidden="true">/</span>
          <span className="text-zinc-200 truncate">Çerez Politikası</span>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-[#121215] px-3.5 text-[12.5px] font-medium text-zinc-100 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />
            <span>Çerez tercihlerine dön</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Çerez politikasını kapat"
            className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Mobile Table of Contents */}
      <div className="lg:hidden border-b border-white/[0.08] bg-[#070709] px-4 py-2.5">
        <button
          type="button"
          onClick={() => setMobileTocOpen((prev) => !prev)}
          aria-expanded={mobileTocOpen}
          className="flex w-full items-center justify-between text-left text-[12.5px] font-medium text-zinc-200"
        >
          <span>Bu politikada</span>
          <ChevronDown
            className={`h-4 w-4 text-zinc-400 transition-transform ${
              mobileTocOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>
        {mobileTocOpen && (
          <ul className="mt-2 space-y-1 border-t border-white/[0.06] pt-2">
            {COOKIE_POLICY_TOC.map((item) => (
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

      {/* Main Article + Sticky TOC */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-5 py-8 sm:px-10 sm:py-12"
      >
        <div className="mx-auto max-w-5xl lg:grid lg:grid-cols-[minmax(0,1fr)_220px] lg:gap-14">
          <article className="min-w-0 max-w-[700px]">
            {/* Unboxed Metadata */}
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-zinc-400">
              <span>Yasal Metinler ve Gizlilik</span>
              <span aria-hidden="true">·</span>
              <span>Yürürlük: Aralık 2026</span>
              <span aria-hidden="true">·</span>
              <span>Vexa</span>
            </div>

            <h1
              id="cookie-policy-title"
              className="mt-3 text-2xl sm:text-[32px] font-semibold leading-tight tracking-tight text-white text-balance"
            >
              Çerez Politikası
            </h1>

            <p className="mt-3 text-[15px] leading-relaxed text-zinc-300">
              Bu Çerez Politikası; Vexa web uygulaması ve{' '}
              <span className="text-zinc-200">vexa.ai</span> üzerindeki
              hizmetlerimizle etkileşime girdiğinde cihazında çerezlerin ve benzer tanımlayıcı
              teknolojilerin nasıl kullanıldığını ve tercihlerini nasıl yönetebileceğini açıklar.
            </p>

            {/* Section 1: Genel bakış */}
            <section
              id="genel-bakis"
              ref={(el) => {
                sectionRefs.current['genel-bakis'] = el;
              }}
              className="scroll-mt-8 border-t border-white/[0.08] mt-7 pt-8"
            >
              <h2 className="text-[19px] font-semibold tracking-tight text-white">
                Genel bakış
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Çerezler; çevrimiçi bir hizmeti ziyaret ettiğinde tarayıcın veya cihazın tarafından
                saklanan küçük metin dosyalarıdır. Vexa; dil ve görünüm tercihlerini
                hatırlamak, oturum güvenliğini doğrulamak, sohbet deneyimini kararlı biçimde
                sunmak, teknik hataları tespit etmek ve içerik performansını anlamak için
                çerezlerden ve yerel depolama alanlarından yararlanır.
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-[#0A0A0D] p-4">
                  <h3 className="text-[13.5px] font-semibold text-white">
                    Birinci taraf teknolojiler
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-zinc-400">
                    Doğrudan Vexa tarafından ayarlanan ve sohbet geçmişi, görünüm
                    tercihleri, eklenti izinleri ile güvenlik kontrollerini koruyan tanımlayıcıları
                    kapsar.
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#0A0A0D] p-4">
                  <h3 className="text-[13.5px] font-semibold text-white">
                    Üçüncü taraf teknolojiler
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-zinc-400">
                    Analitik ölçüm ve isteğe bağlı pazarlama kampanyalarının performansını
                    değerlendirmek amacıyla yetkili iş ortaklarınca yerleştirilebilen
                    tanımlayıcıları ifade eder.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 2: Kullandığımız çerez türleri */}
            <section
              id="cerez-turleri"
              ref={(el) => {
                sectionRefs.current['cerez-turleri'] = el;
              }}
              className="scroll-mt-8 border-t border-white/[0.08] mt-9 pt-8"
            >
              <h2 className="text-[19px] font-semibold tracking-tight text-white">
                Kullandığımız çerez türleri
              </h2>
              <div className="mt-4 divide-y divide-white/[0.08] border-y border-white/[0.08]">
                <div className="py-3.5">
                  <h3 className="text-[14px] font-medium text-white">Oturum çerezleri</h3>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-zinc-300">
                    Yalnızca tarayıcı oturumun süresince geçerlidir ve tarayıcıyı kapattığında
                    otomatik olarak temizlenir. Sayfa geçişlerinde bağlamı korumak için kullanılır.
                  </p>
                </div>
                <div className="py-3.5">
                  <h3 className="text-[14px] font-medium text-white">Kalıcı çerezler</h3>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-zinc-300">
                    Belirli bir süre boyunca veya sen manuel olarak silinceye kadar cihazında kalır;
                    böylece gizlilik seçimlerin ve arayüz ayarların sonraki ziyaretlerinde de
                    hatırlanır.
                  </p>
                </div>
                <div className="py-3.5">
                  <h3 className="text-[14px] font-medium text-white">
                    Benzer depolama teknolojileri
                  </h3>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-zinc-300">
                    Tarayıcı yerel depolaması (localStorage), piksel etiketleri ve güvenlik
                    doğrulama belirteçleri de bu politika kapsamında çerezlerle aynı gizlilik
                    ilkelerine tabidir.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 3: Çerez kategorileri ve örnekler */}
            <section
              id="cerez-kategorileri"
              ref={(el) => {
                sectionRefs.current['cerez-kategorileri'] = el;
              }}
              className="scroll-mt-8 border-t border-white/[0.08] mt-9 pt-8"
            >
              <h2 className="text-[19px] font-semibold tracking-tight text-white">
                Çerez kategorileri ve örnekler
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Vexa üzerinde kullanılan çerezler ve yerel depolama kayıtları amaçlarına
                göre dört ana kategoriye ayrılır:
              </p>

              {/* Category Table */}
              <div className="mt-4 overflow-x-auto rounded-xl border border-white/10">
                <table className="w-full min-w-[560px] border-collapse text-left text-[12.5px]">
                  <thead>
                    <tr className="border-b border-white/10 bg-[#0A0A0D] text-zinc-300">
                      <th className="py-2.5 px-3.5 font-medium">Kategori</th>
                      <th className="py-2.5 px-3.5 font-medium">Kullanım amacı</th>
                      <th className="py-2.5 px-3.5 font-medium">Saklama</th>
                      <th className="py-2.5 px-3.5 font-medium">Yönetim</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.07] text-zinc-300">
                    {COOKIE_CATEGORY_SPECS.map((cat) => (
                      <tr key={cat.id} className="align-top hover:bg-white/[0.02]">
                        <td className="py-3 px-3.5 font-medium text-white whitespace-nowrap">
                          {cat.title}
                        </td>
                        <td className="py-3 px-3.5 leading-relaxed">
                          <div>{cat.purpose}</div>
                          <div className="mt-1 font-mono text-[11px] text-zinc-500">
                            {cat.examples}
                          </div>
                        </td>
                        <td className="py-3 px-3.5 whitespace-nowrap tabular-nums text-zinc-400">
                          {cat.retention}
                        </td>
                        <td className="py-3 px-3.5 whitespace-nowrap">
                          {cat.canDisable ? 'İsteğe bağlı' : 'Zorunlu'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Live Synced Cookie Preference Controls */}
              <div className="mt-6 rounded-xl border border-white/10 bg-[#0A0A0D] p-4">
                <div className="pb-3 border-b border-white/[0.08]">
                  <div className="text-[13.5px] font-medium text-white">
                    Etkin çerez tercihlerin
                  </div>
                  <div className="text-[12px] text-zinc-400">
                    Buradaki değişiklikler Çerez tercihleri ve Pazarlama gizliliği ayarlarınla
                    anında senkronize edilir.
                  </div>
                </div>
                <div className="divide-y divide-white/[0.07]">
                  {COOKIE_CATEGORY_SPECS.map((cat) => {
                    const enabled = getCategoryEnabled(cat.id);
                    const locked = !cat.canDisable;
                    return (
                      <div
                        key={cat.id}
                        className="flex items-center justify-between gap-4 py-3"
                      >
                        <div className="min-w-0">
                          <div className="text-[13px] font-medium text-white">{cat.title}</div>
                          <div className="text-[12px] text-zinc-400">
                            {locked
                              ? 'Temel güvenlik ve oturum işlevleri için daima aktiftir'
                              : cat.purpose}
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={enabled}
                          aria-disabled={locked}
                          disabled={locked}
                          aria-label={cat.title}
                          onClick={locked ? undefined : () => toggleCategory(cat.id)}
                          className={`relative inline-flex h-[22px] w-[38px] shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                            locked
                              ? 'bg-[#0A84FF]/55 cursor-not-allowed'
                              : enabled
                                ? 'bg-[#0A84FF]'
                                : 'bg-[#2E2E34]'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full shadow transition-transform ${
                              locked ? 'bg-zinc-200' : 'bg-white'
                            } ${enabled ? 'translate-x-[19px]' : 'translate-x-[3px]'}`}
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Section 4: Çerez tercihlerini yönetme */}
            <section
              id="tercihleri-yonetme"
              ref={(el) => {
                sectionRefs.current['tercihleri-yonetme'] = el;
              }}
              className="scroll-mt-8 border-t border-white/[0.08] mt-9 pt-8"
            >
              <h2 className="text-[19px] font-semibold tracking-tight text-white">
                Çerez tercihlerini yönetme
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Tercihlerini dilediğin zaman hem uygulama içi gizlilik denetimlerinden hem de
                tarayıcı ayarlarından yönetebilirsin:
              </p>
              <ul className="mt-3 space-y-2.5 pl-5 list-disc text-[14px] leading-relaxed text-zinc-300">
                <li>
                  <strong className="text-white">Uygulama içi ayarlar:</strong>{' '}
                  <span className="text-zinc-200">
                    Ayarlar → Veri ve Gizlilik → Veri kontrolleri → Çerez tercihleri
                  </span>{' '}
                  veya <span className="text-zinc-200">Pazarlama gizliliği</span> üzerinden isteğe
                  bağlı çerezleri açıp kapatabilirsin.
                </li>
                <li>
                  <strong className="text-white">Tarayıcı denetimleri:</strong> Çoğu modern
                  tarayıcı tüm çerezleri veya belirli sitelere ait tanımlayıcıları silme ya da
                  engelleme imkânı sunar.
                </li>
                <li>
                  <strong className="text-white">Küresel gizlilik sinyalleri:</strong> Geçerli
                  düzenlemelerin gerektirdiği hallerde tanınan tarayıcı vazgeçme sinyalleri
                  (Global Privacy Control) otomatik olarak dikkate alınır.
                </li>
              </ul>
            </section>

            {/* Section 5: Güncellemeler ve SSS */}
            <section
              id="guncellemeler"
              ref={(el) => {
                sectionRefs.current['guncellemeler'] = el;
              }}
              className="scroll-mt-8 border-t border-white/[0.08] mt-9 pt-8"
            >
              <h2 className="text-[19px] font-semibold tracking-tight text-white">
                Politika güncellemeleri ve sık sorulan sorular
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Teknolojik değişiklikler veya yasal gereklilikler doğrultusunda bu Çerez
                Politikası dönemsel olarak güncellenebilir. Önemli değişikliklerde yürürlük tarihi
                güncellenir ve gerekli hallerde uygulama içinden bilgilendirme yapılır.
              </p>

              <div className="mt-5 divide-y divide-white/[0.08] border-y border-white/[0.08]">
                {COOKIE_POLICY_FAQS.map((faq) => {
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

            <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6 pb-8">
              <span className="text-[12.5px] text-zinc-400">
                Vexa · Gizlilik ve Veri Kontrolleri
              </span>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-4 text-[13px] font-semibold text-black hover:bg-zinc-200 transition-colors whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Çerez tercihlerine dön</span>
              </button>
            </footer>
          </article>

          {/* Sticky Desktop TOC */}
          <aside aria-label="Politika içindekiler" className="hidden lg:block">
            <div className="sticky top-8 border-l border-white/[0.08] pl-4">
              <div className="text-[12px] font-semibold text-white">Bu politikada</div>
              <nav className="mt-3 space-y-1.5">
                {COOKIE_POLICY_TOC.map((item) => {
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
