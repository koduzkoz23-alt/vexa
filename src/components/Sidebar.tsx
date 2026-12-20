import { useEffect, useRef, useState } from 'react';
import {
  ArrowDownCircle,
  AtSign,
  Bug,
  CalendarCheck2,
  Check,
  ChevronDown,
  ChevronRight,
  CircleUserRound,
  FileText,
  FolderPlus,
  GripVertical,
  HelpCircle,
  Images,
  Info,
  LayoutGrid,
  LibraryBig,
  Lock,
  LogIn,
  LogOut,
  MapPin,
  PanelLeft,
  Pin,
  Search,
  Settings,
  SlidersHorizontal,
  Sparkles,
  SquarePen,
  Trash2,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import { sortConversationsWithPins } from '../lib/conversationActions.ts';
import {
  ACCOUNT_PROFILE_UPDATED_EVENT,
  loadAccountProfile,
  resolveEffectiveAccountDetails,
  type AccountProfile,
} from '../lib/accountSettings.ts';
import type { HelpResourceTopicId } from '../lib/helpMenuCatalog.ts';
import type { SettingsSectionId } from '../lib/settingsCatalog.ts';
import {
  getOverflowSidebarItems,
  getPinnedSidebarItems,
  isSidebarItemPinned,
  normalizeSidebarOrder,
  reorderSidebarTopItems,
  SIDEBAR_TOP_ITEM_META,
  toggleSidebarTopItem,
  type SidebarTopItemId,
  type SidebarVisibilityPrefs,
} from '../lib/sidebarPrefs.ts';
import {
  PUBLIC_PROFILE_UPDATED_EVENT,
  loadPublicProfile,
  type PublicProfileSettings,
} from '../lib/publicProfile.ts';
import { ProfileAvatar } from './ProfileAvatar.tsx';
import { PWAInstallButton } from './PWAInstallButton.tsx';
import { KaliLaunchButton } from './kali/KaliLaunchButton.tsx';
import { ProlexLaunchButton } from './legal/ProlexLaunchButton.tsx';
import type { Conversation, PlanTier } from '../types/chat.ts';

export type SidebarActiveNav =
  | 'chat'
  | 'images'
  | 'library'
  | 'plugins'
  | 'kali'
  | 'legal'
  | 'schedules'
  | 'maps'
  | 'profile'
  | 'more';

export interface CloudUserSummary {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
}

export interface SavedProject {
  id: string;
  name: string;
  createdAt?: number;
}

interface SidebarProps {
  conversations: Conversation[];
  activeId: string;
  activePlan: PlanTier;
  activeNav: SidebarActiveNav;
  visibilityPrefs: SidebarVisibilityPrefs;
  isOpenMobile: boolean;
  isCollapsedDesktop: boolean;
  cloudUser?: CloudUserSummary | null;
  authReady?: boolean;
  projects?: SavedProject[];
  onAddProject?: (name: string) => string | void;
  onDeleteProject?: (id: string) => void;
  onStartProjectChat?: (projectId: string) => void;
  onSignInGoogle?: () => void;
  onOpenAuthPortal?: () => void;
  onSignOutGoogle?: () => void;
  onCloseMobile: () => void;
  onCollapseDesktop: () => void;
  onNewChat: () => void;
  onSelectChat: (id: string) => void;
  onDeleteChat: (id: string) => void;
  onOpenSettings: () => void;
  onOpenSettingsSection?: (section: SettingsSectionId) => void;
  onOpenHelpTopic?: (topic: HelpResourceTopicId) => void;
  onOpenArchive: () => void;
  onOpenGallery: () => void;
  onOpenPlugins: () => void;
  onOpenKaliLinux?: () => void;
  onOpenProfile?: () => void;
  onOpenSchedules: () => void;
  onOpenCustomize: () => void;
  onUpdateVisibilityPrefs?: (next: SidebarVisibilityPrefs) => void;
  onOpenUpgrade: () => void;
  onExploreMap: () => void;
  onOpenProjectSettings?: (projectId: string) => void;
}

const EMBLEM_SRC = '/assets/aistudio/image_e9af828f.png';
const STORAGE_PROJECTS_KEY = 'vexa_projects_v1';

export function BrandEmblem({ sizeClass = 'h-7 w-7' }: { sizeClass?: string }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return (
      <div
        className={`${sizeClass} flex shrink-0 items-center justify-center rounded-full bg-cyan-600 text-[11px] font-semibold text-white`}
        aria-hidden="true"
      >
        V
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} shrink-0 overflow-hidden rounded-full border border-cyan-400/25 bg-[#060f1c]`}
    >
      <img
        src={EMBLEM_SRC}
        alt="Vexa logosu"
        onError={() => setImgFailed(true)}
        className="h-full w-full object-cover object-center translate-y-[34%] scale-[2.38]"
      />
    </div>
  );
}

const PLAN_LABELS: Record<PlanTier, string> = {
  free: 'Free',
  go: 'Go',
  plus: 'Plus',
  pro: 'Pro',
  business: 'Business',
};

export function Sidebar({
  conversations,
  activeId,
  activePlan,
  activeNav,
  visibilityPrefs,
  isOpenMobile,
  isCollapsedDesktop,
  cloudUser = null,
  authReady = true,
  projects: controlledProjects,
  onAddProject,
  onDeleteProject,
  onStartProjectChat,
  onSignInGoogle,
  onOpenAuthPortal,
  onSignOutGoogle,
  onCloseMobile,
  onCollapseDesktop,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  onOpenSettings,
  onOpenSettingsSection,
  onOpenHelpTopic,
  onOpenArchive,
  onOpenGallery,
  onOpenPlugins,
  onOpenKaliLinux,
  onOpenProfile,
  onOpenSchedules,
  onOpenCustomize,
  onUpdateVisibilityPrefs,
  onOpenUpgrade,
  onExploreMap,
  onOpenProjectSettings,
}: SidebarProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isRecentOpen, setIsRecentOpen] = useState(true);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [isCustomizingInline, setIsCustomizingInline] = useState(false);
  const [draggedItemId, setDraggedItemId] = useState<SidebarTopItemId | null>(null);
  const [dragOverItemId, setDragOverItemId] = useState<SidebarTopItemId | null>(null);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isHelpMenuOpen, setIsHelpMenuOpen] = useState(false);
  const [isAddingProject, setIsAddingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [accountProfile, setAccountProfile] = useState<AccountProfile>(
    loadAccountProfile
  );
  const [publicProfile, setPublicProfile] = useState<PublicProfileSettings>(
    loadPublicProfile
  );
  const [localProjects, setLocalProjects] = useState<SavedProject[]>(() => {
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

  const projects = controlledProjects ?? localProjects;

  const moreMenuRef = useRef<HTMLDivElement | null>(null);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setAvatarFailed(false);
  }, [cloudUser?.photoURL, publicProfile.customPhotoDataUrl]);

  useEffect(() => {
    const syncAccount = () => setAccountProfile(loadAccountProfile());
    const syncPublic = () => setPublicProfile(loadPublicProfile());
    window.addEventListener(ACCOUNT_PROFILE_UPDATED_EVENT, syncAccount);
    window.addEventListener(PUBLIC_PROFILE_UPDATED_EVENT, syncPublic);
    window.addEventListener('storage', syncAccount);
    window.addEventListener('storage', syncPublic);
    return () => {
      window.removeEventListener(ACCOUNT_PROFILE_UPDATED_EVENT, syncAccount);
      window.removeEventListener(PUBLIC_PROFILE_UPDATED_EVENT, syncPublic);
      window.removeEventListener('storage', syncAccount);
      window.removeEventListener('storage', syncPublic);
    };
  }, []);

  useEffect(() => {
    if (controlledProjects) return;
    try {
      localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(localProjects));
    } catch {
      // Ignore
    }
  }, [controlledProjects, localProjects]);

  useEffect(() => {
    if (!isMoreMenuOpen && !isProfileMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        isMoreMenuOpen &&
        moreMenuRef.current &&
        !moreMenuRef.current.contains(e.target as Node)
      ) {
        setIsMoreMenuOpen(false);
      }
      if (
        isProfileMenuOpen &&
        profileMenuRef.current &&
        !profileMenuRef.current.contains(e.target as Node)
      ) {
        setIsProfileMenuOpen(false);
        setIsHelpMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMoreMenuOpen(false);
        setIsProfileMenuOpen(false);
        setIsHelpMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isMoreMenuOpen, isProfileMenuOpen]);

  const normalizedQuery = searchQuery.trim().toLocaleLowerCase('tr-TR');
  const sortedConversations = sortConversationsWithPins(conversations);
  const visibleConversations = normalizedQuery
    ? sortedConversations.filter((c) =>
        c.title.toLocaleLowerCase('tr-TR').includes(normalizedQuery)
      )
    : sortedConversations;

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newProjectName.trim();
    if (!trimmed) return;
    if (onAddProject) {
      onAddProject(trimmed);
    } else {
      setLocalProjects((prev) => [
        { id: `proj-${Date.now()}`, name: trimmed.slice(0, 40) },
        ...prev,
      ]);
    }
    setNewProjectName('');
    setIsAddingProject(false);
  };

  const handleRemoveProject = (id: string) => {
    if (onDeleteProject) {
      onDeleteProject(id);
      return;
    }
    setLocalProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const navItemClass = (active: boolean) =>
    `flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 whitespace-nowrap ${
      active
        ? 'bg-[#212124] font-medium text-white'
        : 'text-zinc-200 hover:bg-white/[0.06] hover:text-white'
    }`;

  const renderTopItemIcon = (id: SidebarTopItemId) => {
    switch (id) {
      case 'schedules':
        return <CalendarCheck2 className="h-4 w-4 text-zinc-300 shrink-0" aria-hidden="true" />;
      case 'images':
        return <Images className="h-4 w-4 text-zinc-300 shrink-0" aria-hidden="true" />;
      case 'library':
        return <LibraryBig className="h-4 w-4 text-zinc-300 shrink-0" aria-hidden="true" />;
      case 'plugins':
        return <AtSign className="h-4 w-4 text-zinc-300 shrink-0" aria-hidden="true" />;
      case 'maps':
        return <MapPin className="h-4 w-4 text-zinc-300 shrink-0" aria-hidden="true" />;
    }
  };

  const handleOpenTopItem = (id: SidebarTopItemId) => {
    setIsMoreMenuOpen(false);
    switch (id) {
      case 'schedules':
        onOpenSchedules();
        break;
      case 'images':
        onOpenGallery();
        break;
      case 'library':
        onOpenArchive();
        break;
      case 'plugins':
        onOpenPlugins();
        break;
      case 'maps':
        onExploreMap();
        break;
    }
    onCloseMobile();
  };

  const isTopItemActive = (id: SidebarTopItemId) => activeNav === id;
  const pinnedTopItems = getPinnedSidebarItems(visibilityPrefs);
  const overflowTopItems = getOverflowSidebarItems(visibilityPrefs);
  const orderedAllTopItems = normalizeSidebarOrder(visibilityPrefs.itemOrder);
  const effectiveAccount = resolveEffectiveAccountDetails(accountProfile, cloudUser);

  const openSettingsSection = (section: SettingsSectionId) => {
    setIsHelpMenuOpen(false);
    setIsProfileMenuOpen(false);
    if (onOpenSettingsSection) {
      onOpenSettingsSection(section);
    } else {
      onOpenSettings();
    }
    onCloseMobile();
  };

  const openHelpTopic = (topic: HelpResourceTopicId) => {
    setIsHelpMenuOpen(false);
    setIsProfileMenuOpen(false);
    onOpenHelpTopic?.(topic);
    onCloseMobile();
  };

  const sidebarContent = (
    <aside
      aria-label="Sohbet menüsü"
      className="relative flex h-full w-[260px] flex-col border-r border-white/[0.08] bg-[#080809] pb-safe text-zinc-200 select-none"
    >
      {/* Top Bar: Brand + Search + Collapse */}
      <div className="flex items-center justify-between gap-2 px-3.5 pt-[max(0.875rem,env(safe-area-inset-top))] pb-2.5">
        <div className="flex items-center gap-2 pl-1 min-w-0">
          <BrandEmblem sizeClass="h-7 w-7" />
          <span className="font-display text-[17px] font-semibold tracking-tight text-white whitespace-nowrap shrink-0">
            Vexa
          </span>
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setIsSearchOpen((prev) => !prev);
              setSearchQuery('');
            }}
            aria-label="Sohbetlerde ara"
            aria-expanded={isSearchOpen}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
          >
            <Search className="h-[17px] w-[17px]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onCollapseDesktop}
            aria-label="Kenar çubuğunu gizle"
            className="hidden lg:flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
          >
            <PanelLeft className="h-[17px] w-[17px]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Menüyü kapat"
            className="lg:hidden flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
          >
            <X className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Inline Search Input */}
      {isSearchOpen && (
        <div className="px-3 pb-2">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Sohbet ara..."
            aria-label="Sohbet geçmişinde ara"
            autoFocus
            className="w-full rounded-lg border border-white/10 bg-[#141417] px-3 py-1.5 text-[13px] text-zinc-100 placeholder:text-zinc-500 focus:border-white/25 focus:outline-none"
          />
        </div>
      )}

      {/* Primary Sidebar Navigation */}
      <div className="px-2 space-y-0.5">
        <button
          type="button"
          onClick={() => {
            setIsMoreMenuOpen(false);
            onNewChat();
            onCloseMobile();
          }}
          className={navItemClass(
            activeNav === 'chat' &&
              !isMoreMenuOpen &&
              !(
                activeId &&
                conversations.some((c) => c.id === activeId && c.messages.length > 0)
              )
          )}
        >
          <SquarePen className="h-4 w-4 text-zinc-300 shrink-0" aria-hidden="true" />
          <span>Yeni sohbet</span>
        </button>

        {isCustomizingInline ? (
          <div
            role="region"
            aria-label="Kenar çubuğunu özelleştir"
            className="mt-1 rounded-xl border border-white/[0.08] bg-[#18181b] p-2 space-y-1 shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
          >
            <div className="flex items-center justify-between px-1.5 pb-1.5">
              <span className="text-[12px] font-medium text-zinc-400">
                Kenar çubuğunu özelleştir
              </span>
              <button
                type="button"
                onClick={() => setIsCustomizingInline(false)}
                className="rounded-md border border-sky-400/70 bg-sky-500/10 px-2 py-0.5 text-[12px] font-medium text-white hover:bg-sky-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 transition-colors"
              >
                Bitti
              </button>
            </div>

            <div className="space-y-0.5">
              {orderedAllTopItems.map((itemId, index) => {
                const meta = SIDEBAR_TOP_ITEM_META[itemId];
                const enabled = isSidebarItemPinned(visibilityPrefs, itemId);
                const isDragOver = dragOverItemId === itemId && draggedItemId !== itemId;
                return (
                  <div
                    key={itemId}
                    draggable
                    onDragStart={() => setDraggedItemId(itemId)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (dragOverItemId !== itemId) {
                        setDragOverItemId(itemId);
                      }
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (draggedItemId && draggedItemId !== itemId && onUpdateVisibilityPrefs) {
                        onUpdateVisibilityPrefs({
                          ...visibilityPrefs,
                          itemOrder: reorderSidebarTopItems(
                            orderedAllTopItems,
                            draggedItemId,
                            itemId
                          ),
                        });
                      }
                      setDraggedItemId(null);
                      setDragOverItemId(null);
                    }}
                    onDragEnd={() => {
                      setDraggedItemId(null);
                      setDragOverItemId(null);
                    }}
                    className={`flex items-center justify-between gap-2 rounded-lg px-1.5 py-1.5 transition-colors ${
                      isDragOver
                        ? 'bg-white/[0.12] ring-1 ring-sky-400/50'
                        : 'hover:bg-white/[0.05]'
                    }`}
                  >
                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      aria-label={`${meta.label} öğesini kenar çubuğunda göster`}
                      onClick={() => {
                        if (onUpdateVisibilityPrefs) {
                          onUpdateVisibilityPrefs(
                            toggleSidebarTopItem(visibilityPrefs, itemId)
                          );
                        }
                      }}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md"
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full transition-colors ${
                          enabled
                            ? 'bg-[#2b83f6] text-white'
                            : 'border border-zinc-500 bg-transparent text-transparent'
                        }`}
                      >
                        <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />
                      </span>
                      {renderTopItemIcon(itemId)}
                      <span className="truncate text-[13px] text-zinc-100">
                        {meta.label}
                      </span>
                    </button>

                    <button
                      type="button"
                      aria-label={`${meta.label} sırasını değiştir`}
                      title="Sürükleyerek veya ok tuşlarıyla sırala"
                      onKeyDown={(e) => {
                        if (!onUpdateVisibilityPrefs) return;
                        if (e.key === 'ArrowUp' && index > 0) {
                          e.preventDefault();
                          onUpdateVisibilityPrefs({
                            ...visibilityPrefs,
                            itemOrder: reorderSidebarTopItems(
                              orderedAllTopItems,
                              itemId,
                              orderedAllTopItems[index - 1]
                            ),
                          });
                        } else if (
                          e.key === 'ArrowDown' &&
                          index < orderedAllTopItems.length - 1
                        ) {
                          e.preventDefault();
                          onUpdateVisibilityPrefs({
                            ...visibilityPrefs,
                            itemOrder: reorderSidebarTopItems(
                              orderedAllTopItems,
                              itemId,
                              orderedAllTopItems[index + 1]
                            ),
                          });
                        }
                      }}
                      className="flex h-6 w-6 shrink-0 cursor-grab items-center justify-center rounded text-zinc-500 hover:bg-white/[0.08] hover:text-zinc-200 active:cursor-grabbing"
                    >
                      <GripVertical className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <>
            {pinnedTopItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleOpenTopItem(item.id)}
                className={navItemClass(isTopItemActive(item.id))}
              >
                {renderTopItemIcon(item.id)}
                <span>{item.label}</span>
              </button>
            ))}

            {/* Daha fazla + Floating Popover Menu */}
            <div ref={moreMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setIsMoreMenuOpen((prev) => !prev)}
                aria-expanded={isMoreMenuOpen}
                aria-haspopup="menu"
                className={navItemClass(
                  isMoreMenuOpen ||
                    activeNav === 'more' ||
                    overflowTopItems.some((item) => isTopItemActive(item.id))
                )}
              >
                <LayoutGrid className="h-4 w-4 text-zinc-300 shrink-0" aria-hidden="true" />
                <span>Daha fazla</span>
              </button>

              {isMoreMenuOpen && (
                <div
                  role="menu"
                  aria-label="Daha fazla seçenek"
                  className="absolute left-0 top-full mt-1.5 z-50 w-60 rounded-2xl border border-white/[0.1] bg-[#242427] p-1.5 shadow-[0_14px_40px_rgba(0,0,0,0.65)] lg:left-[256px] lg:top-[-12px] lg:mt-0"
                >
                  {overflowTopItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      role="menuitem"
                      onClick={() => handleOpenTopItem(item.id)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13.5px] transition-colors ${
                        isTopItemActive(item.id)
                          ? 'bg-white/[0.1] text-white font-medium'
                          : 'text-zinc-100 hover:bg-white/[0.08]'
                      }`}
                    >
                      {renderTopItemIcon(item.id)}
                      <span>{item.label}</span>
                    </button>
                  ))}

                  {overflowTopItems.length > 0 && (
                    <div className="my-1 border-t border-white/[0.08]" role="separator" />
                  )}

                  <KaliLaunchButton
                    variant="menu-item"
                    onAfterClick={() => {
                      setIsMoreMenuOpen(false);
                      onOpenKaliLinux?.();
                      onCloseMobile();
                    }}
                  />

                  <ProlexLaunchButton
                    variant="menu-item"
                    onAfterClick={() => {
                      setIsMoreMenuOpen(false);
                      onCloseMobile();
                    }}
                  />

                  <div className="my-1 border-t border-white/[0.08]" role="separator" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      if (onUpdateVisibilityPrefs) {
                        setIsCustomizingInline(true);
                      } else {
                        onOpenCustomize();
                      }
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13.5px] text-zinc-100 hover:bg-white/[0.08] transition-colors"
                  >
                    <SlidersHorizontal className="h-4 w-4 text-zinc-300 shrink-0" aria-hidden="true" />
                    <span>Kenar çubuğunu özelleştir</span>
                  </button>
                </div>
              )}
            </div>

            <PWAInstallButton variant="sidebar" />
          </>
        )}
      </div>

      {/* Scrollable Middle: Yakın zamanlılar + Projeler */}
      <div className="mt-5 flex-1 overflow-y-auto px-2 pb-4 space-y-5">
        {visibilityPrefs.showRecents && (
          <section aria-label="Yakın zamanlılar">
            <button
              type="button"
              onClick={() => setIsRecentOpen((prev) => !prev)}
              aria-expanded={isRecentOpen}
              className="flex w-full items-center gap-1 rounded-md px-2.5 py-1 text-left text-[12.5px] font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
            >
              <span>Yakın zamanlılar</span>
              {isRecentOpen ? (
                <ChevronDown className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
              )}
            </button>

            {isRecentOpen && (
              <nav aria-label="Sohbet geçmişi" className="mt-1 space-y-0.5">
                {visibleConversations.length === 0 ? (
                  <p className="px-2.5 py-1.5 text-[12.5px] text-zinc-500">
                    Eşleşen sohbet yok.
                  </p>
                ) : (
                  visibleConversations.map((conv) => {
                    const isActive = conv.id === activeId;
                    return (
                      <div
                        key={conv.id}
                        className={`group flex items-center rounded-lg transition-colors ${
                          isActive
                            ? 'bg-white/[0.08] text-white'
                            : 'text-zinc-300 hover:bg-white/[0.05] hover:text-white'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onSelectChat(conv.id);
                            onCloseMobile();
                          }}
                          className="flex min-w-0 flex-1 items-center gap-1.5 px-2.5 py-1.5 text-left text-[13.5px] leading-snug focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
                        >
                          {conv.pinned && (
                            <Pin className="h-3 w-3 shrink-0 text-sky-400" aria-hidden="true" />
                          )}
                          {conv.locked && (
                            <Lock className="h-3 w-3 shrink-0 text-amber-400" aria-hidden="true" />
                          )}
                          <span className="truncate">{conv.title}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteChat(conv.id)}
                          aria-label={`"${conv.title}" sohbetini sil`}
                          className="mr-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-zinc-500 opacity-70 lg:opacity-0 lg:group-hover:opacity-100 focus-visible:opacity-100 hover:bg-white/10 hover:text-rose-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-all"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    );
                  })
                )}
              </nav>
            )}
          </section>
        )}

        {visibilityPrefs.showProjects && (
          <section aria-label="Projeler">
            <div className="flex items-center justify-between px-2.5 py-1">
              <span className="text-[12.5px] font-medium text-zinc-400">
                Projeler
              </span>
              <button
                type="button"
                onClick={() => setIsAddingProject((prev) => !prev)}
                aria-label="Yeni proje ekle"
                className="flex h-6 w-6 items-center justify-center rounded-md text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-200 transition-colors"
              >
                <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {isAddingProject && (
              <form onSubmit={handleAddProject} className="mt-1 px-2">
                <input
                  type="text"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="Proje adı..."
                  aria-label="Yeni proje adı"
                  autoFocus
                  className="w-full rounded-lg border border-white/15 bg-[#141417] px-2.5 py-1.5 text-[12.5px] text-white placeholder:text-zinc-500 focus:border-white/30 focus:outline-none"
                />
              </form>
            )}

            {projects.length === 0 ? (
              <p className="mt-1 px-2.5 py-1 text-[13px] text-zinc-500">
                Proje yok
              </p>
            ) : (
              <div className="mt-1 space-y-1">
                {projects.map((proj) => {
                  const projectConvs = sortedConversations.filter(
                    (c) => c.projectId === proj.id && c.messages.length > 0
                  );
                  return (
                    <div key={proj.id} className="space-y-0.5">
                      <div className="group flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] text-zinc-300 hover:bg-white/[0.05] hover:text-white transition-colors">
                        <button
                          type="button"
                          onClick={() => {
                            if (onStartProjectChat) {
                              onStartProjectChat(proj.id);
                            } else {
                              onNewChat();
                            }
                            onCloseMobile();
                          }}
                          className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
                        >
                          <span className="truncate">{proj.name}</span>
                          {projectConvs.length > 0 && (
                            <span className="text-[11px] font-mono tabular-nums text-zinc-500">
                              {projectConvs.length}
                            </span>
                          )}
                        </button>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenProjectSettings?.(proj.id);
                              onCloseMobile();
                            }}
                            aria-label={`"${proj.name}" projesini yönet`}
                            title="Proje ayarları ve ortak hafıza"
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-zinc-500 opacity-0 group-hover:opacity-100 hover:text-white transition-opacity"
                          >
                            <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveProject(proj.id)}
                            aria-label={`"${proj.name}" projesini sil`}
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-zinc-500 opacity-0 group-hover:opacity-100 hover:text-rose-400 transition-opacity"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {projectConvs.slice(0, 3).map((pConv) => (
                        <button
                          key={pConv.id}
                          type="button"
                          onClick={() => {
                            onSelectChat(pConv.id);
                            onCloseMobile();
                          }}
                          className={`block w-full truncate rounded-md pl-5 pr-2.5 py-1 text-left text-[12px] transition-colors ${
                            pConv.id === activeId
                              ? 'bg-white/[0.07] text-white'
                              : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200'
                          }`}
                        >
                          {pConv.title}
                        </button>
                      ))}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>

      <ProlexLaunchButton
        variant="sidebar-footer"
        onAfterClick={() => {
          onCloseMobile();
        }}
      />

      <KaliLaunchButton
        variant="sidebar-footer"
        onAfterClick={() => {
          onOpenKaliLinux?.();
          onCloseMobile();
        }}
      />

      {/* Bottom Single-Row Footer (matches reference) */}
      <div
        ref={profileMenuRef}
        className="relative border-t border-white/[0.06] px-3 py-2.5 flex items-center justify-between gap-2"
      >
        {isProfileMenuOpen && (
          <div
            role="menu"
            aria-label="Hesap ve site menüsü"
            className="absolute bottom-[60px] left-2 right-2 z-30 rounded-2xl border border-white/[0.1] bg-[#212125] p-1.5 shadow-[0_18px_48px_rgba(0,0,0,0.72)]"
          >
            {/* Account Header Row */}
            <button
              type="button"
              role="menuitem"
              onClick={() => openSettingsSection('account')}
              className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left hover:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
            >
              {publicProfile.customPhotoDataUrl || (cloudUser?.photoURL && !avatarFailed) ? (
                <img
                  src={publicProfile.customPhotoDataUrl ?? cloudUser?.photoURL}
                  alt={effectiveAccount.fullName}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarFailed(true)}
                  className="h-8 w-8 shrink-0 rounded-full border border-white/10 object-cover"
                />
              ) : (
                <ProfileAvatar
                  fullName={effectiveAccount.fullName}
                  presetId={publicProfile.avatarPresetId}
                  sizeClass="h-8 w-8"
                  textSizeClass="text-[11px]"
                />
              )}
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13.5px] font-medium text-zinc-100 leading-tight">
                  {effectiveAccount.fullName}
                </div>
                <div className="truncate text-[11.5px] text-zinc-400 leading-tight mt-0.5">
                  {PLAN_LABELS[activePlan]}
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
            </button>

            <div className="my-1 border-t border-white/[0.08]" role="separator" />

            {/* Core Menu Group */}
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsHelpMenuOpen(false);
                setIsProfileMenuOpen(false);
                onOpenUpgrade();
                onCloseMobile();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13.5px] text-zinc-200 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
            >
              <Sparkles className="h-4 w-4 shrink-0 text-zinc-300" aria-hidden="true" />
              <span className="truncate">Planı yükselt</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => openSettingsSection('personalization')}
              className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13.5px] text-zinc-200 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
            >
              <SlidersHorizontal className="h-4 w-4 shrink-0 text-zinc-300" aria-hidden="true" />
              <span className="truncate">Kişiselleştirme</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsHelpMenuOpen(false);
                setIsProfileMenuOpen(false);
                if (onOpenProfile) {
                  onOpenProfile();
                  onCloseMobile();
                } else {
                  openSettingsSection('account');
                }
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13.5px] text-zinc-200 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
            >
              <CircleUserRound className="h-4 w-4 shrink-0 text-zinc-300" aria-hidden="true" />
              <span className="truncate">Profil</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => openSettingsSection('general')}
              className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13.5px] text-zinc-200 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
            >
              <Settings className="h-4 w-4 shrink-0 text-zinc-300" aria-hidden="true" />
              <span className="truncate">Ayarlar</span>
            </button>

            <div className="my-1 border-t border-white/[0.08]" role="separator" />

            {/* Help Submenu + Session Action */}
            <div className="relative">
              <button
                type="button"
                role="menuitem"
                aria-haspopup="menu"
                aria-expanded={isHelpMenuOpen}
                onClick={() => setIsHelpMenuOpen((prev) => !prev)}
                className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13.5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  isHelpMenuOpen
                    ? 'bg-white/[0.08] text-white'
                    : 'text-zinc-200 hover:bg-white/[0.08] hover:text-white'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <HelpCircle className="h-4 w-4 shrink-0 text-zinc-300" aria-hidden="true" />
                  <span className="truncate">Yardım</span>
                </span>
                <ChevronRight
                  className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${
                    isHelpMenuOpen ? 'max-lg:rotate-90' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {isHelpMenuOpen && (
                <div
                  role="menu"
                  aria-label="Yardım ve kaynaklar"
                  className="mt-1 space-y-0.5 rounded-xl border border-white/[0.08] bg-[#18181B] p-1.5 max-lg:max-h-[42vh] max-lg:overflow-y-auto lg:mt-0 lg:absolute lg:bottom-0 lg:left-full lg:ml-1.5 lg:w-[244px] lg:rounded-2xl lg:border-white/[0.1] lg:bg-[#212125] lg:shadow-[0_18px_48px_rgba(0,0,0,0.72)]"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => openHelpTopic('help-center')}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13.5px] text-zinc-200 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
                  >
                    <HelpCircle className="h-4 w-4 shrink-0 text-zinc-300" aria-hidden="true" />
                    <span className="truncate">Yardım merkezi</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => openHelpTopic('privacy-center')}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13.5px] text-zinc-200 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
                  >
                    <Lock className="h-4 w-4 shrink-0 text-zinc-300" aria-hidden="true" />
                    <span className="truncate">Gizlilik merkezi</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => openHelpTopic('release-notes')}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13.5px] text-zinc-200 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
                  >
                    <Wand2 className="h-4 w-4 shrink-0 text-zinc-300" aria-hidden="true" />
                    <span className="truncate">Sürüm notları</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => openHelpTopic('download-apps')}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13.5px] text-zinc-200 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
                  >
                    <ArrowDownCircle className="h-4 w-4 shrink-0 text-zinc-300" aria-hidden="true" />
                    <span className="truncate">Uygulamaları indir</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => openSettingsSection('keyboard')}
                    className="flex w-full items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13.5px] text-zinc-200 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Zap className="h-4 w-4 shrink-0 text-zinc-300" aria-hidden="true" />
                      <span className="truncate">Klavye kısayolları</span>
                    </span>
                    <span className="shrink-0 font-mono text-[11.5px] text-zinc-400">
                      Ctrl+/
                    </span>
                  </button>

                  <div className="my-1 border-t border-white/[0.08]" role="separator" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => openHelpTopic('terms')}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13.5px] text-zinc-200 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
                  >
                    <FileText className="h-4 w-4 shrink-0 text-zinc-300" aria-hidden="true" />
                    <span className="truncate">Hizmet Şartları</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => openHelpTopic('privacy-policy')}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13.5px] text-zinc-200 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
                  >
                    <Info className="h-4 w-4 shrink-0 text-zinc-300" aria-hidden="true" />
                    <span className="truncate">Gizlilik Politikası</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => openHelpTopic('report-bug')}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13.5px] text-zinc-200 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
                  >
                    <Bug className="h-4 w-4 shrink-0 text-zinc-300" aria-hidden="true" />
                    <span className="truncate">Hata bildir</span>
                  </button>
                </div>
              )}
            </div>

            {authReady && (onSignInGoogle || onSignOutGoogle) && (
              cloudUser ? (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsHelpMenuOpen(false);
                    setIsProfileMenuOpen(false);
                    onSignOutGoogle?.();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13.5px] text-zinc-200 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
                >
                  <LogOut className="h-4 w-4 shrink-0 text-zinc-300" aria-hidden="true" />
                  <span className="truncate">Oturumu kapat</span>
                </button>
              ) : (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsHelpMenuOpen(false);
                    setIsProfileMenuOpen(false);
                    if (onOpenAuthPortal) {
                      onOpenAuthPortal();
                    } else {
                      onSignInGoogle?.();
                    }
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13.5px] text-emerald-300 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
                >
                  <LogIn className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                  <span className="truncate">Oturum aç veya kaydol</span>
                </button>
              )
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() =>
            setIsProfileMenuOpen((prev) => {
              if (prev) setIsHelpMenuOpen(false);
              return !prev;
            })
          }
          aria-expanded={isProfileMenuOpen}
          aria-label="Vexa hesap ve site menüsü"
          className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-1.5 py-1 text-left hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
        >
          {publicProfile.customPhotoDataUrl || (cloudUser?.photoURL && !avatarFailed) ? (
            <img
              src={publicProfile.customPhotoDataUrl ?? cloudUser?.photoURL}
              alt={effectiveAccount.fullName}
              referrerPolicy="no-referrer"
              onError={() => setAvatarFailed(true)}
              className="h-8 w-8 shrink-0 rounded-full border border-white/10 object-cover"
            />
          ) : (
            <ProfileAvatar
              fullName={effectiveAccount.fullName}
              presetId={publicProfile.avatarPresetId}
              sizeClass="h-8 w-8"
              textSizeClass="text-[11px]"
            />
          )}
          <div className="min-w-0">
            <div className="truncate text-[13px] font-medium text-zinc-100 leading-tight">
              {effectiveAccount.fullName}
            </div>
            <div className="truncate text-[11.5px] text-zinc-400 leading-tight mt-0.5">
              {PLAN_LABELS[activePlan]}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenUpgrade();
            onCloseMobile();
          }}
          className="shrink-0 rounded-full border border-white/15 bg-transparent px-3 py-1 text-[12px] font-medium text-zinc-100 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap"
        >
          Yükselt
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {!isCollapsedDesktop && (
        <div className="hidden lg:block h-full shrink-0">{sidebarContent}</div>
      )}

      {isOpenMobile && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/80"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
