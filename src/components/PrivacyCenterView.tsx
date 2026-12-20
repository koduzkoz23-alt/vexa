import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowDownCircle,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ExternalLink,
  Folder,
  KeyRound,
  Lock,
  MapPin,
  Megaphone,
  MessageCircle,
  MessageCircleDashed,
  Puzzle,
  ShieldCheck,
  SlidersHorizontal,
  Smile,
  UserCheck,
  UserRoundCheck,
  X,
} from 'lucide-react';
import cardWorldImg from '../assets/images/privacy_card_world_1797693722421.jpg';
import cardSecurityImg from '../assets/images/privacy_card_security_1797693722548.jpg';
import cardFilterImg from '../assets/images/privacy_card_filter_1797693721577.jpg';
import cardLockdownImg from '../assets/images/privacy_card_lockdown_1797693724929.jpg';
import {
  HELP_HOME_REFERENCE_URL,
  PRIVACY_CENTER_APPROACH_CARDS,
  PRIVACY_CENTER_ARTICLES,
  PRIVACY_CENTER_OPTIONS,
  PRIVACY_PORTAL_REFERENCE_URL,
  createBugReportEntry,
  persistSubmittedBugReport,
  type PrivacyApproachCardItem,
  type PrivacyCenterOptionItem,
  type PrivacyCenterSubCard,
  type PrivacyGuideArticle,
  type SubmittedBugReport,
} from '../lib/helpMenuCatalog.ts';
import type { SettingsSectionId } from '../lib/settingsCatalog.ts';

interface PrivacyCenterViewProps {
  isCloudSignedIn?: boolean;
  onSubmitCloudRequest?: (report: SubmittedBugReport) => Promise<void>;
  onOpenSettingsSection: (section: SettingsSectionId) => void;
  onOpenPrivacyPolicy: () => void;
  onOpenHelpCenter: () => void;
  onStartTemporaryChat?: () => void;
  onClose: () => void;
}

const OPTION_ICONS: Record<PrivacyCenterOptionItem['id'], typeof Smile> = {
  personalized: Smile,
  'chat-privacy': MessageCircle,
  'data-usage': UserCheck,
};

const SUBCARD_ICONS: Record<PrivacyCenterSubCard['id'], typeof Smile> = {
  memory: BookOpen,
  'personalized-ads': Megaphone,
  location: MapPin,
  'temporary-chat': MessageCircleDashed,
  'locked-chats': Lock,
  'plugins-apps': Puzzle,
  mfa: KeyRound,
  'model-improvement': BarChart3,
  'export-delete': ArrowDownCircle,
};

const APPROACH_ICONS: Record<PrivacyApproachCardItem['id'], typeof Folder> = {
  'no-sell': Folder,
  'keep-safe': ShieldCheck,
  'you-control': UserRoundCheck,
  'model-training': SlidersHorizontal,
};

const ARTICLE_COVERS: Record<
  PrivacyGuideArticle['id'],
  { src: string; fallbackGradient: string; showShieldOverlay?: boolean }
> = {
  'world-knowledge': {
    src: cardWorldImg,
    fallbackGradient:
      'linear-gradient(135deg, #38bdf8 0%, #bae6fd 58%, #fef3c7 100%)',
  },
  'account-security': {
    src: cardSecurityImg,
    fallbackGradient:
      'linear-gradient(135deg, #c2784b 0%, #64849c 55%, #f5f0e1 100%)',
  },
  'privacy-filter': {
    src: cardFilterImg,
    fallbackGradient:
      'linear-gradient(135deg, #062834 0%, #0ea5c6 50%, #07202b 100%)',
  },
  'lockdown-mode': {
    src: cardLockdownImg,
    fallbackGradient:
      'linear-gradient(135deg, #8fb2a6 0%, #d4cfa4 48%, #77a3a6 100%)',
    showShieldOverlay: true,
  },
};

type PrivacyRequestType =
  | 'export'
  | 'delete'
  | 'correction'
  | 'access';

const REQUEST_TYPE_LABELS: Record<PrivacyRequestType, string> = {
  export: 'Veri dışa aktarma talebi',
  delete: 'Veri silme talebi',
  correction: 'Bilgi düzeltme talebi',
  access: 'Veri erişim talebi',
};

