import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import type { SelectOption } from '../lib/personalization.ts';

interface StyleSelectMenuProps<T extends string> {
  id: string;
  label: string;
  value: T;
  options: ReadonlyArray<SelectOption<T>>;
  isOpen: boolean;
  onToggleOpen: () => void;
  onClose: () => void;
  onChange: (next: T) => void;
  menuClassName?: string;
}

export function StyleSelectMenu<T extends string>({
  id,
  label,
  value,
  options,
  isOpen,
  onToggleOpen,
  onClose,
  onChange,
  menuClassName,
}: StyleSelectMenuProps<T>) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [openUpward, setOpenUpward] = useState(false);

  const selectedOption = options.find((opt) => opt.value === value) ?? options[0];

  useEffect(() => {
    if (!isOpen) return;

    const triggerEl = triggerRef.current;
    if (triggerEl) {
      const rect = triggerEl.getBoundingClientRect();
      const estimatedMenuHeight = Math.min(400, options.length * 56 + 24);
      const spaceBelow = window.innerHeight - rect.bottom;
      setOpenUpward(spaceBelow < estimatedMenuHeight && rect.top > estimatedMenuHeight);
    }

    const selectedIndex = Math.max(
      0,
      options.findIndex((opt) => opt.value === value)
    );
    const raf = window.requestAnimationFrame(() => {
      optionRefs.current[selectedIndex]?.focus();
    });

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        onClose();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onClose();
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.cancelAnimationFrame(raf);
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [isOpen, onClose, options, value]);

  const handleTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!isOpen) onToggleOpen();
    }
  };

  const handleListKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const next = (index + 1) % options.length;
      optionRefs.current[next]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      const prev = (index - 1 + options.length) % options.length;
      optionRefs.current[prev]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      optionRefs.current[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      optionRefs.current[options.length - 1]?.focus();
    }
  };

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={onToggleOpen}
        onKeyDown={handleTriggerKeyDown}
        className={`inline-flex h-8 shrink-0 items-center gap-2 rounded-full border pl-3.5 pr-3 text-[12.5px] font-medium text-white transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
          isOpen
            ? 'border-white/30 bg-[#1B1B20]'
            : 'border-white/15 bg-[#121215] hover:bg-[#19191E]'
        }`}
      >
        <span>{selectedOption?.label ?? 'Varsayılan'}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-zinc-400 transition-transform duration-100 ${
            isOpen ? 'rotate-180 text-zinc-200' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label={label}
          className={`absolute right-0 z-40 w-[256px] max-w-[calc(100vw-2rem)] sm:w-[272px] max-h-[min(400px,65vh)] overflow-y-auto rounded-2xl border border-white/12 bg-[#212126] p-1.5 shadow-[0_20px_48px_rgba(0,0,0,0.78)] ${
            openUpward ? 'bottom-full mb-2' : 'top-full mt-2'
          } ${menuClassName ?? ''}`}
        >
          {options.map((opt, index) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                ref={(el) => {
                  optionRefs.current[index] = el;
                }}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  onClose();
                  triggerRef.current?.focus();
                }}
                onKeyDown={(e) => handleListKeyDown(e, index)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:bg-white/[0.1] ${
                  isSelected
                    ? 'bg-white/[0.08] text-white'
                    : 'text-zinc-100 hover:bg-white/[0.06]'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-[13px] font-medium leading-snug text-white">
                    {opt.label}
                  </div>
                  {opt.description && (
                    <div className="mt-0.5 text-[11.5px] leading-snug text-zinc-400">
                      {opt.description}
                    </div>
                  )}
                </div>
                {isSelected && (
                  <Check
                    className="h-3.5 w-3.5 shrink-0 text-white"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
