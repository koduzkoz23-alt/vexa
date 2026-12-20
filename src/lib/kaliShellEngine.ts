export type KaliFsNode =
  | { type: 'dir'; children: Record<string, KaliFsNode> }
  | { type: 'file'; content: string; permissions?: string };

export interface KaliLineEntry {
  id: string;
  kind: 'prompt' | 'stdout' | 'stderr' | 'info' | 'success' | 'accent';
  cwd?: string;
  command?: string;
  text: string;
}

export function createInitialKaliFilesystem(): KaliFsNode {
  return {
    type: 'dir',
    children: {
      home: {
        type: 'dir',
        children: {
          kali: {
            type: 'dir',
            children: {
              'vexa-ai': {
                type: 'dir',
                children: {
                  'health.php': {
                    type: 'file',
                    permissions: '-rw-r--r--',
                    content: `<?php\ndeclare(strict_types=1);\n// Vexa AI — Sağlık ve Gecikme Kontrol Ucu\n// GET /health.php -> PHP sürümü, .env anahtar durumu (değersiz) ve latencyMs döner.\nheader('Content-Type: application/json; charset=utf-8');`,
                  },
                  'router.php': {
                    type: 'file',
                    permissions: '-rw-r--r--',
                    content: `<?php\ndeclare(strict_types=1);\n// php -S localhost:8000 router.php\n// .env, .htaccess ve dotfile erişimlerini 403 Forbidden ile engeller.`,
                  },
                  'model_router.php': {
                    type: 'file',
                    permissions: '-rw-r--r--',
                    content: `<?php\n// 3 Katmanlı Yönlendirici: fast (deepseek-flash) | balanced (deepseek-v4-pro) | deep (gpt-6.3-astra)`,
                  },
                  '.htaccess': {
                    type: 'file',
                    permissions: '-rw-r--r--',
                    content: `Options -Indexes\nRewriteEngine On\nRewriteRule (^|/)\\. - [F,L]\nRewriteRule ^api/health/?$ health.php [L,QSA]`,
                  },
                  '.env.example': {
                    type: 'file',
                    permissions: '-rw-r--r--',
                    content: `GEMINI_API_KEY="MY_GEMINI_API_KEY"\nDEEPSEEK_API_KEY="MY_DEEPSEEK_API_KEY"\nOPENAI_API_KEY="MY_OPENAI_API_KEY"\nAPP_URL="MY_APP_URL"\nVITE_GOOGLE_MAPS_API_KEY="MY_GOOGLE_MAPS_API_KEY"`,
                  },
                  'README.md': {
                    type: 'file',
                    permissions: '-rw-r--r--',
                    content: `# Vexa AI — Kali Linux Operasyon Rehberi\n\nHızlı Testler:\n  vexa-ops health\n  vexa-ops security-check\n  vexa-ops bench-router\n  curl -i /.env`,
                  },
                  scripts: {
                    type: 'dir',
                    children: {
                      'kali_vexa_ops.sh': {
                        type: 'file',
                        permissions: '-rwxr-xr-x',
                        content: `#!/usr/bin/env bash\nset -euo pipefail\n# ./scripts/kali_vexa_ops.sh all --url http://localhost:8000`,
                      },
                    },
                  },
                },
              },
              'notlar.txt': {
                type: 'file',
                permissions: '-rw-r--r--',
                content: `Vexa Online Kali Linux Çalışma Alanı\n- Canlı API gecikmesi ölçmek için: curl /api/health\n- Güvenlik engeli testi için: curl -i /.env\n- Yapay zekaya doğrudan sormak için: vexa-ops chat "merhaba"`,
              },
            },
          },
        },
      },
      etc: {
        type: 'dir',
        children: {
          'os-release': {
            type: 'file',
            permissions: '-rw-r--r--',
            content: `PRETTY_NAME="Kali GNU/Linux Rolling"\nNAME="Kali GNU/Linux"\nVERSION_ID="2026.1"\nID=kali\nID_LIKE=debian\nHOME_URL="https://www.kali.org/"`,
          },
          hosts: {
            type: 'file',
            permissions: '-rw-r--r--',
            content: `127.0.0.1\tlocalhost vexa-cloud\n::1\t\tlocalhost`,
          },
        },
      },
      var: {
        type: 'dir',
        children: {
          log: {
            type: 'dir',
            children: {
              'vexa-security.log': {
                type: 'file',
                permissions: '-rw-r-----',
                content: `[OK] Firestore kuralları aktif (uid == request.auth.uid)\n[OK] .env ve gizli dosya erişim kuralı aktif (HTTP 403)\n[OK] Sunucu tarafı API proxy (/api/chat) hazır`,
              },
            },
          },
        },
      },
    },
  };
}

