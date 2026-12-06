import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { SiteCopy } from '../data/copyCatalog';
import type { AppPageKey } from './PageFooter';
import { smoothScrollToY } from '../utils/smoothScroll';

export interface HorizontalShowcaseTrackProps {
  copy: SiteCopy;
  onNavigatePage: (page: AppPageKey) => void;
  onRequestDeployment: (planName?: string) => void;
  onActivePanelChange?: (panelIndex: number) => void;
  trackRef: React.RefObject<HTMLElement | null>;
}

const TIER_PRICES = [
  { monthlyPrice: 340, annualPrice: 290, highlighted: false },
  { monthlyPrice: 1050, annualPrice: 890, highlighted: true },
  { monthlyPrice: null, annualPrice: null, highlighted: false },
];

// Maps vertical scroll (0..1) into horizontal slide progress (0..1) with magnetic dwell plateaus
// at every panel and an extended hold gap at Pricing (0.76..1.00) so sections stick cleanly.
function mapTrackToSlideProgress(raw: number): number {
  if (raw <= 0.08) return 0;
  if (raw <= 0.24) return ((raw - 0.08) / 0.16) * (1 / 3);
  if (raw <= 0.34) return 1 / 3;
  if (raw <= 0.50) return 1 / 3 + ((raw - 0.34) / 0.16) * (1 / 3);
  if (raw <= 0.60) return 2 / 3;
  if (raw <= 0.76) return 2 / 3 + ((raw - 0.60) / 0.16) * (1 / 3);
  return 1;
}

// Target raw progress centers for jumping cleanly into each panel
export const PANEL_JUMP_PROGRESS = [0.04, 0.29, 0.55, 0.80] as const;

const RAMPS = [
  { pairIndex: 0, start: 0.08, end: 0.24 },
  { pairIndex: 1, start: 0.34, end: 0.50 },
  { pairIndex: 2, start: 0.60, end: 0.76 },
] as const;

function getRampState(raw: number): { pairIndex: number; localT: number } | null {
  for (const r of RAMPS) {
    if (raw > r.start && raw < r.end) {
      return {
        pairIndex: r.pairIndex,
        localT: (raw - r.start) / (r.end - r.start),
      };
    }
  }
  return null;
}

