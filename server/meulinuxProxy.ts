import type { Express, NextFunction, Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';

const MEULINUX_ORIGIN = 'https://meulinux.com';
const SAFE_PATH_REGEX = /^\/[a-zA-Z0-9_./@+-]+$/;
const MAX_CACHE_ENTRIES = 160;
const MAX_CACHE_ENTRY_BYTES = 2 * 1024 * 1024; // 2 MB per asset

interface CachedAsset {
  status: number;
  contentType: string;
  body: Buffer;
  cachedAt: number;
}

const assetCache = new Map<string, CachedAsset>();

function getAllowedSimulatorRoute(pathname: string): string | null {
  if (pathname === '/en/simulator/kali' || pathname === '/en/simulator/kali/') {
    return '/en/simulator/kali/';
  }
  return null;
}

function isAllowedStaticProxyPath(pathname: string): boolean {
  if (!SAFE_PATH_REGEX.test(pathname) || pathname.includes('..') || pathname.includes('//')) {
    return false;
  }
  const normalized = path.posix.normalize(pathname);
  if (normalized !== pathname) {
    return false;
  }
  return (
    pathname.startsWith('/sim-assets/') ||
    pathname.startsWith('/fonts/') ||
    pathname.startsWith('/assets/')
  );
}

function hasLocalStaticFile(baseDir: string, urlPath: string): boolean {
  const relative = urlPath.replace(/^\/+/, '');
  if (!relative) return false;
  const resolved = path.resolve(baseDir, relative);
  const baseWithSep = baseDir.endsWith(path.sep) ? baseDir : `${baseDir}${path.sep}`;
  if (!resolved.startsWith(baseWithSep)) {
    return false;
  }
  try {
    return fs.statSync(resolved).isFile();
  } catch {
    return false;
  }
}

function sanitizeUpstreamHtml(rawHtml: string): string {
  // Remove third-party analytics/telemetry beacons and Cloudflare email-decode scripts
  // so the embedded simulator runs cleanly inside Vexa's iframe without console noise.
  let html = rawHtml
    .replace(/<script[^>]*googletagmanager\.com[^>]*><\/script>/gi, '')
    .replace(/<script[^>]*>\s*window\.dataLayer\s*=[\s\S]*?<\/script>/gi, '')
    .replace(/<script[^>]*cdn-cgi\/scripts[^>]*><\/script>/gi, '');

  // Ensure full-viewport simulator chrome hiding activates immediately
  if (!html.includes('meulinux-vexa-embed-style')) {
    html = html.replace(
      '</head>',
      '<style id="meulinux-vexa-embed-style">html,body,#root{height:100%!important;margin:0!important;background:#090d14!important;}</style></head>'
    );
  }
  return html;
}

function setCachedAsset(key: string, entry: CachedAsset): void {
  if (entry.body.byteLength > MAX_CACHE_ENTRY_BYTES) return;
  if (assetCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = assetCache.keys().next().value;
    if (typeof oldestKey === 'string') {
      assetCache.delete(oldestKey);
    }
  }
  assetCache.set(key, entry);
}

export function registerMeuLinuxProxy(
  app: Express,
  options: { rootDir: string; isProd: boolean }
): void {
  const publicDir = path.resolve(options.rootDir, 'public');
  const distDir = path.resolve(options.rootDir, 'dist');

  app.use(async (req: Request, res: Response, next: NextFunction) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      next();
      return;
    }

    const reqPath = req.path || '/';

    // 1. HTML document proxy for /en/simulator/kali/ and /tr/simulador/kali/
    const simRoute = getAllowedSimulatorRoute(reqPath);
    if (simRoute) {
      try {
        const upstream = await fetch(`${MEULINUX_ORIGIN}${simRoute}`, {
          method: 'GET',
          headers: {
            Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': simRoute.startsWith('/tr/') ? 'tr-TR,tr;q=0.9,en;q=0.8' : 'en-US,en;q=0.9',
            'User-Agent': 'Vexa-MeuLinux-Connector/1.0',
          },
          signal: AbortSignal.timeout(15000),
        });

        if (!upstream.ok) {
          res.status(502).setHeader('Content-Type', 'text/html; charset=utf-8').send(
            `<!doctype html><html lang="tr"><body style="margin:0;background:#090d14;color:#e2e8f0;font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;"><div style="text-align:center;max-width:440px;padding:24px;"><h2>meuLinux Bağlantı Hatası</h2><p style="color:#94a3b8;font-size:14px;">Simülatör sunucusu geçici olarak yanıt vermedi (${upstream.status}).</p></div></body></html>`
          );
          return;
        }

        const rawHtml = await upstream.text();
        const cleanHtml = sanitizeUpstreamHtml(rawHtml);

        res.status(200);
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        // Explicitly allow framing inside Vexa & AI Studio preview without inheriting upstream SAMEORIGIN
        res.removeHeader('X-Frame-Options');
        if (req.method === 'HEAD') {
          res.end();
        } else {
          res.send(cleanHtml);
        }
      } catch {
        res.status(502).setHeader('Content-Type', 'text/html; charset=utf-8').send(
          `<!doctype html><html lang="tr"><body style="margin:0;background:#090d14;color:#e2e8f0;font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;"><div style="text-align:center;max-width:440px;padding:24px;"><h2>meuLinux Simülatörüne Bağlanılamadı</h2><p style="color:#94a3b8;font-size:14px;">Lütfen bağlantıyı yenileyin veya harici bağlantıyı kullanın.</p></div></body></html>`
        );
      }
      return;
    }

    // 2. Static asset proxy for /sim-assets/*, /fonts/*, and non-local /assets/*
    if (!isAllowedStaticProxyPath(reqPath)) {
      next();
      return;
    }

    if (reqPath.startsWith('/assets/')) {
      if (hasLocalStaticFile(publicDir, reqPath)) {
        next();
        return;
      }
      if (options.isProd && hasLocalStaticFile(distDir, reqPath)) {
        next();
        return;
      }
    }

    const cached = assetCache.get(reqPath);
    if (cached) {
      res.status(cached.status);
      res.setHeader('Content-Type', cached.contentType);
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      if (req.method === 'HEAD') {
        res.end();
      } else {
        res.send(cached.body);
      }
      return;
    }

    try {
      const upstream = await fetch(`${MEULINUX_ORIGIN}${reqPath}`, {
        method: 'GET',
        headers: {
          Accept: '*/*',
          'User-Agent': 'Vexa-MeuLinux-Connector/1.0',
        },
        signal: AbortSignal.timeout(15000),
      });

      if (!upstream.ok) {
        next();
        return;
      }

      const arrayBuf = await upstream.arrayBuffer();
      const buffer = Buffer.from(arrayBuf);
      const contentType = upstream.headers.get('content-type') || 'application/octet-stream';

      setCachedAsset(reqPath, {
        status: 200,
        contentType,
        body: buffer,
        cachedAt: Date.now(),
      });

      res.status(200);
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      if (req.method === 'HEAD') {
        res.end();
      } else {
        res.send(buffer);
      }
    } catch {
      res.status(502).json({ ok: false, error: 'Simülatör varlığı yüklenemedi.' });
    }
  });
}
