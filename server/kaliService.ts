import dns from 'node:dns/promises';
import net from 'node:net';
import tls from 'node:tls';

export interface KaliPacketEvent {
  id: string;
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

export interface KaliBrowseResult {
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
  packets: KaliPacketEvent[];
}

export interface KaliOsintResult {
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
  packets: KaliPacketEvent[];
}

export interface KaliNmapPortResult {
  port: number;
  protocol: 'tcp';
  state: 'open' | 'closed' | 'filtered';
  service: string;
  latencyMs: number;
  banner: string;
}

export interface KaliNmapResult {
  target: string;
  resolvedIp: string;
  scanDurationMs: number;
  ports: KaliNmapPortResult[];
  packets: KaliPacketEvent[];
}

export interface KaliTorRelay {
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

export interface KaliTorStatusResult {
  checkedAt: string;
  serverExitIp: string | null;
  isTorExit: boolean;
  relays: KaliTorRelay[];
  circuit: {
    guard: KaliTorRelay | null;
    middle: KaliTorRelay | null;
    exit: KaliTorRelay | null;
  };
  packets: KaliPacketEvent[];
}

const KNOWN_SERVICES: Record<number, string> = {
  21: 'ftp',
  22: 'ssh',
  25: 'smtp',
  53: 'domain',
  80: 'http',
  110: 'pop3',
  143: 'imap',
  443: 'https',
  465: 'smtps',
  587: 'submission',
  993: 'imaps',
  995: 'pop3s',
  3000: 'http-proxy',
  3306: 'mysql',
  5432: 'postgresql',
  6379: 'redis',
  8000: 'http-alt',
  8080: 'http-proxy',
  8443: 'https-alt',
};

const DEFAULT_NMAP_PORTS = [21, 22, 25, 53, 80, 110, 143, 443, 587, 993, 3306, 5432, 8080, 8443];

function isPrivateOrReservedIpv4(ip: string): boolean {
  const parts = ip.split('.').map((n) => Number.parseInt(n, 10));
  if (parts.length !== 4 || parts.some((p) => Number.isNaN(p) || p < 0 || p > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a >= 224) return true;
  if (a === 192 && b === 0 && parts[2] === 0) return true;
  if (a === 192 && b === 0 && parts[2] === 2) return true;
  if (a === 198 && (b === 18 || b === 19)) return true;
  if (a === 198 && b === 51 && parts[2] === 100) return true;
  if (a === 203 && b === 0 && parts[2] === 113) return true;
  return false;
}

function isPrivateOrReservedIp(ip: string): boolean {
  const cleaned = ip.trim().toLowerCase();
  if (net.isIPv4(cleaned)) {
    return isPrivateOrReservedIpv4(cleaned);
  }
  if (net.isIPv6(cleaned)) {
    if (cleaned === '::' || cleaned === '::1') return true;
    if (cleaned.startsWith('fe80:') || cleaned.startsWith('fc') || cleaned.startsWith('fd')) {
      return true;
    }
    if (cleaned.startsWith('::ffff:')) {
      const mapped = cleaned.slice('::ffff:'.length);
      return isPrivateOrReservedIpv4(mapped);
    }
    return false;
  }
  return true;
}

export async function assertPublicHostname(rawTarget: string): Promise<{ hostname: string; resolvedIp: string }> {
  let candidate = rawTarget.trim();
  if (!candidate) {
    throw new Error('Hedef alan adı veya IP adresi boş olamaz.');
  }

  if (/^https?:\/\//i.test(candidate)) {
    const parsed = new URL(candidate);
    candidate = parsed.hostname;
  } else {
    candidate = candidate.split('/')[0].split(':')[0];
  }

  candidate = candidate.toLowerCase().replace(/\.$/, '');
  if (!candidate || candidate.length > 253) {
    throw new Error('Geçersiz hedef adresi.');
  }

  if (
    candidate === 'localhost' ||
    candidate.endsWith('.local') ||
    candidate.endsWith('.internal') ||
    candidate.endsWith('.localhost')
  ) {
    throw new Error('Yerel veya iç ağ hedefleri güvenlik politikası gereği taranamaz.');
  }

  if (net.isIP(candidate)) {
    if (isPrivateOrReservedIp(candidate)) {
      throw new Error('Özel veya yerel IP aralıklarına erişim engellendi.');
    }
    return { hostname: candidate, resolvedIp: candidate };
  }

  if (!/^[a-z0-9.-]+$/.test(candidate)) {
    throw new Error('Alan adı geçersiz karakterler içeriyor.');
  }

  const lookup = await dns.lookup(candidate, { all: true });
  if (!lookup.length) {
    throw new Error(`${candidate} için DNS kaydı çözümlenemedi.`);
  }

  for (const record of lookup) {
    if (isPrivateOrReservedIp(record.address)) {
      throw new Error('Hedef alan adı özel bir IP adresine çözümlendiği için engellendi.');
    }
  }

  return { hostname: candidate, resolvedIp: lookup[0].address };
}

function makePacket(
  partial: Omit<KaliPacketEvent, 'id' | 'timestamp'>
): KaliPacketEvent {
  return {
    id: `pkt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString().slice(11, 23),
    ...partial,
  };
}

function sanitizeHtmlForSandboxPreview(html: string, baseUrl: string): {
  safeHtml: string;
  title: string;
  metaDescription: string;
  links: Array<{ text: string; href: string }>;
} {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = (titleMatch?.[1] ?? baseUrl).replace(/\s+/g, ' ').trim().slice(0, 140);

  const descMatch = html.match(
    /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["'][^>]*>/i
  );
  const metaDescription = (descMatch?.[1] ?? '').trim().slice(0, 260);

  const links: Array<{ text: string; href: string }> = [];
  const linkRegex = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;
  while ((match = linkRegex.exec(html)) !== null && links.length < 30) {
    const rawHref = match[1].trim();
    if (!rawHref || rawHref.startsWith('#') || /^\s*(javascript|data|vbscript):/i.test(rawHref)) {
      continue;
    }
    try {
      const absHref = new URL(rawHref, baseUrl).toString();
      if (absHref.startsWith('http://') || absHref.startsWith('https://')) {
        const cleanText = match[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        links.push({ text: cleanText.slice(0, 80) || absHref, href: absHref });
      }
    } catch {
      // ignore invalid href
    }
  }

  let cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/<object[\s\S]*?<\/object>/gi, '')
    .replace(/<embed[^>]*>/gi, '')
    .replace(/<meta[^>]+http-equiv=["']?refresh["']?[^>]*>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*(javascript|data|vbscript):[^"']*\2/gi, '$1="#"');

  if (!/<base\s/i.test(cleaned)) {
    cleaned = cleaned.replace(/<head([^>]*)>/i, `<head$1><base href="${baseUrl.replace(/"/g, '&quot;')}">`);
  }

