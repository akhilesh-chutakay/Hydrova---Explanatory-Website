import { useEffect, useRef, useState } from 'react';
import { Check, Languages } from 'lucide-react';
import {
  LANG_OPTIONS,
  VIBE_OPTIONS,
  type LangKey,
  type VibeKey,
} from '../data/copyCatalog';

interface LanguageVibeDockProps {
  vibe: VibeKey;
  lang: LangKey;
  isLightSurface: boolean;
  onChangeVibe: (vibe: VibeKey) => void;
  onChangeLang: (lang: LangKey) => void;
}

export function LanguageVibeDock({
  vibe,
  lang,
  isLightSurface,
  onChangeVibe,
  onChangeLang,
}: LanguageVibeDockProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const glassClass = isLightSurface
    ? 'liquid-glass-dock-light text-[#13231a]'
    : 'liquid-glass-dock-dark text-[#f7f5ef]';

  return (
    <div ref={rootRef} data-vibe-dock className="fixed bottom-6 left-6 z-50">
      {open && (
        <div
          className={`absolute bottom-14 left-0 w-72 rounded-2xl p-4 transition-all ${glassClass}`}
          role="dialog"
          aria-label="Tone and language selector"
        >
          {/* Section 1: Tone / Generation Slang Switcher */}
          <div>
            <p
              className={`text-[10px] font-mono uppercase tracking-[0.16em] mb-2 ${
                isLightSurface ? 'text-[#466151]' : 'text-[#a5bcae]'
              }`}
            >
              Voice &amp; Slang
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {VIBE_OPTIONS.map((opt) => {
                const active = lang === 'en' && vibe === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => {
                      onChangeVibe(opt.key);
                      if (lang !== 'en') onChangeLang('en');
                    }}
                    className={`text-left rounded-xl px-3 py-2 text-xs transition-colors cursor-pointer ${
                      active
                        ? isLightSurface
                          ? 'bg-[#13231a] text-[#f7f5ef]'
                          : 'bg-[#f7f5ef] text-[#0d2017]'
                        : isLightSurface
                        ? 'hover:bg-[#13231a]/10 text-[#13231a]'
                        : 'hover:bg-white/10 text-[#e3ece7]'
                    }`}
                  >
                    <p className="font-semibold leading-tight">{opt.label}</p>
                    <p
                      className={`text-[10px] mt-0.5 ${
                        active
                          ? isLightSurface
                            ? 'text-[#cddbd2]'
                            : 'text-[#466151]'
                          : isLightSurface
                          ? 'text-[#596c60]'
                          : 'text-[#a5bcae]'
                      }`}
                    >
                      {opt.hint}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 2: Actual Language Switcher */}
          <div
            className={`mt-3.5 pt-3.5 border-t ${
              isLightSurface ? 'border-[#13231a]/12' : 'border-white/15'
            }`}
          >
            <p
              className={`text-[10px] font-mono uppercase tracking-[0.16em] mb-2 ${
                isLightSurface ? 'text-[#466151]' : 'text-[#a5bcae]'
              }`}
            >
              Language
            </p>
            <div className="space-y-1">
              {LANG_OPTIONS.map((opt) => {
                const active = lang === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => onChangeLang(opt.key)}
                    className={`w-full flex items-center justify-between rounded-lg px-3 py-1.5 text-xs transition-colors cursor-pointer ${
                      active
                        ? isLightSurface
                          ? 'bg-[#13231a]/12 font-semibold text-[#13231a]'
                          : 'bg-white/15 font-semibold text-[#f7f5ef]'
                        : isLightSurface
                        ? 'hover:bg-[#13231a]/8 text-[#35473c]'
                        : 'hover:bg-white/10 text-[#cddbd2]'
                    }`}
                  >
                    <span>
                      {opt.native}
                      {opt.key !== 'en' && (
                        <span className="ml-1.5 opacity-65 text-[11px]">({opt.label})</span>
                      )}
                    </span>
                    {active && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Compact Square Liquid Glass Corner Trigger */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Change voice style or language"
        className={`w-11 h-11 rounded-xl flex items-center justify-center transition-transform active:scale-95 cursor-pointer ${glassClass}`}
      >
        <Languages className="w-5 h-5" aria-hidden="true" />
      </button>
    </div>
  );
}
