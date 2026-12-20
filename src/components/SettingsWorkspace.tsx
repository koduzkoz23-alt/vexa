import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  ArrowUpRight,
  AtSign,
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  CreditCard,
  Database,
  Download,
  Folder,
  Gauge,
  GitBranch,
  KeyRound,
  Keyboard,
  Menu,
  Mic,
  RefreshCw,
  Search,
  Settings,
  Shield,
  Smile,
  Sparkles,
  Sun,
  Trash2,
  User,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { BUILTIN_PLUGINS, type PluginItem } from '../data/pluginsCatalog.ts';
import {
  PLUGIN_CONNECTIONS_UPDATED_EVENT,
  disconnectPluginAccount,
  loadConnectedPluginIds,
  loadCustomPlugins,
  loadPluginAccountConnections,
  loadPluginPermissionPolicy,
  saveConnectedPluginIds,
  savePluginPermissionPolicy,
  type PluginAccountConnection,
} from '../lib/pluginsStorage.ts';
import {
  CODE_REVIEW_PROVIDERS,
  CODE_REVIEW_TRIGGERS,
  DEFAULT_CODE_REVIEW_PREFS,
  DEFAULT_PASSWORDS_PREFS,
  PASSWORD_MANAGER_OPTIONS,
  PERMISSION_POLICY_OPTIONS,
  SETTINGS_NAV_GROUPS,
  filterCodeReviewRepos,
  filterSavedCredentials,
  type CodeReviewPreferences,
  type CodeReviewRepo,
  type PasswordsPreferences,
  type PluginPermissionPolicy,
  type SavedCredentialMeta,
  type SettingsSectionId,
} from '../lib/settingsCatalog.ts';
import {
  createSharedLinkForConversation,
  loadAdHistory,
  loadContactAppAccess,
  loadDataControlPrefs,
  loadSharedLinks,
  revokeContactAppAccessById,
  revokeSharedLinkById,
  saveAdHistory,
  saveContactAppAccess,
  saveDataControlPrefs,
  saveSharedLinks,
  type AdHistoryItem,
  type ContactAppAccessItem,
  type DataControlPreferences,
  type SharedChatLink,
} from '../lib/dataControls.ts';
import type {
  AppSettings,
  Conversation,
  PlanTier,
} from '../types/chat.ts';
import {
  DataControlsModals,
  type ActiveDataControlModal,
} from './DataControlsModals.tsx';
import {
  loadSavedLibraryFiles,
  loadSavedReferencePhotos,
  saveLibraryFiles,
  saveReferencePhotos,
  type SavedLibraryFile,
} from '../lib/mediaStorage.ts';
import { formatShortDateTr } from '../lib/libraryHelpers.ts';
import {
  buildStorageBreakdown,
  formatStorageSizeTr,
} from '../lib/storageUsage.ts';
import { CookiePolicyModal } from './CookiePolicyModal.tsx';
import type { SelectablePhoto } from './ImageTemplateModal.tsx';
import { KeyboardSettingsPanel } from './KeyboardSettingsPanel.tsx';
import { MascotsSettingsPanel } from './MascotsSettingsPanel.tsx';
import { PersonalizationSettingsPanel } from './PersonalizationSettingsPanel.tsx';
import {
  loadPersonalizationSettings,
  savePersonalizationSettings,
  type PersonalizationSettings,
} from '../lib/personalization.ts';
import { PluginLogo } from './PluginLogo.tsx';
import { PluginPermissionsGuideModal } from './PluginPermissionsGuideModal.tsx';
import { SharingGuideModal } from './SharingGuideModal.tsx';
import { BrandEmblem, type CloudUserSummary } from './Sidebar.tsx';
import { VoiceSettingsPanel } from './VoiceSettingsPanel.tsx';
import {
  loadVoiceSettings,
  saveVoiceSettings,
  type VoiceSettings,
} from '../lib/voiceSettings.ts';
import { NotificationsSettingsPanel } from './NotificationsSettingsPanel.tsx';
import {
  loadNotificationSettings,
  saveNotificationSettings,
  type NotificationSettings,
} from '../lib/notificationsSettings.ts';
import { AppearanceSettingsPanel } from './AppearanceSettingsPanel.tsx';
import {
  loadAppearanceSettings,
  saveAppearanceSettings,
  type AppearanceSettings,
} from '../lib/appearanceSettings.ts';
import { WebSearchLocationGuideModal } from './WebSearchLocationGuideModal.tsx';
import { GeneralSettingsPanel } from './GeneralSettingsPanel.tsx';
import {
  loadGeneralSettings,
  saveGeneralSettings,
  type GeneralSettings,
} from '../lib/generalSettings.ts';
import { getSettingsUiCopy } from '../lib/settingsLocalization.ts';
import { BillingSettingsPanel } from './BillingSettingsPanel.tsx';
import { UsageSettingsPanel } from './UsageSettingsPanel.tsx';
import { SafetyWellbeingPanel } from './SafetyWellbeingPanel.tsx';
import { TrustedContactPanel } from './TrustedContactPanel.tsx';
import { ParentalControlsPanel } from './ParentalControlsPanel.tsx';
import { AccountSettingsPanel } from './AccountSettingsPanel.tsx';
import { SecuritySigninPanel } from './SecuritySigninPanel.tsx';
import {
  ACCOUNT_PROFILE_UPDATED_EVENT,
  loadAccountProfile,
  resolveEffectiveAccountDetails,
  type AccountProfile,
} from '../lib/accountSettings.ts';

interface SettingsWorkspaceProps {
  initialSection?: SettingsSectionId;
  activePlan: PlanTier;
  settings: AppSettings;
  conversations: Conversation[];
  cloudUser?: CloudUserSummary | null;
  authReady?: boolean;
  authError?: string | null;
  onSignInGoogle?: () => void;
  onSignOutGoogle?: () => void;
  onClose: () => void;
  onSaveSettings: (next: AppSettings) => void;
  onBrowseCatalog: () => void;
  onOpenLibrary: () => void;
  onOpenUpgrade: () => void;
  onDeleteChat: (id: string) => void;
  onArchiveAllChats?: () => void;
  onUnarchiveChat?: (id: string) => void;
  onDeleteAllChats?: () => void;
}

const STORAGE_UI_PREFS_KEY = 'vexa_ui_prefs_v1';
const STORAGE_CODE_REVIEW_PREFS_KEY = 'vexa_code_review_prefs_v1';
const STORAGE_PASSWORDS_PREFS_KEY = 'vexa_passwords_prefs_v1';
const STORAGE_SAVED_CREDS_KEY = 'vexa_saved_creds_v1';

interface LocalUiPrefs {
  density: 'compact' | 'comfortable';
  codeFont: 'mono' | 'sans';
  notifyUpdates: boolean;
  notifyPlugins: boolean;
  mascotEnabled: boolean;
  twoFactorEnabled: boolean;
  autoCodeReview: boolean;
}

const DEFAULT_UI_PREFS: LocalUiPrefs = {
  density: 'comfortable',
  codeFont: 'mono',
  notifyUpdates: true,
  notifyPlugins: true,
  mascotEnabled: false,
  twoFactorEnabled: true,
  autoCodeReview: true,
};

function loadUiPrefs(): LocalUiPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_UI_PREFS_KEY);
    if (raw) {
      return { ...DEFAULT_UI_PREFS, ...(JSON.parse(raw) as Partial<LocalUiPrefs>) };
    }
  } catch {
    // Ignore
  }
  return DEFAULT_UI_PREFS;
}

function loadCodeReviewPrefs(): CodeReviewPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_CODE_REVIEW_PREFS_KEY);
    if (raw) {
      return {
        ...DEFAULT_CODE_REVIEW_PREFS,
        ...(JSON.parse(raw) as Partial<CodeReviewPreferences>),
      };
    }
  } catch {
    // Ignore
  }
  return DEFAULT_CODE_REVIEW_PREFS;
}

function loadPasswordsPrefs(): PasswordsPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_PASSWORDS_PREFS_KEY);
    if (raw) {
      return {
        ...DEFAULT_PASSWORDS_PREFS,
        ...(JSON.parse(raw) as Partial<PasswordsPreferences>),
      };
    }
  } catch {
    // Ignore
  }
  return DEFAULT_PASSWORDS_PREFS;
}

