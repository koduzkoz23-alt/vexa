import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  BookOpen,
  Calculator,
  CalendarClock,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileSearch,
  FileText,
  FolderKanban,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  Scale,
  Search,
  Send,
  Square,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  LEGAL_DEADLINE_RULES,
  LEGAL_RESEARCH_PRESETS,
  PETITION_TEMPLATES,
  PROLEX_SAMPLE_CASES,
  buildContractReviewPrompt,
  buildLegalResearchPrompt,
  buildPetitionDraftPrompt,
  buildUyapUdfXmlBlob,
  buildWordDocBlob,
  calculateLegalDeadline,
  calculateLitigationCosts,
  downloadBlobFile,
  formatIsoDateLocal,
  loadProlexCases,
  saveProlexCases,
  type LegalDeadlineRuleId,
  type ProlexCaseFile,
} from '../lib/prolexLegal.ts';
import type { SiteSourceRef, ThinkingMode } from '../types/chat.ts';

interface ProlexLegalViewProps {
  thinkingMode: ThinkingMode;
  onExitLegal: () => void;
  onAskInChat: (prompt: string) => void;
}

type LegalModuleTab =
  | 'research'
  | 'petition'
  | 'review'
  | 'calculators'
  | 'cases';

interface ProlexStatusResponse {
  ok: boolean;
  checkedAt: string;
  totalLatencyMs: number;
  appPortal: {
    url: string;
    ok: boolean;
    status: number;
    redirectedToAuth: boolean;
    latencyMs: number;
  };
  publicSite: {
    url: string;
    ok: boolean;
    status: number;
    latencyMs: number;
  };
}

interface ResearchEntry {
  id: string;
  question: string;
  answer: string;
  sources: SiteSourceRef[];
  createdAt: number;
  error?: string;
}

const MODULE_ITEMS: Array<{
  id: LegalModuleTab;
  label: string;
  description: string;
}> = [
  {
    id: 'research',
    label: 'Hukuk Araştırması',
    description: 'Mevzuat, içtihat ve dayanak analizi',
  },
  {
    id: 'petition',
    label: 'Dilekçe ve Sözleşme',
    description: 'Taslak üretimi, Word ve UYAP UDF',
  },
  {
    id: 'review',
    label: 'Belge İnceleme',
    description: 'Risk taraması ve metin kıyaslama',
  },
  {
    id: 'calculators',
    label: 'Süre ve Harç Hesapla',
    description: 'HMK, İİK süreleri ve AAÜT vekâlet ücreti',
  },
  {
    id: 'cases',
    label: 'Dava Dosyaları',
    description: 'Esas no, duruşma ve süre takibi',
  },
];

async function streamLegalAssistant(params: {
  prompt: string;
  thinkingMode: ThinkingMode;
  signal: AbortSignal;
  onDelta: (fullText: string) => void;
  onSources: (sources: SiteSourceRef[]) => void;
}): Promise<string> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: [{ role: 'user', content: params.prompt }],
      thinkingMode: params.thinkingMode === 'deep' ? 'deep' : 'deep',
      modelMode: 'deep',
      higherReasoningEnabled: true,
    }),
    signal: params.signal,
  });

  if (!res.ok || !res.body) {
    throw new Error(`Sunucu yanıtı başarısız oldu (${res.status}).`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let accumulated = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const chunks = buffer.split('\n\n');
    buffer = chunks.pop() ?? '';

    for (const chunk of chunks) {
      const dataLine = chunk.split('\n').find((line) => line.startsWith('data: '));
      if (!dataLine) continue;
      try {
        const evt = JSON.parse(dataLine.slice(6)) as {
          type: string;
          text?: string;
          message?: string;
          sources?: SiteSourceRef[];
        };
        if (evt.type === 'sources' && Array.isArray(evt.sources)) {
          params.onSources(evt.sources);
        } else if (evt.type === 'delta' && typeof evt.text === 'string') {
          accumulated += evt.text;
          params.onDelta(accumulated);
        } else if (evt.type === 'error' && evt.message) {
          throw new Error(evt.message);
        }
      } catch (err) {
        if (err instanceof Error && err.message && !err.message.includes('JSON')) {
          throw err;
        }
      }
    }
  }

  return accumulated.trim();
}

