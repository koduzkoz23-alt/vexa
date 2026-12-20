import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  ArrowUpRight,
  AtSign,
  Brain,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Info,
  ListFilter,
  Menu,
  Mic,
  Monitor,
  PackagePlus,
  PanelLeft,
  Plug,
  Plus,
  Search,
  Sparkles,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import {
  BUILTIN_PLUGINS,
  BUILTIN_SKILLS,
  PLUGIN_CATEGORIES,
  type PluginItem,
  type SkillItem,
} from '../data/pluginsCatalog.ts';
import {
  PLUGIN_CONNECTIONS_UPDATED_EVENT,
  connectPluginWithAccount,
  disconnectPluginAccount,
  filterPlugins,
  filterSkills,
  loadConnectedPluginIds,
  loadCustomPlugins,
  loadCustomSkills,
  loadPluginAccountConnections,
  loadSavedPluginEmails,
  saveConnectedPluginIds,
  saveCustomPlugins,
  saveCustomSkills,
  type PluginAccountConnection,
  type PluginFilterScope,
  type SavedPluginEmail,
} from '../lib/pluginsStorage.ts';
import type { PlanTier, ThinkingMode } from '../types/chat.ts';
import { PluginConnectModal, type PluginConnectStep } from './PluginConnectModal.tsx';
import { PluginDetailView } from './PluginDetailView.tsx';
import { PluginLogo } from './PluginLogo.tsx';
import { KaliLaunchButton } from './kali/KaliLaunchButton.tsx';
import { ProlexLaunchButton } from './legal/ProlexLaunchButton.tsx';

type PluginsTab = 'plugins' | 'skills';

interface PluginsViewProps {
  activePlan: PlanTier;
  thinkingMode: ThinkingMode;
  isSidebarCollapsedDesktop: boolean;
  settingsSyncTick?: number;
  cloudUser?: {
    uid: string;
    displayName: string;
    email: string;
    photoURL?: string;
  } | null;
  onOpenMobileSidebar: () => void;
  onToggleDesktopSidebar: () => void;
  onToggleThinkingMode: () => void;
  onOpenManagePlugins: () => void;
  onOpenUpgrade: () => void;
  onUseInChat: (prompt: string) => void;
}