function PrivacyHeroEmblem() {
  return (
    <div
      className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-[0_6px_24px_rgba(255,255,255,0.12)]"
      aria-hidden="true"
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M11 4.2L5.5 6.4V11.2C5.5 14.9 7.8 18.2 11 19.6C14.2 18.2 16.5 14.9 16.5 11.2V6.4L11 4.2Z"
          fill="#DBEAFE"
          stroke="#2563EB"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <rect
          x="12"
          y="11"
          width="7.5"
          height="6.2"
          rx="1.6"
          fill="#FFFFFF"
          stroke="#2563EB"
          strokeWidth="1.5"
        />
        <path
          d="M13.8 11V9.6C13.8 8.5 14.7 7.6 15.75 7.6C16.8 7.6 17.7 8.5 17.7 9.6V11"
          stroke="#2563EB"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export function PrivacyCenterView({
  isCloudSignedIn = false,
  onSubmitCloudRequest,
  onOpenSettingsSection,
  onOpenPrivacyPolicy,
  onOpenHelpCenter,
  onStartTemporaryChat,
  onClose,
}: PrivacyCenterViewProps) {
  const [expandedOptionId, setExpandedOptionId] = useState<
    PrivacyCenterOptionItem['id'] | null
  >(null);
  const [activeApproachCard, setActiveApproachCard] =
    useState<PrivacyApproachCardItem | null>(null);
  const [activeArticle, setActiveArticle] =
    useState<PrivacyGuideArticle | null>(null);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Privacy request form state
  const [requestType, setRequestType] = useState<PrivacyRequestType>('export');
  const [requestEmail, setRequestEmail] = useState('');
  const [requestNote, setRequestNote] = useState('');
  const [requestError, setRequestError] = useState<string | null>(null);
  const [submittedRequestId, setSubmittedRequestId] = useState<string | null>(
    null
  );

  // Close inner overlays before leaving the Privacy Center
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (activeArticle) {
        e.stopPropagation();
        setActiveArticle(null);
      } else if (activeApproachCard) {
        e.stopPropagation();
        setActiveApproachCard(null);
      } else if (isRequestModalOpen) {
        e.stopPropagation();
        setIsRequestModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [activeArticle, activeApproachCard, isRequestModalOpen]);

  const handleRequestSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedEmail = requestEmail.trim();
    const trimmedNote = requestNote.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setRequestError('Lütfen geçerli bir e-posta adresi girin.');
      return;
    }
    if (trimmedNote.length < 10) {
      setRequestError('Lütfen talebinizi kısaca açıklayın (en az 10 karakter).');
      return;
    }
    const created = createBugReportEntry({
      category: 'guvenlik',
      summary: REQUEST_TYPE_LABELS[requestType],
      details: trimmedNote,
      environmentNote: `Gizlilik talebi · E-posta: ${trimmedEmail}`,
    });
    persistSubmittedBugReport(created);
    setSubmittedRequestId(created.id);
    setRequestError(null);
    setRequestNote('');
    if (isCloudSignedIn && onSubmitCloudRequest) {
      void onSubmitCloudRequest(created).catch(() => {
        setRequestError('Talep yerele kaydedildi ancak buluta aktarılamadı.');
      });
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-center-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-black text-zinc-100"
    >
      {/* Top-Left Back Button */}
      <div className="sticky top-0 z-20 flex h-14 items-center px-3 sm:px-5 bg-gradient-to-b from-black via-black/95 to-transparent pointer-events-none">
        <button
          type="button"
          onClick={onClose}
          aria-label="Geri dön"
          className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-lg text-zinc-300 transition-colors duration-150 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Main Centered Editorial Column */}
      <main className="mx-auto w-full max-w-[660px] px-5 pt-4 pb-24 sm:px-6">
        {/* Hero */}
        <header className="flex flex-col items-center text-center">
          <PrivacyHeroEmblem />
          <h1
            id="privacy-center-title"
            className="mt-4 text-[26px] font-semibold tracking-tight text-white [text-wrap:balance]"
          >
            Gizlilik merkezi
          </h1>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-zinc-400 max-w-md">
            Gizlilik hakkında net yanıtlar. Kontrolü elinde tutmanın kolay yolları.
          </p>
        </header>

        {/* Section 1: Seçeneklerini keşfet */}
        <section className="mt-12" aria-labelledby="explore-options-heading">
          <h2
            id="explore-options-heading"
            className="mb-3 text-[15px] font-semibold tracking-tight text-white"
          >
            Seçeneklerini keşfet
          </h2>
          <div className="border-t border-white/[0.1] divide-y divide-white/[0.1] border-b">
            {PRIVACY_CENTER_OPTIONS.map((item) => {
              const Icon = OPTION_ICONS[item.id];
              const isOpen = expandedOptionId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setExpandedOptionId((prev) =>
                        prev === item.id ? null : item.id
                      )
                    }
                    className="flex w-full items-center justify-between gap-4 py-4 text-left transition-colors duration-150 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500"
                  >
                    <span className="flex min-w-0 items-center gap-3.5">
                      <Icon
                        className="h-[18px] w-[18px] shrink-0 text-zinc-300"
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                      <span className="text-[13.5px] font-medium text-zinc-100">
                        {item.title}
                      </span>
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-white' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen && (
                    <div className="pb-5 pt-1 space-y-3.5">
                      <p className="text-[12.5px] leading-relaxed text-zinc-300">
                        {item.summary}
                      </p>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {item.subCards.map((sub) => {
                          const SubIcon = SUBCARD_ICONS[sub.id];
                          return (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => {
                                if (
                                  sub.actionType === 'temporary-chat' &&
                                  onStartTemporaryChat
                                ) {
                                  onStartTemporaryChat();
                                  onClose();
                                } else {
                                  onOpenSettingsSection(sub.settingsSection);
                                }
                              }}
                              className="group flex min-h-[118px] flex-col items-start justify-start rounded-xl border border-white/[0.12] bg-black p-4 text-left transition-colors duration-150 hover:border-white/25 hover:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                            >
                              <SubIcon
                                className="h-[18px] w-[18px] text-sky-400 transition-transform duration-150 group-hover:scale-105"
                                strokeWidth={1.6}
                                aria-hidden="true"
                              />
                              <h3 className="mt-2.5 text-[13.5px] font-medium leading-snug text-zinc-100">
                                {sub.title}
                              </h3>
                              <p className="mt-1.5 text-[12px] leading-relaxed text-zinc-400">
                                {sub.description}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 2: Gizliliğe yaklaşımımız */}
        <section className="mt-12" aria-labelledby="approach-heading">
          <h2
            id="approach-heading"
            className="mb-3.5 text-[15px] font-semibold tracking-tight text-white"
          >
            Gizliliğe yaklaşımımız
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {PRIVACY_CENTER_APPROACH_CARDS.map((card) => {
              const Icon = APPROACH_ICONS[card.id];
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setActiveApproachCard(card)}
                  className="group flex min-h-[126px] flex-col items-start justify-start rounded-xl border border-white/[0.12] bg-black p-5 text-left transition-colors duration-150 hover:border-white/25 hover:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <Icon
                    className="h-[18px] w-[18px] text-sky-400 transition-transform duration-150 group-hover:scale-105"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <h3 className="mt-2.5 text-[13.5px] font-medium leading-snug text-zinc-100">
                    {card.title}
                  </h3>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 3: Daha fazla bilgi edin ve harekete geç */}
        <section className="mt-12" aria-labelledby="learn-more-heading">
          <h2
            id="learn-more-heading"
            className="mb-3.5 text-[15px] font-semibold tracking-tight text-white"
          >
            Daha fazla bilgi edin ve harekete geç
          </h2>
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            {PRIVACY_CENTER_ARTICLES.map((article) => {
              const cover = ARTICLE_COVERS[article.id];
              const isBroken = Boolean(failedImages[article.id]);
              return (
                <button
                  key={article.id}
                  type="button"
                  onClick={() => setActiveArticle(article)}
                  className="group flex flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-xl"
                >
                  <div
                    className="relative aspect-square w-full overflow-hidden rounded-[12px] border border-white/[0.08]"
                    style={{ background: cover.fallbackGradient }}
                  >
                    {!isBroken && (
                      <img
                        src={cover.src}
                        alt={article.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [article.id]: true,
                          }))
                        }
                        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                      />
                    )}
                    {cover.showShieldOverlay && (
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 backdrop-blur-[2px]">
                          <ShieldCheck
                            className="h-6 w-6 text-white drop-shadow-sm"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                  <h3 className="mt-2.5 text-[12.5px] font-semibold leading-snug text-zinc-100 group-hover:text-white transition-colors">
                    {article.title}
                  </h3>
                  <p className="mt-1 text-[11px] text-zinc-400 tabular-nums">
                    {article.category} · {article.readTime}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 4: Yararlı kaynaklar */}
        <section className="mt-12" aria-labelledby="helpful-resources-heading">
          <h2
            id="helpful-resources-heading"
            className="mb-3.5 text-[15px] font-semibold tracking-tight text-white"
          >
            Yararlı kaynaklar
          </h2>
          <div className="overflow-hidden rounded-xl border border-white/[0.12] bg-black divide-y divide-white/[0.1]">
            <button
              type="button"
              onClick={onOpenPrivacyPolicy}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[13.5px] font-medium text-zinc-100 transition-colors duration-150 hover:bg-white/[0.04] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500"
            >
              <span>Gizlilik politikası</span>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-zinc-400"
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={() => {
                setSubmittedRequestId(null);
                setRequestError(null);
                setIsRequestModalOpen(true);
              }}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[13.5px] font-medium text-zinc-100 transition-colors duration-150 hover:bg-white/[0.04] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500"
            >
              <span>Gizlilik talebi gönder</span>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-zinc-400"
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={onOpenHelpCenter}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[13.5px] font-medium text-zinc-100 transition-colors duration-150 hover:bg-white/[0.04] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500"
            >
              <span>Yardım al</span>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-zinc-400"
                aria-hidden="true"
              />
            </button>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-[12px] text-zinc-500">
            <span>Resmi bağlantılar:</span>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href={PRIVACY_PORTAL_REFERENCE_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-zinc-400 hover:text-white transition-colors"
              >
                <span>Gizlilik talebi portalı</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              <a
                href={HELP_HOME_REFERENCE_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-zinc-400 hover:text-white transition-colors"
              >
                <span>Resmi yardım merkezi</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Approach Card Detail Dialog */}
      {activeApproachCard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-[2px]"
          onClick={() => setActiveApproachCard(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="approach-detail-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[460px] rounded-2xl border border-white/15 bg-[#121214] p-6 text-zinc-100 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <h3
                id="approach-detail-title"
                className="text-[16px] font-semibold leading-snug text-white"
              >
                {activeApproachCard.title}
              </h3>
              <button
                type="button"
                onClick={() => setActiveApproachCard(null)}
                aria-label="Kapat"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-3 text-[13.5px] leading-relaxed text-zinc-300">
              {activeApproachCard.description}
            </p>
            <ul className="mt-4 space-y-2 text-[13px] text-zinc-400">
              {activeApproachCard.highlights.map((line, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-sky-400"
                    aria-hidden="true"
                  />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setActiveApproachCard(null)}
                className="rounded-lg px-3.5 py-2 text-[13px] font-medium text-zinc-300 hover:bg-white/[0.08] hover:text-white transition-colors"
              >
                Kapat
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = activeApproachCard.settingsSection;
                  setActiveApproachCard(null);
                  onOpenSettingsSection(target);
                }}
                className="rounded-lg bg-white px-4 py-2 text-[13px] font-semibold text-black hover:bg-zinc-200 transition-colors"
              >
                {activeApproachCard.actionLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Editorial Guide Article Reader Dialog */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-[2px]"
          onClick={() => setActiveArticle(null)}
        >
          <article
            role="dialog"
            aria-modal="true"
            aria-labelledby="article-reader-title"
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88vh] w-full max-w-[540px] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#121214] text-zinc-100 shadow-2xl"
          >
            <div
              className="relative h-40 w-full shrink-0 overflow-hidden"
              style={{
                background: ARTICLE_COVERS[activeArticle.id].fallbackGradient,
              }}
            >
              {!failedImages[activeArticle.id] && (
                <img
                  src={ARTICLE_COVERS[activeArticle.id].src}
                  alt={activeArticle.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#121214] via-black/30 to-black/20" />
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Makaleyi kapat"
                className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/80 transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-y-auto px-6 pb-6 pt-3">
              <p className="text-[12px] text-zinc-400 tabular-nums">
                {activeArticle.category} · {activeArticle.readTime}
              </p>
              <h3
                id="article-reader-title"
                className="mt-1.5 text-[20px] font-semibold leading-snug text-white"
              >
                {activeArticle.title}
              </h3>
              <p className="mt-2.5 text-[13.5px] leading-relaxed text-zinc-300">
                {activeArticle.summary}
              </p>

              <div className="mt-5 divide-y divide-white/[0.08] border-t border-white/[0.08]">
                {activeArticle.sections.map((sec) => (
                  <section key={sec.heading} className="py-4">
                    <h4 className="text-[14px] font-semibold text-white">
                      {sec.heading}
                    </h4>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">
                      {sec.body}
                    </p>
                  </section>
                ))}
              </div>

              <div className="mt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveArticle(null)}
                  className="rounded-lg px-3.5 py-2 text-[13px] font-medium text-zinc-300 hover:bg-white/[0.08] hover:text-white transition-colors"
                >
                  Kapat
                </button>
                {activeArticle.settingsSection && activeArticle.actionLabel && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = activeArticle.settingsSection!;
                      setActiveArticle(null);
                      onOpenSettingsSection(target);
                    }}
                    className="rounded-lg bg-white px-4 py-2 text-[13px] font-semibold text-black hover:bg-zinc-200 transition-colors"
                  >
                    {activeArticle.actionLabel}
                  </button>
                )}
              </div>
            </div>
          </article>
        </div>
      )}

      {/* Privacy Request Modal */}
      {isRequestModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-[2px]"
          onClick={() => setIsRequestModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="privacy-request-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[460px] rounded-2xl border border-white/15 bg-[#121214] p-6 text-zinc-100 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3
                  id="privacy-request-title"
                  className="text-[16.5px] font-semibold text-white"
                >
                  Gizlilik talebi gönder
                </h3>
                <p className="mt-1 text-[12.5px] text-zinc-400">
                  Veri dışa aktarma, erişim, düzeltme veya silme talebi oluşturun
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsRequestModalOpen(false)}
                aria-label="Kapat"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleRequestSubmit} className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="privacy-request-type"
                  className="block text-[12px] font-medium text-zinc-300"
                >
                  Talep türü
                </label>
                <select
                  id="privacy-request-type"
                  value={requestType}
                  onChange={(e) =>
                    setRequestType(e.target.value as PrivacyRequestType)
                  }
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#1B1B1F] px-3 py-2 text-[13px] text-white focus:border-white/35 focus:outline-none"
                >
                  <option value="export">Veri dışa aktarma talebi</option>
                  <option value="delete">Veri silme talebi</option>
                  <option value="correction">Bilgi düzeltme talebi</option>
                  <option value="access">Veri erişim talebi</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="privacy-request-email"
                  className="block text-[12px] font-medium text-zinc-300"
                >
                  E-posta adresi
                </label>
                <input
                  id="privacy-request-email"
                  type="email"
                  value={requestEmail}
                  onChange={(e) => {
                    setRequestEmail(e.target.value);
                    if (requestError) setRequestError(null);
                  }}
                  placeholder="ornek@eposta.com"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#1B1B1F] px-3 py-2 text-[13px] text-white placeholder:text-zinc-500 focus:border-white/35 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="privacy-request-note"
                  className="block text-[12px] font-medium text-zinc-300"
                >
                  Açıklama
                </label>
                <textarea
                  id="privacy-request-note"
                  rows={3}
                  value={requestNote}
                  onChange={(e) => {
                    setRequestNote(e.target.value);
                    if (requestError) setRequestError(null);
                  }}
                  placeholder="Talebinizle ilgili ayrıntıları paylaşın..."
                  className="mt-1.5 w-full resize-y rounded-xl border border-white/15 bg-[#1B1B1F] px-3 py-2 text-[13px] text-white placeholder:text-zinc-500 focus:border-white/35 focus:outline-none"
                />
              </div>

              {requestError && (
                <p role="alert" className="text-[12px] text-rose-400">
                  {requestError}
                </p>
              )}

              {submittedRequestId && !requestError && (
                <p role="status" className="text-[12px] text-emerald-400">
                  Talebiniz kaydedildi ({submittedRequestId}
                  {isCloudSignedIn ? ' · Buluta eşitlendi' : ''}).
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsRequestModalOpen(false);
                      onOpenSettingsSection('data-controls');
                    }}
                    className="text-[12.5px] font-medium text-zinc-400 hover:text-white transition-colors"
                  >
                    Veri kontrollerini aç
                  </button>
                  <a
                    href={PRIVACY_PORTAL_REFERENCE_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[12.5px] font-medium text-sky-400 hover:text-sky-300 transition-colors"
                  >
                    <span>Resmi portal</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-white px-4 py-2 text-[13px] font-semibold text-black hover:bg-zinc-200 transition-colors"
                >
                  Talebi gönder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
