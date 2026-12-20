import { useMemo, useState, type FormEvent } from 'react';
import {
  ChevronRight,
  FileCode2,
  Folder,
  FolderOpen,
  Home,
  Send,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { getNodeAtPath, resolveVirtualPath, type KaliFsNode } from '../../lib/kaliShellEngine.ts';
import type { ThinkingMode } from '../../types/chat.ts';

/* -------------------------------------------------------------------------- */
/* Thunar-Style File Manager App                                              */
/* -------------------------------------------------------------------------- */

export function KaliFilesApp({
  fsRoot,
  onOpenInTerminal,
}: {
  fsRoot: KaliFsNode;
  onOpenInTerminal: (cwd: string) => void;
}) {
  const [cwd, setCwd] = useState('/home/kali/vexa-ai');
  const [selectedFile, setSelectedFile] = useState<string | null>('README.md');

  const currentNode = useMemo(() => getNodeAtPath(fsRoot, cwd), [fsRoot, cwd]);

  const entries = useMemo(() => {
    if (!currentNode || currentNode.type !== 'dir') return [];
    return Object.entries(currentNode.children).sort(([aName, aNode], [bName, bNode]) => {
      if (aNode.type !== bNode.type) return aNode.type === 'dir' ? -1 : 1;
      return aName.localeCompare(bName);
    });
  }, [currentNode]);

  const previewNode = useMemo(() => {
    if (!selectedFile) return null;
    const node = getNodeAtPath(fsRoot, resolveVirtualPath(cwd, selectedFile));
    return node && node.type === 'file' ? node : null;
  }, [fsRoot, cwd, selectedFile]);

  const breadcrumbs = useMemo(() => {
    const parts = cwd.split('/').filter(Boolean);
    return parts.map((part, idx) => ({
      label: part,
      path: '/' + parts.slice(0, idx + 1).join('/'),
    }));
  }, [cwd]);

  return (
    <div className="flex flex-1 min-h-0 flex-col bg-[#080b11] text-zinc-100">
      {/* Thunar Path Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0e131e] px-3 py-2">
        <div className="flex items-center gap-1 overflow-x-auto font-mono text-xs">
          <button
            type="button"
            onClick={() => {
              setCwd('/home/kali');
              setSelectedFile(null);
            }}
            className="inline-flex items-center gap-1 rounded px-2 py-1 text-zinc-300 hover:bg-white/[0.08] hover:text-white"
          >
            <Home className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
            <span>/</span>
          </button>
          {breadcrumbs.map((bc) => (
            <div key={bc.path} className="flex items-center gap-1 shrink-0">
              <ChevronRight className="h-3 w-3 text-zinc-500" aria-hidden="true" />
              <button
                type="button"
                onClick={() => {
                  setCwd(bc.path);
                  setSelectedFile(null);
                }}
                className="rounded px-2 py-1 text-zinc-200 hover:bg-white/[0.08] hover:text-white"
              >
                {bc.label}
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onOpenInTerminal(cwd)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1 text-xs text-sky-300 hover:bg-white/[0.08] whitespace-nowrap shrink-0"
        >
          <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Burada Terminal Aç</span>
        </button>
      </div>

      {/* Sidebar Shortcuts + File List + Preview */}
      <div className="flex flex-1 min-h-0 flex-col md:flex-row overflow-hidden">
        <aside className="hidden md:flex w-44 shrink-0 flex-col border-r border-white/[0.08] bg-[#0b0f17] p-2 space-y-1 text-xs">
          {[
            { label: 'Ev (/home/kali)', path: '/home/kali' },
            { label: 'vexa-ai Projesi', path: '/home/kali/vexa-ai' },
            { label: 'Betikler (scripts)', path: '/home/kali/vexa-ai/scripts' },
            { label: 'Sistem (/etc)', path: '/etc' },
            { label: 'Günlükler (/var/log)', path: '/var/log' },
          ].map((loc) => (
            <button
              key={loc.path}
              type="button"
              onClick={() => {
                setCwd(loc.path);
                setSelectedFile(null);
              }}
              className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-left transition-colors ${
                cwd === loc.path
                  ? 'bg-sky-600/25 text-sky-200'
                  : 'text-zinc-300 hover:bg-white/[0.06]'
              }`}
            >
              <Folder className="h-3.5 w-3.5 shrink-0 text-sky-400" aria-hidden="true" />
              <span className="truncate">{loc.label}</span>
            </button>
          ))}
        </aside>

        <div className="flex-1 min-w-0 overflow-y-auto p-3 border-b md:border-b-0 md:border-r border-white/[0.08]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {entries.map(([name, child]) => {
              const isSelected = selectedFile === name;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => {
                    if (child.type === 'dir') {
                      setCwd(resolveVirtualPath(cwd, name));
                      setSelectedFile(null);
                    } else {
                      setSelectedFile(name);
                    }
                  }}
                  className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                    isSelected
                      ? 'border-sky-500/50 bg-sky-500/15 text-white'
                      : 'border-white/[0.06] bg-[#0e131e] text-zinc-200 hover:border-white/15 hover:bg-white/[0.05]'
                  }`}
                >
                  {child.type === 'dir' ? (
                    <FolderOpen className="h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
                  ) : (
                    <FileCode2 className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-mono">{name}</div>
                    <div className="text-[10.5px] text-zinc-500 tabular-nums">
                      {child.type === 'dir' ? 'Klasör' : `${child.content.length} B`}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="h-48 md:h-auto md:w-[44%] shrink-0 overflow-y-auto bg-[#06080d] p-3">
          {previewNode && selectedFile ? (
            <div className="space-y-2">
              <div className="font-mono text-xs font-semibold text-sky-300 border-b border-white/[0.08] pb-1.5">
                {selectedFile}
              </div>
              <pre className="whitespace-pre-wrap break-words font-mono text-[11.5px] leading-relaxed text-zinc-300">
                {previewNode.content}
              </pre>
            </div>
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-zinc-500">
              Önizlemek için bir dosya seçin.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* In-Desktop Vexa AI Security Copilot Window                                 */
/* -------------------------------------------------------------------------- */

export function KaliAiAssistantApp({
  thinkingMode,
  onOpenFullChat,
}: {
  thinkingMode: ThinkingMode;
  onOpenFullChat: (prompt: string) => void;
}) {
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text: 'Kali Linux masaüstü içindesiniz. Nmap çıktısı yorumlama, ağ güvenliği analizi veya Linux komutu önerisi için soru sorabilirsiniz.',
    },
  ]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const q = prompt.trim();
    if (!q || loading) return;
    setPrompt('');
    const nextHistory = [...messages, { role: 'user' as const, text: q }];
    setMessages(nextHistory);
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, content: m.text })),
          thinkingMode,
          modelMode: thinkingMode === 'deep' ? 'deep' : 'fast',
        }),
      });
      if (!res.ok || !res.body) {
        throw new Error(`HTTP ${res.status}`);
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let answer = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';
        for (const evt of events) {
          const line = evt.split('\n').find((l) => l.startsWith('data: '));
          if (!line) continue;
          try {
            const parsed = JSON.parse(line.slice(6)) as { type: string; text?: string; message?: string };
            if (parsed.type === 'delta' && parsed.text) answer += parsed.text;
            if (parsed.type === 'error' && parsed.message) answer = parsed.message;
          } catch {
            // ignore
          }
        }
      }
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: answer.trim() || 'Yanıt alınamadı.' },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: `Hata: ${(err as Error).message}` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-1 min-h-0 flex-col bg-[#080b11]">
      <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#0d121c] px-3 py-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-300">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Vexa AI Güvenlik Yardımcınız</span>
        </span>
        <button
          type="button"
          onClick={() => onOpenFullChat('')}
          className="text-xs text-zinc-400 hover:text-white"
        >
          Ana Sohbette Aç
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 text-xs">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`rounded-xl px-3 py-2 leading-relaxed whitespace-pre-wrap ${
              m.role === 'user'
                ? 'ml-8 bg-sky-600/25 border border-sky-500/30 text-white'
                : 'mr-6 bg-[#101522] border border-white/[0.07] text-zinc-200'
            }`}
          >
            {m.text}
          </div>
        ))}
        {loading && (
          <div className="text-zinc-400 px-2">Vexa yanıt hazırlıyor...</div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-white/[0.08] p-2.5">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Örn: Nmap çıktısında 443 açık ne anlama gelir?"
          className="min-w-0 flex-1 rounded-lg border border-white/12 bg-[#0e131e] px-3 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-sky-400/60 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          aria-label="Gönder"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-600 text-white hover:bg-sky-500 disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
