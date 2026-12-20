import { useEffect, useState } from 'react';
import { Check, Trash2, X } from 'lucide-react';
import {
  BUILTIN_MASCOTS,
  addCustomMascotToState,
  loadMascotsState,
  removeCustomMascotFromState,
  saveMascotsState,
  type MascotOption,
  type MascotsState,
} from '../lib/mascots.ts';
import type { PlanTier } from '../types/chat.ts';
import { MascotCreatorModal } from './MascotCreatorModal.tsx';
import { CreateMascotOutlineIcon, MascotSprite } from './MascotSprite.tsx';

interface MascotsSettingsPanelProps {
  activePlan: PlanTier;
  onOpenUpgrade: () => void;
}

function RadioIndicator({ selected }: { selected: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
        selected
          ? 'border-white bg-white text-black'
          : 'border-white/35 bg-transparent'
      }`}
    >
      {selected && <Check className="h-3 w-3 stroke-[3]" />}
    </span>
  );
}

export function MascotsSettingsPanel({
  activePlan,
  onOpenUpgrade,
}: MascotsSettingsPanelProps) {
  const [mascotsState, setMascotsState] = useState<MascotsState>(loadMascotsState);
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);
  const [isUpgradePromoOpen, setIsUpgradePromoOpen] = useState(false);

  useEffect(() => {
    saveMascotsState(mascotsState);
  }, [mascotsState]);

  useEffect(() => {
    if (!isUpgradePromoOpen) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setIsUpgradePromoOpen(false);
      }
    };
    window.addEventListener('keydown', onEscape, true);
    return () => window.removeEventListener('keydown', onEscape, true);
  }, [isUpgradePromoOpen]);

  const handleSelectMascot = (id: string) => {
    setMascotsState((prev) => ({
      ...prev,
      selectedMascotId: id,
    }));
  };

  const handleDeleteCustomMascot = (id: string) => {
    setMascotsState((prev) => removeCustomMascotFromState(prev, id));
  };

  const handleOpenCreator = () => {
    if (activePlan === 'free') {
      setIsUpgradePromoOpen(true);
      return;
    }
    setIsCreatorOpen(true);
  };

  const handleCreateMascot = (created: MascotOption) => {
    setMascotsState((prev) => addCustomMascotToState(prev, created));
  };

  const allMascots = [...mascotsState.customMascots, ...BUILTIN_MASCOTS];

  return (
    <div>
      {/* Header */}
      <div>
        <h1 className="text-[20px] font-semibold tracking-tight text-white">
          Maskotunu seç
        </h1>
        <p className="mt-1 text-[13px] text-zinc-400">
          Bir yol arkadaşı seç ya da kendininkini ekle
        </p>
      </div>

      {/* Create Custom Mascot Action Row */}
      <div className="mt-6">
        <button
          type="button"
          onClick={handleOpenCreator}
          className="group flex w-full items-center gap-3.5 rounded-xl px-1 py-3.5 text-left hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center">
            <CreateMascotOutlineIcon className="h-7 w-7" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[13.5px] font-medium text-white">
              Vexa ile maskot oluştur
            </p>
            <p className="mt-0.5 text-[12px] text-zinc-400">
              Ne istediğini anlat, Vexa senin için yapsın
            </p>
          </div>
        </button>
      </div>

      {/* Mascots Radio List */}
      <div
        role="radiogroup"
        aria-label="Maskot seçenekleri"
        className="divide-y divide-white/[0.08] border-y border-white/[0.08]"
      >
        {allMascots.map((mascot) => {
          const isSelected = mascotsState.selectedMascotId === mascot.id;
          return (
            <div
              key={mascot.id}
              className="flex items-center justify-between gap-2 px-1 transition-colors hover:bg-white/[0.03]"
            >
              <button
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => handleSelectMascot(mascot.id)}
                className="flex min-w-0 flex-1 items-center gap-3.5 py-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center">
                  <MascotSprite
                    archetype={mascot.archetype}
                    accentColor={mascot.accentColor}
                    palette={mascot.palette}
                    accessory={mascot.accessory}
                    expression={mascot.expression}
                    sizeClass="h-7 w-7"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-medium text-white">
                    {mascot.name}
                  </p>
                  <p className="mt-0.5 text-[12px] leading-relaxed text-zinc-400">
                    {mascot.tagline}
                  </p>
                </div>
                <RadioIndicator selected={isSelected} />
              </button>

              {mascot.isCustom && (
                <button
                  type="button"
                  onClick={() => handleDeleteCustomMascot(mascot.id)}
                  aria-label={`${mascot.name} maskotunu sil`}
                  title="Özel maskotu sil"
                  className="ml-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-400 hover:bg-rose-500/15 hover:text-rose-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom "Maskotu gösterme" Row */}
      <div className="pt-1">
        <button
          type="button"
          role="radio"
          aria-checked={mascotsState.selectedMascotId === 'none'}
          onClick={() => handleSelectMascot('none')}
          className="flex w-full items-center justify-between gap-4 rounded-xl px-1 py-4 text-left hover:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
        >
          <span className="text-[13.5px] font-medium text-white">
            Maskotu gösterme
          </span>
          <RadioIndicator selected={mascotsState.selectedMascotId === 'none'} />
        </button>
      </div>

      {/* Free Plan Showcase Upgrade Modal */}
      {isUpgradePromoOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="mascot-upgrade-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
        >
          <div className="relative w-full max-w-[440px] overflow-hidden rounded-3xl border border-white/10 bg-[#050507] px-6 pb-8 pt-12 text-center shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-52 bg-gradient-to-b from-[#23153E]/85 via-[#110B1E]/55 to-transparent"
            />

            <button
              type="button"
              onClick={() => setIsUpgradePromoOpen(false)}
              aria-label="Kapat"
              className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="relative z-10 flex flex-col items-center">
              <div className="mb-9 flex items-center justify-center gap-3">
                <div className="flex h-16 w-16 -rotate-6 translate-y-1 items-center justify-center rounded-2xl border border-white/10 bg-[#08080B] shadow-xl">
                  <MascotSprite archetype="fireball" sizeClass="h-9 w-9" />
                </div>
                <div className="z-10 flex h-16 w-16 -translate-y-1 items-center justify-center rounded-2xl border border-white/12 bg-[#08080B] shadow-2xl">
                  <MascotSprite archetype="kozmos" sizeClass="h-9 w-9" />
                </div>
                <div className="flex h-16 w-16 rotate-6 translate-y-1 items-center justify-center rounded-2xl border border-white/10 bg-[#08080B] shadow-xl">
                  <MascotSprite archetype="hoots" sizeClass="h-9 w-9" />
                </div>
              </div>

              <h2
                id="mascot-upgrade-title"
                className="text-[18px] font-semibold tracking-tight text-white"
              >
                Maskot oluştur
              </h2>
              <p className="mt-1.5 text-[13px] text-zinc-300">
                Vexa Çalışma ile sana özel bir yol arkadaşı oluştur.
              </p>

              <div className="mt-5 flex flex-col items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsUpgradePromoOpen(false);
                    onOpenUpgrade();
                  }}
                  className="inline-flex h-9 items-center justify-center rounded-full border border-white/10 bg-[#232329] px-5 text-[13px] font-medium text-white hover:bg-[#2D2D35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors whitespace-nowrap"
                >
                  Denemek için yükselt
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsUpgradePromoOpen(false);
                    setIsCreatorOpen(true);
                  }}
                  className="text-[12px] text-zinc-400 hover:text-white underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded px-2 py-1 transition-colors"
                >
                  Maskot Stüdyosunu aç
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Mascot Studio Modal */}
      <MascotCreatorModal
        isOpen={isCreatorOpen}
        activePlan={activePlan}
        onClose={() => setIsCreatorOpen(false)}
        onCreate={handleCreateMascot}
        onOpenUpgrade={onOpenUpgrade}
      />
    </div>
  );
}
