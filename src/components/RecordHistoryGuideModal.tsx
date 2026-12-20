import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  FileText,
  Pencil,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  X,
} from 'lucide-react';
import {
  RECORD_HISTORY_EXAMPLE_COMPARE,
  RECORD_HISTORY_GUIDE_FAQS,
  RECORD_HISTORY_GUIDE_TOC,
  RECORD_HISTORY_LAYER_COMPARISON,
  RECORD_HISTORY_PRECEDENCE_LEVELS,
  RECORD_HISTORY_PRIVACY_RULES,
  RECORD_HISTORY_WORKFLOW_STEPS,
  type RecordHistoryGuideSectionId,
} from '../lib/recordHistoryGuide.ts';
import { BrandEmblem } from './Sidebar.tsx';

interface RecordHistoryGuideModalProps {
  referenceRecordings: boolean;
  memoryEnabled: boolean;
  hasCustomInstructions: boolean;
  onToggleReferenceRecordings: () => void;
  onOpenCustomInstructions: () => void;
  onOpenCustomInstructionsGuide: () => void;
  onClose: () => void;
}

export function RecordHistoryGuideModal({
  referenceRecordings,
  memoryEnabled,
  hasCustomInstructions,
  onToggleReferenceRecordings,
  onOpenCustomInstructions,
  onOpenCustomInstructionsGuide,
  onClose,
}: RecordHistoryGuideModalProps) {
  const [activeSectionId, setActiveSectionId] =
    useState<RecordHistoryGuideSectionId>('genel-bakis');
  const [openFaqIds, setOpenFaqIds] = useState<string[]>([
    'faq-what-is-referenced',
    'faq-custom-instructions-synergy',
  ]);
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

  const scrollToSection = (id: RecordHistoryGuideSectionId) => {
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
    let current: RecordHistoryGuideSectionId = RECORD_HISTORY_GUIDE_TOC[0].id;
    for (const item of RECORD_HISTORY_GUIDE_TOC) {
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
      aria-labelledby="record-history-guide-title"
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
          <span className="truncate text-zinc-200">Kayıt geçmişini referans al</span>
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
            aria-label="Kayıt geçmişi rehberini kapat"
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
            {RECORD_HISTORY_GUIDE_TOC.map((item) => (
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
              <span>Kayıt Dökümleri ve Özel Talimatlar</span>
            </div>

            <h1
              id="record-history-guide-title"
              className="mt-3 text-[28px] sm:text-[34px] font-semibold tracking-tight text-white leading-[1.15] text-balance"
            >
              Kayıt Geçmişini Referans Alma ve Özel Talimatlar
            </h1>

            <p className="mt-4 text-[15px] leading-[1.7] text-zinc-300">
              Vexa&apos;in yanıt verirken önceki tüm kayıt dökümlerini ve notları
              referans almasına izin verdiğinde, geçmiş toplantı ve ses oturumlarındaki
              kararlar yeni sohbetlerinde otomatik bağlam sağlar. Bu özellik, Özel
              Talimatlar ile belirlediğin kalıcı üslup ve format kurallarıyla uyumlu biçimde
              çalışır.
            </p>

            {/* 1. Genel bakış & Live Control */}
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
                Önceki kayıt dökümlerini ve notları her konuşmaya tek tek yapıştırmak
                yerine <strong className="text-white">Kayıt geçmişini referans al</strong>{' '}
                seçeneğini açık tutabilirsin. Ayar etkin olduğunda Vexa yanıt
                üretmeden önce yalnızca sorunla ilişkili döküm ve not bölümlerini dikkate
                alır.
              </p>

              {/* Single-level interactive configuration card */}
              <div className="mt-5 rounded-2xl border border-white/10 bg-[#0D0D10] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-[14px] font-semibold text-white">
                      <FileText className="h-4 w-4 text-sky-400" aria-hidden="true" />
                      <span>Kayıt geçmişini referans al</span>
                    </div>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-zinc-400">
                      {referenceRecordings
                        ? 'Durum: Etkin — Yanıtlar önceki kayıt dökümlerini ve notları referans alabilir.'
                        : 'Durum: Kapalı — Önceki kayıt dökümleri ve notlar yanıtlara dahil edilmez.'}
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

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-3.5 text-[12.5px] text-zinc-400">
                  <span>
                    Bellek:{' '}
                    <strong className="text-zinc-200">
                      {memoryEnabled ? 'Etkin' : 'Kapalı'}
                    </strong>
                    <span className="mx-2 text-zinc-600" aria-hidden="true">
                      ·
                    </span>
                    Özel talimatlar:{' '}
                    <strong className="text-zinc-200">
                      {hasCustomInstructions ? 'Tanımlı' : 'Tanımlanmadı'}
                    </strong>
                  </span>

                  <button
                    type="button"
                    onClick={onOpenCustomInstructions}
                    className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-[#16161B] px-3.5 text-[12px] font-medium text-white hover:bg-white/[0.1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 transition-colors whitespace-nowrap"
                  >
                    <Pencil className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />
                    <span>Özel talimatları düzenle</span>
                  </button>
                </div>
              </div>
            </section>

            {/* 2. Nasıl çalışır? */}
            <section
              ref={(el) => {
                sectionRefs.current['nasil-calisir'] = el;
              }}
              id="nasil-calisir"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Kayıt geçmişi referansı nasıl çalışır?
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Sistem her konuşmada tüm dökümleri kaba metin olarak yüklemez; bunun
                yerine sorunun niyetiyle örtüşen ilgili kayıt kesitlerini ve not
                özetlerini dört aşamalı akışta birleştirir:
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {RECORD_HISTORY_WORKFLOW_STEPS.map((step) => (
                  <div
                    key={step.id}
                    className="rounded-2xl border border-white/10 bg-[#0D0D10] p-4"
                  >
                    <div className="font-mono text-[11.5px] font-medium text-sky-400 tabular-nums">
                      {step.stepNumber}
                    </div>
                    <div className="mt-1 text-[13.5px] font-semibold text-white">
                      {step.title}
                    </div>
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-zinc-400">
                      {step.description}
                    </p>
                  </div>
                ))}
              </div>

              {/* Dynamic Before/After Preview reacting to live toggle */}
              <div className="mt-5 rounded-2xl border border-white/10 bg-[#0A0A0C] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[12.5px] font-medium text-zinc-300">
                    Canlı davranış örneği
                  </span>
                  <span
                    className={`text-[12px] font-medium ${
                      referenceRecordings ? 'text-sky-300' : 'text-zinc-400'
                    }`}
                  >
                    {referenceRecordings
                      ? 'Şu an: Referans alma açık'
                      : 'Şu an: Referans alma kapalı'}
                  </span>
                </div>
                <p className="mt-2.5 text-[13.5px] font-medium text-white">
                  Örnek soru: &ldquo;{RECORD_HISTORY_EXAMPLE_COMPARE.prompt}&rdquo;
                </p>
                <p className="mt-2 text-[13px] leading-relaxed text-zinc-300">
                  {referenceRecordings
                    ? RECORD_HISTORY_EXAMPLE_COMPARE.whenEnabled
                    : RECORD_HISTORY_EXAMPLE_COMPARE.whenDisabled}
                </p>
              </div>
            </section>

            {/* 3. Özel talimatlar ile ilişkisi */}
            <section
              ref={(el) => {
                sectionRefs.current['ozel-talimatlar-iliskisi'] = el;
              }}
              id="ozel-talimatlar-iliskisi"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[20px] font-semibold tracking-tight text-white">
                  Özel talimatlar ve Bellek ile ilişkisi
                </h2>
                <button
                  type="button"
                  onClick={onOpenCustomInstructionsGuide}
                  className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-[#121215] px-3.5 text-[12px] font-medium text-zinc-200 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 transition-colors whitespace-nowrap"
                >
                  <BookOpen className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                  <span>Özel talimatlar rehberini aç</span>
                </button>
              </div>

              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Önceki kayıt dökümlerinden gelen içerikler{' '}
                <strong className="text-white">ne hakkında konuşulduğunu</strong>, Özel
                Talimatlar ise Vexa&apos;in bu bilgileri{' '}
                <strong className="text-white">nasıl sunacağını</strong> belirler:
              </p>

              <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-[#0A0A0C]">
                <div className="hidden sm:grid sm:grid-cols-[1.05fr_1.35fr_1.35fr] gap-3 border-b border-white/[0.08] bg-[#121216] px-4 py-3 text-[12px] font-medium text-zinc-400">
                  <div>Katman</div>
                  <div>Ne zaman kullanılır?</div>
                  <div>Öncelik ve yönetim</div>
                </div>
                <div className="divide-y divide-white/[0.08]">
                  {RECORD_HISTORY_LAYER_COMPARISON.map((row) => (
                    <div
                      key={row.id}
                      className="grid grid-cols-1 gap-2 px-4 py-3.5 sm:grid-cols-[1.05fr_1.35fr_1.35fr] sm:gap-3"
                    >
                      <div className="text-[13px] font-medium text-white">
                        {row.layerName}
                      </div>
                      <div className="text-[12.5px] leading-relaxed text-zinc-300">
                        {row.whenUsed}
                      </div>
                      <div className="space-y-1 text-[12.5px] leading-relaxed text-zinc-400">
                        <div>{row.priorityRule}</div>
                        <div className="text-[11.5px] text-zinc-500">
                          {row.managementPath}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 4. Öncelik ve kapsam */}
            <section
              ref={(el) => {
                sectionRefs.current['kapsam-ve-oncelik'] = el;
              }}
              id="kapsam-ve-oncelik"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Öncelik sırası ve tekil sohbet kapsamı
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Farklı kişiselleştirme kaynakları aynı konuda çakıştığında Vexa
                aşağıdaki net sırayı izler:
              </p>

              <div className="mt-5 divide-y divide-white/[0.08] rounded-2xl border border-white/10 bg-[#0A0A0C]">
                {RECORD_HISTORY_PRECEDENCE_LEVELS.map((level) => (
                  <div key={level.rank} className="px-4 py-3.5">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="font-mono text-[11.5px] font-medium text-sky-400 tabular-nums">
                        {level.rank}
                      </span>
                      <span className="text-[13.5px] font-semibold text-white">
                        {level.title}
                      </span>
                    </div>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-zinc-400">
                      {level.detail}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 5. Gizlilik ve kontrol */}
            <section
              ref={(el) => {
                sectionRefs.current['gizlilik-ve-kontrol'] = el;
              }}
              id="gizlilik-ve-kontrol"
              className="mt-10 scroll-mt-8 border-t border-white/[0.08] pt-8"
            >
              <h2 className="text-[20px] font-semibold tracking-tight text-white">
                Gizlilik, kapatma ve kalıcı silme
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-zinc-300">
                Kayıt dökümlerinin ve notların yanıtlarda referans alınmasını dilediğin
                zaman tek bir anahtarla durdurabilir veya kalıcı olarak silebilirsin:
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {RECORD_HISTORY_PRIVACY_RULES.map((rule) => (
                  <div
                    key={rule.id}
                    className="rounded-2xl border border-white/10 bg-[#0D0D10] p-4"
                  >
                    <div className="flex items-start gap-2">
                      <ShieldCheck
                        className="mt-0.5 h-4 w-4 shrink-0 text-sky-400"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <div className="text-[13px] font-semibold text-white">
                          {rule.action}
                        </div>
                        <div className="mt-0.5 text-[12px] font-medium text-sky-300">
                          {rule.outcome}
                        </div>
                      </div>
                    </div>
                    <p className="mt-2 text-[12.5px] leading-relaxed text-zinc-400">
                      {rule.detail}
                    </p>
                  </div>
                ))}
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
                {RECORD_HISTORY_GUIDE_FAQS.map((faq) => {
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
                {RECORD_HISTORY_GUIDE_TOC.map((item) => {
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
