import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { AlertTriangle, X } from 'lucide-react';
import { AuthPortalScreen } from './components/AuthPortalScreen.tsx';
import { ChatStage } from './components/ChatStage.tsx';
import type { ComposerSendOptions } from './components/ChatComposer.tsx';
import { CustomizeSidebarModal } from './components/CustomizeSidebarModal.tsx';
import {
  HelpResourceModal,
  type BeforeInstallPromptEvent,
} from './components/HelpResourceModal.tsx';
import { ImagesView } from './components/ImagesView.tsx';
import { KaliLinuxView } from './components/KaliLinuxView.tsx';
import { LibraryView } from './components/LibraryView.tsx';
import { MapsView } from './components/MapsView.tsx';
import { PluginsView } from './components/PluginsView.tsx';
import { ProfileView } from './components/ProfileView.tsx';
import { ProlexLegalView } from './components/ProlexLegalView.tsx';
import { ScheduledTasksView } from './components/ScheduledTasksView.tsx';
import { SettingsWorkspace } from './components/SettingsWorkspace.tsx';
import {
  Sidebar,
  type CloudUserSummary,
  type SavedProject,
  type SidebarActiveNav,
} from './components/Sidebar.tsx';
import { UpgradeModal } from './components/UpgradeModal.tsx';
import { ProjectModal } from './components/ProjectModal.tsx';
import { AtsAnalysisModal } from './components/AtsAnalysisModal.tsx';
import { InterviewModal } from './components/InterviewModal.tsx';
import { OfflineIndicator } from './components/PWAInstallButton.tsx';
import type { AtsAnalysisResult } from './lib/atsAnalyzer.ts';
import type { InterviewSession } from './lib/interviewSimulator.ts';
import {
  loadProjectMetas,
  saveProjectMetas,
  type ProjectWorkspaceMeta,
} from './lib/projectWorkspace.ts';
import type { HelpResourceTopicId } from './lib/helpMenuCatalog.ts';
import { auth } from './firebase.ts';
import {
  deleteAllCloudConversations,
  deleteCloudConversation,
  deleteCloudDosya,
  deleteCloudProject,
  ensureCloudUserProfile,
  loadCloudWorkspace,
  loadHataBildirimleri,
  logSystemErrorToCloud,
  saveCloudConversationWithMessages,
  saveCloudDosya,
  saveCloudPlanTier,
  saveCloudPreferences,
  saveCloudProject,
  saveHataBildirimi,
  saveMesajKaydi,
  signInWithGoogleCloud,
  signOutCloud,
  updateCloudConversationStatus,
  type CloudDosyaRecord,
  type CloudHataBildirimiRecord,
} from './lib/firestoreSync.ts';
import type { MesajMod } from './lib/cloudPayload.ts';
import {
  loadSelectedModelMode,
  saveSelectedModelMode,
  type ModelRouterMode,
} from './lib/modelRouterClient.ts';
import {
  LOCAL_AUTH_UPDATED_EVENT,
  clearActiveLocalSession,
  loadActiveLocalSession,
  type LocalAuthSession,
} from './lib/localAuthSession.ts';
import {
  archiveAllNonEmptyConversations,
  unarchiveConversationById,
} from './lib/dataControls.ts';
import {
  buildComposerDirectivePrefix,
  forkConversationAtMessage,
} from './lib/conversationActions.ts';
import {
  createArtifactFromCodeBlock,
  loadSavedArtifacts,
  saveArtifactsToStorage,
  type ArtifactDoc,
} from './lib/artifactHelpers.ts';
import {
  KEYBOARD_PREFS_EVENT,
  loadKeyboardShortcutsState,
  matchesKeyEventToBindings,
} from './lib/keyboardShortcuts.ts';
import {
  MASCOTS_UPDATED_EVENT,
  loadMascotsState,
  resolveSelectedMascot,
} from './lib/mascots.ts';
import {
  PERSONALIZATION_STORAGE_KEY,
  PERSONALIZATION_UPDATED_EVENT,
  loadPersonalizationSettings,
} from './lib/personalization.ts';
import {
  APPEARANCE_STORAGE_KEY,
  APPEARANCE_UPDATED_EVENT,
  applyAppearanceToDocument,
  loadAppearanceSettings,
} from './lib/appearanceSettings.ts';
import {
  GENERAL_SETTINGS_STORAGE_KEY,
  GENERAL_SETTINGS_UPDATED_EVENT,
  applyGeneralSettingsToDocument,
  loadGeneralSettings,
} from './lib/generalSettings.ts';
import {
  VOICE_SETTINGS_STORAGE_KEY,
  VOICE_SETTINGS_UPDATED_EVENT,
  loadVoiceSettings,
} from './lib/voiceSettings.ts';
import { loadSafetySettings } from './lib/safetySettings.ts';
import type { ScheduledTask } from './lib/scheduledTasks.ts';
import {
  DEFAULT_SIDEBAR_PREFS,
  normalizeSidebarPrefs,
  type SidebarVisibilityPrefs,
} from './lib/sidebarPrefs.ts';
import type { SettingsSectionId } from './lib/settingsCatalog.ts';
import type {
  AppSettings,
  ChatAttachment,
  ChatMessage,
  Conversation,
  MessageFeedback,
  PlanTier,
  SiteDocSummary,
  SiteSourceRef,
  ThinkingMode,
} from './types/chat.ts';

const STORAGE_CONVERSATIONS_KEY = 'vexa_conversations_v1';
const STORAGE_ACTIVE_ID_KEY = 'vexa_active_id_v1';
const STORAGE_SETTINGS_KEY = 'vexa_settings_v1';
const STORAGE_PLAN_KEY = 'vexa_plan_v1';
const STORAGE_SIDEBAR_PREFS_KEY = 'vexa_sidebar_prefs_v1';
const STORAGE_PROJECTS_KEY = 'vexa_projects_v1';

const DEFAULT_SETTINGS: AppSettings = {
  syncIntervalMinutes: 15,
  extraSiteNotes: '',
  speechRate: 1.0,
};

function createNewConversation(): Conversation {
  const now = Date.now();
  return {
    id: `conv-${now}-${Math.random().toString(36).slice(2, 7)}`,
    title: 'Yeni sohbet',
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
}

function loadInitialConversations(): Conversation[] {
  try {
    const raw = localStorage.getItem(STORAGE_CONVERSATIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Conversation[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to fresh conversation
  }
  return [createNewConversation()];
}

function loadInitialSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppSettings>;
      return {
        syncIntervalMinutes:
          typeof parsed.syncIntervalMinutes === 'number'
            ? parsed.syncIntervalMinutes
            : DEFAULT_SETTINGS.syncIntervalMinutes,
        extraSiteNotes:
          typeof parsed.extraSiteNotes === 'string' ? parsed.extraSiteNotes : '',
        speechRate:
          typeof parsed.speechRate === 'number' ? parsed.speechRate : 1.0,
      };
    }
  } catch {
    // Fallback
  }
  return DEFAULT_SETTINGS;
}

function loadSidebarPrefs(): SidebarVisibilityPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_SIDEBAR_PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SidebarVisibilityPrefs>;
      return normalizeSidebarPrefs(parsed);
    }
  } catch {
    // Fallback
  }
  return DEFAULT_SIDEBAR_PREFS;
}

