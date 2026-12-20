import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ChevronDown,
  Code2,
  Copy,
  Lock,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  X,
} from 'lucide-react';
import {
  CSP_DIRECTIVE_SPECS,
  CSP_FAQS,
  LOCKDOWN_FAQS,
  LOCKDOWN_IMPACT_ROWS,
  MCP_CSP_JSON_EXAMPLE,
  SECURITY_GUIDE_TOC,
  type SecurityGuideTopicId,
} from '../lib/securitySettings.ts';
import { BrandEmblem } from './Sidebar.tsx';

interface SecurityGuideModalProps {
  focusSectionId?: string;
  lockdownMode?: boolean;
  enforceCustomAppCsp?: boolean;
  onToggleLockdown?: () => void;
  onToggleCsp?: () => void;
  onClose: () => void;
}

export function SecurityGuideModal({
  focusSectionId,
  lockdownMode = false,
  enforceCustomAppCsp = false,
  onToggleLockdown,
  onToggleCsp,
  onClose,
}: SecurityGuideModalProps) {
  const [topic, setTopic] = useState<SecurityGuideTopicId>(() =>
    focusSectionId === 'csp-zorunlulugu' ? 'csp-zorunlulugu' : 'kisitlama-modu'
  );
  const [activeSectionId, setActiveSectionId] = useState<string>('genel-bakis');
  const [openFaqIds, setOpenFaqIds] = useState<string[]>([
    'faq-lockdown-who',
    'faq-csp-why-toggle',
  ]);
  const [feedbackVote, setFeedbackVote] = useState<'yes' | 'no' | null>(null);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [copiedCsp, setCopiedCsp] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        event.stopImmediatePropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [onClose]);

  const tocItems = SECURITY_GUIDE_TOC[topic];

  const handleSelectTopic = (nextTopic: SecurityGuideTopicId) => {
    setTopic(nextTopic);
    setActiveSectionId('genel-bakis');
    setMobileTocOpen(false);
    setFeedbackVote(null);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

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
    let current = tocItems[0].id;
    for (const item of tocItems) {
      const el = sectionRefs.current[item.id];
      if (!el) continue;
      if (el.getBoundingClientRect().top - containerTop <= 140) {
        current = item.id;
      }
    }
    setActiveSectionId(current);
  };

  const handleCopyCspExample = () => {
    navigator.clipboard?.writeText(MCP_CSP_JSON_EXAMPLE).catch(() => {});
    setCopiedCsp(true);
    setTimeout(() => setCopiedCsp(false), 1800);
  };

  const topicBreadcrumb =
    topic === 'kisitlama-modu' ? 'Kısıtlama modu' : 'Özel uygulamalar ve CSP';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="security-guide-title"
      className="fixed inset-0 z-[155] flex flex-col bg-[#000000] text-zinc-100"
    >
      {/* Top 3-zone Help Center Header */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-white/[0.08] bg-[#000000] px-4 sm:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <BrandEmblem sizeClass="h-5 w-5" />
          <span className="truncate whitespace-nowrap text-[13.5px] font-medium tracking-tight text-white">
            <span className="sm:hidden">Yardım Merkezi</span>
            <span className="hidden sm:inline">
              {topic === 'csp-zorunlulugu'
                ? 'Vexa Geliştirici Belgeleri'
                : 'Vexa Yardım Merkezi'}
            </span>
          </span>
        </div>

        <nav
          aria-label="Yardım makalesi konumu"
          className="hidden items-center gap-2 truncate text-[12.5px] text-zinc-400 md:flex"
        >
          <span>Yardım Merkezi</span>
          <span aria-hidden="true">/</span>
          <span>Güvenlik ve giriş</span>
          <span aria-hidden="true">/</span>
          <span className="truncate text-zinc-200">{topicBreadcrumb}</span>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-[#121215] px-3.5 text-[12.5px] font-medium text-zinc-100 transition-colors hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />
            <span>Güvenlik ve girişe dön</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Güvenlik rehberini kapat"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0285FF]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Topic Switcher Strip */}
      <div className="border-b border-white/[0.08] bg-[#070709] px-4 py-2 sm:px-8">
        <div
          role="tablist"
          aria-label="Güvenlik belgeleri"
          className="mx-auto flex max-w-[1040px] items-center gap-2 overflow-x-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={topic === 'kisitlama-modu'}
            onClick={() => handleSelectTopic('kisitlama-modu')}
            className={`inline-flex h-8 shrink-0 items-center gap-2 rounded-lg px-3 text-[12.5px] font-medium transition-colors ${
              topic === 'kisitlama-modu'
                ? 'bg-white/[0.11] text-white'
                : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200'
            }`}
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kısıtlama Modu</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={topic === 'csp-zorunlulugu'}
            onClick={() => handleSelectTopic('csp-zorunlulugu')}
            className={`inline-flex h-8 shrink-0 items-center gap-2 rounded-lg px-3 text-[12.5px] font-medium transition-colors ${
              topic === 'csp-zorunlulugu'
                ? 'bg-white/[0.11] text-white'
                : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Özel Uygulamalar için CSP</span>
          </button>
        </div>
      </div>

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
            {tocItems.map((item) => (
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
          {/* TOPIC 1: KISITLAMA MODU */}
          {topic === 'kisitlama-modu' && (
            <article className="min-w-0 max-w-[700px]">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-zinc-400">
                <span>Vexa Yardım Merkezi</span>
                <span aria-hidden="true">·</span>
                <span>Güncellendi: Aralık 2026</span>
                <span aria-hidden="true">·</span>
                <span>Gelişmiş Güvenlik</span>
              </div>

              <h1
                id="security-guide-title"
                className="mt-3 text-[28px] font-semibold leading-[1.15] tracking-tight text-white sm:text-[34px]"
              >
                Vexa&apos;de Kısıtlama Modu
              </h1>

              <p className="mt-4 text-[15px] leading-[1.7] text-zinc-300">
                <strong className="font-semibold text-white">Kısıtlama modu</strong>,
                hassas verilerle çalışan kullanıcılar ve yüksek riskli roller için
                tasarlanmış isteğe bağlı, gelişmiş bir güvenlik katmanıdır.
                Etkinleştirildiğinde, harici sistemlerle veri alışverişi yapabilen
                özellikleri deterministik olarak sınırlandırarak prompt enjeksiyonu
                yoluyla veri sızdırma riskini en aza indirir.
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
                  Günlük kullanımda canlı web arama, eklentiler ve otonom araçlar
                  üretkenliği artırır; ancak gizli kurumsal veriler veya hassas
                  kişisel kayıtlar işlenirken dış ağ bağlantıları ek risk doğurur.
                  Kısıtlama modu bu özellikleri seçici biçimde kısıtlayarak dışa
                  yönelik ağ kanallarını kapatır.
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0D0D10] p-4">
                  <div className="space-y-0.5">
                    <div className="text-[13.5px] font-medium text-white">
                      Mevcut durum:{' '}
                      <span
                        className={
                          lockdownMode ? 'text-emerald-400' : 'text-zinc-300'
                        }
                      >
                        {lockdownMode ? 'Etkin' : 'Devre dışı'}
                      </span>
                    </div>
                    <p className="text-[12.5px] text-zinc-400">
                      {lockdownMode
                        ? 'Harici ağ bağlantılı araçlar şu anda sınırlandırılmış durumda.'
                        : 'Etkinleştirildiğinde harici ağ çıkış vektörleri anında kısıtlanır.'}
                    </p>
                  </div>
                  {onToggleLockdown && (
                    <button
                      type="button"
                      onClick={onToggleLockdown}
                      className={`h-9 shrink-0 rounded-full px-4 text-[12.5px] font-semibold transition-colors ${
                        lockdownMode
                          ? 'border border-white/15 bg-white/[0.08] text-white hover:bg-white/[0.14]'
                          : 'bg-white text-black hover:bg-zinc-200'
                      }`}
                    >
                      {lockdownMode
                        ? 'Kısıtlama modunu kapat'
                        : 'Kısıtlama modunu etkinleştir'}
                    </button>
                  )}
                </div>
              </section>

              {/* 2. Prompt enjeksiyonu ve veri sızıntısı */}
              <section
                ref={(el) => {
                  sectionRefs.current['neden-gerekli'] = el;
                }}
                id="neden-gerekli"
                className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
              >
                <h2 className="text-[20px] font-semibold tracking-tight text-white">
                  Prompt enjeksiyonu ve veri sızıntısı nasıl önlenir?
                </h2>
                <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                  Dolaylı prompt enjeksiyonu, saldırganların bir web sayfasına,
                  paylaşılan belgeye veya üçüncü taraf veri kaynağına gizli
                  komutlar yerleştirmesiyle oluşur. Model bu veriyi okurken gizli
                  komutu takip edip sohbet içeriğini harici bir URL üzerinden dışarı
                  aktarmaya çalışabilir.
                </p>
                <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                  Kısıtlama modu, enjeksiyonun metne girmesinden bağımsız olarak{' '}
                  <strong className="font-semibold text-white">
                    saldırının son aşaması olan dışa veri aktarımını (data
                    exfiltration)
                  </strong>{' '}
                  deterministik ağ kısıtlamalarıyla keser.
                </p>
              </section>

              {/* 3. Kısıtlanan özellikler ve araçlar */}
              <section
                ref={(el) => {
                  sectionRefs.current['etkilenen-ozellikler'] = el;
                }}
                id="etkilenen-ozellikler"
                className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
              >
                <h2 className="text-[20px] font-semibold tracking-tight text-white">
                  Kısıtlanan özellikler ve araçlar
                </h2>
                <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                  Kısıtlama modu etkinleştirildiğinde aşağıdaki Vexa ve
                  Vexa Kodlama yetenekleri sıkılaştırılır veya devre dışı
                  bırakılır:
                </p>

                <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-[#0A0A0C]">
                  <div className="hidden gap-3 border-b border-white/[0.08] bg-[#121216] px-4 py-3 text-[11.5px] font-medium uppercase tracking-wider text-zinc-400 sm:grid sm:grid-cols-[1.2fr_0.8fr_2fr]">
                    <div>Özellik / Araç</div>
                    <div>Durum</div>
                    <div>Davranış</div>
                  </div>
                  <div className="divide-y divide-white/[0.08]">
                    {LOCKDOWN_IMPACT_ROWS.map((row) => (
                      <div
                        key={row.id}
                        className="grid grid-cols-1 gap-2 px-4 py-3.5 sm:grid-cols-[1.2fr_0.8fr_2fr] sm:gap-3"
                      >
                        <div className="text-[13px] font-medium text-white">
                          {row.feature}
                        </div>
                        <div
                          className={`text-[12.5px] font-medium ${
                            row.severity === 'disabled'
                              ? 'text-rose-300'
                              : 'text-amber-300'
                          }`}
                        >
                          {row.statusLabel}
                        </div>
                        <div className="text-[12.5px] leading-relaxed text-zinc-400">
                          {row.description}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* 4. Yüksek Risk etiketleri ve yönetim */}
              <section
                ref={(el) => {
                  sectionRefs.current['yuksek-risk-etiketleri'] = el;
                }}
                id="yuksek-risk-etiketleri"
                className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
              >
                <h2 className="text-[20px] font-semibold tracking-tight text-white">
                  Yüksek Risk etiketleri ve yönetim
                </h2>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-[#0D0D10] p-4">
                    <div className="flex items-center gap-2 text-[13.5px] font-semibold text-white">
                      <AlertTriangle
                        className="h-4 w-4 text-amber-400"
                        aria-hidden="true"
                      />
                      <span>Yüksek Risk göstergeleri</span>
                    </div>
                    <p className="mt-2 text-[13px] leading-relaxed text-zinc-400">
                      Harici ağ erişimi veya dış kaynaklı içerik çekme yetkisi
                      gerektiren eklenti ve araçlar arayüzde açıkça işaretlenir.
                      Kısıtlama modu etkinken bu araçlar otomatik engellenir.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-[#0D0D10] p-4">
                    <div className="flex items-center gap-2 text-[13.5px] font-semibold text-white">
                      <ShieldCheck
                        className="h-4 w-4 text-sky-400"
                        aria-hidden="true"
                      />
                      <span>Esnek hesap kontrolü</span>
                    </div>
                    <p className="mt-2 text-[13px] leading-relaxed text-zinc-400">
                      Hassas çalışma oturumunu tamamladığında Ayarlar → Güvenlik ve
                      giriş üzerinden Kısıtlama modunu tek dokunuşla kapatarak tam
                      özellik setine dönebilirsin.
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
                  {LOCKDOWN_FAQS.map((faq) => {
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
              </section>

              <HelpArticleFooter
                feedbackVote={feedbackVote}
                onVote={setFeedbackVote}
                onClose={onClose}
              />
            </article>
          )}

          {/* TOPIC 2: ÖZEL UYGULAMALAR İÇİN CSP */}
          {topic === 'csp-zorunlulugu' && (
            <article className="min-w-0 max-w-[700px]">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-zinc-400">
                <span>Vexa Geliştirici Belgeleri</span>
                <span aria-hidden="true">·</span>
                <span>MCP Sunucuları &amp; Eklentiler</span>
                <span aria-hidden="true">·</span>
                <span>Uygulama Güvenliği</span>
              </div>

              <h1
                id="security-guide-title"
                className="mt-3 text-[28px] font-semibold leading-[1.15] tracking-tight text-white sm:text-[34px]"
              >
                İçerik Güvenliği Politikası (CSP) ve Özel Uygulamalar
              </h1>

              <p className="mt-4 text-[15px] leading-[1.7] text-zinc-300">
                Model Bağlam Protokolü (MCP) sunucuları üzerinden çalışan özel
                uygulama arayüzleri, Vexa içinde yalıtılmış bir{' '}
                <strong className="font-semibold text-white">
                  sandboxed iframe
                </strong>{' '}
                ortamında yürütülür. Katı bir{' '}
                <strong className="font-semibold text-white">
                  İçerik Güvenliği Politikası (CSP)
                </strong>
                , varsayılan olarak tüm harici ağ isteklerini, betikleri ve
                çerçeveleri engelleyerek yalnızca açıkça izin verilen alan
                adlarına erişim tanır.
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
                  Genel bakış ve sandbox mimarisi
                </h2>
                <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                  Bir MCP kaynağı özel bir HTML arayüzü döndürdüğünde, ana
                  uygulama kabuğu tarayıcı düzeyinde sıkı bir CSP başlığı uygular.
                  Böylece eklenti içindeki olası bir XSS açığı veya üçüncü taraf
                  bağımlılığı, kullanıcının verilerini yetkisiz bir sunucuya
                  gönderemez.
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0D0D10] p-4">
                  <div className="space-y-0.5">
                    <div className="text-[13.5px] font-medium text-white">
                      Özel uygulamalar için CSP zorunluluğu:{' '}
                      <span
                        className={
                          enforceCustomAppCsp
                            ? 'text-emerald-400'
                            : 'text-zinc-300'
                        }
                      >
                        {enforceCustomAppCsp ? 'Etkin' : 'Devre dışı'}
                      </span>
                    </div>
                    <p className="text-[12.5px] text-zinc-400">
                      {enforceCustomAppCsp
                        ? 'CSP tanımlanmamış özel uygulamalara sınırsız ağ erişimi yerine kısıtlı üretim CSP politikası uygulanır.'
                        : 'Açıldığında CSP tanımlanmamış geliştirme uygulamalarına da üretim düzeyi sıkı politika uygulanır.'}
                    </p>
                  </div>
                  {onToggleCsp && (
                    <button
                      type="button"
                      onClick={onToggleCsp}
                      className={`h-9 shrink-0 rounded-full px-4 text-[12.5px] font-semibold transition-colors ${
                        enforceCustomAppCsp
                          ? 'border border-white/15 bg-white/[0.08] text-white hover:bg-white/[0.14]'
                          : 'bg-white text-black hover:bg-zinc-200'
                      }`}
                    >
                      {enforceCustomAppCsp
                        ? 'Zorunluluğu kapat'
                        : 'CSP zorunluluğunu aç'}
                    </button>
                  )}
                </div>
              </section>

              {/* 2. CSP yapılandırma alanları */}
              <section
                ref={(el) => {
                  sectionRefs.current['csp-alanlari'] = el;
                }}
                id="csp-alanlari"
                className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
              >
                <h2 className="text-[20px] font-semibold tracking-tight text-white">
                  CSP yapılandırma alanları
                </h2>
                <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                  MCP sunucunuzdaki kaynak meta verisi (<code>_meta.ui.csp</code>)
                  içinde aşağıdaki alanları açıkça belirterek widget&apos;ınızın
                  hangi uç noktalara erişebileceğini tanımlayabilirsiniz:
                </p>

                <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-[#0A0A0C]">
                  <div className="hidden gap-3 border-b border-white/[0.08] bg-[#121216] px-4 py-3 text-[11.5px] font-medium uppercase tracking-wider text-zinc-400 sm:grid sm:grid-cols-[1.1fr_1.1fr_1.8fr]">
                    <div>MCP Alanı</div>
                    <div>HTTP Direktifi</div>
                    <div>Amaç ve Kapsam</div>
                  </div>
                  <div className="divide-y divide-white/[0.08]">
                    {CSP_DIRECTIVE_SPECS.map((spec) => (
                      <div
                        key={spec.id}
                        className="grid grid-cols-1 gap-2 px-4 py-3.5 sm:grid-cols-[1.1fr_1.1fr_1.8fr] sm:gap-3"
                      >
                        <div>
                          <code className="rounded bg-white/[0.07] px-1.5 py-0.5 font-mono text-[12px] text-sky-300">
                            {spec.field}
                          </code>
                        </div>
                        <div className="font-mono text-[11.5px] leading-relaxed text-zinc-300">
                          {spec.httpDirective}
                        </div>
                        <div className="space-y-1 text-[12.5px] leading-relaxed text-zinc-400">
                          <p>{spec.purpose}</p>
                          <p className="font-mono text-[11px] text-zinc-500">
                            Örn: {spec.examples}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* 3. MCP Sunucu Yapılandırma Örneği */}
              <section
                ref={(el) => {
                  sectionRefs.current['mcp-ornek'] = el;
                }}
                id="mcp-ornek"
                className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
              >
                <h2 className="text-[20px] font-semibold tracking-tight text-white">
                  MCP sunucu yapılandırma örneği
                </h2>
                <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                  Kaynak şablonunuzu kaydederken HTML içeriğinin yanındaki{' '}
                  <code className="rounded bg-white/[0.07] px-1.5 py-0.5 font-mono text-[12.5px] text-zinc-200">
                    _meta.ui.csp
                  </code>{' '}
                  bloğunda izin verilen alan adlarını listeleyin:
                </p>

                <div className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-[#0A0A0D]">
                  <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#121216] px-4 py-2.5">
                    <span className="font-mono text-[11.5px] text-zinc-400">
                      mcp-resource-csp.json
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyCspExample}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] px-2.5 py-1 text-[11.5px] font-medium text-zinc-200 hover:bg-white/[0.08]"
                    >
                      {copiedCsp ? (
                        <>
                          <Check
                            className="h-3.5 w-3.5 text-emerald-400"
                            aria-hidden="true"
                          />
                          <span>Kopyalandı</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Kopyala</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="overflow-x-auto p-4 font-mono text-[12px] leading-relaxed text-zinc-200">
                    <code>{MCP_CSP_JSON_EXAMPLE}</code>
                  </pre>
                </div>
              </section>

              {/* 4. Zorunlu CSP ve en iyi uygulamalar */}
              <section
                ref={(el) => {
                  sectionRefs.current['uretim-kurallari'] = el;
                }}
                id="uretim-kurallari"
                className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
              >
                <h2 className="text-[20px] font-semibold tracking-tight text-white">
                  Zorunlu CSP ve en iyi uygulamalar
                </h2>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-[#0D0D10] p-4">
                    <h3 className="text-[13.5px] font-semibold text-white">
                      Geliştirme vs. üretim tutarlılığı
                    </h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">
                      &ldquo;Özel uygulamalar için CSP&apos;yi zorunlu kıl&rdquo;
                      etkinken, CSP bildirmeyen test uygulamalarına sınırsız ağ
                      erişimi verilmez; üretimdeki katı varsayılan politika
                      doğrudan uygulanarak yayın öncesi hatalar erken yakalanır.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-[#0D0D10] p-4">
                    <h3 className="text-[13.5px] font-semibold text-white">
                      En az ayrıcalık ve çift alan kuralı
                    </h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">
                      Joker (<code>*</code>) yerine açık HTTPS alan adları kullanın.
                      Hem API verisi hem de görsel/harita karosu sunan servisleri
                      hem <code>connectDomains</code> hem <code>resourceDomains</code>{' '}
                      içine ekleyin.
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
                  {CSP_FAQS.map((faq) => {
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
              </section>

              <HelpArticleFooter
                feedbackVote={feedbackVote}
                onVote={setFeedbackVote}
                onClose={onClose}
              />
            </article>
          )}

          {/* Sticky Desktop Table of Contents */}
          <aside className="hidden lg:block">
            <div className="sticky top-8 border-l border-white/10 pl-4">
              <div className="text-[12px] font-semibold tracking-tight text-white">
                Bu makalede
              </div>
              <nav aria-label="Makale içindekiler" className="mt-3 space-y-2">
                {tocItems.map((item) => {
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

function HelpArticleFooter({
  feedbackVote,
  onVote,
  onClose,
}: {
  feedbackVote: 'yes' | 'no' | null;
  onVote: (v: 'yes' | 'no') => void;
  onClose: () => void;
}) {
  return (
    <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6">
      <div className="flex items-center gap-3">
        <span className="text-[12.5px] text-zinc-400">
          Bu makale yardımcı oldu mu?
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onVote('yes')}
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
            onClick={() => onVote('no')}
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
        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-4 text-[12.5px] font-semibold text-black transition-colors hover:bg-zinc-200"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Güvenlik ve girişe dön</span>
      </button>
    </div>
  );
}
