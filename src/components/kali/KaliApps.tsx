import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Download,
  ExternalLink,
  Globe,
  Lock,
  MessageSquarePlus,
  Network,
  Pause,
  Play,
  Plus,
  Radar,
  RefreshCw,
  Search,
  Server,
  Shield,
  Trash2,
  Unlock,
  X,
  XCircle,
} from 'lucide-react';

export interface ClientKaliPacket {
  id: string;
  no: number;
  timestamp: string;
  protocol: 'HTTP' | 'HTTPS' | 'TLSv1.3' | 'DNS' | 'TCP' | 'TOR-DIR';
  source: string;
  destination: string;
  port: number;
  length: number;
  latencyMs: number;
  status: string;
  info: string;
  layers: {
    frame: string;
    transport: string;
    application: string;
  };
  payloadPreview: string;
}

export type ServerKaliPacketInput = Omit<ClientKaliPacket, 'no'>;

interface BrowseResponse {
  url: string;
  finalUrl: string;
  resolvedIp: string;
  statusCode: number;
  statusText: string;
  latencyMs: number;
  viaTorMode: boolean;
  headers: Array<{ name: string; value: string }>;
  title: string;
  metaDescription: string;
  links: Array<{ text: string; href: string }>;
  safeHtml: string;
  rawSnippet: string;
  tlsInfo?: {
    protocol: string | null;
    cipher: string | null;
    issuer: string | null;
    subject: string | null;
    validTo: string | null;
  };
  packets?: ServerKaliPacketInput[];
}

interface OsintResponse {
  target: string;
  resolvedIp: string;
  dns: {
    a: string[];
    aaaa: string[];
    mx: Array<{ exchange: string; priority: number }>;
    ns: string[];
    txt: string[];
  };
  tls: {
    available: boolean;
    protocol: string | null;
    cipher: string | null;
    issuer: string | null;
    subject: string | null;
    validFrom: string | null;
    validTo: string | null;
    san: string[];
  };
  rdap: {
    handle: string | null;
    registrar: string | null;
    status: string[];
    events: Array<{ action: string; date: string }>;
  };
  subdomains: string[];
  httpAudit: {
    statusCode: number | null;
    server: string | null;
    securityHeaders: Array<{ header: string; present: boolean; value: string | null }>;
    hasRobotsTxt: boolean;
    hasSecurityTxt: boolean;
  };
  packets?: ServerKaliPacketInput[];
}

interface NmapResponse {
  target: string;
  resolvedIp: string;
  scanDurationMs: number;
  ports: Array<{
    port: number;
    protocol: 'tcp';
    state: 'open' | 'closed' | 'filtered';
    service: string;
    latencyMs: number;
    banner: string;
  }>;
  packets?: ServerKaliPacketInput[];
}

interface TorRelay {
  nickname: string;
  fingerprint: string;
  ip: string;
  orPort: number;
  dirPort: number | null;
  country: string;
  countryName: string;
  asName: string;
  bandwidthKbps: number;
  flags: string[];
  role: 'Guard' | 'Middle' | 'Exit';
}

interface TorStatusResponse {
  checkedAt: string;
  serverExitIp: string | null;
  isTorExit: boolean;
  relays: TorRelay[];
  circuit: {
    guard: TorRelay | null;
    middle: TorRelay | null;
    exit: TorRelay | null;
  };
  packets?: ServerKaliPacketInput[];
}

/* -------------------------------------------------------------------------- */
/* 1. Firefox ESR — Online Web & Privacy Browser                              */
/* -------------------------------------------------------------------------- */

interface BrowserTabState {
  id: string;
  title: string;
  url: string;
  history: string[];
  data: BrowseResponse | null;
  loading: boolean;
  error: string | null;
}

const FIREFOX_BOOKMARKS = [
  { label: 'DuckDuckGo', url: 'https://duckduckgo.com' },
  { label: 'Wikipedia', url: 'https://tr.wikipedia.org' },
  { label: 'GitHub API', url: 'https://api.github.com' },
  { label: 'crt.sh', url: 'https://crt.sh' },
  { label: 'Example.com', url: 'https://example.com' },
];