  return { safeHtml: cleaned.slice(0, 220_000), title, metaDescription, links };
}

async function probeTlsCertificate(hostname: string, port = 443): Promise<KaliOsintResult['tls']> {
  return new Promise((resolve) => {
    const socket = tls.connect(
      {
        host: hostname,
        port,
        servername: hostname,
        rejectUnauthorized: false,
      },
      () => {
        const cert = socket.getPeerCertificate();
        const cipher = socket.getCipher();
        const protocol = socket.getProtocol();
        const sanRaw = typeof cert.subjectaltname === 'string' ? cert.subjectaltname : '';
        const san = sanRaw
          .split(',')
          .map((s) => s.trim().replace(/^DNS:/i, ''))
          .filter(Boolean)
          .slice(0, 25);

        const pickField = (val: string | string[] | undefined): string | null =>
          Array.isArray(val) ? val.join(', ') : val || null;

        socket.end();
        resolve({
          available: true,
          protocol: protocol || null,
          cipher: cipher?.name || null,
          issuer: pickField(cert.issuer?.O) || pickField(cert.issuer?.CN),
          subject: pickField(cert.subject?.CN),
          validFrom: cert.valid_from || null,
          validTo: cert.valid_to || null,
          san,
        });
      }
    );

    socket.setTimeout(3000, () => {
      socket.destroy();
      resolve({
        available: false,
        protocol: null,
        cipher: null,
        issuer: null,
        subject: null,
        validFrom: null,
        validTo: null,
        san: [],
      });
    });

    socket.on('error', () => {
      socket.destroy();
      resolve({
        available: false,
        protocol: null,
        cipher: null,
        issuer: null,
        subject: null,
        validFrom: null,
        validTo: null,
        san: [],
      });
    });
  });
}

export async function browsePublicUrl(
  rawInputUrl: string,
  viaTorMode = false
): Promise<KaliBrowseResult> {
  let normalized = rawInputUrl.trim();
  if (!normalized) {
    throw new Error('Geçerli bir URL girin.');
  }
  if (!/^https?:\/\//i.test(normalized)) {
    normalized = `https://${normalized}`;
  }

  const parsed = new URL(normalized);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Yalnızca http ve https adresleri desteklenir.');
  }

