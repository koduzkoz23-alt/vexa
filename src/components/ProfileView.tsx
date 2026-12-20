import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AtSign,
  Check,
  ExternalLink,
  Globe,
  ImagePlus,
  Lock,
  Menu,
  PanelLeft,
  Pencil,
  Plus,
  Search,
  Share,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import { BUILTIN_PLUGINS, type PluginItem } from '../data/pluginsCatalog.ts';
import {
  ACCOUNT_PROFILE_UPDATED_EVENT,
  loadAccountProfile,
  normalizeUsernameInput,
  resolveEffectiveAccountDetails,
  saveAccountProfile,
  validateFullName,
  validateUsername,
  type AccountProfile,
} from '../lib/accountSettings.ts';
import {
  PLUGIN_CONNECTIONS_UPDATED_EVENT,
  loadConnectedPluginIds,
  loadCustomPlugins,
  loadCustomSkills,
  loadPluginAccountConnections,
  type PluginAccountConnection,
} from '../lib/pluginsStorage.ts';
import {
  AVATAR_PRESETS,
  PUBLIC_PROFILE_UPDATED_EVENT,
  computeProfileInsights,
  computeProfileTokenAnalytics,
  formatCompactTokens,
  loadPublicProfile,
  savePublicProfile,
  validateShowcaseSite,
  type AvatarPresetId,
  type PublicProfileSettings,
  type ShowcaseSiteItem,
  type TokenChartMode,
} from '../lib/publicProfile.ts';
import type { Conversation, PlanTier, ThinkingMode } from '../types/chat.ts';
import { PluginLogo } from './PluginLogo.tsx';
import { ProfileAvatar } from './ProfileAvatar.tsx';
import { ProfileShareModal } from './ProfileShareModal.tsx';
import { KaliLaunchButton } from './kali/KaliLaunchButton.tsx';
import { ProlexLaunchButton } from './legal/ProlexLaunchButton.tsx';
import type { CloudUserSummary } from './Sidebar.tsx';

interface ProfileViewProps {
  conversations: Conversation[];
  activePlan: PlanTier;
  thinkingMode: ThinkingMode;
  cloudUser?: CloudUserSummary | null;
  isSidebarCollapsedDesktop: boolean;
  onOpenMobileSidebar: () => void;
  onToggleDesktopSidebar: () => void;
  onOpenUpgrade: () => void;
  onOpenPlugins: () => void;
}

const HEATMAP_LEVEL_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-[#222226]',
  1: 'bg-[#0F4C81]',
  2: 'bg-[#1D6FA5]',
  3: 'bg-[#2B8FE0]',
  4: 'bg-[#58B4FF]',
};

const MAX_PHOTO_BYTES = 1_200_000;

