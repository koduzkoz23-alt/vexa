import { useEffect, useRef, useState } from 'react';
import { FileText, Sparkles, X } from 'lucide-react';
import {
  loadScratchpadContent,
  saveScratchpadContent,
} from '../lib/projectWorkspace.ts';

interface ScratchpadDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSendToChat?: (text: string) => void;
}

export function ScratchpadDrawer({
  isOpen,
  onClose,
  onSendToChat,
}: ScratchpadDrawerProps) {
  const [content, setContent] = useState(loadScratchpadContent);
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setContent(loadScratchpadContent());
    const timer = window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 50);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setContent(val);
    saveScratchpadContent(val);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore
    }
  };

  return (
    <aside
      aria-label="Hızlı Not Paneli (Scratchpad)"
      className="relative flex h-full w-[400px] sm:w-[440px] shrink-0 flex-col border-l border-white/[0.08] bg-[#0C0C0F] text-zinc-200 select-none shadow-2xl"
    >
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-white/[0.08] px-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-400">
            <FileText className="h-4 w-4" aria-hidden="true" />
          </div>
          <h2 className="font-display text-[15px] font-semibold text-white">
            Çevrimdışı Hızlı Not (Scratchpad)
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Paneli kapat"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.08] hover:text-white transition-colors"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 flex flex-col p-4 overflow-hidden">
        <p className="text-[12px] text-zinc-400 mb-3">
          Asistanla konuşurken hızlıca kendi notlarını alabilir, gerektiğinde tek tıkla sohbete aktarabilirsin.
        </p>
        <textarea
          ref={textareaRef}
          value={content}
          onChange={handleChange}
          placeholder="Notlarını buraya yaz..."
          aria-label="Hızlı not alanı"
          className="flex-1 resize-none rounded-2xl border border-white/10 bg-[#131317] p-4 font-mono text-[13px] leading-relaxed text-zinc-100 placeholder:text-zinc-600 focus:border-white/25 focus:outline-none"
        />
      </div>

      <div className="flex items-center justify-between border-t border-white/[0.08] bg-[#111115] p-3">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="rounded-xl px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/10 hover:text-white transition-colors"
        >
          {copied ? 'Kopyalandı' : 'Tümünü Kopyala'}
        </button>

        {onSendToChat && (
          <button
            type="button"
            onClick={() => {
              if (content.trim()) {
                onSendToChat(content.trim());
                onClose();
              }
            }}
            disabled={!content.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-zinc-200 disabled:opacity-40 transition-colors"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Sohbete Gönder</span>
          </button>
        )}
      </div>
    </aside>
  );
}
