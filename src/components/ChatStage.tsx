import { useEffect, useRef, useState } from 'react';
import {
  Archive,
  Atom,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Compass,
  Copy,
  FileCheck2,
  FileText,
  Folder,
  FolderInput,
  FolderPlus,
  GitBranch,
  Lock,
  Menu,
  MessageCircleDashed,
  MoreHorizontal,
  PanelLeft,
  Pencil,
  Pin,
  Plus,
  RotateCcw,
  Share,
  Sparkles,
  Square,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Unlock,
  UserCheck,
  Volume2,
} from 'lucide-react';
import { formatMessageTimestampTr } from '../lib/conversationActions.ts';
import {
  createSharedLinkForConversation,
  loadSharedLinks,
  saveSharedLinks,
} from '../lib/dataControls.ts';
import { stripMarkdownForSpeech } from '../lib/markdown.ts';
import type { MascotOption } from '../lib/mascots.ts';
import {
  VOICE_SETTINGS_UPDATED_EVENT,
  getVoiceProfileById,
  loadVoiceSettings,
  resolveSpeechRecognitionLang,
  type VoiceSettings,
} from '../lib/voiceSettings.ts';
import type {
  ChatAttachment,
  ChatMessage,
  Conversation,
  MessageFeedback,
  ThinkingMode,
} from '../types/chat.ts';
import { ChatComposer, type ComposerSendOptions } from './ChatComposer.tsx';
import { ArtifactStudioPanel } from './ArtifactStudioPanel.tsx';
import { ShareConversationModal } from './ChatStageModals.tsx';
import { KaliLaunchButton } from './kali/KaliLaunchButton.tsx';
import { ProlexLaunchButton } from './legal/ProlexLaunchButton.tsx';
import { MarkdownRenderer } from './MarkdownRenderer.tsx';
import { MascotSprite } from './MascotSprite.tsx';
import { BrandEmblem, type SavedProject } from './Sidebar.tsx';
import { PWAInstallButton } from './PWAInstallButton.tsx';
import type { ArtifactDoc } from '../lib/artifactHelpers.ts';
import { ProactiveReminderBanner } from './ProactiveReminderBanner.tsx';
import type { TaskReminder } from '../lib/tasksReminders.ts';
import type { ModelRouterMode } from '../lib/modelRouterClient.ts';

interface ChatStageProps {
  conversation: Conversation;
  isStreaming: boolean;
  speechRate: number;
  thinkingMode: ThinkingMode;
  isSidebarCollapsedDesktop: boolean;
  projects: SavedProject[];
  activeMascot?: MascotOption | null;
  onOpenMascotsSettings?: () => void;
  onToggleThinkingMode: () => void;
  modelMode?: ModelRouterMode;
  onSelectModelMode?: (mode: ModelRouterMode) => void;
  onToggleTemporaryChat?: () => void;
  onOpenMobileSidebar: () => void;
  onToggleDesktopSidebar: () => void;
  onOpenUpgrade: () => void;
  onNewChat: () => void;
  onSend: (
    text: string,
    attachments: ChatAttachment[],
    options?: ComposerSendOptions
  ) => void;
  onStopStreaming: () => void;
  onTogglePinConversation: (id: string) => void;
  onRenameConversation: (id: string, nextTitle: string) => void;
  onToggleLockConversation: (id: string) => void;
  onMoveConversationToProject: (id: string, projectId: string | undefined) => void;
  onCreateProject: (name: string) => string | void;
  onArchiveConversation: (id: string) => void;
  onDeleteConversation: (id: string) => void;
  onMessageFeedback: (
    conversationId: string,
    messageId: string,
    feedback: MessageFeedback | undefined
  ) => void;
  onRetryMessage: (conversationId: string, assistantMessageId: string) => void;
  onForkConversation: (conversationId: string, messageId: string) => void;
  activeArtifact: ArtifactDoc | null;
  isArtifactPanelOpen: boolean;
  onOpenArtifact: (language: string, code: string, title?: string) => void;
  onCloseArtifactPanel: () => void;
  onUpdateArtifactContent: (artifact: ArtifactDoc, newContent: string, summary: string) => void;
  onOpenAtsModal?: () => void;
  onOpenInterviewModal?: () => void;
  isCloudSignedIn?: boolean;
  onOpenAuthPortal?: () => void;
}

const QUICK_SUGGESTIONS = [
  {
    icon: FileCheck2,
    label: 'ATS CV Analizi yap: Özgeçmişi iş ilanıyla karşılaştırıp skorla',
    isAts: true,
  },
  {
    icon: UserCheck,
    label: 'Mülakat Simülasyonu başlat: Junior, stajyer veya İK mülakat provası',
    isInterview: true,
  },
  {
    icon: Compass,
    label: 'Vexa ile temiz kod mimarisi ve hata ayıklama adımları çıkar',
  },
  {
    icon: BookOpen,
    label: 'Teknik dokümanları veya notları özetleyip eylem planına dönüştür',
  },
];