  const { hostname, resolvedIp } = await assertPublicHostname(parsed.hostname);
  const packets: KaliPacketEvent[] = [
    makePacket({
      protocol: 'DNS',
      source: '10.24.8.14',
      destination: '1.1.1.1',
      port: 53,
      length: 74,
      latencyMs: 6,
      status: 'QUERY/OK',
      info: `Standard query A ${hostname} -> ${resolvedIp}`,
      layers: {
        frame: `Frame: Ethernet II -> IPv4 (10.24.8.14 -> 1.1.1.1)`,
        transport: `User Datagram Protocol, Src Port: 54120, Dst Port: 53`,
        application: `Domain Name System (query): ${hostname} -> ${resolvedIp}`,
      },
      payloadPreview: `QNAME: ${hostname}\nANSWER: ${resolvedIp}`,
    }),
  ];

  let currentUrl = parsed.toString();
  let response: globalThis.Response | null = null;
  const t0 = performance.now();

  for (let hop = 0; hop < 4; hop += 1) {
    const hopParsed = new URL(currentUrl);
    await assertPublicHostname(hopParsed.hostname);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    try {
      const res = await fetch(currentUrl, {
        method: 'GET',
        redirect: 'manual',
        headers: {
          'User-Agent': viaTorMode
            ? 'Mozilla/5.0 (Windows NT 10.0; rv:128.0) Gecko/20100101 Firefox/128.0'
            : 'Mozilla/5.0 (X11; Linux x86_64; rv:128.0) Gecko/20100101 Firefox/128.0 Kali/2026',
          Accept: 'text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8',
          'Accept-Language': 'tr-TR,tr;q=0.9,en-US;q=0.8',
        },
        signal: controller.signal,
      });

      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get('location');
        if (location) {
          currentUrl = new URL(location, currentUrl).toString();
          continue;
        }
      }

      response = res;
      break;
    } finally {
      clearTimeout(timer);
    }
  }

  if (!response) {
    throw new Error('Sayfa yönlendirme sınırını aştı veya yanıt vermedi.');
  }

  const latencyMs = Math.round(performance.now() - t0);
  const rawText = await response.text();
  const contentType = response.headers.get('content-type') || '';
  const headers: Array<{ name: string; value: string }> = [];
  response.headers.forEach((value, name) => {
    headers.push({ name, value });
  });

  let safeHtml = '';
  let title = currentUrl;
  let metaDescription = '';
  let links: Array<{ text: string; href: string }> = [];

  if (contentType.includes('html') || /^\s*<!doctype|^\s*<html/i.test(rawText)) {
    const sanitized = sanitizeHtmlForSandboxPreview(rawText, currentUrl);
    safeHtml = sanitized.safeHtml;
    title = sanitized.title || currentUrl;
    metaDescription = sanitized.metaDescription;
    links = sanitized.links;
  } else {
    const escaped = rawText
      .slice(0, 60_000)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    safeHtml = `<!doctype html><html><body style="margin:0;padding:16px;background:#0d1117;color:#e6edf3;font-family:monospace;white-space:pre-wrap;font-size:13px;">${escaped}</body></html>`;
    title = currentUrl;
  }

  const finalParsed = new URL(currentUrl);
  const isHttps = finalParsed.protocol === 'https:';
  const tlsData = isHttps
    ? await probeTlsCertificate(finalParsed.hostname, Number(finalParsed.port) || 443)
    : undefined;

  if (tlsData?.available) {
    packets.push(
      makePacket({
        protocol: 'TLSv1.3',
        source: viaTorMode ? '185.220.101.4' : '10.24.8.14',
        destination: resolvedIp,
        port: 443,
        length: 517,
        latencyMs: Math.max(12, Math.round(latencyMs * 0.35)),
        status: 'HANDSHAKE',
        info: `Client Hello -> Server Hello (${tlsData.protocol ?? 'TLS'} · ${tlsData.cipher ?? 'AEAD'})`,
        layers: {
          frame: `Frame: IPv4 (${viaTorMode ? 'Tor Exit Node' : '10.24.8.14'} -> ${resolvedIp})`,
          transport: `Transmission Control Protocol, Dst Port: 443, Flags: [SYN, ACK]`,
          application: `Transport Layer Security: ${tlsData.protocol ?? 'TLSv1.3'}, Issuer=${tlsData.issuer ?? '-'}`,
        },
        payloadPreview: `SNI: ${finalParsed.hostname}\nCipher: ${tlsData.cipher ?? '-'}\nSubject: ${tlsData.subject ?? '-'}`,
      })
    );
  }

  packets.push(
    makePacket({
      protocol: isHttps ? 'HTTPS' : 'HTTP',
      source: viaTorMode ? '185.220.101.4' : '10.24.8.14',
      destination: resolvedIp,
      port: Number(finalParsed.port) || (isHttps ? 443 : 80),
      length: Math.max(256, rawText.length),
      latencyMs,
      status: `HTTP ${response.status}`,
      info: `GET ${finalParsed.pathname || '/'} -> ${response.status} ${response.statusText} (${rawText.length} B)`,
      layers: {
        frame: `Frame: ${rawText.length} bytes on wire`,
        transport: `TCP Stream -> ${resolvedIp}:${Number(finalParsed.port) || (isHttps ? 443 : 80)}`,
        application: `Hypertext Transfer Protocol: HTTP/1.1 ${response.status} ${response.statusText}`,
      },
      payloadPreview: headers
        .slice(0, 12)
        .map((h) => `${h.name}: ${h.value}`)
        .join('\n'),
    })
  );

  return {
    url: parsed.toString(),
    finalUrl: currentUrl,
    resolvedIp,
    statusCode: response.status,
    statusText: response.statusText,
    latencyMs,
    viaTorMode,
    headers,
    title,
    metaDescription,
    links,
    safeHtml,
    rawSnippet: rawText.slice(0, 8000),
    tlsInfo: tlsData?.available
      ? {
          protocol: tlsData.protocol,
          cipher: tlsData.cipher,
          issuer: tlsData.issuer,
          subject: tlsData.subject,
          validTo: tlsData.validTo,
        }
      : undefined,
    packets,
  };
}