export function ProlexLegalView({
  thinkingMode,
  onExitLegal,
  onAskInChat,
}: ProlexLegalViewProps) {
  const [activeTab, setActiveTab] = useState<LegalModuleTab>('research');

  // Prolex remote portal live status
  const [prolexStatus, setProlexStatus] = useState<ProlexStatusResponse | null>(null);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);

  // Module 1: Legal Research
  const [researchInput, setResearchInput] = useState('');
  const [researchEntries, setResearchEntries] = useState<ResearchEntry[]>([]);
  const [isResearchStreaming, setIsResearchStreaming] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const researchAbortRef = useRef<AbortController | null>(null);

  // Module 2: Petition & Contract Drafting
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(PETITION_TEMPLATES[0].id);
  const [courtHeader, setCourtHeader] = useState(PETITION_TEMPLATES[0].courtHeader);
  const [petitionSubject, setPetitionSubject] = useState(PETITION_TEMPLATES[0].subject);
  const [partiesNote, setPartiesNote] = useState('');
  const [factsInput, setFactsInput] = useState('');
  const [draftedDocument, setDraftedDocument] = useState('');
  const [isDraftStreaming, setIsDraftStreaming] = useState(false);
  const [draftError, setDraftError] = useState<string | null>(null);
  const draftAbortRef = useRef<AbortController | null>(null);

  // Module 3: Document Review & Compare
  const [reviewMode, setReviewMode] = useState<'risk-audit' | 'compare'>('risk-audit');
  const [primaryDocText, setPrimaryDocText] = useState('');
  const [secondaryDocText, setSecondaryDocText] = useState('');
  const [reviewReport, setReviewReport] = useState('');
  const [isReviewStreaming, setIsReviewStreaming] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const reviewAbortRef = useRef<AbortController | null>(null);
  const reviewFileInputRef = useRef<HTMLInputElement | null>(null);

  // Module 4: Calculators
  const [serviceDate, setServiceDate] = useState(() => formatIsoDateLocal(new Date()));
  const [selectedRuleId, setSelectedRuleId] = useState<LegalDeadlineRuleId>('hmk-istinaf');
  const [claimAmountInput, setClaimAmountInput] = useState('250000');
  const [courtKind, setCourtKind] = useState<'asliye-hukuk' | 'sulh-hukuk' | 'ticaret' | 'is'>(
    'asliye-hukuk'
  );

  // Module 5: Case Files
  const [cases, setCases] = useState<ProlexCaseFile[]>(loadProlexCases);
  const [caseSearch, setCaseSearch] = useState('');
  const [caseStatusFilter, setCaseStatusFilter] = useState<'Tümü' | ProlexCaseFile['durum']>('Tümü');
  const [isAddingCase, setIsAddingCase] = useState(false);
  const [newCaseTitle, setNewCaseTitle] = useState('');
  const [newCaseEsas, setNewCaseEsas] = useState('');
  const [newCaseCourt, setNewCaseCourt] = useState('');
  const [newCaseArea, setNewCaseArea] = useState<ProlexCaseFile['alan']>('Hukuk');
  const [newCaseClient, setNewCaseClient] = useState('');
  const [newCaseOpponent, setNewCaseOpponent] = useState('');
  const [newCaseDeadline, setNewCaseDeadline] = useState('');
  const [newCaseNotes, setNewCaseNotes] = useState('');

  const fetchProlexStatus = useCallback(async () => {
    setIsCheckingStatus(true);
    try {
      const resp = await fetch('/api/prolex/status');
      if (resp.ok) {
        const data = (await resp.json()) as ProlexStatusResponse;
        setProlexStatus(data);
      }
    } catch {
      // Keep previous status or null gracefully
    } finally {
      setIsCheckingStatus(false);
    }
  }, []);

  useEffect(() => {
    void fetchProlexStatus();
    return () => {
      researchAbortRef.current?.abort();
      draftAbortRef.current?.abort();
      reviewAbortRef.current?.abort();
    };
  }, [fetchProlexStatus]);

  useEffect(() => {
    saveProlexCases(cases);
  }, [cases]);

  const deadlineResult = useMemo(
    () => calculateLegalDeadline(serviceDate, selectedRuleId),
    [serviceDate, selectedRuleId]
  );

  const costResult = useMemo(() => {
    const numeric = Number(claimAmountInput.replace(/[^\d.,]/g, '').replace(',', '.')) || 0;
    return calculateLitigationCosts(numeric, courtKind);
  }, [claimAmountInput, courtKind]);

  const filteredCases = useMemo(() => {
    const q = caseSearch.trim().toLowerCase();
    return cases.filter((c) => {
      if (caseStatusFilter !== 'Tümü' && c.durum !== caseStatusFilter) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.esasNo.toLowerCase().includes(q) ||
        c.mahkeme.toLowerCase().includes(q) ||
        c.muvekkil.toLowerCase().includes(q) ||
        c.karsiTaraf.toLowerCase().includes(q)
      );
    });
  }, [cases, caseSearch, caseStatusFilter]);

  const activeModuleMeta = MODULE_ITEMS.find((m) => m.id === activeTab) ?? MODULE_ITEMS[0];

  const handleCopyText = async (id: string, content: string) => {
    if (!content.trim()) return;
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleRunResearch = async (questionOverride?: string) => {
    const q = (questionOverride ?? researchInput).trim();
    if (!q || isResearchStreaming) return;
    if (!questionOverride) setResearchInput('');

    const entryId = `res-${Date.now()}`;
    setResearchEntries((prev) => [
      { id: entryId, question: q, answer: '', sources: [], createdAt: Date.now() },
      ...prev,
    ]);
    setIsResearchStreaming(true);

    const controller = new AbortController();
    researchAbortRef.current = controller;

    try {
      await streamLegalAssistant({
        prompt: buildLegalResearchPrompt(q),
        thinkingMode,
        signal: controller.signal,
        onDelta: (fullText) => {
          setResearchEntries((prev) =>
            prev.map((item) => (item.id === entryId ? { ...item, answer: fullText } : item))
          );
        },
        onSources: (sources) => {
          setResearchEntries((prev) =>
            prev.map((item) => (item.id === entryId ? { ...item, sources } : item))
          );
        },
      });
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setResearchEntries((prev) =>
          prev.map((item) =>
            item.id === entryId
              ? { ...item, error: (err as Error).message || 'Araştırma tamamlanamadı.' }
              : item
          )
        );
      }
    } finally {
      setIsResearchStreaming(false);
    }
  };

  const handleGenerateDraft = async (e: FormEvent) => {
    e.preventDefault();
    if (!factsInput.trim() || isDraftStreaming) return;

    setDraftError(null);
    setDraftedDocument('');
    setIsDraftStreaming(true);

    const controller = new AbortController();
    draftAbortRef.current = controller;

    try {
      await streamLegalAssistant({
        prompt: buildPetitionDraftPrompt({
          courtHeader,
          subject: petitionSubject,
          partiesNote,
          factsAndRequests: factsInput,
        }),
        thinkingMode,
        signal: controller.signal,
        onDelta: (fullText) => setDraftedDocument(fullText),
        onSources: () => {},
      });
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setDraftError((err as Error).message || 'Taslak oluşturulamadı.');
      }
    } finally {
      setIsDraftStreaming(false);
    }
  };

  const handleRunReview = async () => {
    if (!primaryDocText.trim() || isReviewStreaming) return;
    if (reviewMode === 'compare' && !secondaryDocText.trim()) return;

    setReviewError(null);
    setReviewReport('');
    setIsReviewStreaming(true);

    const controller = new AbortController();
    reviewAbortRef.current = controller;

    try {
      await streamLegalAssistant({
        prompt: buildContractReviewPrompt(reviewMode, primaryDocText, secondaryDocText),
        thinkingMode,
        signal: controller.signal,
        onDelta: (fullText) => setReviewReport(fullText),
        onSources: () => {},
      });
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setReviewError((err as Error).message || 'Belge incelemesi tamamlanamadı.');
      }
    } finally {
      setIsReviewStreaming(false);
    }
  };

  const handleUploadReviewFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 1_000_000) {
      setReviewError('Lütfen 1 MB altı metin veya belge dosyası seçin.');
      return;
    }
    try {
      const content = await file.text();
      setPrimaryDocText(content.slice(0, 24000));
      setReviewError(null);
    } catch {
      setReviewError('Dosya metni okunamadı. Lütfen .txt, .md veya düz metin yapıştırın.');
    }
  };

  const handleAddCase = (e: FormEvent) => {
    e.preventDefault();
    if (!newCaseTitle.trim()) return;

    const item: ProlexCaseFile = {
      id: `case-${Date.now()}`,
      title: newCaseTitle.trim(),
      esasNo: newCaseEsas.trim() || 'Hazırlık',
      mahkeme: newCaseCourt.trim() || 'Belirtilmedi',
      alan: newCaseArea,
      muvekkil: newCaseClient.trim() || 'Belirtilmedi',
      karsiTaraf: newCaseOpponent.trim() || 'Belirtilmedi',
      durum: 'Aktif',
      sonTarih: newCaseDeadline || undefined,
      notlar: newCaseNotes.trim(),
      updatedAt: Date.now(),
    };

    setCases((prev) => [item, ...prev]);
    setNewCaseTitle('');
    setNewCaseEsas('');
    setNewCaseCourt('');
    setNewCaseClient('');
    setNewCaseOpponent('');
    setNewCaseDeadline('');
    setNewCaseNotes('');
    setIsAddingCase(false);
  };

  const formatTry = (val: number) =>
    new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      maximumFractionDigits: 2,
    }).format(val);

  return (
    <div className="flex flex-col h-full w-full min-h-0 bg-[#0a0c11] text-zinc-100">
      {/* Top Bar: Brand + Breadcrumb + Direct Portal Connection */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-white/[0.08] bg-[#0e1118] px-4 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2 whitespace-nowrap shrink-0">
            <Scale className="h-4 w-4 text-[#d4a853]" aria-hidden="true" />
            <span className="font-display text-[15px] font-semibold tracking-tight text-white">
              Prolex Hukuk
            </span>
          </div>
          <span className="hidden sm:inline text-zinc-600" aria-hidden="true">
            /
          </span>
          <span className="hidden sm:inline truncate text-[13px] text-zinc-400">
            {activeModuleMeta.label}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href="https://app.prolex.com.tr/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#d4a853] px-3 text-xs font-semibold text-[#0b0d12] hover:bg-[#e1b967] transition-colors whitespace-nowrap shrink-0"
          >
            <span>app.prolex.com.tr Aç</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={onExitLegal}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.04] px-3 text-xs font-medium text-zinc-200 hover:bg-white/[0.09] hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Vexa&apos;ya Dön</span>
          </button>
        </div>
      </header>

      {/* Workspace Body: Left Module Rail + Main Viewport */}
      <div className="flex flex-1 min-h-0 flex-col lg:flex-row overflow-hidden">
        {/* Left Navigation Rail (Desktop) + Mobile Tab Strip */}
        <aside className="shrink-0 border-b lg:border-b-0 lg:border-r border-white/[0.08] bg-[#0c0f15] lg:w-64 flex flex-col justify-between">
          <nav
            aria-label="Hukuk çalışma alanı modülleri"
            className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-y-auto p-2.5 lg:p-3"
          >
            {MODULE_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center lg:items-start gap-2.5 rounded-lg px-3 py-2 text-left transition-colors whitespace-nowrap lg:whitespace-normal shrink-0 ${
                    isActive
                      ? 'bg-[#171b26] text-white border border-[#d4a853]/35'
                      : 'text-zinc-400 border border-transparent hover:bg-white/[0.04] hover:text-zinc-100'
                  }`}
                >
                  {item.id === 'research' && (
                    <BookOpen className="h-4 w-4 shrink-0 mt-0.5 text-[#d4a853]" aria-hidden="true" />
                  )}
                  {item.id === 'petition' && (
                    <FileText className="h-4 w-4 shrink-0 mt-0.5 text-[#d4a853]" aria-hidden="true" />
                  )}
                  {item.id === 'review' && (
                    <FileSearch className="h-4 w-4 shrink-0 mt-0.5 text-[#d4a853]" aria-hidden="true" />
                  )}
                  {item.id === 'calculators' && (
                    <Calculator className="h-4 w-4 shrink-0 mt-0.5 text-[#d4a853]" aria-hidden="true" />
                  )}
                  {item.id === 'cases' && (
                    <FolderKanban className="h-4 w-4 shrink-0 mt-0.5 text-[#d4a853]" aria-hidden="true" />
                  )}
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium leading-snug">{item.label}</div>
                    <div className="hidden lg:block mt-0.5 text-[11.5px] text-zinc-500 leading-snug">
                      {item.description}
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>

          {/* Bottom Direct Prolex Bridge Status Panel */}
          <div className="hidden lg:block border-t border-white/[0.08] p-3.5 text-xs space-y-2.5 bg-[#0a0d13]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-zinc-200">Prolex Portal Köprüsü</span>
              <button
                type="button"
                onClick={() => void fetchProlexStatus()}
                disabled={isCheckingStatus}
                title="Bağlantıyı kontrol et"
                className="rounded p-1 text-zinc-400 hover:bg-white/[0.07] hover:text-white disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${isCheckingStatus ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </div>

            <div className="text-[11.5px] leading-relaxed text-zinc-400 space-y-1">
              <div className="flex items-center justify-between tabular-nums">
                <span>app.prolex.com.tr</span>
                <span className={prolexStatus?.appPortal.ok ? 'text-emerald-400' : 'text-zinc-400'}>
                  {prolexStatus
                    ? prolexStatus.appPortal.ok
                      ? `Erişilebilir · ${prolexStatus.appPortal.latencyMs} ms`
                      : 'Yanıt Yok'
                    : 'Kontrol ediliyor'}
                </span>
              </div>
              <div className="flex items-center justify-between tabular-nums">
                <span>prolex.com.tr</span>
                <span className={prolexStatus?.publicSite.ok ? 'text-emerald-400' : 'text-zinc-400'}>
                  {prolexStatus
                    ? prolexStatus.publicSite.ok
                      ? `Aktif · ${prolexStatus.publicSite.latencyMs} ms`
                      : 'Yanıt Yok'
                    : 'Kontrol ediliyor'}
                </span>
              </div>
            </div>

            <p className="text-[11px] leading-relaxed text-zinc-500">
              Prolex uygulaması güvenlik duvarı nedeniyle doğrudan tarayıcı sekmesinde oturum açar;
              yapay zekâ araştırma, taslak ve hesaplama araçları ise burada kesintisiz çalışır.
            </p>

            <div className="flex items-center gap-2 pt-0.5">
              <a
                href="https://app.prolex.com.tr/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-md border border-[#d4a853]/35 bg-[#d4a853]/10 py-1.5 text-[11.5px] font-medium text-amber-200 hover:bg-[#d4a853]/20 transition-colors"
              >
                <span>Giriş Yap</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              <a
                href="https://prolex.com.tr/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-md border border-white/[0.1] px-2.5 py-1.5 text-[11.5px] text-zinc-300 hover:bg-white/[0.07] transition-colors"
              >
                Web
              </a>
            </div>
          </div>
        </aside>

        {/* Main Active Legal Module */}
        <main className="flex-1 min-h-0 overflow-y-auto px-4 py-6 sm:px-8">
          <div className="mx-auto w-full max-w-[1060px] space-y-6">
            {/* TAB 1: RESEARCH & JURISPRUDENCE */}
            {activeTab === 'research' && (
              <div className="space-y-6">
                <div className="border-b border-white/[0.08] pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <h1 className="font-display text-2xl font-semibold tracking-tight text-white">
                      Mevzuat ve İçtihat Araştırması
                    </h1>
                    <p className="mt-1 text-sm text-zinc-400">
                      Olayın hukuki niteliğini, dayanak kanun maddelerini, usul sürelerini ve emsal yönünü analiz edin.
                    </p>
                  </div>
                  <a
                    href="https://app.prolex.com.tr/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-[#d4a853] hover:underline whitespace-nowrap shrink-0"
                  >
                    Prolex Portalında Oturum Aç
                  </a>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleRunResearch();
                  }}
                  className="rounded-xl border border-white/[0.1] bg-[#10131b] p-4 space-y-3"
                >
                  <label htmlFor="legal-research-input" className="block text-xs font-medium text-zinc-300">
                    Hukuki Olay veya Soru (Kişisel verilerden arındırarak yazabilirsiniz)
                  </label>
                  <textarea
                    id="legal-research-input"
                    rows={4}
                    value={researchInput}
                    onChange={(e) => setResearchInput(e.target.value)}
                    placeholder="Örn: Kiracım aynı kira yılı içinde iki ayın kirasını geç ödedi, ikisi için de noter ihtarnamesi çektim. Tahliye davası süresi ve görevli mahkeme nedir?"
                    className="w-full resize-y rounded-lg border border-white/[0.1] bg-[#090b10] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#d4a853] focus:outline-none"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-zinc-500">
                      TBK · HMK · TCK · CMK · İİK · İYUK · TTK · 4857 SK dayanaklı derin analiz
                    </span>
                    <div className="flex items-center gap-2">
                      {isResearchStreaming ? (
                        <button
                          type="button"
                          onClick={() => researchAbortRef.current?.abort()}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-xs font-medium text-rose-200 hover:bg-rose-500/25"
                        >
                          <Square className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Durdur</span>
                        </button>
                      ) : (
                        <button
                          type="submit"
                          disabled={!researchInput.trim()}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#d4a853] px-4 py-2 text-xs font-semibold text-[#0b0d12] hover:bg-[#e1b967] disabled:opacity-45 transition-colors"
                        >
                          <Send className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Araştırmayı Başlat</span>
                        </button>
                      )}
                    </div>
                  </div>
                </form>

                {/* Preset Scenarios */}
                <div className="space-y-2.5">
                  <h2 className="text-xs font-medium text-zinc-400">Örnek Hukuki Senaryolar</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {LEGAL_RESEARCH_PRESETS.map((preset) => (
                      <button
                        key={preset.title}
                        type="button"
                        onClick={() => {
                          setResearchInput(preset.query);
                          void handleRunResearch(preset.query);
                        }}
                        className="rounded-xl border border-white/[0.08] bg-[#10131b] p-3.5 text-left hover:border-[#d4a853]/45 hover:bg-[#141822] transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11.5px] text-zinc-400">
                          <span>{preset.area}</span>
                          <span className="text-[#d4a853]">İncele</span>
                        </div>
                        <div className="mt-1 text-sm font-medium text-zinc-100">{preset.title}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Research Results */}
                {researchEntries.length === 0 ? (
                  <div className="rounded-xl border border-white/[0.07] bg-[#0e1118] px-6 py-10 text-center">
                    <p className="text-sm font-medium text-zinc-200">
                      Henüz aktif hukuk araştırması yok
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      Yukarıdaki alana olayınızı yazın veya örnek senaryolardan birini seçin.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {researchEntries.map((entry) => (
                      <article
                        key={entry.id}
                        className="rounded-xl border border-white/[0.09] bg-[#10131b] p-5 space-y-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.07] pb-3">
                          <div className="min-w-0 flex-1">
                            <div className="text-xs text-zinc-500 tabular-nums">
                              Sorgu · {new Date(entry.createdAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                            </div>
                            <h3 className="mt-1 text-sm font-medium text-white leading-relaxed">
                              {entry.question}
                            </h3>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => void handleCopyText(entry.id, entry.answer)}
                              disabled={!entry.answer}
                              className="inline-flex items-center gap-1 rounded-md border border-white/[0.1] px-2.5 py-1 text-xs text-zinc-300 hover:bg-white/[0.07] disabled:opacity-40"
                            >
                              {copiedId === entry.id ? (
                                <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              <span>Kopyala</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setFactsInput(`${entry.question}\n\nAnaliz Özeti:\n${entry.answer.slice(0, 1800)}`);
                                setActiveTab('petition');
                              }}
                              disabled={!entry.answer}
                              className="inline-flex items-center gap-1 rounded-md border border-[#d4a853]/35 bg-[#d4a853]/10 px-2.5 py-1 text-xs text-amber-200 hover:bg-[#d4a853]/20 disabled:opacity-40"
                            >
                              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Dilekçeye Aktar</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onAskInChat(entry.question)}
                              className="inline-flex items-center gap-1 rounded-md border border-white/[0.1] px-2.5 py-1 text-xs text-zinc-300 hover:bg-white/[0.07]"
                            >
                              <span>Sohbette Sürdür</span>
                            </button>
                          </div>
                        </div>

                        {entry.error ? (
                          <div className="rounded-lg border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                            {entry.error}
                          </div>
                        ) : entry.answer ? (
                          <div className="text-[13.5px] leading-relaxed text-zinc-200 whitespace-pre-wrap">
                            {entry.answer}
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-xs text-zinc-400 py-2">
                            <Loader2 className="h-4 w-4 animate-spin text-[#d4a853]" aria-hidden="true" />
                            <span>Mevzuat ve içtihat taranıyor...</span>
                          </div>
                        )}

                        {entry.sources.length > 0 && (
                          <div className="border-t border-white/[0.07] pt-3 space-y-1.5">
                            <div className="text-xs font-medium text-zinc-400">Doğrulanan Kaynaklar</div>
                            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                              {entry.sources.map((src, idx) => (
                                <a
                                  key={`${src.url}-${idx}`}
                                  href={src.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[#d4a853] hover:underline"
                                >
                                  {src.title || src.url}
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: PETITION & CONTRACT DRAFTING + WORD / UYAP UDF EXPORT */}
            {activeTab === 'petition' && (
              <div className="space-y-6">
                <div className="border-b border-white/[0.08] pb-4">
                  <h1 className="font-display text-2xl font-semibold tracking-tight text-white">
                    Dilekçe ve Sözleşme Stüdyosu
                  </h1>
                  <p className="mt-1 text-sm text-zinc-400">
                    Usule uygun taslak oluşturun, metin üzerinde doğrudan düzenleme yapın ve Word (.doc) veya UYAP (.udf) biçiminde indirin.
                  </p>
                </div>

                {/* Template Picker */}
                <div className="flex flex-wrap gap-2">
                  {PETITION_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => {
                        setSelectedTemplateId(tpl.id);
                        setCourtHeader(tpl.courtHeader);
                        setPetitionSubject(tpl.subject);
                        if (!factsInput.trim()) {
                          setFactsInput(tpl.instructions);
                        }
                      }}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                        selectedTemplateId === tpl.id
                          ? 'border-[#d4a853]/50 bg-[#d4a853]/15 text-amber-100'
                          : 'border-white/[0.09] bg-[#10131b] text-zinc-300 hover:bg-white/[0.05]'
                      }`}
                    >
                      {tpl.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                  {/* Left Form */}
                  <form
                    onSubmit={handleGenerateDraft}
                    className="lg:col-span-5 rounded-xl border border-white/[0.09] bg-[#10131b] p-4 space-y-3.5"
                  >
                    <div>
                      <label htmlFor="petition-court" className="block text-xs font-medium text-zinc-300 mb-1">
                        Mahkeme / Belge Başlığı
                      </label>
                      <input
                        id="petition-court"
                        type="text"
                        value={courtHeader}
                        onChange={(e) => setCourtHeader(e.target.value)}
                        className="w-full rounded-lg border border-white/[0.1] bg-[#090b10] px-3 py-2 text-xs text-white focus:border-[#d4a853] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="petition-subject" className="block text-xs font-medium text-zinc-300 mb-1">
                        Konu
                      </label>
                      <input
                        id="petition-subject"
                        type="text"
                        value={petitionSubject}
                        onChange={(e) => setPetitionSubject(e.target.value)}
                        className="w-full rounded-lg border border-white/[0.1] bg-[#090b10] px-3 py-2 text-xs text-white focus:border-[#d4a853] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="petition-parties" className="block text-xs font-medium text-zinc-300 mb-1">
                        Taraf / Vekil Özeti (İsteğe Bağlı)
                      </label>
                      <input
                        id="petition-parties"
                        type="text"
                        value={partiesNote}
                        onChange={(e) => setPartiesNote(e.target.value)}
                        placeholder="Davacı: A.Y. · Davalı: B. Lojistik A.Ş."
                        className="w-full rounded-lg border border-white/[0.1] bg-[#090b10] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#d4a853] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="petition-facts" className="block text-xs font-medium text-zinc-300 mb-1">
                        Vakıalar, Hukuki Dayanak ve Talepler
                      </label>
                      <textarea
                        id="petition-facts"
                        rows={7}
                        value={factsInput}
                        onChange={(e) => setFactsInput(e.target.value)}
                        placeholder="Kronolojik olay özetini, tarihleri, miktarları ve talep sonucunu yazın..."
                        className="w-full resize-y rounded-lg border border-white/[0.1] bg-[#090b10] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#d4a853] focus:outline-none"
                      />
                    </div>

                    {draftError && (
                      <div className="rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                        {draftError}
                      </div>
                    )}

                    <div className="flex items-center justify-end gap-2 pt-1">
                      {isDraftStreaming ? (
                        <button
                          type="button"
                          onClick={() => draftAbortRef.current?.abort()}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-xs font-medium text-rose-200"
                        >
                          <Square className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Durdur</span>
                        </button>
                      ) : (
                        <button
                          type="submit"
                          disabled={!factsInput.trim()}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#d4a853] px-4 py-2 text-xs font-semibold text-[#0b0d12] hover:bg-[#e1b967] disabled:opacity-45 transition-colors"
                        >
                          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Taslak Oluştur</span>
                        </button>
                      )}
                    </div>
                  </form>

                  {/* Right Editable A4 Draft & Export */}
                  <div className="lg:col-span-7 flex flex-col rounded-xl border border-white/[0.09] bg-[#10131b] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-2.5">
                      <span className="text-xs font-medium text-zinc-200">
                        Düzenlenebilir Dilekçe Editörü
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleCopyText('draft-copy', draftedDocument)}
                          disabled={!draftedDocument.trim()}
                          className="inline-flex items-center gap-1 rounded-md border border-white/[0.1] px-2.5 py-1 text-xs text-zinc-300 hover:bg-white/[0.07] disabled:opacity-40"
                        >
                          {copiedId === 'draft-copy' ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>Kopyala</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            downloadBlobFile(
                              buildWordDocBlob(courtHeader, draftedDocument),
                              'prolex_dilekce.doc'
                            )
                          }
                          disabled={!draftedDocument.trim()}
                          className="inline-flex items-center gap-1 rounded-md border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 text-xs text-zinc-200 hover:bg-white/[0.09] disabled:opacity-40"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Word (.doc)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            downloadBlobFile(
                              buildUyapUdfXmlBlob(draftedDocument),
                              'prolex_uyap_belge.udf'
                            )
                          }
                          disabled={!draftedDocument.trim()}
                          className="inline-flex items-center gap-1 rounded-md border border-[#d4a853]/35 bg-[#d4a853]/15 px-2.5 py-1 text-xs font-medium text-amber-100 hover:bg-[#d4a853]/25 disabled:opacity-40"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>UYAP (.udf)</span>
                        </button>
                      </div>
                    </div>

                    <textarea
                      aria-label="Oluşturulan dilekçe metni"
                      rows={18}
                      value={draftedDocument}
                      onChange={(e) => setDraftedDocument(e.target.value)}
                      placeholder="Soldaki formu doldurup 'Taslak Oluştur' düğmesine bastığınızda dilekçeniz burada oluşur; dilediğiniz satırı doğrudan düzenleyebilirsiniz."
                      className="flex-1 w-full resize-none rounded-lg border border-white/[0.08] bg-[#090b10] p-4 font-serif text-[13.5px] leading-relaxed text-zinc-100 placeholder:font-sans placeholder:text-xs placeholder:text-zinc-500 focus:border-[#d4a853] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: DOCUMENT AUDIT & COMPARISON */}
            {activeTab === 'review' && (
              <div className="space-y-6">
                <div className="border-b border-white/[0.08] pb-4 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h1 className="font-display text-2xl font-semibold tracking-tight text-white">
                      Sözleşme İnceleme ve Kıyaslama
                    </h1>
                    <p className="mt-1 text-sm text-zinc-400">
                      Cezai şart, fesih, yetki ve KVKK risklerini tarayın veya iki sözleşme sürümünü madde madde karşılaştırın.
                    </p>
                  </div>
                  <div className="flex items-center gap-1 rounded-lg bg-[#10131b] border border-white/[0.08] p-1">
                    <button
                      type="button"
                      onClick={() => setReviewMode('risk-audit')}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                        reviewMode === 'risk-audit'
                          ? 'bg-[#d4a853] text-[#0b0d12]'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Risk Taraması
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewMode('compare')}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                        reviewMode === 'compare'
                          ? 'bg-[#d4a853] text-[#0b0d12]'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Metin Kıyaslama
                    </button>
                  </div>
                </div>

                <input
                  ref={reviewFileInputRef}
                  type="file"
                  accept=".txt,.md,.csv,.json,.xml,.udf"
                  onChange={handleUploadReviewFile}
                  className="hidden"
                />

                <div
                  className={`grid gap-4 ${
                    reviewMode === 'compare' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
                  }`}
                >
                  <div className="rounded-xl border border-white/[0.09] bg-[#10131b] p-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <label htmlFor="review-primary" className="text-xs font-medium text-zinc-300">
                        {reviewMode === 'compare' ? '1. Metin (İlk Taslak)' : 'İncelenecek Sözleşme / Belge'}
                      </label>
                      <button
                        type="button"
                        onClick={() => reviewFileInputRef.current?.click()}
                        className="inline-flex items-center gap-1 rounded-md border border-white/[0.1] px-2 py-1 text-[11.5px] text-zinc-300 hover:bg-white/[0.07]"
                      >
                        <Upload className="h-3 w-3" aria-hidden="true" />
                        <span>Dosyadan Yükle</span>
                      </button>
                    </div>
                    <textarea
                      id="review-primary"
                      rows={9}
                      value={primaryDocText}
                      onChange={(e) => setPrimaryDocText(e.target.value)}
                      placeholder="Sözleşme maddelerini veya hukuki metni buraya yapıştırın..."
                      className="w-full rounded-lg border border-white/[0.09] bg-[#090b10] p-3 text-xs text-white placeholder:text-zinc-500 focus:border-[#d4a853] focus:outline-none"
                    />
                  </div>

                  {reviewMode === 'compare' && (
                    <div className="rounded-xl border border-white/[0.09] bg-[#10131b] p-4 space-y-2.5">
                      <label htmlFor="review-secondary" className="block text-xs font-medium text-zinc-300">
                        2. Metin (Karşı Taraf Revizesi)
                      </label>
                      <textarea
                        id="review-secondary"
                        rows={9}
                        value={secondaryDocText}
                        onChange={(e) => setSecondaryDocText(e.target.value)}
                        placeholder="Karşılaştırmak istediğiniz ikinci metni buraya yapıştırın..."
                        className="w-full rounded-lg border border-white/[0.09] bg-[#090b10] p-3 text-xs text-white placeholder:text-zinc-500 focus:border-[#d4a853] focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2">
                  {isReviewStreaming ? (
                    <button
                      type="button"
                      onClick={() => reviewAbortRef.current?.abort()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-4 py-2 text-xs font-medium text-rose-200"
                    >
                      <Square className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Durdur</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handleRunReview()}
                      disabled={
                        !primaryDocText.trim() ||
                        (reviewMode === 'compare' && !secondaryDocText.trim())
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#d4a853] px-4 py-2 text-xs font-semibold text-[#0b0d12] hover:bg-[#e1b967] disabled:opacity-45"
                    >
                      <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{reviewMode === 'compare' ? 'Metinleri Kıyasla' : 'Risk Analizini Başlat'}</span>
                    </button>
                  )}
                </div>

                {reviewError && (
                  <div className="rounded-lg border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
                    {reviewError}
                  </div>
                )}

                {reviewReport && (
                  <div className="rounded-xl border border-white/[0.09] bg-[#10131b] p-5 space-y-3">
                    <div className="flex items-center justify-between border-b border-white/[0.07] pb-2.5">
                      <span className="text-xs font-medium text-zinc-200">İnceleme Raporu</span>
                      <button
                        type="button"
                        onClick={() => void handleCopyText('review-copy', reviewReport)}
                        className="inline-flex items-center gap-1 rounded-md border border-white/[0.1] px-2.5 py-1 text-xs text-zinc-300 hover:bg-white/[0.07]"
                      >
                        {copiedId === 'review-copy' ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>Kopyala</span>
                      </button>
                    </div>
                    <div className="text-[13.5px] leading-relaxed text-zinc-200 whitespace-pre-wrap">
                      {reviewReport}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: PROCEDURAL DEADLINES & LITIGATION COST CALCULATOR */}
            {activeTab === 'calculators' && (
              <div className="space-y-6">
                <div className="border-b border-white/[0.08] pb-4">
                  <h1 className="font-display text-2xl font-semibold tracking-tight text-white">
                    Süre, Adli Tatil ve Harç Hesaplayıcı
                  </h1>
                  <p className="mt-1 text-sm text-zinc-400">
                    HMK, İİK, İYUK ve CMK kanun yolu sürelerini resmî tatil ve adli tatil kurallarıyla hesaplayın; nispi harç ve AAÜT vekâlet ücretini görün.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {/* Deadline Calculator */}
                  <section className="rounded-xl border border-white/[0.09] bg-[#10131b] p-5 space-y-4">
                    <div className="flex items-center gap-2 border-b border-white/[0.07] pb-3">
                      <CalendarClock className="h-4 w-4 text-[#d4a853]" aria-hidden="true" />
                      <h2 className="text-sm font-semibold text-white">Usul Süresi Hesaplama</h2>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label htmlFor="calc-rule" className="block text-xs font-medium text-zinc-300 mb-1">
                          Kanun Yolu / İşlem Türü
                        </label>
                        <select
                          id="calc-rule"
                          value={selectedRuleId}
                          onChange={(e) => setSelectedRuleId(e.target.value as LegalDeadlineRuleId)}
                          className="w-full rounded-lg border border-white/[0.1] bg-[#090b10] px-3 py-2 text-xs text-white focus:border-[#d4a853] focus:outline-none"
                        >
                          {LEGAL_DEADLINE_RULES.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.label} ({r.statute})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="calc-date" className="block text-xs font-medium text-zinc-300 mb-1">
                          Tebliğ / Başlangıç Tarihi
                        </label>
                        <input
                          id="calc-date"
                          type="date"
                          value={serviceDate}
                          onChange={(e) => setServiceDate(e.target.value)}
                          className="w-full rounded-lg border border-white/[0.1] bg-[#090b10] px-3 py-2 text-xs text-white tabular-nums focus:border-[#d4a853] focus:outline-none"
                        />
                      </div>
                    </div>

                    {deadlineResult && (
                      <div className="rounded-lg border border-white/[0.08] bg-[#090b10] p-4 space-y-2.5">
                        <div className="text-xs text-zinc-400">
                          {deadlineResult.rule.statute} ·{' '}
                          {deadlineResult.rule.subjectToAdliTatil
                            ? 'Adli tatilde süre durur / uzar'
                            : 'Adli tatilde süre işlemeye devam eder'}
                        </div>
                        <div className="text-lg font-semibold text-[#e5be6d] tabular-nums">
                          {deadlineResult.finalExpiryFormatted}
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-300 tabular-nums">
                          <span>
                            Kalan Süre:{' '}
                            <strong
                              className={
                                deadlineResult.remainingDaysFromToday < 0
                                  ? 'text-rose-400'
                                  : deadlineResult.remainingDaysFromToday <= 3
                                    ? 'text-amber-300'
                                    : 'text-emerald-400'
                              }
                            >
                              {deadlineResult.remainingDaysFromToday < 0
                                ? `${Math.abs(deadlineResult.remainingDaysFromToday)} gün geçmiş`
                                : `${deadlineResult.remainingDaysFromToday} gün`}
                            </strong>
                          </span>
                          {deadlineResult.extendedByAdliTatil && (
                            <span className="text-amber-300">Adli tatil uzaması uygulandı (7 Eylül)</span>
                          )}
                          {deadlineResult.extendedByHolidayOrWeekend && (
                            <span className="text-sky-300">Hafta sonu / resmî tatil uzaması uygulandı</span>
                          )}
                        </div>
                        <p className="text-[11.5px] text-zinc-500 leading-relaxed">
                          {deadlineResult.rule.note}
                        </p>
                      </div>
                    )}
                  </section>

                  {/* Cost & Attorney Fee Calculator */}
                  <section className="rounded-xl border border-white/[0.09] bg-[#10131b] p-5 space-y-4">
                    <div className="flex items-center gap-2 border-b border-white/[0.07] pb-3">
                      <Calculator className="h-4 w-4 text-[#d4a853]" aria-hidden="true" />
                      <h2 className="text-sm font-semibold text-white">Harç ve Vekâlet Ücreti</h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="calc-amount" className="block text-xs font-medium text-zinc-300 mb-1">
                          Dava Değeri (TL)
                        </label>
                        <input
                          id="calc-amount"
                          type="number"
                          min={0}
                          step="1000"
                          value={claimAmountInput}
                          onChange={(e) => setClaimAmountInput(e.target.value)}
                          className="w-full rounded-lg border border-white/[0.1] bg-[#090b10] px-3 py-2 text-xs text-white tabular-nums focus:border-[#d4a853] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="calc-court" className="block text-xs font-medium text-zinc-300 mb-1">
                          Görevli Mahkeme
                        </label>
                        <select
                          id="calc-court"
                          value={courtKind}
                          onChange={(e) =>
                            setCourtKind(
                              e.target.value as 'asliye-hukuk' | 'sulh-hukuk' | 'ticaret' | 'is'
                            )
                          }
                          className="w-full rounded-lg border border-white/[0.1] bg-[#090b10] px-3 py-2 text-xs text-white focus:border-[#d4a853] focus:outline-none"
                        >
                          <option value="asliye-hukuk">Asliye Hukuk Mahkemesi</option>
                          <option value="ticaret">Asliye Ticaret Mahkemesi</option>
                          <option value="sulh-hukuk">Sulh Hukuk Mahkemesi</option>
                          <option value="is">İş Mahkemesi</option>
                        </select>
                      </div>
                    </div>

                    <div className="rounded-lg border border-white/[0.08] bg-[#090b10] divide-y divide-white/[0.06] text-xs">
                      <div className="flex items-center justify-between px-3.5 py-2.5">
                        <span className="text-zinc-400">Nispi Karar ve İlam Harcı (Binde 68,31)</span>
                        <span className="font-mono font-medium text-zinc-100 tabular-nums">
                          {formatTry(costResult.nispiKararIlamHarci)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between px-3.5 py-2.5">
                        <span className="text-zinc-400">Dava Açılışında Peşin Harç (1/4)</span>
                        <span className="font-mono font-semibold text-[#e5be6d] tabular-nums">
                          {formatTry(costResult.pesinHarcCeyrek)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between px-3.5 py-2.5">
                        <span className="text-zinc-400">Tahmini Başvurma Harcı</span>
                        <span className="font-mono font-medium text-zinc-100 tabular-nums">
                          {formatTry(costResult.basvurmaHarciTahmini)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between px-3.5 py-2.5">
                        <span className="text-zinc-400">Kademeli Nispi Vekâlet Ücreti (Tahmini)</span>
                        <span className="font-mono font-medium text-emerald-300 tabular-nums">
                          {formatTry(costResult.tahminiVekaletUcreti)}
                        </span>
                      </div>
                    </div>
                  </section>
                </div>
              </div>
            )}

            {/* TAB 5: CASE FILES TRACKER */}
            {activeTab === 'cases' && (
              <div className="space-y-5">
                <div className="border-b border-white/[0.08] pb-4 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h1 className="font-display text-2xl font-semibold tracking-tight text-white">
                      Dava ve Müvekkil Dosyaları
                    </h1>
                    <p className="mt-1 text-sm text-zinc-400">
                      Esas numaralarını, duruşma veya kesin süre tarihlerini ve dosya notlarını yönetin.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {cases.length === 0 && (
                      <button
                        type="button"
                        onClick={() => setCases(PROLEX_SAMPLE_CASES)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] px-3 py-1.5 text-xs text-zinc-300 hover:bg-white/[0.07]"
                      >
                        <span>Örnek Dosyaları Yükle</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setIsAddingCase((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#d4a853] px-3.5 py-1.5 text-xs font-semibold text-[#0b0d12] hover:bg-[#e1b967]"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Yeni Dosya Ekle</span>
                    </button>
                  </div>
                </div>

                {isAddingCase && (
                  <form
                    onSubmit={handleAddCase}
                    className="rounded-xl border border-[#d4a853]/35 bg-[#10131b] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
                  >
                    <input
                      type="text"
                      required
                      value={newCaseTitle}
                      onChange={(e) => setNewCaseTitle(e.target.value)}
                      placeholder="Dava / Dosya Adı"
                      className="rounded-lg border border-white/[0.1] bg-[#090b10] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#d4a853] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={newCaseEsas}
                      onChange={(e) => setNewCaseEsas(e.target.value)}
                      placeholder="Esas No (Örn: 2026/142 E.)"
                      className="rounded-lg border border-white/[0.1] bg-[#090b10] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#d4a853] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={newCaseCourt}
                      onChange={(e) => setNewCaseCourt(e.target.value)}
                      placeholder="Mahkeme / İcra Dairesi"
                      className="rounded-lg border border-white/[0.1] bg-[#090b10] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#d4a853] focus:outline-none"
                    />
                    <select
                      value={newCaseArea}
                      onChange={(e) => setNewCaseArea(e.target.value as ProlexCaseFile['alan'])}
                      className="rounded-lg border border-white/[0.1] bg-[#090b10] px-3 py-2 text-xs text-white focus:border-[#d4a853] focus:outline-none"
                    >
                      <option value="Hukuk">Hukuk</option>
                      <option value="İş">İş</option>
                      <option value="İcra">İcra</option>
                      <option value="Ceza">Ceza</option>
                      <option value="İdare">İdare</option>
                    </select>
                    <input
                      type="text"
                      value={newCaseClient}
                      onChange={(e) => setNewCaseClient(e.target.value)}
                      placeholder="Müvekkil"
                      className="rounded-lg border border-white/[0.1] bg-[#090b10] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#d4a853] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={newCaseOpponent}
                      onChange={(e) => setNewCaseOpponent(e.target.value)}
                      placeholder="Karşı Taraf"
                      className="rounded-lg border border-white/[0.1] bg-[#090b10] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#d4a853] focus:outline-none"
                    />
                    <input
                      type="date"
                      value={newCaseDeadline}
                      onChange={(e) => setNewCaseDeadline(e.target.value)}
                      aria-label="Son tarih veya duruşma günü"
                      className="rounded-lg border border-white/[0.1] bg-[#090b10] px-3 py-2 text-xs text-white tabular-nums focus:border-[#d4a853] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={newCaseNotes}
                      onChange={(e) => setNewCaseNotes(e.target.value)}
                      placeholder="Kısa dosya notu"
                      className="sm:col-span-2 rounded-lg border border-white/[0.1] bg-[#090b10] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#d4a853] focus:outline-none"
                    />
                    <div className="sm:col-span-2 lg:col-span-3 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setIsAddingCase(false)}
                        className="rounded-lg border border-white/[0.1] px-3 py-1.5 text-xs text-zinc-300 hover:bg-white/[0.06]"
                      >
                        İptal
                      </button>
                      <button
                        type="submit"
                        className="rounded-lg bg-[#d4a853] px-4 py-1.5 text-xs font-semibold text-[#0b0d12] hover:bg-[#e1b967]"
                      >
                        Dosyayı Kaydet
                      </button>
                    </div>
                  </form>
                )}

                {/* Search + Filter Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="relative flex-1 min-w-[220px] max-w-sm">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" aria-hidden="true" />
                    <input
                      type="text"
                      value={caseSearch}
                      onChange={(e) => setCaseSearch(e.target.value)}
                      placeholder="Esas no, mahkeme veya taraf ara..."
                      className="w-full rounded-lg border border-white/[0.1] bg-[#10131b] pl-8 pr-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#d4a853] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#10131b] border border-white/[0.08] p-1">
                    {(['Tümü', 'Aktif', 'Duruşma Yaklaşıyor', 'İstinaf / Temyiz', 'Kapandı'] as const).map(
                      (status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setCaseStatusFilter(status)}
                          className={`rounded-md px-2.5 py-1 text-xs transition-colors whitespace-nowrap ${
                            caseStatusFilter === status
                              ? 'bg-[#d4a853] text-[#0b0d12] font-medium'
                              : 'text-zinc-400 hover:text-white'
                          }`}
                        >
                          {status}
                        </button>
                      )
                    )}
                  </div>
                </div>

                {filteredCases.length === 0 ? (
                  <div className="rounded-xl border border-white/[0.08] bg-[#0e1118] px-6 py-10 text-center space-y-3">
                    <p className="text-sm font-medium text-zinc-200">
                      Kayıtlı dava dosyası bulunamadı
                    </p>
                    <p className="text-xs text-zinc-500">
                      Yeni dosya ekleyebilir veya örnek dosyaları yükleyerek takibi hemen deneyebilirsiniz.
                    </p>
                    {cases.length === 0 && (
                      <button
                        type="button"
                        onClick={() => setCases(PROLEX_SAMPLE_CASES)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4a853]/35 bg-[#d4a853]/10 px-3.5 py-2 text-xs font-medium text-amber-100 hover:bg-[#d4a853]/20"
                      >
                        <span>Örnek Dosyaları Yükle</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-white/[0.09] bg-[#10131b]">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-white/[0.08] text-zinc-400">
                          <th className="py-3 px-4 font-medium">Dosya / Esas No</th>
                          <th className="py-3 px-4 font-medium">Mahkeme</th>
                          <th className="py-3 px-4 font-medium">Taraflar</th>
                          <th className="py-3 px-4 font-medium">Son Tarih</th>
                          <th className="py-3 px-4 font-medium">Durum</th>
                          <th className="py-3 px-4 font-medium text-right">İşlem</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06]">
                        {filteredCases.map((c) => (
                          <tr key={c.id} className="hover:bg-white/[0.02]">
                            <td className="py-3 px-4 align-top">
                              <div className="font-medium text-white">{c.title}</div>
                              <div className="mt-0.5 text-zinc-400 tabular-nums">
                                {c.alan} · {c.esasNo}
                              </div>
                            </td>
                            <td className="py-3 px-4 align-top text-zinc-300">{c.mahkeme}</td>
                            <td className="py-3 px-4 align-top text-zinc-300">
                              <div>{c.muvekkil}</div>
                              <div className="text-zinc-500">Karşı: {c.karsiTaraf}</div>
                            </td>
                            <td className="py-3 px-4 align-top font-mono text-zinc-300 tabular-nums">
                              {c.sonTarih || '-'}
                            </td>
                            <td className="py-3 px-4 align-top">
                              <select
                                aria-label={`${c.title} durumu`}
                                value={c.durum}
                                onChange={(e) => {
                                  const nextStatus = e.target.value as ProlexCaseFile['durum'];
                                  setCases((prev) =>
                                    prev.map((item) =>
                                      item.id === c.id ? { ...item, durum: nextStatus } : item
                                    )
                                  );
                                }}
                                className="rounded border border-white/[0.1] bg-[#090b10] px-2 py-1 text-xs text-zinc-200 focus:border-[#d4a853] focus:outline-none"
                              >
                                <option value="Aktif">Aktif</option>
                                <option value="Duruşma Yaklaşıyor">Duruşma Yaklaşıyor</option>
                                <option value="İstinaf / Temyiz">İstinaf / Temyiz</option>
                                <option value="Kapandı">Kapandı</option>
                              </select>
                            </td>
                            <td className="py-3 px-4 align-top text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => {
                                  setResearchInput(`${c.title} (${c.mahkeme}, ${c.esasNo}) — ${c.notlar}`);
                                  setActiveTab('research');
                                }}
                                className="mr-2 text-[#d4a853] hover:underline"
                              >
                                Araştır
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setCases((prev) => prev.filter((item) => item.id !== c.id))
                                }
                                aria-label="Dosyayı sil"
                                className="inline-flex items-center text-zinc-500 hover:text-rose-400"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