export function ChatStage({
  conversation,
  isStreaming,
  speechRate,
  thinkingMode,
  isSidebarCollapsedDesktop,
  projects,
  activeMascot,
  onOpenMascotsSettings,
  onToggleThinkingMode,
  modelMode,
  onSelectModelMode,
  onToggleTemporaryChat,
  onOpenMobileSidebar,
  onToggleDesktopSidebar,
  onOpenUpgrade,
  onNewChat,
  onSend,
  onStopStreaming,
  onTogglePinConversation,
  onRenameConversation,
  onToggleLockConversation,
  onMoveConversationToProject,
  onCreateProject,
  onArchiveConversation,
  onDeleteConversation,
  onMessageFeedback,
  onRetryMessage,
  onForkConversation,
  activeArtifact,
  isArtifactPanelOpen,
  onOpenArtifact,
  onCloseArtifactPanel,
  onUpdateArtifactContent,
  onOpenAtsModal,
  onOpenInterviewModal,
  isCloudSignedIn = false,
  onOpenAuthPortal,
}: ChatStageProps) {
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [openMessageMoreId, setOpenMessageMoreId] = useState<string | null>(null);
  const [isConvMenuOpen, setIsConvMenuOpen] = useState(false);
  const [isProjectSubmenuOpen, setIsProjectSubmenuOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [isRenamingHeader, setIsRenamingHeader] = useState(false);
  const [renameDraft, setRenameDraft] = useState(conversation.title);
  const [shareModalUrl, setShareModalUrl] = useState<string | null>(null);
  const [headerNotice, setHeaderNotice] = useState<string | null>(null);
  const [voicePrefs, setVoicePrefs] = useState<VoiceSettings>(loadVoiceSettings);

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const convMenuRef = useRef<HTMLDivElement | null>(null);
  const messageMoreContainerRef = useRef<HTMLDivElement | null>(null);
  const renameInputRef = useRef<HTMLInputElement | null>(null);

  const { id: convId, title: conversationTitle, messages, temporary: isTemporaryChat = false } =
    conversation;
  const isEmpty = messages.length === 0;
  const assignedProject = projects.find((p) => p.id === conversation.projectId);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    if (distanceFromBottom < 180) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages.length, messages[messages.length - 1]?.content]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [convId]);

  useEffect(() => {
    setIsConvMenuOpen(false);
    setIsProjectSubmenuOpen(false);
    setOpenMessageMoreId(null);
    setIsRenamingHeader(false);
    setRenameDraft(conversation.title);
  }, [conversation.id, conversation.title]);

  useEffect(() => {
    const syncVoice = () => {
      setVoicePrefs(loadVoiceSettings());
    };
    window.addEventListener(VOICE_SETTINGS_UPDATED_EVENT, syncVoice);
    window.addEventListener('storage', syncVoice);
    return () => {
      window.removeEventListener(VOICE_SETTINGS_UPDATED_EVENT, syncVoice);
      window.removeEventListener('storage', syncVoice);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (!isConvMenuOpen && !openMessageMoreId) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        isConvMenuOpen &&
        convMenuRef.current &&
        !convMenuRef.current.contains(e.target as Node)
      ) {
        setIsConvMenuOpen(false);
        setIsProjectSubmenuOpen(false);
      }
      if (
        openMessageMoreId &&
        messageMoreContainerRef.current &&
        !messageMoreContainerRef.current.contains(e.target as Node)
      ) {
        setOpenMessageMoreId(null);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsConvMenuOpen(false);
        setIsProjectSubmenuOpen(false);
        setOpenMessageMoreId(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isConvMenuOpen, openMessageMoreId]);

  useEffect(() => {
    if (isRenamingHeader) {
      window.setTimeout(() => {
        renameInputRef.current?.focus();
        renameInputRef.current?.select();
      }, 0);
    }
  }, [isRenamingHeader]);

  // Single-key conversation shortcuts (P: pin, R: rename, A: archive) when focus is outside editable fields
  useEffect(() => {
    if (isEmpty || isRenamingHeader) return;
    const handleShortcutKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target?.isContentEditable
      ) {
        return;
      }
      const key = event.key.toLowerCase();
      if (key === 'p') {
        event.preventDefault();
        onTogglePinConversation(convId);
      } else if (key === 'r') {
        event.preventDefault();
        setIsConvMenuOpen(false);
        setRenameDraft(conversationTitle);
        setIsRenamingHeader(true);
      } else if (key === 'a') {
        event.preventDefault();
        onArchiveConversation(convId);
      }
    };
    window.addEventListener('keydown', handleShortcutKey);
    return () => window.removeEventListener('keydown', handleShortcutKey);
  }, [
    isEmpty,
    isRenamingHeader,
    convId,
    conversationTitle,
    onTogglePinConversation,
    onArchiveConversation,
  ]);

  const showTransientNotice = (text: string) => {
    setHeaderNotice(text);
    window.setTimeout(() => {
      setHeaderNotice((prev) => (prev === text ? null : prev));
    }, 2200);
  };

  const getOrCreateShareLink = () => {
    const existing = loadSharedLinks().find((l) => l.conversationId === convId);
    if (existing) {
      return existing.url;
    }
    const created = createSharedLinkForConversation(conversation);
    const updated = [created, ...loadSharedLinks()];
    saveSharedLinks(updated);
    return created.url;
  };

  const handleOpenShareModal = () => {
    setIsConvMenuOpen(false);
    const url = getOrCreateShareLink();
    setShareModalUrl(url);
  };

  const handleCopyShareLinkDirect = async () => {
    setIsConvMenuOpen(false);
    const url = getOrCreateShareLink();
    try {
      await navigator.clipboard.writeText(url);
      showTransientNotice('Paylaşım bağlantısı kopyalandı');
    } catch {
      setShareModalUrl(url);
    }
  };

  const handleCommitRename = () => {
    const next = renameDraft.trim();
    if (next && next !== conversationTitle) {
      onRenameConversation(convId, next);
    }
    setIsRenamingHeader(false);
  };

  const handleCreateProjectInMenu = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newProjectName.trim();
    if (!trimmed) return;
    const createdId = onCreateProject(trimmed);
    if (typeof createdId === 'string') {
      onMoveConversationToProject(convId, createdId);
    }
    setNewProjectName('');
    setIsProjectSubmenuOpen(false);
    setIsConvMenuOpen(false);
  };

  const handleToggleSpeech = (msg: ChatMessage) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    if (speakingMessageId === msg.id) {
      window.speechSynthesis.cancel();
      setSpeakingMessageId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const spokenText = stripMarkdownForSpeech(msg.content);
    if (!spokenText) return;

    const profile = getVoiceProfileById(voicePrefs.voiceId);
    const speechLang = resolveSpeechRecognitionLang(voicePrefs.language);
    const langPrefix = speechLang.split('-')[0].toLowerCase();

    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = speechLang;
    utterance.pitch = profile.pitch;
    utterance.rate = Math.min(2, Math.max(0.5, speechRate * profile.rateMultiplier));

    const voices = window.speechSynthesis.getVoices();
    const preferredVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix)) ??
      voices.find((v) => v.lang.toLowerCase().startsWith('tr'));
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onend = () => setSpeakingMessageId(null);
    utterance.onerror = () => setSpeakingMessageId(null);

    setSpeakingMessageId(msg.id);
    window.speechSynthesis.speak(utterance);
  };

  const handleCopyMessage = async (msg: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(msg.content);
      setCopiedMessageId(msg.id);
      window.setTimeout(() => setCopiedMessageId(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <main className="flex min-w-0 flex-1 flex-col h-full bg-black text-zinc-100">
      {/* Header Bar */}
      <header className="flex min-h-14 shrink-0 items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 pt-safe">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Menüyü aç"
            className="lg:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          {isSidebarCollapsedDesktop && (
            <button
              type="button"
              onClick={onToggleDesktopSidebar}
              aria-label="Kenar çubuğunu göster"
              className="hidden lg:flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
            >
              <PanelLeft className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
          )}

          {!isEmpty && (
            <div ref={convMenuRef} className="relative flex min-w-0 items-center gap-1.5">
              {activeMascot && (
                <button
                  type="button"
                  onClick={onOpenMascotsSettings}
                  aria-label={`Aktif maskot: ${activeMascot.name}. Değiştirmek için tıklayın`}
                  title={`${activeMascot.name} · Maskot ayarlarını aç`}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg hover:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
                >
                  <MascotSprite
                    archetype={activeMascot.archetype}
                    accentColor={activeMascot.accentColor}
                    palette={activeMascot.palette}
                    accessory={activeMascot.accessory}
                    expression={activeMascot.expression}
                    sizeClass="h-5 w-5"
                  />
                </button>
              )}

              {isRenamingHeader ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleCommitRename();
                  }}
                  className="flex items-center gap-1.5"
                >
                  <input
                    ref={renameInputRef}
                    type="text"
                    value={renameDraft}
                    onChange={(e) => setRenameDraft(e.target.value)}
                    onBlur={handleCommitRename}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        setIsRenamingHeader(false);
                        setRenameDraft(conversationTitle);
                      }
                    }}
                    aria-label="Sohbet başlığını düzenle"
                    className="w-48 sm:w-64 rounded-lg border border-white/25 bg-[#17171a] px-2.5 py-1 text-[14px] font-medium text-white focus:border-blue-500 focus:outline-none"
                  />
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setIsConvMenuOpen((prev) => !prev);
                    setIsProjectSubmenuOpen(false);
                  }}
                  aria-expanded={isConvMenuOpen}
                  aria-haspopup="menu"
                  aria-label={`Sohbet menüsü: ${conversationTitle}`}
                  className="inline-flex min-w-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-left hover:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
                >
                  <span className="truncate font-display text-[15px] font-medium text-zinc-100 max-w-[180px] sm:max-w-[320px]">
                    {conversationTitle}
                  </span>
                  {conversation.pinned && (
                    <Pin className="h-3.5 w-3.5 shrink-0 text-sky-400" aria-hidden="true" />
                  )}
                  {conversation.locked && (
                    <Lock className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
                  )}
                  {assignedProject && (
                    <span className="hidden md:inline truncate text-[12px] text-zinc-400 max-w-[140px]">
                      · {assignedProject.name}
                    </span>
                  )}
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${
                      isConvMenuOpen ? 'rotate-180 text-zinc-200' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
              )}

              {/* Conversation Title Dropdown Menu (Screenshot 4) */}
              {isConvMenuOpen && (
                <div
                  role="menu"
                  aria-label="Sohbet seçenekleri"
                  className="absolute left-0 top-11 z-40 w-[236px] rounded-2xl border border-white/[0.1] bg-[#1f1f23] p-1.5 shadow-[0_20px_54px_rgba(0,0,0,0.78)]"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsConvMenuOpen(false);
                      onTogglePinConversation(convId);
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-[13.5px] text-zinc-200 hover:bg-white/[0.08] hover:text-white transition-colors"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Pin className="h-4 w-4 shrink-0 text-zinc-300" aria-hidden="true" />
                      <span className="truncate">
                        {conversation.pinned ? 'Sabitlemeyi kaldır' : 'Sabitle'}
                      </span>
                    </span>
                    <span className="font-mono text-[11px] text-zinc-500">P</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsConvMenuOpen(false);
                      setRenameDraft(conversationTitle);
                      setIsRenamingHeader(true);
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-[13.5px] text-zinc-200 hover:bg-white/[0.08] hover:text-white transition-colors"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Pencil className="h-4 w-4 shrink-0 text-zinc-300" aria-hidden="true" />
                      <span className="truncate">Yeniden adlandır</span>
                    </span>
                    <span className="font-mono text-[11px] text-zinc-500">R</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleOpenShareModal}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13.5px] text-zinc-200 hover:bg-white/[0.08] hover:text-white transition-colors"
                  >
                    <Share className="h-4 w-4 shrink-0 text-zinc-300" aria-hidden="true" />
                    <span className="truncate">Paylaş</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => void handleCopyShareLinkDirect()}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13.5px] text-zinc-200 hover:bg-white/[0.08] hover:text-white transition-colors"
                  >
                    <Copy className="h-4 w-4 shrink-0 text-zinc-300" aria-hidden="true" />
                    <span className="truncate">Bağlantıyı kopyala</span>
                  </button>

                  <div className="my-1 border-t border-white/[0.08]" role="separator" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsConvMenuOpen(false);
                      onToggleLockConversation(convId);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13.5px] text-zinc-200 hover:bg-white/[0.08] hover:text-white transition-colors"
                  >
                    {conversation.locked ? (
                      <Unlock className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                    ) : (
                      <Lock className="h-4 w-4 shrink-0 text-zinc-300" aria-hidden="true" />
                    )}
                    <span className="truncate">
                      {conversation.locked ? 'Kilidi aç' : 'Kilitle'}
                    </span>
                  </button>

                  {/* Move to Project Submenu */}
                  <div className="relative">
                    <button
                      type="button"
                      role="menuitem"
                      aria-expanded={isProjectSubmenuOpen}
                      aria-haspopup="menu"
                      onClick={() => setIsProjectSubmenuOpen((prev) => !prev)}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-[13.5px] transition-colors ${
                        isProjectSubmenuOpen
                          ? 'bg-white/[0.08] text-white'
                          : 'text-zinc-200 hover:bg-white/[0.08] hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <FolderInput className="h-4 w-4 shrink-0 text-zinc-300" aria-hidden="true" />
                        <span className="truncate">Projeye taşı</span>
                      </span>
                      <ChevronRight
                        className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${
                          isProjectSubmenuOpen ? 'max-sm:rotate-90' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {isProjectSubmenuOpen && (
                      <div
                        role="menu"
                        aria-label="Proje listesi"
                        className="mt-1 space-y-0.5 rounded-xl border border-white/[0.08] bg-[#18181b] p-1.5 sm:mt-0 sm:absolute sm:left-full sm:top-0 sm:ml-1.5 sm:w-[228px] sm:rounded-2xl sm:border-white/[0.1] sm:bg-[#1f1f23] sm:shadow-2xl"
                      >
                        {conversation.projectId && (
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              onMoveConversationToProject(convId, undefined);
                              setIsProjectSubmenuOpen(false);
                              setIsConvMenuOpen(false);
                            }}
                            className="flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-left text-[12.5px] text-zinc-400 hover:bg-white/[0.07] hover:text-zinc-200 transition-colors"
                          >
                            <span>Projeden çıkar</span>
                          </button>
                        )}

                        {projects.length === 0 ? (
                          <p className="px-2.5 py-1.5 text-[12px] text-zinc-500">
                            Kayıtlı proje yok
                          </p>
                        ) : (
                          projects.map((proj) => {
                            const selected = conversation.projectId === proj.id;
                            return (
                              <button
                                key={proj.id}
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  onMoveConversationToProject(convId, proj.id);
                                  setIsProjectSubmenuOpen(false);
                                  setIsConvMenuOpen(false);
                                }}
                                className="flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-[13px] text-zinc-200 hover:bg-white/[0.08] hover:text-white transition-colors"
                              >
                                <span className="flex items-center gap-2 min-w-0">
                                  <Folder className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
                                  <span className="truncate">{proj.name}</span>
                                </span>
                                {selected && (
                                  <Check className="h-3.5 w-3.5 shrink-0 text-blue-400" aria-hidden="true" />
                                )}
                              </button>
                            );
                          })
                        )}

                        <form
                          onSubmit={handleCreateProjectInMenu}
                          className="mt-1 flex items-center gap-1 border-t border-white/[0.08] pt-1.5 px-0.5"
                        >
                          <FolderPlus className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
                          <input
                            type="text"
                            value={newProjectName}
                            onChange={(e) => setNewProjectName(e.target.value)}
                            placeholder="Yeni proje..."
                            className="min-w-0 flex-1 rounded-lg bg-[#121215] px-2 py-1 text-[12px] text-white placeholder:text-zinc-500 focus:outline-none"
                          />
                        </form>
                      </div>
                    )}
                  </div>

                  <div className="my-1 border-t border-white/[0.08]" role="separator" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsConvMenuOpen(false);
                      onArchiveConversation(convId);
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-[13.5px] text-zinc-200 hover:bg-white/[0.08] hover:text-white transition-colors"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Archive className="h-4 w-4 shrink-0 text-zinc-300" aria-hidden="true" />
                      <span className="truncate">Arşivle</span>
                    </span>
                    <span className="font-mono text-[11px] text-zinc-500">A</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsConvMenuOpen(false);
                      onDeleteConversation(convId);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13.5px] text-rose-400 hover:bg-rose-500/10 transition-colors"
                  >
                    <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">Sil</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {headerNotice && (
            <span
              role="status"
              className="hidden sm:inline-block rounded-lg bg-white/[0.08] px-2.5 py-1 text-[12px] text-zinc-200"
            >
              {headerNotice}
            </span>
          )}

          <button
            type="button"
            onClick={onNewChat}
            aria-label="Yeni sohbet başlat"
            className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
          >
            <Plus className="h-5 w-5" aria-hidden="true" />
          </button>

          <PWAInstallButton variant="header-compact" />

          <ProlexLaunchButton variant="header" />

          <KaliLaunchButton variant="header" />

          <button
            type="button"
            onClick={onOpenUpgrade}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-blue-400 hover:bg-blue-500/10 hover:text-blue-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            <span>Yükselt</span>
          </button>

          {!isCloudSignedIn && onOpenAuthPortal && (
            <button
              type="button"
              onClick={onOpenAuthPortal}
              className="inline-flex h-8 items-center rounded-full bg-white px-3.5 text-xs font-medium text-[#0d0d0d] hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap shrink-0"
            >
              Oturum aç
            </button>
          )}

          {!isEmpty && (
            <button
              type="button"
              onClick={handleOpenShareModal}
              aria-label="Sohbeti paylaş"
              title="Sohbeti paylaş"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-300 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
            >
              <Share className="h-[17px] w-[17px]" aria-hidden="true" />
            </button>
          )}

          {onToggleTemporaryChat && (isEmpty || isTemporaryChat) && (
            <button
              type="button"
              onClick={onToggleTemporaryChat}
              aria-pressed={isTemporaryChat}
              aria-label={
                isTemporaryChat
                  ? 'Geçici sohbeti kapat'
                  : 'Geçici sohbet başlat'
              }
              title={
                isTemporaryChat
                  ? 'Geçici sohbet etkin (geçmişe kaydedilmez)'
                  : 'Geçici sohbet (geçmişe kaydedilmez)'
              }
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors ${
                isTemporaryChat
                  ? 'bg-white/[0.14] text-white'
                  : 'text-zinc-400 hover:bg-white/[0.07] hover:text-white'
              }`}
            >
              <MessageCircleDashed className="h-[17px] w-[17px]" aria-hidden="true" />
            </button>
          )}
        </div>
      </header>

      {isEmpty ? (
        /* Centered Welcome Stage */
        <div className="flex flex-1 flex-col items-center justify-center px-4 pb-16 sm:px-6">
          <div className="w-full max-w-[740px] flex flex-col items-center">
            <div className="w-full mb-2">
              <ProactiveReminderBanner
                onContinueTask={(task) => {
                  onSend(
                    `Yarım kalan şu görevimize devam edelim: "${task.title}". Not: ${
                      task.lastNote || ''
                    }`,
                    [],
                    {}
                  );
                }}
              />
            </div>
            {activeMascot && (
              <button
                type="button"
                onClick={onOpenMascotsSettings}
                aria-label={`Aktif maskot: ${activeMascot.name}. Değiştirmek için tıklayın`}
                className="mb-3 inline-flex items-center gap-2.5 rounded-xl px-3 py-1.5 text-left hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
              >
                <MascotSprite
                  archetype={activeMascot.archetype}
                  accentColor={activeMascot.accentColor}
                  palette={activeMascot.palette}
                  accessory={activeMascot.accessory}
                  expression={activeMascot.expression}
                  sizeClass="h-7 w-7 shrink-0"
                />
                <span className="text-[12.5px] text-zinc-400">
                  <span className="font-medium text-zinc-200">{activeMascot.name}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{activeMascot.greeting || activeMascot.tagline}</span>
                </span>
              </button>
            )}
            <h1 className="font-display text-[28px] sm:text-[32px] font-medium tracking-tight text-white text-center mb-2 text-balance">
              {isTemporaryChat ? 'Geçici sohbet' : 'Bugün gündemde ne var?'}
            </h1>
            {isTemporaryChat ? (
              <p className="text-[13.5px] text-zinc-400 text-center mb-6 max-w-xl">
                Bu sohbet geçmişte görünmez, cihazınıza veya buluta kaydedilmez.
              </p>
            ) : (
              <div className="mb-5" />
            )}

            <ChatComposer
              isStreaming={isStreaming}
              thinkingMode={thinkingMode}
              menuPlacement="down"
              projects={projects}
              activeProjectId={conversation.projectId}
              isLocked={conversation.locked}
              onUnlockConversation={() => onToggleLockConversation(convId)}
              onSelectProject={(projectId) =>
                onMoveConversationToProject(convId, projectId)
              }
              onCreateProject={onCreateProject}
              onToggleThinkingMode={onToggleThinkingMode}
              modelMode={modelMode}
              onSelectModelMode={onSelectModelMode}
              onSend={onSend}
              onStopStreaming={onStopStreaming}
              onOpenAtsModal={onOpenAtsModal}
              onOpenInterviewModal={onOpenInterviewModal}
            />

            {/* Clean Unboxed Suggestion Rows below Capsule */}
            <div className="mt-5 w-full max-w-[740px] pl-1 sm:pl-2 space-y-1">
              {QUICK_SUGGESTIONS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      if (item.isAts && onOpenAtsModal) {
                        onOpenAtsModal();
                      } else if (item.isInterview && onOpenInterviewModal) {
                        onOpenInterviewModal();
                      } else {
                        onSend(item.label, []);
                      }
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-[14px] text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
                  >
                    <Icon className="h-4 w-4 text-cyan-400 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Active Conversation Stream + Bottom Pinned Capsule Composer */
        <>
          <div ref={scrollContainerRef} className="flex-1 overflow-y-auto">
            <div className="mx-auto w-full max-w-[760px] space-y-6 px-4 py-6 sm:px-6">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                const isLast = msg.id === messages[messages.length - 1]?.id;

                if (isUser) {
                  return (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[85%] sm:max-w-[76%] space-y-2.5 rounded-[22px] bg-[#0F4C94] px-4 py-2.5 text-[14.5px] leading-relaxed text-white shadow-[0_2px_12px_rgba(15,76,148,0.28)]">
                        {msg.attachments && msg.attachments.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {msg.attachments.map((att) =>
                              att.kind === 'image' && att.previewUrl ? (
                                <img
                                  key={att.id}
                                  src={att.previewUrl}
                                  alt={att.name}
                                  className="max-h-56 rounded-2xl border border-white/15 object-cover"
                                />
                              ) : (
                                <div
                                  key={att.id}
                                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-black/35 px-2.5 py-1.5 text-xs text-zinc-100"
                                >
                                  <FileText className="h-3.5 w-3.5 text-zinc-300 shrink-0" aria-hidden="true" />
                                  <span className="truncate max-w-[180px]">{att.name}</span>
                                </div>
                              )
                            )}
                          </div>
                        )}
                        {msg.content && (
                          <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                        )}
                      </div>
                    </div>
                  );
                }

                const isMoreOpen = openMessageMoreId === msg.id;

                return (
                  <article key={msg.id} className="flex items-start gap-3.5">
                    <div className="mt-0.5 hidden sm:block">
                      <BrandEmblem sizeClass="h-7 w-7" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-2.5">
                      {msg.isError ? (
                        <div className="rounded-2xl border border-rose-500/30 bg-rose-950/30 px-4 py-3 text-sm text-rose-200">
                          {msg.content}
                        </div>
                      ) : msg.content ? (
                        <MarkdownRenderer
                          content={msg.content}
                          onOpenArtifact={(lang, code, title) => onOpenArtifact(lang, code, title)}
                        />
                      ) : (
                        isStreaming &&
                        isLast && (
                          <p className="text-sm text-zinc-400">Yanıt hazırlanıyor...</p>
                        )
                      )}

                      {msg.sources && msg.sources.length > 0 && msg.content && !msg.isError && (
                        <div className="pt-1 text-xs text-zinc-500">
                          <span className="font-medium text-zinc-400">İlgili site kaynakları: </span>
                          {msg.sources.map((src, sIdx) => (
                            <span key={src.url}>
                              {sIdx > 0 && <span aria-hidden="true"> · </span>}
                              <a
                                href={src.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-400/90 hover:text-blue-300 underline decoration-blue-500/30 underline-offset-4 transition-colors"
                              >
                                {src.title}
                              </a>
                            </span>
                          ))}
                        </div>
                      )}

                      {msg.content && !msg.isError && !(isStreaming && isLast) && (
                        <div className="relative flex items-center gap-0.5 pt-0.5">
                          {/* 1. Kopyala */}
                          <button
                            type="button"
                            onClick={() => void handleCopyMessage(msg)}
                            aria-label="Yanıtı kopyala"
                            title={copiedMessageId === msg.id ? 'Kopyalandı' : 'Kopyala'}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.07] hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
                          >
                            {copiedMessageId === msg.id ? (
                              <Check className="h-[15px] w-[15px] text-blue-400" aria-hidden="true" />
                            ) : (
                              <Copy className="h-[15px] w-[15px]" aria-hidden="true" />
                            )}
                          </button>

                          {/* 2. Beğen */}
                          <button
                            type="button"
                            onClick={() =>
                              onMessageFeedback(
                                convId,
                                msg.id,
                                msg.feedback === 'up' ? undefined : 'up'
                              )
                            }
                            aria-label="Yanıtı beğen"
                            aria-pressed={msg.feedback === 'up'}
                            title="Beğen"
                            className={`flex h-8 w-8 items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors ${
                              msg.feedback === 'up'
                                ? 'bg-blue-500/15 text-blue-400'
                                : 'text-zinc-400 hover:bg-white/[0.07] hover:text-zinc-100'
                            }`}
                          >
                            <ThumbsUp className="h-[15px] w-[15px]" aria-hidden="true" />
                          </button>

                          {/* 3. Beğenme */}
                          <button
                            type="button"
                            onClick={() =>
                              onMessageFeedback(
                                convId,
                                msg.id,
                                msg.feedback === 'down' ? undefined : 'down'
                              )
                            }
                            aria-label="Yanıtı beğenme"
                            aria-pressed={msg.feedback === 'down'}
                            title="Beğenme"
                            className={`flex h-8 w-8 items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors ${
                              msg.feedback === 'down'
                                ? 'bg-rose-500/15 text-rose-400'
                                : 'text-zinc-400 hover:bg-white/[0.07] hover:text-zinc-100'
                            }`}
                          >
                            <ThumbsDown className="h-[15px] w-[15px]" aria-hidden="true" />
                          </button>

                          {/* 4. Sesli oku */}
                          <button
                            type="button"
                            onClick={() => handleToggleSpeech(msg)}
                            aria-label={
                              speakingMessageId === msg.id ? 'Sesli okumayı durdur' : 'Yanıtı sesli oku'
                            }
                            title={speakingMessageId === msg.id ? 'Durdur' : 'Sesli oku'}
                            className={`flex h-8 w-8 items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors ${
                              speakingMessageId === msg.id
                                ? 'bg-blue-500/15 text-blue-300'
                                : 'text-zinc-400 hover:bg-white/[0.07] hover:text-zinc-100'
                            }`}
                          >
                            {speakingMessageId === msg.id ? (
                              <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                            ) : (
                              <Volume2 className="h-[15px] w-[15px]" aria-hidden="true" />
                            )}
                          </button>

                          {/* 5. Paylaş */}
                          <button
                            type="button"
                            onClick={handleOpenShareModal}
                            aria-label="Paylaş"
                            title="Paylaş"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.07] hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
                          >
                            <Share className="h-[15px] w-[15px]" aria-hidden="true" />
                          </button>

                          {/* 6. Daha fazla (...) */}
                          <div
                            ref={isMoreOpen ? messageMoreContainerRef : null}
                            className="relative"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setOpenMessageMoreId((prev) =>
                                  prev === msg.id ? null : msg.id
                                )
                              }
                              aria-label="Diğer yanıt işlemleri"
                              aria-expanded={isMoreOpen}
                              aria-haspopup="menu"
                              title="Daha fazla"
                              className={`flex h-8 w-8 items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors ${
                                isMoreOpen
                                  ? 'bg-white/[0.12] text-white'
                                  : 'text-zinc-400 hover:bg-white/[0.07] hover:text-zinc-100'
                              }`}
                            >
                              <MoreHorizontal className="h-[16px] w-[16px]" aria-hidden="true" />
                            </button>

                            {isMoreOpen && (
                              <div
                                role="menu"
                                aria-label="Yanıt seçenekleri"
                                className="absolute left-0 top-9 z-30 w-60 rounded-2xl border border-white/[0.1] bg-[#1f1f23] p-1.5 shadow-[0_18px_48px_rgba(0,0,0,0.75)]"
                              >
                                <div className="px-3 py-1.5 text-[12px] font-medium tabular-nums text-zinc-400">
                                  {formatMessageTimestampTr(msg.createdAt)}
                                </div>

                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMessageMoreId(null);
                                    onRetryMessage(convId, msg.id);
                                  }}
                                  className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13.5px] text-zinc-200 hover:bg-white/[0.08] hover:text-white transition-colors whitespace-nowrap"
                                >
                                  <RotateCcw className="h-4 w-4 shrink-0 text-zinc-300" aria-hidden="true" />
                                  <span>Yeniden dene</span>
                                </button>

                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMessageMoreId(null);
                                    onForkConversation(convId, msg.id);
                                  }}
                                  className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13.5px] text-zinc-200 hover:bg-white/[0.08] hover:text-white transition-colors whitespace-nowrap"
                                >
                                  <GitBranch className="h-4 w-4 shrink-0 text-zinc-300" aria-hidden="true" />
                                  <span>Yeni sohbette dal oluştur</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
              <div ref={bottomRef} />
            </div>
          </div>

          <div className="px-3 pb-[max(1rem,env(safe-area-inset-bottom))] pt-1.5 sm:px-6">
            <p className="mb-2.5 text-center text-[11px] text-zinc-500">
              Vexa hata yapabilir. Önemli bilgileri kontrol edin.
            </p>
            <ChatComposer
              isStreaming={isStreaming}
              thinkingMode={thinkingMode}
              menuPlacement="up"
              projects={projects}
              activeProjectId={conversation.projectId}
              isLocked={conversation.locked}
              onUnlockConversation={() => onToggleLockConversation(convId)}
              onSelectProject={(projectId) =>
                onMoveConversationToProject(convId, projectId)
              }
              onCreateProject={onCreateProject}
              onToggleThinkingMode={onToggleThinkingMode}
              modelMode={modelMode}
              onSelectModelMode={onSelectModelMode}
              onSend={onSend}
              onStopStreaming={onStopStreaming}
              onOpenAtsModal={onOpenAtsModal}
              onOpenInterviewModal={onOpenInterviewModal}
            />
          </div>
        </>
      )}

      {isArtifactPanelOpen && activeArtifact && (
        <ArtifactStudioPanel
          artifact={activeArtifact}
          isOpen={isArtifactPanelOpen}
          onClose={onCloseArtifactPanel}
          onUpdateArtifactContent={onUpdateArtifactContent}
        />
      )}

      <ShareConversationModal
        isOpen={Boolean(shareModalUrl)}
        conversation={conversation}
        shareUrl={shareModalUrl ?? ''}
        onClose={() => setShareModalUrl(null)}
      />
    </main>
  );
}