export async function runLiveOsint(rawTarget: string): Promise<KaliOsintResult> {
  const { hostname, resolvedIp } = await assertPublicHostname(rawTarget);
  const packets: KaliPacketEvent[] = [];

  const [aRes, aaaaRes, mxRes, nsRes, txtRes, tlsData] = await Promise.all([
    dns.resolve4(hostname).catch(() => [] as string[]),
    dns.resolve6(hostname).catch(() => [] as string[]),
    dns.resolveMx(hostname).catch(() => [] as Array<{ exchange: string; priority: number }>),
    dns.resolveNs(hostname).catch(() => [] as string[]),
    dns
      .resolveTxt(hostname)
      .then((rows) => rows.map((r) => r.join('')))
      .catch(() => [] as string[]),
    probeTlsCertificate(hostname, 443),
  ]);

  packets.push(
    makePacket({
      protocol: 'DNS',
      source: '10.24.8.14',
      destination: '1.1.1.1',
      port: 53,
      length: 196,
      latencyMs: 14,
      status: 'DNS/MULTI',
      info: `OSINT DNS ENUM ${hostname}: A(${aRes.length}) AAAA(${aaaaRes.length}) MX(${mxRes.length}) NS(${nsRes.length})`,
      layers: {
        frame: `Frame: IPv4 -> DNS Resolver`,
        transport: `UDP Dst Port: 53`,
        application: `DNS Resource Records: A, AAAA, MX, NS, TXT`,
      },
      payloadPreview: `A: ${aRes.join(', ')}\nMX: ${mxRes.map((m) => m.exchange).join(', ')}\nNS: ${nsRes.join(', ')}`,
    })
  );

  // Live RDAP lookup
  let rdap: KaliOsintResult['rdap'] = {
    handle: null,
    registrar: null,
    status: [],
    events: [],
  };
  try {
    const rdapUrl = net.isIP(hostname)
      ? `https://rdap.org/ip/${encodeURIComponent(hostname)}`
      : `https://rdap.org/domain/${encodeURIComponent(hostname)}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const rdapRes = await fetch(rdapUrl, { signal: controller.signal });
    clearTimeout(timer);
    if (rdapRes.ok) {
      const json = (await rdapRes.json()) as {
        handle?: string;
        status?: string[];
        events?: Array<{ eventAction?: string; eventDate?: string }>;
        entities?: Array<{ roles?: string[]; vcardArray?: unknown[] }>;
      };
      let registrar: string | null = null;
      if (Array.isArray(json.entities)) {
        const regEntity = json.entities.find((e) => e.roles?.includes('registrar'));
        const vcard = regEntity?.vcardArray?.[1];
        if (Array.isArray(vcard)) {
          const fnEntry = vcard.find((row) => Array.isArray(row) && row[0] === 'fn') as
            | unknown[]
            | undefined;
          if (fnEntry && typeof fnEntry[3] === 'string') {
            registrar = fnEntry[3];
          }
        }
      }
      rdap = {
        handle: json.handle || null,
        registrar,
        status: Array.isArray(json.status) ? json.status.slice(0, 6) : [],
        events: Array.isArray(json.events)
          ? json.events
              .filter((e) => e.eventAction && e.eventDate)
              .slice(0, 6)
              .map((e) => ({
                action: String(e.eventAction),
                date: String(e.eventDate),
              }))
          : [],
      };
    }
  } catch {
    // RDAP optional
  }

  // Live Certificate Transparency subdomains via crt.sh
  let subdomains: string[] = [];
  if (!net.isIP(hostname)) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5500);
      const crtRes = await fetch(
        `https://crt.sh/?q=%25.${encodeURIComponent(hostname)}&output=json`,
        { signal: controller.signal }
      );
      clearTimeout(timer);
      if (crtRes.ok) {
        const entries = (await crtRes.json()) as Array<{ name_value?: string }>;
        const set = new Set<string>();
        for (const item of entries.slice(0, 120)) {
          if (!item.name_value) continue;
          for (const line of item.name_value.split('\n')) {
            const cleaned = line.trim().toLowerCase().replace(/^\*\./, '');
            if (cleaned && cleaned.endsWith(hostname) && !cleaned.includes(' ')) {
              set.add(cleaned);
            }
          }
        }
        subdomains = Array.from(set).sort().slice(0, 30);
      }
    } catch {
      // crt.sh can be busy; gracefully continue
    }
  }

  // Live HTTP security header audit + robots/security.txt
  const secHeaderNames = [
    'strict-transport-security',
    'content-security-policy',
    'x-frame-options',
    'x-content-type-options',
    'referrer-policy',
    'permissions-policy',
  ];
  let httpAudit: KaliOsintResult['httpAudit'] = {
    statusCode: null,
    server: null,
    securityHeaders: secHeaderNames.map((h) => ({ header: h, present: false, value: null })),
    hasRobotsTxt: false,
    hasSecurityTxt: false,
  };

  try {
    const c1 = new AbortController();
    const t1 = setTimeout(() => c1.abort(), 5000);
    const headRes = await fetch(`https://${hostname}/`, { method: 'GET', signal: c1.signal });
    clearTimeout(t1);
    httpAudit.statusCode = headRes.status;
    httpAudit.server = headRes.headers.get('server');
    httpAudit.securityHeaders = secHeaderNames.map((h) => {
      const val = headRes.headers.get(h);
      return { header: h, present: Boolean(val), value: val };
    });

    const [robRes, secRes] = await Promise.all([
      fetch(`https://${hostname}/robots.txt`).catch(() => null),
      fetch(`https://${hostname}/.well-known/security.txt`).catch(() => null),
    ]);
    httpAudit.hasRobotsTxt = Boolean(robRes && robRes.ok);
    httpAudit.hasSecurityTxt = Boolean(secRes && secRes.ok);

    packets.push(
      makePacket({
        protocol: 'HTTPS',
        source: '10.24.8.14',
        destination: resolvedIp,
        port: 443,
        length: 612,
        latencyMs: 42,
        status: `HTTP ${headRes.status}`,
        info: `OSINT HTTP Audit https://${hostname}/ -> Server=${httpAudit.server || 'hidden'}`,
        layers: {
          frame: `Frame: IPv4 -> ${resolvedIp}`,
          transport: `TCP 443 (${tlsData.protocol || 'TLS'})`,
          application: `HTTP Security Header Audit`,
        },
        payloadPreview: httpAudit.securityHeaders
          .map((s) => `${s.header}: ${s.present ? s.value : 'MISSING'}`)
          .join('\n'),
      })
    );
  } catch {
    // target may not serve HTTPS
  }

  return {
    target: hostname,
    resolvedIp,
    dns: {
      a: aRes,
      aaaa: aaaaRes,
      mx: mxRes,
      ns: nsRes,
      txt: txtRes.slice(0, 12),
    },
    tls: tlsData,
    rdap,
    subdomains,
    httpAudit,
    packets,
  };
}

