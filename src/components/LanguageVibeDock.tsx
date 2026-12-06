import { useCallback, useEffect, useRef, useState } from 'react';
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

function sampleRectSurfaceIsDark(
  el: HTMLElement | null,
  dockRoot: HTMLElement | null
): boolean | null {
  if (!el || typeof document === 'undefined') return null;
  const rect = el.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;

  const xs = [
    rect.left + rect.width * 0.25,
    rect.left + rect.width * 0.5,
    rect.left + rect.width * 0.75,
  ];
  const ys = [rect.top + rect.height * 0.35, rect.top + rect.height * 0.65];

  let darkVotes = 0;
  let totalVotes = 0;

  for (const y of ys) {
    for (const x of xs) {
      const stack = document.elementsFromPoint(x, y);
      for (const node of stack) {
        if (dockRoot && dockRoot.contains(node)) continue;
        const surface = (node as HTMLElement).closest?.('[data-nav-surface]');
        if (surface) {
          const val = surface.getAttribute('data-nav-surface');
          if (val === 'dark' || val === 'light') {
            totalVotes++;
            if (val === 'dark') darkVotes++;
            break;
          }
        }
      }
    }
  }

  if (totalVotes === 0) return null;
  return darkVotes >= Math.ceil(totalVotes / 2);
}

const DEFAULT_VIBE_DARK: Record<VibeKey, boolean> = {
  genz: false,
  genalpha: false,
  millennial: false,
  standard: false,
};

const DEFAULT_LANG_DARK: Record<LangKey, boolean> = {
  en: false,
  hi: false,
  es: false,
  fr: false,
  de: false,
  ja: false,
};