export function KaliFirefoxApp({
  initialUrl,
  viaTorDefault = false,
  onPacketsCaptured,
  onAnalyzeWithAi,
}: {
  initialUrl?: string;
  viaTorDefault?: boolean;
  onPacketsCaptured: (pkts: ServerKaliPacketInput[]) => void;
  onAnalyzeWithAi: (prompt: string) => void;
}) {
  const [tabs, setTabs] = useState<BrowserTabState[]>(() => [
    {
      id: 'ff-1',
      title: 'Yeni Sekme',
      url: initialUrl || 'https://example.com',
      history: [],
      data: null,
      loading: false,
      error: null,
    },
  ]);
  const [activeTabId, setActiveTabId] = useState('ff-1');
  const [urlInput, setUrlInput] = useState(initialUrl || 'https://example.com');
  const [viaTorMode, setViaTorMode] = useState(viaTorDefault);
  const [viewMode, setViewMode] = useState<'preview' | 'headers' | 'links' | 'source'>('preview');

  const activeTab = useMemo(
    () => tabs.find((t) => t.id === activeTabId) ?? tabs[0],
    [tabs, activeTabId]
  );

  const navigateTab = useCallback(
    async (tabId: string, rawUrl: string, torOverride?: boolean) => {
      const targetUrl = rawUrl.trim();
      if (!targetUrl) return;
      const useTor = torOverride ?? viaTorMode;

      setUrlInput(targetUrl);
      setTabs((prev) =>
        prev.map((t) =>
          t.id === tabId
            ? { ...t, url: targetUrl, loading: true, error: null }
            : t
        )
      );

      try {
        const res = await fetch('/api/kali/browse', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: targetUrl, viaTor: useTor }),
        });
        const payload = (await res.json()) as BrowseResponse & { error?: string };
        if (!res.ok) {
          throw new Error(payload.error || `HTTP ${res.status}`);
        }
        if (payload.packets?.length) {
          onPacketsCaptured(payload.packets);
        }
        setUrlInput(payload.finalUrl);
        setTabs((prev) =>
          prev.map((t) =>
            t.id === tabId
              ? {
                  ...t,
                  url: payload.finalUrl,
                  title: payload.title || payload.finalUrl,
                  history: t.data ? [...t.history, t.data.finalUrl] : t.history,
                  data: payload,
                  loading: false,
                  error: null,
                }
              : t
          )
        );
      } catch (err) {
        setTabs((prev) =>
          prev.map((t) =>
            t.id === tabId
              ? { ...t, loading: false, error: (err as Error).message || 'Sayfa yüklenemedi.' }
              : t
          )
        );
      }
    },
    [viaTorMode, onPacketsCaptured]
  );

  useEffect(() => {
    if (initialUrl) {
      void navigateTab(activeTabId, initialUrl, viaTorDefault);
    } else if (activeTab && !activeTab.data && !activeTab.loading && !activeTab.error) {
      void navigateTab(activeTab.id, activeTab.url, viaTorDefault);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialUrl, viaTorDefault]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (activeTab) {
      void navigateTab(activeTab.id, urlInput);
    }
  };

  return (
    <div className="flex flex-1 min-h-0 flex-col bg-[#080a0f]">
      {/* Tab Strip */}
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0d1017] px-3 py-1.5">
        <div className="flex items-center gap-1 overflow-x-auto">
          {tabs.map((tab) => {
            const selected = tab.id === activeTab?.id;
            return (
              <div
                key={tab.id}
                className={`flex items-center gap-2 rounded-lg px-3 py-1 text-xs transition-colors max-w-[200px] ${
                  selected
                    ? 'bg-[#171c28] text-white border border-sky-500/35'
                    : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveTabId(tab.id);
                    setUrlInput(tab.url);
                  }}
                  className="truncate text-left"
                >
                  {tab.loading ? 'Yükleniyor...' : tab.title}
                </button>
                {tabs.length > 1 && (
                  <button
                    type="button"
                    aria-label="Sekmeyi kapat"
                    onClick={() => {
                      setTabs((prev) => {
                        const next = prev.filter((item) => item.id !== tab.id);
                        if (activeTabId === tab.id && next[0]) {
                          setActiveTabId(next[0].id);
                          setUrlInput(next[0].url);
                        }
                        return next;
                      });
                    }}
                    className="rounded p-0.5 text-zinc-500 hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
              </div>
            );
          })}
          <button
            type="button"
            onClick={() => {
              const id = `ff-${Date.now()}`;
              const newTab: BrowserTabState = {
                id,
                title: 'Yeni Sekme',
                url: 'https://duckduckgo.com',
                history: [],
                data: null,
                loading: false,
                error: null,
              };
              setTabs((prev) => [...prev, newTab]);
              setActiveTabId(id);
              void navigateTab(id, 'https://duckduckgo.com');
            }}
            aria-label="Yeni tarayıcı sekmesi"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.07] hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setViaTorMode((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
            viaTorMode
              ? 'border-violet-400/50 bg-violet-500/15 text-violet-200'
              : 'border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]'
          }`}
        >
          <Shield className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{viaTorMode ? 'Tor Çıkış Kimliği Aktif' : 'Standart Ağ'}</span>
        </button>
      </div>

      {/* Navigation & Address Bar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] bg-[#0a0c12] px-3 py-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={!activeTab || activeTab.history.length === 0 || activeTab.loading}
            onClick={() => {
              if (!activeTab || activeTab.history.length === 0) return;
              const prevUrl = activeTab.history[activeTab.history.length - 1];
              setTabs((prev) =>
                prev.map((t) =>
                  t.id === activeTab.id ? { ...t, history: t.history.slice(0, -1) } : t
                )
              );
              void navigateTab(activeTab.id, prevUrl);
            }}
            aria-label="Geri"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/[0.07] disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={!activeTab || activeTab.loading}
            onClick={() => activeTab && void navigateTab(activeTab.id, activeTab.url)}
            aria-label="Yenile"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/[0.07] disabled:opacity-40"
          >
            <RefreshCw
              className={`h-4 w-4 ${activeTab?.loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-w-[220px] flex-1 items-center gap-2">
          <div className="flex flex-1 items-center gap-2 rounded-lg border border-white/12 bg-[#121621] px-3 py-1.5 focus-within:border-sky-400/60">
            {activeTab?.data?.finalUrl.startsWith('https://') ? (
              <Lock className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
            ) : (
              <Unlock className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
            )}
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://example.com"
              aria-label="Firefox URL çubuğu"
              className="w-full bg-transparent font-mono text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={activeTab?.loading}
            className="rounded-lg bg-sky-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-sky-500 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            Git
          </button>
        </form>

        <div className="flex items-center gap-1 rounded-lg bg-[#121621] p-0.5 border border-white/[0.07]">
          {(
            [
              { id: 'preview', label: 'Önizleme' },
              { id: 'headers', label: 'Başlıklar' },
              { id: 'links', label: 'Bağlantılar' },
              { id: 'source', label: 'Kaynak' },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setViewMode(mode.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === mode.id
                  ? 'bg-sky-600 text-white'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bookmarks + Response Info Line */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] bg-[#080a0f] px-3 py-1.5 text-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <span className="text-zinc-500 shrink-0">Yer imleri:</span>
          {FIREFOX_BOOKMARKS.map((bm) => (
            <button
              key={bm.url}
              type="button"
              onClick={() => activeTab && void navigateTab(activeTab.id, bm.url)}
              className="rounded px-2 py-0.5 text-zinc-300 hover:bg-white/[0.07] hover:text-white whitespace-nowrap shrink-0"
            >
              {bm.label}
            </button>
          ))}
        </div>

        {activeTab?.data && (
          <div className="flex items-center gap-2 font-mono text-[11.5px] text-zinc-400 tabular-nums">
            <span>HTTP {activeTab.data.statusCode}</span>
            <span aria-hidden="true">·</span>
            <span>IP {activeTab.data.resolvedIp}</span>
            <span aria-hidden="true">·</span>
            <span>{activeTab.data.latencyMs} ms</span>
            <button
              type="button"
              onClick={() =>
                onAnalyzeWithAi(
                  `Firefox ile incelediğim ${activeTab.data?.finalUrl} (${activeTab.data?.statusCode}, IP: ${activeTab.data?.resolvedIp}) sayfasının güvenlik başlıklarını ve yapısını analiz et:\n\n` +
                    activeTab.data?.headers
                      .slice(0, 15)
                      .map((h) => `${h.name}: ${h.value}`)
                      .join('\n')
                )
              }
              className="ml-1 inline-flex items-center gap-1 text-sky-400 hover:text-sky-300"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>AI İncele</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 min-h-0 overflow-hidden bg-[#06080c]">
        {activeTab?.error ? (
          <div className="m-4 rounded-xl border border-rose-500/30 bg-rose-950/30 p-4 text-sm text-rose-200">
            <div className="flex items-center gap-2 font-medium">
              <AlertTriangle className="h-4 w-4 text-rose-400" aria-hidden="true" />
              <span>Sayfa Yüklenemedi</span>
            </div>
            <p className="mt-1.5 text-xs text-rose-200/80">{activeTab.error}</p>
          </div>
        ) : !activeTab?.data ? (
          <div className="flex h-full items-center justify-center p-6 text-sm text-zinc-400">
            {activeTab?.loading ? 'Sayfa canlı sunucudan alınıyor...' : 'Başlamak için bir URL girin.'}
          </div>
        ) : viewMode === 'preview' ? (
          <iframe
            title={activeTab.data.title}
            sandbox=""
            referrerPolicy="no-referrer"
            srcDoc={activeTab.data.safeHtml}
            className="h-full w-full border-0 bg-white"
          />
        ) : viewMode === 'headers' ? (
          <div className="h-full overflow-y-auto p-4 space-y-4">
            {activeTab.data.tlsInfo && (
              <div className="rounded-xl border border-white/10 bg-[#0d111a] p-4">
                <h3 className="text-sm font-semibold text-white">TLS / SSL Sertifikası</h3>
                <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-xs text-zinc-300">
                  <div>Protokol: {activeTab.data.tlsInfo.protocol ?? '-'}</div>
                  <div>Şifreleme: {activeTab.data.tlsInfo.cipher ?? '-'}</div>
                  <div>Sağlayıcı: {activeTab.data.tlsInfo.issuer ?? '-'}</div>
                  <div>Konu: {activeTab.data.tlsInfo.subject ?? '-'}</div>
                </div>
              </div>
            )}
            <div className="rounded-xl border border-white/10 bg-[#0d111a] overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 bg-white/[0.03] text-zinc-400">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Başlık</th>
                    <th className="px-4 py-2.5 font-medium">Değer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] font-mono">
                  {activeTab.data.headers.map((h, i) => (
                    <tr key={`${h.name}-${i}`} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-2 text-sky-300 align-top whitespace-nowrap">{h.name}</td>
                      <td className="px-4 py-2 text-zinc-200 break-all">{h.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : viewMode === 'links' ? (
          <div className="h-full overflow-y-auto p-4">
            {activeTab.data.links.length === 0 ? (
              <p className="text-sm text-zinc-400">Bu sayfada harici veya gezinilebilir bağlantı bulunamadı.</p>
            ) : (
              <div className="divide-y divide-white/[0.06] rounded-xl border border-white/10 bg-[#0d111a]">
                {activeTab.data.links.map((lk, idx) => (
                  <button
                    key={`${lk.href}-${idx}`}
                    type="button"
                    onClick={() => activeTab && void navigateTab(activeTab.id, lk.href)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-xs hover:bg-white/[0.04]"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-medium text-zinc-100">{lk.text}</div>
                      <div className="truncate font-mono text-[11px] text-zinc-400">{lk.href}</div>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-sky-400" aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <pre className="h-full overflow-y-auto p-4 font-mono text-xs text-zinc-300 whitespace-pre-wrap break-all">
            {activeTab.data.rawSnippet}
          </pre>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Tor Browser & Onion Relay Circuit Monitor                               */
/* -------------------------------------------------------------------------- */

export function KaliTorApp({
  onPacketsCaptured,
  onOpenInFirefoxTor,
}: {
  onPacketsCaptured: (pkts: ServerKaliPacketInput[]) => void;
  onOpenInFirefoxTor: (url: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [data, setData] = useState<TorStatusResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [customCircuit, setCustomCircuit] = useState<TorStatusResponse['circuit'] | null>(null);
  const [targetUrl, setTargetUrl] = useState('https://check.torproject.org');

  const loadTorStatus = useCallback(
    async (searchTerm = '') => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/kali/tor?q=${encodeURIComponent(searchTerm)}`);
        const json = (await res.json()) as TorStatusResponse & { error?: string };
        if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`);
        setData(json);
        setCustomCircuit(json.circuit);
        if (json.packets?.length) {
          onPacketsCaptured(json.packets);
        }
      } catch (err) {
        setError((err as Error).message || 'Tor ağı verileri alınamadı.');
      } finally {
        setLoading(false);
      }
    },
    [onPacketsCaptured]
  );

  useEffect(() => {
    void loadTorStatus();
  }, [loadTorStatus]);

  const rotateCircuit = () => {
    if (!data || data.relays.length < 3) return;
    const guards = data.relays.filter((r) => r.role === 'Guard');
    const middles = data.relays.filter((r) => r.role === 'Middle');
    const exits = data.relays.filter((r) => r.role === 'Exit');
    const pick = <T,>(arr: T[], fallback: T): T =>
      arr.length > 0 ? arr[Math.floor(Math.random() * arr.length)] : fallback;

    const g = pick(guards, data.relays[0]);
    const m = pick(
      middles.filter((r) => r.fingerprint !== g.fingerprint),
      data.relays[1]
    );
    const e = pick(
      exits.filter((r) => r.fingerprint !== g.fingerprint && r.fingerprint !== m.fingerprint),
      data.relays[2]
    );
    setCustomCircuit({ guard: g, middle: m, exit: e });
  };

  const activeCircuit = customCircuit ?? data?.circuit;

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-[#07090e] p-4 sm:p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
        <div>
          <h2 className="text-base font-semibold text-white">Tor Ağı ve Röle Keşfi</h2>
          <p className="mt-0.5 text-xs text-zinc-400">
            Tor Project Onionoo dizininden canlı Guard, Middle ve Exit düğümleri
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={rotateCircuit}
            disabled={!data || data.relays.length < 3}
            className="inline-flex items-center gap-1.5 rounded-lg border border-violet-400/40 bg-violet-500/15 px-3 py-1.5 text-xs font-medium text-violet-200 hover:bg-violet-500/25 disabled:opacity-40 whitespace-nowrap"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Yeni Devre Kur</span>
          </button>
          <button
            type="button"
            onClick={() => void loadTorStatus(query)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-500 disabled:opacity-50 whitespace-nowrap"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Düğüm Listesini Yenile</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 p-3 text-xs text-rose-200">
          {error}
        </div>
      )}

      {/* Active 3-Hop Circuit */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-white/10 bg-[#0d111a] p-4">
          <div className="text-xs text-zinc-400">Çıkış IP Kontrolü</div>
          <div className="mt-1 font-mono text-sm font-semibold text-white tabular-nums">
            {data?.serverExitIp || 'Sorgulanıyor...'}
          </div>
          <div className="mt-1 text-xs text-zinc-400">
            {data?.isTorExit ? 'Tor Çıkış Düğümü Doğrulandı' : 'Doğrudan Bulut Çıkışı (Tor Dizin Modu)'}
          </div>
        </div>

        {(
          [
            { label: '1. Giriş (Guard)', relay: activeCircuit?.guard },
            { label: '2. Ara Röle (Middle)', relay: activeCircuit?.middle },
            { label: '3. Çıkış (Exit)', relay: activeCircuit?.exit },
          ] as const
        ).map((hop) => (
          <div key={hop.label} className="rounded-xl border border-white/10 bg-[#0d111a] p-4">
            <div className="text-xs text-violet-300">{hop.label}</div>
            <div className="mt-1 truncate text-sm font-semibold text-white">
              {hop.relay ? `${hop.relay.nickname} (${hop.relay.country})` : 'Bekleniyor'}
            </div>
            <div className="mt-1 truncate font-mono text-xs text-zinc-400 tabular-nums">
              {hop.relay ? `${hop.relay.ip}:${hop.relay.orPort} · ${hop.relay.bandwidthKbps} KB/s` : '-'}
            </div>
          </div>
        ))}
      </div>

      {/* Launch URL with Tor Identity + Search Relays */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onOpenInFirefoxTor(targetUrl);
          }}
          className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0d111a] p-3"
        >
          <Globe className="h-4 w-4 shrink-0 text-violet-400" aria-hidden="true" />
          <input
            type="text"
            value={targetUrl}
            onChange={(e) => setTargetUrl(e.target.value)}
            placeholder="https://check.torproject.org"
            className="min-w-0 flex-1 bg-transparent font-mono text-xs text-white focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-violet-500 whitespace-nowrap shrink-0"
          >
            Tor Kimliğiyle Aç
          </button>
        </form>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void loadTorStatus(query);
          }}
          className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0d111a] p-3"
        >
          <Search className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ülke kodu veya röle adı ara (ör. de, nl, ch)"
            className="min-w-0 flex-1 bg-transparent text-xs text-white placeholder:text-zinc-500 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-lg border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-white hover:bg-white/[0.12] whitespace-nowrap shrink-0"
          >
            Röle Ara
          </button>
        </form>
      </div>

      {/* Live Onionoo Relay Table */}
      <div className="rounded-xl border border-white/10 bg-[#0d111a] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-white/[0.03] text-zinc-400">
              <tr>
                <th className="px-4 py-2.5 font-medium">Röle Adı</th>
                <th className="px-4 py-2.5 font-medium">Rol</th>
                <th className="px-4 py-2.5 font-medium">Ülke</th>
                <th className="px-4 py-2.5 font-medium">IP : ORPort</th>
                <th className="px-4 py-2.5 font-medium">Ağ / AS</th>
                <th className="px-4 py-2.5 font-medium text-right">Bant Genişliği</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {(data?.relays ?? []).map((relay) => (
                <tr key={relay.fingerprint || relay.nickname} className="hover:bg-white/[0.03]">
                  <td className="px-4 py-2.5 font-medium text-white">{relay.nickname}</td>
                  <td className="px-4 py-2.5 text-violet-300">{relay.role}</td>
                  <td className="px-4 py-2.5 text-zinc-300">{relay.country} · {relay.countryName}</td>
                  <td className="px-4 py-2.5 font-mono text-zinc-300 tabular-nums">
                    {relay.ip}:{relay.orPort}
                  </td>
                  <td className="px-4 py-2.5 text-zinc-400 truncate max-w-[220px]">{relay.asName}</td>
                  <td className="px-4 py-2.5 font-mono text-right text-emerald-300 tabular-nums">
                    {relay.bandwidthKbps.toLocaleString('tr-TR')} KB/s
                  </td>
                </tr>
              ))}
              {!loading && (!data || data.relays.length === 0) && (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-zinc-400">
                    Canlı Tor düğüm listesi boş veya şu anda ulaşılamıyor.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. OSINT Recon Center (DNS, TLS, RDAP, Subdomains, Security Headers)       */
/* -------------------------------------------------------------------------- */

export function KaliOsintApp({
  initialTarget,
  onPacketsCaptured,
  onAnalyzeWithAi,
}: {
  initialTarget?: string;
  onPacketsCaptured: (pkts: ServerKaliPacketInput[]) => void;
  onAnalyzeWithAi: (prompt: string) => void;
}) {
  const [target, setTarget] = useState(initialTarget || 'cloudflare.com');
  const [result, setResult] = useState<OsintResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runSearch = useCallback(
    async (domainOrIp: string) => {
      const cleaned = domainOrIp.trim();
      if (!cleaned) return;
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/kali/osint', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ target: cleaned }),
        });
        const json = (await res.json()) as OsintResponse & { error?: string };
        if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`);
        setResult(json);
        if (json.packets?.length) {
          onPacketsCaptured(json.packets);
        }
      } catch (err) {
        setError((err as Error).message || 'OSINT taraması başarısız oldu.');
      } finally {
        setLoading(false);
      }
    },
    [onPacketsCaptured]
  );

  useEffect(() => {
    if (initialTarget) {
      setTarget(initialTarget);
      void runSearch(initialTarget);
    }
  }, [initialTarget, runSearch]);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-[#07090e] p-4 sm:p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
        <div>
          <h2 className="text-base font-semibold text-white">OSINT İstihbarat ve Pasif Keşif</h2>
          <p className="mt-0.5 text-xs text-zinc-400">
            Canlı DNS kayıtları, RDAP/WHOIS, TLS sertifika SAN listesi, alt alan adları (crt.sh) ve HTTP güvenlik denetimi
          </p>
        </div>

        {result && (
          <button
            type="button"
            onClick={() =>
              onAnalyzeWithAi(
                `OSINT raporumu güvenlik açısından yorumla (${result.target} / ${result.resolvedIp}):\n` +
                  `DNS A: ${result.dns.a.join(', ')}\n` +
                  `NS: ${result.dns.ns.join(', ')}\n` +
                  `TLS: ${result.tls.protocol} (${result.tls.issuer})\n` +
                  `Alt alan adları: ${result.subdomains.slice(0, 10).join(', ')}\n` +
                  `Güvenlik Başlıkları: ${result.httpAudit.securityHeaders
                    .map((h) => `${h.header}=${h.present ? 'VAR' : 'YOK'}`)
                    .join(', ')}`
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/40 bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-300 hover:bg-sky-500/20 whitespace-nowrap"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Bulguyu Vexa AI ile İncele</span>
          </button>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void runSearch(target);
        }}
        className="flex flex-wrap items-center gap-2"
      >
        <div className="flex min-w-[240px] flex-1 items-center gap-2 rounded-xl border border-white/12 bg-[#0d111a] px-3.5 py-2 focus-within:border-sky-400/60">
          <Search className="h-4 w-4 text-zinc-400 shrink-0" aria-hidden="true" />
          <input
            type="text"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            placeholder="Alan adı veya herkese açık IP (ör. github.com)"
            className="w-full bg-transparent font-mono text-xs text-white placeholder:text-zinc-500 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-500 disabled:opacity-50 whitespace-nowrap"
        >
          {loading ? 'Taranıyor...' : 'OSINT Başlat'}
        </button>
      </form>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 p-3 text-xs text-rose-200">
          {error}
        </div>
      )}

      {!result && !loading && !error && (
        <div className="rounded-xl border border-white/10 bg-[#0d111a] p-6 text-center text-xs text-zinc-400">
          Hedef alan adını girip OSINT Başlat düğmesine basın. Örnekler: cloudflare.com, github.com, openai.com.
        </div>
      )}

      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* DNS Records */}
          <div className="rounded-xl border border-white/10 bg-[#0d111a] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">DNS Kayıtları</h3>
              <span className="font-mono text-xs text-sky-300 tabular-nums">{result.resolvedIp}</span>
            </div>
            <div className="space-y-2 font-mono text-xs">
              <div>
                <span className="text-zinc-400">A: </span>
                <span className="text-zinc-100">{result.dns.a.join(', ') || '-'}</span>
              </div>
              <div>
                <span className="text-zinc-400">AAAA: </span>
                <span className="text-zinc-100 break-all">{result.dns.aaaa.join(', ') || '-'}</span>
              </div>
              <div>
                <span className="text-zinc-400">NS: </span>
                <span className="text-zinc-100">{result.dns.ns.join(', ') || '-'}</span>
              </div>
              <div>
                <span className="text-zinc-400">MX: </span>
                <span className="text-zinc-100">
                  {result.dns.mx.map((m) => `${m.priority} ${m.exchange}`).join(' · ') || '-'}
                </span>
              </div>
              <div>
                <span className="text-zinc-400">TXT: </span>
                <div className="mt-1 space-y-1 text-[11px] text-zinc-300 break-all">
                  {result.dns.txt.length ? result.dns.txt.map((t, i) => <div key={i}>{t}</div>) : '-'}
                </div>
              </div>
            </div>
          </div>

          {/* TLS + RDAP */}
          <div className="rounded-xl border border-white/10 bg-[#0d111a] p-4 space-y-3">
            <h3 className="text-sm font-semibold text-white">TLS Sertifikası & RDAP</h3>
            <div className="space-y-1.5 font-mono text-xs text-zinc-300">
              <div>TLS: {result.tls.available ? `${result.tls.protocol} (${result.tls.cipher})` : 'Yok'}</div>
              <div>Sağlayıcı: {result.tls.issuer || '-'}</div>
              <div>Geçerlilik Sonu: {result.tls.validTo || '-'}</div>
              <div>Kayıt Kuruluşu (RDAP): {result.rdap.registrar || '-'}</div>
              <div>Handle: {result.rdap.handle || '-'}</div>
              <div>robots.txt: {result.httpAudit.hasRobotsTxt ? 'Mevcut' : 'Yok'} · security.txt: {result.httpAudit.hasSecurityTxt ? 'Mevcut' : 'Yok'}</div>
            </div>
          </div>

          {/* Security Headers */}
          <div className="rounded-xl border border-white/10 bg-[#0d111a] p-4 space-y-3">
            <h3 className="text-sm font-semibold text-white">HTTP Güvenlik Başlıkları</h3>
            <div className="divide-y divide-white/[0.06] text-xs">
              {result.httpAudit.securityHeaders.map((h) => (
                <div key={h.header} className="flex items-center justify-between gap-2 py-2">
                  <span className="font-mono text-zinc-200 truncate">{h.header}</span>
                  <span
                    className={`inline-flex items-center gap-1 shrink-0 font-medium ${
                      h.present ? 'text-emerald-300' : 'text-amber-300'
                    }`}
                  >
                    {h.present ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Mevcut</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Eksik</span>
                      </>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Certificate Transparency Subdomains */}
          <div className="rounded-xl border border-white/10 bg-[#0d111a] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Alt Alan Adları (crt.sh)</h3>
              <span className="text-xs text-zinc-400 tabular-nums">{result.subdomains.length} kayıt</span>
            </div>
            <div className="max-h-56 overflow-y-auto font-mono text-xs text-sky-300 space-y-1">
              {result.subdomains.length ? (
                result.subdomains.map((sub) => (
                  <div key={sub} className="truncate">
                    {sub}
                  </div>
                ))
              ) : (
                <div className="text-zinc-400">Alt alan adı kaydı bulunamadı.</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Nmap Online TCP Port & Banner Scanner                                   */
/* -------------------------------------------------------------------------- */

const NMAP_PROFILES: Array<{ id: string; label: string; ports: string }> = [
  { id: 'common', label: 'Yaygın 14 Port', ports: '21,22,25,53,80,110,143,443,587,993,3306,5432,8080,8443' },
  { id: 'web', label: 'Web & Proxy', ports: '80,443,3000,8000,8080,8443' },
  { id: 'mail', label: 'E-posta Servisleri', ports: '25,110,143,465,587,993,995' },
];

export function KaliNmapApp({
  initialTarget,
  onPacketsCaptured,
  onAnalyzeWithAi,
}: {
  initialTarget?: string;
  onPacketsCaptured: (pkts: ServerKaliPacketInput[]) => void;
  onAnalyzeWithAi: (prompt: string) => void;
}) {
  const [target, setTarget] = useState(initialTarget || 'scanme.nmap.org');
  const [portsInput, setPortsInput] = useState(NMAP_PROFILES[0].ports);
  const [result, setResult] = useState<NmapResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runScan = useCallback(
    async (host: string, portsStr: string) => {
      const cleaned = host.trim();
      if (!cleaned) return;
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/kali/nmap', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ target: cleaned, ports: portsStr }),
        });
        const json = (await res.json()) as NmapResponse & { error?: string };
        if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`);
        setResult(json);
        if (json.packets?.length) {
          onPacketsCaptured(json.packets);
        }
      } catch (err) {
        setError((err as Error).message || 'Nmap taraması başarısız oldu.');
      } finally {
        setLoading(false);
      }
    },
    [onPacketsCaptured]
  );

  useEffect(() => {
    if (initialTarget) {
      setTarget(initialTarget);
      void runScan(initialTarget, portsInput);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTarget]);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-[#07090e] p-4 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
        <div>
          <h2 className="text-base font-semibold text-white">Nmap Ağ ve Port Tarayıcı</h2>
          <p className="mt-0.5 text-xs text-zinc-400">
            Canlı TCP port erişilebilirliği, servis eşleştirmesi ve banner yakalama
          </p>
        </div>

        {result && (
          <button
            type="button"
            onClick={() =>
              onAnalyzeWithAi(
                `Nmap TCP port tarama sonucumu analiz et (${result.target} · ${result.resolvedIp}):\n` +
                  result.ports
                    .map((p) => `${p.port}/tcp  ${p.state}  ${p.service} (${p.latencyMs} ms) ${p.banner}`)
                    .join('\n')
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/40 bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-300 hover:bg-sky-500/20 whitespace-nowrap"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sonucu Vexa AI ile Yorumla</span>
          </button>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void runScan(target, portsInput);
        }}
        className="space-y-3"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <div className="md:col-span-5 flex items-center gap-2 rounded-xl border border-white/12 bg-[#0d111a] px-3 py-2">
            <Radar className="h-4 w-4 text-sky-400 shrink-0" aria-hidden="true" />
            <input
              type="text"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              placeholder="scanme.nmap.org"
              aria-label="Nmap hedefi"
              className="w-full bg-transparent font-mono text-xs text-white focus:outline-none"
            />
          </div>
          <div className="md:col-span-5 flex items-center gap-2 rounded-xl border border-white/12 bg-[#0d111a] px-3 py-2">
            <Server className="h-4 w-4 text-zinc-400 shrink-0" aria-hidden="true" />
            <input
              type="text"
              value={portsInput}
              onChange={(e) => setPortsInput(e.target.value)}
              placeholder="22,80,443"
              aria-label="Taranacak portlar"
              className="w-full bg-transparent font-mono text-xs text-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="md:col-span-2 rounded-xl bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-500 disabled:opacity-50 whitespace-nowrap"
          >
            {loading ? 'Taranıyor...' : 'Taramayı Başlat'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-zinc-500">Profiller:</span>
          {NMAP_PROFILES.map((prof) => (
            <button
              key={prof.id}
              type="button"
              onClick={() => setPortsInput(prof.ports)}
              className="rounded-lg border border-white/10 bg-[#0d111a] px-2.5 py-1 text-zinc-300 hover:border-sky-500/40 hover:text-white"
            >
              {prof.label}
            </button>
          ))}
        </div>
      </form>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 p-3 text-xs text-rose-200">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-300 font-mono tabular-nums">
            <span>Hedef: {result.target} ({result.resolvedIp})</span>
            <span aria-hidden="true">·</span>
            <span>Süre: {result.scanDurationMs} ms</span>
            <span aria-hidden="true">·</span>
            <span>
              Açık Port: {result.ports.filter((p) => p.state === 'open').length} / {result.ports.length}
            </span>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0d111a] overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 bg-white/[0.03] text-zinc-400">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Port / Protokol</th>
                  <th className="px-4 py-2.5 font-medium">Durum</th>
                  <th className="px-4 py-2.5 font-medium">Servis</th>
                  <th className="px-4 py-2.5 font-medium text-right">Gecikme</th>
                  <th className="px-4 py-2.5 font-medium">Banner / Yanıt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] font-mono">
                {result.ports.map((p) => (
                  <tr key={p.port} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-2 text-white tabular-nums">{p.port}/tcp</td>
                    <td
                      className={`px-4 py-2 font-medium ${
                        p.state === 'open'
                          ? 'text-emerald-300'
                          : p.state === 'closed'
                            ? 'text-rose-300'
                            : 'text-amber-300'
                      }`}
                    >
                      {p.state}
                    </td>
                    <td className="px-4 py-2 text-sky-300">{p.service}</td>
                    <td className="px-4 py-2 text-right text-zinc-300 tabular-nums">{p.latencyMs} ms</td>
                    <td className="px-4 py-2 text-zinc-400 truncate max-w-[260px]">{p.banner || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Wireshark — Live Packet & Protocol Inspector                            */
/* -------------------------------------------------------------------------- */

export function KaliWiresharkApp({
  packets,
  isCapturing,
  onToggleCapture,
  onClearPackets,
  onRunLiveProbe,
}: {
  packets: ClientKaliPacket[];
  isCapturing: boolean;
  onToggleCapture: () => void;
  onClearPackets: () => void;
  onRunLiveProbe: () => void;
}) {
  const [filterText, setFilterText] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filteredPackets = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return packets;
    return packets.filter(
      (p) =>
        p.protocol.toLowerCase().includes(q) ||
        p.source.toLowerCase().includes(q) ||
        p.destination.toLowerCase().includes(q) ||
        p.info.toLowerCase().includes(q) ||
        String(p.port).includes(q)
    );
  }, [packets, filterText]);

  const selectedPacket = useMemo(
    () =>
      filteredPackets.find((p) => p.id === selectedId) ??
      filteredPackets[filteredPackets.length - 1] ??
      null,
    [filteredPackets, selectedId]
  );

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(packets, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vexa-wireshark-capture-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-1 min-h-0 flex-col bg-[#07090e]">
      {/* Wireshark Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0d1017] px-3 py-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleCapture}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
              isCapturing
                ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-white/[0.06] text-zinc-200 border border-white/10'
            }`}
          >
            {isCapturing ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Yakalamayı Durdur</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Yakalamayı Başlat</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onRunLiveProbe}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-500 whitespace-nowrap"
          >
            <Network className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Canlı Trafik Yakala</span>
          </button>

          <button
            type="button"
            onClick={onClearPackets}
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-white/[0.07]"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Temizle</span>
          </button>

          <button
            type="button"
            disabled={packets.length === 0}
            onClick={handleExportJson}
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-white/[0.07] disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Dışa Aktar</span>
          </button>
        </div>

        <div className="flex min-w-[200px] flex-1 max-w-sm items-center gap-2 rounded-lg border border-white/12 bg-[#121621] px-3 py-1.5">
          <Search className="h-3.5 w-3.5 text-zinc-400 shrink-0" aria-hidden="true" />
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Ekran filtresi: dns, tls, https, tcp, tor"
            aria-label="Wireshark ekran filtresi"
            className="w-full bg-transparent font-mono text-xs text-white placeholder:text-zinc-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Packet List Table */}
      <div className="flex-1 min-h-0 overflow-y-auto border-b border-white/[0.08]">
        <table className="w-full text-left font-mono text-xs">
          <thead className="sticky top-0 bg-[#0f131c] border-b border-white/10 text-zinc-400">
            <tr>
              <th className="px-3 py-2 font-medium w-14">No.</th>
              <th className="px-3 py-2 font-medium w-28">Zaman</th>
              <th className="px-3 py-2 font-medium w-32">Kaynak</th>
              <th className="px-3 py-2 font-medium w-36">Hedef</th>
              <th className="px-3 py-2 font-medium w-24">Protokol</th>
              <th className="px-3 py-2 font-medium w-20 text-right">Boyut</th>
              <th className="px-3 py-2 font-medium">Bilgi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {filteredPackets.map((pkt) => {
              const isSelected = selectedPacket?.id === pkt.id;
              const protoColor =
                pkt.protocol === 'DNS'
                  ? 'text-sky-300'
                  : pkt.protocol === 'TLSv1.3'
                    ? 'text-emerald-300'
                    : pkt.protocol === 'TOR-DIR'
                      ? 'text-violet-300'
                      : pkt.protocol === 'TCP'
                        ? 'text-amber-300'
                        : 'text-zinc-100';

              return (
                <tr
                  key={pkt.id}
                  onClick={() => setSelectedId(pkt.id)}
                  className={`cursor-pointer transition-colors ${
                    isSelected ? 'bg-sky-500/20' : 'hover:bg-white/[0.04]'
                  }`}
                >
                  <td className="px-3 py-1.5 text-zinc-400 tabular-nums">{pkt.no}</td>
                  <td className="px-3 py-1.5 text-zinc-400 tabular-nums">{pkt.timestamp}</td>
                  <td className="px-3 py-1.5 text-zinc-200 truncate">{pkt.source}</td>
                  <td className="px-3 py-1.5 text-zinc-200 truncate">{pkt.destination}</td>
                  <td className={`px-3 py-1.5 font-semibold ${protoColor}`}>{pkt.protocol}</td>
                  <td className="px-3 py-1.5 text-right text-zinc-300 tabular-nums">{pkt.length}</td>
                  <td className="px-3 py-1.5 text-zinc-300 truncate max-w-[380px]">{pkt.info}</td>
                </tr>
              );
            })}
            {filteredPackets.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center font-sans text-xs text-zinc-400">
                  Henüz yakalanmış paket yok. "Canlı Trafik Yakala" butonuna basın veya Firefox, Tor, OSINT, Nmap ve Terminal araçlarını kullanın.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Bottom Packet OSI Layer & Raw Payload Inspector */}
      {selectedPacket && (
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.08] bg-[#0a0c12] max-h-[210px] overflow-y-auto">
          <div className="p-3 font-mono text-xs space-y-1.5">
            <div className="text-[11px] font-sans font-semibold text-zinc-400">
              Katman İncelemesi (Paket #{selectedPacket.no})
            </div>
            <div className="text-sky-300">{selectedPacket.layers.frame}</div>
            <div className="text-emerald-300">{selectedPacket.layers.transport}</div>
            <div className="text-zinc-200">{selectedPacket.layers.application}</div>
            <div className="text-zinc-400 tabular-nums">
              Port: {selectedPacket.port} · Süre: {selectedPacket.latencyMs} ms · Durum: {selectedPacket.status}
            </div>
          </div>

          <div className="p-3 font-mono text-xs">
            <div className="text-[11px] font-sans font-semibold text-zinc-400 mb-1">
              Yük ve Başlık Özeti
            </div>
            <pre className="whitespace-pre-wrap break-all text-zinc-300 leading-relaxed">
              {selectedPacket.payloadPreview}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