export function HorizontalShowcaseTrack({
  copy,
  onNavigatePage,
  onRequestDeployment,
  onActivePanelChange,
  trackRef,
}: HorizontalShowcaseTrackProps) {
  const [rawProgress, setRawProgress] = useState(0);
  const [exitCharge, setExitCharge] = useState(0);
  const [billingAnnual, setBillingAnnual] = useState(true);

  const exitChargeRef = useRef(0);
  const decayTimerRef = useRef<number | null>(null);
  const snappingExitRef = useRef(false);
  const autoSnappingRef = useRef(false);
  const snapResetTimerRef = useRef<number | null>(null);
  const idleSnapTimerRef = useRef<number | null>(null);
  const lastRawRef = useRef(0);
  const scrollDirRef = useRef<1 | -1>(1);
  const pointerDownRef = useRef(false);

  const panelCount = 4;

  const snapToPanelIndex = (panelIdx: number) => {
    const el = trackRef.current;
    if (!el) return;
    const clampedIdx = Math.max(0, Math.min(panelCount - 1, panelIdx));
    const stickyHeight = Math.max(1, window.innerHeight);
    const maxScroll = Math.max(1, el.offsetHeight - stickyHeight);
    const trackTop = el.getBoundingClientRect().top + window.scrollY;
    const targetY = trackTop + PANEL_JUMP_PROGRESS[clampedIdx] * maxScroll;

    autoSnappingRef.current = true;
    if (snapResetTimerRef.current) window.clearTimeout(snapResetTimerRef.current);
    smoothScrollToY(targetY, 740, () => {
      autoSnappingRef.current = false;
    });
  };

  useEffect(() => {
    const onPointerDown = () => {
      pointerDownRef.current = true;
    };
    const onPointerUp = () => {
      pointerDownRef.current = false;
    };
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  useEffect(() => {
    let rafId = 0;

    const tryIdleSnap = () => {
      if (autoSnappingRef.current || snappingExitRef.current || pointerDownRef.current) return;
      const el = trackRef.current;
      if (!el) return;
      const stickyHeight = Math.max(1, window.innerHeight);
      const maxScroll = Math.max(1, el.offsetHeight - stickyHeight);
      const rect = el.getBoundingClientRect();
      if (rect.top > 0 || rect.bottom < stickyHeight) return;

      const scrolled = Math.max(0, -rect.top);
      const clamped = Math.max(0, Math.min(1, scrolled / maxScroll));
      const ramp = getRampState(clamped);
      if (!ramp) return;

      const targetIdx = ramp.localT >= 0.5 ? ramp.pairIndex + 1 : ramp.pairIndex;
      snapToPanelIndex(targetIdx);
    };

    const update = () => {
      rafId = 0;
      const el = trackRef.current;
      if (!el) return;
      const stickyHeight = Math.max(1, window.innerHeight);
      const maxScroll = Math.max(1, el.offsetHeight - stickyHeight);
      const rect = el.getBoundingClientRect();
      const scrolled = Math.max(0, -rect.top);
      const clamped = Math.max(0, Math.min(1, scrolled / maxScroll));

      if (clamped !== lastRawRef.current) {
        scrollDirRef.current = clamped > lastRawRef.current ? 1 : -1;
        lastRawRef.current = clamped;
      }

      setRawProgress(clamped);

      // Inside active sticky track: enforce >85% auto-snap cleanly without stopping mid-glide
      if (rect.top <= 0 && rect.bottom >= stickyHeight && !autoSnappingRef.current && !snappingExitRef.current) {
        const ramp = getRampState(clamped);
        if (ramp) {
          if (scrollDirRef.current > 0 && ramp.localT >= 0.85) {
            if (idleSnapTimerRef.current) window.clearTimeout(idleSnapTimerRef.current);
            snapToPanelIndex(ramp.pairIndex + 1);
            return;
          }
          if (scrollDirRef.current < 0 && ramp.localT <= 0.15) {
            if (idleSnapTimerRef.current) window.clearTimeout(idleSnapTimerRef.current);
            snapToPanelIndex(ramp.pairIndex);
            return;
          }

          if (idleSnapTimerRef.current) window.clearTimeout(idleSnapTimerRef.current);
          idleSnapTimerRef.current = window.setTimeout(tryIdleSnap, 175);
        } else if (idleSnapTimerRef.current) {
          window.clearTimeout(idleSnapTimerRef.current);
        }
      }
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('scrollend', tryIdleSnap, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (idleSnapTimerRef.current) window.clearTimeout(idleSnapTimerRef.current);
      if (snapResetTimerRef.current) window.clearTimeout(snapResetTimerRef.current);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('scrollend', tryIdleSnap);
      window.removeEventListener('resize', schedule);
    };
  }, [trackRef]);

  // Tactile scroll resistance gate at Pricing with smooth release decay & silky snap to footer
  useEffect(() => {
    let decayRafId: number | null = null;

    const startSmoothDecay = () => {
      if (decayRafId !== null) window.cancelAnimationFrame(decayRafId);
      const decayStep = () => {
        if (exitChargeRef.current <= 0.005) {
          exitChargeRef.current = 0;
          setExitCharge(0);
          decayRafId = null;
          return;
        }
        exitChargeRef.current *= 0.86;
        setExitCharge(exitChargeRef.current);
        decayRafId = window.requestAnimationFrame(decayStep);
      };
      decayRafId = window.requestAnimationFrame(decayStep);
    };

    const onWheel = (e: WheelEvent) => {
      if (snappingExitRef.current) return;
      const el = trackRef.current;
      if (!el) return;

      const stickyHeight = Math.max(1, window.innerHeight);
      const maxScroll = Math.max(1, el.offsetHeight - stickyHeight);
      const trackTop = el.getBoundingClientRect().top + window.scrollY;
      const pricingHoldStartY = trackTop + maxScroll * 0.78;
      const trackExitY = trackTop + maxScroll;
      const y = window.scrollY;

      if (e.deltaY > 0 && y >= pricingHoldStartY && y < trackExitY - 24) {
        e.preventDefault();
        if (decayRafId !== null) {
          window.cancelAnimationFrame(decayRafId);
          decayRafId = null;
        }
        const nextCharge = Math.min(1, exitChargeRef.current + Math.abs(e.deltaY) / 360);
        exitChargeRef.current = nextCharge;
        setExitCharge(nextCharge);

        if (decayTimerRef.current) window.clearTimeout(decayTimerRef.current);

        // Snap smoothly past Pricing to Footer once exit push exceeds 85%
        if (nextCharge >= 0.85) {
          snappingExitRef.current = true;
          exitChargeRef.current = 0;
          setExitCharge(0);
          const footerTarget = Math.min(
            document.documentElement.scrollHeight - window.innerHeight,
            trackExitY + 500
          );
          smoothScrollToY(footerTarget, 780, () => {
            snappingExitRef.current = false;
          });
          return;
        }

        decayTimerRef.current = window.setTimeout(startSmoothDecay, 220);
      } else if (e.deltaY < 0 && exitChargeRef.current > 0) {
        if (decayTimerRef.current) window.clearTimeout(decayTimerRef.current);
        startSmoothDecay();
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      window.removeEventListener('wheel', onWheel);
      if (decayTimerRef.current) window.clearTimeout(decayTimerRef.current);
      if (decayRafId !== null) window.cancelAnimationFrame(decayRafId);
    };
  }, [trackRef]);

  const slideProgress = mapTrackToSlideProgress(rawProgress);
  const activePanelIndex = Math.min(
    panelCount - 1,
    Math.round(slideProgress * (panelCount - 1))
  );

  // Subtle exit tension compression only during the Pricing exit gate
  const rawExitFactor =
    rawProgress <= 0.84 ? 0 : Math.min(1, (rawProgress - 0.84) / 0.16);
  const pricingTension = Math.min(1, Math.max(rawExitFactor, exitCharge));

  useEffect(() => {
    onActivePanelChange?.(activePanelIndex);
  }, [activePanelIndex, onActivePanelChange]);

  useEffect(() => {
    window.dispatchEvent(new Event('hydrova-layout-moved'));
  }, [slideProgress, activePanelIndex]);

  const jumpToPanel = (panelIdx: number) => {
    snappingExitRef.current = true;
    window.setTimeout(() => {
      snappingExitRef.current = false;
    }, 650);
    snapToPanelIndex(panelIdx);
  };

  const p1 = copy.panels.panel1;
  const p2 = copy.panels.panel2;
  const p3 = copy.panels.panel3;
  const p4 = copy.panels.panel4;

  return (
    <section
      ref={trackRef}
      id="automation"
      data-nav-surface={activePanelIndex === 2 ? 'dark' : 'light'}
      className="relative bg-[var(--cream)] text-[var(--ink)]"
      style={{ height: '600vh' }}
      aria-label="Hydrova Automation and Pricing"
    >
      <div
        className="sticky top-0 h-dvh w-full overflow-hidden flex flex-col will-change-transform origin-center transition-transform duration-150 ease-out"
        style={{
          transform:
            activePanelIndex === 3 && pricingTension > 0
              ? `scale(${1 - Math.pow(pricingTension, 1.8) * 0.035})`
              : 'scale(1)',
        }}
      >
        {/* Horizontal Sliding Strip driven smoothly by vertical scroll */}
        <div
          className="flex-1 min-h-0 flex will-change-transform transition-transform duration-150 ease-out"
          style={{
            width: `${panelCount * 100}vw`,
            transform: `translate3d(-${slideProgress * (panelCount - 1) * 100}vw, 0, 0)`,
          }}
        >
          {/* PANEL 1: WHAT HYDROVA RUNS (Scaled cleanly so headline + 4 cards fit completely without clipping) */}
          <div
            data-nav-surface="light"
            className="w-screen h-full shrink-0 overflow-y-auto pt-20 pb-4 px-6 sm:px-10"
          >
            <div className="max-w-7xl mx-auto w-full">
              <div className="max-w-2xl mb-5 sm:mb-6">
                <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[var(--green-700)] mb-1.5">
                  {p1.kicker}
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl lg:text-[36px] font-normal tracking-tight text-[var(--ink)] leading-[1.12]">
                  {p1.headline}
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-[var(--green-900)] leading-relaxed">
                  {p1.subtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {p1.tasks.map((task) => (
                  <div
                    key={task.code}
                    className="squircle-card border border-[var(--ink)]/14 bg-[var(--cream)] p-5 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <span className="font-mono text-[11px] text-[var(--green-700)] tabular-nums">
                        {task.code}
                      </span>
                      <h3 className="font-serif text-lg sm:text-xl text-[var(--ink)] mt-1 leading-snug">
                        {task.title}
                      </h3>
                      <p className="mt-1.5 text-xs sm:text-sm text-[var(--green-900)] leading-relaxed">
                        {task.detail}
                      </p>
                    </div>
                    <p className="text-[11px] font-mono text-[var(--green-700)] border-t border-[var(--accent-gold)]/35 pt-2.5 leading-snug">
                      {task.aiNote}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* PANEL 2: HOW YOUR DAY FEELS */}
          <div
            data-nav-surface="light"
            className="w-screen h-full shrink-0 overflow-y-auto pt-20 pb-4 px-6 sm:px-10 bg-[var(--cream)]"
          >
            <div className="max-w-7xl mx-auto w-full">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                <div className="max-w-xl">
                  <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[var(--green-700)] mb-1.5">
                    {p2.kicker}
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl lg:text-[36px] font-normal tracking-tight text-[var(--ink)] leading-[1.12]">
                    {p2.headline}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigatePage('how-to')}
                  className="inline-flex items-center gap-2 squircle-btn bg-[var(--green-900)] text-[var(--cream)] border border-[var(--accent-gold)] hover:bg-[var(--green-600)] px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
                >
                  <span>{p2.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {p2.moments.map((item) => (
                  <div
                    key={item.time}
                    className="squircle-card border border-[var(--ink)]/14 bg-[var(--cream)] p-5 sm:p-6 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <p className="text-[11px] font-mono text-[var(--green-700)] mb-2">{item.time}</p>
                      <h3 className="font-serif text-xl sm:text-2xl text-[var(--ink)] leading-snug">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-xs sm:text-sm text-[var(--green-900)] leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                    <div className="h-0.5 w-9 rounded-full bg-[var(--accent-gold)]" aria-hidden="true" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* PANEL 3: PLUG & GROW COMPATIBILITY */}
          <div
            data-nav-surface="dark"
            className="w-screen h-full shrink-0 overflow-y-auto pt-20 pb-4 px-6 sm:px-10 bg-[var(--green-900)] text-[var(--cream)]"
          >
            <div className="max-w-7xl mx-auto w-full">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
                <div className="lg:col-span-5">
                  <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[var(--accent-gold)] mb-1.5">
                    {p3.kicker}
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl lg:text-[36px] font-normal tracking-tight text-[var(--cream)] leading-[1.12]">
                    {p3.headline}
                  </h2>
                  <p className="mt-3 text-xs sm:text-sm text-[var(--cream)]/85 leading-relaxed">
                    {p3.subtitle}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => jumpToPanel(3)}
                      className="inline-flex items-center gap-2 squircle-btn bg-[var(--green-900)] text-[var(--cream)] border border-[var(--accent-gold)] hover:bg-[var(--green-600)] px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <span>{p3.primaryCta}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigatePage('how-to')}
                      className="text-xs font-medium text-[var(--accent-gold)] hover:text-[var(--cream)] underline underline-offset-4 decoration-[var(--accent-gold)]/70 cursor-pointer"
                    >
                      {p3.secondaryCta}
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {p3.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="squircle-card border border-[var(--accent-gold)]/35 bg-[var(--green-700)] p-4 sm:p-5"
                    >
                      <p className="text-[10px] font-mono uppercase tracking-wider text-[var(--cream)]/85">
                        {spec.label}
                      </p>
                      <p className="font-serif text-lg text-[var(--cream)] mt-1">
                        {spec.value}
                      </p>
                      <p className="text-xs text-[var(--cream)]/85 mt-1.5 leading-relaxed">
                        {spec.note}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* PANEL 4: PRICING (Compact layout so all 3 cards + header stay 100% visible during the sticky dwell gap) */}
          <div
            id="pricing"
            data-nav-surface="light"
            className="w-screen h-full shrink-0 overflow-y-auto pt-20 pb-4 px-6 sm:px-10 bg-[var(--cream)] text-[var(--ink)]"
          >
            <div className="max-w-7xl mx-auto w-full">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[var(--green-700)] mb-1">
                    {p4.kicker}
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl lg:text-[34px] font-normal tracking-tight text-[var(--ink)] leading-[1.12]">
                    {p4.headline}
                  </h2>
                </div>

                <div
                  className="inline-flex items-center gap-1 p-1 squircle-inner bg-[var(--cream)] border border-[var(--ink)]/14 self-start sm:self-auto"
                  role="group"
                  aria-label="Billing interval"
                >
                  <button
                    type="button"
                    onClick={() => setBillingAnnual(true)}
                    className={`squircle-btn px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      billingAnnual
                        ? 'bg-[var(--green-700)] text-[var(--cream)]'
                        : 'text-[var(--green-700)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {p4.yearlyLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => setBillingAnnual(false)}
                    className={`squircle-btn px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      !billingAnnual
                        ? 'bg-[var(--green-700)] text-[var(--cream)]'
                        : 'text-[var(--green-700)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {p4.monthlyLabel}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
                {p4.tiers.map((tier, idx) => {
                  const meta = TIER_PRICES[idx] ?? TIER_PRICES[0];
                  const displayPrice =
                    meta.monthlyPrice === null
                      ? p4.customUnit
                      : `$${billingAnnual ? meta.annualPrice : meta.monthlyPrice}`;

                  return (
                    <div
                      key={tier.name}
                      data-nav-surface={meta.highlighted ? 'dark' : 'light'}
                      className={`squircle-card border p-5 flex flex-col justify-between gap-4 ${
                        meta.highlighted
                          ? 'bg-[var(--green-900)] text-[var(--cream)] border-[var(--accent-gold)]'
                          : 'bg-[var(--cream)] text-[var(--ink)] border-[var(--ink)]/14'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-serif text-xl">{tier.name}</h3>
                          {meta.highlighted && (
                            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--accent-gold)]">
                              {p4.popularLabel}
                            </span>
                          )}
                        </div>
                        <p
                          className={`mt-1 text-xs leading-relaxed ${
                            meta.highlighted ? 'text-[var(--cream)]/85' : 'text-[var(--green-700)]'
                          }`}
                        >
                          {tier.tagline}
                        </p>

                        <div className="mt-3.5 flex items-baseline gap-1.5">
                          <span className="font-serif text-3xl tracking-tight tabular-nums">
                            {displayPrice}
                          </span>
                          {meta.monthlyPrice !== null && (
                            <span
                              className={`text-xs font-mono ${
                                meta.highlighted ? 'text-[var(--cream)]/80' : 'text-[var(--green-700)]'
                              }`}
                            >
                              {p4.perMonth}
                            </span>
                          )}
                        </div>

                        <ul className="mt-3.5 space-y-2 text-xs">
                          {tier.features.map((feat) => (
                            <li key={feat} className="flex items-start gap-2">
                              <Check
                                className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[var(--accent-gold)]"
                                aria-hidden="true"
                              />
                              <span
                                className={
                                  meta.highlighted ? 'text-[var(--cream)]' : 'text-[var(--green-900)]'
                                }
                              >
                                {feat}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRequestDeployment(tier.name)}
                        className="w-full squircle-btn bg-[var(--green-900)] text-[var(--cream)] border border-[var(--accent-gold)] hover:bg-[var(--green-600)] px-4 py-2 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        {tier.cta}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Horizontal Track Bar aligned on max-w-7xl rail, indented right of bottom-left corner dock icon */}
        <div
          data-nav-surface={activePanelIndex === 2 ? 'dark' : 'light'}
          className={`shrink-0 border-t transition-colors duration-150 ${
            activePanelIndex === 2
              ? 'bg-[var(--green-900)] text-[var(--cream)]/85 border-[var(--accent-gold)]/25'
              : 'bg-[var(--cream)] text-[var(--green-700)] border-[var(--ink)]/12'
          }`}
        >
          <div className="max-w-7xl mx-auto px-6 sm:px-10 py-5">
            <div className="pl-14 h-9 flex items-center justify-between gap-4 text-[11px] font-mono">
              <div className="flex items-center gap-4 overflow-x-auto">
                {copy.panels.labels.map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => jumpToPanel(idx)}
                    className={`whitespace-nowrap transition-opacity cursor-pointer ${
                      activePanelIndex === idx
                        ? activePanelIndex === 2
                          ? 'opacity-100 underline underline-offset-4 text-[var(--accent-gold)] decoration-[var(--accent-gold)]'
                          : 'opacity-100 underline underline-offset-4 text-[var(--ink)] decoration-[var(--accent-gold)]'
                        : 'opacity-65 hover:opacity-100'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <span className="tabular-nums shrink-0 hidden sm:inline">
                {activePanelIndex === panelCount - 1
                  ? pricingTension > 0.08
                    ? p4.keepPushingHint
                    : p4.scrollHint
                  : p4.scrollHint}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