function loadSavedCredentials(): SavedCredentialMeta[] {
  try {
    const raw = localStorage.getItem(STORAGE_SAVED_CREDS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SavedCredentialMeta[];
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch {
    // Ignore
  }
  return [];
}

function OnePasswordMark() {
  return (
    <div
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white text-[#1A73E8] shadow-sm"
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
        <circle cx="12" cy="12" r="8.5" stroke="#1A73E8" strokeWidth="2.4" />
        <rect x="10.75" y="7" width="2.5" height="10" rx="1.25" fill="#18181B" />
      </svg>
    </div>
  );
}

const CONNECTED_SAMPLE_REPOS: CodeReviewRepo[] = [
  { id: 'repo-vx-web', name: 'vexa-ai/vexa-web', provider: 'github', autoReviewOverride: true },
  { id: 'repo-vx-agents', name: 'vexa-ai/vexa-agents', provider: 'github', autoReviewOverride: false },
];



function renderNavIcon(id: SettingsSectionId) {
  const cls = 'h-4 w-4 shrink-0 text-zinc-400';
  switch (id) {
    case 'security-signin':
      return <Users className={cls} aria-hidden="true" />;
    case 'account':
      return <User className={cls} aria-hidden="true" />;
    case 'parental-controls':
      return <Users className={cls} aria-hidden="true" />;
    case 'trusted-contact':
      return <UserCheck className={cls} aria-hidden="true" />;
    case 'safety-wellbeing':
      return <Shield className={cls} aria-hidden="true" />;
    case 'usage':
      return <Gauge className={cls} aria-hidden="true" />;
    case 'billing':
      return <CreditCard className={cls} aria-hidden="true" />;
    case 'general':
      return <Settings className={cls} aria-hidden="true" />;
    case 'appearance':
      return <Sun className={cls} aria-hidden="true" />;
    case 'notifications':
      return <Bell className={cls} aria-hidden="true" />;
    case 'voice':
      return <Mic className={cls} aria-hidden="true" />;
    case 'personalization':
      return <Sparkles className={cls} aria-hidden="true" />;
    case 'mascots':
      return <Smile className={cls} aria-hidden="true" />;
    case 'keyboard':
      return <Keyboard className={cls} aria-hidden="true" />;
    case 'archived-chats':
      return <Archive className={cls} aria-hidden="true" />;
    case 'storage':
      return <Folder className={cls} aria-hidden="true" />;
    case 'data-controls':
      return <Database className={cls} aria-hidden="true" />;
    case 'plugins':
      return <AtSign className={cls} aria-hidden="true" />;
    case 'passwords':
      return <KeyRound className={cls} aria-hidden="true" />;
    case 'code-review':
      return <GitBranch className={cls} aria-hidden="true" />;
  }
}

export function SettingsWorkspace({
  initialSection = 'general',
  activePlan,
  settings,
  conversations,
  cloudUser = null,
  authReady = true,
  authError = null,
  onSignInGoogle,
  onSignOutGoogle,
  onClose,
  onSaveSettings,
  onBrowseCatalog,
  onOpenLibrary,
  onOpenUpgrade,
  onDeleteChat,
  onArchiveAllChats,
  onUnarchiveChat,
  onDeleteAllChats,
}: SettingsWorkspaceProps) {
  const [activeSection, setActiveSection] = useState<SettingsSectionId>(initialSection);
  const [navSearch, setNavSearch] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Plugins management state synced with PluginsView via pluginsStorage
  const [pluginSearch, setPluginSearch] = useState('');
  const [connectedIds, setConnectedIds] = useState<string[]>(loadConnectedPluginIds);
  const [pluginAccounts, setPluginAccounts] = useState<
    Record<string, PluginAccountConnection>
  >(loadPluginAccountConnections);
  const [customPlugins] = useState<PluginItem[]>(loadCustomPlugins);
  const [permissionPolicy, setPermissionPolicy] = useState<PluginPermissionPolicy>(
    loadPluginPermissionPolicy
  );
  const [isPermissionMenuOpen, setIsPermissionMenuOpen] = useState(false);
  const [isPermissionInfoOpen, setIsPermissionInfoOpen] = useState(false);

  // Code review state
  const [codeReviewPrefs, setCodeReviewPrefs] = useState<CodeReviewPreferences>(
    loadCodeReviewPrefs
  );
  const [repoSearch, setRepoSearch] = useState('');
  const [repoOverrides, setRepoOverrides] = useState<CodeReviewRepo[]>(CONNECTED_SAMPLE_REPOS);
  const [isProviderMenuOpen, setIsProviderMenuOpen] = useState(false);
  const [isTriggerMenuOpen, setIsTriggerMenuOpen] = useState(false);

  // Passwords state
  const [passwordsPrefs, setPasswordsPrefs] =
    useState<PasswordsPreferences>(loadPasswordsPrefs);
  const [savedCredentials, setSavedCredentials] =
    useState<SavedCredentialMeta[]>(loadSavedCredentials);
  const [passwordSearch, setPasswordSearch] = useState('');
  const [isPasswordManagerMenuOpen, setIsPasswordManagerMenuOpen] = useState(false);
  const [isOnePasswordSetupOpen, setIsOnePasswordSetupOpen] = useState(false);
  const [isRefreshingPasswords, setIsRefreshingPasswords] = useState(false);

  // App / General / Personalization / Voice / Notifications / Appearance state
  const [generalPrefs, setGeneralPrefs] = useState<GeneralSettings>(
    loadGeneralSettings
  );
  const [personalizationPrefs, setPersonalizationPrefs] =
    useState<PersonalizationSettings>(loadPersonalizationSettings);
  const [voicePrefs, setVoicePrefs] = useState<VoiceSettings>(loadVoiceSettings);
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationSettings>(
    loadNotificationSettings
  );
  const [appearancePrefs, setAppearancePrefs] = useState<AppearanceSettings>(
    loadAppearanceSettings
  );
  const [uiPrefs, setUiPrefs] = useState<LocalUiPrefs>(loadUiPrefs);
  const [accountProfile, setAccountProfile] = useState<AccountProfile>(
    loadAccountProfile
  );

  // Data Controls state
  const [dataControlPrefs, setDataControlPrefs] =
    useState<DataControlPreferences>(loadDataControlPrefs);
  const [sharedLinks, setSharedLinks] = useState<SharedChatLink[]>(loadSharedLinks);
  const [contactApps, setContactApps] =
    useState<ContactAppAccessItem[]>(loadContactAppAccess);
  const [activeDataControlModal, setActiveDataControlModal] =
    useState<ActiveDataControlModal>(null);
  const [dataControlsSubView, setDataControlsSubView] = useState<
    'main' | 'ad-controls' | 'ad-history' | 'marketing-privacy' | 'contact-access'
  >('main');
  const [storageSubView, setStorageSubView] = useState<'main' | 'files' | 'images'>('main');
  const [storedLibraryFiles, setStoredLibraryFiles] =
    useState<SavedLibraryFile[]>(loadSavedLibraryFiles);
  const [storedRefPhotos, setStoredRefPhotos] =
    useState<SelectablePhoto[]>(loadSavedReferencePhotos);
  const [isRefreshingArchive, setIsRefreshingArchive] = useState(false);
  const [isCookiePolicyOpen, setIsCookiePolicyOpen] = useState(false);
  const [isLocationGuideOpen, setIsLocationGuideOpen] = useState(false);
  const [isSharingGuideOpen, setIsSharingGuideOpen] = useState(false);
  const [adHistory, setAdHistory] = useState<AdHistoryItem[]>(loadAdHistory);
  const [dataActionToast, setDataActionToast] = useState<string | null>(null);

  const permissionMenuRef = useRef<HTMLDivElement | null>(null);
  const providerMenuRef = useRef<HTMLDivElement | null>(null);
  const triggerMenuRef = useRef<HTMLDivElement | null>(null);
  const passwordManagerMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setActiveSection(initialSection);
    setDataControlsSubView('main');
    setStorageSubView('main');
    setIsCookiePolicyOpen(false);
    setIsLocationGuideOpen(false);
    setIsSharingGuideOpen(false);
  }, [initialSection]);

  useEffect(() => {
    if (activeSection === 'storage') {
      setStoredLibraryFiles(loadSavedLibraryFiles());
      setStoredRefPhotos(loadSavedReferencePhotos());
    } else {
      setStorageSubView('main');
    }
  }, [activeSection]);

  useEffect(() => {
    const syncAccount = () => setAccountProfile(loadAccountProfile());
    window.addEventListener(ACCOUNT_PROFILE_UPDATED_EVENT, syncAccount);
    window.addEventListener('storage', syncAccount);
    return () => {
      window.removeEventListener(ACCOUNT_PROFILE_UPDATED_EVENT, syncAccount);
      window.removeEventListener('storage', syncAccount);
    };
  }, []);

  useEffect(() => {
    const syncPluginConnections = () => {
      setConnectedIds(loadConnectedPluginIds());
      setPluginAccounts(loadPluginAccountConnections());
    };
    window.addEventListener(PLUGIN_CONNECTIONS_UPDATED_EVENT, syncPluginConnections);
    window.addEventListener('storage', syncPluginConnections);
    return () => {
      window.removeEventListener(PLUGIN_CONNECTIONS_UPDATED_EVENT, syncPluginConnections);
      window.removeEventListener('storage', syncPluginConnections);
    };
  }, []);

  useEffect(() => {
    saveConnectedPluginIds(connectedIds);
  }, [connectedIds]);

  useEffect(() => {
    savePluginPermissionPolicy(permissionPolicy);
  }, [permissionPolicy]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_UI_PREFS_KEY, JSON.stringify(uiPrefs));
    } catch {
      // Ignore
    }
  }, [uiPrefs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CODE_REVIEW_PREFS_KEY, JSON.stringify(codeReviewPrefs));
    } catch {
      // Ignore
    }
  }, [codeReviewPrefs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PASSWORDS_PREFS_KEY, JSON.stringify(passwordsPrefs));
    } catch {
      // Ignore
    }
  }, [passwordsPrefs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED_CREDS_KEY, JSON.stringify(savedCredentials));
    } catch {
      // Ignore
    }
  }, [savedCredentials]);

  useEffect(() => {
    saveDataControlPrefs(dataControlPrefs);
  }, [dataControlPrefs]);

  useEffect(() => {
    saveSharedLinks(sharedLinks);
  }, [sharedLinks]);

  useEffect(() => {
    saveContactAppAccess(contactApps);
  }, [contactApps]);

  useEffect(() => {
    saveAdHistory(adHistory);
  }, [adHistory]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isSharingGuideOpen) {
          setIsSharingGuideOpen(false);
          return;
        }
        if (isLocationGuideOpen) {
          setIsLocationGuideOpen(false);
          return;
        }
        if (isCookiePolicyOpen) {
          setIsCookiePolicyOpen(false);
          return;
        }
        if (activeDataControlModal) {
          setActiveDataControlModal(null);
          return;
        }
        if (isPermissionInfoOpen) {
          setIsPermissionInfoOpen(false);
          return;
        }
        if (isOnePasswordSetupOpen) {
          setIsOnePasswordSetupOpen(false);
          return;
        }
        if (
          isPermissionMenuOpen ||
          isProviderMenuOpen ||
          isTriggerMenuOpen ||
          isPasswordManagerMenuOpen
        ) {
          setIsPermissionMenuOpen(false);
          setIsProviderMenuOpen(false);
          setIsTriggerMenuOpen(false);
          setIsPasswordManagerMenuOpen(false);
          return;
        }
        if (activeSection === 'data-controls' && dataControlsSubView !== 'main') {
          setDataControlsSubView((prev) =>
            prev === 'ad-history' ? 'ad-controls' : 'main'
          );
          return;
        }
        if (activeSection === 'storage' && storageSubView !== 'main') {
          setStorageSubView('main');
          return;
        }
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [
    isSharingGuideOpen,
    isLocationGuideOpen,
    isCookiePolicyOpen,
    activeDataControlModal,
    activeSection,
    dataControlsSubView,
    storageSubView,
    isPermissionInfoOpen,
    isPermissionMenuOpen,
    isProviderMenuOpen,
    isTriggerMenuOpen,
    isPasswordManagerMenuOpen,
    isOnePasswordSetupOpen,
    onClose,
  ]);

  useEffect(() => {
    if (
      !isPermissionMenuOpen &&
      !isProviderMenuOpen &&
      !isTriggerMenuOpen &&
      !isPasswordManagerMenuOpen
    ) {
      return;
    }
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        isPermissionMenuOpen &&
        permissionMenuRef.current &&
        !permissionMenuRef.current.contains(target)
      ) {
        setIsPermissionMenuOpen(false);
      }
      if (
        isProviderMenuOpen &&
        providerMenuRef.current &&
        !providerMenuRef.current.contains(target)
      ) {
        setIsProviderMenuOpen(false);
      }
      if (
        isTriggerMenuOpen &&
        triggerMenuRef.current &&
        !triggerMenuRef.current.contains(target)
      ) {
        setIsTriggerMenuOpen(false);
      }
      if (
        isPasswordManagerMenuOpen &&
        passwordManagerMenuRef.current &&
        !passwordManagerMenuRef.current.contains(target)
      ) {
        setIsPasswordManagerMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [
    isPermissionMenuOpen,
    isProviderMenuOpen,
    isTriggerMenuOpen,
    isPasswordManagerMenuOpen,
  ]);

  const settingsCopy = useMemo(
    () => getSettingsUiCopy(generalPrefs.appLanguage),
    [generalPrefs.appLanguage]
  );

  const filteredNavGroups = useMemo(() => {
    const q = navSearch.trim().toLocaleLowerCase('tr-TR');
    if (!q) return SETTINGS_NAV_GROUPS;
    return SETTINGS_NAV_GROUPS.map((group) => {
      const localizedGroupTitle =
        settingsCopy.navGroups[group.id] ?? group.title;
      return {
        ...group,
        items: group.items.filter((item) => {
          const localizedLabel =
            settingsCopy.navItems[item.id] ?? item.label;
          return (
            localizedLabel.toLocaleLowerCase('tr-TR').includes(q) ||
            item.label.toLocaleLowerCase('tr-TR').includes(q) ||
            item.keywords.toLocaleLowerCase('tr-TR').includes(q) ||
            localizedGroupTitle.toLocaleLowerCase('tr-TR').includes(q) ||
            group.title.toLocaleLowerCase('tr-TR').includes(q)
          );
        }),
      };
    }).filter((group) => group.items.length > 0);
  }, [navSearch, settingsCopy]);

  const allPlugins = useMemo(
    () => [...customPlugins, ...BUILTIN_PLUGINS],
    [customPlugins]
  );

  const installedPlugins = useMemo(() => {
    const connectedSet = new Set(connectedIds);
    const list = allPlugins.filter((p) => connectedSet.has(p.id));
    const q = pluginSearch.trim().toLocaleLowerCase('tr-TR');
    if (!q) return list;
    return list.filter(
      (p) =>
        p.name.toLocaleLowerCase('tr-TR').includes(q) ||
        p.description.toLocaleLowerCase('tr-TR').includes(q)
    );
  }, [allPlugins, connectedIds, pluginSearch]);

  const currentPolicyLabel =
    PERMISSION_POLICY_OPTIONS.find((opt) => opt.value === permissionPolicy)?.label ??
    'Düşük riskli araçlara izin ver';

  const handleDisconnectPlugin = (id: string) => {
    const next = disconnectPluginAccount(id);
    setConnectedIds(next.connectedIds);
    setPluginAccounts(next.accounts);
  };

  const showDataToast = (msg: string) => {
    setDataActionToast(msg);
    setTimeout(() => setDataActionToast(null), 2200);
  };

  const handleExportChats = () => {
    const payload = JSON.stringify(conversations, null, 2);
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vexa-sohbetler-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showDataToast('Veri dışa aktarma dosyası indirildi.');
  };

  const handleChangePersonalization = (next: PersonalizationSettings) => {
    setPersonalizationPrefs(next);
    savePersonalizationSettings(next);
  };

  const handleChangeVoicePrefs = (next: VoiceSettings) => {
    setVoicePrefs(next);
    saveVoiceSettings(next);
  };

  const handleChangeNotificationPrefs = (next: NotificationSettings) => {
    setNotificationPrefs(next);
    saveNotificationSettings(next);
  };

  const handleChangeAppearancePrefs = (next: AppearanceSettings) => {
    setAppearancePrefs(next);
    saveAppearanceSettings(next);
  };

  const handleChangeGeneralPrefs = (next: GeneralSettings) => {
    setGeneralPrefs(next);
    saveGeneralSettings(next);
  };

  const profileDisplayName = resolveEffectiveAccountDetails(
    accountProfile,
    cloudUser
  ).fullName;
  const profileInitials = profileDisplayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const sidebarBody = (
    <aside
      aria-label="Ayarlar menüsü"
      className="flex h-full w-64 shrink-0 flex-col border-r border-white/[0.08] bg-[#000000] text-zinc-200 select-none"
    >
      {/* Top: Back to App */}
      <div className="px-3 pt-2.5 pb-1">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[12.5px] font-medium text-zinc-200 hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-zinc-300 shrink-0" aria-hidden="true" />
          <span>{settingsCopy.backToApp}</span>
        </button>

        {/* Search Input */}
        <div className="relative mt-1.5 flex items-center">
          <Search
            className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-zinc-500"
            aria-hidden="true"
          />
          <input
            type="search"
            value={navSearch}
            onChange={(e) => setNavSearch(e.target.value)}
            placeholder={settingsCopy.searchSettings}
            aria-label={settingsCopy.searchSettings}
            className="h-8 w-full rounded-full border border-white/15 bg-[#09090B] pl-8 pr-3 text-[12.5px] text-zinc-100 placeholder:text-zinc-500 focus:border-white/30 focus:outline-none"
          />
        </div>

        {/* Profile Section */}
        <div className="px-2 pt-2.5 pb-0.5 text-[10.5px] font-medium text-zinc-500">
          {settingsCopy.profileLabel}
        </div>
        <button
          type="button"
          onClick={() => {
            setActiveSection('account');
            setIsMobileMenuOpen(false);
          }}
          className="flex w-full items-center justify-between rounded-xl px-2 py-1.5 text-left hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
        >
          <div className="flex min-w-0 items-center gap-2">
            {cloudUser ? (
              cloudUser.photoURL ? (
                <img
                  src={cloudUser.photoURL}
                  alt={profileDisplayName}
                  referrerPolicy="no-referrer"
                  className="h-5 w-5 shrink-0 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[9px] font-semibold text-white">
                  {profileInitials || 'KZ'}
                </span>
              )
            ) : (
              <BrandEmblem sizeClass="h-5 w-5" />
            )}
            <span className="truncate text-[12.5px] font-medium text-zinc-100">
              {profileDisplayName}
            </span>
          </div>
          <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500 shrink-0" aria-hidden="true" />
        </button>
      </div>

      {/* Scrollable Navigation Groups */}
      <nav aria-label="Ayar kategorileri" className="flex-1 overflow-y-auto px-2 pb-2.5 space-y-2">
        {filteredNavGroups.length === 0 ? (
          <p className="px-3 py-4 text-xs text-zinc-500">
            {settingsCopy.noSettingsMatch}
          </p>
        ) : (
          filteredNavGroups.map((group) => (
            <div key={group.id}>
              <div className="px-2.5 pb-0.5 text-[10.5px] font-medium text-zinc-500">
                {settingsCopy.navGroups[group.id] ?? group.title}
              </div>
              <div className="space-y-px">
                {group.items.map((item) => {
                  const isActive = activeSection === item.id;
                  const label = settingsCopy.navItems[item.id] ?? item.label;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveSection(item.id);
                        setDataControlsSubView('main');
                        setIsMobileMenuOpen(false);
                      }}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-[5px] text-left text-[12.5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                        isActive
                          ? 'bg-[#212124] font-medium text-white'
                          : 'text-zinc-300 hover:bg-white/[0.05] hover:text-white'
                      }`}
                    >
                      {renderNavIcon(item.id)}
                      <span className="truncate">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </nav>
    </aside>
  );

  const renderSectionContent = () => {
    if (activeSection === 'plugins') {
      return (
        <div>
          {/* Top Header Row matching reference */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-[20px] font-semibold tracking-tight text-white">
                Eklentiler
              </h1>
              <p className="mt-1 text-[13px] text-zinc-400">
                Eklentilerini, bağlı hesaplarını ve izinlerini yönet
              </p>
            </div>

            <button
              type="button"
              onClick={onBrowseCatalog}
              className="inline-flex h-9 items-center justify-center rounded-full border border-white/15 bg-[#121215] px-4 text-[13px] font-medium text-white hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap shrink-0"
            >
              Kataloğa göz at
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative mt-6 flex items-center">
            <Search
              className="pointer-events-none absolute left-4 h-4 w-4 text-zinc-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={pluginSearch}
              onChange={(e) => setPluginSearch(e.target.value)}
              placeholder="Yüklü eklentilerde ara"
              aria-label="Yüklü eklentilerde ara"
              className="h-10 w-full rounded-full border border-white/15 bg-[#0A0A0C] pl-10 pr-4 text-[13px] text-zinc-100 placeholder:text-zinc-500 focus:border-white/30 focus:outline-none"
            />
          </div>

          {/* Default Permission Setting Row */}
          <div className="mt-7 flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h2 className="text-[13.5px] font-medium text-white">Varsayılan izin</h2>
              <p className="mt-1 text-[12.5px] text-zinc-400">
                Eklentilerin varsayılan olarak hangi durumlarda onayını isteyeceğini seç
              </p>
              <button
                type="button"
                onClick={() => setIsPermissionInfoOpen(true)}
                className="mt-3 inline-block text-left text-[12px] text-zinc-300 underline underline-offset-4 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm"
              >
                Eklenti izinleri hakkında daha fazla bilgi edin
              </button>
            </div>

            <div ref={permissionMenuRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setIsPermissionMenuOpen((prev) => !prev)}
                aria-expanded={isPermissionMenuOpen}
                aria-haspopup="menu"
                className="inline-flex h-9 items-center gap-2 rounded-full border border-white/15 bg-[#121215] px-4 text-[13px] font-medium text-white hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap"
              >
                <span>{currentPolicyLabel}</span>
                <ChevronDown className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
              </button>

              {isPermissionMenuOpen && (
                <div
                  role="menu"
                  aria-label="Varsayılan izin seçenekleri"
                  className="absolute right-0 top-11 z-40 w-80 sm:w-[340px] rounded-2xl border border-white/10 bg-[#202024] p-1.5 shadow-2xl"
                >
                  {PERMISSION_POLICY_OPTIONS.map((option) => {
                    const selected = option.value === permissionPolicy;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setPermissionPolicy(option.value);
                          setIsPermissionMenuOpen(false);
                        }}
                        className="flex w-full items-start justify-between gap-2 rounded-xl px-3 py-2 text-left text-[13px] text-zinc-100 hover:bg-white/[0.08] transition-colors"
                      >
                        <div>
                          <div className="font-medium text-white">{option.label}</div>
                          <div className="mt-0.5 text-[11.5px] leading-snug text-zinc-400">
                            {option.description}
                          </div>
                        </div>
                        {selected && (
                          <Check className="mt-0.5 h-3.5 w-3.5 text-white shrink-0" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Installed Plugins List or Clean Empty State */}
          <div className="mt-12">
            {connectedIds.length === 0 ? (
              <p className="py-6 text-center text-[13px] text-zinc-400">
                Henüz hiç eklenti yüklemedin
              </p>
            ) : installedPlugins.length === 0 ? (
              <p className="py-6 text-center text-[13px] text-zinc-400">
                Aramayla eşleşen yüklü eklenti bulunamadı
              </p>
            ) : (
              <div className="space-y-2.5">
                {installedPlugins.map((plugin) => {
                  const account = pluginAccounts[plugin.id];
                  return (
                    <div
                      key={plugin.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#0B0B0D] px-4 py-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <PluginLogo
                          glyph={plugin.glyph}
                          brandBg={plugin.brandBg}
                          brandFg={plugin.brandFg}
                          name={plugin.name}
                        />
                        <div className="min-w-0">
                          <div className="truncate text-[13.5px] font-medium text-white">
                            {plugin.name}
                          </div>
                          <div className="truncate text-[12px] text-zinc-400">
                            {account?.email ? (
                              <span className="text-emerald-400/90">
                                Bağlı hesap: {account.email}
                              </span>
                            ) : (
                              plugin.description
                            )}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDisconnectPlugin(plugin.id)}
                        className="rounded-full border border-rose-500/30 px-3.5 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/10 transition-colors shrink-0"
                      >
                        Bağlantıyı kes
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      );
    }

    if (activeSection === 'general') {
      return (
        <GeneralSettingsPanel
          prefs={generalPrefs}
          onChangePrefs={handleChangeGeneralPrefs}
        />
      );
    }

    if (activeSection === 'appearance') {
      return (
        <AppearanceSettingsPanel
          prefs={appearancePrefs}
          onChangePrefs={handleChangeAppearancePrefs}
        />
      );
    }

    if (activeSection === 'notifications') {
      return (
        <NotificationsSettingsPanel
          prefs={notificationPrefs}
          onChangePrefs={handleChangeNotificationPrefs}
        />
      );
    }

    if (activeSection === 'voice') {
      return (
        <VoiceSettingsPanel
          voicePrefs={voicePrefs}
          speechRate={settings.speechRate}
          onChangeVoicePrefs={handleChangeVoicePrefs}
          onChangeSpeechRate={(speechRate) =>
            onSaveSettings({ ...settings, speechRate })
          }
        />
      );
    }

    if (activeSection === 'personalization') {
      return (
        <PersonalizationSettingsPanel
          prefs={personalizationPrefs}
          extraSiteNotes={settings.extraSiteNotes}
          onChangePrefs={handleChangePersonalization}
          onSaveExtraSiteNotes={(nextNotes) =>
            onSaveSettings({
              ...settings,
              extraSiteNotes: nextNotes,
            })
          }
        />
      );
    }

    if (activeSection === 'storage') {
      const breakdown = buildStorageBreakdown({
        plan: activePlan,
        libraryFiles: storedLibraryFiles,
        referencePhotos: storedRefPhotos,
        conversations,
      });

      const handleDeleteStorageItem = (itemId: string, origin: 'library' | 'chat', sourceId: string) => {
        if (origin !== 'library') return;
        if (itemId.startsWith('lib-file-') || itemId.startsWith('lib-img-')) {
          const nextFiles = storedLibraryFiles.filter((f) => f.id !== sourceId);
          setStoredLibraryFiles(nextFiles);
          saveLibraryFiles(nextFiles);
        } else if (itemId.startsWith('ref-img-')) {
          const nextPhotos = storedRefPhotos.filter((p) => p.id !== sourceId);
          setStoredRefPhotos(nextPhotos);
          saveReferencePhotos(nextPhotos);
        }
      };

      if (storageSubView === 'files' || storageSubView === 'images') {
        const isFiles = storageSubView === 'files';
        const items = isFiles ? breakdown.files : breakdown.images;
        const categoryBytes = isFiles ? breakdown.fileBytes : breakdown.imageBytes;
        return (
          <div>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-[20px] font-semibold tracking-tight text-white">
                  {isFiles ? 'Dosyalar' : 'Görseller'}
                </h1>
                <p className="mt-1 text-[13px] text-zinc-400">
                  {formatStorageSizeTr(categoryBytes)} •{' '}
                  {items.length} {isFiles ? 'dosya' : 'görsel'}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenLibrary}
                className="inline-flex h-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#121215] px-4 text-[12.5px] font-medium text-white hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap"
              >
                Kitaplığı aç
              </button>
            </div>

            {items.length === 0 ? (
              <div className="mt-8 border-t border-white/[0.08] pt-6">
                <p className="text-[13px] font-medium text-zinc-200">
                  {isFiles ? 'Henüz depolanan dosya yok' : 'Henüz depolanan görsel yok'}
                </p>
                <p className="mt-1 text-[12.5px] text-zinc-400">
                  {isFiles
                    ? 'Sohbetlerde veya Kitaplıkta belge yüklediğinde burada listelenir.'
                    : 'Sohbetlerde veya Kitaplıkta görsel paylaştığında burada listelenir.'}
                </p>
              </div>
            ) : (
              <div className="mt-7 divide-y divide-white/[0.08] border-y border-white/[0.08]">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 py-3.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {!isFiles && item.previewUrl && (
                        <img
                          src={item.previewUrl}
                          alt={item.name}
                          className="h-10 w-10 shrink-0 rounded-lg border border-white/10 object-cover bg-[#121215]"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="truncate text-[13.5px] font-medium text-white">
                          {item.name}
                        </div>
                        <div className="mt-0.5 text-[12px] text-zinc-400">
                          {formatStorageSizeTr(item.sizeBytes)} ·{' '}
                          {item.origin === 'library'
                            ? 'Kitaplık'
                            : item.conversationTitle || 'Sohbet'}
                          {item.createdAt ? ` · ${formatShortDateTr(item.createdAt)}` : ''}
                        </div>
                      </div>
                    </div>

                    {item.origin === 'library' ? (
                      <button
                        type="button"
                        onClick={() =>
                          handleDeleteStorageItem(item.id, item.origin, item.sourceId)
                        }
                        aria-label={`${item.name} öğesini sil`}
                        className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-950/30 px-3 text-[12px] font-medium text-rose-300 hover:bg-rose-950/60 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Sil</span>
                      </button>
                    ) : (
                      <span className="shrink-0 text-[11.5px] text-zinc-500">Sohbete bağlı</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      }

      return (
        <div>
          <div>
            <h1 className="text-[20px] font-semibold tracking-tight text-white">
              Vexa depolama alanı
            </h1>
            <p className="mt-1 text-[13px] text-zinc-400">
              Vexa&apos;de ne kadar depolama alanı kullandığını gör ve dosyalarını yönet
            </p>
          </div>

          <div className="mt-7">
            <div className="text-[13px] font-semibold text-white">
              {formatStorageSizeTr(breakdown.usedBytes)} / {formatStorageSizeTr(breakdown.quotaBytes)}{' '}
              kullanıldı
            </div>
            <svg
              role="progressbar"
              aria-valuenow={Math.round(breakdown.percentUsed)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Depolama alanı kullanımı"
              className="mt-2.5 block h-2 w-full overflow-hidden rounded-full bg-white/[0.12]"
            >
              <rect
                x="0"
                y="0"
                width={`${breakdown.percentUsed}%`}
                height="100%"
                rx="4"
                fill="#ffffff"
              />
            </svg>
          </div>

          <div className="mt-8">
            <h2 className="text-[13.5px] font-medium text-white">Depolama alanını yönet</h2>
            <p className="mt-0.5 text-[12px] text-zinc-400">
              Yer açmak için depolama alanını yönet
            </p>

            <div className="mt-3 divide-y divide-white/[0.08] border-y border-white/[0.08]">
              <button
                type="button"
                onClick={() => setStorageSubView('files')}
                className="flex w-full items-center justify-between gap-4 py-4 text-left hover:bg-white/[0.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-[13.5px] font-medium text-white">Dosyalar</div>
                  <div className="mt-0.5 text-[12px] text-zinc-400">
                    {formatStorageSizeTr(breakdown.fileBytes)} • {breakdown.files.length} dosya
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setStorageSubView('images')}
                className="flex w-full items-center justify-between gap-4 py-4 text-left hover:bg-white/[0.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-[13.5px] font-medium text-white">Görseller</div>
                  <div className="mt-0.5 text-[12px] text-zinc-400">
                    {formatStorageSizeTr(breakdown.imageBytes)} • {breakdown.images.length} görsel
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (activeSection === 'data-controls') {
      if (dataControlsSubView === 'marketing-privacy') {
        return (
          <div>
            <div>
              <h1 className="text-[20px] font-semibold tracking-tight text-white">
                Pazarlama gizliliği
              </h1>
              <p className="mt-1 text-[13px] text-zinc-400">
                Verilerinin pazarlama amacıyla nasıl kullanılabileceğini seç
              </p>
            </div>

            <div className="mt-7 divide-y divide-white/[0.08] border-b border-white/[0.08]">
              <div className="flex items-start justify-between gap-6 py-4">
                <div className="min-w-0">
                  <h2 className="text-[13.5px] font-medium text-white">Pazarlama ölçümü</h2>
                  <p className="mt-0.5 text-[12px] text-zinc-400">
                    Bu çerezler, pazarlama kampanyalarımızın etkinliğini ölçmemize yardımcı olur.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={dataControlPrefs.marketingMeasurement}
                  aria-label="Pazarlama ölçümü"
                  onClick={() =>
                    setDataControlPrefs((prev) => ({
                      ...prev,
                      marketingMeasurement: !prev.marketingMeasurement,
                    }))
                  }
                  className={`relative mt-0.5 inline-flex h-[22px] w-[38px] shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    dataControlPrefs.marketingMeasurement ? 'bg-[#0A84FF]' : 'bg-[#2E2E34]'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                      dataControlPrefs.marketingMeasurement
                        ? 'translate-x-[19px]'
                        : 'translate-x-[3px]'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-start justify-between gap-6 py-4">
                <div className="min-w-0">
                  <h2 className="text-[13.5px] font-medium text-white">
                    Kişiselleştirilmiş pazarlama
                  </h2>
                  <p className="mt-0.5 text-[12px] leading-relaxed text-zinc-400">
                    Bu, Vexa&apos;in üçüncü taraf platformlardaki pazarlama faaliyetlerini
                    kişiselleştirmemize ve ölçmemize yardımcı olur.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={dataControlPrefs.personalizedMarketing}
                  aria-label="Kişiselleştirilmiş pazarlama"
                  onClick={() =>
                    setDataControlPrefs((prev) => ({
                      ...prev,
                      personalizedMarketing: !prev.personalizedMarketing,
                    }))
                  }
                  className={`relative mt-0.5 inline-flex h-[22px] w-[38px] shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    dataControlPrefs.personalizedMarketing ? 'bg-[#0A84FF]' : 'bg-[#2E2E34]'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                      dataControlPrefs.personalizedMarketing
                        ? 'translate-x-[19px]'
                        : 'translate-x-[3px]'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        );
      }

      if (dataControlsSubView === 'ad-controls') {
        return (
          <div>
            <div>
              <h1 className="text-[20px] font-semibold tracking-tight text-white">
                Reklam denetimleri
              </h1>
              <p className="mt-1 text-[13px] text-zinc-400">
                Reklamların nasıl kişiselleştirileceğini seç ve reklam geçmişini yönet
              </p>
            </div>

            {dataActionToast && (
              <div
                role="status"
                className="mt-4 rounded-xl border border-white/10 bg-[#121215] px-4 py-2.5 text-[12.5px] text-zinc-200"
              >
                {dataActionToast}
              </div>
            )}

            <div className="mt-7 divide-y divide-white/[0.08]">
              <button
                type="button"
                onClick={() => setDataControlsSubView('ad-history')}
                className="flex w-full items-center justify-between gap-4 py-4 text-left hover:bg-white/[0.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-[13.5px] font-medium text-white">Geçmiş</div>
                  <div className="mt-0.5 text-[12px] text-zinc-400">
                    Gördüğün veya açtığın reklamları gözden geçir
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
              </button>

              <div className="flex items-center justify-between gap-4 py-4">
                <div className="min-w-0">
                  <h2 className="text-[13.5px] font-medium text-white">Reklam verilerini sil</h2>
                  <p className="mt-0.5 text-[12px] text-zinc-400">
                    Seninle ilişkili reklam geçmişini sil. Bu işlem sohbetlerini silmez veya
                    değiştirmez.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveDataControlModal('delete-ad-data-confirm')}
                  className="inline-flex h-8 shrink-0 items-center justify-center rounded-full border border-rose-500/35 bg-rose-950/35 px-3.5 text-[12.5px] font-medium text-rose-400 hover:bg-rose-950/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 transition-colors whitespace-nowrap"
                >
                  Sil
                </button>
              </div>
            </div>

            {/* Sub-section: Reklam kişiselleştirmesi */}
            <div className="mt-8">
              <div className="border-b border-white/[0.08] pb-3 text-[13.5px] font-medium text-white">
                Reklam kişiselleştirmesi
              </div>

              <div className="divide-y divide-white/[0.08]">
                <div className="flex items-start justify-between gap-6 py-4">
                  <div className="min-w-0">
                    <h2 className="text-[13.5px] font-medium text-white">
                      Reklamları kişiselleştir
                    </h2>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-zinc-400">
                      Kişiselleştirilmiş reklamlar şu anda bölgende sunulmuyor. Genel konum, bağlam
                      ve cihaz türü gibi sınırlı verilere dayalı reklamlar görmeye devam
                      edeceksin.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={dataControlPrefs.adPersonalization}
                    aria-label="Reklamları kişiselleştir"
                    onClick={() =>
                      setDataControlPrefs((prev) => ({
                        ...prev,
                        adPersonalization: !prev.adPersonalization,
                      }))
                    }
                    className={`relative mt-1 inline-flex h-[22px] w-[38px] shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      dataControlPrefs.adPersonalization ? 'bg-[#0A84FF]' : 'bg-[#2E2E34]'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                        dataControlPrefs.adPersonalization
                          ? 'translate-x-[19px]'
                          : 'translate-x-[3px]'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-4 py-4">
                  <div className="min-w-0">
                    <h2 className="text-[13.5px] font-medium text-white">
                      Reklamsız kullanmak için planını değiştir
                    </h2>
                    <p className="mt-0.5 text-[12px] text-zinc-400">
                      Reklamsız bir deneyim sunan planlara göz at
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenUpgrade}
                    className="inline-flex h-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#121215] px-4 text-[12.5px] font-medium text-white hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap"
                  >
                    Planı değiştir
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      }

      if (dataControlsSubView === 'ad-history') {
        return (
          <div>
            <div>
              <h1 className="text-[20px] font-semibold tracking-tight text-white">
                Reklam geçmişi
              </h1>
              <p className="mt-1 text-[13px] text-zinc-400">
                Vexa&apos;de gördüğün reklamları gözden geçir
              </p>
            </div>

            <p className="mt-6 text-[13px] leading-relaxed text-zinc-400">
              Görüntülediğin veya etkileşimde bulunduğun reklamları gör. Kontrol her zaman sende.
              Geçmişini istediğin zaman temizleyebilirsin.
            </p>

            {adHistory.length === 0 ? (
              <div className="mt-12 text-center">
                <p className="text-[13px] font-medium text-zinc-200">Reklam geçmişi yok</p>
                <p className="mt-1 text-[12.5px] text-zinc-400">
                  Vexa&apos;de görüntülediğin reklamlar burada görünecek.
                </p>
              </div>
            ) : (
              <div className="mt-6 divide-y divide-white/[0.08] border-y border-white/[0.08]">
                {adHistory.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 py-3.5"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-medium text-white">
                        {item.title}
                      </div>
                      <div className="text-[12px] text-zinc-400">{item.advertiser}</div>
                    </div>
                    <span className="text-[12px] text-zinc-500 shrink-0">
                      {new Intl.DateTimeFormat('tr-TR', {
                        day: 'numeric',
                        month: 'short',
                      }).format(item.viewedAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      }

      if (dataControlsSubView === 'contact-access') {
        const activeContactApps = contactApps.filter((app) => app.enabled);
        return (
          <div>
            <div>
              <h1 className="text-[20px] font-semibold tracking-tight text-white">
                İletişim bilgileri için uygulama erişimi
              </h1>
              <p className="mt-1 text-[13px] text-zinc-400">
                Uygulama formlarında iletişim bilgilerini otomatik doldurma iznini görüntüle veya
                kaldır
              </p>
            </div>

            <div className="mt-7">
              <div className="border-b border-white/[0.08] pb-3">
                <h2 className="text-[13.5px] font-medium text-white">
                  Erişim izni olan uygulamalar
                </h2>
                <p className="mt-0.5 text-[12px] text-zinc-400">
                  İletişim bilgilerini otomatik olarak doldurabilen uygulamaları yönet
                </p>
              </div>

              {activeContactApps.length === 0 ? (
                <p className="mt-4 text-[12.5px] font-semibold text-white">
                  Şu anda hiçbir uygulamanın bu bilgileri alma izni yok
                </p>
              ) : (
                <div className="divide-y divide-white/[0.08] border-b border-white/[0.08]">
                  {activeContactApps.map((app) => (
                    <div
                      key={app.id}
                      className="flex items-center justify-between gap-4 py-4"
                    >
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-medium text-white">
                          {app.appName}
                        </div>
                        <div className="mt-0.5 text-[12px] text-zinc-400">{app.scope}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setContactApps((prev) =>
                            revokeContactAppAccessById(prev, app.id)
                          )
                        }
                        className="inline-flex h-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#121215] px-3.5 text-[12.5px] font-medium text-zinc-200 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap"
                      >
                        Erişimi kaldır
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
        <div>
          {/* Header matching Veri kontrolleri reference */}
          <div>
            <h1 className="text-[20px] font-semibold tracking-tight text-white">
              Veri kontrolleri
            </h1>
            <p className="mt-1 text-[13px] text-zinc-400">
              Sohbet geçmişini yönet ve Vexa&apos;in verilerini nasıl kullanacağını seç
            </p>
          </div>

          {dataActionToast && (
            <div
              role="status"
              className="mt-4 rounded-xl border border-white/10 bg-[#121215] px-4 py-2.5 text-[12.5px] text-zinc-200"
            >
              {dataActionToast}
            </div>
          )}

          {/* Hairline-divided rows */}
          <div className="mt-7 divide-y divide-white/[0.08] border-b border-white/[0.08]">
            {/* 1. Paylaşılan bağlantılar */}
            <div className="flex items-center justify-between gap-4 py-4">
              <div className="min-w-0">
                <h2 className="text-[13.5px] font-medium text-white">Paylaşılan bağlantılar</h2>
                <p className="mt-0.5 text-[12px] text-zinc-400">
                  Sohbetleri paylaşmak için oluşturduğun bağlantıları gözden geçir
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveDataControlModal('shared-links')}
                className="inline-flex h-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#121215] px-4 text-[12.5px] font-medium text-white hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap"
              >
                Yönet
              </button>
            </div>

            {/* 2. Modeli herkes için iyileştir */}
            <div className="flex items-center justify-between gap-4 py-4">
              <div className="min-w-0">
                <h2 className="text-[13.5px] font-medium text-white">
                  Modeli herkes için iyileştir
                </h2>
                <p className="mt-0.5 text-[12px] text-zinc-400">
                  Sohbetlerinin model eğitiminde kullanılıp kullanılmayacağını belirle
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={dataControlPrefs.improveModel}
                aria-label="Modeli herkes için iyileştir"
                onClick={() =>
                  setDataControlPrefs((prev) => ({
                    ...prev,
                    improveModel: !prev.improveModel,
                  }))
                }
                className={`relative inline-flex h-[22px] w-[38px] shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  dataControlPrefs.improveModel ? 'bg-[#0A84FF]' : 'bg-[#2E2E34]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                    dataControlPrefs.improveModel ? 'translate-x-[19px]' : 'translate-x-[3px]'
                  }`}
                />
              </button>
            </div>

            {/* 3. Konum */}
            <div className="flex items-start justify-between gap-4 py-4">
              <div className="min-w-0 max-w-xl">
                <h2 className="text-[13.5px] font-medium text-white">Konum</h2>
                <p className="mt-0.5 text-[12px] leading-relaxed text-zinc-400">
                  Etkinleştirildiğinde konumun, Vexa&apos;in yerel öneriler, haberler ve
                  hava durumu gibi daha alakalı bilgiler sunmasına yardımcı olur.{' '}
                  <button
                    type="button"
                    onClick={() => setIsLocationGuideOpen(true)}
                    className="text-zinc-200 underline underline-offset-4 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm"
                  >
                    Daha fazla bilgi edin
                  </button>
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setDataControlPrefs((prev) => ({
                    ...prev,
                    locationEnabled: !prev.locationEnabled,
                  }))
                }
                aria-pressed={dataControlPrefs.locationEnabled}
                className={`inline-flex h-8 shrink-0 items-center justify-center rounded-full border px-4 text-[12.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 whitespace-nowrap ${
                  dataControlPrefs.locationEnabled
                    ? 'border-white bg-white text-black hover:bg-zinc-200'
                    : 'border-white/15 bg-[#121215] text-white hover:bg-white/[0.08]'
                }`}
              >
                {dataControlPrefs.locationEnabled ? 'Kapat' : 'Aç'}
              </button>
            </div>

            {/* 4. İletişim bilgileri için uygulama erişimi */}
            <button
              type="button"
              onClick={() => setDataControlsSubView('contact-access')}
              className="flex w-full items-center justify-between gap-4 py-4 text-left hover:bg-white/[0.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
            >
              <div className="min-w-0">
                <div className="text-[13.5px] font-medium text-white">
                  İletişim bilgileri için uygulama erişimi
                </div>
                <div className="mt-0.5 text-[12px] text-zinc-400">
                  İletişim bilgilerini hangi uygulamaların alabileceğini gözden geçir
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
            </button>

            {/* 5. Arşivlenmiş sohbetler */}
            <button
              type="button"
              onClick={() => setActiveSection('archived-chats')}
              className="flex w-full items-center justify-between gap-4 py-4 text-left hover:bg-white/[0.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
            >
              <div className="min-w-0">
                <div className="text-[13.5px] font-medium text-white">Arşivlenmiş sohbetler</div>
                <div className="mt-0.5 text-[12px] text-zinc-400">
                  Arşivlediğin sohbetleri gözden geçir veya geri yükle
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
            </button>

            {/* 6. Tüm sohbetleri arşivle */}
            <div className="flex items-center justify-between gap-4 py-4">
              <div className="min-w-0">
                <h2 className="text-[13.5px] font-medium text-white">Tüm sohbetleri arşivle</h2>
                <p className="mt-0.5 text-[12px] text-zinc-400">
                  Sohbetlerini daha sonra geri yükleyebilmek için Arşivlenmiş sohbetler bölümüne
                  taşı
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveDataControlModal('archive-all-confirm')}
                className="inline-flex h-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#121215] px-4 text-[12.5px] font-medium text-white hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap"
              >
                Tümünü arşivle
              </button>
            </div>

            {/* 7. Tüm sohbetleri sil */}
            <div className="flex items-center justify-between gap-4 py-4">
              <div className="min-w-0">
                <h2 className="text-[13.5px] font-medium text-white">Tüm sohbetleri sil</h2>
                <p className="mt-0.5 text-[12px] text-zinc-400">
                  Tüm sohbetlerini kalıcı olarak sil
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveDataControlModal('delete-all-confirm')}
                className="inline-flex h-8 shrink-0 items-center justify-center rounded-full border border-rose-500/35 bg-rose-950/35 px-4 text-[12.5px] font-medium text-rose-400 hover:bg-rose-950/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 transition-colors whitespace-nowrap"
              >
                Tümünü sil
              </button>
            </div>

            {/* 8. Verileri dışa aktar */}
            <div className="flex items-center justify-between gap-4 py-4">
              <div className="min-w-0">
                <h2 className="text-[13.5px] font-medium text-white">Verileri dışa aktar</h2>
                <p className="mt-0.5 text-[12px] text-zinc-400">
                  Sohbet geçmişinin ve hesap verilerinin bir kopyasını iste
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportChats}
                className="inline-flex h-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#121215] px-4 text-[12.5px] font-medium text-white hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap"
              >
                Dışa aktar
              </button>
            </div>

            {/* 9. Reklam denetimleri */}
            <button
              type="button"
              onClick={() => setDataControlsSubView('ad-controls')}
              className="flex w-full items-center justify-between gap-4 py-4 text-left hover:bg-white/[0.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
            >
              <div className="min-w-0">
                <div className="text-[13.5px] font-medium text-white">Reklam denetimleri</div>
                <div className="mt-0.5 text-[12px] text-zinc-400">
                  Reklam tercihlerini ve etkinliğini gözden geçir
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
            </button>

            {/* 10. Çerez tercihleri */}
            <div className="flex items-center justify-between gap-4 py-4">
              <h2 className="text-[13.5px] font-medium text-white">Çerez tercihleri</h2>
              <button
                type="button"
                onClick={() => setActiveDataControlModal('cookie-prefs')}
                className="inline-flex h-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#121215] px-4 text-[12.5px] font-medium text-white hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap"
              >
                Yönet
              </button>
            </div>

            {/* 11. Pazarlama gizliliği */}
            <button
              type="button"
              onClick={() => setDataControlsSubView('marketing-privacy')}
              className="flex w-full items-center justify-between gap-4 py-4 text-left hover:bg-white/[0.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
            >
              <div className="min-w-0">
                <div className="text-[13.5px] font-medium text-white">Pazarlama gizliliği</div>
                <div className="mt-0.5 text-[12px] text-zinc-400">
                  Verilerinin pazarlama amacıyla nasıl kullanılabileceğini seç
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
            </button>
          </div>
        </div>
      );
    }

    if (activeSection === 'archived-chats') {
      const archivedConversations = conversations.filter((c) => c.archived);
      const handleRefreshArchived = () => {
        setIsRefreshingArchive(true);
        window.setTimeout(() => setIsRefreshingArchive(false), 380);
      };

      return (
        <div>
          <div>
            <h1 className="text-[20px] font-semibold tracking-tight text-white">
              Arşivlenmiş sohbetler
            </h1>
            <p className="mt-1 text-[13px] text-zinc-400">
              Arşivlediğin sohbetleri bul ve kullanmaya devam etmek istediklerini geri yükle
            </p>
          </div>

          {archivedConversations.length === 0 ? (
            <div className="mt-7 flex items-center justify-between gap-4 py-2">
              <span className="text-[13px] font-semibold text-white">
                {isRefreshingArchive
                  ? 'Arşivlenmiş sohbetler kontrol ediliyor...'
                  : 'Arşivlenmiş sohbet bulunmuyor'}
              </span>
              <button
                type="button"
                onClick={handleRefreshArchived}
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-[#121215] px-4 text-[12.5px] font-medium text-white hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${isRefreshingArchive ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>Yenile</span>
              </button>
            </div>
          ) : (
            <div className="mt-7">
              <div className="mb-3 flex items-center justify-between text-[12px] text-zinc-400">
                <span>{archivedConversations.length} arşivlenmiş sohbet</span>
                <button
                  type="button"
                  onClick={handleRefreshArchived}
                  className="inline-flex items-center gap-1 text-zinc-300 hover:text-white transition-colors"
                >
                  <RefreshCw
                    className={`h-3 w-3 ${isRefreshingArchive ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>Yenile</span>
                </button>
              </div>
              <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                {archivedConversations.map((conv) => (
                  <div
                    key={conv.id}
                    className="flex items-center justify-between gap-4 py-4"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-[13.5px] font-medium text-white">
                        {conv.title}
                      </div>
                      <div className="mt-0.5 text-[12px] text-zinc-400">
                        {conv.messages.length} mesaj · {formatShortDateTr(conv.updatedAt)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {onUnarchiveChat && (
                        <button
                          type="button"
                          onClick={() => onUnarchiveChat(conv.id)}
                          className="inline-flex h-8 items-center rounded-full border border-white/15 bg-[#121215] px-3.5 text-[12.5px] font-medium text-white hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap"
                        >
                          Geri yükle
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteChat(conv.id)}
                        aria-label={`${conv.title} sohbetini sil`}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-rose-500/15 hover:text-rose-400 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      );
    }

    if (activeSection === 'billing') {
      return (
        <BillingSettingsPanel
          activePlan={activePlan}
          onOpenUpgrade={onOpenUpgrade}
        />
      );
    }

    if (activeSection === 'security-signin') {
      return <SecuritySigninPanel />;
    }

    if (activeSection === 'parental-controls') {
      return <ParentalControlsPanel />;
    }

    if (activeSection === 'trusted-contact') {
      return <TrustedContactPanel />;
    }

    if (activeSection === 'safety-wellbeing') {
      return <SafetyWellbeingPanel />;
    }

    if (activeSection === 'usage') {
      return (
        <UsageSettingsPanel
          activePlan={activePlan}
          conversations={conversations}
          onOpenUpgrade={onOpenUpgrade}
        />
      );
    }

    if (activeSection === 'account') {
      return (
        <AccountSettingsPanel
          activePlan={activePlan}
          cloudUser={cloudUser}
          authReady={authReady}
          authError={authError}
          onSignInGoogle={onSignInGoogle}
          onSignOutGoogle={onSignOutGoogle}
          onOpenUpgrade={onOpenUpgrade}
          onDeleteAllChats={onDeleteAllChats}
        />
      );
    }

    if (activeSection === 'keyboard') {
      return <KeyboardSettingsPanel />;
    }

    if (activeSection === 'mascots') {
      return (
        <MascotsSettingsPanel
          activePlan={activePlan}
          onOpenUpgrade={onOpenUpgrade}
        />
      );
    }

    if (activeSection === 'code-review') {
      const providerLabel =
        CODE_REVIEW_PROVIDERS.find((p) => p.value === codeReviewPrefs.provider)?.label ??
        'GitHub';
      const triggerLabel =
        CODE_REVIEW_TRIGGERS.find((t) => t.value === codeReviewPrefs.trigger)?.label ??
        'PR açıldığında';
      const isProviderConnected =
        codeReviewPrefs.provider === 'github' && connectedIds.includes('github');
      const filteredRepos = isProviderConnected
        ? filterCodeReviewRepos(repoOverrides, codeReviewPrefs.provider, repoSearch)
        : [];

      return (
        <div>
          {/* Header */}
          <div>
            <h1 className="text-[20px] font-semibold tracking-tight text-white">
              Kod incelemesi
            </h1>
            <p className="mt-1 text-[13px] text-zinc-400">
              Depolarındaki değişiklikleri Vexa'nın nasıl inceleyeceğini seç
            </p>
          </div>

          {/* Depolar Section */}
          <div className="mt-7">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-[14px] font-semibold text-white">Depolar</h2>

              <div ref={providerMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsProviderMenuOpen((prev) => !prev)}
                  aria-expanded={isProviderMenuOpen}
                  aria-haspopup="menu"
                  aria-label="Kod sağlayıcı seç"
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-[#121215] px-3.5 text-[13px] font-medium text-white hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap"
                >
                  <span>{providerLabel}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                </button>

                {isProviderMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Depo sağlayıcıları"
                    className="absolute right-0 top-10 z-40 w-36 rounded-2xl border border-white/10 bg-[#202024] p-1.5 shadow-2xl"
                  >
                    {CODE_REVIEW_PROVIDERS.map((prov) => {
                      const active = codeReviewPrefs.provider === prov.value;
                      return (
                        <button
                          key={prov.value}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setCodeReviewPrefs((prev) => ({ ...prev, provider: prov.value }));
                            setIsProviderMenuOpen(false);
                          }}
                          className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[13px] font-medium text-zinc-100 hover:bg-white/[0.08] transition-colors"
                        >
                          <span>{prov.label}</span>
                          {active && (
                            <Check className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="relative mt-3 flex items-center">
              <Search
                className="pointer-events-none absolute left-4 h-4 w-4 text-zinc-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={repoSearch}
                onChange={(e) => setRepoSearch(e.target.value)}
                placeholder="Depoları ara"
                aria-label="Depoları ara"
                className="h-10 w-full rounded-full border border-white/15 bg-[#0A0A0C] pl-10 pr-4 text-[13px] text-zinc-100 placeholder:text-zinc-500 focus:border-white/30 focus:outline-none"
              />
            </div>

            <div className="mt-6">
              {!isProviderConnected ? (
                <p className="py-4 text-center text-[12.5px] text-zinc-300">
                  Depo incelemelerini yapılandırmak için bir {providerLabel} hesabı bağla
                </p>
              ) : filteredRepos.length === 0 ? (
                <p className="py-4 text-center text-[12.5px] text-zinc-400">
                  Aramayla eşleşen depo bulunamadı
                </p>
              ) : (
                <div className="space-y-2">
                  {filteredRepos.map((repo) => (
                    <div
                      key={repo.id}
                      className="flex items-center justify-between rounded-2xl border border-white/[0.08] bg-[#0B0B0D] px-4 py-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <GitBranch className="h-4 w-4 text-zinc-400 shrink-0" aria-hidden="true" />
                        <span className="truncate text-[13px] font-medium text-white">
                          {repo.name}
                        </span>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={repo.autoReviewOverride}
                        aria-label={`${repo.name} otomatik inceleme`}
                        onClick={() =>
                          setRepoOverrides((prev) =>
                            prev.map((item) =>
                              item.id === repo.id
                                ? { ...item, autoReviewOverride: !item.autoReviewOverride }
                                : item
                            )
                          )
                        }
                        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                          repo.autoReviewOverride ? 'bg-[#3F3F46]' : 'bg-[#202024]'
                        }`}
                      >
                        <span
                          className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
                            repo.autoReviewOverride ? 'translate-x-4.5' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Kişisel tercihler Section */}
          <div className="mt-9">
            <h2 className="text-[14px] font-semibold text-white mb-2">Kişisel tercihler</h2>

            <div className="divide-y divide-white/[0.08]">
              {/* Otomatik inceleme */}
              <div className="flex items-center justify-between gap-4 py-4">
                <div className="min-w-0">
                  <div className="text-[13.5px] font-medium text-white">
                    Otomatik inceleme
                  </div>
                  <div className="mt-0.5 text-[12px] text-zinc-400">
                    Bir deponun inceleme ayarı kişisel tercihinden farklıysa depo ayarı önceliklidir
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={codeReviewPrefs.autoReview}
                  aria-label="Otomatik inceleme"
                  onClick={() =>
                    setCodeReviewPrefs((prev) => ({
                      ...prev,
                      autoReview: !prev.autoReview,
                    }))
                  }
                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    codeReviewPrefs.autoReview ? 'bg-[#0A84FF]' : 'bg-[#2B2B31]'
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
                      codeReviewPrefs.autoReview ? 'translate-x-[18px]' : 'translate-x-[3px]'
                    }`}
                  />
                </button>
              </div>

              {/* İnceleme tetikleyicisi */}
              <div className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div className="min-w-0">
                  <div className="text-[13.5px] font-medium text-white">
                    İnceleme tetikleyicisi
                  </div>
                  <div className="mt-0.5 text-[12px] text-zinc-400">
                    Vexa'nın pull request'lerini ne zaman incelemesi gerektiğini seç
                  </div>
                </div>

                <div ref={triggerMenuRef} className="relative shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsTriggerMenuOpen((prev) => !prev)}
                    aria-expanded={isTriggerMenuOpen}
                    aria-haspopup="menu"
                    aria-label="İnceleme tetikleyicisi"
                    className="inline-flex h-8 items-center gap-2 rounded-full border border-white/15 bg-[#121215] px-3.5 text-[12.5px] font-medium text-white hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap"
                  >
                    <span>{triggerLabel}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                  </button>

                  {isTriggerMenuOpen && (
                    <div
                      role="menu"
                      aria-label="İnceleme tetikleyicisi seçenekleri"
                      className="absolute right-0 top-10 z-40 w-56 rounded-2xl border border-white/10 bg-[#202024] p-1.5 shadow-2xl"
                    >
                      {CODE_REVIEW_TRIGGERS.map((trig) => {
                        const active = codeReviewPrefs.trigger === trig.value;
                        return (
                          <button
                            key={trig.value}
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setCodeReviewPrefs((prev) => ({
                                ...prev,
                                trigger: trig.value,
                              }));
                              setIsTriggerMenuOpen(false);
                            }}
                            className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[13px] font-medium text-zinc-100 hover:bg-white/[0.08] transition-colors"
                          >
                            <span>{trig.label}</span>
                            {active && (
                              <Check className="h-3.5 w-3.5 text-white shrink-0" aria-hidden="true" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Kapsamlı kod incelemesi */}
              <div className="flex items-center justify-between gap-4 py-4">
                <div className="min-w-0">
                  <div className="text-[13.5px] font-medium text-white">
                    Kapsamlı kod incelemesi
                  </div>
                  <div className="mt-0.5 text-[12px] text-zinc-400">
                    Vexa yeni sorun bulamayana kadar bulgu aramayı sürdür
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={codeReviewPrefs.thoroughReview}
                  aria-label="Kapsamlı kod incelemesi"
                  onClick={() =>
                    setCodeReviewPrefs((prev) => ({
                      ...prev,
                      thoroughReview: !prev.thoroughReview,
                    }))
                  }
                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    codeReviewPrefs.thoroughReview ? 'bg-[#0A84FF]' : 'bg-[#2B2B31]'
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
                      codeReviewPrefs.thoroughReview ? 'translate-x-[18px]' : 'translate-x-[3px]'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (activeSection === 'passwords') {
      const managerLabel =
        passwordsPrefs.defaultManager === 'unset'
          ? 'Ayarlanmadı'
          : (PASSWORD_MANAGER_OPTIONS.find((opt) => opt.value === passwordsPrefs.defaultManager)
              ?.label ?? 'Ayarlanmadı');

      const filteredCredentials = filterSavedCredentials(savedCredentials, passwordSearch);

      const handleRefreshVault = () => {
        setIsRefreshingPasswords(true);
        setTimeout(() => {
          setIsRefreshingPasswords(false);
        }, 450);
      };

      return (
        <div>
          {/* Header */}
          <div>
            <h1 className="text-[20px] font-semibold tracking-tight text-white">Şifreler</h1>
            <p className="mt-1 text-[13px] text-zinc-400">
              Kayıtlı web sitesi şifrelerini görüntüle ve yönet
            </p>
          </div>

          {/* Search Input */}
          <div className="relative mt-6 flex items-center">
            <Search
              className="pointer-events-none absolute left-4 h-4 w-4 text-zinc-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={passwordSearch}
              onChange={(e) => setPasswordSearch(e.target.value)}
              placeholder="Şifrelerde arama yap"
              aria-label="Şifrelerde arama yap"
              className="h-10 w-full rounded-full border border-white/15 bg-[#0A0A0C] pl-10 pr-4 text-[13px] text-zinc-100 placeholder:text-zinc-500 focus:border-white/30 focus:outline-none"
            />
          </div>

          {/* Varsayılan şifre yöneticisi Section */}
          <div className="mt-7">
            <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-3">
              <h2 className="text-[13.5px] font-semibold text-white">
                Varsayılan şifre yöneticisi
              </h2>

              <div ref={passwordManagerMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsPasswordManagerMenuOpen((prev) => !prev)}
                  aria-expanded={isPasswordManagerMenuOpen}
                  aria-haspopup="menu"
                  aria-label="Varsayılan şifre yöneticisi"
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-[#121215] px-3.5 text-[12.5px] font-medium text-white hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap"
                >
                  <span>{managerLabel}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                </button>

                {isPasswordManagerMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Şifre yöneticisi seçenekleri"
                    className="absolute right-0 top-10 z-40 w-52 rounded-2xl border border-white/10 bg-[#202024] p-1.5 shadow-2xl"
                  >
                    {PASSWORD_MANAGER_OPTIONS.map((opt) => {
                      const isDisabled =
                        opt.value === '1password' && !passwordsPrefs.onePasswordConnected;
                      const isSelected = passwordsPrefs.defaultManager === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          role="menuitem"
                          disabled={isDisabled}
                          onClick={() => {
                            if (isDisabled) return;
                            setPasswordsPrefs((prev) => ({
                              ...prev,
                              defaultManager: opt.value,
                            }));
                            setIsPasswordManagerMenuOpen(false);
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[13px] font-medium transition-colors ${
                            isDisabled
                              ? 'cursor-not-allowed text-zinc-500'
                              : 'text-zinc-100 hover:bg-white/[0.08]'
                          }`}
                        >
                          <span>{opt.label}</span>
                          {isSelected && (
                            <Check className="h-3.5 w-3.5 text-white shrink-0" aria-hidden="true" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* 1Password Integration Row */}
            <div className="flex flex-wrap items-center justify-between gap-4 py-4">
              <div className="flex min-w-0 items-center gap-3.5">
                <OnePasswordMark />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[13.5px] font-semibold text-white">1Password</span>
                    {passwordsPrefs.onePasswordConnected && (
                      <span className="text-[11px] font-medium text-emerald-400">Bağlı</span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[12px] text-zinc-400">
                    Vexa oturum açmanı istediğinde 1Password&apos;deki seçili giriş bilgilerini kullan
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsOnePasswordSetupOpen(true)}
                  className="inline-flex h-8 items-center justify-center rounded-full border border-white/15 bg-[#121215] px-3.5 text-[12.5px] font-medium text-white hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
                >
                  {passwordsPrefs.onePasswordConnected ? 'Yönet' : 'Kurulum'}
                </button>
                <button
                  type="button"
                  onClick={handleRefreshVault}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-[#121215] px-3.5 text-[12.5px] font-medium text-white hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
                >
                  {isRefreshingPasswords && (
                    <RefreshCw className="h-3 w-3 animate-spin" aria-hidden="true" />
                  )}
                  <span>Yenile</span>
                </button>
              </div>
            </div>
          </div>

          {/* Kayıtlı şifreler Section */}
          <div className="mt-6">
            <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-3">
              <h2 className="text-[13.5px] font-semibold text-white">
                Kayıtlı şifreler ({filteredCredentials.length})
              </h2>
              <button
                type="button"
                onClick={handleRefreshVault}
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-[#121215] px-3.5 text-[12.5px] font-medium text-white hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
              >
                {isRefreshingPasswords && (
                  <RefreshCw className="h-3 w-3 animate-spin" aria-hidden="true" />
                )}
                <span>Yenile</span>
              </button>
            </div>

            <div className="mt-3">
              {filteredCredentials.length === 0 ? (
                <p className="text-[12.5px] text-zinc-400">
                  {passwordSearch.trim()
                    ? 'Aramayla eşleşen kayıtlı şifre yok'
                    : 'Kayıtlı şifre yok'}
                </p>
              ) : (
                <div className="divide-y divide-white/[0.07]">
                  {filteredCredentials.map((cred) => (
                    <div
                      key={cred.id}
                      className="flex items-center justify-between gap-3 py-3"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-[13px] font-medium text-white">
                          {cred.site}
                        </div>
                        <div className="truncate text-[12px] text-zinc-400">
                          {cred.username} ·{' '}
                          {cred.source === '1password'
                            ? '1Password'
                            : 'Vexa Parolalar'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setSavedCredentials((prev) =>
                            prev.filter((item) => item.id !== cred.id)
                          )
                        }
                        aria-label={`${cred.site} kaydını kaldır`}
                        className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-rose-400 transition-colors shrink-0"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Ayarlar çalışma alanı"
      className="fixed inset-0 z-40 flex bg-black text-zinc-100"
    >
      {/* Desktop Sidebar */}
      <div className="hidden lg:block h-full">{sidebarBody}</div>

      {/* Mobile Sidebar Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/80"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarBody}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col bg-black">
        {/* Mobile Top Bar */}
        <header className="flex lg:hidden h-14 shrink-0 items-center justify-between border-b border-white/[0.08] px-4">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label="Ayar menüsünü aç"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/[0.07] hover:text-white"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-xs font-medium text-zinc-200 hover:bg-white/[0.08]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{settingsCopy.backToApp}</span>
          </button>
        </header>

        <div
          className={`flex-1 overflow-y-auto ${
            activeSection === 'personalization' ? '' : 'px-6 py-9 sm:px-12'
          }`}
        >
          {((activeSection === 'data-controls' && dataControlsSubView !== 'main') ||
            (activeSection === 'storage' && storageSubView !== 'main')) && (
            <div className="mb-4">
              <button
                type="button"
                onClick={() => {
                  if (activeSection === 'storage') {
                    setStorageSubView('main');
                    return;
                  }
                  setDataControlsSubView((prev) =>
                    prev === 'ad-history' ? 'ad-controls' : 'main'
                  );
                }}
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[12.5px] font-medium text-zinc-300 hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Geri</span>
              </button>
            </div>
          )}
          {activeSection === 'personalization' ? (
            renderSectionContent()
          ) : (
            <div className="mx-auto w-full max-w-[740px]">{renderSectionContent()}</div>
          )}
        </div>
      </div>

      {/* 1Password Setup Dialog */}
      {isOnePasswordSetupOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
            onClick={() => setIsOnePasswordSetupOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="onepassword-setup-title"
            className="relative z-10 w-full max-w-md rounded-3xl border border-white/10 bg-[#1B1B1E] p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <OnePasswordMark />
                <div>
                  <h2 id="onepassword-setup-title" className="text-sm font-semibold text-white">
                    1Password Kurulumu
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Tarayıcı kasa entegrasyonu ve otomatik oturum izni
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOnePasswordSetupOpen(false)}
                aria-label="Kurulumu kapat"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="text-xs leading-relaxed text-zinc-300">
              {passwordsPrefs.onePasswordConnected
                ? '1Password kasa bağlantısı aktif. Varsayılan şifre yöneticisi menüsünden 1Password seçilebilir.'
                : '1Password kasa bağlantısını etkinleştirerek yetkili oturum açma isteklerinde kayıtlı giriş bilgilerinin güvenli biçimde eşleştirilmesini sağlayabilirsin.'}
            </p>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsOnePasswordSetupOpen(false)}
                className="rounded-full border border-white/15 px-4 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/[0.08]"
              >
                Kapat
              </button>
              {passwordsPrefs.onePasswordConnected ? (
                <button
                  type="button"
                  onClick={() => {
                    setPasswordsPrefs((prev) => ({
                      onePasswordConnected: false,
                      defaultManager:
                        prev.defaultManager === '1password' ? 'unset' : prev.defaultManager,
                    }));
                    setIsOnePasswordSetupOpen(false);
                  }}
                  className="rounded-full border border-rose-500/35 px-4 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/10"
                >
                  Bağlantıyı kes
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setPasswordsPrefs({
                      onePasswordConnected: true,
                      defaultManager: '1password',
                    });
                    setIsOnePasswordSetupOpen(false);
                  }}
                  className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black hover:bg-zinc-200"
                >
                  1Password&apos;ü bağla
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Dedicated Plugin Permissions Help Center Modal */}
      {isPermissionInfoOpen && (
        <PluginPermissionsGuideModal
          currentPolicy={permissionPolicy}
          onSelectPolicy={(policy) => setPermissionPolicy(policy)}
          onClose={() => setIsPermissionInfoOpen(false)}
        />
      )}

      {/* Data Controls Secondary Modals */}
      <DataControlsModals
        activeModal={activeDataControlModal}
        prefs={dataControlPrefs}
        sharedLinks={sharedLinks}
        conversations={conversations}
        onClose={() => setActiveDataControlModal(null)}
        onUpdatePrefs={setDataControlPrefs}
        onCreateShareLink={(conv) =>
          setSharedLinks((prev) => [createSharedLinkForConversation(conv), ...prev])
        }
        onRevokeShareLink={(id) =>
          setSharedLinks((prev) => revokeSharedLinkById(prev, id))
        }
        onConfirmArchiveAll={() => {
          onArchiveAllChats?.();
          showDataToast('Tüm aktif sohbetler Arşivlenmiş sohbetler bölümüne taşındı.');
        }}
        onConfirmDeleteAll={() => {
          onDeleteAllChats?.();
          setSharedLinks([]);
          showDataToast('Tüm sohbet geçmişi kalıcı olarak silindi.');
        }}
        onConfirmDeleteAdData={() => {
          setAdHistory([]);
          showDataToast('Reklam geçmişi temizlendi.');
        }}
        onOpenCookiePolicy={() => setIsCookiePolicyOpen(true)}
        onOpenSharingGuide={() => setIsSharingGuideOpen(true)}
      />

      {/* Dedicated Cookie Policy Reader Modal */}
      {isCookiePolicyOpen && (
        <CookiePolicyModal
          prefs={dataControlPrefs}
          onUpdatePrefs={setDataControlPrefs}
          onClose={() => setIsCookiePolicyOpen(false)}
        />
      )}

      {/* Dedicated Web Search Location Help Center Guide Modal */}
      {isLocationGuideOpen && (
        <WebSearchLocationGuideModal
          locationEnabled={dataControlPrefs.locationEnabled}
          onToggleLocation={() =>
            setDataControlPrefs((prev) => ({
              ...prev,
              locationEnabled: !prev.locationEnabled,
            }))
          }
          onClose={() => setIsLocationGuideOpen(false)}
        />
      )}

      {/* Dedicated Shared Links Help Center Guide Modal */}
      {isSharingGuideOpen && (
        <SharingGuideModal
          sharedLinks={sharedLinks}
          onRevokeShareLink={(id) =>
            setSharedLinks((prev) => revokeSharedLinkById(prev, id))
          }
          onClose={() => setIsSharingGuideOpen(false)}
        />
      )}
    </div>
  );
}