export function resolveVirtualPath(cwd: string, target: string): string {
  const expanded =
    target === '~'
      ? '/home/kali'
      : target.startsWith('~/')
        ? `/home/kali/${target.slice(2)}`
        : target;

  const baseParts = expanded.startsWith('/')
    ? []
    : cwd.split('/').filter(Boolean);

  for (const part of expanded.split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') {
      baseParts.pop();
    } else {
      baseParts.push(part);
    }
  }

  return '/' + baseParts.join('/');
}

export function getNodeAtPath(root: KaliFsNode, absPath: string): KaliFsNode | null {
  if (absPath === '/') return root;
  const parts = absPath.split('/').filter(Boolean);
  let curr: KaliFsNode = root;
  for (const part of parts) {
    if (curr.type !== 'dir') return null;
    const next = curr.children[part];
    if (!next) return null;
    curr = next;
  }
  return curr;
}

export function cloneFilesystem(root: KaliFsNode): KaliFsNode {
  if (root.type === 'file') {
    return { ...root };
  }
  const children: Record<string, KaliFsNode> = {};
  for (const [k, v] of Object.entries(root.children)) {
    children[k] = cloneFilesystem(v);
  }
  return { type: 'dir', children };
}

export function formatPromptPath(cwd: string): string {
  if (cwd === '/home/kali') return '~';
  if (cwd.startsWith('/home/kali/')) return `~/${cwd.slice('/home/kali/'.length)}`;
  return cwd || '/';
}

export function splitShellTokens(input: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let quote: '"' | "'" | null = null;
  let escaped = false;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (escaped) {
      current += ch;
      escaped = false;
      continue;
    }
    if (ch === '\\' && quote !== "'") {
      escaped = true;
      continue;
    }
    if ((ch === '"' || ch === "'") && quote === null) {
      quote = ch;
      continue;
    }
    if (ch === quote) {
      quote = null;
      continue;
    }
    if (/\s/.test(ch) && quote === null) {
      if (current !== '') {
        tokens.push(current);
        current = '';
      }
      continue;
    }
    current += ch;
  }
  if (current !== '') {
    tokens.push(current);
  }
  return tokens;
}

export const KALI_COMMANDS_CATALOG = [
  'help',
  'clear',
  'pwd',
  'ls',
  'll',
  'cd',
  'cat',
  'head',
  'grep',
  'touch',
  'mkdir',
  'rm',
  'echo',
  'whoami',
  'id',
  'hostname',
  'uname',
  'date',
  'uptime',
  'free',
  'df',
  'ps',
  'ip',
  'ifconfig',
  'ss',
  'curl',
  'ping',
  'dig',
  'nslookup',
  'whois',
  'nmap',
  'osint',
  'firefox',
  'tor',
  'tshark',
  'wireshark',
  'vexa-ops',
  'base64',
  'sha256sum',
  'history',
  'env',
  'exit',
] as const;

export function getAutocompleteCandidates(
  rawInput: string,
  cwd: string,
  fsRoot: KaliFsNode
): string[] {
  const trimmedLeft = rawInput.trimStart();
  if (!trimmedLeft) return [...KALI_COMMANDS_CATALOG];
  const parts = trimmedLeft.split(/\s+/);
  if (parts.length === 1 && !rawInput.endsWith(' ')) {
    const prefix = parts[0];
    return KALI_COMMANDS_CATALOG.filter((cmd) => cmd.startsWith(prefix));
  }

  const lastToken = rawInput.endsWith(' ') ? '' : parts[parts.length - 1] ?? '';
  if (parts[0] === 'vexa-ops' && parts.length <= 2) {
    return ['health', 'security-check', 'bench-router', 'chat', 'all', 'help'].filter((sub) =>
      sub.startsWith(lastToken)
    );
  }

  const slashIdx = lastToken.lastIndexOf('/');
  const dirPart = slashIdx >= 0 ? lastToken.slice(0, slashIdx + 1) : '';
  const namePrefix = slashIdx >= 0 ? lastToken.slice(slashIdx + 1) : lastToken;
  const targetDirAbs = dirPart ? resolveVirtualPath(cwd, dirPart) : cwd;
  const node = getNodeAtPath(fsRoot, targetDirAbs);
  if (!node || node.type !== 'dir') return [];

  return Object.entries(node.children)
    .filter(([name]) => name.startsWith(namePrefix))
    .map(([name, child]) => `${dirPart}${name}${child.type === 'dir' ? '/' : ''}`);
}

export async function computeSha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