export function LanguageVibeDock({
  vibe,
  lang,
  isLightSurface,
  onChangeVibe,
  onChangeLang,
}: LanguageVibeDockProps) {
  const [open, setOpen] = useState(false);
  const [voiceHeaderDark, setVoiceHeaderDark] = useState(!isLightSurface);
  const [langHeaderDark, setLangHeaderDark] = useState(!isLightSurface);
  const [vibeDark, setVibeDark] = useState<Record<VibeKey, boolean>>(DEFAULT_VIBE_DARK);
  const [langDark, setLangDark] = useState<Record<LangKey, boolean>>(DEFAULT_LANG_DARK);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const voiceHeaderRef = useRef<HTMLParagraphElement | null>(null);
  const langHeaderRef = useRef<HTMLParagraphElement | null>(null);
  const vibeRefs = useRef<Partial<Record<VibeKey, HTMLButtonElement | null>>>({});
  const langRefs = useRef<Partial<Record<LangKey, HTMLButtonElement | null>>>({});

  const samplePopupItems = useCallback(() => {
    if (!open) return;
    const dockEl = rootRef.current;
    if (!dockEl) return;

    const vh = sampleRectSurfaceIsDark(voiceHeaderRef.current, dockEl);
    if (vh !== null) setVoiceHeaderDark(vh);

    const lh = sampleRectSurfaceIsDark(langHeaderRef.current, dockEl);
    if (lh !== null) setLangHeaderDark(lh);

    setVibeDark((prev) => {
      const next = { ...prev };
      let changed = false;
      for (const opt of VIBE_OPTIONS) {
        const res = sampleRectSurfaceIsDark(vibeRefs.current[opt.key] ?? null, dockEl);
        if (res !== null && res !== next[opt.key]) {
          next[opt.key] = res;
          changed = true;
        }
      }
      return changed ? next : prev;
    });

    setLangDark((prev) => {
      const next = { ...prev };
      let changed = false;
      for (const opt of LANG_OPTIONS) {
        const res = sampleRectSurfaceIsDark(langRefs.current[opt.key] ?? null, dockEl);
        if (res !== null && res !== next[opt.key]) {
          next[opt.key] = res;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [open]);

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

    let rafId = 0;
    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(() => {
          rafId = 0;
          samplePopupItems();
        });
      }
    };

    schedule();
    const settleId = window.setTimeout(samplePopupItems, 60);

    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('hydrova-layout-moved', schedule);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.clearTimeout(settleId);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('hydrova-layout-moved', schedule);
    };
  }, [open, samplePopupItems]);

  const triggerGlassClass = isLightSurface
    ? 'liquid-glass-dock-light text-[#13231a]'
    : 'liquid-glass-dock-dark text-[#f7f5ef]';

  // Use neutral adaptive liquid glass whenever popup spans across light and dark sections
  const anyDark =
    voiceHeaderDark ||
    langHeaderDark ||
    Object.values(vibeDark).some(Boolean) ||
    Object.values(langDark).some(Boolean);
  const anyLight =
    !voiceHeaderDark ||
    !langHeaderDark ||
    Object.values(vibeDark).some((v) => !v) ||
    Object.values(langDark).some((v) => !v);

  const popupGlassClass =
    anyDark && anyLight
      ? 'liquid-glass-popup-adaptive'
      : anyDark
      ? 'liquid-glass-dock-dark'
      : 'liquid-glass-dock-light';

  return (
    <div className="fixed bottom-5 inset-x-0 z-50 pointer-events-none">
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        <div ref={rootRef} data-vibe-dock className="pointer-events-auto relative inline-block">
          {open && (
            <div
              className={`absolute bottom-15 left-0 w-76 squircle-popup overflow-hidden p-4 transition-all ${popupGlassClass}`}
              role="dialog"
              aria-label="Tone and language selector"
            >
              {/* Section 1: Tone / Generation Slang Switcher */}
              <div>
                <p
                  ref={voiceHeaderRef}
                  className={`text-[10px] font-mono uppercase tracking-[0.16em] px-1 mb-2 transition-colors ${
                    voiceHeaderDark ? 'text-[#a5bcae]' : 'text-[#35473c]'
                  }`}
                >
                  Voice &amp; Slang
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {VIBE_OPTIONS.map((opt) => {
                    const active = lang === 'en' && vibe === opt.key;
                    const itemDark = vibeDark[opt.key];
                    return (
                      <button
                        key={opt.key}
                        ref={(el) => {
                          vibeRefs.current[opt.key] = el;
                        }}
                        type="button"
                        onClick={() => {
                          onChangeVibe(opt.key);
                          if (lang !== 'en') onChangeLang('en');
                        }}
                        className={`text-left squircle-popup-inner px-3 py-2.5 text-xs transition-colors cursor-pointer ${
                          active
                            ? itemDark
                              ? 'bg-[#f7f5ef] text-[#0d2017]'
                              : 'bg-[#13231a] text-[#f7f5ef]'
                            : itemDark
                            ? 'hover:bg-white/14 text-[#f7f5ef]'
                            : 'hover:bg-[#13231a]/10 text-[#13231a]'
                        }`}
                      >
                        <p className="font-semibold leading-tight">{opt.label}</p>
                        <p
                          className={`text-[10px] mt-0.5 ${
                            active
                              ? itemDark
                                ? 'text-[#466151]'
                                : 'text-[#cddbd2]'
                              : itemDark
                              ? 'text-[#b7cbc0]'
                              : 'text-[#4a5d52]'
                          }`}
                        >
                          {opt.hint}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Section 2: Actual Language Switcher (including Hindi) */}
              <div
                className={`mt-3.5 pt-3.5 border-t transition-colors ${
                  langHeaderDark ? 'border-white/18' : 'border-[#13231a]/14'
                }`}
              >
                <p
                  ref={langHeaderRef}
                  className={`text-[10px] font-mono uppercase tracking-[0.16em] px-1 mb-2 transition-colors ${
                    langHeaderDark ? 'text-[#a5bcae]' : 'text-[#35473c]'
                  }`}
                >
                  Language
                </p>
                <div className="grid grid-cols-2 gap-1">
                  {LANG_OPTIONS.map((opt) => {
                    const active = lang === opt.key;
                    const itemDark = langDark[opt.key];
                    return (
                      <button
                        key={opt.key}
                        ref={(el) => {
                          langRefs.current[opt.key] = el;
                        }}
                        type="button"
                        onClick={() => onChangeLang(opt.key)}
                        className={`flex items-center justify-between squircle-popup-btn px-2.5 py-2 text-xs transition-colors cursor-pointer ${
                          active
                            ? itemDark
                              ? 'bg-white/22 font-semibold text-[#f7f5ef]'
                              : 'bg-[#13231a]/14 font-semibold text-[#13231a]'
                            : itemDark
                            ? 'hover:bg-white/12 text-[#e3ece7]'
                            : 'hover:bg-[#13231a]/8 text-[#13231a]'
                        }`}
                      >
                        <span className="truncate">{opt.native}</span>
                        {active && <Check className="w-3.5 h-3.5 shrink-0 ml-1" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Concentric Squircle Corner Trigger */}
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-label="Change voice style or language"
            className={`relative w-12 h-12 squircle-inner overflow-hidden flex items-center justify-center transition-transform active:scale-95 cursor-pointer ${triggerGlassClass}`}
          >
            <Languages className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
