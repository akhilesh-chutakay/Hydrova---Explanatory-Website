import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import type { SiteCopy } from '../data/copyCatalog';
import type { AppPageKey } from './PageFooter';
import { smoothScrollToY } from '../utils/smoothScroll';

export interface HorizontalShowcaseTrackProps {
  copy: SiteCopy;
  onNavigatePage: (page: AppPageKey) => void;
  onRequestDeployment: (planName?: string) => void;
  onActivePanelChange?: (panelIndex: number) => void;
  onStepPrevSection?: () => void;
  onStepNextSection?: () => void;
  trackRef: React.RefObject<HTMLElement | null>;
}

const TIER_PRICES = [
  { monthlyPrice: 340, annualPrice: 290, highlighted: false },
  { monthlyPrice: 1050, annualPrice: 890, highlighted: true },
  { monthlyPrice: null, annualPrice: null, highlighted: false },
];

// Maps vertical scroll (0..1) smoothly into horizontal slide progress (0..1)
// with balanced panel rest zones and wide transition ramps.
function mapTrackToSlideProgress(raw: number): number {
  if (raw <= 0.06) return 0;
  if (raw <= 0.28) return ((raw - 0.06) / 0.22) * (1 / 3);
  if (raw <= 0.37) return 1 / 3;
  if (raw <= 0.59) return 1 / 3 + ((raw - 0.37) / 0.22) * (1 / 3);
  if (raw <= 0.68) return 2 / 3;
  if (raw <= 0.90) return 2 / 3 + ((raw - 0.68) / 0.22) * (1 / 3);
  return 1;
}

// Target raw progress centers for jumping cleanly into each panel
export const PANEL_JUMP_PROGRESS = [0.02, 0.325, 0.635, 0.95] as const;

