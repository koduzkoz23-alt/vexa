import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import { CUSTOM_INSTRUCTION_PRESETS } from '../lib/personalization.ts';

interface CustomInstructionsSubViewProps {
  initialResponseStyle: string;
  initialNickname: string;
  initialOccupation: string;
  initialAboutUser: string;
  initialExtraSiteNotes: string;
  prefillExample?: {
    responseStyle: string;
    occupation: string;
    aboutUser: string;
  } | null;
  disableEscape?: boolean;
  onOpenGuide: () => void;
  onSave: (next: {
    responseStyle: string;
    nickname: string;
    occupation: string;
    aboutUser: string;
    extraSiteNotes: string;
  }) => void;
  onBack: () => void;
}

export function CustomInstructionsSubView({
  initialResponseStyle,
  initialNickname,
  initialOccupation,
  initialAboutUser,
  initialExtraSiteNotes,
  prefillExample = null,
  disableEscape = false,
  onOpenGuide,
  onSave,
  onBack,
}: CustomInstructionsSubViewProps) {
  const [responseStyle, setResponseStyle] = useState(initialResponseStyle);
  const [nickname, setNickname] = useState(initialNickname);
  const [occupation, setOccupation] = useState(initialOccupation);
  const [aboutUser, setAboutUser] = useState(initialAboutUser);
  const [extraSiteNotes, setExtraSiteNotes] = useState(initialExtraSiteNotes);
  const [showAdvanced, setShowAdvanced] = useState(
    Boolean(initialExtraSiteNotes.trim())
  );

  useEffect(() => {
    if (prefillExample) {
      setResponseStyle(prefillExample.responseStyle);
      setOccupation(prefillExample.occupation);
      setAboutUser(prefillExample.aboutUser);
      setNickname(initialNickname);
      setExtraSiteNotes(initialExtraSiteNotes);
      return;
    }
    setResponseStyle(initialResponseStyle);
    setNickname(initialNickname);
    setOccupation(initialOccupation);
    setAboutUser(initialAboutUser);
    setExtraSiteNotes(initialExtraSiteNotes);
  }, [
    initialResponseStyle,
    initialNickname,
    initialOccupation,
    initialAboutUser,
    initialExtraSiteNotes,
    prefillExample,
  ]);

  useEffect(() => {
    if (disableEscape) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onBack();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [disableEscape, onBack]);

  const isDirty =
    responseStyle !== initialResponseStyle ||
    nickname !== initialNickname ||
    occupation !== initialOccupation ||
    aboutUser !== initialAboutUser ||
    extraSiteNotes !== initialExtraSiteNotes;

  const handleSubmit = (event?: FormEvent) => {
    event?.preventDefault();
    onSave({
      responseStyle: responseStyle.trim(),
      nickname: nickname.trim(),
      occupation: occupation.trim(),
      aboutUser: aboutUser.trim(),
      extraSiteNotes: extraSiteNotes.trim(),
    });
    onBack();
  };

  return (
    <form onSubmit={handleSubmit} className="min-h-full flex flex-col">
      {/* Full-Width Top Action Bar aligned to pane edges */}
      <div className="flex items-center justify-between gap-4 px-4 pt-3.5 pb-4 sm:px-7">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[13px] font-medium text-zinc-200 hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-zinc-300" aria-hidden="true" />
          <span>Geri</span>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-8 items-center justify-center rounded-full border border-white/15 bg-[#0C0C0E] px-4 text-[12.5px] font-medium text-white hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 transition-colors whitespace-nowrap"
          >
            İptal
          </button>
          <button
            type="submit"
            disabled={!isDirty}
            className={`inline-flex h-8 items-center justify-center rounded-full px-4 text-[12.5px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 whitespace-nowrap ${
              isDirty
                ? 'bg-white text-black hover:bg-zinc-200'
                : 'border border-white/10 bg-[#1B1B1F] text-zinc-500 cursor-default'
            }`}
          >
            Kaydet
          </button>
        </div>
      </div>

      {/* Centered Editorial Form */}
      <div className="mx-auto w-full max-w-[640px] px-5 pt-4 pb-12 sm:px-6 space-y-6">
        <div>
          <h1 className="text-[20px] font-medium tracking-tight text-white">
            Vexa özel talimatları
          </h1>
          <p className="mt-1 text-[13px] text-zinc-400">
            Tüm sohbetler için Vexa&apos;e ek talimatlar ve bağlam ver.{' '}
            <button
              type="button"
              onClick={onOpenGuide}
              className="text-[#3B82F6] hover:text-[#60A5FA] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded"
            >
              Daha fazla bilgi
            </button>
          </p>
        </div>

        {/* Main Instructions Textarea */}
        <div>
          <label htmlFor="ci-inline-response-style" className="sr-only">
            Yanıt talimatları
          </label>
          <textarea
            id="ci-inline-response-style"
            rows={8}
            maxLength={2000}
            value={responseStyle}
            onChange={(e) => setResponseStyle(e.target.value)}
            placeholder="Örneğin, yanıtları kısa tut"
            className="min-h-[188px] w-full resize-y rounded-xl border border-white/15 bg-[#2A2A2E] px-4 py-3 text-[13.5px] leading-relaxed text-white placeholder:text-zinc-400 focus:border-[#0285FF] focus:outline-none transition-colors"
          />
          {responseStyle.length > 1500 && (
            <div className="mt-1 text-right font-mono text-[11px] text-zinc-400 tabular-nums">
              {responseStyle.length} / 2.000
            </div>
          )}
        </div>

        {/* Profile Fields */}
        <div className="space-y-4">
          <div>
            <label
              htmlFor="ci-inline-nickname"
              className="block text-[13px] font-medium text-white"
            >
              Takma ad
            </label>
            <input
              id="ci-inline-nickname"
              type="text"
              maxLength={120}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="Vexa sana nasıl hitap etsin?"
              className="mt-2 h-11 w-full rounded-xl border border-white/15 bg-transparent px-3.5 text-[13px] text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="ci-inline-occupation"
              className="block text-[13px] font-medium text-white"
            >
              Meslek
            </label>
            <input
              id="ci-inline-occupation"
              type="text"
              maxLength={200}
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
              placeholder="Ne iş yapıyorsun?"
              className="mt-2 h-11 w-full rounded-xl border border-white/15 bg-transparent px-3.5 text-[13px] text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="ci-inline-about-user"
              className="block text-[13px] font-medium text-white"
            >
              Hakkında daha fazlası
            </label>
            <textarea
              id="ci-inline-about-user"
              rows={1}
              maxLength={2000}
              value={aboutUser}
              onChange={(e) => setAboutUser(e.target.value)}
              placeholder="Dikkate alınacak ilgi alanları, değerler veya tercihler"
              className="mt-2 min-h-[44px] w-full resize-y rounded-xl border border-white/15 bg-transparent px-3.5 py-2.5 text-[13px] leading-relaxed text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Quiet Disclosure for Quick Presets & Extra Site Notes */}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            aria-expanded={showAdvanced}
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-zinc-400 hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded transition-colors"
          >
            <span>Hızlı şablonlar ve ek site notları</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${
                showAdvanced ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {showAdvanced && (
            <div className="mt-4 space-y-4 border-t border-white/[0.08] pt-4">
              <div>
                <span className="block text-[12px] font-medium text-zinc-400">
                  Hızlı şablon uygula
                </span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {CUSTOM_INSTRUCTION_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setResponseStyle(preset.responseStyle);
                        setNickname(preset.nickname);
                        setOccupation(preset.occupation);
                        setAboutUser(preset.aboutUser);
                      }}
                      className="rounded-full border border-white/12 bg-[#121216] px-3 py-1 text-[11.5px] text-zinc-200 hover:border-white/25 hover:bg-white/[0.08] transition-colors"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="ci-inline-extra-site-notes"
                  className="block text-[12.5px] font-medium text-zinc-300"
                >
                  Ek site ve ekip notları
                </label>
                <textarea
                  id="ci-inline-extra-site-notes"
                  rows={2}
                  value={extraSiteNotes}
                  onChange={(e) => setExtraSiteNotes(e.target.value)}
                  placeholder="Sitede henüz yer almayan güncel duyurular veya asistanın bilmesi gereken ek bilgiler..."
                  className="mt-1.5 w-full resize-none rounded-xl border border-white/15 bg-transparent px-3.5 py-2.5 text-[13px] leading-relaxed text-white placeholder:text-zinc-500 focus:border-[#0285FF] focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
