import { useEffect, useState, type FormEvent } from 'react';
import { Check, RefreshCw, Sparkles, Wand2, X } from 'lucide-react';
import {
  CUSTOM_MASCOT_PRESETS,
  MASCOT_ACCESSORY_OPTIONS,
  MASCOT_COLOR_PALETTES,
  MASCOT_EXPRESSION_OPTIONS,
  MASCOT_STUDIO_IDEAS,
  createCustomMascotItem,
  type GeneratedMascotDesign,
  type MascotAccessory,
  type MascotArchetype,
  type MascotExpression,
  type MascotOption,
  type MascotPalette,
} from '../lib/mascots.ts';
import type { PlanTier } from '../types/chat.ts';
import { MascotSprite } from './MascotSprite.tsx';

interface MascotCreatorModalProps {
  isOpen: boolean;
  activePlan: PlanTier;
  onClose: () => void;
  onCreate: (mascot: MascotOption) => void;
  onOpenUpgrade: () => void;
}

export function MascotCreatorModal({
  isOpen,
  activePlan,
  onClose,
  onCreate,
  onOpenUpgrade,
}: MascotCreatorModalProps) {
  const [prompt, setPrompt] = useState('');
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [greeting, setGreeting] = useState('');
  const [archetype, setArchetype] = useState<MascotArchetype>('kozmos');
  const [accessory, setAccessory] = useState<MascotAccessory>('halo');
  const [expression, setExpression] = useState<MascotExpression>('curious');
  const [palette, setPalette] = useState<MascotPalette>(
    MASCOT_COLOR_PALETTES[1].palette
  );
  const [isDesigning, setIsDesigning] = useState(false);
  const [aiNote, setAiNote] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setPrompt('');
    setName('');
    setTagline('');
    setGreeting('');
    setArchetype('kozmos');
    setAccessory('halo');
    setExpression('curious');
    setPalette(MASCOT_COLOR_PALETTES[1].palette);
    setAiNote(null);
    setErrorText(null);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onEscape, true);
    return () => window.removeEventListener('keydown', onEscape, true);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleDesignWithAI = async () => {
    const cleanPrompt = prompt.trim();
    if (!cleanPrompt || cleanPrompt.length < 3) {
      setErrorText('Lütfen Vexa için en az birkaç kelimelik bir tarif yazın.');
      return;
    }

    setErrorText(null);
    setAiNote(null);
    setIsDesigning(true);

    try {
      const response = await fetch('/api/mascot/design', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: cleanPrompt }),
      });
      const data = (await response.json()) as {
        design?: GeneratedMascotDesign;
        error?: string;
      };

      if (!response.ok || !data.design) {
        setErrorText(
          data.error || 'Maskot tasarımı oluşturulurken bir hata oluştu.'
        );
        return;
      }

      const d = data.design;
      setName(d.name);
      setTagline(d.tagline);
      setGreeting(d.greeting);
      setArchetype(d.archetype);
      setAccessory(d.accessory);
      setExpression(d.expression);
      setPalette(d.palette);
      setAiNote('Vexa tarafından tasarlandı — dilediğin detayı düzenleyebilirsin.');
    } catch {
      setErrorText('Sunucuya bağlanılamadı. Lütfen tekrar deneyin.');
    } finally {
      setIsDesigning(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const finalName = name.trim();
    const finalDesc = tagline.trim() || prompt.trim();
    if (!finalName && !finalDesc) {
      setErrorText('Lütfen maskota bir ad verin veya tarif yazın.');
      return;
    }

    const created = createCustomMascotItem({
      name: finalName || 'Vexa Arkadaşı',
      description:
        finalDesc || `${finalName || 'Vexa Arkadaşı'} çalışma alanı yol arkadaşı.`,
      archetype,
      palette,
      accessory,
      expression,
      greeting: greeting.trim() || undefined,
    });

    onCreate(created);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mascot-studio-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
    >
      <div className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/12 bg-[#07070A] shadow-[0_24px_90px_rgba(0,0,0,0.9)]">
        {/* Top Ambient Cosmic Gradient */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#23153E]/70 via-[#110B1E]/35 to-transparent"
        />

        {/* Header */}
        <div className="relative z-10 flex items-start justify-between gap-3 border-b border-white/[0.08] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2
              id="mascot-studio-title"
              className="text-[15.5px] sm:text-[17px] font-semibold tracking-tight text-white"
            >
              Vexa Maskot Stüdyosu
            </h2>
            <p className="mt-0.5 text-[12px] sm:text-[12.5px] text-zinc-400">
              Hayalindeki yol arkadaşını tarif et, Vexa senin için tasarlasın
            </p>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {activePlan === 'free' && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenUpgrade();
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-2.5 sm:px-3 text-[11.5px] sm:text-[12px] font-medium text-zinc-200 hover:bg-white/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
                <span className="sm:hidden">Yükselt</span>
                <span className="hidden sm:inline">Planı yükselt</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Maskot stüdyosunu kapat"
              className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <form
          id="mascot-studio-form"
          onSubmit={handleSubmit}
          className="relative z-10 flex-1 overflow-y-auto px-6 py-4 space-y-4"
        >
          {/* Live Cosmic Stage Preview */}
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-white/10 bg-[#0B0B10] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4 min-w-0">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-[#050507] shadow-xl">
                <MascotSprite
                  archetype={archetype}
                  palette={palette}
                  accessory={accessory}
                  expression={expression}
                  sizeClass="h-10 w-10"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold text-white">
                  {name.trim() || 'Yeni Yol Arkadaşı'}
                </p>
                <p className="mt-0.5 text-[12.5px] text-zinc-400 line-clamp-2">
                  {tagline.trim() ||
                    prompt.trim() ||
                    'Tarifini yazıp Vexa ile tasarlayabilir veya alttan özelleştirebilirsin.'}
                </p>
                {greeting.trim() && (
                  <p className="mt-1.5 text-[11.5px] text-blue-300/90">
                    &ldquo;{greeting.trim()}&rdquo;
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* AI Design Prompt Box */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="studio-prompt-input"
                className="text-[12.5px] font-medium text-zinc-200"
              >
                Ne istediğini anlat
              </label>
              <div className="flex flex-wrap items-center gap-1.5">
                {MASCOT_STUDIO_IDEAS.map((idea) => (
                  <button
                    key={idea.label}
                    type="button"
                    onClick={() => {
                      setPrompt(idea.prompt);
                      setErrorText(null);
                    }}
                    className="rounded-full border border-white/10 bg-[#121216] px-2.5 py-1 text-[11px] text-zinc-300 hover:border-white/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap"
                  >
                    {idea.label}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              id="studio-prompt-input"
              rows={3}
              value={prompt}
              onChange={(e) => {
                setPrompt(e.target.value);
                if (errorText) setErrorText(null);
              }}
              placeholder="Örn. Kara delikleri araştırırken bana eşlik edecek meraklı, yörünge halkalı mor akıllı yapay zekâ botu"
              className="w-full resize-none rounded-xl border border-white/15 bg-[#0C0C10] px-3.5 py-2.5 text-[13px] leading-relaxed text-white placeholder:text-zinc-500 focus:border-white/35 focus:outline-none sm:min-h-[68px]"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={isDesigning}
                onClick={handleDesignWithAI}
                className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-4 text-[12.5px] font-semibold text-black hover:bg-zinc-200 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap"
              >
                {isDesigning ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    <span>Vexa tasarlıyor...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Vexa ile Tasarla</span>
                  </>
                )}
              </button>

              {aiNote && (
                <span className="inline-flex items-center gap-1.5 text-[11.5px] text-blue-300">
                  <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{aiNote}</span>
                </span>
              )}
            </div>
          </div>

          {errorText && (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/30 bg-rose-950/30 px-3.5 py-2.5 text-[12.5px] text-rose-200"
            >
              {errorText}
            </div>
          )}

          {/* Fine-Tuning Grid */}
          <div className="grid gap-4 border-t border-white/[0.08] pt-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="studio-name-input"
                className="block text-[12px] font-medium text-zinc-300"
              >
                Maskot adı
              </label>
              <input
                id="studio-name-input"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errorText) setErrorText(null);
                }}
                placeholder="Örn. Kuantum Puhu"
                className="mt-1.5 h-9 w-full rounded-xl border border-white/15 bg-[#0C0C10] px-3 text-[13px] text-white placeholder:text-zinc-500 focus:border-white/35 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="studio-tagline-input"
                className="block text-[12px] font-medium text-zinc-300"
              >
                Kısa tanıtım
              </label>
              <input
                id="studio-tagline-input"
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="Örn. Derin araştırma ve odak arkadaşı"
                className="mt-1.5 h-9 w-full rounded-xl border border-white/15 bg-[#0C0C10] px-3 text-[13px] text-white placeholder:text-zinc-500 focus:border-white/35 focus:outline-none"
              />
            </div>
          </div>

          {/* Silhouette Picker */}
          <div>
            <span className="block text-[12px] font-medium text-zinc-300">
              Karakter silüeti
            </span>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {CUSTOM_MASCOT_PRESETS.map((preset) => {
                const active = archetype === preset.archetype;
                return (
                  <button
                    key={preset.archetype}
                    type="button"
                    onClick={() => setArchetype(preset.archetype)}
                    className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-[11.5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      active
                        ? 'border-white/50 bg-white/[0.1] text-white font-medium'
                        : 'border-white/10 bg-[#0C0C10] text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200'
                    }`}
                  >
                    <MascotSprite
                      archetype={preset.archetype}
                      palette={active ? palette : undefined}
                      sizeClass="h-5 w-5 shrink-0"
                    />
                    <span className="truncate">{preset.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Accessory + Expression + Palette Row */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <span className="block text-[12px] font-medium text-zinc-300">
                Aksesuar
              </span>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {MASCOT_ACCESSORY_OPTIONS.map((opt) => {
                  const active = accessory === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAccessory(opt.id)}
                      className={`rounded-full px-3 py-1 text-[11.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 whitespace-nowrap ${
                        active
                          ? 'bg-white text-black'
                          : 'border border-white/10 bg-[#121216] text-zinc-300 hover:bg-white/[0.08]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-[12px] font-medium text-zinc-300">
                Bakış ifadesi
              </span>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {MASCOT_EXPRESSION_OPTIONS.map((opt) => {
                  const active = expression === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setExpression(opt.id)}
                      className={`rounded-full px-3 py-1 text-[11.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 whitespace-nowrap ${
                        active
                          ? 'bg-white text-black'
                          : 'border border-white/10 bg-[#121216] text-zinc-300 hover:bg-white/[0.08]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Color Palette Picker */}
          <div>
            <span className="block text-[12px] font-medium text-zinc-300">
              Renk paleti
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {MASCOT_COLOR_PALETTES.map((item) => {
                const active = palette.primary === item.palette.primary;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPalette(item.palette)}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11.5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 whitespace-nowrap ${
                      active
                        ? 'border-white/50 bg-white/[0.1] text-white font-medium'
                        : 'border-white/10 bg-[#0C0C10] text-zinc-300 hover:bg-white/[0.06]'
                    }`}
                  >
                    <svg viewBox="0 0 12 12" className="h-3 w-3 shrink-0" aria-hidden="true">
                      <circle cx="6" cy="6" r="5" fill={item.palette.primary} />
                    </svg>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

        </form>

        {/* Pinned Footer */}
        <div className="relative z-10 flex shrink-0 items-center justify-end gap-2.5 border-t border-white/[0.08] bg-[#07070A] px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-full border border-white/15 bg-transparent px-4 text-[12.5px] font-medium text-zinc-200 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
          >
            İptal
          </button>
          <button
            type="submit"
            form="mascot-studio-form"
            className="h-9 rounded-full bg-white px-5 text-[12.5px] font-semibold text-black hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap"
          >
            Maskotu kaydet ve seç
          </button>
        </div>
      </div>
    </div>
  );
}
