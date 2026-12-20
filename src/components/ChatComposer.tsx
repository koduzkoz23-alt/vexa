import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from 'react';
import {
  ArrowLeft,
  ArrowUp,
  AudioLines,
  Brain,
  Brush,
  Check,
  ChevronDown,
  ChevronRight,
  Cpu,
  FileCheck2,
  FileText,
  Folder,
  FolderPlus,
  Globe,
  ImagePlus,
  Layers,
  Lock,
  Mic,
  MicOff,
  Paperclip,
  Plus,
  Plug,
  Square,
  Telescope,
  UserCheck,
  X,
} from 'lucide-react';
import { BUILTIN_PLUGINS, type PluginItem } from '../data/pluginsCatalog.ts';
import {
  COMPOSER_BUILTIN_TOOLS,
  COMPOSER_TOOL_MODE_LABELS,
  filterComposerMenuItems,
  type ComposerBuiltinToolId,
} from '../lib/conversationActions.ts';
import { validateUploadFile } from '../lib/fileValidation.ts';
import {
  KEYBOARD_PREFS_EVENT,
  loadKeyboardShortcutsState,
  shouldSubmitMessageOnEnter,
  type SendMessageKeyMode,
} from '../lib/keyboardShortcuts.ts';
import {
  loadConnectedPluginIds,
  loadCustomPlugins,
} from '../lib/pluginsStorage.ts';
import {
  VOICE_SETTINGS_UPDATED_EVENT,
  applyVoiceDictionaryCorrections,
  loadVoiceSettings,
  matchesDictationShortcut,
  resolveSpeechRecognitionLang,
  type VoiceSettings,
} from '../lib/voiceSettings.ts';
import type {
  ChatAttachment,
  ComposerToolMode,
  ThinkingMode,
} from '../types/chat.ts';
import { KaliLaunchButton } from './kali/KaliLaunchButton.tsx';
import { ProlexLaunchButton } from './legal/ProlexLaunchButton.tsx';
import { LibraryPickerModal, SketchPadModal } from './ChatStageModals.tsx';
import type { SavedProject } from './Sidebar.tsx';
import {
  getAllSlashCommands,
  parseSlashCommandText,
  loadCustomSlashCommands,
  saveCustomSlashCommands,
  type SlashCommand,
} from '../lib/slashCommands.ts';
import {
  MODEL_MODE_UPDATED_EVENT,
  MODEL_ROUTER_TIERS,
  loadSelectedModelMode,
  saveSelectedModelMode,
  type ModelRouterMode,
} from '../lib/modelRouterClient.ts';

export interface ComposerSendOptions {
  toolMode?: ComposerToolMode | null;
  pluginName?: string | null;
}

interface ChatComposerProps {
  isStreaming: boolean;
  thinkingMode: ThinkingMode;
  placeholder?: string;
  menuPlacement?: 'up' | 'down';
  projects?: SavedProject[];
  activeProjectId?: string;
  isLocked?: boolean;
  onUnlockConversation?: () => void;
  onSelectProject?: (projectId: string) => void;
  onCreateProject?: (name: string) => string | void;
  onToggleThinkingMode: () => void;
  modelMode?: ModelRouterMode;
  onSelectModelMode?: (mode: ModelRouterMode) => void;
  onSend: (
    text: string,
    attachments: ChatAttachment[],
    options?: ComposerSendOptions
  ) => void;
  onStopStreaming: () => void;
  onOpenAtsModal?: () => void;
  onOpenInterviewModal?: () => void;
}

interface BrowserSpeechRecognitionEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(reader.error ?? new Error('Dosya okunamadı.'));
    reader.readAsDataURL(file);
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(reader.error ?? new Error('Görsel okunamadı.'));
    reader.readAsDataURL(file);
  });
}

function renderBuiltinToolIcon(id: ComposerBuiltinToolId) {
  switch (id) {
    case 'upload':
      return <Paperclip className="h-4 w-4 text-zinc-300 shrink-0" aria-hidden="true" />;
    case 'library':
      return <Layers className="h-4 w-4 text-zinc-300 shrink-0" aria-hidden="true" />;
    case 'image-gen':
      return <ImagePlus className="h-4 w-4 text-sky-400 shrink-0" aria-hidden="true" />;
    case 'web-search':
      return <Globe className="h-4 w-4 text-sky-400 shrink-0" aria-hidden="true" />;
    case 'project':
      return <Folder className="h-4 w-4 text-zinc-300 shrink-0" aria-hidden="true" />;
    case 'deep-research':
      return <Telescope className="h-4 w-4 text-sky-400 shrink-0" aria-hidden="true" />;
    case 'sketch':
      return <Brush className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />;
    case 'think':
      return <Brain className="h-4 w-4 text-zinc-300 shrink-0" aria-hidden="true" />;
    case 'ats':
      return <FileCheck2 className="h-4 w-4 text-cyan-400 shrink-0" aria-hidden="true" />;
    case 'interview':
      return <UserCheck className="h-4 w-4 text-cyan-400 shrink-0" aria-hidden="true" />;
  }
}

