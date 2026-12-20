import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowDownCircle,
  ArrowUpRight,
  Bug,
  Check,
  ExternalLink,
  FileText,
  HelpCircle,
  Info,
  Lock,
  Mic,
  MicOff,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  FEEDBACK_QUICK_TAGS,
  HELP_CENTER_ARTICLES,
  HELP_CENTER_REFERENCE_URL,
  HELP_HOME_REFERENCE_URL,
  HELP_TOPIC_NAV_ITEMS,
  PRIVACY_POLICY_REFERENCE_URL,
  PRIVACY_POLICY_SECTIONS,
  RELEASE_NOTES,
  RELEASE_NOTES_REFERENCE_URL,
  TERMS_OF_SERVICE_REFERENCE_URL,
  TERMS_OF_SERVICE_SECTIONS,
  createBugReportEntry,
  filterHelpCenterArticles,
  loadSubmittedBugReports,
  persistSubmittedBugReport,
  validateBugReportDraft,
  type BugReportCategory,
  type HelpResourceTopicId,
  type SubmittedBugReport,
} from '../lib/helpMenuCatalog.ts';
import type { CloudHataBildirimiRecord } from '../lib/firestoreSync.ts';
import type { SettingsSectionId } from '../lib/settingsCatalog.ts';
import type { PlanTier } from '../types/chat.ts';
import { BrandEmblem } from './Sidebar.tsx';
import { PrivacyCenterView } from './PrivacyCenterView.tsx';
import { DownloadAppsView } from './DownloadAppsView.tsx';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface HelpResourceModalProps {
  initialTopic: HelpResourceTopicId;
  activePlan: PlanTier;
  installPromptEvent?: BeforeInstallPromptEvent | null;
  cloudBugReports?: CloudHataBildirimiRecord[];
  isCloudSignedIn?: boolean;
  onSubmitCloudBugReport?: (report: SubmittedBugReport) => Promise<void>;
  onConsumeInstallPrompt?: () => void;
  onOpenSettingsSection: (section: SettingsSectionId) => void;
  onStartTemporaryChat?: () => void;
  onClose: () => void;
}

const TOPIC_ICONS: Record<HelpResourceTopicId, typeof HelpCircle> = {
  'help-center': HelpCircle,
  'privacy-center': Lock,
  'release-notes': Sparkles,
  'download-apps': ArrowDownCircle,
  terms: FileText,
  'privacy-policy': Info,
  'report-bug': Bug,
};