function probeSingleTcpPort(
  ip: string,
  port: number,
  timeoutMs = 1700
): Promise<KaliNmapPortResult> {
  return new Promise((resolve) => {
    const start = performance.now();
    const socket = new net.Socket();
    let settled = false;
    let banner = '';

    const finish = (state: KaliNmapPortResult['state']) => {
      if (settled) return;
      settled = true;
      const latencyMs = Math.round(performance.now() - start);
      socket.destroy();
      resolve({
        port,
        protocol: 'tcp',
        state,
        service: KNOWN_SERVICES[port] || 'unknown',
        latencyMs,
        banner: banner.replace(/[^\x20-\x7E]/g, ' ').trim().slice(0, 100),
      });
    };

    socket.setTimeout(timeoutMs);

    socket.on('connect', () => {
      if (port === 80 || port === 8080) {
        socket.write('HEAD / HTTP/1.0\r\n\r\n');
      }
      setTimeout(() => finish('open'), 260);
    });

    socket.on('data', (chunk) => {
      banner += chunk.toString('utf8');
      if (banner.length > 80) {
        finish('open');
      }
    });

    socket.on('timeout', () => finish('filtered'));
    socket.on('error', (err: NodeJS.ErrnoException) => {
      if (err.code === 'ECONNREFUSED') {
        finish('closed');
      } else {
        finish('filtered');
      }
    });

    socket.connect(port, ip);
  });
}