export function PluginsView({
  activePlan,
  thinkingMode,
  isSidebarCollapsedDesktop,
  settingsSyncTick = 0,
  cloudUser = null,
  onOpenMobileSidebar,
  onToggleDesktopSidebar,
  onToggleThinkingMode,
  onOpenManagePlugins,
  onOpenUpgrade,
  onUseInChat,
}: PluginsViewProps) {
  const [activeTab, setActiveTab] = useState<PluginsTab>('plugins');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | 'all'>('all');
  const [filterScope, setFilterScope] = useState<PluginFilterScope>('all');

  const [connectedIds, setConnectedIds] = useState<string[]>(loadConnectedPluginIds);
  const [accountConnections, setAccountConnections] = useState<
    Record<string, PluginAccountConnection>
  >(loadPluginAccountConnections);
  const [savedEmails, setSavedEmails] = useState<SavedPluginEmail[]>(loadSavedPluginEmails);
  const [customPlugins, setCustomPlugins] = useState<PluginItem[]>(loadCustomPlugins);
  const [customSkills, setCustomSkills] = useState<SkillItem[]>(loadCustomSkills);

  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const [isFilterMenuOpen, setIsFilterMenuOpen] = useState(false);
  const [detailPlugin, setDetailPlugin] = useState<PluginItem | null>(null);
  const [connectTarget, setConnectTarget] = useState<{
    plugin: PluginItem;
    initialStep?: PluginConnectStep;
    initialEmail?: string;
    pendingPrompt?: string;
  } | null>(null);
  const [isCreatePluginOpen, setIsCreatePluginOpen] = useState(false);
  const [isCreateMcpOpen, setIsCreateMcpOpen] = useState(false);
  const [isCreateSkillOpen, setIsCreateSkillOpen] = useState(false);

  const [newPluginName, setNewPluginName] = useState('');
  const [newPluginDesc, setNewPluginDesc] = useState('');
  const [newPluginCategory, setNewPluginCategory] = useState('uretkenlik');
  const [newPluginEndpoint, setNewPluginEndpoint] = useState('');

  const [mcpName, setMcpName] = useState('');
  const [mcpUrl, setMcpUrl] = useState('');
  const [mcpDesc, setMcpDesc] = useState('');

  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillDesc, setNewSkillDesc] = useState('');
  const [newSkillTag, setNewSkillTag] = useState('Özel Beceri');
  const [newSkillPrompt, setNewSkillPrompt] = useState('');

  const addMenuRef = useRef<HTMLDivElement | null>(null);
  const filterMenuRef = useRef<HTMLDivElement | null>(null);
  const archiveInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const syncConnections = () => {
      setConnectedIds(loadConnectedPluginIds());
      setAccountConnections(loadPluginAccountConnections());
      setSavedEmails(loadSavedPluginEmails());
    };
    syncConnections();
    window.addEventListener(PLUGIN_CONNECTIONS_UPDATED_EVENT, syncConnections);
    window.addEventListener('storage', syncConnections);
    return () => {
      window.removeEventListener(PLUGIN_CONNECTIONS_UPDATED_EVENT, syncConnections);
      window.removeEventListener('storage', syncConnections);
    };
  }, [settingsSyncTick]);

  useEffect(() => {
    saveConnectedPluginIds(connectedIds);
  }, [connectedIds]);

  useEffect(() => {
    saveCustomPlugins(customPlugins);
  }, [customPlugins]);

  useEffect(() => {
    saveCustomSkills(customSkills);
  }, [customSkills]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (isAddMenuOpen && addMenuRef.current && !addMenuRef.current.contains(target)) {
        setIsAddMenuOpen(false);
      }
      if (isFilterMenuOpen && filterMenuRef.current && !filterMenuRef.current.contains(target)) {
        setIsFilterMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsAddMenuOpen(false);
        setIsFilterMenuOpen(false);
        setIsCreatePluginOpen(false);
        setIsCreateMcpOpen(false);
        setIsCreateSkillOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [isAddMenuOpen, isFilterMenuOpen]);

  const allPlugins = useMemo(
    () => [...customPlugins, ...BUILTIN_PLUGINS],
    [customPlugins]
  );

  const allSkills = useMemo(
    () => [...customSkills, ...BUILTIN_SKILLS],
    [customSkills]
  );

  const filteredPlugins = useMemo(
    () =>
      filterPlugins(allPlugins, {
        query: searchQuery,
        categoryId: selectedCategoryId,
        scope: filterScope,
      }),
    [allPlugins, searchQuery, selectedCategoryId, filterScope]
  );

  const filteredSkills = useMemo(
    () => filterSkills(allSkills, searchQuery),
    [allSkills, searchQuery]
  );

  const groupedByCategory = useMemo(() => {
    const groups: { id: string; label: string; items: PluginItem[] }[] = [];
    for (const cat of PLUGIN_CATEGORIES) {
      const items = filteredPlugins.filter((p) => p.categoryId === cat.id);
      if (items.length > 0) {
        groups.push({ id: cat.id, label: cat.label, items });
      }
    }
    return groups;
  }, [filteredPlugins]);

  const openConnectFlow = (
    plugin: PluginItem,
    options?: {
      initialStep?: PluginConnectStep;
      initialEmail?: string;
      pendingPrompt?: string;
    }
  ) => {
    setConnectTarget({
      plugin,
      initialStep: options?.initialStep,
      initialEmail: options?.initialEmail,
      pendingPrompt: options?.pendingPrompt,
    });
  };

  const handleDisconnect = (pluginId: string) => {
    const next = disconnectPluginAccount(pluginId);
    setConnectedIds(next.connectedIds);
    setAccountConnections(next.accounts);
  };

  const handleTogglePluginAction = (plugin: PluginItem) => {
    const isConnected = connectedIds.includes(plugin.id);
    if (isConnected) {
      handleDisconnect(plugin.id);
      return;
    }
    openConnectFlow(plugin);
  };

  const handleCompleteConnect = (result: {
    email: string;
    displayName: string;
    grantedScopes: string[];
  }) => {
    if (!connectTarget) return;
    const next = connectPluginWithAccount(connectTarget.plugin, result);
    setConnectedIds(next.connectedIds);
    setAccountConnections(next.accounts);
    setSavedEmails(next.savedEmails);
    const pendingPrompt = connectTarget.pendingPrompt;
    setConnectTarget(null);
    if (pendingPrompt) {
      onUseInChat(pendingPrompt);
    }
  };

  const handleCreateCustomPlugin = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newPluginName.trim();
    if (!trimmedName) return;
    const created: PluginItem = {
      id: `custom-plg-${Date.now()}`,
      name: trimmedName.slice(0, 48),
      description: newPluginDesc.trim() || 'Özel eklenti entegrasyonu',
      categoryId: newPluginCategory,
      rightIcon: 'plus',
      brandBg: '#1D4ED8',
      brandFg: '#FFFFFF',
      glyph: 'sites',
      source: 'created',
      endpointUrl: newPluginEndpoint.trim() || undefined,
    };
    setCustomPlugins((prev) => [created, ...prev]);
    setNewPluginName('');
    setNewPluginDesc('');
    setNewPluginEndpoint('');
    setIsCreatePluginOpen(false);
    setActiveTab('plugins');
    openConnectFlow(created, { initialStep: 'enter-email' });
  };

  const handleCreateMcpServer = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = mcpName.trim();
    const trimmedUrl = mcpUrl.trim();
    if (!trimmedName || !trimmedUrl) return;
    const created: PluginItem = {
      id: `custom-mcp-${Date.now()}`,
      name: trimmedName.slice(0, 48),
      description: mcpDesc.trim() || `Özel MCP Sunucusu (${trimmedUrl})`,
      categoryId: 'gelistirici',
      rightIcon: 'desktop',
      brandBg: '#18181B',
      brandFg: '#60A5FA',
      glyph: 'supabase',
      source: 'created',
      endpointUrl: trimmedUrl,
    };
    setCustomPlugins((prev) => [created, ...prev]);
    setMcpName('');
    setMcpUrl('');
    setMcpDesc('');
    setIsCreateMcpOpen(false);
    setActiveTab('plugins');
    openConnectFlow(created, { initialStep: 'enter-email' });
  };

  const handleUploadPluginArchive = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    setIsAddMenuOpen(false);
    if (!file) return;

    let parsedName = file.name.replace(/\.(json|zip|yaml|yml|md|txt)$/i, '');
    let parsedDesc = `Yüklenen eklenti arşivi (${file.name})`;

    if (file.name.toLowerCase().endsWith('.json')) {
      try {
        const text = await file.text();
        const json = JSON.parse(text) as { name?: string; description?: string };
        if (typeof json.name === 'string' && json.name.trim()) {
          parsedName = json.name.trim().slice(0, 48);
        }
        if (typeof json.description === 'string' && json.description.trim()) {
          parsedDesc = json.description.trim().slice(0, 96);
        }
      } catch {
        // Keep filename fallback if JSON is invalid
      }
    }

    const created: PluginItem = {
      id: `custom-arch-${Date.now()}`,
      name: parsedName,
      description: parsedDesc,
      categoryId: 'uretkenlik',
      rightIcon: 'plus',
      brandBg: '#27272A',
      brandFg: '#38BDF8',
      glyph: 'layers',
      source: 'created',
    };
    setCustomPlugins((prev) => [created, ...prev]);
    openConnectFlow(created, { initialStep: 'enter-email' });
  };

  const handleCreateCustomSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newSkillName.trim();
    if (!trimmedName) return;
    const created: SkillItem = {
      id: `custom-skl-${Date.now()}`,
      name: trimmedName.slice(0, 56),
      description: newSkillDesc.trim() || 'Özel Vexa becerisi',
      tag: newSkillTag.trim() || 'Özel Beceri',
      promptTemplate:
        newSkillPrompt.trim() || `"${trimmedName}" becerisini kullanarak bana yardımcı ol.`,
    };
    setCustomSkills((prev) => [created, ...prev]);
    setNewSkillName('');
    setNewSkillDesc('');
    setNewSkillPrompt('');
    setIsCreateSkillOpen(false);
    setActiveTab('skills');
  };

  const hasActiveFilter = selectedCategoryId !== 'all' || filterScope !== 'all';

  if (detailPlugin) {
    const activeConnection = connectedIds.includes(detailPlugin.id)
      ? accountConnections[detailPlugin.id]
      : undefined;

    return (
      <>
        <PluginDetailView
          plugin={detailPlugin}
          connection={activeConnection}
          isSidebarCollapsedDesktop={isSidebarCollapsedDesktop}
          onBack={() => setDetailPlugin(null)}
          onOpenConnect={(mode) =>
            openConnectFlow(detailPlugin, {
              initialStep: mode === 'switch' ? 'enter-email' : undefined,
              initialEmail: mode === 'switch' ? '' : activeConnection?.email,
            })
          }
          onDisconnect={() => handleDisconnect(detailPlugin.id)}
          onRunPrompt={(prompt) => {
            if (!connectedIds.includes(detailPlugin.id)) {
              openConnectFlow(detailPlugin, { pendingPrompt: prompt });
              return;
            }
            onUseInChat(`${detailPlugin.name}: ${prompt}`);
          }}
          onOpenMobileSidebar={onOpenMobileSidebar}
          onToggleDesktopSidebar={onToggleDesktopSidebar}
          onOpenUpgrade={onOpenUpgrade}
        />

        {connectTarget && (
          <PluginConnectModal
            plugin={connectTarget.plugin}
            savedEmails={savedEmails}
            activeUser={
              cloudUser?.email
                ? {
                    email: cloudUser.email,
                    displayName: cloudUser.displayName,
                    photoURL: cloudUser.photoURL,
                  }
                : null
            }
            initialStep={connectTarget.initialStep}
            initialEmail={connectTarget.initialEmail}
            onClose={() => setConnectTarget(null)}
            onComplete={handleCompleteConnect}
          />
        )}
      </>
    );
  }

  return (
    <main className="relative flex min-w-0 flex-1 flex-col h-full bg-black text-zinc-100">
      <input
        ref={archiveInputRef}
        type="file"
        accept=".json,.zip,.yaml,.yml,.md,.txt"
        onChange={handleUploadPluginArchive}
        className="hidden"
      />

      {/* Minimal Top Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-4 px-4 sm:px-6">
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
        </div>

        <div className="flex items-center gap-2 shrink-0">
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
        </div>
      </header>

      {/* Scrollable Main Content */}
      <div className="flex-1 overflow-y-auto px-4 pb-20 sm:px-8">
        <div className="mx-auto w-full max-w-[780px]">
          {/* Row 1: Title + Search + White "Ekle v" (matches reference screenshots) */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-display text-[22px] font-semibold tracking-tight text-white">
              Eklentiler
            </h1>

            <div className="flex items-center gap-2">
              <div className="relative flex items-center">
                <Search
                  className="pointer-events-none absolute left-3.5 h-4 w-4 text-zinc-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={activeTab === 'skills' ? 'Becerilerde ara' : 'Eklenti ara'}
                  aria-label={activeTab === 'skills' ? 'Becerilerde ara' : 'Eklenti ara'}
                  className="h-9 w-40 sm:w-52 rounded-full border border-white/15 bg-[#0D0D10] pl-9 pr-3.5 text-[13px] text-zinc-100 placeholder:text-zinc-400 focus:border-white/30 focus:outline-none"
                />
              </div>

              {activeTab === 'plugins' && (
                <div ref={addMenuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setIsAddMenuOpen((prev) => !prev)}
                    aria-expanded={isAddMenuOpen}
                    aria-haspopup="menu"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-4 text-[13px] font-semibold text-black hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Ekle</span>
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  {isAddMenuOpen && (
                    <div
                      role="menu"
                      aria-label="Eklenti ekleme seçenekleri"
                      className="absolute right-0 top-11 z-40 w-56 rounded-2xl border border-white/10 bg-[#202024] p-1.5 shadow-2xl"
                    >
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setIsAddMenuOpen(false);
                          setIsCreatePluginOpen(true);
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] text-zinc-100 hover:bg-white/[0.08] transition-colors"
                      >
                        <AtSign className="h-4 w-4 text-zinc-400 shrink-0" aria-hidden="true" />
                        <span>Eklenti oluştur</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => archiveInputRef.current?.click()}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] text-zinc-100 hover:bg-white/[0.08] transition-colors"
                      >
                        <PackagePlus className="h-4 w-4 text-zinc-400 shrink-0" aria-hidden="true" />
                        <span>Eklenti arşivi yükle</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setIsAddMenuOpen(false);
                          setIsCreateMcpOpen(true);
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] text-zinc-100 hover:bg-white/[0.08] transition-colors"
                      >
                        <Plug className="h-4 w-4 text-zinc-400 shrink-0" aria-hidden="true" />
                        <span>Özel MCP sunucusu ekle</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Row 2: Tabs (Eklentiler | Beceriler) + Right (Yönet ↗ | Filter) */}
          <div className="mt-4 flex items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Eklenti bölümleri"
              className="flex items-center gap-1.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'plugins'}
                onClick={() => setActiveTab('plugins')}
                className={`whitespace-nowrap shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  activeTab === 'plugins'
                    ? 'bg-[#27272A] text-white'
                    : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200'
                }`}
              >
                Eklentiler
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'skills'}
                onClick={() => setActiveTab('skills')}
                className={`whitespace-nowrap shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  activeTab === 'skills'
                    ? 'bg-[#27272A] text-white'
                    : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200'
                }`}
              >
                Beceriler
              </button>
            </div>

            {activeTab === 'plugins' && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onOpenManagePlugins}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[12.5px] font-medium text-zinc-300 hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap"
                >
                  <span>Yönet</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <span className="h-4 w-px bg-white/10" aria-hidden="true" />

                <div ref={filterMenuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setIsFilterMenuOpen((prev) => !prev)}
                    aria-label="Eklentileri filtrele"
                    aria-expanded={isFilterMenuOpen}
                    aria-haspopup="menu"
                    className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      isFilterMenuOpen || hasActiveFilter
                        ? 'bg-[#27272A] text-white'
                        : 'text-zinc-400 hover:bg-white/[0.07] hover:text-white'
                    }`}
                  >
                    <ListFilter className="h-4 w-4" aria-hidden="true" />
                  </button>

                  {isFilterMenuOpen && (
                    <div
                      role="menu"
                      aria-label="Eklenti filtresi"
                      className="absolute right-0 top-10 z-40 w-52 rounded-2xl border border-white/10 bg-[#202024] p-1.5 shadow-2xl"
                    >
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setFilterScope('all');
                          setIsFilterMenuOpen(false);
                        }}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[13px] font-medium text-zinc-100 hover:bg-white/[0.08] transition-colors"
                      >
                        <span>Tümü</span>
                        {filterScope === 'all' && (
                          <Check className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                        )}
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setFilterScope('created');
                          setIsFilterMenuOpen(false);
                        }}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[13px] font-medium text-zinc-100 hover:bg-white/[0.08] transition-colors"
                      >
                        <span>Senin oluşturdukların</span>
                        {filterScope === 'created' && (
                          <Check className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Active Category / Scope Reset Strip */}
          {hasActiveFilter && activeTab === 'plugins' && (
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
              {selectedCategoryId !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSelectedCategoryId('all')}
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1 text-zinc-200 hover:bg-white/[0.06] transition-colors"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tüm kategoriler</span>
                </button>
              )}
              {filterScope === 'created' && (
                <button
                  type="button"
                  onClick={() => setFilterScope('all')}
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1 text-zinc-200 hover:bg-white/[0.06] transition-colors"
                >
                  <span>Senin oluşturdukların</span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          {/* Tab 1: Eklentiler Directory */}
          {activeTab === 'plugins' ? (
            <div className="mt-7 space-y-9">
              {groupedByCategory.length === 0 ? (
                <div className="rounded-2xl border border-white/[0.08] bg-[#0B0B0D] px-6 py-14 text-center">
                  <p className="text-sm font-medium text-zinc-200">
                    {filterScope === 'created'
                      ? 'Henüz oluşturduğunuz eklenti yok'
                      : 'Aramayla eşleşen eklenti bulunamadı'}
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    {filterScope === 'created'
                      ? 'Sağ üstteki "Ekle" menüsünden kendi eklentinizi, arşivinizi veya MCP sunucunuzu ekleyebilirsiniz.'
                      : 'Arama terimini değiştirebilir veya filtreleri sıfırlayabilirsiniz.'}
                  </p>
                </div>
              ) : (
                groupedByCategory.map((group) => (
                  <section key={group.id} aria-label={group.label}>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedCategoryId((prev) =>
                          prev === group.id ? 'all' : group.id
                        )
                      }
                      className="mb-3 inline-flex items-center gap-1 text-[14px] font-semibold text-white hover:text-zinc-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md transition-colors"
                    >
                      <span>{group.label}</span>
                      <ChevronRight className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                    </button>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-0.5">
                      {group.items.map((plugin) => {
                        const isConnected = connectedIds.includes(plugin.id);
                        const linkedAccount = accountConnections[plugin.id];
                        return (
                          <div
                            key={`${group.id}-${plugin.id}`}
                            className="group flex items-center justify-between gap-3 rounded-xl px-2 py-2.5 hover:bg-white/[0.05] transition-colors"
                          >
                            <button
                              type="button"
                              onClick={() => setDetailPlugin(plugin)}
                              className="flex min-w-0 flex-1 items-center gap-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
                            >
                              <PluginLogo
                                glyph={plugin.glyph}
                                brandBg={plugin.brandBg}
                                brandFg={plugin.brandFg}
                                name={plugin.name}
                              />
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-[13.5px] font-medium text-zinc-100 group-hover:text-white">
                                  {plugin.name}
                                </div>
                                <div className="truncate text-[12px] text-zinc-400">
                                  {isConnected && linkedAccount?.email ? (
                                    <span className="text-emerald-400/90">
                                      Bağlı · {linkedAccount.email}
                                    </span>
                                  ) : (
                                    plugin.description
                                  )}
                                </div>
                              </div>
                            </button>

                            {plugin.rightIcon === 'info' ? (
                              <button
                                type="button"
                                onClick={() => setDetailPlugin(plugin)}
                                aria-label={`${plugin.name} hakkında`}
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
                              >
                                <Info className="h-4 w-4" aria-hidden="true" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleTogglePluginAction(plugin)}
                                aria-label={
                                  isConnected
                                    ? `${plugin.name} bağlantısını kaldır`
                                    : `${plugin.name} bağla`
                                }
                                aria-pressed={isConnected}
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
                                  isConnected
                                    ? 'bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25'
                                    : 'text-zinc-400 hover:bg-white/10 hover:text-white'
                                }`}
                              >
                                {isConnected ? (
                                  <Check className="h-4 w-4" aria-hidden="true" />
                                ) : plugin.rightIcon === 'user-plus' ? (
                                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                                ) : plugin.rightIcon === 'desktop' ? (
                                  <Monitor className="h-4 w-4" aria-hidden="true" />
                                ) : (
                                  <Plus className="h-4 w-4" aria-hidden="true" />
                                )}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                ))
              )}
            </div>
          ) : activePlan === 'free' ? (
            /* Free Plan Beceriler Notice (exact match to image_fc92df7c.png) */
            <div className="mt-14 text-center">
              <p className="text-[13.5px] font-medium text-zinc-200">
                Beceriler bu hesapta kullanılamıyor
              </p>
            </div>
          ) : (
            /* Upgraded Plan Beceriler Workspace */
            <div className="mt-7 space-y-6">
              <section aria-label="Vexa çekirdek modülleri">
                <h2 className="mb-3 text-[14px] font-semibold text-white">
                  Vexa Çekirdek Modülleri
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#111114] p-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <Brain className="mt-0.5 h-4 w-4 text-blue-400 shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-medium text-white">
                          Derin Akıl Yürütme
                        </div>
                        <div className="mt-0.5 text-xs text-zinc-400">
                          Karmaşık teknik ve bilimsel sorular için geniş muhakeme
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onToggleThinkingMode}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors shrink-0 ${
                        thinkingMode === 'deep'
                          ? 'bg-blue-500/20 text-blue-300 border border-blue-400/40'
                          : 'border border-white/15 text-zinc-300 hover:bg-white/[0.08]'
                      }`}
                    >
                      {thinkingMode === 'deep' ? 'Açık' : 'Kapalı'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#111114] p-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <Mic className="mt-0.5 h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-medium text-white">
                          Türkçe Sesli Asistan
                        </div>
                        <div className="mt-0.5 text-xs text-zinc-400">
                          Sesli dikte (tr-TR) ve yanıtları sesli okuma
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-medium text-emerald-400 shrink-0">Hazır</span>
                  </div>
                </div>
              </section>

              <section aria-label="Yapay zeka becerileri">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-[14px] font-semibold text-white">
                    Bilimsel ve Özel Beceriler ({filteredSkills.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => setIsCreateSkillOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-xs font-medium text-zinc-200 hover:bg-white/[0.08] transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Yeni beceri</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {filteredSkills.map((skill) => (
                    <div
                      key={skill.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#111114] p-4 hover:border-white/20 transition-colors"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="text-[13.5px] font-medium text-white">
                            {skill.name}
                          </div>
                          {!skill.builtIn && (
                            <button
                              type="button"
                              onClick={() =>
                                setCustomSkills((prev) =>
                                  prev.filter((item) => item.id !== skill.id)
                                )
                              }
                              aria-label={`${skill.name} becerisini sil`}
                              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-zinc-500 hover:bg-white/10 hover:text-rose-400 transition-colors"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                          {skill.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="text-[11px] font-medium text-zinc-500">
                          {skill.tag}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUseInChat(skill.promptTemplate)}
                          className="rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-black hover:bg-zinc-200 transition-colors"
                        >
                          Sohbette çalıştır
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>
      </div>

      {/* Account Connection & Permission Consent Modal */}
      {connectTarget && (
        <PluginConnectModal
          plugin={connectTarget.plugin}
          savedEmails={savedEmails}
          activeUser={
            cloudUser?.email
              ? {
                  email: cloudUser.email,
                  displayName: cloudUser.displayName,
                  photoURL: cloudUser.photoURL,
                }
              : null
          }
          initialStep={connectTarget.initialStep}
          initialEmail={connectTarget.initialEmail}
          onClose={() => setConnectTarget(null)}
          onComplete={handleCompleteConnect}
        />
      )}

      {/* Create Custom Plugin Modal */}
      {isCreatePluginOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
            onClick={() => setIsCreatePluginOpen(false)}
            aria-hidden="true"
          />
          <form
            onSubmit={handleCreateCustomPlugin}
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-plugin-title"
            className="relative z-10 w-full max-w-md rounded-3xl border border-white/10 bg-[#1B1B1E] p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 id="create-plugin-title" className="text-sm font-semibold text-white">
                Eklenti oluştur
              </h2>
              <button
                type="button"
                onClick={() => setIsCreatePluginOpen(false)}
                aria-label="Kapat"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div>
              <label htmlFor="custom-plugin-name" className="block text-xs text-zinc-400 mb-1">
                Eklenti adı
              </label>
              <input
                id="custom-plugin-name"
                type="text"
                required
                value={newPluginName}
                onChange={(e) => setNewPluginName(e.target.value)}
                placeholder="Örn. NASA Exoplanet Archive"
                className="w-full rounded-xl border border-white/15 bg-[#111114] px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-white/30 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="custom-plugin-desc" className="block text-xs text-zinc-400 mb-1">
                Açıklama
              </label>
              <input
                id="custom-plugin-desc"
                type="text"
                value={newPluginDesc}
                onChange={(e) => setNewPluginDesc(e.target.value)}
                placeholder="Ötegezegen katalog verilerini sorgulayın"
                className="w-full rounded-xl border border-white/15 bg-[#111114] px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-white/30 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="custom-plugin-cat" className="block text-xs text-zinc-400 mb-1">
                Kategori
              </label>
              <select
                id="custom-plugin-cat"
                value={newPluginCategory}
                onChange={(e) => setNewPluginCategory(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#111114] px-3.5 py-2 text-sm text-white focus:border-white/30 focus:outline-none"
              >
                {PLUGIN_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="custom-plugin-endpoint" className="block text-xs text-zinc-400 mb-1">
                API / Kaynak URL (isteğe bağlı)
              </label>
              <input
                id="custom-plugin-endpoint"
                type="url"
                value={newPluginEndpoint}
                onChange={(e) => setNewPluginEndpoint(e.target.value)}
                placeholder="https://api.ornek.com/v1"
                className="w-full rounded-xl border border-white/15 bg-[#111114] px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-white/30 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsCreatePluginOpen(false)}
                className="rounded-full border border-white/15 px-4 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/[0.08]"
              >
                İptal
              </button>
              <button
                type="submit"
                className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black hover:bg-zinc-200"
              >
                Oluştur
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Create Custom MCP Server Modal */}
      {isCreateMcpOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
            onClick={() => setIsCreateMcpOpen(false)}
            aria-hidden="true"
          />
          <form
            onSubmit={handleCreateMcpServer}
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-mcp-title"
            className="relative z-10 w-full max-w-md rounded-3xl border border-white/10 bg-[#1B1B1E] p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 id="create-mcp-title" className="text-sm font-semibold text-white">
                Özel MCP sunucusu ekle
              </h2>
              <button
                type="button"
                onClick={() => setIsCreateMcpOpen(false)}
                aria-label="Kapat"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div>
              <label htmlFor="custom-mcp-name" className="block text-xs text-zinc-400 mb-1">
                Sunucu adı
              </label>
              <input
                id="custom-mcp-name"
                type="text"
                required
                value={mcpName}
                onChange={(e) => setMcpName(e.target.value)}
                placeholder="Örn. Vexa Belge MCP"
                className="w-full rounded-xl border border-white/15 bg-[#111114] px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-white/30 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="custom-mcp-url" className="block text-xs text-zinc-400 mb-1">
                MCP Sunucu URL'si
              </label>
              <input
                id="custom-mcp-url"
                type="url"
                required
                value={mcpUrl}
                onChange={(e) => setMcpUrl(e.target.value)}
                placeholder="https://mcp.example.com/sse"
                className="w-full rounded-xl border border-white/15 bg-[#111114] px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-white/30 focus:outline-none font-mono"
              />
            </div>

            <div>
              <label htmlFor="custom-mcp-desc" className="block text-xs text-zinc-400 mb-1">
                Açıklama
              </label>
              <input
                id="custom-mcp-desc"
                type="text"
                value={mcpDesc}
                onChange={(e) => setMcpDesc(e.target.value)}
                placeholder="Bu MCP sunucusunun sağladığı araçlar"
                className="w-full rounded-xl border border-white/15 bg-[#111114] px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-white/30 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsCreateMcpOpen(false)}
                className="rounded-full border border-white/15 px-4 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/[0.08]"
              >
                İptal
              </button>
              <button
                type="submit"
                className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black hover:bg-zinc-200"
              >
                Sunucuyu bağla
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Create Custom Skill Modal (available on upgraded plans) */}
      {isCreateSkillOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-[2px]"
            onClick={() => setIsCreateSkillOpen(false)}
            aria-hidden="true"
          />
          <form
            onSubmit={handleCreateCustomSkill}
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-skill-title"
            className="relative z-10 w-full max-w-md rounded-3xl border border-white/10 bg-[#1B1B1E] p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 id="create-skill-title" className="text-sm font-semibold text-white">
                Yeni beceri oluştur
              </h2>
              <button
                type="button"
                onClick={() => setIsCreateSkillOpen(false)}
                aria-label="Kapat"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div>
              <label htmlFor="custom-skill-name" className="block text-xs text-zinc-400 mb-1">
                Beceri adı
              </label>
              <input
                id="custom-skill-name"
                type="text"
                required
                value={newSkillName}
                onChange={(e) => setNewSkillName(e.target.value)}
                placeholder="Örn. Kuantum Makale Özeti"
                className="w-full rounded-xl border border-white/15 bg-[#111114] px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-white/30 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="custom-skill-desc" className="block text-xs text-zinc-400 mb-1">
                Kısa açıklama
              </label>
              <input
                id="custom-skill-desc"
                type="text"
                value={newSkillDesc}
                onChange={(e) => setNewSkillDesc(e.target.value)}
                placeholder="Teknik makaleleri anlaşılır başlıklarla özetler"
                className="w-full rounded-xl border border-white/15 bg-[#111114] px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-white/30 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="custom-skill-tag" className="block text-xs text-zinc-400 mb-1">
                Etiket
              </label>
              <input
                id="custom-skill-tag"
                type="text"
                value={newSkillTag}
                onChange={(e) => setNewSkillTag(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#111114] px-3.5 py-2 text-sm text-white focus:border-white/30 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="custom-skill-prompt" className="block text-xs text-zinc-400 mb-1">
                Çalıştırma istemi
              </label>
              <textarea
                id="custom-skill-prompt"
                rows={3}
                value={newSkillPrompt}
                onChange={(e) => setNewSkillPrompt(e.target.value)}
                placeholder="Bu beceri çalıştırıldığında sorulacak varsayılan istek..."
                className="w-full rounded-xl border border-white/15 bg-[#111114] px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-white/30 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsCreateSkillOpen(false)}
                className="rounded-full border border-white/15 px-4 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/[0.08]"
              >
                İptal
              </button>
              <button
                type="submit"
                className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black hover:bg-zinc-200"
              >
                Beceriyi kaydet
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
