import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  configureBackgroundSync,
  getSiteDocs,
  getSiteSyncStatus,
  initSiteSync,
  syncSiteContent,
} from './server/siteFetcher.ts';
import {
  designCustomMascot,
  mapGeminiErrorToTurkish,
  streamVexaChat,
  type ChatRequestPayload,
} from './server/geminiService.ts';
import {
  browsePublicUrl,
  fetchLiveTorNetwork,
  runLiveNmap,
  runLiveOsint,
} from './server/kaliService.ts';
import { registerMeuLinuxProxy } from './server/meulinuxProxy.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

async function createServer(): Promise<void> {
  const app = express();

  app.set('trust proxy', true);
  app.use(express.json({ limit: '25mb' }));

  // Block direct HTTP access to .env files, sensitive dotfiles, and server/rules files
  const blockedRequestPattern =
    /^\/(\.env(\..*)?|\.htaccess|\.htpasswd|\.git(\/|$)|\.gitignore|\.aistudio(\/|$)|firestore\.rules(\.test\.ts)?|firebase-blueprint\.json|security_spec\.md|package(-lock)?\.json|bun\.lock|router\.php|server(\/|$)|scripts(\/|$))/i;

  const isSensitiveDotSegment = (segment: string): boolean =>
    /^\.(env(\..*)?|htaccess|htpasswd|git|gitignore|aistudio)$/i.test(segment);

  app.use((req: Request, res: Response, next) => {
    const rawPath = req.path || '/';
    let decodedPath = rawPath;
    try {
      decodedPath = decodeURIComponent(rawPath);
    } catch {
      res.status(400).json({ ok: false, error: 'Geçersiz istek yolu.' });
      return;
    }

    const isViteDepsPath = decodedPath.startsWith('/node_modules/.vite/');
    const hasSensitiveSegment =
      !isViteDepsPath &&
      decodedPath.split('/').some((segment) => isSensitiveDotSegment(segment));

    if (
      hasSensitiveSegment ||
      decodedPath.includes('..') ||
      blockedRequestPattern.test(rawPath) ||
      blockedRequestPattern.test(decodedPath)
    ) {
      res.status(403).setHeader('X-Content-Type-Options', 'nosniff').json({
        ok: false,
        error: 'Bu kaynağa doğrudan erişim yasaktır.',
      });
      return;
    }
    next();
  });

  // Start initial background site fetch & schedule
  initSiteSync();

  const isEnvConfigured = (name: string): boolean => {
    const raw = process.env[name];
    if (typeof raw !== 'string') return false;
    const trimmed = raw.trim();
    return trimmed !== '' && !trimmed.startsWith('MY_');
  };

  app.get('/api/health', (_req: Request, res: Response) => {
    const startedAt = performance.now();
    const trackedVars = [
      'GEMINI_API_KEY',
      'DEEPSEEK_API_KEY',
      'OPENAI_API_KEY',
      'APP_URL',
      'VITE_GOOGLE_MAPS_API_KEY',
    ] as const;

    const envStatus: Record<string, { defined: boolean; status: 'defined' | 'missing' }> = {};
    for (const varName of trackedVars) {
      const defined = isEnvConfigured(varName);
      envStatus[varName] = {
        defined,
        status: defined ? 'defined' : 'missing',
      };
    }

    const latencyMs = Number((performance.now() - startedAt).toFixed(3));
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.json({
      ok: true,
      service: 'vexa-ai',
      status: 'healthy',
      timestamp: new Date().toISOString(),
      runtime: {
        engine: 'node',
        nodeVersion: process.version,
        uptimeSeconds: Math.round(process.uptime()),
      },
      env: envStatus,
      checks: {
        dotEnvFilePresent: fs.existsSync(path.join(__dirname, '.env')),
        healthPhpPresent: fs.existsSync(path.join(__dirname, 'health.php')),
        modelRouterPhpPresent: fs.existsSync(path.join(__dirname, 'model_router.php')),
        htaccessPresent: fs.existsSync(path.join(__dirname, '.htaccess')),
        routerPhpPresent: fs.existsSync(path.join(__dirname, 'router.php')),
      },
      latencyMs,
    });
  });

  app.get('/api/site/status', (_req: Request, res: Response) => {
    res.json(getSiteSyncStatus());
  });

  app.post('/api/site/sync', async (req: Request, res: Response) => {
    if (typeof req.body?.intervalMinutes === 'number') {
      configureBackgroundSync(req.body.intervalMinutes);
    }
    const status = await syncSiteContent();
    res.json(status);
  });

  app.post('/api/site/schedule', (req: Request, res: Response) => {
    const intervalMinutes = Number(req.body?.intervalMinutes);
    if (!Number.isFinite(intervalMinutes) || intervalMinutes < 0 || intervalMinutes > 180) {
      res.status(400).json({ error: 'Geçersiz güncelleme süresi.' });
      return;
    }
    configureBackgroundSync(intervalMinutes);
    res.json({ ok: true, intervalMinutes });
  });

  app.get('/api/site/docs', (_req: Request, res: Response) => {
    const docs = getSiteDocs().map((d) => ({
      id: d.id,
      title: d.title,
      url: d.url,
      kind: d.kind,
      publishedAt: d.publishedAt,
    }));
    res.json({ docs });
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    const body = req.body as Partial<ChatRequestPayload> | undefined;
    if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
      res.status(400).json({ error: 'En az bir mesaj gereklidir.' });
      return;
    }

    const sanitizedMessages = body.messages
      .filter(
        (m) =>
          m &&
          (m.role === 'user' || m.role === 'assistant') &&
          typeof m.content === 'string'
      )
      .map((m) => ({
        role: m.role,
        content: m.content.slice(0, 32000),
        attachments: Array.isArray(m.attachments) ? m.attachments.slice(0, 6) : undefined,
      }));

    if (sanitizedMessages.length === 0) {
      res.status(400).json({ error: 'Geçerli bir mesaj bulunamadı.' });
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    const writeEvent = (payload: Record<string, unknown>) => {
      if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify(payload)}\n\n`);
      }
    };

    try {
      await streamVexaChat(
        {
          messages: sanitizedMessages,
          extraSiteNotes:
            typeof body.extraSiteNotes === 'string'
              ? body.extraSiteNotes.slice(0, 8000)
              : undefined,
          thinkingMode: body.thinkingMode === 'deep' ? 'deep' : 'fast',
          modelMode:
            body.modelMode === 'fast' ||
            body.modelMode === 'balanced' ||
            body.modelMode === 'deep'
              ? body.modelMode
              : undefined,
          higherReasoningEnabled:
            typeof body.higherReasoningEnabled === 'boolean'
              ? body.higherReasoningEnabled
              : true,
          reduceSensitiveContent:
            typeof body.reduceSensitiveContent === 'boolean'
              ? body.reduceSensitiveContent
              : false,
          personalization:
            body.personalization && typeof body.personalization === 'object'
              ? body.personalization
              : undefined,
        },
        (sources) => writeEvent({ type: 'sources', sources }),
        (text) => writeEvent({ type: 'delta', text })
      );
      writeEvent({ type: 'done' });
    } catch (err) {
      const errorMessage = mapGeminiErrorToTurkish(err);
      writeEvent({ type: 'error', message: errorMessage });
    } finally {
      if (!res.writableEnded) {
        res.end();
      }
    }
  });

  app.post('/api/mascot/design', async (req: Request, res: Response) => {
    const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
    if (!prompt || prompt.length < 3) {
      res.status(400).json({ error: 'Lütfen maskot için en az birkaç kelimelik bir tarif girin.' });
      return;
    }

    try {
      const design = await designCustomMascot(prompt.slice(0, 500));
      res.json({ design });
    } catch (err) {
      res.status(502).json({ error: mapGeminiErrorToTurkish(err) });
    }
  });

  app.post('/api/kali/browse', async (req: Request, res: Response) => {
    const url = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    const viaTor = Boolean(req.body?.viaTor);
    if (!url || url.length > 2048) {
      res.status(400).json({ error: 'Geçerli bir URL adresi girin.' });
      return;
    }
    try {
      const result = await browsePublicUrl(url, viaTor);
      res.json(result);
    } catch (err) {
      res.status(400).json({ error: (err as Error).message || 'Sayfa yüklenemedi.' });
    }
  });

  app.post('/api/kali/osint', async (req: Request, res: Response) => {
    const target = typeof req.body?.target === 'string' ? req.body.target.trim() : '';
    if (!target || target.length > 253) {
      res.status(400).json({ error: 'Geçerli bir alan adı veya IP adresi girin.' });
      return;
    }
    try {
      const result = await runLiveOsint(target);
      res.json(result);
    } catch (err) {
      res.status(400).json({ error: (err as Error).message || 'OSINT sorgusu başarısız oldu.' });
    }
  });

  app.post('/api/kali/nmap', async (req: Request, res: Response) => {
    const target = typeof req.body?.target === 'string' ? req.body.target.trim() : '';
    if (!target || target.length > 253) {
      res.status(400).json({ error: 'Geçerli bir hedef alan adı veya IP girin.' });
      return;
    }
    let parsedPorts: number[] | undefined;
    if (Array.isArray(req.body?.ports)) {
      parsedPorts = req.body.ports
        .map((p: unknown) => Number(p))
        .filter((p: number) => Number.isInteger(p) && p >= 1 && p <= 65535);
    } else if (typeof req.body?.ports === 'string' && req.body.ports.trim()) {
      parsedPorts = req.body.ports
        .split(',')
        .map((s: string) => Number.parseInt(s.trim(), 10))
        .filter((p: number) => Number.isInteger(p) && p >= 1 && p <= 65535);
    }

    try {
      const result = await runLiveNmap(target, parsedPorts);
      res.json(result);
    } catch (err) {
      res.status(400).json({ error: (err as Error).message || 'Nmap taraması başarısız oldu.' });
    }
  });

  app.get('/api/kali/tor', async (req: Request, res: Response) => {
    const query = typeof req.query?.q === 'string' ? req.query.q.slice(0, 100) : '';
    try {
      const result = await fetchLiveTorNetwork(query);
      res.json(result);
    } catch (err) {
      res.status(502).json({ error: (err as Error).message || 'Tor ağı sorgulanamadı.' });
    }
  });

  app.get('/api/prolex/status', async (_req: Request, res: Response) => {
    const startedAt = performance.now();
    const checkEndpoint = async (
      url: string
    ): Promise<{ ok: boolean; status: number; redirectedToAuth: boolean; latencyMs: number }> => {
      const t0 = performance.now();
      try {
        const resp = await fetch(url, {
          method: 'HEAD',
          redirect: 'manual',
          headers: { 'User-Agent': 'Vexa-Prolex-Connector/1.0' },
          signal: AbortSignal.timeout(6000),
        });
        const location = resp.headers.get('location') || '';
        const redirectedToAuth =
          (resp.status === 301 || resp.status === 302 || resp.status === 307 || resp.status === 308) &&
          location.includes('accounts.prolex.com.tr');
        return {
          ok: resp.status < 500,
          status: resp.status,
          redirectedToAuth,
          latencyMs: Number((performance.now() - t0).toFixed(1)),
        };
      } catch {
        return {
          ok: false,
          status: 0,
          redirectedToAuth: false,
          latencyMs: Number((performance.now() - t0).toFixed(1)),
        };
      }
    };

    const [appCheck, siteCheck] = await Promise.all([
      checkEndpoint('https://app.prolex.com.tr/'),
      checkEndpoint('https://prolex.com.tr/'),
    ]);

    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.json({
      ok: appCheck.ok || siteCheck.ok,
      checkedAt: new Date().toISOString(),
      totalLatencyMs: Number((performance.now() - startedAt).toFixed(1)),
      appPortal: {
        url: 'https://app.prolex.com.tr/',
        ...appCheck,
        embedBlockedBySecurityHeaders: true,
        authMode: 'clerk-cloudflare-direct',
      },
      publicSite: {
        url: 'https://prolex.com.tr/',
        ...siteCheck,
      },
    });
  });

  registerMeuLinuxProxy(app, { rootDir: __dirname, isProd });

  if (!isProd) {
    process.env.DISABLE_HMR = 'true';
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });

    // HMR and WebSockets are disabled in this preview runtime; prevent @vite/client
    // from opening a failing WebSocket connection that throws "WebSocket closed without opened."
    app.get('/@vite/client', async (req: Request, res: Response, next) => {
      try {
        const result = await vite.transformRequest(req.originalUrl || '/@vite/client');
        if (!result) {
          next();
          return;
        }
        const patchedCode = result.code.replace(
          /let wsTransport\s*=\s*createWebSocketModuleRunnerTransport\(\{[\s\S]*?\}\);/,
          'let wsTransport = { async connect() {}, async disconnect() {}, send() {} };'
        );
        res
          .status(200)
          .setHeader('Content-Type', 'application/javascript; charset=utf-8')
          .setHeader('Cache-Control', 'no-cache')
          .send(patchedCode);
      } catch {
        next();
      }
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*path', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Vexa server listening on http://localhost:${PORT}`);
  });
}

void createServer();
