import {
  extractLinksFromHtml,
  extractTitleFromHtml,
  stripHtmlAndCode,
  type SiteDoc,
} from '../src/lib/siteCleaner.ts';
import type { SiteSyncStatus } from '../src/types/chat.ts';

const SITE_BASE_URL = process.env.VEXA_KNOWLEDGE_URL?.trim().replace(/\/+$/, '') || '';
const ALLOWED_HOST = (() => {
  if (!SITE_BASE_URL) return '';
  try {
    return new URL(SITE_BASE_URL).hostname;
  } catch {
    return '';
  }
})();
const FETCH_TIMEOUT_MS = 12000;

interface RemoteFeedEntry {
  id?: { $t?: string };
  title?: { $t?: string };
  published?: { $t?: string };
  updated?: { $t?: string };
  content?: { $t?: string };
  summary?: { $t?: string };
  link?: Array<{ rel?: string; href?: string; title?: string }>;
}

interface RemoteFeedResponse {
  feed?: {
    entry?: RemoteFeedEntry[];
  };
}

let cachedDocs: SiteDoc[] = [];
let lastSyncedAt: string | null = null;
let isSyncing = false;
let lastError: string | null = null;
let pageCount = 0;
let postCount = 0;
let syncPromise: Promise<SiteSyncStatus> | null = null;
let backgroundTimer: ReturnType<typeof setInterval> | null = null;
let activeIntervalMinutes = 15;

function isAllowedSiteUrl(rawUrl: string): boolean {
  if (!ALLOWED_HOST) return false;
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' && parsed.hostname === ALLOWED_HOST;
  } catch {
    return false;
  }
}

async function fetchWithTimeout(url: string): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Vexa/1.0',
        Accept: 'application/json, text/html;q=0.9',
      },
    });
  } finally {
    clearTimeout(timeout);
  }
}

function extractMainArticleBody(html: string): string {
  const postBodyMatch =
    html.match(/<div[^>]*class=["'][^"']*(?:post-body|entry-content)[^"']*["'][^>]*>([\s\S]*?)<div[^>]*class=["'][^"']*post-footer/i) ??
    html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i) ??
    html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);

  return postBodyMatch ? postBodyMatch[1] : html;
}

async function fetchFullPageFallback(url: string): Promise<{ title: string; html: string } | null> {
  if (!isAllowedSiteUrl(url)) return null;
  try {
    const res = await fetchWithTimeout(url);
    if (!res.ok) return null;
    const fullHtml = await res.text();
    const title = extractTitleFromHtml(fullHtml);
    const bodyHtml = extractMainArticleBody(fullHtml);
    return { title, html: bodyHtml };
  } catch {
    return null;
  }
}

async function parseFeedEntries(
  feedUrl: string,
  kind: 'page' | 'post'
): Promise<SiteDoc[]> {
  const res = await fetchWithTimeout(feedUrl);
  if (!res.ok) {
    throw new Error(`Feed fetch failed (${res.status}) for ${kind}`);
  }
  const json = (await res.json()) as RemoteFeedResponse;
  const entries = json.feed?.entry ?? [];

  const docs: SiteDoc[] = [];

  for (const entry of entries) {
    const altLink = entry.link?.find((l) => l.rel === 'alternate')?.href;
    if (!altLink || !isAllowedSiteUrl(altLink)) continue;

    let title = (entry.title?.$t ?? '').trim();
    let rawHtml = entry.content?.$t ?? entry.summary?.$t ?? '';

    if (rawHtml.length >= 19800 || !title || rawHtml.length < 40) {
      const full = await fetchFullPageFallback(altLink);
      if (full) {
        if (!title && full.title) {
          title = full.title.replace(/\s*[-|–]\s*Vexa.*$/i, '').trim();
        }
        if (full.html.length > rawHtml.length) {
          rawHtml = full.html;
        }
      }
    }

    const cleanedContent = stripHtmlAndCode(rawHtml);
    const links = extractLinksFromHtml(rawHtml, altLink);

    if (!title) {
      try {
        const slug = new URL(altLink).pathname.split('/').pop() ?? '';
        title = slug.replace(/\.html$/i, '').replace(/[-_]+/g, ' ').trim();
      } catch {
        title = 'Vexa Sayfası';
      }
    }

    docs.push({
      id: entry.id?.$t ?? altLink,
      title,
      url: altLink,
      kind,
      publishedAt: entry.published?.$t?.slice(0, 10),
      updatedAt: entry.updated?.$t?.slice(0, 10),
      content: cleanedContent,
      links,
    });
  }

  return docs;
}