export function ChatComposer({
  isStreaming,
  thinkingMode,
  placeholder = "Vexa'ya sor",
  menuPlacement = 'up',
  projects = [],
  activeProjectId,
  isLocked = false,
  onUnlockConversation,
  onSelectProject,
  onCreateProject,
  onToggleThinkingMode,
  modelMode,
  onSelectModelMode,
  onSend,
  onStopStreaming,
  onOpenAtsModal,
  onOpenInterviewModal,
}: ChatComposerProps) {
  const [text, setText] = useState('');
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [isAttachMenuOpen, setIsAttachMenuOpen] = useState(false);
  const [menuQuery, setMenuQuery] = useState('');
  const [isProjectPickerOpen, setIsProjectPickerOpen] = useState(false);
  const [newProjectTitle, setNewProjectTitle] = useState('');
  const [isSketchModalOpen, setIsSketchModalOpen] = useState(false);
  const [isLibraryModalOpen, setIsLibraryModalOpen] = useState(false);
  const [activeToolMode, setActiveToolMode] = useState<ComposerToolMode | null>(null);
  const [selectedPlugin, setSelectedPlugin] = useState<PluginItem | null>(null);
  const [connectedPluginIds, setConnectedPluginIds] = useState<string[]>(
    loadConnectedPluginIds
  );
  const [customPlugins, setCustomPlugins] = useState<PluginItem[]>(loadCustomPlugins);
  const [micNotice, setMicNotice] = useState<string | null>(null);
  const [sendMessageKey, setSendMessageKey] = useState<SendMessageKeyMode>(
    () => loadKeyboardShortcutsState().sendMessageKey
  );
  const [voicePrefs, setVoicePrefs] = useState<VoiceSettings>(loadVoiceSettings);

  const [slashCommands, setSlashCommands] = useState<SlashCommand[]>(getAllSlashCommands);
  const [selectedSlashIndex, setSelectedSlashIndex] = useState(0);
  const [isCustomCmdModalOpen, setIsCustomCmdModalOpen] = useState(false);
  const [newCmdName, setNewCmdName] = useState('');
  const [newCmdTitle, setNewCmdTitle] = useState('');
  const [newCmdDesc, setNewCmdDesc] = useState('');
  const [newCmdInstruction, setNewCmdInstruction] = useState('');
  const [isModelMenuOpen, setIsModelMenuOpen] = useState(false);
  const [localModelMode, setLocalModelMode] = useState<ModelRouterMode>(loadSelectedModelMode);

  const activeModelMode: ModelRouterMode = modelMode ?? localModelMode;
  const activeTierOption =
    MODEL_ROUTER_TIERS.find((tier) => tier.id === activeModelMode) ?? MODEL_ROUTER_TIERS[0];

  const isSlashActive = text.startsWith('/');
  const activeSlashQuery = isSlashActive ? text.split(' ')[0].toLowerCase() : '';
  const filteredSlashCommands = useMemo(() => {
    if (!isSlashActive) return [];
    return slashCommands.filter(
      (c) =>
        c.command.toLowerCase().includes(activeSlashQuery) ||
        c.title.toLowerCase().includes(activeSlashQuery.slice(1))
    );
  }, [isSlashActive, activeSlashQuery, slashCommands]);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const mediaInputRef = useRef<HTMLInputElement | null>(null);
  const attachMenuRef = useRef<HTMLDivElement | null>(null);
  const modelMenuRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const baseTextBeforeMicRef = useRef<string>('');

  useEffect(() => {
    const syncPrefs = () => {
      setSendMessageKey(loadKeyboardShortcutsState().sendMessageKey);
    };
    const syncVoice = () => {
      setVoicePrefs(loadVoiceSettings());
    };
    const syncPlugins = () => {
      setConnectedPluginIds(loadConnectedPluginIds());
      setCustomPlugins(loadCustomPlugins());
    };
    const syncModelMode = () => {
      setLocalModelMode(loadSelectedModelMode());
    };
    window.addEventListener(KEYBOARD_PREFS_EVENT, syncPrefs);
    window.addEventListener(VOICE_SETTINGS_UPDATED_EVENT, syncVoice);
    window.addEventListener(MODEL_MODE_UPDATED_EVENT, syncModelMode);
    window.addEventListener('storage', syncPrefs);
    window.addEventListener('storage', syncVoice);
    window.addEventListener('storage', syncPlugins);
    window.addEventListener('storage', syncModelMode);
    return () => {
      window.removeEventListener(KEYBOARD_PREFS_EVENT, syncPrefs);
      window.removeEventListener(VOICE_SETTINGS_UPDATED_EVENT, syncVoice);
      window.removeEventListener(MODEL_MODE_UPDATED_EVENT, syncModelMode);
      window.removeEventListener('storage', syncPrefs);
      window.removeEventListener('storage', syncVoice);
      window.removeEventListener('storage', syncPlugins);
      window.removeEventListener('storage', syncModelMode);
    };
  }, []);

  useEffect(() => {
    if (isAttachMenuOpen) {
      setConnectedPluginIds(loadConnectedPluginIds());
      setCustomPlugins(loadCustomPlugins());
    } else {
      setIsProjectPickerOpen(false);
      setMenuQuery('');
      setNewProjectTitle('');
    }
  }, [isAttachMenuOpen]);

  // Global Ctrl+U / Cmd+U file upload shortcut
  useEffect(() => {
    if (isLocked) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'u') {
        event.preventDefault();
        setIsAttachMenuOpen(false);
        mediaInputRef.current?.click();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isLocked]);

  useEffect(() => {
    if (!voicePrefs.dictationEnabled && isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }
  }, [voicePrefs.dictationEnabled, isListening]);

  const toggleMicRef = useRef<() => void>(() => {});

  useEffect(() => {
    if (
      !voicePrefs.dictationEnabled ||
      voicePrefs.dictateInAppMode !== 'shortcut' ||
      !voicePrefs.dictationShortcut
    ) {
      return;
    }
    const handleShortcut = (event: globalThis.KeyboardEvent) => {
      if (matchesDictationShortcut(event, voicePrefs.dictationShortcut)) {
        event.preventDefault();
        toggleMicRef.current();
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [
    voicePrefs.dictationEnabled,
    voicePrefs.dictateInAppMode,
    voicePrefs.dictationShortcut,
  ]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [text]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    if (!isAttachMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (attachMenuRef.current && !attachMenuRef.current.contains(e.target as Node)) {
        setIsAttachMenuOpen(false);
      }
    };
    const handleEscape = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsAttachMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isAttachMenuOpen]);

  useEffect(() => {
    if (!isModelMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (modelMenuRef.current && !modelMenuRef.current.contains(e.target as Node)) {
        setIsModelMenuOpen(false);
      }
    };
    const handleEscape = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsModelMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isModelMenuOpen]);

  const allPlugins = useMemo(
    () => [...customPlugins, ...BUILTIN_PLUGINS],
    [customPlugins]
  );

  const filteredMenu = useMemo(
    () =>
      filterComposerMenuItems(
        COMPOSER_BUILTIN_TOOLS,
        allPlugins,
        connectedPluginIds,
        menuQuery
      ),
    [allPlugins, connectedPluginIds, menuQuery]
  );

  const handleFilesSelected = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    setIsAttachMenuOpen(false);
    if (!files.length) return;

    const added: ChatAttachment[] = [];

    for (const file of files.slice(0, 6)) {
      const validation = validateUploadFile(file);
      if (!validation.ok) {
        setMicNotice(validation.error ?? `"${file.name}" yüklenemedi.`);
        continue;
      }

      const isImage = validation.kind === 'image';

      if (isImage) {
        const dataUrl = await readFileAsDataUrl(file);
        const commaIdx = dataUrl.indexOf(',');
        const base64Data = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
        added.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          mimeType: file.type || 'image/jpeg',
          size: file.size,
          kind: 'image',
          base64Data,
          previewUrl: dataUrl,
        });
      } else if (
        file.type.startsWith('text/') ||
        /\.(txt|md|csv|tsv|json|xml|html|htm|php|sql|lua|ts|js|py)$/i.test(file.name)
      ) {
        const textContent = await file.text();
        added.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          mimeType: file.type || 'text/plain',
          size: file.size,
          kind: 'file',
          textContent: textContent.slice(0, 40000),
        });
      } else {
        const base64Data = await readFileAsBase64(file);
        added.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          mimeType: file.type || 'application/octet-stream',
          size: file.size,
          kind: 'file',
          base64Data,
        });
      }
    }

    if (added.length > 0) {
      setMicNotice(null);
      setAttachments((prev) => [...prev, ...added].slice(0, 6));
    }
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((item) => item.id !== id));
  };

  const toggleMicrophone = () => {
    if (isLocked) return;
    setMicNotice(null);

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    if (!voicePrefs.dictationEnabled) {
      setMicNotice('Dikte devre dışı. Ayarlar > Ses bölümünden etkinleştirebilirsiniz.');
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setMicNotice('Tarayıcınız sesli dikteyi desteklemiyor.');
      return;
    }

    try {
      const recognition = new Ctor();
      recognition.lang = resolveSpeechRecognitionLang(voicePrefs.language);
      recognition.interimResults = voicePrefs.alwaysShowLiveTranscript;
      recognition.continuous = false;
      baseTextBeforeMicRef.current = text.trim() ? `${text.trim()} ` : '';

      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0]?.transcript ?? '';
        }
        const normalized = applyVoiceDictionaryCorrections(
          transcript,
          voicePrefs.dictionaryTerms
        );
        setText(`${baseTextBeforeMicRef.current}${normalized}`);
      };

      recognition.onerror = (event) => {
        if (event.error === 'not-allowed') {
          setMicNotice('Mikrofon izni verilmedi.');
        } else if (event.error !== 'aborted') {
          setMicNotice('Sesli giriş sırasında bir hata oluştu.');
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
      setIsListening(true);
    } catch {
      setMicNotice('Mikrofon başlatılamadı.');
      setIsListening(false);
    }
  };

  toggleMicRef.current = toggleMicrophone;

  const submitMessage = () => {
    if (isStreaming || isLocked) return;
    const trimmed = text.trim();
    if (!trimmed && attachments.length === 0) return;

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }

    if (trimmed === '/ats' && onOpenAtsModal) {
      setText('');
      onOpenAtsModal();
      return;
    }
    if (trimmed === '/mulakat' && onOpenInterviewModal) {
      setText('');
      onOpenInterviewModal();
      return;
    }

    const { instruction, cleanText } = parseSlashCommandText(trimmed);
    const finalContent = instruction ? `${instruction}\n\n${cleanText}` : trimmed;

    onSend(finalContent, attachments, {
      toolMode: activeToolMode,
      pluginName: selectedPlugin?.name ?? null,
    });
    setText('');
    setAttachments([]);
    setMicNotice(null);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (isSlashActive && filteredSlashCommands.length > 0) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setSelectedSlashIndex((prev) => (prev + 1) % filteredSlashCommands.length);
        return;
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        setSelectedSlashIndex((prev) => (prev - 1 + filteredSlashCommands.length) % filteredSlashCommands.length);
        return;
      }
      if (event.key === 'Enter' || event.key === 'Tab') {
        event.preventDefault();
        const cmd = filteredSlashCommands[selectedSlashIndex];
        if (cmd) {
          if (cmd.command === '/ats' && onOpenAtsModal) {
            setText('');
            onOpenAtsModal();
          } else if (cmd.command === '/mulakat' && onOpenInterviewModal) {
            setText('');
            onOpenInterviewModal();
          } else {
            setText(`${cmd.command} `);
            textareaRef.current?.focus();
          }
        }
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        setText('');
        return;
      }
    }

    if (event.key !== 'Enter') return;
    if (
      shouldSubmitMessageOnEnter({
        sendMessageKey,
        text,
        shiftKey: event.shiftKey,
        ctrlKey: event.ctrlKey,
        metaKey: event.metaKey,
      })
    ) {
      event.preventDefault();
      submitMessage();
    }
  };

  const handleCreateCustomCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = newCmdName.trim().startsWith('/') ? newCmdName.trim() : `/${newCmdName.trim()}`;
    const title = newCmdTitle.trim();
    if (!cmd || !title) return;
    const custom = loadCustomSlashCommands();
    const newItem: SlashCommand = {
      id: `custom-${Date.now()}`,
      command: cmd,
      title,
      description: newCmdDesc.trim() || 'Özel komut şablonu',
      systemInstruction: newCmdInstruction.trim() || `[Sistem Talimatı (${title})]: Doğrudan ve eksiksiz sonuç üret.`,
    };
    const next = [...custom, newItem];
    saveCustomSlashCommands(next);
    setSlashCommands(getAllSlashCommands());
    setNewCmdName('');
    setNewCmdTitle('');
    setNewCmdDesc('');
    setNewCmdInstruction('');
    setIsCustomCmdModalOpen(false);
  };

  const handleSelectBuiltinTool = (toolId: ComposerBuiltinToolId) => {
    switch (toolId) {
      case 'upload':
        setIsAttachMenuOpen(false);
        mediaInputRef.current?.click();
        break;
      case 'library':
        setIsAttachMenuOpen(false);
        setIsLibraryModalOpen(true);
        break;
      case 'ats':
        setIsAttachMenuOpen(false);
        onOpenAtsModal?.();
        break;
      case 'interview':
        setIsAttachMenuOpen(false);
        onOpenInterviewModal?.();
        break;
      case 'image-gen':
        setActiveToolMode((prev) => (prev === 'image-gen' ? null : 'image-gen'));
        setIsAttachMenuOpen(false);
        textareaRef.current?.focus();
        break;
      case 'web-search':
        setActiveToolMode((prev) => (prev === 'web-search' ? null : 'web-search'));
        setIsAttachMenuOpen(false);
        textareaRef.current?.focus();
        break;
      case 'project':
        setIsProjectPickerOpen(true);
        break;
      case 'deep-research':
        setActiveToolMode((prev) => {
          const next = prev === 'deep-research' ? null : 'deep-research';
          if (next === 'deep-research' && thinkingMode !== 'deep') {
            onToggleThinkingMode();
          }
          return next;
        });
        setIsAttachMenuOpen(false);
        textareaRef.current?.focus();
        break;
      case 'sketch':
        setIsAttachMenuOpen(false);
        setIsSketchModalOpen(true);
        break;
      case 'think':
        onToggleThinkingMode();
        setIsAttachMenuOpen(false);
        textareaRef.current?.focus();
        break;
    }
  };

  const handleCreateProjectInline = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newProjectTitle.trim();
    if (!trimmed) return;
    const createdId = onCreateProject?.(trimmed);
    if (typeof createdId === 'string') {
      onSelectProject?.(createdId);
    }
    setNewProjectTitle('');
    setIsAttachMenuOpen(false);
    textareaRef.current?.focus();
  };

  const hasContent = text.trim().length > 0 || attachments.length > 0;
  const activeProject = projects.find((p) => p.id === activeProjectId);

  if (isLocked) {
    return (
      <div className="w-full max-w-[740px] mx-auto">
        <div className="flex items-center justify-between gap-3 rounded-[24px] border border-white/10 bg-[#1B1B1F] px-4 py-3 text-[13.5px] text-zinc-300">
          <div className="flex items-center gap-2.5 min-w-0">
            <Lock className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
            <span className="truncate">
              Bu sohbet kilitli. Mesaj göndermek için kilidi aç.
            </span>
          </div>
          {onUnlockConversation && (
            <button
              type="button"
              onClick={onUnlockConversation}
              className="shrink-0 rounded-full bg-white px-3.5 py-1.5 text-[12px] font-semibold text-black hover:bg-zinc-200 transition-colors"
            >
              Kilidi aç
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[740px] mx-auto relative">
      {/* Slash Command Autocomplete Menu */}
      {isSlashActive && filteredSlashCommands.length > 0 && (
        <div
          role="menu"
          aria-label="Hazır komut şablonları"
          className={`absolute left-0 z-50 w-[min(92vw,440px)] rounded-2xl border border-cyan-500/30 bg-[#1a2234] p-2 shadow-[0_20px_56px_rgba(0,0,0,0.85)] max-h-[300px] overflow-y-auto ${
            menuPlacement === 'down' ? 'top-14' : 'bottom-16'
          }`}
        >
          <div className="flex items-center justify-between px-2 py-1">
            <span className="text-[11px] font-semibold text-cyan-400 uppercase tracking-wider">
              Hazır Komutlar ve Beceriler
            </span>
            <button
              type="button"
              onClick={() => setIsCustomCmdModalOpen(true)}
              className="text-[11.5px] font-medium text-cyan-300 hover:text-cyan-200 transition-colors"
            >
              + Özel Komut Ekle
            </button>
          </div>
          <div className="mt-1 space-y-0.5">
            {filteredSlashCommands.map((cmd, idx) => {
              const isSelected = idx === selectedSlashIndex;
              return (
                <button
                  key={cmd.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    if (cmd.command === '/ats' && onOpenAtsModal) {
                      setText('');
                      onOpenAtsModal();
                    } else if (cmd.command === '/mulakat' && onOpenInterviewModal) {
                      setText('');
                      onOpenInterviewModal();
                    } else {
                      setText(`${cmd.command} `);
                      textareaRef.current?.focus();
                    }
                  }}
                  className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
                    isSelected
                      ? 'bg-cyan-500/20 text-white border border-cyan-500/40'
                      : 'text-zinc-200 hover:bg-white/[0.08]'
                  }`}
                >
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[13px] font-bold text-cyan-300">
                        {cmd.command}
                      </span>
                      <span className="text-[13px] font-medium text-white truncate">
                        {cmd.title}
                      </span>
                    </div>
                    <span className="text-[11.5px] text-zinc-400 truncate">
                      {cmd.description}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
      {micNotice && (
        <div
          role="status"
          className="mb-2.5 flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-950/30 px-3.5 py-2 text-xs text-amber-200"
        >
          <span>{micNotice}</span>
          <button
            type="button"
            onClick={() => setMicNotice(null)}
            aria-label="Bildirimi kapat"
            className="ml-2 text-amber-300 hover:text-white"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Active Tool / Plugin / Project Context Bar */}
      {(activeToolMode || selectedPlugin || activeProject) && (
        <div className="mb-2 flex flex-wrap items-center gap-2 px-1">
          {activeToolMode && (
            <button
              type="button"
              onClick={() => setActiveToolMode(null)}
              aria-label={`${COMPOSER_TOOL_MODE_LABELS[activeToolMode]} modunu kapat`}
              className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-500/15 px-3 py-1 text-[12px] font-medium text-sky-300 hover:bg-sky-500/25 transition-colors"
            >
              {activeToolMode === 'image-gen' ? (
                <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
              ) : activeToolMode === 'web-search' ? (
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Telescope className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{COMPOSER_TOOL_MODE_LABELS[activeToolMode]}</span>
              <X className="h-3 w-3 opacity-80" aria-hidden="true" />
            </button>
          )}

          {selectedPlugin && (
            <button
              type="button"
              onClick={() => setSelectedPlugin(null)}
              aria-label={`${selectedPlugin.name} eklentisini kaldır`}
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-[12px] font-medium text-emerald-300 hover:bg-emerald-500/25 transition-colors"
            >
              <Plug className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{selectedPlugin.name}</span>
              <X className="h-3 w-3 opacity-80" aria-hidden="true" />
            </button>
          )}

          {activeProject && (
            <span className="inline-flex items-center gap-1.5 text-[12px] text-zinc-400 px-1">
              <Folder className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
              <span>Proje: {activeProject.name}</span>
            </span>
          )}
        </div>
      )}

      {/* Attachment Preview Strip */}
      {attachments.length > 0 && (
        <div className="mb-2.5 flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-[#141416] p-2.5">
          {attachments.map((att) => (
            <div
              key={att.id}
              className="relative flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#1D1D21] p-1.5 pr-7"
            >
              {att.kind === 'image' && att.previewUrl ? (
                <img
                  src={att.previewUrl}
                  alt={att.name}
                  className="h-11 w-11 rounded-lg object-cover border border-white/10"
                />
              ) : (
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-zinc-800 text-zinc-200">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </div>
              )}
              <div className="min-w-0 max-w-[140px]">
                <div className="truncate text-xs font-medium text-zinc-100">
                  {att.name}
                </div>
                <div className="text-[11px] font-mono tabular-nums text-zinc-400">
                  {formatFileSize(att.size)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeAttachment(att.id)}
                aria-label={`${att.name} ekini kaldır`}
                className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-md text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Sleek Capsule Input Bar */}
      <div className="relative flex items-end gap-2 rounded-[28px] border border-white/[0.08] bg-[#1F1F23] px-3 py-2 shadow-[0_6px_30px_rgba(0,0,0,0.45)] focus-within:border-white/20 transition-colors">
        <input
          ref={mediaInputRef}
          type="file"
          accept="image/*,.txt,.md,.csv,.json,.pdf,text/*,application/pdf"
          multiple
          onChange={handleFilesSelected}
          className="hidden"
        />

        {/* Rich + Tool & Attachment Popover Menu */}
        <div ref={attachMenuRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setIsAttachMenuOpen((prev) => !prev)}
            aria-label="Araçlar ve dosya ekleme menüsü"
            aria-expanded={isAttachMenuOpen}
            aria-haspopup="menu"
            className={`flex h-10 w-10 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors ${
              isAttachMenuOpen
                ? 'bg-white/[0.12] text-white'
                : 'text-zinc-300 hover:bg-white/[0.08] hover:text-white'
            }`}
          >
            <Plus className="h-5 w-5" aria-hidden="true" />
          </button>

          {isAttachMenuOpen && (
            <div
              role="menu"
              aria-label="Araç ve eklenti seçenekleri"
              className={`absolute left-0 z-40 w-[min(92vw,470px)] rounded-2xl border border-white/[0.1] bg-[#242428] p-1.5 shadow-[0_20px_56px_rgba(0,0,0,0.78)] max-h-[min(560px,68vh)] overflow-y-auto ${
                menuPlacement === 'down' ? 'top-12' : 'bottom-12'
              }`}
            >
              {isProjectPickerOpen ? (
                <div className="p-1 space-y-1.5">
                  <button
                    type="button"
                    onClick={() => setIsProjectPickerOpen(false)}
                    className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-[13px] font-medium text-zinc-200 hover:bg-white/[0.08] transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                    <span>Projede çalış</span>
                  </button>

                  <div className="border-t border-white/[0.08] my-1" />

                  {projects.length === 0 ? (
                    <p className="px-2.5 py-2 text-[12.5px] text-zinc-400">
                      Henüz proje yok. Aşağıdan yeni bir proje oluşturabilirsin.
                    </p>
                  ) : (
                    <div className="max-h-44 overflow-y-auto space-y-0.5">
                      {projects.map((proj) => {
                        const isSelected = activeProjectId === proj.id;
                        return (
                          <button
                            key={proj.id}
                            type="button"
                            onClick={() => {
                              onSelectProject?.(proj.id);
                              setIsAttachMenuOpen(false);
                              textareaRef.current?.focus();
                            }}
                            className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-[13px] transition-colors ${
                              isSelected
                                ? 'bg-white/[0.1] text-white font-medium'
                                : 'text-zinc-200 hover:bg-white/[0.07]'
                            }`}
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <Folder className="h-4 w-4 text-zinc-400 shrink-0" aria-hidden="true" />
                              <span className="truncate">{proj.name}</span>
                            </span>
                            {isSelected && <Check className="h-4 w-4 text-blue-400 shrink-0" aria-hidden="true" />}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {onCreateProject && (
                    <form onSubmit={handleCreateProjectInline} className="pt-1 flex items-center gap-1.5 px-1">
                      <FolderPlus className="h-4 w-4 text-zinc-400 shrink-0" aria-hidden="true" />
                      <input
                        type="text"
                        value={newProjectTitle}
                        onChange={(e) => setNewProjectTitle(e.target.value)}
                        placeholder="Yeni proje adı..."
                        className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#17171a] px-2.5 py-1.5 text-[12.5px] text-white placeholder:text-zinc-500 focus:border-white/25 focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="rounded-lg bg-white px-2.5 py-1.5 text-[12px] font-semibold text-black hover:bg-zinc-200 transition-colors shrink-0"
                      >
                        Oluştur
                      </button>
                    </form>
                  )}
                </div>
              ) : (
                <>
                  <div className="space-y-0.5">
                    {filteredMenu.tools.map((tool) => {
                      const isActiveTool =
                        (tool.id === 'image-gen' && activeToolMode === 'image-gen') ||
                        (tool.id === 'web-search' && activeToolMode === 'web-search') ||
                        (tool.id === 'deep-research' && activeToolMode === 'deep-research') ||
                        (tool.id === 'think' && thinkingMode === 'deep');

                      return (
                        <button
                          key={tool.id}
                          type="button"
                          role="menuitem"
                          onClick={() => handleSelectBuiltinTool(tool.id)}
                          className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
                            isActiveTool
                              ? 'bg-white/[0.11] text-white'
                              : 'text-zinc-200 hover:bg-white/[0.08] hover:text-white'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            {renderBuiltinToolIcon(tool.id)}
                            <span className="shrink-0 whitespace-nowrap text-[13.5px] font-medium text-zinc-100">
                              {tool.title}
                            </span>
                            <span className="truncate text-[12.5px] text-zinc-400">
                              {tool.subtitle}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {tool.shortcut && (
                              <span className="rounded-md bg-white/[0.08] px-1.5 py-0.5 font-mono text-[11px] font-medium text-zinc-200">
                                {tool.shortcut}
                              </span>
                            )}
                            {tool.id === 'project' && (
                              <ChevronRight className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
                            )}
                            {isActiveTool && (
                              <Check className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                    <ProlexLaunchButton
                      variant="menu-item"
                      onAfterClick={() => setIsAttachMenuOpen(false)}
                    />
                    <KaliLaunchButton
                      variant="menu-item"
                      onAfterClick={() => setIsAttachMenuOpen(false)}
                    />
                  </div>

                  {filteredMenu.plugins.length > 0 && (
                    <>
                      <div className="my-1.5 border-t border-white/[0.08]" role="separator" />
                      <div className="space-y-0.5">
                        {filteredMenu.plugins.map((plugin) => {
                          const isSelected = selectedPlugin?.id === plugin.id;
                          return (
                            <button
                              key={plugin.id}
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setSelectedPlugin((prev) =>
                                  prev?.id === plugin.id ? null : plugin
                                );
                                setIsAttachMenuOpen(false);
                                textareaRef.current?.focus();
                              }}
                              className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
                                isSelected
                                  ? 'bg-white/[0.11] text-white'
                                  : 'text-zinc-200 hover:bg-white/[0.08] hover:text-white'
                              }`}
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                <span
                                  className="flex h-4 w-4 shrink-0 items-center justify-center rounded text-[10px] font-semibold"
                                  style={{
                                    backgroundColor: plugin.brandBg,
                                    color: plugin.brandFg ?? '#FFFFFF',
                                  }}
                                  aria-hidden="true"
                                >
                                  {plugin.name.slice(0, 1).toUpperCase()}
                                </span>
                                <span className="truncate text-[13.5px] font-medium text-zinc-100">
                                  {plugin.name}
                                </span>
                                <span className="truncate text-[12.5px] text-zinc-400">
                                  {plugin.description}
                                </span>
                              </div>
                              {isSelected && (
                                <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}

                  <div className="mt-1.5 border-t border-white/[0.08] pt-1.5 px-1">
                    <input
                      type="search"
                      value={menuQuery}
                      onChange={(e) => setMenuQuery(e.target.value)}
                      placeholder="Eklentileri aramak için yaz"
                      aria-label="Eklenti veya araç ara"
                      className="w-full rounded-lg bg-transparent px-2 py-1.5 text-[13px] text-zinc-200 placeholder:text-zinc-500 focus:outline-none"
                    />
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Auto-growing Textarea */}
        <textarea
          id="vexa-chat-composer"
          ref={textareaRef}
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            isListening
              ? 'Dinleniyor... Türkçe konuşabilirsiniz'
              : activeToolMode === 'image-gen'
                ? 'Oluşturmak istediğin görseli tarif et...'
                : placeholder
          }
          aria-label="Mesaj yazın"
          className="min-w-0 flex-1 resize-none bg-transparent py-2 text-[15px] leading-6 text-zinc-100 placeholder:text-zinc-400 focus:outline-none max-h-[160px]"
        />

        {/* Right Controls: Model Selector + Düşünme Toggle + Mic + Blue/White Action Circle */}
        <div className="flex items-center gap-1 shrink-0 pb-0.5">
          <div ref={modelMenuRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setIsAttachMenuOpen(false);
                setIsModelMenuOpen((prev) => !prev);
              }}
              aria-expanded={isModelMenuOpen}
              aria-haspopup="menu"
              aria-label={`Model seçimi: ${activeTierOption.label} (${activeTierOption.primaryLabel})`}
              title={`Model yönlendirme: ${activeTierOption.primaryLabel} (Yedek: ${activeTierOption.fallbackLabel})`}
              className={`inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 sm:px-3 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 whitespace-nowrap shrink-0 ${
                isModelMenuOpen
                  ? 'bg-white/[0.12] text-white'
                  : 'text-zinc-300 hover:bg-white/[0.08] hover:text-white'
              }`}
            >
              <Cpu className="h-3.5 w-3.5 shrink-0 text-zinc-300" aria-hidden="true" />
              <span className="sm:hidden">{activeTierOption.label}</span>
              <span className="hidden sm:inline">{activeTierOption.primaryLabel}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 shrink-0 text-zinc-400 transition-transform ${
                  isModelMenuOpen ? 'rotate-180 text-zinc-200' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {isModelMenuOpen && (
              <div
                role="menu"
                aria-label="Model ve yönlendirme modu seç"
                className={`absolute right-0 z-50 w-[296px] rounded-2xl border border-white/[0.1] bg-[#1f1f23] p-1.5 shadow-[0_20px_54px_rgba(0,0,0,0.78)] ${
                  menuPlacement === 'down' ? 'top-full mt-2.5' : 'bottom-full mb-2.5'
                }`}
              >
                <div className="px-2.5 py-1.5 text-[11.5px] font-medium text-zinc-400">
                  Model Seçimi (3 Katmanlı Yönlendirme)
                </div>

                {MODEL_ROUTER_TIERS.map((tier) => {
                  const selected = activeModelMode === tier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={selected}
                      onClick={() => {
                        setLocalModelMode(tier.id);
                        saveSelectedModelMode(tier.id);
                        onSelectModelMode?.(tier.id);
                        setIsModelMenuOpen(false);
                        textareaRef.current?.focus();
                      }}
                      className={`flex w-full items-start justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
                        selected
                          ? 'bg-white/[0.1] text-white'
                          : 'text-zinc-200 hover:bg-white/[0.07] hover:text-white'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[13.5px] font-medium text-zinc-100">
                            {tier.label}
                          </span>
                          <span className="text-[12px] text-zinc-400 truncate">
                            · {tier.primaryLabel}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11.5px] text-zinc-400 leading-snug">
                          {tier.description} · Yedek {tier.fallbackLabel}
                        </p>
                      </div>
                      {selected && (
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleThinkingMode}
            aria-pressed={thinkingMode === 'deep'}
            aria-label={
              thinkingMode === 'deep'
                ? 'Derin düşünme modu açık'
                : 'Derin düşünme modunu aç'
            }
            className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 whitespace-nowrap ${
              thinkingMode === 'deep'
                ? 'bg-blue-500/20 text-blue-300 border border-blue-400/40'
                : 'text-zinc-300 hover:bg-white/[0.08] hover:text-white'
            }`}
          >
            <Brain className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Düşünme</span>
          </button>

          <button
            type="button"
            onClick={toggleMicrophone}
            disabled={!voicePrefs.dictationEnabled}
            aria-label={
              !voicePrefs.dictationEnabled
                ? 'Dikte devre dışı'
                : isListening
                  ? 'Sesli girişi durdur'
                  : 'Türkçe sesli giriş'
            }
            aria-pressed={isListening}
            title={
              !voicePrefs.dictationEnabled
                ? 'Dikte Ayarlar > Ses bölümünden kapatıldı'
                : undefined
            }
            className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              !voicePrefs.dictationEnabled
                ? 'text-zinc-600 opacity-50 cursor-not-allowed'
                : isListening
                  ? 'bg-rose-500/20 text-rose-300'
                  : 'text-zinc-300 hover:bg-white/[0.08] hover:text-white'
            }`}
          >
            {isListening ? (
              <MicOff className="h-[18px] w-[18px]" aria-hidden="true" />
            ) : (
              <Mic className="h-[18px] w-[18px]" aria-hidden="true" />
            )}
          </button>

          {isStreaming ? (
            <button
              type="button"
              onClick={onStopStreaming}
              aria-label="Yanıtı durdur"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
            >
              <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (hasContent) {
                  submitMessage();
                } else {
                  toggleMicrophone();
                }
              }}
              aria-label={hasContent ? 'Mesajı gönder' : 'Sesli sohbet başlat'}
              className={`flex h-9 w-9 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 transition-colors ${
                hasContent
                  ? 'bg-white text-black hover:bg-zinc-200'
                  : 'bg-[#2563EB] text-white hover:bg-[#3B82F6]'
              }`}
            >
              {hasContent ? (
                <ArrowUp className="h-[18px] w-[18px] stroke-[2.25]" aria-hidden="true" />
              ) : (
                <AudioLines className="h-[18px] w-[18px]" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </div>

      <SketchPadModal
        isOpen={isSketchModalOpen}
        onClose={() => setIsSketchModalOpen(false)}
        onAttachSketch={(sketch) =>
          setAttachments((prev) => [...prev, sketch].slice(0, 6))
        }
      />

      <LibraryPickerModal
        isOpen={isLibraryModalOpen}
        onClose={() => setIsLibraryModalOpen(false)}
        onSelectAttachments={(items) =>
          setAttachments((prev) => [...prev, ...items].slice(0, 6))
        }
      />

      {isCustomCmdModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#1c1c21] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Yeni Özel Komut Ekle</h3>
              <button
                type="button"
                onClick={() => setIsCustomCmdModalOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleCreateCustomCommand} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Komut Adı (örn. /mimari)</label>
                <input
                  type="text"
                  required
                  value={newCmdName}
                  onChange={(e) => setNewCmdName(e.target.value)}
                  placeholder="/mimari"
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Görünen Başlık</label>
                <input
                  type="text"
                  required
                  value={newCmdTitle}
                  onChange={(e) => setNewCmdTitle(e.target.value)}
                  placeholder="Mimari & Tasarım Uzmanı"
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Açıklama</label>
                <input
                  type="text"
                  value={newCmdDesc}
                  onChange={(e) => setNewCmdDesc(e.target.value)}
                  placeholder="Yazılım mimarisi ve bileşen tasarımı"
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Sistem Talimatı (Prompt Enjeksiyonu)</label>
                <textarea
                  rows={3}
                  value={newCmdInstruction}
                  onChange={(e) => setNewCmdInstruction(e.target.value)}
                  placeholder="[Sistem Talimatı (Mod: Mimar)]: Eksiksiz teknik mimari şemaları ve çözümleri üret."
                  className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-cyan-500 resize-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCustomCmdModalOpen(false)}
                  className="rounded-xl px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-white/5 transition-colors"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-cyan-600 px-4 py-2 text-sm font-medium text-white hover:bg-cyan-500 transition-colors"
                >
                  Komutu Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