export default function App() {
  const [conversations, setConversations] = useState<Conversation[]>(loadInitialConversations);
  const [activeId, setActiveId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ACTIVE_ID_KEY);
      if (saved) return saved;
    } catch {
      // Ignore
    }
    return '';
  });
  const [settings, setSettings] = useState<AppSettings>(loadInitialSettings);
  const [sidebarPrefs, setSidebarPrefs] = useState<SidebarVisibilityPrefs>(loadSidebarPrefs);
  const [activePlan, setActivePlan] = useState<PlanTier>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PLAN_KEY) as PlanTier | null;
      if (saved && ['free', 'go', 'plus', 'pro', 'business'].includes(saved)) {
        return saved;
      }
    } catch {
      // Ignore
    }
    return 'free';
  });
  const [modelMode, setModelMode] = useState<ModelRouterMode>(loadSelectedModelMode);
  const [thinkingMode, setThinkingMode] = useState<ThinkingMode>(() =>
    loadSelectedModelMode() === 'deep' ? 'deep' : 'fast'
  );
  const [activeNav, setActiveNav] = useState<SidebarActiveNav>('chat');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isDesktopSidebarCollapsed, setIsDesktopSidebarCollapsed] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsInitialSection, setSettingsInitialSection] =
    useState<SettingsSectionId>('general');
  const [settingsSyncTick, setSettingsSyncTick] = useState(0);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [activeHelpTopic, setActiveHelpTopic] =
    useState<HelpResourceTopicId | null>(null);
  const [installPromptEvent, setInstallPromptEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [streamingConvIds, setStreamingConvIds] = useState<string[]>([]);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [localSession, setLocalSession] = useState<LocalAuthSession | null>(
    loadActiveLocalSession
  );
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthPortalOpen, setIsAuthPortalOpen] = useState<boolean>(
    () => typeof window !== 'undefined' && window.location.pathname === '/auth'
  );
  const [hasDismissedAuthPortal, setHasDismissedAuthPortal] = useState<boolean>(true);
  const [projects, setProjects] = useState<SavedProject[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PROJECTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedProject[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore
    }
    return [];
  });
  const [projectMetas, setProjectMetas] = useState<Record<string, ProjectWorkspaceMeta>>(loadProjectMetas);
  const [activeProjectIdForModal, setActiveProjectIdForModal] = useState<string | null>(null);
  const [artifacts, setArtifacts] = useState<ArtifactDoc[]>(loadSavedArtifacts);
  const [activeArtifactId, setActiveArtifactId] = useState<string | null>(null);
  const [isArtifactPanelOpen, setIsArtifactPanelOpen] = useState(false);
  const [isAtsModalOpen, setIsAtsModalOpen] = useState(false);
  const [isInterviewModalOpen, setIsInterviewModalOpen] = useState(false);
  const [cloudDosyalar, setCloudDosyalar] = useState<CloudDosyaRecord[]>([]);
  const [cloudBugReports, setCloudBugReports] = useState<CloudHataBildirimiRecord[]>([]);

  const conversationsRef = useRef<Conversation[]>(conversations);
  conversationsRef.current = conversations;
  const activePlanRef = useRef<PlanTier>(activePlan);
  activePlanRef.current = activePlan;
  const projectsRef = useRef<SavedProject[]>(projects);
  projectsRef.current = projects;
  const lastSavedPrefsHashRef = useRef<string>('');
  const hydratingCloudRef = useRef(false);
  const artifactSyncTimerRef = useRef<number | null>(null);

  const cloudUser: CloudUserSummary | null = firebaseUser
    ? {
        uid: firebaseUser.uid,
        displayName:
          firebaseUser.displayName ||
          firebaseUser.email?.split('@')[0] ||
          'Vexa',
        email: firebaseUser.email || '',
        photoURL: firebaseUser.photoURL ?? undefined,
      }
    : localSession
      ? {
          uid: localSession.uid,
          displayName: localSession.displayName,
          email: localSession.email || localSession.phone || '',
        }
      : null;

  const isSignedInAny = Boolean(firebaseUser || localSession);

  useEffect(() => {
    const syncLocalSession = () => {
      const next = loadActiveLocalSession();
      setLocalSession(next);
      if (next) {
        setIsAuthPortalOpen(false);
      }
    };
    window.addEventListener(LOCAL_AUTH_UPDATED_EVENT, syncLocalSession);
    return () => {
      window.removeEventListener(LOCAL_AUTH_UPDATED_EVENT, syncLocalSession);
    };
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setIsAuthPortalOpen(window.location.pathname === '/auth');
    };
    const handleOpenKali = () => {
      setActiveNav('kali');
    };
    const handleOpenProlex = () => {
      setActiveNav('legal');
    };
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('vexa:open-kali', handleOpenKali);
    window.addEventListener('vexa:open-prolex', handleOpenProlex);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('vexa:open-kali', handleOpenKali);
      window.removeEventListener('vexa:open-prolex', handleOpenProlex);
    };
  }, []);

  const openSettingsAt = useCallback((section: SettingsSectionId = 'general') => {
    setSettingsInitialSection(section);
    setIsSettingsOpen(true);
  }, []);

  const closeSettings = useCallback(() => {
    setIsSettingsOpen(false);
    setSettingsSyncTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPromptEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    };
  }, []);

  const [keyboardBindings, setKeyboardBindings] = useState(
    () => loadKeyboardShortcutsState().bindingsById
  );

  useEffect(() => {
    const syncKeyboard = () => {
      setKeyboardBindings(loadKeyboardShortcutsState().bindingsById);
    };
    window.addEventListener(KEYBOARD_PREFS_EVENT, syncKeyboard);
    window.addEventListener('storage', syncKeyboard);
    return () => {
      window.removeEventListener(KEYBOARD_PREFS_EVENT, syncKeyboard);
      window.removeEventListener('storage', syncKeyboard);
    };
  }, []);

  const [activeMascot, setActiveMascot] = useState(() =>
    resolveSelectedMascot(loadMascotsState())
  );

  useEffect(() => {
    const syncMascot = () => {
      setActiveMascot(resolveSelectedMascot(loadMascotsState()));
    };
    window.addEventListener(MASCOTS_UPDATED_EVENT, syncMascot);
    window.addEventListener('storage', syncMascot);
    return () => {
      window.removeEventListener(MASCOTS_UPDATED_EVENT, syncMascot);
      window.removeEventListener('storage', syncMascot);
    };
  }, []);

  useEffect(() => {
    const syncAppearance = () => {
      applyAppearanceToDocument(loadAppearanceSettings());
    };
    syncAppearance();
    const media =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-color-scheme: light)')
        : null;
    window.addEventListener(APPEARANCE_UPDATED_EVENT, syncAppearance);
    window.addEventListener('storage', syncAppearance);
    media?.addEventListener('change', syncAppearance);
    return () => {
      window.removeEventListener(APPEARANCE_UPDATED_EVENT, syncAppearance);
      window.removeEventListener('storage', syncAppearance);
      media?.removeEventListener('change', syncAppearance);
    };
  }, []);

  useEffect(() => {
    const syncGeneral = () => {
      applyGeneralSettingsToDocument(loadGeneralSettings());
    };
    syncGeneral();
    window.addEventListener(GENERAL_SETTINGS_UPDATED_EVENT, syncGeneral);
    window.addEventListener('storage', syncGeneral);
    return () => {
      window.removeEventListener(GENERAL_SETTINGS_UPDATED_EVENT, syncGeneral);
      window.removeEventListener('storage', syncGeneral);
    };
  }, []);

  const abortControllersRef = useRef<Map<string, AbortController>>(new Map());

  const visibleConversations = conversations.filter((c) => !c.archived && !c.temporary);

  const activeConversation =
    conversations.find((c) => c.id === activeId && !c.archived) ??
    visibleConversations[0] ??
    conversations[0];

  const isActiveConvStreaming = Boolean(
    activeConversation && streamingConvIds.includes(activeConversation.id)
  );

  useEffect(() => {
    if (activeConversation && activeConversation.id !== activeId) {
      setActiveId(activeConversation.id);
    }
  }, [activeConversation, activeId]);

  useEffect(() => {
    const persistTimer = window.setTimeout(() => {
      try {
        const compact = conversations
          .filter((conv) => !conv.temporary)
          .map((conv) => ({
            ...conv,
            messages: conv.messages.map((msg) => ({
              ...msg,
              attachments: msg.attachments?.map((att) => ({
                id: att.id,
                name: att.name,
                mimeType: att.mimeType,
                size: att.size,
                kind: att.kind,
              })),
            })),
          }));
        localStorage.setItem(STORAGE_CONVERSATIONS_KEY, JSON.stringify(compact));
        const persistentActiveId =
          activeConversation && !activeConversation.temporary
            ? activeConversation.id
            : visibleConversations[0]?.id;
        if (persistentActiveId) {
          localStorage.setItem(STORAGE_ACTIVE_ID_KEY, persistentActiveId);
        }
      } catch {
        // Ignore storage quota issues
      }
    }, 450);

    return () => window.clearTimeout(persistTimer);
  }, [conversations, activeConversation, visibleConversations]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PLAN_KEY, activePlan);
    } catch {
      // Ignore
    }
  }, [activePlan]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SIDEBAR_PREFS_KEY, JSON.stringify(sidebarPrefs));
    } catch {
      // Ignore
    }
  }, [sidebarPrefs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(projects));
    } catch {
      // Ignore
    }
  }, [projects]);

  useEffect(() => {
    saveArtifactsToStorage(artifacts);
  }, [artifacts]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);

      if (!user) {
        setCloudDosyalar([]);
        setCloudBugReports([]);
        return;
      }

      if (user.emailVerified || user.phoneNumber) {
        setIsAuthPortalOpen(false);
        if (typeof window !== 'undefined' && window.location.pathname === '/auth') {
          window.history.replaceState(null, '', '/');
        }
      }

      if (!user.emailVerified) {
        setCloudDosyalar([]);
        setCloudBugReports([]);
        return;
      }

      void (async () => {
        try {
          hydratingCloudRef.current = true;
          const resolvedPlan = await ensureCloudUserProfile(user, activePlanRef.current);
          setActivePlan(resolvedPlan);

          const workspace = await loadCloudWorkspace(user.uid);
          if (workspace.planTier) {
            setActivePlan(workspace.planTier);
          }

          if (workspace.dosyalar) {
            setCloudDosyalar(workspace.dosyalar);
          }

          void loadHataBildirimleri(user.uid)
            .then((reports) => setCloudBugReports(reports))
            .catch(() => {});

          if (workspace.preferences) {
            const p = workspace.preferences;
            if (p.general) {
              localStorage.setItem(GENERAL_SETTINGS_STORAGE_KEY, JSON.stringify(p.general));
              window.dispatchEvent(new Event(GENERAL_SETTINGS_UPDATED_EVENT));
            }
            if (p.appearance) {
              localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(p.appearance));
              window.dispatchEvent(new Event(APPEARANCE_UPDATED_EVENT));
            }
            if (p.voice) {
              localStorage.setItem(VOICE_SETTINGS_STORAGE_KEY, JSON.stringify(p.voice));
              window.dispatchEvent(new Event(VOICE_SETTINGS_UPDATED_EVENT));
            }
            if (p.personalization) {
              const currentPersonalization = loadPersonalizationSettings();
              localStorage.setItem(
                PERSONALIZATION_STORAGE_KEY,
                JSON.stringify({
                  ...currentPersonalization,
                  ...p.personalization,
                })
              );
              window.dispatchEvent(new Event(PERSONALIZATION_UPDATED_EVENT));
            }
            if (p.appSettings) {
              setSettings(p.appSettings);
            }
            if (p.sidebarPrefs) {
              setSidebarPrefs(
                normalizeSidebarPrefs(
                  p.sidebarPrefs as Partial<SidebarVisibilityPrefs>
                )
              );
            }
          }

          const cloudConvs = [...workspace.conversations];
          const cloudIds = new Set(cloudConvs.map((c) => c.id));

          // Module 2: Reconstruct conversations from top-level `mesajlar` if not already hydrated
          if (Array.isArray(workspace.mesajlar) && workspace.mesajlar.length > 0) {
            const groupedByConv = new Map<string, typeof workspace.mesajlar>();
            for (const row of workspace.mesajlar) {
              const list = groupedByConv.get(row.conversationId) ?? [];
              list.push(row);
              groupedByConv.set(row.conversationId, list);
            }
            for (const [convId, rows] of groupedByConv.entries()) {
              if (!cloudIds.has(convId)) {
                const reconstructedMsgs: ChatMessage[] = [];
                for (const row of rows) {
                  if (row.soru) {
                    reconstructedMsgs.push({
                      id: `u-${row.id}`,
                      role: 'user',
                      content: row.soru,
                      createdAt: row.createdAt,
                    });
                  }
                  if (row.cevap) {
                    reconstructedMsgs.push({
                      id: `a-${row.id}`,
                      role: 'assistant',
                      content: row.cevap,
                      createdAt: row.createdAt + 1,
                    });
                  }
                }
                if (reconstructedMsgs.length > 0) {
                  const firstCreated = rows[0]?.createdAt ?? Date.now();
                  const lastCreated = rows[rows.length - 1]?.createdAt ?? firstCreated;
                  cloudConvs.push({
                    id: convId,
                    title: (rows[0]?.soru || 'Yeni sohbet').slice(0, 48),
                    createdAt: firstCreated,
                    updatedAt: lastCreated,
                    messages: reconstructedMsgs,
                  });
                  cloudIds.add(convId);
                }
              }
            }
          }

          const unsyncedLocal = conversationsRef.current.filter(
            (c) => !cloudIds.has(c.id) && c.messages.length > 0
          );

          for (const localConv of unsyncedLocal.slice(0, 10)) {
            await saveCloudConversationWithMessages(user.uid, localConv);
          }

          const mergedConvs = [...unsyncedLocal, ...cloudConvs].sort(
            (a, b) => b.updatedAt - a.updatedAt
          );
          if (mergedConvs.length > 0) {
            setConversations(mergedConvs);
            const firstVisible = mergedConvs.find((c) => !c.archived) ?? mergedConvs[0];
            if (firstVisible) {
              setActiveId(firstVisible.id);
            }
          }

          const cloudProjIds = new Set(workspace.projects.map((proj) => proj.id));
          const unsyncedProjects = projectsRef.current.filter((proj) => !cloudProjIds.has(proj.id));
          for (const proj of unsyncedProjects.slice(0, 10)) {
            await saveCloudProject(user.uid, proj);
          }
          if (workspace.projects.length > 0 || unsyncedProjects.length > 0) {
            setProjects([...unsyncedProjects, ...workspace.projects]);
          }
        } catch (err) {
          console.error('Bulut çalışma alanı yüklenemedi:', err);
        } finally {
          window.setTimeout(() => {
            hydratingCloudRef.current = false;
          }, 500);
        }
      })();
    });
    return unsubscribe;
  }, []);

  // Module 3: Capture uncaught application runtime errors into Firestore `system_logs`
  useEffect(() => {
    if (!firebaseUser?.emailVerified) return;
    const uid = firebaseUser.uid;
    let lastLoggedAt = 0;

    const reportRuntimeError = (message: string, context: string) => {
      const now = Date.now();
      if (now - lastLoggedAt < 2500) return;
      lastLoggedAt = now;
      void logSystemErrorToCloud(uid, {
        source: 'app',
        level: 'error',
        message,
        context,
      }).catch(() => {});
    };

    const onWindowError = (event: ErrorEvent) => {
      if (!event.message) return;
      reportRuntimeError(
        event.message,
        `${event.filename || 'app'}:${event.lineno || 0}:${event.colno || 0}`
      );
    };
    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      const msg =
        event.reason instanceof Error
          ? event.reason.message
          : typeof event.reason === 'string'
            ? event.reason
            : 'Unhandled promise rejection';
      if (msg.includes('Missing or insufficient permissions')) return;
      reportRuntimeError(msg, 'unhandledrejection');
    };

    window.addEventListener('error', onWindowError);
    window.addEventListener('unhandledrejection', onUnhandledRejection);
    return () => {
      window.removeEventListener('error', onWindowError);
      window.removeEventListener('unhandledrejection', onUnhandledRejection);
    };
  }, [firebaseUser]);

  useEffect(() => {
    if (!authReady || !firebaseUser?.emailVerified) return;
    let timer: number | null = null;

    const schedulePrefsSave = () => {
      if (hydratingCloudRef.current) return;
      if (timer !== null) {
        window.clearTimeout(timer);
      }
      timer = window.setTimeout(() => {
        const {
          referencePhotoDataUrl: _refImg,
          fullBodyPhotoDataUrl: _bodyImg,
          ...personalizationSafe
        } = loadPersonalizationSettings();
        const { recentRecordings: _recs, ...voiceSafe } = loadVoiceSettings();

        const bundle = {
          general: loadGeneralSettings(),
          appearance: loadAppearanceSettings(),
          voice: voiceSafe,
          personalization: personalizationSafe,
          appSettings: settings,
          sidebarPrefs,
        };
        const nextHash = JSON.stringify(bundle);
        if (nextHash === lastSavedPrefsHashRef.current) return;
        lastSavedPrefsHashRef.current = nextHash;
        void saveCloudPreferences(firebaseUser.uid, bundle).catch((err) => {
          console.error('Tercihler buluta kaydedilemedi:', err);
        });
      }, 1500);
    };

    schedulePrefsSave();
    window.addEventListener(GENERAL_SETTINGS_UPDATED_EVENT, schedulePrefsSave);
    window.addEventListener(APPEARANCE_UPDATED_EVENT, schedulePrefsSave);
    window.addEventListener(VOICE_SETTINGS_UPDATED_EVENT, schedulePrefsSave);
    window.addEventListener(PERSONALIZATION_UPDATED_EVENT, schedulePrefsSave);
    return () => {
      if (timer !== null) window.clearTimeout(timer);
      window.removeEventListener(GENERAL_SETTINGS_UPDATED_EVENT, schedulePrefsSave);
      window.removeEventListener(APPEARANCE_UPDATED_EVENT, schedulePrefsSave);
      window.removeEventListener(VOICE_SETTINGS_UPDATED_EVENT, schedulePrefsSave);
      window.removeEventListener(PERSONALIZATION_UPDATED_EVENT, schedulePrefsSave);
    };
  }, [authReady, firebaseUser, settings, sidebarPrefs]);

  const handleSignInGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithGoogleCloud();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('popup-closed-by-user') || msg.includes('cancelled-popup-request')) {
        return;
      }
      setAuthError('Google oturumu açılamadı. Tarayıcı pencere engelleyicisini kontrol edip tekrar deneyin.');
    }
  }, []);

  const handleSignOutGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signOutCloud();
      clearActiveLocalSession();
      setLocalSession(null);
      lastSavedPrefsHashRef.current = '';
      setCloudDosyalar([]);
      setCloudBugReports([]);
      try {
        sessionStorage.removeItem('vexa_guest_mode');
      } catch {
        // Ignore
      }
      setHasDismissedAuthPortal(false);
      setIsAuthPortalOpen(true);
    } catch {
      setAuthError('Oturum kapatılırken bir sorun oluştu.');
    }
  }, []);

  const handleOpenAuthPortal = useCallback(() => {
    setAuthError(null);
    setIsAuthPortalOpen(true);
    if (typeof window !== 'undefined' && window.location.pathname !== '/auth') {
      window.history.pushState(null, '', '/auth');
    }
  }, []);

  const handleContinueAsGuest = useCallback(() => {
    try {
      sessionStorage.setItem('vexa_guest_mode', '1');
    } catch {
      // Ignore
    }
    setHasDismissedAuthPortal(true);
    setIsAuthPortalOpen(false);
    if (typeof window !== 'undefined' && window.location.pathname === '/auth') {
      window.history.replaceState(null, '', '/');
    }
  }, []);

  const handleAddProject = useCallback(
    (name: string): string | void => {
      const trimmed = name.trim().slice(0, 40);
      if (!trimmed) return;
      const newProj: SavedProject = {
        id: `proj-${Date.now()}`,
        name: trimmed,
        createdAt: Date.now(),
      };
      setProjects((prev) => [newProj, ...prev]);
      if (firebaseUser?.emailVerified) {
        void saveCloudProject(firebaseUser.uid, newProj).catch((err) => {
          console.error('Proje buluta kaydedilemedi:', err);
        });
      }
      return newProj.id;
    },
    [firebaseUser]
  );

  const handleDeleteProject = useCallback(
    (id: string) => {
      setProjects((prev) => prev.filter((p) => p.id !== id));
      setConversations((prev) =>
        prev.map((c) => (c.projectId === id ? { ...c, projectId: undefined } : c))
      );
      if (firebaseUser?.emailVerified) {
        void deleteCloudProject(firebaseUser.uid, id).catch((err) => {
          console.error('Proje buluttan silinemedi:', err);
        });
      }
    },
    [firebaseUser]
  );

  const handleNewChat = useCallback(() => {
    setActiveNav('chat');
    const existingEmpty = conversations.find((c) => c.messages.length === 0 && !c.temporary);
    if (existingEmpty) {
      setActiveId(existingEmpty.id);
      return;
    }
    const created = createNewConversation();
    setConversations((prev) => [created, ...prev]);
    setActiveId(created.id);
  }, [conversations]);

  const handleToggleTemporaryChat = useCallback(() => {
    setActiveNav('chat');
    if (!activeConversation) {
      const freshTemp: Conversation = { ...createNewConversation(), temporary: true };
      setConversations((prev) => [freshTemp, ...prev]);
      setActiveId(freshTemp.id);
      return;
    }
    if (activeConversation.messages.length === 0) {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConversation.id ? { ...c, temporary: !c.temporary } : c
        )
      );
      return;
    }
    if (activeConversation.temporary) {
      const existingNormalDraft = conversations.find(
        (c) => c.messages.length === 0 && !c.temporary && !c.archived
      );
      if (existingNormalDraft) {
        setActiveId(existingNormalDraft.id);
        return;
      }
      const freshNormal = createNewConversation();
      setConversations((prev) => [freshNormal, ...prev]);
      setActiveId(freshNormal.id);
      return;
    }
    const freshTemp: Conversation = { ...createNewConversation(), temporary: true };
    setConversations((prev) => [freshTemp, ...prev]);
    setActiveId(freshTemp.id);
  }, [activeConversation, conversations]);

  useEffect(() => {
    const onGlobalKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;

      if (
        matchesKeyEventToBindings(
          event,
          keyboardBindings['show-shortcuts'] ?? []
        ) ||
        matchesKeyEventToBindings(
          event,
          keyboardBindings['open-shortcut-settings'] ?? []
        )
      ) {
        event.preventDefault();
        openSettingsAt('keyboard');
        return;
      }

      if (
        matchesKeyEventToBindings(event, keyboardBindings['new-chat'] ?? [])
      ) {
        event.preventDefault();
        setIsSettingsOpen(false);
        handleNewChat();
        return;
      }

      if (
        matchesKeyEventToBindings(
          event,
          keyboardBindings['toggle-sidebar'] ?? []
        )
      ) {
        event.preventDefault();
        setIsDesktopSidebarCollapsed((prev) => !prev);
        return;
      }

      if (
        matchesKeyEventToBindings(
          event,
          keyboardBindings['focus-composer'] ?? []
        )
      ) {
        event.preventDefault();
        setIsSettingsOpen(false);
        setActiveNav('chat');
        window.setTimeout(() => {
          document.getElementById('vexa-chat-composer')?.focus();
        }, 0);
      }
    };

    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, [keyboardBindings, handleNewChat, openSettingsAt]);

  const handleSelectChat = (id: string) => {
    setActiveNav('chat');
    setActiveId(id);
  };

  const handleDeleteChat = (id: string) => {
    setConversations((prev) => {
      const filtered = prev.filter((c) => c.id !== id);
      const visible = filtered.filter((c) => !c.archived);
      if (visible.length === 0) {
        const fresh = createNewConversation();
        setActiveId(fresh.id);
        return [fresh, ...filtered];
      }
      if (id === activeConversation?.id) {
        setActiveId(visible[0].id);
      }
      return filtered;
    });
    if (firebaseUser?.emailVerified) {
      void deleteCloudConversation(firebaseUser.uid, id).catch((err) => {
        console.error('Sohbet buluttan silinemedi:', err);
      });
    }
  };

  const handleArchiveAllChats = () => {
    const nextList = archiveAllNonEmptyConversations(conversations);
    setConversations(() => {
      const existingDraft = nextList.find((c) => !c.archived);
      if (existingDraft) {
        setActiveId(existingDraft.id);
        return nextList;
      }
      const fresh = createNewConversation();
      setActiveId(fresh.id);
      return [fresh, ...nextList];
    });
    if (firebaseUser?.emailVerified) {
      for (const conv of nextList.filter((c) => c.archived && c.messages.length > 0)) {
        void updateCloudConversationStatus(firebaseUser.uid, conv).catch(() => {});
      }
    }
  };

  const handleUnarchiveChat = (id: string) => {
    const nextList = unarchiveConversationById(conversations, id);
    setConversations(nextList);
    const updated = nextList.find((c) => c.id === id);
    if (updated && firebaseUser?.emailVerified) {
      void updateCloudConversationStatus(firebaseUser.uid, updated).catch(() => {});
    }
  };

  const handleDeleteAllChats = () => {
    const fresh = createNewConversation();
    setConversations([fresh]);
    setActiveId(fresh.id);
    if (firebaseUser?.emailVerified) {
      void deleteAllCloudConversations(firebaseUser.uid).catch((err) => {
        console.error('Tüm sohbetler buluttan silinemedi:', err);
      });
    }
  };

  const handleStopStreaming = () => {
    const targetId = activeConversation?.id;
    if (!targetId) return;
    abortControllersRef.current.get(targetId)?.abort();
    abortControllersRef.current.delete(targetId);
    setStreamingConvIds((prev) => prev.filter((id) => id !== targetId));
  };

  const handleTogglePinConversation = useCallback((id: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c))
    );
  }, []);

  const handleRenameConversation = useCallback(
    (id: string, nextTitle: string) => {
      const clean = nextTitle.trim().slice(0, 120);
      if (!clean) return;
      let updatedConv: Conversation | undefined;
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== id) return c;
          updatedConv = { ...c, title: clean, updatedAt: Date.now() };
          return updatedConv;
        })
      );
      if (updatedConv && !updatedConv.temporary && firebaseUser?.emailVerified) {
        void updateCloudConversationStatus(firebaseUser.uid, updatedConv).catch(() => {});
      }
    },
    [firebaseUser]
  );

  const handleToggleLockConversation = useCallback((id: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, locked: !c.locked } : c))
    );
  }, []);

  const handleMoveConversationToProject = useCallback(
    (id: string, projectId: string | undefined) => {
      setConversations((prev) =>
        prev.map((c) => (c.id === id ? { ...c, projectId } : c))
      );
    },
    []
  );

  const handleArchiveConversation = useCallback(
    (id: string) => {
      let archivedTarget: Conversation | undefined;
      setConversations((prev) => {
        const nextList = prev.map((c) => {
          if (c.id !== id) return c;
          archivedTarget = { ...c, archived: true };
          return archivedTarget;
        });
        const remaining = nextList.filter((c) => !c.archived && !c.temporary);
        if (remaining.length > 0) {
          setActiveId(remaining[0].id);
          return nextList;
        }
        const fresh = createNewConversation();
        setActiveId(fresh.id);
        return [fresh, ...nextList];
      });
      if (archivedTarget && !archivedTarget.temporary && firebaseUser?.emailVerified) {
        void updateCloudConversationStatus(firebaseUser.uid, archivedTarget).catch(() => {});
      }
    },
    [firebaseUser]
  );

  const handleStartProjectChat = useCallback(
    (projectId: string) => {
      setActiveNav('chat');
      const existingDraft = conversations.find(
        (c) =>
          c.messages.length === 0 &&
          !c.temporary &&
          !c.archived &&
          c.projectId === projectId
      );
      if (existingDraft) {
        setActiveId(existingDraft.id);
        return;
      }
      const fresh: Conversation = { ...createNewConversation(), projectId };
      setConversations((prev) => [fresh, ...prev]);
      setActiveId(fresh.id);
    },
    [conversations]
  );

  const handleMessageFeedback = useCallback(
    (
      conversationId: string,
      messageId: string,
      feedback: MessageFeedback | undefined
    ) => {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === messageId ? { ...m, feedback } : m
                ),
              }
            : c
        )
      );
    },
    []
  );

  const handleForkConversation = useCallback(
    (conversationId: string, messageId: string) => {
      const source = conversationsRef.current.find((c) => c.id === conversationId);
      if (!source) return;
      const forked = forkConversationAtMessage(source, messageId);
      if (!forked) return;
      setConversations((prev) => [forked, ...prev]);
      setActiveId(forked.id);
      if (firebaseUser?.emailVerified) {
        void saveCloudConversationWithMessages(firebaseUser.uid, forked).catch(() => {});
      }
    },
    [firebaseUser]
  );

  const streamAssistantForMessages = async (
    convId: string,
    priorMessages: ChatMessage[],
    userMsg: ChatMessage,
    assistantMsgId: string,
    options?: ComposerSendOptions
  ) => {
    setStreamingConvIds((prev) => (prev.includes(convId) ? prev : [...prev, convId]));
    const controller = new AbortController();
    abortControllersRef.current.set(convId, controller);

    let pendingDelta = '';
    let flushTimer: number | null = null;

    const flushDelta = () => {
      if (flushTimer !== null) {
        window.clearTimeout(flushTimer);
        flushTimer = null;
      }
      if (!pendingDelta) return;
      const chunk = pendingDelta;
      pendingDelta = '';
      setConversations((prev) =>
        prev.map((c) =>
          c.id === convId
            ? {
                ...c,
                updatedAt: Date.now(),
                messages: c.messages.map((m) =>
                  m.id === assistantMsgId ? { ...m, content: m.content + chunk } : m
                ),
              }
            : c
        )
      );
    };

    try {
      const directivePrefix = buildComposerDirectivePrefix(
        options?.toolMode ?? null,
        options?.pluginName ?? null
      );

      const payloadMessages = [...priorMessages, userMsg].map((m, idx, arr) => {
        const isTargetUserTurn = idx === arr.length - 1 && m.role === 'user';
        const content =
          isTargetUserTurn && directivePrefix
            ? `${directivePrefix}\n\n${m.content}`
            : m.content;
        return {
          role: m.role,
          content,
          attachments: m.attachments,
        };
      });

      const {
        referencePhotoDataUrl: _refImg,
        fullBodyPhotoDataUrl: _bodyImg,
        ...personalizationPayload
      } = loadPersonalizationSettings();

      const effectiveThinkingMode: ThinkingMode =
        options?.toolMode === 'deep-research' ? 'deep' : thinkingMode;

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: payloadMessages,
          extraSiteNotes: settings.extraSiteNotes,
          thinkingMode: effectiveThinkingMode,
          modelMode,
          higherReasoningEnabled: loadGeneralSettings().higherReasoningEnabled,
          reduceSensitiveContent: loadSafetySettings().reduceSensitiveContent,
          personalization: personalizationPayload,
        }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        throw new Error('Sunucudan yanıt alınamadı.');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';

        for (const rawEvent of events) {
          const line = rawEvent.split('\n').find((l) => l.startsWith('data: '));
          if (!line) continue;

          try {
            const parsed = JSON.parse(line.slice(6)) as {
              type: 'sources' | 'delta' | 'done' | 'error';
              sources?: SiteSourceRef[];
              text?: string;
              message?: string;
            };

            if (parsed.type === 'sources' && Array.isArray(parsed.sources)) {
              setConversations((prev) =>
                prev.map((c) =>
                  c.id === convId
                    ? {
                        ...c,
                        messages: c.messages.map((m) =>
                          m.id === assistantMsgId ? { ...m, sources: parsed.sources } : m
                        ),
                      }
                    : c
                )
              );
            } else if (parsed.type === 'delta' && parsed.text) {
              pendingDelta += parsed.text;
              if (flushTimer === null) {
                flushTimer = window.setTimeout(flushDelta, 36);
              }
            } else if (parsed.type === 'done') {
              flushDelta();
            } else if (parsed.type === 'error') {
              flushDelta();
              const errMsg = parsed.message || 'Yanıt oluşturulurken bir hata oluştu.';
              if (firebaseUser?.emailVerified) {
                void logSystemErrorToCloud(firebaseUser.uid, {
                  source: 'api',
                  level: 'error',
                  message: errMsg,
                  context: `conv=${convId} mod=${options?.toolMode || thinkingMode}`,
                }).catch(() => {});
              }
              setConversations((prev) =>
                prev.map((c) =>
                  c.id === convId
                    ? {
                        ...c,
                        messages: c.messages.map((m) =>
                          m.id === assistantMsgId
                            ? {
                                ...m,
                                content: errMsg,
                                isError: true,
                              }
                            : m
                        ),
                      }
                    : c
                )
              );
            }
          } catch {
            // Ignore malformed SSE chunk
          }
        }
      }
      flushDelta();
    } catch (err) {
      flushDelta();
      if ((err as Error).name === 'AbortError') {
        return;
      }
      if (firebaseUser?.emailVerified) {
        void logSystemErrorToCloud(firebaseUser.uid, {
          source: 'api',
          level: 'error',
          message: err instanceof Error ? err.message : 'Sunucuya bağlanılamadı.',
          context: `conv=${convId} endpoint=/api/chat`,
        }).catch(() => {});
      }
      setConversations((prev) =>
        prev.map((c) =>
          c.id === convId
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === assistantMsgId
                    ? {
                        ...m,
                        content:
                          'Sunucuya bağlanılamadı. Lütfen bağlantınızı kontrol edip tekrar deneyin.',
                        isError: true,
                      }
                    : m
                ),
              }
            : c
        )
      );
    } finally {
      flushDelta();
      setStreamingConvIds((prev) => prev.filter((id) => id !== convId));
      abortControllersRef.current.delete(convId);
      if (firebaseUser?.emailVerified) {
        const activeMod: MesajMod =
          options?.toolMode === 'image-gen' ||
          options?.toolMode === 'web-search' ||
          options?.toolMode === 'deep-research'
            ? options.toolMode
            : thinkingMode;

        window.setTimeout(() => {
          const latestConv = conversationsRef.current.find((c) => c.id === convId);
          if (latestConv && latestConv.messages.length > 0 && !latestConv.temporary) {
            void saveCloudConversationWithMessages(firebaseUser.uid, latestConv).catch((err) => {
              console.error('Sohbet buluta kaydedilemedi:', err);
            });
            const savedAssistantMsg = latestConv.messages.find((m) => m.id === assistantMsgId);
            if (savedAssistantMsg && !savedAssistantMsg.isError && savedAssistantMsg.content.trim()) {
              void saveMesajKaydi(firebaseUser.uid, {
                id: `turn-${assistantMsgId}`,
                conversationId: convId,
                soru: userMsg.content,
                cevap: savedAssistantMsg.content,
                mod: activeMod,
              }).catch(() => {});
            }
          }
        }, 0);
      }
    }
  };

  const syncUploadedItemsToCloud = useCallback(
    (items: Array<{ id: string; kind: 'image' | 'file'; name: string; mimeType: string; size: number; textContent?: string }>) => {
      if (!firebaseUser?.emailVerified) return;
      for (const item of items) {
        void saveCloudDosya(firebaseUser.uid, {
          id: item.id,
          kind: item.kind,
          fileName: item.name,
          mimeType: item.mimeType,
          sizeBytes: item.size,
          contentPreview: item.textContent,
        })
          .then((saved) => {
            if (saved) {
              setCloudDosyalar((prev) => [saved, ...prev.filter((d) => d.id !== saved.id)]);
            }
          })
          .catch(() => {});
      }
    },
    [firebaseUser]
  );

  const sendToConversation = async (
    targetConv: Conversation,
    rawText: string,
    attachments: ChatAttachment[],
    options?: ComposerSendOptions
  ) => {
    const convId = targetConv.id;
    if (streamingConvIds.includes(convId) || targetConv.locked) return;

    if (attachments.length > 0 && firebaseUser?.emailVerified) {
      syncUploadedItemsToCloud(
        attachments.map((att) => ({
          id: att.id,
          kind: att.kind,
          name: att.name,
          mimeType: att.mimeType,
          size: att.size,
          textContent: att.textContent,
        }))
      );
    }

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: rawText,
      createdAt: Date.now(),
      attachments: attachments.length > 0 ? attachments : undefined,
    };

    const assistantMsgId = `a-${Date.now() + 1}`;
    const assistantMsg: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      createdAt: Date.now() + 1,
    };

    const nextTitle =
      targetConv.messages.length === 0
        ? (rawText || attachments[0]?.name || 'Yeni sohbet').slice(0, 48)
        : targetConv.title;

    const priorMessages = targetConv.messages;

    setConversations((prev) =>
      prev.map((c) =>
        c.id === convId
          ? {
              ...c,
              title: nextTitle,
              updatedAt: Date.now(),
              messages: [...c.messages, userMsg, assistantMsg],
            }
          : c
      )
    );

    await streamAssistantForMessages(
      convId,
      priorMessages,
      userMsg,
      assistantMsgId,
      options
    );
  };

  const handleRetryMessage = (conversationId: string, assistantMessageId: string) => {
    if (streamingConvIds.includes(conversationId)) return;
    const conv = conversationsRef.current.find((c) => c.id === conversationId);
    if (!conv || conv.locked) return;

    const targetIdx = conv.messages.findIndex((m) => m.id === assistantMessageId);
    if (targetIdx < 0) return;

    let userIdx = -1;
    for (let i = targetIdx - 1; i >= 0; i--) {
      if (conv.messages[i].role === 'user') {
        userIdx = i;
        break;
      }
    }
    if (userIdx < 0) return;

    const userMsg = conv.messages[userIdx];
    const priorMessages = conv.messages.slice(0, userIdx);
    const freshAssistantId = `a-${Date.now()}`;
    const freshAssistant: ChatMessage = {
      id: freshAssistantId,
      role: 'assistant',
      content: '',
      createdAt: Date.now(),
    };

    setConversations((prev) =>
      prev.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              updatedAt: Date.now(),
              messages: [...priorMessages, userMsg, freshAssistant],
            }
          : c
      )
    );

    void streamAssistantForMessages(
      conversationId,
      priorMessages,
      userMsg,
      freshAssistantId
    );
  };

  const handleSend = (
    rawText: string,
    attachments: ChatAttachment[],
    options?: ComposerSendOptions
  ) => {
    if (!activeConversation) return;
    void sendToConversation(activeConversation, rawText, attachments, options);
  };

  const activeArtifact =
    artifacts.find((art) => art.id === activeArtifactId) ?? artifacts[0] ?? null;

  const syncHtmlArtifactVersionToCloud = useCallback(
    (art: ArtifactDoc, contentOverride?: string, summaryOverride?: string) => {
      if (!firebaseUser?.emailVerified || art.type !== 'html') return;
      const activeVer =
        art.versions.find((v) => v.id === art.activeVersionId) ??
        art.versions[art.versions.length - 1];
      if (!activeVer) return;
      const htmlContent = contentOverride ?? activeVer.content;
      const byteSize = new TextEncoder().encode(htmlContent).length;
      const slug = art.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'artifact';

      void saveCloudDosya(firebaseUser.uid, {
        id: `${art.id}-v${activeVer.versionNumber}`,
        kind: 'artifact_html',
        fileName: `${slug}-v${activeVer.versionNumber}.html`,
        mimeType: 'text/html',
        sizeBytes: byteSize,
        artifactId: art.id,
        versionNumber: activeVer.versionNumber,
        versionSummary: summaryOverride ?? activeVer.summary,
        contentPreview: htmlContent,
      })
        .then((saved) => {
          if (saved) {
            setCloudDosyalar((prev) => [saved, ...prev.filter((d) => d.id !== saved.id)]);
          }
        })
        .catch(() => {});
    },
    [firebaseUser]
  );

  const handleOpenArtifact = useCallback(
    (language: string, code: string, title = 'Kod Eseri') => {
      if (!activeConversation) return;
      const created = createArtifactFromCodeBlock(
        activeConversation.id,
        title,
        language,
        code
      );
      setArtifacts((prev) => [created, ...prev]);
      setActiveArtifactId(created.id);
      setIsArtifactPanelOpen(true);
      syncHtmlArtifactVersionToCloud(created);
    },
    [activeConversation, syncHtmlArtifactVersionToCloud]
  );

  const handleUpdateArtifactContent = useCallback(
    (updatedArtifact: ArtifactDoc, newContent: string, summary: string) => {
      setArtifacts((prev) =>
        prev.map((art) => (art.id === updatedArtifact.id ? updatedArtifact : art))
      );
      if (updatedArtifact.type === 'html' && firebaseUser?.emailVerified) {
        if (artifactSyncTimerRef.current !== null) {
          window.clearTimeout(artifactSyncTimerRef.current);
        }
        artifactSyncTimerRef.current = window.setTimeout(() => {
          syncHtmlArtifactVersionToCloud(updatedArtifact, newContent, summary);
        }, 1200);
      }
    },
    [firebaseUser, syncHtmlArtifactVersionToCloud]
  );

  const handleCompleteAtsAnalysis = useCallback(
    (artifact: ArtifactDoc, result: AtsAnalysisResult) => {
      setArtifacts((prev) => [artifact, ...prev]);
      setActiveArtifactId(artifact.id);
      setIsArtifactPanelOpen(true);
      saveArtifactsToStorage([artifact, ...artifacts]);
      syncHtmlArtifactVersionToCloud(artifact);

      if (activeConversation) {
        const summaryMsg: ChatMessage = {
          id: `msg-${Date.now()}`,
          role: 'assistant',
          content: `🎯 **ATS CV Analiz Raporu Hazırlandı**\n\n- **Uyum Skoru**: %${result.matchScore}\n- **Eşleşen Yetkinlikler**: ${result.matchedKeywords.slice(0, 8).join(', ') || 'Yok'}\n- **Eksik Anahtar Kelimeler**: ${result.missingKeywords.slice(0, 8).join(', ') || 'Yok'}\n\nDetaylı interaktif skorlama ve okunabilirlik kontrolünü sağdaki **Artifacts Paneli**'nde açtım. "Eksik kelimeleri doğal bir şekilde CV'me ekle" butonu veya paneldeki v2 sürümünden güncellenmiş CV taslağını inceleyebilirsiniz.`,
          createdAt: Date.now(),
        };
        const updatedConv: Conversation = {
          ...activeConversation,
          messages: [...activeConversation.messages, summaryMsg],
          updatedAt: Date.now(),
        };
        setConversations((prev) =>
          prev.map((c) => (c.id === updatedConv.id ? updatedConv : c))
        );
      }
    },
    [activeConversation, artifacts, syncHtmlArtifactVersionToCloud]
  );

  useEffect(() => {
    const onIframeMsg = (event: MessageEvent) => {
      if (event.data?.type === 'VEXA_ATS_OPTIMIZE_CLICK') {
        setArtifacts((prev) =>
          prev.map((art) => {
            if (art.id === activeArtifactId && art.versions.length >= 2) {
              return {
                ...art,
                activeVersionId: art.versions[1].id,
                type: 'markdown',
                language: 'markdown',
                updatedAt: Date.now(),
              };
            }
            return art;
          })
        );
      }
    };
    window.addEventListener('message', onIframeMsg);
    return () => window.removeEventListener('message', onIframeMsg);
  }, [activeArtifactId]);

  const handleCompleteInterviewSession = useCallback(
    (artifact: ArtifactDoc, session: InterviewSession) => {
      setArtifacts((prev) => [artifact, ...prev]);
      setActiveArtifactId(artifact.id);
      setIsArtifactPanelOpen(true);
      saveArtifactsToStorage([artifact, ...artifacts]);
      syncHtmlArtifactVersionToCloud(artifact);

      if (activeConversation) {
        const totalScore = session.answers.length > 0
          ? Math.round(session.answers.reduce((acc, curr) => acc + curr.feedback.score, 0) / session.answers.length)
          : 75;

        const summaryMsg: ChatMessage = {
          id: `msg-${Date.now()}`,
          role: 'assistant',
          content: `🎯 **Mülakat Simülasyonu Tamamlandı (${session.role} - ${session.level})**\n\n- **Genel Başarı Puanı**: %${totalScore}\n- **Tamamlanan Soru Sayısı**: ${session.answers.length} / ${session.totalQuestions}\n\nDetaylı soru analizi, güçlü yönleriniz ve çalışılması gereken konular sağdaki **Artifacts Paneli**'nde rapor olarak açılmıştır.`,
          createdAt: Date.now(),
        };
        const updatedConv: Conversation = {
          ...activeConversation,
          messages: [...activeConversation.messages, summaryMsg],
          updatedAt: Date.now(),
        };
        setConversations((prev) =>
          prev.map((c) => (c.id === updatedConv.id ? updatedConv : c))
        );
      }
    },
    [activeConversation, artifacts]
  );

  const handleAskAboutDoc = (doc: SiteDocSummary) => {
    setActiveNav('chat');
    const fresh = createNewConversation();
    setConversations((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setTimeout(() => {
      void sendToConversation(
        fresh,
        `Kitaplıktaki "${doc.title}" başlıklı içeriği özetler misin?`,
        []
      );
    }, 0);
  };

  const handleExploreMap = () => {
    setActiveNav('maps');
  };

  const handleSendFromImages = (rawText: string, attachments: ChatAttachment[]) => {
    setActiveNav('chat');
    const fresh = createNewConversation();
    setConversations((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setTimeout(() => {
      void sendToConversation(fresh, rawText, attachments);
    }, 0);
  };

  const handleRunScheduledTask = (task: ScheduledTask) => {
    setActiveNav('chat');
    if (task.startNewChatEachRun || !activeConversation) {
      const fresh = createNewConversation();
      setConversations((prev) => [fresh, ...prev]);
      setActiveId(fresh.id);
      setTimeout(() => {
        void sendToConversation(fresh, task.instructions, []);
      }, 0);
      return;
    }
    const targetConv = activeConversation;
    setTimeout(() => {
      void sendToConversation(targetConv, task.instructions, []);
    }, 0);
  };

  return (
    <div className="flex flex-col h-[100dvh] w-full overflow-hidden bg-black text-[#ECECEC]">
      {gmpQuotaExceeded && (
        <div
          role="alert"
          className="flex shrink-0 items-center justify-between gap-3 border-b border-amber-500/40 bg-amber-950/90 px-4 py-2 text-[12.5px] text-amber-100"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
            <span>
              Google Haritalar geçici kota sınırına ulaşıldı. Harita özelliklerini kesintisiz kullanmak için{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-medium text-amber-200 hover:text-white"
              >
                kota ve faturalandırma kılavuzunu inceleyin
              </a>
              .
            </span>
          </div>
          <button
            type="button"
            onClick={() => setGmpQuotaExceeded(false)}
            aria-label="Uyarıyı kapat"
            className="rounded p-1 text-amber-200 hover:bg-white/10 hover:text-white"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {activeNav === 'kali' ? (
        <KaliLinuxView
          thinkingMode={thinkingMode}
          onExitKali={() => setActiveNav('chat')}
          onAskInChat={(prompt) => {
            setActiveNav('chat');
            if (prompt.trim()) {
              handleSendFromImages(prompt, []);
            }
          }}
        />
      ) : activeNav === 'legal' ? (
        <ProlexLegalView
          thinkingMode={thinkingMode}
          onExitLegal={() => setActiveNav('chat')}
          onAskInChat={(prompt) => {
            setActiveNav('chat');
            if (prompt.trim()) {
              handleSendFromImages(prompt, []);
            }
          }}
        />
      ) : (
      <div className="flex flex-1 min-h-0 overflow-hidden">
      <Sidebar
        conversations={visibleConversations}
        activeId={activeConversation?.id ?? ''}
        activePlan={activePlan}
        activeNav={activeNav}
        visibilityPrefs={sidebarPrefs}
        isOpenMobile={isMobileSidebarOpen}
        isCollapsedDesktop={isDesktopSidebarCollapsed}
        cloudUser={cloudUser}
        authReady={authReady}
        projects={projects}
        onAddProject={handleAddProject}
        onDeleteProject={handleDeleteProject}
        onStartProjectChat={handleStartProjectChat}
        onSignInGoogle={() => void handleSignInGoogle()}
        onOpenAuthPortal={handleOpenAuthPortal}
        onSignOutGoogle={() => void handleSignOutGoogle()}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onCollapseDesktop={() => setIsDesktopSidebarCollapsed(true)}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        onDeleteChat={handleDeleteChat}
        onOpenSettings={() => openSettingsAt('general')}
        onOpenSettingsSection={openSettingsAt}
        onOpenHelpTopic={(topic) => setActiveHelpTopic(topic)}
        onOpenArchive={() => {
          setActiveNav('library');
        }}
        onOpenGallery={() => {
          setActiveNav('images');
        }}
        onOpenPlugins={() => {
          setActiveNav('plugins');
        }}
        onOpenKaliLinux={() => {
          setActiveNav('kali');
        }}
        onOpenProfile={() => {
          setActiveNav('profile');
        }}
        onOpenSchedules={() => {
          setActiveNav('schedules');
        }}
        onOpenCustomize={() => setIsCustomizeOpen(true)}
        onUpdateVisibilityPrefs={setSidebarPrefs}
        onOpenUpgrade={() => setIsUpgradeOpen(true)}
        onExploreMap={handleExploreMap}
        onOpenProjectSettings={(projectId) => setActiveProjectIdForModal(projectId)}
      />

      {activeNav === 'images' ? (
        <ImagesView
          conversations={conversations}
          isStreaming={isActiveConvStreaming}
          thinkingMode={thinkingMode}
          isSidebarCollapsedDesktop={isDesktopSidebarCollapsed}
          onToggleThinkingMode={() =>
            setThinkingMode((prev) => (prev === 'fast' ? 'deep' : 'fast'))
          }
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onToggleDesktopSidebar={() =>
            setIsDesktopSidebarCollapsed((prev) => !prev)
          }
          onOpenUpgrade={() => setIsUpgradeOpen(true)}
          onSelectConversation={(id) => {
            setActiveNav('chat');
            handleSelectChat(id);
          }}
          onSendPrompt={handleSendFromImages}
          onStopStreaming={handleStopStreaming}
          onSyncUploadedPhoto={(photo) =>
            syncUploadedItemsToCloud([
              {
                id: photo.id,
                kind: 'image',
                name: photo.name,
                mimeType: photo.mimeType,
                size: photo.size,
              },
            ])
          }
        />
      ) : activeNav === 'library' ? (
        <LibraryView
          conversations={conversations}
          isSidebarCollapsedDesktop={isDesktopSidebarCollapsed}
          cloudDosyalar={cloudDosyalar}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onToggleDesktopSidebar={() =>
            setIsDesktopSidebarCollapsed((prev) => !prev)
          }
          onOpenUpgrade={() => setIsUpgradeOpen(true)}
          onOpenSettings={() => openSettingsAt('general')}
          onOpenImagesStudio={() => setActiveNav('images')}
          onAskAboutDoc={handleAskAboutDoc}
          onSelectConversation={(id) => {
            setActiveNav('chat');
            handleSelectChat(id);
          }}
          onAnalyzeAttachment={(prompt, att) => handleSendFromImages(prompt, [att])}
          onSyncUploadedFile={(file) => syncUploadedItemsToCloud([file])}
          onOpenHtmlArtifactFromCloud={(dosya) => {
            if (!dosya.contentPreview) return;
            setActiveNav('chat');
            handleOpenArtifact('html', dosya.contentPreview, dosya.fileName.replace(/\.html$/i, ''));
          }}
          onDeleteCloudDosya={(dosyaId) => {
            setCloudDosyalar((prev) => prev.filter((d) => d.id !== dosyaId));
            if (firebaseUser?.emailVerified) {
              void deleteCloudDosya(firebaseUser.uid, dosyaId).catch(() => {});
            }
          }}
        />
      ) : activeNav === 'plugins' ? (
        <PluginsView
          activePlan={activePlan}
          thinkingMode={thinkingMode}
          isSidebarCollapsedDesktop={isDesktopSidebarCollapsed}
          settingsSyncTick={settingsSyncTick}
          cloudUser={cloudUser}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onToggleDesktopSidebar={() =>
            setIsDesktopSidebarCollapsed((prev) => !prev)
          }
          onToggleThinkingMode={() =>
            setThinkingMode((prev) => (prev === 'fast' ? 'deep' : 'fast'))
          }
          onOpenManagePlugins={() => openSettingsAt('plugins')}
          onOpenUpgrade={() => setIsUpgradeOpen(true)}
          onUseInChat={(prompt) => handleSendFromImages(prompt, [])}
        />
      ) : activeNav === 'schedules' ? (
        <ScheduledTasksView
          isSidebarCollapsedDesktop={isDesktopSidebarCollapsed}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onToggleDesktopSidebar={() =>
            setIsDesktopSidebarCollapsed((prev) => !prev)
          }
          onRunTaskInChat={handleRunScheduledTask}
        />
      ) : activeNav === 'maps' ? (
        <MapsView
          thinkingMode={thinkingMode}
          isSidebarCollapsedDesktop={isDesktopSidebarCollapsed}
          onToggleThinkingMode={() =>
            setThinkingMode((prev) => (prev === 'fast' ? 'deep' : 'fast'))
          }
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onToggleDesktopSidebar={() =>
            setIsDesktopSidebarCollapsed((prev) => !prev)
          }
          onOpenUpgrade={() => setIsUpgradeOpen(true)}
          onAskInChat={(prompt) => handleSendFromImages(prompt, [])}
        />
      ) : activeNav === 'profile' ? (
        <ProfileView
          conversations={conversations}
          activePlan={activePlan}
          thinkingMode={thinkingMode}
          cloudUser={cloudUser}
          isSidebarCollapsedDesktop={isDesktopSidebarCollapsed}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onToggleDesktopSidebar={() =>
            setIsDesktopSidebarCollapsed((prev) => !prev)
          }
          onOpenUpgrade={() => setIsUpgradeOpen(true)}
          onOpenPlugins={() => setActiveNav('plugins')}
        />
      ) : (
        <ChatStage
          conversation={activeConversation ?? createNewConversation()}
          isStreaming={isActiveConvStreaming}
          speechRate={settings.speechRate}
          thinkingMode={thinkingMode}
          isSidebarCollapsedDesktop={isDesktopSidebarCollapsed}
          projects={projects}
          activeMascot={activeMascot}
          onOpenMascotsSettings={() => openSettingsAt('mascots')}
          onToggleThinkingMode={() => {
            const nextThinking: ThinkingMode = thinkingMode === 'fast' ? 'deep' : 'fast';
            setThinkingMode(nextThinking);
            const nextModel: ModelRouterMode = nextThinking === 'deep' ? 'deep' : 'fast';
            setModelMode(nextModel);
            saveSelectedModelMode(nextModel);
          }}
          modelMode={modelMode}
          onSelectModelMode={(nextModel) => {
            setModelMode(nextModel);
            saveSelectedModelMode(nextModel);
            setThinkingMode(nextModel === 'deep' ? 'deep' : 'fast');
          }}
          onToggleTemporaryChat={handleToggleTemporaryChat}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onToggleDesktopSidebar={() =>
            setIsDesktopSidebarCollapsed((prev) => !prev)
          }
          onOpenUpgrade={() => setIsUpgradeOpen(true)}
          onNewChat={handleNewChat}
          onSend={handleSend}
          onStopStreaming={handleStopStreaming}
          onTogglePinConversation={handleTogglePinConversation}
          onRenameConversation={handleRenameConversation}
          onToggleLockConversation={handleToggleLockConversation}
          onMoveConversationToProject={handleMoveConversationToProject}
          onCreateProject={handleAddProject}
          onArchiveConversation={handleArchiveConversation}
          onDeleteConversation={handleDeleteChat}
          onMessageFeedback={handleMessageFeedback}
          onRetryMessage={handleRetryMessage}
          onForkConversation={handleForkConversation}
          activeArtifact={activeArtifact}
          isArtifactPanelOpen={isArtifactPanelOpen}
          onOpenArtifact={handleOpenArtifact}
          onCloseArtifactPanel={() => setIsArtifactPanelOpen(false)}
          onUpdateArtifactContent={handleUpdateArtifactContent}
          onOpenAtsModal={() => setIsAtsModalOpen(true)}
          isCloudSignedIn={isSignedInAny}
          onOpenAuthPortal={handleOpenAuthPortal}
        />
      )}
      </div>
      )}

      {isSettingsOpen && (
        <SettingsWorkspace
          initialSection={settingsInitialSection}
          activePlan={activePlan}
          settings={settings}
          conversations={conversations}
          cloudUser={cloudUser}
          authReady={authReady}
          authError={authError}
          onSignInGoogle={() => void handleSignInGoogle()}
          onSignOutGoogle={() => void handleSignOutGoogle()}
          onClose={closeSettings}
          onSaveSettings={setSettings}
          onBrowseCatalog={() => {
            closeSettings();
            setActiveNav('plugins');
          }}
          onOpenLibrary={() => {
            closeSettings();
            setActiveNav('library');
          }}
          onOpenUpgrade={() => setIsUpgradeOpen(true)}
          onDeleteChat={handleDeleteChat}
          onArchiveAllChats={handleArchiveAllChats}
          onUnarchiveChat={handleUnarchiveChat}
          onDeleteAllChats={handleDeleteAllChats}
        />
      )}

      <CustomizeSidebarModal
        isOpen={isCustomizeOpen}
        prefs={sidebarPrefs}
        onChange={setSidebarPrefs}
        onClose={() => setIsCustomizeOpen(false)}
      />

      <UpgradeModal
        isOpen={isUpgradeOpen}
        activePlan={activePlan}
        onClose={() => setIsUpgradeOpen(false)}
        onSelectPlan={(plan) => {
          setActivePlan(plan);
          if (firebaseUser?.emailVerified) {
            void saveCloudPlanTier(firebaseUser.uid, plan).catch((err) => {
              console.error('Plan buluta kaydedilemedi:', err);
            });
          }
        }}
      />

      {(isAuthPortalOpen ||
        (authReady && !isSignedInAny && !hasDismissedAuthPortal) ||
        Boolean(
          firebaseUser &&
            !firebaseUser.emailVerified &&
            firebaseUser.email &&
            !firebaseUser.phoneNumber &&
            (isAuthPortalOpen || !hasDismissedAuthPortal)
        )) && (
        <AuthPortalScreen
          pendingVerificationEmail={
            firebaseUser && !firebaseUser.emailVerified && firebaseUser.email && !firebaseUser.phoneNumber
              ? firebaseUser.email
              : null
          }
          externalError={authError}
          onAuthenticated={() => {
            setIsAuthPortalOpen(false);
            if (typeof window !== 'undefined' && window.location.pathname === '/auth') {
              window.history.replaceState(null, '', '/');
            }
          }}
          onContinueAsGuest={handleContinueAsGuest}
          onOpenTerms={() => setActiveHelpTopic('terms')}
          onOpenPrivacy={() => setActiveHelpTopic('privacy-policy')}
        />
      )}

      {activeHelpTopic && (
        <HelpResourceModal
          initialTopic={activeHelpTopic}
          activePlan={activePlan}
          installPromptEvent={installPromptEvent}
          cloudBugReports={cloudBugReports}
          isCloudSignedIn={Boolean(firebaseUser?.emailVerified)}
          onSubmitCloudBugReport={async (rep) => {
            if (!firebaseUser?.emailVerified) return;
            const saved = await saveHataBildirimi(firebaseUser.uid, {
              id: rep.id,
              category: rep.category,
              summary: rep.summary,
              details: rep.details,
              environmentNote: rep.environmentNote,
            });
            setCloudBugReports((prev) => [saved, ...prev.filter((item) => item.id !== saved.id)]);
          }}
          onConsumeInstallPrompt={() => setInstallPromptEvent(null)}
          onOpenSettingsSection={(section) => {
            setActiveHelpTopic(null);
            openSettingsAt(section);
          }}
          onStartTemporaryChat={() => {
            if (!activeConversation?.temporary) {
              handleToggleTemporaryChat();
            }
          }}
          onClose={() => setActiveHelpTopic(null)}
        />
      )}

      <ProjectModal
        isOpen={Boolean(activeProjectIdForModal)}
        projectId={activeProjectIdForModal}
        projectName={projects.find((p) => p.id === activeProjectIdForModal)?.name ?? ''}
        projectMeta={activeProjectIdForModal ? projectMetas[activeProjectIdForModal] : undefined}
        onClose={() => setActiveProjectIdForModal(null)}
        onSaveProjectMeta={(meta) => {
          const next = { ...projectMetas, [meta.id]: meta };
          setProjectMetas(next);
          saveProjectMetas(next);
        }}
      />

      <AtsAnalysisModal
        isOpen={isAtsModalOpen}
        conversationId={activeConversation?.id ?? 'default'}
        onClose={() => setIsAtsModalOpen(false)}
        onCompleteAnalysis={handleCompleteAtsAnalysis}
      />

      <InterviewModal
        isOpen={isInterviewModalOpen}
        conversationId={activeConversation?.id ?? 'default'}
        onClose={() => setIsInterviewModalOpen(false)}
        onCompleteInterview={handleCompleteInterviewSession}
      />
      <OfflineIndicator />
    </div>
  );
}