async function fetchHomepageDoc(): Promise<SiteDoc | null> {
  if (!SITE_BASE_URL) return null;
  try {
    const res = await fetchWithTimeout(SITE_BASE_URL);
    if (!res.ok) return null;
    const html = await res.text();
    const title = extractTitleFromHtml(html) || 'Vexa Ana Sayfa';
    const links = extractLinksFromHtml(html, SITE_BASE_URL);
    const cleaned = stripHtmlAndCode(html).slice(0, 5000);
    return {
      id: 'home',
      title,
      url: SITE_BASE_URL,
      kind: 'home',
      content: cleaned,
      links: links.slice(0, 40),
    };
  } catch {
    return null;
  }
}

export function getSiteDocs(): SiteDoc[] {
  return cachedDocs;
}

export function getSiteSyncStatus(): SiteSyncStatus {
  return {
    siteUrl: SITE_BASE_URL,
    docCount: cachedDocs.length,
    pageCount,
    postCount,
    lastSyncedAt,
    isSyncing,
    lastError,
  };
}

export async function syncSiteContent(): Promise<SiteSyncStatus> {
  if (!SITE_BASE_URL) {
    isSyncing = false;
    lastError = null;
    return getSiteSyncStatus();
  }

  if (syncPromise) {
    return syncPromise;
  }

  isSyncing = true;
  lastError = null;

  syncPromise = (async () => {
    try {
      const [pages, posts, home] = await Promise.all([
        parseFeedEntries(`${SITE_BASE_URL}/feeds/pages/default?alt=json&max-results=100`, 'page'),
        parseFeedEntries(`${SITE_BASE_URL}/feeds/posts/default?alt=json&max-results=100`, 'post'),
        fetchHomepageDoc(),
      ]);

      const merged: SiteDoc[] = [];
      const seenUrls = new Set<string>();

      for (const doc of [...pages, ...posts, ...(home ? [home] : [])]) {
        if (seenUrls.has(doc.url)) continue;
        seenUrls.add(doc.url);
        merged.push(doc);
      }

      cachedDocs = merged;
      pageCount = pages.length;
      postCount = posts.length;
      lastSyncedAt = new Date().toISOString();
      lastError = null;
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'Site içeriği güncellenemedi.';
    } finally {
      isSyncing = false;
      syncPromise = null;
    }

    return getSiteSyncStatus();
  })();

  return syncPromise;
}

export function configureBackgroundSync(intervalMinutes: number): void {
  const safeMinutes = Number.isFinite(intervalMinutes)
    ? Math.max(0, Math.min(180, Math.round(intervalMinutes)))
    : 15;

  if (safeMinutes === activeIntervalMinutes && backgroundTimer !== null) {
    return;
  }

  activeIntervalMinutes = safeMinutes;
  if (backgroundTimer) {
    clearInterval(backgroundTimer);
    backgroundTimer = null;
  }

  if (safeMinutes > 0 && SITE_BASE_URL) {
    backgroundTimer = setInterval(() => {
      void syncSiteContent();
    }, safeMinutes * 60 * 1000);
    if (typeof backgroundTimer.unref === 'function') {
      backgroundTimer.unref();
    }
  }
}

export function initSiteSync(): void {
  if (!SITE_BASE_URL) return;
  void syncSiteContent();
  configureBackgroundSync(activeIntervalMinutes);
}