export function HelpResourceModal({
  initialTopic,
  activePlan,
  installPromptEvent = null,
  cloudBugReports = [],
  isCloudSignedIn = false,
  onSubmitCloudBugReport,
  onConsumeInstallPrompt,
  onOpenSettingsSection,
  onStartTemporaryChat,
  onClose,
}: HelpResourceModalProps) {
  const [topic, setTopic] = useState<HelpResourceTopicId>(initialTopic);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedHelpCategory, setSelectedHelpCategory] = useState<string>('all');

  const [bugCategory, setBugCategory] = useState<BugReportCategory>('arayuz');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [bugSummary, setBugSummary] = useState('');
  const [bugDetails, setBugDetails] = useState('');
  const [bugError, setBugError] = useState<string | null>(null);
  const [showPastReports, setShowPastReports] = useState(false);
  const [isDictating, setIsDictating] = useState(false);
  const [dictationNotice, setDictationNotice] = useState<string | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  const [submittedReports, setSubmittedReports] = useState<SubmittedBugReport[]>(
    loadSubmittedBugReports
  );
  const [latestSubmittedId, setLatestSubmittedId] = useState<string | null>(null);
  const [copiedTicketId, setCopiedTicketId] = useState<string | null>(null);

  useEffect(() => {
    setTopic(initialTopic);
  }, [initialTopic]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore cleanup failure
      }
    };
  }, []);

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

  const currentOrigin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://app.vexa.ai';

  const environmentSummary =
    typeof window !== 'undefined'
      ? `${window.innerWidth}×${window.innerHeight} · Plan: ${activePlan}`
      : `Plan: ${activePlan}`;

  const helpCategories = Array.from(
    new Set(HELP_CENTER_ARTICLES.map((item) => item.category))
  );

  const filteredArticles = filterHelpCenterArticles(
    HELP_CENTER_ARTICLES,
    searchQuery
  ).filter(
    (item) =>
      selectedHelpCategory === 'all' || item.category === selectedHelpCategory
  );

  const toggleQuickTag = (tagId: string) => {
    setSelectedTags((prev) => {
      const next = prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : [...prev, tagId];
      const primary = FEEDBACK_QUICK_TAGS.find((t) => t.id === next[0]);
      if (primary) {
        setBugCategory(primary.category);
      }
      return next;
    });
  };

  const handleToggleDictation = () => {
    if (isDictating) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore
      }
      setIsDictating(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        continuous: boolean;
        onresult: ((ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        continuous: boolean;
        onresult: ((ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
    };

    const SpeechCtor = win.SpeechRecognition ?? win.webkitSpeechRecognition;
    if (!SpeechCtor) {
      setDictationNotice('Bu tarayıcıda sesli giriş desteklenmiyor.');
      window.setTimeout(() => setDictationNotice(null), 2600);
      return;
    }

    try {
      const recognition = new SpeechCtor();
      recognition.lang = 'tr-TR';
      recognition.interimResults = false;
      recognition.continuous = false;
      recognition.onresult = (event) => {
        const idx = event.results.length - 1;
        const transcript = event.results[idx]?.[0]?.transcript?.trim();
        if (transcript) {
          setBugDetails((prev) => (prev.trim() ? `${prev.trim()} ${transcript}` : transcript));
          setBugError(null);
        }
      };
      recognition.onerror = () => {
        setIsDictating(false);
        setDictationNotice('Mikrofon izni alınamadı veya ses algılanamadı.');
        window.setTimeout(() => setDictationNotice(null), 2600);
      };
      recognition.onend = () => {
        setIsDictating(false);
      };
      recognitionRef.current = recognition;
      setDictationNotice(null);
      setIsDictating(true);
      recognition.start();
    } catch {
      setIsDictating(false);
      setDictationNotice('Sesli giriş başlatılamadı.');
    }
  };

  const handleBugSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedDetails = bugDetails.trim();
    const tagLabels = FEEDBACK_QUICK_TAGS.filter((t) => selectedTags.includes(t.id)).map(
      (t) => t.label
    );
    const derivedSummary =
      bugSummary.trim() ||
      (tagLabels.length > 0
        ? tagLabels.join(', ')
        : trimmedDetails.slice(0, 60) || 'Geri bildirim');

    const validationErr = validateBugReportDraft({
      summary: derivedSummary,
      details: trimmedDetails,
    });
    if (validationErr) {
      setBugError(validationErr);
      return;
    }
    const created = createBugReportEntry({
      category: bugCategory,
      summary: derivedSummary,
      details: trimmedDetails,
      environmentNote:
        tagLabels.length > 0
          ? `Etiketler: ${tagLabels.join(', ')} · ${environmentSummary}`
          : environmentSummary,
    });
    const nextList = persistSubmittedBugReport(created);
    setSubmittedReports(nextList);
    setLatestSubmittedId(created.id);
    setBugError(null);
    setBugSummary('');
    setBugDetails('');
    setSelectedTags([]);
    if (isCloudSignedIn && onSubmitCloudBugReport) {
      void onSubmitCloudBugReport(created).catch(() => {
        setBugError('Bildirim yerele kaydedildi ancak buluta aktarılamadı.');
      });
    }
  };

  const handleCopyTicket = async (item: SubmittedBugReport) => {
    const text = `[${item.id}] (${item.category}) ${item.summary}\n${item.details}\nOrtam: ${item.environmentNote}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTicketId(item.id);
      window.setTimeout(() => setCopiedTicketId(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const activeNavMeta =
    HELP_TOPIC_NAV_ITEMS.find((item) => item.id === topic) ??
    HELP_TOPIC_NAV_ITEMS[0];

  const seenIds = new Set(submittedReports.map((r) => r.id));
  const mergedReports: Array<SubmittedBugReport & { syncedToCloud?: boolean }> = [
    ...submittedReports.map((r) => ({
      ...r,
      syncedToCloud: cloudBugReports.some((c) => c.id === r.id),
    })),
    ...cloudBugReports
      .filter((c) => !seenIds.has(c.id))
      .map((c) => ({
        id: c.id,
        category: c.category as BugReportCategory,
        summary: c.summary,
        details: c.details,
        environmentNote: c.environmentNote || '',
        createdAt: new Date(c.createdAt).toISOString(),
        syncedToCloud: true,
      })),
  ];

  // Standalone full-screen "Uygulamaları indir" page
  if (topic === 'download-apps') {
    return (
      <DownloadAppsView
        currentOrigin={currentOrigin}
        installPromptEvent={installPromptEvent}
        onConsumeInstallPrompt={onConsumeInstallPrompt}
        onNavigateHelpTopic={(nextTopic) => setTopic(nextTopic)}
        onOpenSettingsSection={onOpenSettingsSection}
        onClose={onClose}
      />
    );
  }

  // Standalone full-screen "Gizlilik merkezi" experience
  if (topic === 'privacy-center') {
    return (
      <PrivacyCenterView
        isCloudSignedIn={isCloudSignedIn}
        onSubmitCloudRequest={onSubmitCloudBugReport}
        onOpenSettingsSection={onOpenSettingsSection}
        onOpenPrivacyPolicy={() => setTopic('privacy-policy')}
        onOpenHelpCenter={() => setTopic('help-center')}
        onStartTemporaryChat={onStartTemporaryChat}
        onClose={onClose}
      />
    );
  }

  // Standalone "Geri bildirim paylaş" modal matching reference screenshot
  if (topic === 'report-bug') {
    const canSubmit = bugDetails.trim().length >= 10;

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]"
        onClick={onClose}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="feedback-modal-title"
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-[440px] rounded-[24px] border border-white/10 bg-[#2A2A2C] p-5 text-zinc-100 shadow-[0_24px_70px_rgba(0,0,0,0.72)]"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3">
            <h2
              id="feedback-modal-title"
              className="text-[16.5px] font-semibold tracking-tight text-white"
            >
              Geri bildirim paylaş
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Kapat"
              className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleBugSubmit} className="mt-4">
            {/* Selectable Tag Chips */}
            <div className="flex flex-wrap gap-2">
              {FEEDBACK_QUICK_TAGS.map((tag) => {
                const active = selectedTags.includes(tag.id);
                return (
                  <button
                    key={tag.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleQuickTag(tag.id)}
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[12.5px] font-medium transition-colors ${
                      active
                        ? 'border-white bg-white text-black'
                        : 'border-white/15 bg-transparent text-zinc-200 hover:bg-white/[0.08]'
                    }`}
                  >
                    {active ? (
                      <Check className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
                    ) : (
                      <Plus className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span>{tag.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Required Details Textarea + Voice Mic */}
            <div className="relative mt-4">
              <textarea
                id="feedback-details"
                rows={4}
                value={bugDetails}
                onChange={(e) => {
                  setBugDetails(e.target.value);
                  if (bugError) setBugError(null);
                }}
                placeholder="Ayrıntıları paylaşın (zorunlu)"
                aria-label="Ayrıntıları paylaşın (zorunlu)"
                maxLength={2000}
                className="w-full resize-y rounded-2xl border border-white/15 bg-[#232325] px-4 py-3 pr-11 text-[13.5px] leading-relaxed text-white placeholder:text-zinc-400 focus:border-white/30 focus:outline-none min-h-[116px]"
              />
              <button
                type="button"
                onClick={handleToggleDictation}
                aria-label={isDictating ? 'Sesli girişi durdur' : 'Sesli giriş (tr-TR)'}
                title={isDictating ? 'Dinleniyor... Durdurmak için tıklayın' : 'Türkçe sesli giriş'}
                className={`absolute bottom-3 right-3 flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
                  isDictating
                    ? 'bg-rose-500/20 text-rose-400 ring-1 ring-rose-500/40 animate-pulse'
                    : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {isDictating ? (
                  <MicOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Mic className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            {dictationNotice && (
              <p className="mt-2 text-[11.5px] text-amber-300" role="status">
                {dictationNotice}
              </p>
            )}

            {bugError && (
              <p role="alert" className="mt-2 text-[12px] text-rose-400">
                {bugError}
              </p>
            )}

            {latestSubmittedId && !bugError && (
              <p role="status" className="mt-2 text-[12px] text-emerald-400">
                Geri bildiriminiz kaydedildi ({latestSubmittedId}
                {isCloudSignedIn ? ' · Buluta eşitlendi' : ''}).
              </p>
            )}

            {/* Disclaimer Line */}
            <p className="mt-4 text-[12px] leading-relaxed text-zinc-400">
              Geri bildirimin, Vexa’yı geliştirmek için kullanılabilir.{' '}
              <button
                type="button"
                onClick={() => setTopic('privacy-policy')}
                className="underline underline-offset-2 text-zinc-200 hover:text-white"
              >
                Daha fazla bilgi edin
              </button>
              .
            </p>

            {/* Footer Actions */}
            <div className="mt-4 flex items-center justify-between gap-3">
              {mergedReports.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setShowPastReports((prev) => !prev)}
                  className="text-[12px] font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
                >
                  {showPastReports
                    ? 'Geçmişi gizle'
                    : `Kaydedilenler (${mergedReports.length})`}
                </button>
              ) : (
                <span />
              )}

              <button
                type="submit"
                className={`h-9 rounded-full px-5 text-[13px] font-semibold transition-colors ${
                  canSubmit
                    ? 'bg-white text-black hover:bg-zinc-200'
                    : 'bg-white/15 text-zinc-400 hover:bg-white/20 hover:text-zinc-200'
                }`}
              >
                Gönder
              </button>
            </div>
          </form>

          {/* Optional Collapsible Saved History */}
          {showPastReports && mergedReports.length > 0 && (
            <div className="mt-4 max-h-44 overflow-y-auto border-t border-white/10 pt-3 space-y-2.5">
              {mergedReports.map((rep) => (
                <div
                  key={rep.id}
                  className="flex items-start justify-between gap-2.5 rounded-xl bg-black/25 px-3 py-2"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-400">
                      <span className="font-mono text-zinc-300">{rep.id}</span>
                      {rep.syncedToCloud && (
                        <span className="text-emerald-400">· Bulut</span>
                      )}
                    </div>
                    <div className="truncate text-[12.5px] font-medium text-white">
                      {rep.summary}
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-[11.5px] text-zinc-400">
                      {rep.details}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopyTicket(rep)}
                    className="shrink-0 rounded-lg border border-white/10 px-2 py-1 text-[11px] text-zinc-300 hover:bg-white/10"
                  >
                    {copiedTicketId === rep.id ? 'Kopyalandı' : 'Kopyala'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Vexa — ${activeNavMeta.label}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-0 sm:p-6"
    >
      <div className="flex h-full w-full max-w-[960px] flex-col overflow-hidden bg-[#161619] text-zinc-100 sm:h-[min(680px,90vh)] sm:rounded-2xl sm:border sm:border-white/10 sm:shadow-2xl">
        {/* Top Bar */}
        <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-white/[0.08] px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <BrandEmblem sizeClass="h-6 w-6" />
            <span className="truncate font-display text-[15px] font-semibold text-white">
              Vexa
            </span>
            <span className="text-zinc-600" aria-hidden="true">
              /
            </span>
            <span className="truncate text-[13.5px] text-zinc-300">
              {activeNavMeta.label}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Yardım penceresini kapat"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        {/* Mobile Horizontal Tabs */}
        <div className="flex shrink-0 gap-1 overflow-x-auto border-b border-white/[0.08] px-3 py-2 lg:hidden">
          {HELP_TOPIC_NAV_ITEMS.map((item) => {
            const isSelected = item.id === topic;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTopic(item.id)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-colors ${
                  isSelected
                    ? 'bg-white/[0.12] text-white'
                    : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* Desktop Left Rail */}
          <nav
            aria-label="Yardım ve politika bölümleri"
            className="hidden w-[228px] shrink-0 flex-col border-r border-white/[0.08] bg-[#121215] p-3 lg:flex overflow-y-auto"
          >
            <div className="px-2.5 pb-1.5 pt-1 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              Kaynaklar
            </div>
            <div className="space-y-0.5">
              {HELP_TOPIC_NAV_ITEMS.filter((i) => i.group === 'kaynaklar').map(
                (item) => {
                  const Icon = TOPIC_ICONS[item.id];
                  const active = item.id === topic;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTopic(item.id)}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13.5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                        active
                          ? 'bg-white/[0.1] font-medium text-white'
                          : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                }
              )}
            </div>

            <div className="my-3 border-t border-white/[0.08]" role="separator" />

            <div className="px-2.5 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              Politikalar ve Destek
            </div>
            <div className="space-y-0.5">
              {HELP_TOPIC_NAV_ITEMS.filter((i) => i.group === 'politikalar').map(
                (item) => {
                  const Icon = TOPIC_ICONS[item.id];
                  const active = item.id === topic;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTopic(item.id)}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13.5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                        active
                          ? 'bg-white/[0.1] font-medium text-white'
                          : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                }
              )}
            </div>
          </nav>

          {/* Main Content Area */}
          <div className="min-w-0 flex-1 overflow-y-auto px-5 py-6 sm:px-8 sm:py-7">
            {topic === 'help-center' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-white">
                      Yardım merkezi
                    </h2>
                    <p className="mt-1 text-[13.5px] text-zinc-400">
                      Vexa kullanımı, güvenlik ayarları, eklentiler ve çalışma alanı rehberleri
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={HELP_HOME_REFERENCE_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3.5 py-2 text-[12.5px] font-medium text-zinc-200 hover:bg-white/[0.08] hover:text-white transition-colors"
                    >
                      <span>Yardım al</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <a
                      href={HELP_CENTER_REFERENCE_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3.5 py-2 text-[12.5px] font-medium text-zinc-200 hover:bg-white/[0.08] hover:text-white transition-colors"
                    >
                      <span>Resmi rehber koleksiyonu</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                {/* Quick Jump Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { id: 'privacy-center' as const, label: 'Gizlilik merkezi', icon: Lock },
                    { id: 'release-notes' as const, label: 'Sürüm notları', icon: Sparkles },
                    { id: 'download-apps' as const, label: 'Uygulamaları indir', icon: ArrowDownCircle },
                    { id: 'report-bug' as const, label: 'Geri bildirim', icon: Bug },
                  ].map((card) => {
                    const CardIcon = card.icon;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => setTopic(card.id)}
                        className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-left text-[12.5px] font-medium text-zinc-200 hover:border-white/20 hover:bg-white/[0.07] hover:text-white transition-colors"
                      >
                        <CardIcon className="h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
                        <span className="truncate">{card.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Search + Category Filter Chips */}
                <div className="space-y-3">
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Rehberlerde ara (ör. profil, eklenti, güvenlik, bellek)..."
                      aria-label="Yardım rehberlerinde ara"
                      className="w-full rounded-xl border border-white/12 bg-black/40 py-2.5 pl-9 pr-3.5 text-[13.5px] text-zinc-100 placeholder:text-zinc-500 focus:border-blue-500/60 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="Rehber kategorileri">
                    <button
                      type="button"
                      onClick={() => setSelectedHelpCategory('all')}
                      className={`rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
                        selectedHelpCategory === 'all'
                          ? 'bg-white text-black'
                          : 'border border-white/12 text-zinc-300 hover:bg-white/[0.07] hover:text-white'
                      }`}
                    >
                      Tümü ({HELP_CENTER_ARTICLES.length})
                    </button>
                    {helpCategories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedHelpCategory(cat)}
                        className={`rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
                          selectedHelpCategory === cat
                            ? 'bg-white text-black'
                            : 'border border-white/12 text-zinc-300 hover:bg-white/[0.07] hover:text-white'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="divide-y divide-white/[0.08]">
                  {filteredArticles.length === 0 ? (
                    <p className="py-8 text-center text-[13.5px] text-zinc-400">
                      Aramanızla eşleşen yardım rehberi bulunamadı.
                    </p>
                  ) : (
                    filteredArticles.map((article) => (
                      <section key={article.id} className="py-5 first:pt-2 last:pb-2">
                        <div className="text-[12px] font-medium text-blue-400">
                          {article.category}
                        </div>
                        <h3 className="mt-1 text-[15px] font-semibold text-white">
                          {article.title}
                        </h3>
                        <p className="mt-1.5 text-[13.5px] leading-relaxed text-zinc-300">
                          {article.summary}
                        </p>
                        <ul className="mt-3 space-y-1.5 text-[13px] text-zinc-400">
                          {article.steps.map((step, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-zinc-500" />
                              <span>{step}</span>
                            </li>
                          ))}
                        </ul>
                        {article.settingsSection && article.actionLabel && (
                          <button
                            type="button"
                            onClick={() => onOpenSettingsSection(article.settingsSection!)}
                            className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-blue-400 hover:text-blue-300 transition-colors"
                          >
                            <span>{article.actionLabel}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </section>
                    ))
                  )}
                </div>
              </div>
            )}

            {topic === 'release-notes' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-white">
                      Sürüm notları
                    </h2>
                    <p className="mt-1 text-[13.5px] text-zinc-400">
                      Vexa masaüstü ve web deneyimindeki güncel iyileştirmeler
                    </p>
                  </div>
                  <a
                    href={RELEASE_NOTES_REFERENCE_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3.5 py-2 text-[12.5px] font-medium text-zinc-200 hover:bg-white/[0.08] hover:text-white transition-colors"
                  >
                    <span>Resmi sürüm notlarını aç</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>

                <div className="divide-y divide-white/[0.08]">
                  {RELEASE_NOTES.map((note) => (
                    <article key={note.id} className="py-5 first:pt-2 last:pb-2">
                      <div className="text-[12px] font-medium text-zinc-400">
                        {note.dateLabel}
                      </div>
                      <h3 className="mt-1 text-[15.5px] font-semibold text-white">
                        {note.title}
                      </h3>
                      <p className="mt-1.5 text-[13.5px] leading-relaxed text-zinc-300">
                        {note.summary}
                      </p>
                      <ul className="mt-3 space-y-1.5 text-[13px] text-zinc-400">
                        {note.highlights.map((line, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-blue-400" />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {topic === 'terms' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-white">
                      Hizmet Şartları
                    </h2>
                    <p className="mt-1 text-[12.5px] text-zinc-400">
                      Son güncelleme: 19 Aralık 2026 · Vexa
                    </p>
                  </div>
                  <a
                    href={TERMS_OF_SERVICE_REFERENCE_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3.5 py-2 text-[12.5px] font-medium text-zinc-200 hover:bg-white/[0.08] hover:text-white transition-colors"
                  >
                    <span>Resmi metni aç</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>

                <div className="divide-y divide-white/[0.08]">
                  {TERMS_OF_SERVICE_SECTIONS.map((sec) => (
                    <section key={sec.id} className="py-5 first:pt-2 last:pb-2">
                      <h3 className="text-[15px] font-semibold text-white">
                        {sec.heading}
                      </h3>
                      <div className="mt-2 space-y-2.5 text-[13.5px] leading-relaxed text-zinc-300">
                        {sec.paragraphs.map((p, idx) => (
                          <p key={idx}>{p}</p>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              </div>
            )}

            {topic === 'privacy-policy' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-white">
                      Gizlilik Politikası
                    </h2>
                    <p className="mt-1 text-[12.5px] text-zinc-400">
                      Son güncelleme: 19 Aralık 2026 · Vexa
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={PRIVACY_POLICY_REFERENCE_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3.5 py-2 text-[12.5px] font-medium text-zinc-200 hover:bg-white/[0.08] hover:text-white transition-colors"
                    >
                      <span>Resmi metni aç</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => onOpenSettingsSection('data-controls')}
                      className="rounded-lg border border-white/15 px-3.5 py-2 text-[12.5px] font-medium text-zinc-200 hover:bg-white/[0.08] transition-colors"
                    >
                      Veri kontrollerini aç
                    </button>
                  </div>
                </div>

                <div className="divide-y divide-white/[0.08]">
                  {PRIVACY_POLICY_SECTIONS.map((sec) => (
                    <section key={sec.id} className="py-5 first:pt-2 last:pb-2">
                      <h3 className="text-[15px] font-semibold text-white">
                        {sec.heading}
                      </h3>
                      <div className="mt-2 space-y-2.5 text-[13.5px] leading-relaxed text-zinc-300">
                        {sec.paragraphs.map((p, idx) => (
                          <p key={idx}>{p}</p>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
