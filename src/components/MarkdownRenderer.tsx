import { memo, useState } from 'react';
import { Check, Copy, ExternalLink, Sparkles } from 'lucide-react';
import { parseMarkdownBlocks, type InlineSegment } from '../lib/markdown.ts';

interface MarkdownRendererProps {
  content: string;
  onOpenArtifact?: (language: string, code: string, title?: string) => void;
}

function InlineSegments({ segments }: { segments: InlineSegment[] }) {
  return (
    <>
      {segments.map((seg, idx) => {
        switch (seg.type) {
          case 'bold':
            return (
              <strong key={idx} className="font-semibold text-slate-50">
                {seg.text}
              </strong>
            );
          case 'italic':
            return (
              <em key={idx} className="italic text-slate-200">
                {seg.text}
              </em>
            );
          case 'code':
            return (
              <code
                key={idx}
                className="rounded bg-slate-800/90 px-1.5 py-0.5 font-mono text-[13px] text-cyan-300 border border-slate-700/60"
              >
                {seg.text}
              </code>
            );
          case 'link':
            return (
              <a
                key={idx}
                href={seg.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-cyan-400 underline decoration-cyan-500/40 underline-offset-4 hover:text-cyan-300 hover:decoration-cyan-300 transition-colors"
              >
                <span>{seg.text}</span>
                <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
              </a>
            );
          default:
            return <span key={idx}>{seg.text}</span>;
        }
      })}
    </>
  );
}

function CodeBlock({
  language,
  code,
  onOpenArtifact,
}: {
  language: string;
  code: string;
  onOpenArtifact?: (language: string, code: string, title?: string) => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
  };

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-slate-800 bg-[#05070B]">
      <div className="flex items-center justify-between border-b border-slate-800/80 px-3.5 py-2 text-xs text-slate-400">
        <span className="font-mono">{language || 'kod'}</span>
        <div className="flex items-center gap-2">
          {onOpenArtifact && (
            <button
              type="button"
              onClick={() => onOpenArtifact(language, code, `${language.toUpperCase()} Artifact`)}
              className="inline-flex items-center gap-1 rounded bg-blue-500/20 px-2.5 py-1 text-xs font-semibold text-blue-300 hover:bg-blue-500/30 transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Canlı Panelde Aç</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Kodu kopyala"
            className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                <span>Kopyalandı</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Kopyala</span>
              </>
            )}
          </button>
        </div>
      </div>
      <pre className="overflow-x-auto p-3.5 font-mono text-[13px] leading-relaxed text-slate-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export const MarkdownRenderer = memo(function MarkdownRenderer({
  content,
  onOpenArtifact,
}: MarkdownRendererProps) {
  const blocks = parseMarkdownBlocks(content);

  return (
    <div className="space-y-3 text-[15px] leading-[1.7] tracking-[0.005em] text-slate-200 break-words">
      {blocks.map((block, idx) => {
        switch (block.type) {
          case 'hr':
            return <hr key={idx} className="my-3 border-slate-800/80" />;
          case 'heading': {
            if (block.level === 1) {
              return (
                <h2
                  key={idx}
                  className="font-display text-lg font-semibold text-slate-50 pt-2 first:pt-0 text-balance"
                >
                  <InlineSegments segments={block.segments} />
                </h2>
              );
            }
            if (block.level === 2) {
              return (
                <h3
                  key={idx}
                  className="font-display text-base font-semibold text-slate-50 pt-1.5 first:pt-0 text-balance"
                >
                  <InlineSegments segments={block.segments} />
                </h3>
              );
            }
            return (
              <h4
                key={idx}
                className="font-display text-[15px] font-semibold text-slate-100 pt-1 first:pt-0"
              >
                <InlineSegments segments={block.segments} />
              </h4>
            );
          }
          case 'ul':
            return (
              <ul key={idx} className="space-y-1.5 pl-5 list-disc marker:text-cyan-400/80">
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx}>
                    <InlineSegments segments={item} />
                  </li>
                ))}
              </ul>
            );
          case 'ol':
            return (
              <ol key={idx} className="space-y-1.5 pl-5 list-decimal marker:text-cyan-400/80 marker:font-mono">
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx}>
                    <InlineSegments segments={item} />
                  </li>
                ))}
              </ol>
            );
          case 'code':
            return (
              <CodeBlock
                key={idx}
                language={block.language}
                code={block.code}
                onOpenArtifact={onOpenArtifact}
              />
            );
          default:
            return (
              <p key={idx}>
                <InlineSegments segments={block.segments} />
              </p>
            );
        }
      })}
    </div>
  );
});