const RAMPS = [
  { pairIndex: 0, start: 0.06, end: 0.28 },
  { pairIndex: 1, start: 0.37, end: 0.59 },
  { pairIndex: 2, start: 0.68, end: 0.90 },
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
  onStepPrevSection,
  onStepNextSection,
  trackRef,
}: HorizontalShowcaseTrackProps) {
  const [activePanelIndex, setActivePanelIndex] = useState(0);
  const [billingAnnual, setBillingAnnual] = useState(true);

  const stripRef = useRef<HTMLDivElement | null>(null);

  const targetSlideRef = useRef(0);
  const currentSlideRef = useRef(0);
  const autoSnappingRef = useRef(false);
  const settleTimerRef = useRef<number | null>(null);
  const lastYRef = useRef(0);
  const lastWheelAtRef = useRef(0);
  const scrollDirRef = useRef<1 | -1>(1);
  const pointerDownRef = useRef(false);
  const activePanelRef = useRef(0);

  const panelCount = 4;

  const runSnapScroll = (targetY: number, easing: 'inOut' | 'out' = 'out', durationMs = 540) => {
    autoSnappingRef.current = true;
    smoothScrollToY(
      targetY,
      durationMs,
      () => {
        autoSnappingRef.current = false;
      },
      easing
    );
  };

  const snapToPanelIndex = (panelIdx: number, easing: 'inOut' | 'out' = 'out') => {
    const el = trackRef.current;
    if (!el) return;
    const clampedIdx = Math.max(0, Math.min(panelCount - 1, panelIdx));
    const stickyHeight = Math.max(1, window.innerHeight);
    const maxScroll = Math.max(1, el.offsetHeight - stickyHeight);
    const trackTop = el.getBoundingClientRect().top + window.scrollY;
    const targetY = trackTop + PANEL_JUMP_PROGRESS[clampedIdx] * maxScroll;

    runSnapScroll(targetY, easing, 540);
  };

  useEffect(() => {
    let scrollRafId = 0;
    let motionRafId = 0;
    let lastTime = performance.now();

    const applyTransform = (slide: number) => {
      if (stripRef.current) {
        stripRef.current.style.transform = `translate3d(-${slide * (panelCount - 1) * 100}vw, 0, 0)`;
      }
    };

    const runDampedMotion = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const factor = 1 - Math.exp(-16 * dt);
      const nextSlide =
        currentSlideRef.current + (targetSlideRef.current - currentSlideRef.current) * factor;
      currentSlideRef.current = nextSlide;

      const idx = Math.min(panelCount - 1, Math.round(nextSlide * (panelCount - 1)));
      if (idx !== activePanelRef.current) {
        activePanelRef.current = idx;
        setActivePanelIndex(idx);
        onActivePanelChange?.(idx);
        window.dispatchEvent(new Event('hydrova-layout-moved'));
      }

      applyTransform(nextSlide);

      if (Math.abs(targetSlideRef.current - nextSlide) > 0.00015) {
        motionRafId = window.requestAnimationFrame(runDampedMotion);
      } else {
        currentSlideRef.current = targetSlideRef.current;
        applyTransform(targetSlideRef.current);
        motionRafId = 0;
      }
    };

    const ensureMotion = () => {
      if (!motionRafId) {
        lastTime = performance.now();
        motionRafId = window.requestAnimationFrame(runDampedMotion);
      }
    };

    const tryNaturalSnap = () => {
      if (autoSnappingRef.current || pointerDownRef.current) return;
      const elapsedSinceWheel = performance.now() - lastWheelAtRef.current;
      if (elapsedSinceWheel < 95) {
        if (settleTimerRef.current) window.clearTimeout(settleTimerRef.current);
        settleTimerRef.current = window.setTimeout(tryNaturalSnap, 100 - elapsedSinceWheel + 8);
        return;
      }

      const el = trackRef.current;
      if (!el) return;
      const stickyHeight = Math.max(1, window.innerHeight);
      const maxScroll = Math.max(1, el.offsetHeight - stickyHeight);
      const rect = el.getBoundingClientRect();
      const trackTop = rect.top + window.scrollY;
      const trackExitY = trackTop + maxScroll;
      const y = window.scrollY;

      // 1) Inside the horizontal showcase track: 30% minimum scroll snap between panels
      if (rect.top <= 0 && rect.bottom >= stickyHeight) {
        const clamped = Math.max(0, Math.min(1, -rect.top / maxScroll));
        const ramp = getRampState(clamped);
        if (!ramp) return;

        const targetIdx =
          scrollDirRef.current > 0
            ? ramp.localT >= 0.30
              ? ramp.pairIndex + 1
              : ramp.pairIndex
            : ramp.localT <= 0.70
              ? ramp.pairIndex
              : ramp.pairIndex + 1;

        snapToPanelIndex(targetIdx, 'out');
        return;
      }

      // 2) Natural 30% vertical snap between Pricing (Panel 4) and the next section (#traditional-vs-aquaponics or Footer)
      const nextSibling = el.nextElementSibling as HTMLElement | null;
      const docMaxY = Math.max(0, document.documentElement.scrollHeight - stickyHeight);
      const nextStopY = nextSibling
        ? Math.min(docMaxY, Math.max(trackExitY, Math.round(nextSibling.getBoundingClientRect().top + y)))
        : docMaxY;
      if (y > trackExitY + 8 && y < nextStopY - 8 && nextStopY > trackExitY + 24) {
        const exitFraction = (y - trackExitY) / (nextStopY - trackExitY);
        const targetY =
          scrollDirRef.current > 0
            ? exitFraction >= 0.30
              ? nextStopY
              : trackExitY
            : exitFraction <= 0.70
              ? trackExitY
              : nextStopY;

        runSnapScroll(targetY, 'out', 540);
      }
    };

    const scheduleSettleSnap = (delay = 105) => {
      if (settleTimerRef.current) window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = window.setTimeout(tryNaturalSnap, delay);
    };

    const update = () => {
      scrollRafId = 0;
      const el = trackRef.current;
      if (!el) return;

      const y = window.scrollY;
      if (y !== lastYRef.current) {
        scrollDirRef.current = y > lastYRef.current ? 1 : -1;
        lastYRef.current = y;
      }

      const stickyHeight = Math.max(1, window.innerHeight);
      const maxScroll = Math.max(1, el.offsetHeight - stickyHeight);
      const rect = el.getBoundingClientRect();
      const scrolled = Math.max(0, -rect.top);
      const clamped = Math.max(0, Math.min(1, scrolled / maxScroll));

      targetSlideRef.current = mapTrackToSlideProgress(clamped);
      ensureMotion();

      if (!autoSnappingRef.current && !pointerDownRef.current) {
        if (rect.top <= 0 && rect.bottom >= stickyHeight && getRampState(clamped)) {
          scheduleSettleSnap(105);
        } else {
          const trackTop = rect.top + y;
          const trackExitY = trackTop + maxScroll;
          const nextSibling = el.nextElementSibling as HTMLElement | null;
          const docMaxY = Math.max(0, document.documentElement.scrollHeight - stickyHeight);
          const nextStopY = nextSibling
            ? Math.min(docMaxY, Math.max(trackExitY, Math.round(nextSibling.getBoundingClientRect().top + y)))
            : docMaxY;
          if (y > trackExitY + 8 && y < nextStopY - 8) {
            scheduleSettleSnap(105);
          }
        }
      }
    };

    const schedule = () => {
      if (!scrollRafId) {
        scrollRafId = window.requestAnimationFrame(update);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > 0.5) {
        scrollDirRef.current = e.deltaY > 0 ? 1 : -1;
      }
      lastWheelAtRef.current = performance.now();
      scheduleSettleSnap(105);
    };

    const onPointerDown = () => {
      pointerDownRef.current = true;
    };

    const onPointerUp = () => {
      pointerDownRef.current = false;
      scheduleSettleSnap(45);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('scrollend', tryNaturalSnap, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      if (scrollRafId) window.cancelAnimationFrame(scrollRafId);
      if (motionRafId) window.cancelAnimationFrame(motionRafId);
      if (settleTimerRef.current) window.clearTimeout(settleTimerRef.current);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('scrollend', tryNaturalSnap);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', schedule);
    };
  }, [trackRef, onActivePanelChange]);

  const jumpToPanel = (panelIdx: number) => {
    snapToPanelIndex(panelIdx, 'inOut');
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
      style={{ height: '540vh' }}
      aria-label="Hydrova Automation and Pricing"
    >
      <div
        className="sticky top-0 h-dvh w-full overflow-hidden flex flex-col"
      >
        {/* Horizontal Sliding Strip driven smoothly via damped rAF GPU translate3d */}
        <div
          ref={stripRef}
          className="flex-1 min-h-0 flex will-change-transform"
          style={{
            width: `${panelCount * 100}vw`,
            transform: 'translate3d(0vw, 0, 0)',
          }}
        >
          {/* PANEL 1: WHAT HYDROVA RUNS (Maintains 136px top margin below tabbar) */}
          <div
            data-nav-surface="light"
            className="w-screen h-full shrink-0 overflow-y-auto pt-[136px] pb-4 px-6 sm:px-10"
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
                    className="hover-pop-box squircle-card border border-[var(--ink)]/14 bg-[var(--cream)] p-5 flex flex-col justify-between gap-3"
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
            className="w-screen h-full shrink-0 overflow-y-auto pt-[136px] pb-4 px-6 sm:px-10 bg-[var(--cream)]"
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
                    className="hover-pop-box squircle-card border border-[var(--ink)]/14 bg-[var(--cream)] p-5 sm:p-6 flex flex-col justify-between gap-4"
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
            className="w-screen h-full shrink-0 overflow-y-auto pt-[136px] pb-4 px-6 sm:px-10 bg-[var(--green-900)] text-[var(--cream)]"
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
                      className="hover-pop-box squircle-card border border-[var(--accent-gold)]/35 bg-[var(--green-700)] p-4 sm:p-5"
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

          {/* PANEL 4: PRICING (Maintains 136px top margin below tabbar while keeping cards visible) */}
          <div
            id="pricing"
            data-nav-surface="light"
            className="w-screen h-full shrink-0 overflow-y-auto pt-[136px] pb-4 px-6 sm:px-10 bg-[var(--cream)] text-[var(--ink)]"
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
                      className={`hover-pop-box squircle-card border p-5 flex flex-col justify-between gap-4 ${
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
              <div className="flex items-center gap-5 shrink-0">
                <div
                  className="inline-flex items-center gap-1.5"
                  role="group"
                  aria-label="Section navigation arrows"
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (activePanelIndex > 0) {
                        jumpToPanel(activePanelIndex - 1);
                      } else {
                        onStepPrevSection?.();
                      }
                    }}
                    aria-label="Previous section"
                    className={`inline-flex items-center justify-center w-8 h-7 squircle-btn transition-colors cursor-pointer ${
                      activePanelIndex === 2
                        ? 'liquid-glass-dark text-[var(--cream)] hover:text-[var(--accent-gold)]'
                        : 'liquid-glass-light text-[var(--ink)] hover:text-[var(--green-700)]'
                    }`}
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (activePanelIndex < panelCount - 1) {
                        jumpToPanel(activePanelIndex + 1);
                      } else {
                        onStepNextSection?.();
                      }
                    }}
                    aria-label="Next section"
                    className={`inline-flex items-center justify-center w-8 h-7 squircle-btn transition-colors cursor-pointer ${
                      activePanelIndex === 2
                        ? 'liquid-glass-dark text-[var(--cream)] hover:text-[var(--accent-gold)]'
                        : 'liquid-glass-light text-[var(--ink)] hover:text-[var(--green-700)]'
                    }`}
                  >
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
                <span className="tabular-nums shrink-0 hidden sm:inline">
                  {p4.scrollHint}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