export async function runLiveNmap(
  rawTarget: string,
  requestedPorts?: number[]
): Promise<KaliNmapResult> {
  const { hostname, resolvedIp } = await assertPublicHostname(rawTarget);
  const portsToScan = (
    requestedPorts && requestedPorts.length > 0
      ? requestedPorts.filter((p) => Number.isInteger(p) && p >= 1 && p <= 65535)
      : DEFAULT_NMAP_PORTS
  ).slice(0, 24);

  const started = performance.now();
  const portResults = await Promise.all(
    portsToScan.map((port) => probeSingleTcpPort(resolvedIp, port))
  );
  const scanDurationMs = Math.round(performance.now() - started);

  const packets: KaliPacketEvent[] = portResults.map((p) =>
    makePacket({
      protocol: 'TCP',
      source: '10.24.8.14',
      destination: resolvedIp,
      port: p.port,
      length: 60,
      latencyMs: p.latencyMs,
      status: p.state.toUpperCase(),
      info: `SYN Scan -> ${resolvedIp}:${p.port} (${p.service}) [${p.state}]`,
      layers: {
        frame: `Frame: IPv4 (10.24.8.14 -> ${resolvedIp})`,
        transport: `TCP Dst Port: ${p.port}, State: ${p.state}`,
        application: p.banner ? `Banner: ${p.banner}` : `Service guess: ${p.service}`,
      },
      payloadPreview: `PORT ${p.port}/tcp ${p.state} ${p.service}\nLatency: ${p.latencyMs}ms${
        p.banner ? `\nBanner: ${p.banner}` : ''
      }`,
    })
  );

  return {
    target: hostname,
    resolvedIp,
    scanDurationMs,
    ports: portResults.sort((a, b) => a.port - b.port),
    packets,
  };
}