export function ProfileView({
  conversations,
  activePlan,
  thinkingMode,
  cloudUser = null,
  isSidebarCollapsedDesktop,
  onOpenMobileSidebar,
  onToggleDesktopSidebar,
  onOpenUpgrade,
  onOpenPlugins,
}: ProfileViewProps) {
  const [accountProfile, setAccountProfile] = useState<AccountProfile>(loadAccountProfile);
  const [publicProfile, setPublicProfile] = useState<PublicProfileSettings>(loadPublicProfile);
  const [connectedIds, setConnectedIds] = useState<string[]>(loadConnectedPluginIds);
  const [pluginAccounts, setPluginAccounts] = useState<
    Record<string, PluginAccountConnection>
  >(loadPluginAccountConnections);
  const [customPlugins] = useState<PluginItem[]>(loadCustomPlugins);
  const [customSkillsCount, setCustomSkillsCount] = useState<number>(
    () => loadCustomSkills().length
  );

  const [chartMode, setChartMode] = useState<TokenChartMode>('daily');
  const [hoveredCell, setHoveredCell] = useState<{
    label: string;
    value: number;
  } | null>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Edit draft state
  const [draftName, setDraftName] = useState('');
  const [draftUsername, setDraftUsername] = useState('');
  const [draftBio, setDraftBio] = useState('');
  const [draftPresetId, setDraftPresetId] = useState<AvatarPresetId>('teal');
  const [draftPhotoUrl, setDraftPhotoUrl] = useState<string | undefined>(undefined);
  const [draftShowStats, setDraftShowStats] = useState(true);
  const [draftShowGraph, setDraftShowGraph] = useState(true);
  const [draftShowPlugins, setDraftShowPlugins] = useState(true);
  const [draftShowInsights, setDraftShowInsights] = useState(true);
  const [editError, setEditError] = useState<string | null>(null);
  const [saveToast, setSaveToast] = useState<string | null>(null);

  // Showcase site inline creation (available on upgraded plans)
  const [isAddingSite, setIsAddingSite] = useState(false);
  const [siteTitle, setSiteTitle] = useState('');
  const [siteUrl, setSiteUrl] = useState('');
  const [siteDesc, setSiteDesc] = useState('');
  const [siteError, setSiteError] = useState<string | null>(null);

  const searchRef = useRef<HTMLDivElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const syncAccount = () => setAccountProfile(loadAccountProfile());
    const syncPublic = () => setPublicProfile(loadPublicProfile());
    const syncPlugins = () => {
      setConnectedIds(loadConnectedPluginIds());
      setPluginAccounts(loadPluginAccountConnections());
      setCustomSkillsCount(loadCustomSkills().length);
    };

    window.addEventListener(ACCOUNT_PROFILE_UPDATED_EVENT, syncAccount);
    window.addEventListener(PUBLIC_PROFILE_UPDATED_EVENT, syncPublic);
    window.addEventListener(PLUGIN_CONNECTIONS_UPDATED_EVENT, syncPlugins);
    window.addEventListener('storage', syncAccount);
    window.addEventListener('storage', syncPublic);
    window.addEventListener('storage', syncPlugins);

    return () => {
      window.removeEventListener(ACCOUNT_PROFILE_UPDATED_EVENT, syncAccount);
      window.removeEventListener(PUBLIC_PROFILE_UPDATED_EVENT, syncPublic);
      window.removeEventListener(PLUGIN_CONNECTIONS_UPDATED_EVENT, syncPlugins);
      window.removeEventListener('storage', syncAccount);
      window.removeEventListener('storage', syncPublic);
      window.removeEventListener('storage', syncPlugins);
    };
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (isSearchOpen && searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [isSearchOpen]);

  const effective = useMemo(
    () => resolveEffectiveAccountDetails(accountProfile, cloudUser),
    [accountProfile, cloudUser]
  );

  const displayedPhotoUrl = isEditing
    ? draftPhotoUrl ?? cloudUser?.photoURL
    : publicProfile.customPhotoDataUrl ?? cloudUser?.photoURL;

  const displayedName = isEditing ? draftName || effective.fullName : effective.fullName;
  const displayedUsername = isEditing
    ? draftUsername || effective.username
    : effective.username;
  const displayedPreset = isEditing ? draftPresetId : publicProfile.avatarPresetId;

  const analytics = useMemo(
    () => computeProfileTokenAnalytics(conversations, chartMode),
    [conversations, chartMode]
  );

  const insights = useMemo(
    () =>
      computeProfileInsights({
        conversations,
        connectedPluginCount: connectedIds.length,
        customSkillCount: customSkillsCount,
        thinkingMode,
      }),
    [conversations, connectedIds.length, customSkillsCount, thinkingMode]
  );

  const connectedPlugins = useMemo(() => {
    const all = [...customPlugins, ...BUILTIN_PLUGINS];
    const idSet = new Set(connectedIds);
    return all.filter((plugin) => idSet.has(plugin.id));
  }, [customPlugins, connectedIds]);

  const enterEditMode = () => {
    setDraftName(effective.fullName);
    setDraftUsername(effective.username);
    setDraftBio(publicProfile.bio);
    setDraftPresetId(publicProfile.avatarPresetId);
    setDraftPhotoUrl(publicProfile.customPhotoDataUrl);
    setDraftShowStats(publicProfile.showUsageStats);
    setDraftShowGraph(publicProfile.showActivityGraph);
    setDraftShowPlugins(publicProfile.showTopPlugins);
    setDraftShowInsights(publicProfile.showInsights);
    setEditError(null);
    setIsEditing(true);
    setIsSearchOpen(false);
  };

  const handleSaveEdit = () => {
    const nameCheck = validateFullName(draftName);
    if (!nameCheck.ok) {
      setEditError(nameCheck.error ?? 'Geçerli bir ad girin.');
      return;
    }
    const usernameCheck = validateUsername(draftUsername);
    if (!usernameCheck.ok) {
      setEditError(usernameCheck.error ?? 'Geçerli bir kullanıcı adı girin.');
      return;
    }

    const updatedAccount = saveAccountProfile({
      ...accountProfile,
      fullName: nameCheck.value,
      customNameSet: true,
      username: usernameCheck.value,
      customUsernameSet: true,
    });
    setAccountProfile(updatedAccount);

    const updatedPublic = savePublicProfile({
      ...publicProfile,
      bio: draftBio.trim().slice(0, 200),
      avatarPresetId: draftPresetId,
      customPhotoDataUrl: draftPhotoUrl,
      showUsageStats: draftShowStats,
      showActivityGraph: draftShowGraph,
      showTopPlugins: draftShowPlugins,
      showInsights: draftShowInsights,
    });
    setPublicProfile(updatedPublic);

    setEditError(null);
    setIsEditing(false);
    setSaveToast('Profil değişiklikleri kaydedildi.');
    window.setTimeout(() => setSaveToast(null), 2200);
  };

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setEditError('Lütfen bir görsel dosyası seçin (PNG, JPG, WebP).');
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setEditError('Görsel boyutu en fazla 1,2 MB olabilir.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraftPhotoUrl(reader.result);
        setEditError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleTogglePublic = (nextPublic: boolean) => {
    const next = savePublicProfile({ ...publicProfile, isPublic: nextPublic });
    setPublicProfile(next);
  };

  const handleAddShowcaseSite = (e: FormEvent) => {
    e.preventDefault();
    const check = validateShowcaseSite(siteTitle, siteUrl);
    if (!check.ok) {
      setSiteError(check.error ?? 'Geçerli bir site bilgisi girin.');
      return;
    }
    const nextItem: ShowcaseSiteItem = {
      id: `site-${Date.now()}`,
      title: check.title,
      url: check.url,
      description: siteDesc.trim().slice(0, 120),
    };
    const next = savePublicProfile({
      ...publicProfile,
      showcaseSites: [nextItem, ...publicProfile.showcaseSites].slice(0, 6),
    });
    setPublicProfile(next);
    setSiteTitle('');
    setSiteUrl('');
    setSiteDesc('');
    setSiteError(null);
    setIsAddingSite(false);
  };

  const handleRemoveShowcaseSite = (id: string) => {
    const next = savePublicProfile({
      ...publicProfile,
      showcaseSites: publicProfile.showcaseSites.filter((item) => item.id !== id),
    });
    setPublicProfile(next);
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim().replace(/^@+/, '');
    if (!trimmed) return;
    const isSelf =
      trimmed.toLocaleLowerCase('tr-TR') === effective.username.toLocaleLowerCase('tr-TR') ||
      trimmed.toLocaleLowerCase('tr-TR') === effective.fullName.toLocaleLowerCase('tr-TR');

    const record = {
      username: isSelf ? effective.username : normalizeUsernameInput(trimmed) || trimmed.toLowerCase(),
      displayName: isSelf ? effective.fullName : trimmed,
      searchedAt: new Date().toISOString(),
    };
    const deduped = publicProfile.recentPeopleSearches.filter(
      (item) => item.username !== record.username
    );
    const next = savePublicProfile({
      ...publicProfile,
      recentPeopleSearches: [record, ...deduped].slice(0, 6),
    });
    setPublicProfile(next);
  };

  const handleRemoveRecentSearch = (username: string) => {
    const next = savePublicProfile({
      ...publicProfile,
      recentPeopleSearches: publicProfile.recentPeopleSearches.filter(
        (item) => item.username !== username
      ),
    });
    setPublicProfile(next);
  };

  const filteredRecentSearches = useMemo(() => {
    const q = searchQuery.trim().replace(/^@+/, '').toLocaleLowerCase('tr-TR');
    if (!q) return publicProfile.recentPeopleSearches;
    return publicProfile.recentPeopleSearches.filter(
      (item) =>
        item.username.toLocaleLowerCase('tr-TR').includes(q) ||
        item.displayName.toLocaleLowerCase('tr-TR').includes(q)
    );
  }, [publicProfile.recentPeopleSearches, searchQuery]);

  const showStats = isEditing ? draftShowStats : publicProfile.showUsageStats;
  const showGraph = isEditing ? draftShowGraph : publicProfile.showActivityGraph;
  const showPlugins = isEditing ? draftShowPlugins : publicProfile.showTopPlugins;
  const showInsights = isEditing ? draftShowInsights : publicProfile.showInsights;

  const isPaidPlan = activePlan !== 'free';

  return (
    <div className="relative flex min-w-0 flex-1 h-full bg-black text-zinc-100 overflow-hidden">
      {/* Main Profile Canvas */}
      <main className="flex min-w-0 flex-1 flex-col h-full overflow-hidden">
        {/* Top Bar (hidden controls on right while Edit panel is active) */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={onOpenMobileSidebar}
              aria-label="Menüyü aç"
              className="lg:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/[0.07] hover:text-white transition-colors"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            {isSidebarCollapsedDesktop && (
              <button
                type="button"
                onClick={onToggleDesktopSidebar}
                aria-label="Kenar çubuğunu göster"
                className="hidden lg:flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.07] hover:text-white transition-colors"
              >
                <PanelLeft className="h-[18px] w-[18px]" aria-hidden="true" />
              </button>
            )}

            {/* People Search Input + Popover (matching reference Image 4) */}
            {!isEditing && (
              <div ref={searchRef} className="relative">
                <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                  <Search
                    className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-zinc-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onFocus={() => setIsSearchOpen(true)}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setIsSearchOpen(true);
                    }}
                    placeholder="Kişi ara"
                    aria-label="Kişi ara"
                    className="h-8.5 w-40 sm:w-56 rounded-full border border-white/15 bg-[#0D0D10] pl-8.5 pr-3 text-[12.5px] text-zinc-100 placeholder:text-zinc-400 focus:border-white/30 focus:outline-none"
                  />
                </form>

                {isSearchOpen && (
                  <div
                    role="dialog"
                    aria-label="Kişi arama"
                    className="absolute left-0 top-10 z-40 w-72 rounded-2xl border border-white/10 bg-[#1B1B1E] p-3 shadow-[0_18px_48px_rgba(0,0,0,0.75)]"
                  >
                    <p className="px-2 pb-2.5 text-[12px] text-zinc-400 border-b border-white/[0.08]">
                      Ada veya kullanıcı adına göre ara
                    </p>

                    {filteredRecentSearches.length > 0 && (
                      <div className="pt-2.5">
                        <div className="px-2 pb-1 text-[11px] font-medium text-zinc-500">
                          Yakın zamanlı
                        </div>
                        <div className="space-y-0.5">
                          {filteredRecentSearches.map((item) => (
                            <div
                              key={item.username}
                              className="group flex items-center justify-between gap-2 rounded-xl px-2 py-2 hover:bg-white/[0.06] transition-colors"
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setSearchQuery(`@${item.username}`);
                                  setIsSearchOpen(false);
                                }}
                                className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                              >
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-zinc-300">
                                  <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
                                </span>
                                <div className="min-w-0">
                                  <div className="truncate text-[12.5px] font-medium text-zinc-100">
                                    {item.displayName}
                                  </div>
                                  <div className="truncate text-[11px] text-zinc-400">
                                    @{item.username}
                                  </div>
                                </div>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveRecentSearch(item.username)}
                                aria-label={`${item.displayName} aramasını kaldır`}
                                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-zinc-500 opacity-0 group-hover:opacity-100 hover:bg-white/10 hover:text-zinc-200 transition-all"
                              >
                                <X className="h-3 w-3" aria-hidden="true" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Match current profile quick jump */}
                    {searchQuery.trim() &&
                      (effective.fullName
                        .toLocaleLowerCase('tr-TR')
                        .includes(searchQuery.trim().replace(/^@+/, '').toLocaleLowerCase('tr-TR')) ||
                        effective.username
                          .toLocaleLowerCase('tr-TR')
                          .includes(searchQuery.trim().replace(/^@+/, '').toLocaleLowerCase('tr-TR'))) && (
                        <button
                          type="button"
                          onClick={() => setIsSearchOpen(false)}
                          className="mt-2 flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left hover:bg-white/[0.06] transition-colors"
                        >
                          <ProfileAvatar
                            fullName={effective.fullName}
                            presetId={publicProfile.avatarPresetId}
                            photoUrl={publicProfile.customPhotoDataUrl ?? cloudUser?.photoURL}
                            sizeClass="h-7 w-7"
                            textSizeClass="text-[10.5px]"
                          />
                          <div className="min-w-0">
                            <div className="truncate text-[12.5px] font-medium text-white">
                              {effective.fullName} (Sen)
                            </div>
                            <div className="truncate text-[11px] text-zinc-400">
                              @{effective.username}
                            </div>
                          </div>
                        </button>
                      )}

                    {/* Discoverability CTA (matching reference Image 4) */}
                    <button
                      type="button"
                      onClick={() => {
                        setIsSearchOpen(false);
                        setIsShareOpen(true);
                      }}
                      className="mt-2.5 flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-white/[0.06] transition-colors"
                    >
                      <div className="relative shrink-0">
                        <ProfileAvatar
                          fullName={effective.fullName}
                          presetId={publicProfile.avatarPresetId}
                          photoUrl={publicProfile.customPhotoDataUrl ?? cloudUser?.photoURL}
                          sizeClass="h-8 w-8"
                          textSizeClass="text-[11px]"
                        />
                        <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#1B1B1E] ring-1 ring-black">
                          <Globe className="h-2.5 w-2.5 text-[#0A84FF]" aria-hidden="true" />
                        </span>
                      </div>
                      <div className="min-w-0">
                        <div className="text-[12.5px] font-medium text-zinc-100">
                          Başkaları da seni bulabilsin
                        </div>
                        <div className="text-[11.5px] text-zinc-400">
                          Profilini istediğin herkesle paylaş
                        </div>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Action Controls (View Mode) */}
          {!isEditing && (
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={enterEditMode}
                className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium text-zinc-200 hover:bg-white/[0.08] hover:text-white transition-colors whitespace-nowrap"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Düzenle</span>
              </button>

              <button
                type="button"
                onClick={() => handleTogglePublic(!publicProfile.isPublic)}
                title="Profil görünürlüğünü değiştir"
                className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium text-zinc-200 hover:bg-white/[0.08] hover:text-white transition-colors whitespace-nowrap"
              >
                {publicProfile.isPublic ? (
                  <>
                    <Globe className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    <span>Herkese açık</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                    <span>Gizli</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsShareOpen(true)}
                className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium text-zinc-200 hover:bg-white/[0.08] hover:text-white transition-colors whitespace-nowrap"
              >
                <Share className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Paylaş</span>
              </button>

              <ProlexLaunchButton variant="header" />
              <KaliLaunchButton variant="header" />
            </div>
          )}
        </header>

        {/* Scrollable Profile Content */}
        <div className="flex-1 overflow-y-auto px-4 pb-20 sm:px-8">
          <div className="mx-auto w-full max-w-[700px] pt-6">
            {saveToast && (
              <div
                role="status"
                className="mb-4 flex items-center justify-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-4 py-1.5 text-[12.5px] text-emerald-300"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{saveToast}</span>
              </div>
            )}

            {/* Avatar, Name, Username, Bio */}
            <div className="flex flex-col items-center text-center">
              <ProfileAvatar
                fullName={displayedName}
                presetId={displayedPreset}
                photoUrl={displayedPhotoUrl}
                sizeClass="h-[88px] w-[88px]"
                textSizeClass="text-[30px]"
              />

              <h1 className="mt-4 font-display text-[20px] font-semibold tracking-tight text-white">
                {displayedName}
              </h1>
              <p className="mt-1 text-[13px] text-zinc-400">@{displayedUsername}</p>

              {isEditing ? (
                <div className="mt-4 w-full max-w-[260px]">
                  <input
                    type="text"
                    value={draftBio}
                    maxLength={200}
                    onChange={(e) => setDraftBio(e.target.value)}
                    placeholder="Kendin hakkında birkaç şey"
                    aria-label="Biyografi"
                    className="h-9 w-full rounded-lg border border-white/15 bg-[#2A2A2E] px-3 text-center text-[13px] text-white placeholder:text-zinc-400 focus:border-[#0A84FF] focus:outline-none"
                  />
                </div>
              ) : (
                publicProfile.bio && (
                  <p className="mt-3 max-w-md text-[13px] leading-relaxed text-zinc-300">
                    {publicProfile.bio}
                  </p>
                )
              )}
            </div>

            {/* 4-Column Stats Bar */}
            {(showStats || isEditing) && (
              <section
                aria-label="Kullanım istatistikleri"
                className={`mt-8 rounded-2xl border border-white/[0.08] bg-[#0B0B0D] px-2 py-4 transition-opacity ${
                  !showStats ? 'opacity-40' : ''
                }`}
              >
                <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08]">
                  <div className="px-3 py-1.5 text-center">
                    <div className="text-[14px] font-semibold text-white">
                      {formatCompactTokens(analytics.totalTokens)}
                    </div>
                    <div className="mt-1 text-[11.5px] text-zinc-400">
                      Toplam token kullanımı
                    </div>
                  </div>
                  <div className="px-3 py-1.5 text-center">
                    <div className="text-[14px] font-semibold text-white">
                      {formatCompactTokens(analytics.peakDailyTokens)}
                    </div>
                    <div className="mt-1 text-[11.5px] text-zinc-400">
                      En yüksek token sayısı
                    </div>
                  </div>
                  <div className="px-3 py-1.5 text-center">
                    <div className="text-[14px] font-semibold text-white">
                      {analytics.longestStreakDays} gün
                    </div>
                    <div className="mt-1 text-[11.5px] text-zinc-400">
                      En uzun seri
                    </div>
                  </div>
                  <div className="px-3 py-1.5 text-center">
                    <div className="text-[14px] font-semibold text-white">
                      {analytics.currentStreakDays} gün
                    </div>
                    <div className="mt-1 text-[11.5px] text-zinc-400">
                      Mevcut seri
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Vitrin Section */}
            <section className="mt-10" aria-label="Vitrin">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-[13.5px] font-semibold text-white">Vitrin</h2>
                {isPaidPlan && !isAddingSite && (
                  <button
                    type="button"
                    onClick={() => {
                      setSiteError(null);
                      setIsAddingSite(true);
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1 text-[12px] font-medium text-zinc-200 hover:bg-white/[0.08] transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Site ekle</span>
                  </button>
                )}
              </div>

              {isAddingSite && isPaidPlan && (
                <form
                  onSubmit={handleAddShowcaseSite}
                  className="mt-3 rounded-2xl border border-white/10 bg-[#141417] p-4 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={siteTitle}
                      onChange={(e) => setSiteTitle(e.target.value)}
                      placeholder="Proje veya site adı"
                      className="h-9 rounded-xl border border-white/15 bg-[#0D0D10] px-3 text-[13px] text-white placeholder:text-zinc-500 focus:border-white/30 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={siteUrl}
                      onChange={(e) => setSiteUrl(e.target.value)}
                      placeholder="https://ornek.com"
                      className="h-9 rounded-xl border border-white/15 bg-[#0D0D10] px-3 text-[13px] text-white placeholder:text-zinc-500 focus:border-white/30 focus:outline-none"
                    />
                  </div>
                  <input
                    type="text"
                    value={siteDesc}
                    onChange={(e) => setSiteDesc(e.target.value)}
                    placeholder="Kısa açıklama (isteğe bağlı)"
                    className="h-9 w-full rounded-xl border border-white/15 bg-[#0D0D10] px-3 text-[13px] text-white placeholder:text-zinc-500 focus:border-white/30 focus:outline-none"
                  />
                  {siteError && (
                    <p className="text-[12px] text-rose-400" role="alert">
                      {siteError}
                    </p>
                  )}
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingSite(false)}
                      className="rounded-full border border-white/15 px-3.5 py-1.5 text-[12px] text-zinc-300 hover:bg-white/[0.08]"
                    >
                      İptal
                    </button>
                    <button
                      type="submit"
                      className="rounded-full bg-white px-4 py-1.5 text-[12px] font-semibold text-black hover:bg-zinc-200"
                    >
                      Kaydet
                    </button>
                  </div>
                </form>
              )}

              {publicProfile.showcaseSites.length > 0 && isPaidPlan ? (
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {publicProfile.showcaseSites.map((site) => (
                    <div
                      key={site.id}
                      className="flex items-start justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#141417] p-4"
                    >
                      <a
                        href={site.url}
                        target="_blank"
                        rel="noreferrer"
                        className="min-w-0 flex-1 group"
                      >
                        <div className="flex items-center gap-1.5 text-[13.5px] font-medium text-white group-hover:text-blue-400 transition-colors">
                          <span className="truncate">{site.title}</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
                        </div>
                        <div className="mt-0.5 truncate text-[12px] text-zinc-400">
                          {site.description || site.url}
                        </div>
                      </a>
                      <button
                        type="button"
                        onClick={() => handleRemoveShowcaseSite(site.id)}
                        aria-label={`${site.title} sitesini kaldır`}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-zinc-500 hover:bg-white/10 hover:text-rose-400 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-3 flex flex-col items-center justify-center rounded-[22px] border border-white/[0.06] bg-[#2D2D30]/85 px-6 py-12 text-center">
                  {/* Stylized stacked cards icon matching reference Image 1 */}
                  <div className="relative flex h-16 w-40 items-center justify-center" aria-hidden="true">
                    <div className="absolute left-3 h-11 w-14 -rotate-6 rounded-xl bg-[#222225] border border-white/[0.06]" />
                    <div className="absolute right-3 h-11 w-14 rotate-6 rounded-xl bg-[#222225] border border-white/[0.06]" />
                    <div className="relative z-10 flex h-14 w-20 flex-col items-center justify-center rounded-xl border border-white/10 bg-[#1B1B1E] shadow-lg">
                      <Globe className="h-5 w-5 text-[#2B9BF4]" />
                      <span className="mt-0.5 text-[9px] font-medium tracking-wider text-zinc-400">
                        www
                      </span>
                    </div>
                  </div>

                  <p className="mt-5 text-[12.5px] text-zinc-300">
                    Profilinde siteleri öne çıkar
                  </p>

                  {isPaidPlan ? (
                    <button
                      type="button"
                      onClick={() => setIsAddingSite(true)}
                      className="mt-3.5 inline-flex h-8.5 items-center justify-center rounded-full border border-white/20 bg-white/[0.06] px-4 text-[12.5px] font-medium text-white hover:bg-white/[0.12] transition-colors"
                    >
                      İlk siteni ekle
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onOpenUpgrade}
                      className="mt-3.5 inline-flex h-8.5 items-center justify-center rounded-full border border-white/15 bg-[#1B1B1E] px-4 text-[12.5px] font-medium text-zinc-100 hover:bg-white/[0.1] transition-colors"
                    >
                      Vitrinini düzenlemek için planını yükselt
                    </button>
                  )}
                </div>
              )}
            </section>

            {/* Token Kullanımı Dot Heatmap Section */}
            {(showGraph || isEditing) && (
              <section
                className={`mt-11 transition-opacity ${!showGraph ? 'opacity-40' : ''}`}
                aria-label="Token kullanımı"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <h2 className="text-[13.5px] font-semibold text-white">
                      Token kullanımı
                    </h2>
                    {hoveredCell && (
                      <span className="text-[11.5px] text-zinc-400">
                        {hoveredCell.label}:{' '}
                        <span className="font-medium text-zinc-200">
                          {formatCompactTokens(hoveredCell.value)} token
                        </span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-[12px]">
                    {(
                      [
                        { id: 'daily', label: 'Günlük' },
                        { id: 'weekly', label: 'Haftalık' },
                        { id: 'cumulative', label: 'Kümülatif' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setChartMode(tab.id)}
                        className={`transition-colors ${
                          chartMode === tab.id
                            ? 'font-semibold text-white'
                            : 'text-zinc-500 hover:text-zinc-300'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 7 x 52 Dot Grid */}
                <div className="mt-4 overflow-x-auto pb-1">
                  <div className="inline-block min-w-full">
                    <div className="flex gap-[3px]" role="img" aria-label="Token etkinliği grafiği">
                      {analytics.weeks.map((week, wIdx) => (
                        <div key={wIdx} className="flex flex-col gap-[3px]">
                          {week.map((cell) => (
                            <span
                              key={cell.dateKey}
                              onMouseEnter={() =>
                                setHoveredCell({
                                  label: cell.label,
                                  value: cell.displayValue,
                                })
                              }
                              onMouseLeave={() => setHoveredCell(null)}
                              title={`${cell.label} — ${formatCompactTokens(cell.displayValue)} token`}
                              className={`h-[9px] w-[9px] rounded-full transition-colors ${
                                HEATMAP_LEVEL_CLASSES[cell.level]
                              }`}
                            />
                          ))}
                        </div>
                      ))}
                    </div>

                    {/* Month Labels */}
                    <div className="relative mt-2.5 flex justify-between text-[11px] text-zinc-500 px-0.5">
                      {analytics.monthLabels.slice(-12).map((m, idx) => (
                        <span key={`${m.label}-${idx}`}>{m.label}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* En İyi Eklentiler Section */}
            {(showPlugins || isEditing) && (
              <section
                className={`mt-10 transition-opacity ${!showPlugins ? 'opacity-40' : ''}`}
                aria-label="En iyi eklentiler"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[13.5px] font-semibold text-white">
                    En iyi eklentiler
                  </h2>
                  {connectedPlugins.length > 0 && (
                    <button
                      type="button"
                      onClick={onOpenPlugins}
                      className="text-[12px] text-zinc-400 hover:text-white transition-colors"
                    >
                      Tümünü gör
                    </button>
                  )}
                </div>

                {connectedPlugins.length === 0 ? (
                  <div className="mt-3 flex flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-[#0B0B0D] px-6 py-8 text-center">
                    <AtSign className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                    <p className="mt-2.5 text-[12.5px] text-zinc-400">
                      Henüz kullanılan eklenti yok{' '}
                      <button
                        type="button"
                        onClick={onOpenPlugins}
                        className="font-medium text-zinc-200 underline underline-offset-2 hover:text-white"
                      >
                        Göz at
                      </button>
                    </p>
                  </div>
                ) : (
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {connectedPlugins.slice(0, 6).map((plugin) => {
                      const acct = pluginAccounts[plugin.id];
                      return (
                        <button
                          key={plugin.id}
                          type="button"
                          onClick={onOpenPlugins}
                          className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-[#0B0B0D] px-3.5 py-3 text-left hover:bg-white/[0.04] transition-colors"
                        >
                          <PluginLogo
                            glyph={plugin.glyph}
                            brandBg={plugin.brandBg}
                            brandFg={plugin.brandFg}
                            name={plugin.name}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-[13px] font-medium text-white">
                              {plugin.name}
                            </div>
                            <div className="truncate text-[11.5px] text-zinc-400">
                              {acct?.email || plugin.description}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* İçgörüler Section */}
            {(showInsights || isEditing) && (
              <section
                className={`mt-10 transition-opacity ${!showInsights ? 'opacity-40' : ''}`}
                aria-label="İçgörüler"
              >
                <h2 className="text-[13.5px] font-semibold text-white">İçgörüler</h2>

                <dl className="mt-3.5 divide-y divide-white/[0.06] text-[13px]">
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-zinc-400">Hızlı mod</dt>
                    <dd className="font-medium text-zinc-200">{insights.fastModeLabel}</dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-zinc-400">En çok kullanılan akıl yürütme</dt>
                    <dd className="font-medium text-zinc-200">
                      {insights.topReasoningLabel}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-zinc-400">Keşfedilen beceriler</dt>
                    <dd className="font-semibold text-white">
                      {insights.discoveredSkillsCount}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-zinc-400">Kullanılan toplam beceri</dt>
                    <dd className="font-semibold text-white">
                      {insights.usedSkillsCount}
                    </dd>
                  </div>
                </dl>
              </section>
            )}
          </div>
        </div>
      </main>

      {/* Right Slide-in Edit Panel (matching reference Image 2) */}
      {isEditing && (
        <aside
          aria-label="Profili düzenle"
          className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[300px] flex-col border-l border-white/[0.08] bg-[#141416] shadow-2xl lg:static lg:z-auto lg:w-[290px] lg:shrink-0 lg:shadow-none"
        >
          <input
            ref={photoInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={handlePhotoUpload}
            className="hidden"
          />

          {/* Panel Header */}
          <div className="flex items-center justify-between gap-2 border-b border-white/[0.06] px-4 py-3.5">
            <h2 className="text-[13.5px] font-semibold text-white">
              Profili düzenle
            </h2>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setEditError(null);
                  setIsEditing(false);
                }}
                className="text-[12.5px] font-medium text-zinc-300 hover:text-white transition-colors px-1.5 py-1"
              >
                İptal
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                className="rounded-full bg-white px-3.5 py-1 text-[12.5px] font-semibold text-black hover:bg-zinc-200 transition-colors"
              >
                Kaydet
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
            {/* Photo & Avatar Presets */}
            <div>
              <h3 className="text-[12.5px] font-semibold text-zinc-100">Fotoğraf</h3>
              <div className="mt-2.5 rounded-2xl border border-white/[0.08] bg-[#1D1D20] p-3">
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="flex w-full items-center justify-between gap-2 rounded-xl px-2 py-2 text-[12.5px] font-medium text-zinc-200 hover:bg-white/[0.06] transition-colors"
                >
                  <span>Fotoğraf yükle</span>
                  <ImagePlus className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                </button>

                {draftPhotoUrl && (
                  <button
                    type="button"
                    onClick={() => setDraftPhotoUrl(undefined)}
                    className="mt-1 px-2 text-[11.5px] text-rose-400 hover:text-rose-300"
                  >
                    Yüklenen fotoğrafı kaldır
                  </button>
                )}

                <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
                  {AVATAR_PRESETS.map((preset) => {
                    const selected = !draftPhotoUrl && draftPresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setDraftPhotoUrl(undefined);
                          setDraftPresetId(preset.id);
                        }}
                        aria-label={preset.label}
                        title={preset.label}
                        className="relative shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF]"
                      >
                        <ProfileAvatar
                          fullName={displayedName}
                          presetId={preset.id}
                          sizeClass="h-9 w-9"
                          textSizeClass="text-[12px]"
                        />
                        {selected && (
                          <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-white text-black shadow">
                            <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Identity Fields */}
            <div className="space-y-3">
              <div>
                <label
                  htmlFor="profile-edit-name"
                  className="block text-[12px] font-medium text-zinc-400 mb-1"
                >
                  Ad soyad
                </label>
                <input
                  id="profile-edit-name"
                  type="text"
                  value={draftName}
                  onChange={(e) => {
                    setDraftName(e.target.value);
                    if (editError) setEditError(null);
                  }}
                  className="h-9 w-full rounded-xl border border-white/12 bg-[#1D1D20] px-3 text-[13px] text-white focus:border-[#0A84FF] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-edit-username"
                  className="block text-[12px] font-medium text-zinc-400 mb-1"
                >
                  Kullanıcı adı
                </label>
                <div className="relative flex items-center">
                  <span className="pointer-events-none absolute left-3 text-[13px] text-zinc-500">
                    @
                  </span>
                  <input
                    id="profile-edit-username"
                    type="text"
                    value={draftUsername}
                    onChange={(e) => {
                      setDraftUsername(normalizeUsernameInput(e.target.value));
                      if (editError) setEditError(null);
                    }}
                    className="h-9 w-full rounded-xl border border-white/12 bg-[#1D1D20] pl-7 pr-3 text-[13px] text-white focus:border-[#0A84FF] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {editError && (
              <p className="text-[12px] text-rose-400" role="alert">
                {editError}
              </p>
            )}

            {/* Visibility Toggles (Başkalarının gördükleri) */}
            <div>
              <h3 className="text-[12.5px] font-semibold text-zinc-100">
                Başkalarının gördükleri
              </h3>
              <p className="mt-1 text-[11.5px] leading-snug text-zinc-400">
                Profilini paylaştığında başkalarının hangi bölümleri görebileceğini seç
              </p>

              <div className="mt-3.5 space-y-3">
                {[
                  {
                    label: 'Kullanım istatistiklerini göster',
                    checked: draftShowStats,
                    onChange: setDraftShowStats,
                  },
                  {
                    label: 'Etkinlik grafiğini göster',
                    checked: draftShowGraph,
                    onChange: setDraftShowGraph,
                  },
                  {
                    label: 'En iyi eklentileri göster',
                    checked: draftShowPlugins,
                    onChange: setDraftShowPlugins,
                  },
                  {
                    label: 'İçgörüleri göster',
                    checked: draftShowInsights,
                    onChange: setDraftShowInsights,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-3"
                  >
                    <span className="text-[12.5px] text-zinc-200">{item.label}</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.checked}
                      aria-label={item.label}
                      onClick={() => item.onChange(!item.checked)}
                      className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
                        item.checked ? 'bg-[#0A84FF]' : 'bg-white/20'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                          item.checked ? 'left-[18px]' : 'left-0.5'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* Share Profile Modal (matching reference Image 3) */}
      {isShareOpen && (
        <ProfileShareModal
          fullName={effective.fullName}
          username={effective.username}
          avatarPresetId={publicProfile.avatarPresetId}
          photoUrl={publicProfile.customPhotoDataUrl ?? cloudUser?.photoURL}
          isPublic={publicProfile.isPublic}
          onTogglePublic={handleTogglePublic}
          onClose={() => setIsShareOpen(false)}
        />
      )}
    </div>
  );
}
