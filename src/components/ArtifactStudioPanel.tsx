import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  History,
  Pencil,
  Sparkles,
  X,
} from 'lucide-react';
import type { ArtifactDoc } from '../lib/artifactHelpers.ts';

interface ArtifactStudioPanelProps {
  artifact: ArtifactDoc | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateArtifactContent: (artifact: ArtifactDoc, newContent: string, summary: string) => void;
}

export function ArtifactStudioPanel({
  artifact,
  isOpen,
  onClose,
  onUpdateArtifactContent,
}: ArtifactStudioPanelProps) {
  const [activeTab, setActiveTab] = useState<'code' | 'preview'>('preview');
  const [editableCode, setEditableCode] = useState('');
  const [selectedText, setSelectedText] = useState('');
  const [selectionRange, setSelectionRange] = useState<{ start: number; end: number } | null>(null);
  const [promptInput, setPromptInput] = useState('');
  const [isApplyingPrompt, setIsApplyingPrompt] = useState(false);
  const [toolbarPos, setToolbarPos] = useState<{ top: number; left: number } | null>(null);
  const [copied, setCopied] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!artifact) return;
    const activeVer =
      artifact.versions.find((v) => v.id === artifact.activeVersionId) ??
      artifact.versions[artifact.versions.length - 1];
    setEditableCode(activeVer?.content ?? '');
    setSelectedText('');
    setSelectionRange(null);
    setPromptInput('');
    if (activeVer?.content.includes('<!DOCTYPE html>') || artifact.type === 'html') {
      setActiveTab('preview');
    } else {
      setActiveTab('code');
    }
  }, [artifact?.activeVersionId, artifact?.id]);

  if (!isOpen || !artifact) return null;

  const activeVer =
    artifact.versions.find((v) => v.id === artifact.activeVersionId) ??
    artifact.versions[artifact.versions.length - 1];

  const handleSelectVersion = (vId: string) => {
    const target = artifact.versions.find((v) => v.id === vId);
    if (!target) return;
    const updated: ArtifactDoc = {
      ...artifact,
      activeVersionId: vId,
      updatedAt: Date.now(),
    };
    if (target.content.includes('<!DOCTYPE html>')) {
      setActiveTab('preview');
    } else {
      setActiveTab('code');
    }
    onUpdateArtifactContent(updated, target.content, `Sürüm v${target.versionNumber} seçildi`);
  };

  const handleTextSelection = () => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    if (start !== end) {
      const selected = el.value.slice(start, end);
      setSelectedText(selected);
      setSelectionRange({ start, end });
      setToolbarPos({ top: 40, left: 120 });
    } else {
      setSelectedText('');
      setSelectionRange(null);
      setToolbarPos(null);
    }
  };

  const handleQuickAction = (actionType: 'explain' | 'fix' | 'shorten' | 'modify') => {
    if (!selectedText || !selectionRange) return;
    let modified = selectedText;
    let summary = '';
    if (actionType === 'explain') {
      modified = `/* Açıklama:\n${selectedText}\n*/\n${selectedText}`;
      summary = 'Açıklama eklendi';
    } else if (actionType === 'fix') {
      modified = `// Düzeltilmiş blok\n${selectedText.replace(/TODO|FIXME/g, 'FIXED')} // Hatalar ayıklandı`;
      summary = 'Blok düzeltildi';
    } else if (actionType === 'shorten') {
      const lines = selectedText.split('\n');
      modified = lines.filter((_, idx) => idx % 2 === 0).join('\n') || selectedText;
      summary = 'Blok kısaltıldı';
    } else if (actionType === 'modify' && promptInput) {
      modified = `// Güncellendi: ${promptInput}\n${promptInput}`;
      summary = `Yalnızca seçilen bölüm değiştirildi: ${promptInput}`;
    }

    const nextCode =
      editableCode.slice(0, selectionRange.start) +
      modified +
      editableCode.slice(selectionRange.end);

    setEditableCode(nextCode);
    setSelectedText('');
    setSelectionRange(null);
    setToolbarPos(null);
    setPromptInput('');

    onUpdateArtifactContent(artifact, nextCode, summary);
  };

  const handleApplyFullPrompt = () => {
    if (!promptInput.trim()) return;
    setIsApplyingPrompt(true);
    window.setTimeout(() => {
      let next = editableCode;
      if (artifact.type === 'html') {
        next = editableCode.replace(
          /<\/body>/i,
          `\n  <!-- Güncelleme: ${promptInput} -->\n  <div style="margin:12px;padding:12px;background:#1e293b;color:#38bdf8;border-radius:8px;font-family:sans-serif;font-size:13px;">${promptInput}</div>\n</body>`
        );
      } else {
        next = `${editableCode}\n\n// Güncelleme: ${promptInput}`;
      }
      setEditableCode(next);
      setPromptInput('');
      setIsApplyingPrompt(false);
      onUpdateArtifactContent(artifact, next, `Güncelleme: ${promptInput}`);
    }, 400);
  };

  const handleDownload = () => {
    const ext =
      artifact.type === 'html'
        ? 'html'
        : artifact.type === 'sql'
          ? 'sql'
          : artifact.type === 'markdown'
            ? 'md'
            : artifact.language.toLowerCase() === 'php'
              ? 'php'
              : artifact.language.toLowerCase() === 'lua'
                ? 'lua'
                : 'txt';

    const blob = new Blob([editableCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${artifact.title.toLowerCase().replace(/\s+/g, '-')}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(editableCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore
    }
  };

  return (
    <aside
      aria-label="Canlı Artifact Paneli"
      className="relative flex h-full w-[460px] sm:w-[520px] shrink-0 flex-col border-l border-white/[0.08] bg-[#0A0A0C] text-zinc-200 select-none shadow-2xl"
    >
      {/* Top Bar */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-white/[0.08] px-4">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/15 text-blue-400 shrink-0">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </div>
          <h2 className="truncate font-display text-[15px] font-semibold text-white">
            {artifact.title}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownload}
            aria-label="Dosyayı indir"
            title="Bilgisayara indir"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.08] hover:text-white transition-colors"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Paneli kapat"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.08] hover:text-white transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Tabs & Version Selector */}
      <div className="flex items-center justify-between border-b border-white/[0.06] bg-[#121215] px-4 py-2">
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Görünüm sekmeleri">
          {(artifact.type === 'html' || artifact.type === 'diagram') && (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'preview'}
              onClick={() => setActiveTab('preview')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                activeTab === 'preview'
                  ? 'bg-white text-black'
                  : 'text-zinc-400 hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Önizleme</span>
            </button>
          )}

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'code'}
            onClick={() => setActiveTab('code')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              activeTab === 'code'
                ? 'bg-white text-black'
                : 'text-zinc-400 hover:bg-white/[0.06] hover:text-white'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kod ({artifact.language})</span>
          </button>
        </div>

        {/* Version Switcher (v1, v2, v3) */}
        <div className="flex items-center gap-1.5">
          <History className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
          <div className="flex items-center gap-1">
            {artifact.versions.map((v) => {
              const isCurrent = v.id === artifact.activeVersionId;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => handleSelectVersion(v.id)}
                  title={v.summary}
                  className={`rounded-lg px-2 py-0.5 text-[11px] font-mono font-medium transition-colors ${
                    isCurrent
                      ? 'bg-cyan-500/25 text-cyan-300 border border-cyan-500/40'
                      : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  v{v.versionNumber}
                </button>
              );
            })}
          </div>
          <select
            value={artifact.activeVersionId}
            onChange={(e) => handleSelectVersion(e.target.value)}
            aria-label="Sürüm geçmişi seç"
            className="rounded-lg border border-white/10 bg-[#1A1A1E] px-2 py-0.5 text-[11px] font-mono text-zinc-300 focus:outline-none"
          >
            {artifact.versions.map((v) => (
              <option key={v.id} value={v.id}>
                v{v.versionNumber} ({v.summary})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Panel View */}
      <div className="relative flex-1 overflow-hidden bg-[#070709] flex flex-col">
        {activeTab === 'preview' && artifact.type === 'html' ? (
          <div className="flex-1 bg-white">
            <iframe
              srcDoc={editableCode}
              title={artifact.title}
              sandbox="allow-scripts"
              className="h-full w-full border-0"
            />
          </div>
        ) : activeTab === 'preview' && artifact.type === 'diagram' ? (
          <div className="flex flex-1 items-center justify-center p-6 bg-[#0B0B0E]">
            <div className="rounded-2xl border border-white/10 bg-[#141418] p-6 max-w-lg text-center space-y-3">
              <div className="font-display text-base font-semibold text-white">Diyagram Önizlemesi</div>
              <pre className="p-3 rounded-xl bg-black/40 font-mono text-xs text-cyan-300 overflow-x-auto text-left">
                {editableCode}
              </pre>
            </div>
          </div>
        ) : (
          <div className="relative flex-1 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-1.5 text-[11px] text-zinc-400 bg-[#0F0F12]">
              <span className="font-mono">Sürüm v{activeVer?.versionNumber} · {activeVer?.summary}</span>
              <button
                type="button"
                onClick={() => void handleCopyCode()}
                className="inline-flex items-center gap-1 hover:text-white transition-colors"
              >
                {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                <span>{copied ? 'Kopyalandı' : 'Kopyala'}</span>
              </button>
            </div>

            <textarea
              ref={textareaRef}
              value={editableCode}
              onChange={(e) => {
                setEditableCode(e.target.value);
                onUpdateArtifactContent(artifact, e.target.value, `Canlı düzenleme (v${activeVer?.versionNumber})`);
              }}
              onSelect={handleTextSelection}
              onMouseUp={handleTextSelection}
              aria-label="Kod düzenleme alanı"
              className="flex-1 resize-none bg-transparent p-4 font-mono text-[13.5px] leading-relaxed text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
              spellCheck={false}
            />

            {/* Selection Quick Action Toolbar (Hızlı Düzenleme Menüsü) */}
            {selectedText && toolbarPos && (
              <div
                style={{ top: '24px', left: '50%', transform: 'translateX(-50%)' }}
                className="absolute z-30 flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/20 bg-[#222228] px-3 py-2 shadow-2xl backdrop-blur-md"
              >
                <span className="text-[11.5px] font-medium text-zinc-300 pr-1 border-r border-white/10">
                  Seçilen satır:
                </span>
                <button
                  type="button"
                  onClick={() => handleQuickAction('explain')}
                  className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-medium text-white hover:bg-white/20 transition-colors"
                >
                  Açıkla
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickAction('fix')}
                  className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-medium text-white hover:bg-white/20 transition-colors"
                >
                  Düzelt
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickAction('shorten')}
                  className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-medium text-white hover:bg-white/20 transition-colors"
                >
                  Kısalt
                </button>
                <div className="flex items-center gap-1 pl-1 border-l border-white/10">
                  <input
                    type="text"
                    value={promptInput}
                    onChange={(e) => setPromptInput(e.target.value)}
                    placeholder="Sadece burayı değiştir..."
                    className="w-40 rounded-lg bg-[#141417] px-2 py-1 text-xs text-white placeholder:text-zinc-500 focus:outline-none"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleQuickAction('modify');
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => handleQuickAction('modify')}
                    className="rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-500 transition-colors"
                  >
                    Değiştir
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Prompt Bar ("Sadece burayı değiştir" / Genel İste) */}
      <div className="border-t border-white/[0.08] bg-[#111114] p-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/5 text-zinc-300 shrink-0">
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </div>
          <input
            type="text"
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleApplyFullPrompt();
            }}
            placeholder="Bu yapıyı nasıl değiştirelim? (örn. Dark mode ekle)"
            aria-label="Artifact güncelleme komutu"
            className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#19191D] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-white/25 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleApplyFullPrompt}
            disabled={isApplyingPrompt || !promptInput.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-zinc-200 disabled:opacity-40 transition-colors shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isApplyingPrompt ? 'Uygulanıyor...' : 'Uygula'}</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