export async function fetchLiveTorNetwork(query = ''): Promise<KaliTorStatusResult> {
  const packets: KaliPacketEvent[] = [];
  let serverExitIp: string | null = null;
  let isTorExit = false;

  try {
    const c1 = new AbortController();
    const t1 = setTimeout(() => c1.abort(), 5000);
    const checkRes = await fetch('https://check.torproject.org/api/ip', { signal: c1.signal });
    clearTimeout(t1);
    if (checkRes.ok) {
      const checkJson = (await checkRes.json()) as { IsTor?: boolean; IP?: string };
      serverExitIp = checkJson.IP || null;
      isTorExit = Boolean(checkJson.IsTor);
    }
  } catch {
    // ignore check error
  }

  const trimmedQuery = query.trim();
  const searchParam = trimmedQuery ? `&search=${encodeURIComponent(trimmedQuery)}` : '';
  const onionooUrl = `https://onionoo.torproject.org/details?limit=18&running=true&order=-consensus_weight${searchParam}`;

  const t0 = performance.now();
  const relays: KaliTorRelay[] = [];

  try {
    const c2 = new AbortController();
    const t2 = setTimeout(() => c2.abort(), 7000);
    const relRes = await fetch(onionooUrl, { signal: c2.signal });
    clearTimeout(t2);
    const ms = Math.round(performance.now() - t0);

    if (relRes.ok) {
      const data = (await relRes.json()) as {
        relays?: Array<{
          nickname?: string;
          fingerprint?: string;
          or_addresses?: string[];
          dir_address?: string;
          country?: string;
          country_name?: string;
          as_name?: string;
          observed_bandwidth?: number;
          flags?: string[];
        }>;
      };

      for (const r of data.relays ?? []) {
        const firstOr = r.or_addresses?.[0] || '';
        const [ipPart, portPart] = firstOr.startsWith('[')
          ? [firstOr, '9001']
          : firstOr.split(':');
        const dirPortStr = r.dir_address?.split(':')[1];
        const flags = Array.isArray(r.flags) ? r.flags : [];
        const role: KaliTorRelay['role'] = flags.includes('Exit')
          ? 'Exit'
          : flags.includes('Guard')
            ? 'Guard'
            : 'Middle';

        relays.push({
          nickname: r.nickname || 'unnamed',
          fingerprint: r.fingerprint || '',
          ip: ipPart || '0.0.0.0',
          orPort: Number.parseInt(portPart || '9001', 10) || 9001,
          dirPort: dirPortStr ? Number.parseInt(dirPortStr, 10) : null,
          country: (r.country || 'xx').toUpperCase(),
          countryName: r.country_name || 'Unknown',
          asName: r.as_name || 'Autonomous System',
          bandwidthKbps: Math.round((r.observed_bandwidth || 0) / 1024),
          flags,
          role,
        });
      }

      packets.push(
        makePacket({
          protocol: 'TOR-DIR',
          source: '10.24.8.14',
          destination: 'onionoo.torproject.org',
          port: 443,
          length: relays.length * 420,
          latencyMs: ms,
          status: 'CONSENSUS OK',
          info: `Tor Directory Consensus Fetch -> ${relays.length} live relays`,
          layers: {
            frame: `Frame: HTTPS -> Tor Onionoo Directory`,
            transport: `TLSv1.3 Dst Port: 443`,
            application: `Tor Relay Consensus JSON (${relays.length} nodes)`,
          },
          payloadPreview: relays
            .slice(0, 5)
            .map((r) => `${r.role.padEnd(6)} ${r.nickname} (${r.country}) ${r.ip}:${r.orPort}`)
            .join('\n'),
        })
      );
    }
  } catch {
    // Graceful empty list if external directory unreachable
  }

  const guard = relays.find((r) => r.role === 'Guard') || relays[0] || null;
  const middle =
    relays.find((r) => r.role === 'Middle' && r.fingerprint !== guard?.fingerprint) ||
    relays[1] ||
    null;
  const exit =
    relays.find(
      (r) =>
        r.role === 'Exit' &&
        r.fingerprint !== guard?.fingerprint &&
        r.fingerprint !== middle?.fingerprint
    ) ||
    relays[2] ||
    null;

  return {
    checkedAt: new Date().toISOString(),
    serverExitIp,
    isTorExit,
    relays,
    circuit: { guard, middle, exit },
    packets,
  };
}
