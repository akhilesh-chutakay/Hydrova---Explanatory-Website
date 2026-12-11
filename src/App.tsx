import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PUBLICATIONS, type Publication } from './data/publications';
import type { PublicationCategory } from './data/researchAreas';
import {
  getSiteCopy,
  type LangKey,
  type VibeKey,
} from './data/copyCatalog';
import {
  HERO_SCROLL_STAGES,
  HeroAquaponicsScene,
} from './components/three/HeroAquaponicsScene';
import {
  HorizontalShowcaseTrack,
  PANEL_JUMP_PROGRESS,
} from './components/HorizontalShowcaseTrack';
import { LanguageVibeDock } from './components/LanguageVibeDock';
import { DeployAiWaterButton } from './components/DeployAiWaterButton';
import {
  HydrovaBrandButton,
  HydrovaTabAquascape,
} from './components/HydrovaBrandButton';
import { smoothScrollToY } from './utils/smoothScroll';
import { HowToPage } from './components/HowToPage';
import { ResearchAreasSection } from './components/ResearchAreasSection';
import { FeaturedResearchSection } from './components/FeaturedResearchSection';
import { ResearchInsightsSection } from './components/ResearchInsightsSection';
import { ResearchBenchmarksSection } from './components/ResearchBenchmarksSection';
import { HydrovaRdSection } from './components/HydrovaRdSection';
import { KnowledgeLibrarySection } from './components/KnowledgeLibrarySection';
import { PublicationDossierDrawer } from './components/PublicationDossierDrawer';
import {
  CollaborationDrawer,
  type CollaborationTrack,
} from './components/CollaborationDrawer';
import {
  PageFooter,
  type AppPageKey,
  type HomeAnchorKey,
} from './components/PageFooter';
import { TraditionalVsAquaponicsSection } from './components/TraditionalVsAquaponicsSection';
import { CropPairResearchPage } from './components/CropPairResearchPage';

const HASH_TO_PAGE: Record<string, AppPageKey> = {
  '': 'home',
  '#': 'home',
  '#/': 'home',
  '#/how-to': 'how-to',
  '#/publications': 'publications',
  '#/data-insights': 'data-insights',
  '#/rd': 'rd',
  '#/traditional-vs-aquaponics': 'traditional-vs-aquaponics',
  '#/crop-pair-research': 'crop-research',
};

const PAGE_TO_HASH: Record<AppPageKey, string> = {
  home: '#/',
  'how-to': '#/how-to',
  publications: '#/publications',
  'data-insights': '#/data-insights',
  rd: '#/rd',
  'traditional-vs-aquaponics': '#/traditional-vs-aquaponics',
  'crop-research': '#/crop-pair-research',
};

type NavItemKey = 'brand' | 'overview' | 'automation' | 'pricing' | 'howto' | 'cta';

const DEFAULT_NAV_DARK: Record<NavItemKey, boolean> = {
  brand: true,
  overview: true,
  automation: true,
  pricing: true,
  howto: true,
  cta: true,
};

function sampleSurfaceIsDark(
  el: HTMLElement | null,
  headerEl: HTMLElement | null
): boolean | null {
  if (!el || typeof document === 'undefined') return null;
  const rect = el.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;

  const xs = [
    rect.left + rect.width * 0.25,
    rect.left + rect.width * 0.5,
    rect.left + rect.width * 0.75,
  ];
  const ys = [
    rect.top + rect.height * 0.35,
    rect.top + rect.height * 0.65,
  ];

  let darkVotes = 0;
  let totalVotes = 0;

  for (const y of ys) {
    for (const x of xs) {
      const stack = document.elementsFromPoint(x, y);
      for (const node of stack) {
        if (headerEl && headerEl.contains(node)) continue;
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

export default function App() {
  const [activePage, setActivePage] = useState<AppPageKey>(() => {
    if (typeof window === 'undefined') return 'home';
    return HASH_TO_PAGE[window.location.hash] ?? 'home';
  });
  const [vibe, setVibe] = useState<VibeKey>('genz');
  const [lang, setLang] = useState<LangKey>('en');
  const [selectedCategory, setSelectedCategory] = useState<'All' | PublicationCategory>('All');
  const [publicationSearch, setPublicationSearch] = useState('');
  const [activePublication, setActivePublication] = useState<Publication | null>(null);
  const [collabOpen, setCollabOpen] = useState(false);
  const [collabTrack, setCollabTrack] = useState<CollaborationTrack>(
    'Farm AI Deployment & Onboarding'
  );

  // Scrollytelling state
  const [heroStageProgress, setHeroStageProgress] = useState(0);
  const initialRunEligible =
    typeof window !== 'undefined' &&
    (HASH_TO_PAGE[window.location.hash] ?? 'home') === 'home' &&
    !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches &&
    window.scrollY <= 12;
  const initialRunDoneRef = useRef(!initialRunEligible);
  const [autoRunState, setAutoRunState] = useState<{ progress: number; stage: number } | null>(
    initialRunEligible ? { progress: 0, stage: 0 } : null
  );
  const autoRunStateRef = useRef<{ progress: number; stage: number } | null>(autoRunState);
  autoRunStateRef.current = autoRunState;

  const [activeHorizontalPanel, setActiveHorizontalPanel] = useState(0);
  const [horizScrollZone, setHorizScrollZone] = useState<'before' | 'inside' | 'past'>('before');
  const [isOverLightSurface, setIsOverLightSurface] = useState(false);
  const [isDockOverLightSurface, setIsDockOverLightSurface] = useState(false);
  const [navItemDark, setNavItemDark] = useState<Record<NavItemKey, boolean>>(DEFAULT_NAV_DARK);

  const heroTrackRef = useRef<HTMLDivElement | null>(null);
  const horizontalTrackRef = useRef<HTMLElement | null>(null);
  const pendingAnchorRef = useRef<HomeAnchorKey | null>(null);
  const snappingRef = useRef(false);
  const bypassHeroGuardRef = useRef(false);
  const highestHeroStageRef = useRef(0);
  const heroStageReachedAtRef = useRef(
    typeof performance !== 'undefined' ? performance.now() : 0
  );

  const stopInitialHeroRun = useCallback((syncScrollToAuto = false) => {
    if (!initialRunDoneRef.current) {
      initialRunDoneRef.current = true;
    }
    const activeAuto = autoRunStateRef.current;
    if (!activeAuto) return;

    autoRunStateRef.current = null;
    setAutoRunState(null);

    if (syncScrollToAuto) {
      const trackEl = heroTrackRef.current;
      if (trackEl) {
        const maxScroll = Math.max(1, trackEl.offsetHeight - window.innerHeight);
        const totalStagesMinusOne = Math.max(1, HERO_SCROLL_STAGES.length - 1);
        const minProgressForStage = Math.max(
          activeAuto.progress,
          (activeAuto.stage - 0.45) / totalStagesMinusOne
        );
        const snappedProgress = Math.max(0, Math.min(1, minProgressForStage));
        const targetY = Math.round(snappedProgress * maxScroll);
        highestHeroStageRef.current = Math.max(highestHeroStageRef.current, activeAuto.stage);
        heroStageReachedAtRef.current = performance.now();
        setHeroStageProgress(snappedProgress);
        window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
      }
    }
  }, []);

  const headerPillRef = useRef<HTMLDivElement | null>(null);
  const brandRef = useRef<HTMLButtonElement | null>(null);
  const overviewRef = useRef<HTMLButtonElement | null>(null);
  const automationRef = useRef<HTMLButtonElement | null>(null);
  const pricingRef = useRef<HTMLButtonElement | null>(null);
  const howToRef = useRef<HTMLButtonElement | null>(null);
  const ctaRef = useRef<HTMLButtonElement | null>(null);

  const copy = useMemo(() => getSiteCopy(lang, vibe), [lang, vibe]);

  const publicationsById = useMemo(() => {
    const map: Record<string, Publication> = {};
    for (const pub of PUBLICATIONS) {
      map[pub.id] = pub;
    }
    return map;
  }, []);

  const scrollToHomeAnchor = useCallback((anchor: HomeAnchorKey) => {
    snappingRef.current = true;
    bypassHeroGuardRef.current = true;
    const clearSnap = () => {
      snappingRef.current = false;
      bypassHeroGuardRef.current = false;
    };

    if (anchor === 'top') {
      smoothScrollToY(0, 760, clearSnap);
      return;
    }
    highestHeroStageRef.current = HERO_SCROLL_STAGES.length - 1;
    heroStageReachedAtRef.current = performance.now();

    const el = horizontalTrackRef.current;
    if (!el) {
      clearSnap();
      return;
    }

    const stickyHeight = Math.max(1, window.innerHeight);
    const maxScroll = Math.max(1, el.offsetHeight - stickyHeight);
    const trackTop = el.getBoundingClientRect().top + window.scrollY;
    const targetProgress =
      anchor === 'pricing' ? PANEL_JUMP_PROGRESS[3] : PANEL_JUMP_PROGRESS[0];
    const targetY = trackTop + targetProgress * maxScroll;

    smoothScrollToY(targetY, 780, clearSnap);
  }, []);

  const navigateTo = useCallback(
    (page: AppPageKey, homeAnchor?: HomeAnchorKey) => {
      stopInitialHeroRun(false);
      const targetHash = PAGE_TO_HASH[page];
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash);
      }

      if (page === 'home' && homeAnchor) {
        if (activePage === 'home') {
          scrollToHomeAnchor(homeAnchor);
          return;
        }
        pendingAnchorRef.current = homeAnchor;
        setActivePage('home');
        return;
      }

      setActivePage(page);
      if (page === 'home') {
        highestHeroStageRef.current = 0;
        setHeroStageProgress(0);
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [activePage, scrollToHomeAnchor, stopInitialHeroRun]
  );

  // Execute deferred anchor scroll after switching from a sub-page back to Home
  useEffect(() => {
    if (activePage !== 'home' || !pendingAnchorRef.current) return;
    const anchor = pendingAnchorRef.current;
    pendingAnchorRef.current = null;
    const id = window.requestAnimationFrame(() => {
      scrollToHomeAnchor(anchor);
    });
    return () => window.cancelAnimationFrame(id);
  }, [activePage, scrollToHomeAnchor]);

  useEffect(() => {
    const onHashChange = () => {
      const nextPage = HASH_TO_PAGE[window.location.hash] ?? 'home';
      setActivePage(nextPage);
      if (nextPage === 'home') {
        setHeroStageProgress(0);
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const sampleAdaptiveSurfaces = useCallback(() => {
    const headerEl = headerPillRef.current;
    const sampled: Record<NavItemKey, boolean | null> = {
      brand: sampleSurfaceIsDark(brandRef.current, headerEl),
      overview: sampleSurfaceIsDark(overviewRef.current, headerEl),
      automation: sampleSurfaceIsDark(automationRef.current, headerEl),
      pricing: sampleSurfaceIsDark(pricingRef.current, headerEl),
      howto: sampleSurfaceIsDark(howToRef.current, headerEl),
      cta: sampleSurfaceIsDark(ctaRef.current, headerEl),
    };

    setNavItemDark((prev) => {
      const next: Record<NavItemKey, boolean> = {
        brand: sampled.brand ?? prev.brand,
        overview: sampled.overview ?? prev.overview,
        automation: sampled.automation ?? prev.automation,
        pricing: sampled.pricing ?? prev.pricing,
        howto: sampled.howto ?? prev.howto,
        cta: sampled.cta ?? prev.cta,
      };
      if (
        next.brand === prev.brand &&
        next.overview === prev.overview &&
        next.automation === prev.automation &&
        next.pricing === prev.pricing &&
        next.howto === prev.howto &&
        next.cta === prev.cta
      ) {
        return prev;
      }
      return next;
    });

    const darkCount = (Object.values(sampled) as (boolean | null)[]).filter(
      (v) => v === true
    ).length;
    const validCount = (Object.values(sampled) as (boolean | null)[]).filter(
      (v) => v !== null
    ).length;
    if (validCount > 0) {
      setIsOverLightSurface(darkCount < validCount / 2);
    }

    // 5-point voting across bottom-left circular dock trigger for instant surface adaptability
    if (typeof document !== 'undefined') {
      const dockTrigger = document.querySelector<HTMLElement>('[data-dock-trigger="true"]');
      const dockRect = dockTrigger?.getBoundingClientRect();
      const cx = dockRect ? dockRect.left + dockRect.width * 0.5 : 42;
      const cy = dockRect ? dockRect.top + dockRect.height * 0.5 : window.innerHeight - 38;
      const dx = dockRect ? dockRect.width * 0.35 : 10;
      const dy = dockRect ? dockRect.height * 0.35 : 10;
      const points: [number, number][] = [
        [cx, cy],
        [cx - dx, cy - dy],
        [cx + dx, cy - dy],
        [cx - dx, cy + dy],
        [cx + dx, cy + dy],
      ];

      let lightVotes = 0;
      let darkVotes = 0;
      for (const [px, py] of points) {
        const stack = document.elementsFromPoint(px, py);
        for (const node of stack) {
          if ((node as HTMLElement).closest?.('[data-vibe-dock]')) continue;
          const surface = (node as HTMLElement).closest?.('[data-nav-surface]');
          if (surface) {
            const val = surface.getAttribute('data-nav-surface');
            if (val === 'light') {
              lightVotes++;
              break;
            }
            if (val === 'dark') {
              darkVotes++;
              break;
            }
          }
        }
      }
      if (lightVotes + darkVotes > 0) {
        setIsDockOverLightSurface(lightVotes >= darkVotes);
      }
    }
  }, []);

  // Synchronous surface re-sampling on page, horizontal panel, language, or vibe shifts
  useLayoutEffect(() => {
    sampleAdaptiveSurfaces();
  }, [activePage, activeHorizontalPanel, lang, vibe, sampleAdaptiveSurfaces]);

  // Track vertical scroll along the 3D explainer + update adaptive liquid-glass bar & dock trigger
  useEffect(() => {
    let rafId = 0;

    const updateScrollState = () => {
      rafId = 0;

      if (activePage !== 'home') {
        sampleAdaptiveSurfaces();
        return;
      }

      const trackEl = heroTrackRef.current;
      if (trackEl) {
        const stickyHeight = Math.max(1, window.innerHeight);
        const maxScroll = Math.max(1, trackEl.offsetHeight - stickyHeight);
        const totalStagesMinusOne = Math.max(1, HERO_SCROLL_STAGES.length - 1);

        // Enforce 7-stage completion before escaping past Hero into What it runs
        if (
          !bypassHeroGuardRef.current &&
          !snappingRef.current &&
          autoRunStateRef.current === null
        ) {
          const y = window.scrollY;
          if (highestHeroStageRef.current < totalStagesMinusOne && y > maxScroll) {
            highestHeroStageRef.current = totalStagesMinusOne;
            heroStageReachedAtRef.current = performance.now();
            setHeroStageProgress(1);
            window.scrollTo({ top: maxScroll, behavior: 'instant' as ScrollBehavior });
            return;
          }
        }

        const rect = trackEl.getBoundingClientRect();
        const scrolledIntoTrack = Math.max(0, -rect.top);
        const nextProgress = Math.max(0, Math.min(1, scrolledIntoTrack / maxScroll));
        const reachedStage = Math.min(
          totalStagesMinusOne,
          Math.floor(nextProgress * totalStagesMinusOne + 0.35)
        );
        if (reachedStage > highestHeroStageRef.current) {
          highestHeroStageRef.current = reachedStage;
          heroStageReachedAtRef.current = performance.now();
        }
        setHeroStageProgress(nextProgress);
      }

      const horizEl = horizontalTrackRef.current;
      if (horizEl) {
        const hRect = horizEl.getBoundingClientRect();
        const vh = Math.max(1, window.innerHeight);
        const nextZone: 'before' | 'inside' | 'past' =
          hRect.top <= vh * 0.45
            ? hRect.bottom <= vh * 0.55
              ? 'past'
              : 'inside'
            : 'before';
        setHorizScrollZone((prev) => (prev === nextZone ? prev : nextZone));
      } else {
        setHorizScrollZone('before');
      }

      sampleAdaptiveSurfaces();
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollState);
      }
    };

    updateScrollState();
    const settleTimer = window.setTimeout(sampleAdaptiveSurfaces, 40);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('hydrova-layout-moved', schedule);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('hydrova-layout-moved', schedule);
    };
  }, [activePage, activeHorizontalPanel, lang, vibe, sampleAdaptiveSurfaces]);

  // Natural 30% minimum snap-to-grid across 3D Hero stages (01..07) and Hero Stage 07 -> Horizontal Showcase boundary
  useEffect(() => {
    if (activePage !== 'home') return;

    let boundarySettleTimer: number | null = null;
    let lastY = window.scrollY;
    let lastWheelAt = 0;
    let scrollDir: 1 | -1 = 1;
    let isPointerDown = false;

    const tryNaturalBoundarySnap = () => {
      if (
        collabOpen ||
        activePublication ||
        snappingRef.current ||
        isPointerDown ||
        autoRunStateRef.current !== null
      ) {
        return;
      }
      const elapsedSinceWheel = performance.now() - lastWheelAt;
      if (elapsedSinceWheel < 95) {
        if (boundarySettleTimer) window.clearTimeout(boundarySettleTimer);
        boundarySettleTimer = window.setTimeout(tryNaturalBoundarySnap, 100 - elapsedSinceWheel + 8);
        return;
      }

      const trackEl = heroTrackRef.current;
      const horizEl = horizontalTrackRef.current;
      if (!trackEl || !horizEl) return;

      const heroEndY = Math.max(1, trackEl.offsetHeight - window.innerHeight);
      const horizTopY = horizEl.getBoundingClientRect().top + window.scrollY;
      const y = window.scrollY;
      const totalStagesMinusOne = Math.max(1, HERO_SCROLL_STAGES.length - 1);

      // 1) Inside 3D Hero explainer stages: snap to nearest next/prev stage once 30% scrolled
      if (y >= 0 && y <= heroEndY) {
        const scaled = (y / heroEndY) * totalStagesMinusOne;
        const lowerStage = Math.floor(scaled);
        const localT = scaled - lowerStage;
        if (localT > 0.03 && localT < 0.97) {
          const targetStage =
            scrollDir > 0
              ? localT >= 0.30
                ? Math.min(totalStagesMinusOne, lowerStage + 1)
                : lowerStage
              : localT <= 0.70
                ? lowerStage
                : Math.min(totalStagesMinusOne, lowerStage + 1);

          const targetY = Math.round((targetStage / totalStagesMinusOne) * heroEndY);
          if (Math.abs(targetY - y) > 4) {
            snappingRef.current = true;
            bypassHeroGuardRef.current = true;
            highestHeroStageRef.current = Math.max(highestHeroStageRef.current, targetStage);
            heroStageReachedAtRef.current = performance.now();
            smoothScrollToY(
              targetY,
              460,
              () => {
                snappingRef.current = false;
                bypassHeroGuardRef.current = false;
              },
              'out'
            );
            return;
          }
        }
      }

      // 2) Transition between Hero Stage 07 and Horizontal Showcase: 30% minimum scroll snap
      if (y > heroEndY + 8 && y < horizTopY - 8 && horizTopY > heroEndY + 24) {
        const fraction = (y - heroEndY) / (horizTopY - heroEndY);
        const targetY =
          scrollDir > 0
            ? fraction >= 0.30
              ? horizTopY
              : heroEndY
            : fraction <= 0.70
              ? heroEndY
              : horizTopY;

        snappingRef.current = true;
        bypassHeroGuardRef.current = true;
        smoothScrollToY(
          targetY,
          540,
          () => {
            snappingRef.current = false;
            bypassHeroGuardRef.current = false;
          },
          'out'
        );
      }
    };

    const scheduleBoundarySnap = (delay = 105) => {
      if (boundarySettleTimer) window.clearTimeout(boundarySettleTimer);
      boundarySettleTimer = window.setTimeout(tryNaturalBoundarySnap, delay);
    };

    const onScrollBoundary = () => {
      const y = window.scrollY;
      if (y !== lastY) {
        scrollDir = y > lastY ? 1 : -1;
        lastY = y;
      }
      if (
        collabOpen ||
        activePublication ||
        snappingRef.current ||
        isPointerDown ||
        autoRunStateRef.current !== null
      ) {
        return;
      }

      const trackEl = heroTrackRef.current;
      const horizEl = horizontalTrackRef.current;
      if (!trackEl || !horizEl) return;

      const heroEndY = Math.max(1, trackEl.offsetHeight - window.innerHeight);
      const horizTopY = horizEl.getBoundingClientRect().top + window.scrollY;
      const totalStagesMinusOne = Math.max(1, HERO_SCROLL_STAGES.length - 1);

      if (y >= 0 && y <= heroEndY) {
        const localT = ((y / heroEndY) * totalStagesMinusOne) % 1;
        if (localT > 0.03 && localT < 0.97) {
          scheduleBoundarySnap(105);
          return;
        }
      }

      if (y > heroEndY + 8 && y < horizTopY - 8) {
        scheduleBoundarySnap(105);
      } else if (boundarySettleTimer) {
        window.clearTimeout(boundarySettleTimer);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > 0.5) {
        scrollDir = e.deltaY > 0 ? 1 : -1;
      }
      lastWheelAt = performance.now();
    };

    const onPointerDown = () => {
      isPointerDown = true;
    };

    const onPointerUp = () => {
      isPointerDown = false;
      scheduleBoundarySnap(45);
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('scroll', onScrollBoundary, { passive: true });
    window.addEventListener('scrollend', tryNaturalBoundarySnap, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('scroll', onScrollBoundary);
      window.removeEventListener('scrollend', tryNaturalBoundarySnap);
      window.removeEventListener('wheel', onWheel);
      if (boundarySettleTimer) window.clearTimeout(boundarySettleTimer);
    };
  }, [activePage, collabOpen, activePublication]);

  const isAutoRunActive = activePage === 'home' && autoRunState !== null;

  // Initial 1-run 3D explainer auto-showcase switching cleanly every 4s, then resting for manual input + 3.5s inactivity idle motion
  useEffect(() => {
    if (!isAutoRunActive) return;
    if (collabOpen || activePublication) {
      stopInitialHeroRun(false);
      return;
    }

    const totalStages = HERO_SCROLL_STAGES.length;
    const totalStagesMinusOne = Math.max(1, totalStages - 1);
    const stagePeriodMs = 4000;
    const glideMs = 1150;
    const totalDurationMs = totalStages * stagePeriodMs;
    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const startTime = performance.now();
    let rafId = 0;

    const tickAuto = (now: number) => {
      if (autoRunStateRef.current === null) return;
      const elapsed = now - startTime;
      if (elapsed >= totalDurationMs) {
        initialRunDoneRef.current = true;
        autoRunStateRef.current = null;
        setAutoRunState(null);
        return;
      }

      const stageIdx = Math.min(totalStages - 1, Math.floor(elapsed / stagePeriodMs));
      const inStageMs = elapsed - stageIdx * stagePeriodMs;

      let nextProgress = 0;
      if (stageIdx > 0) {
        const fromNorm = (stageIdx - 1) / totalStagesMinusOne;
        const toNorm = stageIdx / totalStagesMinusOne;
        nextProgress =
          inStageMs < glideMs
            ? fromNorm + (toNorm - fromNorm) * easeInOutCubic(inStageMs / glideMs)
            : toNorm;
      }

      const prev = autoRunStateRef.current;
      if (
        !prev ||
        prev.stage !== stageIdx ||
        Math.abs(prev.progress - nextProgress) > 0.0004
      ) {
        const nextState = { progress: nextProgress, stage: stageIdx };
        autoRunStateRef.current = nextState;
        setAutoRunState(nextState);
      }
      rafId = window.requestAnimationFrame(tickAuto);
    };

    rafId = window.requestAnimationFrame(tickAuto);
    return () => window.cancelAnimationFrame(rafId);
  }, [isAutoRunActive, collabOpen, activePublication, stopInitialHeroRun]);

  // Unified non-passive wheel, touch, scroll & key guard:
  // 1) Any manual input during the 4s auto-scroller immediately ends auto-run and hands off smoothly at the live stage
  // 2) Prevents fast wheel/trackpad momentum from skipping past the 7 hero stages before all 7 stages are finished
  useEffect(() => {
    if (activePage !== 'home') return;

    let lastWheelAt = 0;
    let lastWheelDir: 1 | -1 = 1;
    let gestureMaxStage = 1;

    const onWheelHeroGuard = (e: WheelEvent) => {
      if (collabOpen || activePublication) return;
      if (Math.abs(e.deltaY) <= 0.5 && Math.abs(e.deltaX) <= 0.5) return;

      // Immediately hand control to manual scroll right at the current auto-run stage
      if (autoRunStateRef.current !== null) {
        e.preventDefault();
        stopInitialHeroRun(true);
        lastWheelAt = performance.now();
        lastWheelDir = e.deltaY >= 0 ? 1 : -1;
        return;
      }

      if (bypassHeroGuardRef.current || snappingRef.current) return;
      if (Math.abs(e.deltaY) <= 0.5) return;

      const trackEl = heroTrackRef.current;
      if (!trackEl) return;
      const heroEndY = Math.max(1, trackEl.offsetHeight - window.innerHeight);
      const totalStagesMinusOne = Math.max(1, HERO_SCROLL_STAGES.length - 1);
      const y = window.scrollY;

      // Only guard while scrolling downward inside the Hero 3D explainer
      if (e.deltaY > 0 && y <= heroEndY + 8) {
        const now = performance.now();
        const curStage = Math.min(
          totalStagesMinusOne,
          Math.max(0, Math.round((y / heroEndY) * totalStagesMinusOne))
        );

        const isNewGesture = now - lastWheelAt > 180 || lastWheelDir !== 1;
        const settledEnoughOnStage = now - heroStageReachedAtRef.current >= 420;

        if (isNewGesture) {
          gestureMaxStage = Math.min(totalStagesMinusOne, curStage + 1);
        } else if (settledEnoughOnStage && curStage >= gestureMaxStage) {
          gestureMaxStage = Math.min(totalStagesMinusOne, curStage + 1);
        }
        lastWheelAt = now;
        lastWheelDir = 1;

        // If Stage 07/07 hasn't settled yet, pause cleanly at heroEndY before allowing exit to Horizontal Showcase
        const stage7Settled =
          highestHeroStageRef.current >= totalStagesMinusOne &&
          curStage >= totalStagesMinusOne &&
          (isNewGesture || now - heroStageReachedAtRef.current >= 360);

        const maxAllowedY = stage7Settled
          ? Infinity
          : Math.round((gestureMaxStage / totalStagesMinusOne) * heroEndY);

        if (Number.isFinite(maxAllowedY) && y + e.deltaY > maxAllowedY) {
          e.preventDefault();
          const clampedNext = Math.min(maxAllowedY, Math.max(y, y + Math.min(e.deltaY, 95)));
          window.scrollTo({ top: clampedNext, behavior: 'instant' as ScrollBehavior });
        }
      } else {
        lastWheelAt = performance.now();
        lastWheelDir = e.deltaY >= 0 ? 1 : -1;
      }
    };

    const onTouchStartHero = () => {
      if (autoRunStateRef.current !== null) {
        stopInitialHeroRun(true);
      }
    };

    const onScrollDragHero = () => {
      if (autoRunStateRef.current !== null && window.scrollY > 18) {
        stopInitialHeroRun(false);
      }
    };

    const onKeyScrollHero = (e: KeyboardEvent) => {
      if (
        e.key === 'ArrowDown' ||
        e.key === 'ArrowUp' ||
        e.key === 'PageDown' ||
        e.key === 'PageUp' ||
        e.key === 'Space' ||
        e.key === ' '
      ) {
        if (autoRunStateRef.current !== null) {
          stopInitialHeroRun(true);
        }
      }
    };

    window.addEventListener('wheel', onWheelHeroGuard, { passive: false });
    window.addEventListener('touchstart', onTouchStartHero, { passive: true });
    window.addEventListener('scroll', onScrollDragHero, { passive: true });
    window.addEventListener('keydown', onKeyScrollHero);
    return () => {
      window.removeEventListener('wheel', onWheelHeroGuard);
      window.removeEventListener('touchstart', onTouchStartHero);
      window.removeEventListener('scroll', onScrollDragHero);
      window.removeEventListener('keydown', onKeyScrollHero);
    };
  }, [activePage, collabOpen, activePublication, stopInitialHeroRun]);

  const effectiveHeroProgress =
    activePage === 'home' && autoRunState !== null
      ? autoRunState.progress
      : heroStageProgress;

  const heroStageIndex =
    activePage === 'home' && autoRunState !== null
      ? autoRunState.stage
      : Math.min(
          HERO_SCROLL_STAGES.length - 1,
          Math.round(heroStageProgress * (HERO_SCROLL_STAGES.length - 1))
        );

  const stepHeroSection = useCallback(
    (delta: -1 | 1) => {
      stopInitialHeroRun(true);
      const trackEl = heroTrackRef.current;
      if (!trackEl) return;
      const maxStageScroll = Math.max(1, trackEl.offsetHeight - window.innerHeight);
      const nextStage = heroStageIndex + delta;
      if (nextStage < 0) return;
      if (nextStage >= HERO_SCROLL_STAGES.length) {
        scrollToHomeAnchor('automation');
        return;
      }
      highestHeroStageRef.current = Math.max(highestHeroStageRef.current, nextStage);
      heroStageReachedAtRef.current = performance.now();
      bypassHeroGuardRef.current = true;
      const targetTop = (nextStage / (HERO_SCROLL_STAGES.length - 1)) * maxStageScroll;
      smoothScrollToY(targetTop, 540, () => {
        bypassHeroGuardRef.current = false;
      });
    },
    [heroStageIndex, scrollToHomeAnchor, stopInitialHeroRun]
  );

  // Optional keyboard step navigation through 3D stages
  useEffect(() => {
    if (activePage !== 'home') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (collabOpen || activePublication) return;
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const trackEl = heroTrackRef.current;
      if (!trackEl) return;
      const maxStageScroll = Math.max(1, trackEl.offsetHeight - window.innerHeight);
      if (window.scrollY > maxStageScroll + 40) return;

      stepHeroSection(e.key === 'ArrowRight' ? 1 : -1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePage, collabOpen, activePublication, stepHeroSection]);

  const openInquiryDrawer = (track: CollaborationTrack) => {
    stopInitialHeroRun(false);
    setCollabTrack(track);
    setCollabOpen(true);
  };

  const currentStageText = copy.heroStages[heroStageIndex] ?? copy.heroStages[0];
  const scrollProgressPct =
    ((effectiveHeroProgress * (HERO_SCROLL_STAGES.length - 1) + 1) /
      HERO_SCROLL_STAGES.length) *
    100;

  const activeNavSection: 'overview' | 'automation' | 'pricing' | 'howto' | null =
    activePage === 'how-to'
      ? 'howto'
      : activePage === 'home'
        ? horizScrollZone === 'before'
          ? 'overview'
          : horizScrollZone === 'past' || activeHorizontalPanel >= 3
            ? 'pricing'
            : 'automation'
        : null;

  return (
    <div className="min-h-screen bg-[var(--cream)] text-[var(--ink)] flex flex-col">
      {/* Curved Floating Liquid Glass Tab Bar aligned on unified max-w-7xl grid */}
      <header className="fixed top-4 inset-x-0 z-50 pointer-events-none">
        <div className="max-w-7xl mx-auto px-6 sm:px-10">
          <div
            ref={headerPillRef}
            className={`relative pointer-events-auto h-14 px-5 sm:px-6 squircle-bar overflow-hidden flex items-center justify-between gap-6 transition-[background-color,box-shadow] duration-150 ${
              isOverLightSurface ? 'liquid-glass-light' : 'liquid-glass-dark'
            }`}
          >
            {/* Subtle Slow-Moving Water Light Refraction Layer */}
            <div
              className="pointer-events-none absolute -inset-4 nav-water-refraction"
              aria-hidden="true"
            />
            {/* Lower-50% Horizontal Optical 3D Element Color Scattering Band */}
            <div
              className="pointer-events-none absolute inset-x-0 top-1/2 bottom-0 nav-3d-refraction-band"
              aria-hidden="true"
              style={{
                opacity: activePage === 'home' && !isOverLightSurface ? 0.84 : 0,
                background:
                  'radial-gradient(24% 165% at var(--refract-gold-x, 26%) 75%, color-mix(in srgb, var(--accent-gold) 30%, transparent), transparent 70%), radial-gradient(28% 175% at var(--refract-blue-x, 42%) 78%, rgba(34, 195, 255, 0.28), transparent 72%), radial-gradient(28% 170% at var(--refract-emerald-x, 66%) 80%, color-mix(in srgb, var(--green-700) 34%, transparent), transparent 72%), radial-gradient(22% 150% at var(--refract-cream-x, 48%) 70%, color-mix(in srgb, var(--cream) 16%, transparent), transparent 68%), radial-gradient(26% 160% at var(--refract-ai-x, 54%) 65%, rgba(56, 214, 255, 0.24), transparent 72%)',
              }}
            />

            <HydrovaTabAquascape
              headerRef={headerPillRef}
              brandRef={brandRef}
              isOverDarkBg={navItemDark.brand}
            />

            <HydrovaBrandButton
              ref={brandRef}
              onClick={() => navigateTo('home', 'top')}
            />

            <nav
              className="relative flex items-center gap-5 sm:gap-8 text-xs sm:text-sm font-medium overflow-x-auto py-1 -my-1 px-1"
              aria-label="Primary navigation"
            >
              <button
                ref={overviewRef}
                type="button"
                onClick={() => navigateTo('home', 'top')}
                aria-current={activeNavSection === 'overview' ? 'page' : undefined}
                className={`transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer underline-offset-4 ${
                  navItemDark.overview ? 'text-[var(--cream)]' : 'text-[var(--ink)]'
                } ${
                  activeNavSection === 'overview'
                    ? navItemDark.overview
                      ? 'underline decoration-[var(--accent-gold)]'
                      : 'underline decoration-[var(--green-700)]'
                    : 'opacity-90 hover:opacity-100 hover:underline'
                }`}
              >
                {copy.nav.overview}
              </button>
              <button
                ref={automationRef}
                type="button"
                onClick={() => navigateTo('home', 'automation')}
                aria-current={activeNavSection === 'automation' ? 'page' : undefined}
                className={`transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer underline-offset-4 ${
                  navItemDark.automation ? 'text-[var(--cream)]' : 'text-[var(--ink)]'
                } ${
                  activeNavSection === 'automation'
                    ? navItemDark.automation
                      ? 'underline decoration-[var(--accent-gold)]'
                      : 'underline decoration-[var(--green-700)]'
                    : 'opacity-90 hover:opacity-100 hover:underline'
                }`}
              >
                {copy.nav.whatItRuns}
              </button>
              <button
                ref={pricingRef}
                type="button"
                onClick={() => navigateTo('home', 'pricing')}
                aria-current={activeNavSection === 'pricing' ? 'page' : undefined}
                className={`transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer underline-offset-4 ${
                  navItemDark.pricing ? 'text-[var(--cream)]' : 'text-[var(--ink)]'
                } ${
                  activeNavSection === 'pricing'
                    ? navItemDark.pricing
                      ? 'underline decoration-[var(--accent-gold)]'
                      : 'underline decoration-[var(--green-700)]'
                    : 'opacity-90 hover:opacity-100 hover:underline'
                }`}
              >
                {copy.nav.pricing}
              </button>
              <button
                ref={howToRef}
                type="button"
                onClick={() => navigateTo('how-to')}
                aria-current={activeNavSection === 'howto' ? 'page' : undefined}
                className={`transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer underline-offset-4 ${
                  navItemDark.howto ? 'text-[var(--cream)]' : 'text-[var(--ink)]'
                } ${
                  activeNavSection === 'howto'
                    ? navItemDark.howto
                      ? 'underline decoration-[var(--accent-gold)]'
                      : 'underline decoration-[var(--green-700)]'
                    : 'opacity-90 hover:opacity-100 hover:underline'
                }`}
              >
                {copy.nav.howTo}
              </button>
            </nav>

            <div className="relative shrink-0 translate-x-[3.5px]">
              <DeployAiWaterButton
                ref={ctaRef}
                label={copy.nav.deployCta}
                isOverDarkBg={navItemDark.cta}
                onTriggerOpen={() => openInquiryDrawer('Farm AI Deployment & Onboarding')}
              />
            </div>
          </div>
        </div>
      </header>

      {/* MAIN ONE-PAGE SCROLLABLE EXPERIENCE */}
      {activePage === 'home' && (
        <>
          <main className="flex-1 bg-[var(--green-900)]">
            {/* PART 1: VERTICAL SCROLLYTELLING 3D FARM EXPLAINER */}
            <div
              ref={heroTrackRef}
              data-nav-surface="dark"
              className="relative bg-[var(--green-900)] text-[var(--cream)]"
              style={{ height: `${HERO_SCROLL_STAGES.length * 56}vh` }}
            >
              <div
                data-nav-surface="dark"
                className="sticky top-0 h-dvh w-full overflow-hidden select-none"
              >
                <HeroAquaponicsScene
                  stageIndex={heroStageIndex}
                  scrollProgress={effectiveHeroProgress}
                  autoPlayActive={isAutoRunActive}
                  onManualInteract={() => stopInitialHeroRun(true)}
                />

                {/* Left-Top Gradient Scrim — softened at top so navbar keeps wider 3D field of view */}
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[var(--ink)]/80 via-[var(--green-900)]/25 to-transparent"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[var(--ink)]/28 to-transparent"
                  aria-hidden="true"
                />

                {/* Top-Left Enlarged Copy Aligned Below Margin with Minimal Feathered Blur */}
                <div className="pointer-events-none absolute top-[136px] inset-x-0 z-10">
                  <div className="max-w-7xl mx-auto px-6 sm:px-10">
                    <div className="relative w-[min(470px,86vw)]">
                      <div
                        className="pointer-events-none absolute -inset-x-10 -inset-y-7 -z-10"
                        aria-hidden="true"
                        style={{
                          backdropFilter: 'blur(6px)',
                          WebkitBackdropFilter: 'blur(6px)',
                          maskImage:
                            'radial-gradient(ellipse 74% 68% at 44% 50%, rgba(0,0,0,0.95) 28%, rgba(0,0,0,0.42) 62%, transparent 96%)',
                          WebkitMaskImage:
                            'radial-gradient(ellipse 74% 68% at 44% 50%, rgba(0,0,0,0.95) 28%, rgba(0,0,0,0.42) 62%, transparent 96%)',
                        }}
                      />
                      <div key={heroStageIndex} className="hero-stage-enter">
                        <p className="text-xs font-mono uppercase tracking-[0.16em] text-[var(--accent-gold)]">
                          {currentStageText.kicker}
                        </p>
                        <h1 className="mt-2 font-serif text-[clamp(1.8rem,3.2vw,2.75rem)] font-normal tracking-tight text-[var(--cream)] leading-[1.1]">
                          {currentStageText.headline}
                        </h1>
                        <p className="mt-3 text-sm sm:text-base text-[var(--cream)]/90 leading-relaxed">
                          {currentStageText.description}
                        </p>
                        <p className="mt-2.5 text-xs font-mono text-[var(--accent-gold)] leading-relaxed">
                          {currentStageText.aiHelp}
                        </p>
                      </div>

                      {/* Understated Quick Links */}
                      <div className="pointer-events-auto mt-11 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm font-medium text-[var(--cream)]">
                        <button
                          type="button"
                          onClick={() => navigateTo('home', 'automation')}
                          className="hover:text-[var(--accent-gold)] underline underline-offset-4 decoration-[var(--accent-gold)]/70 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {copy.heroLinks.whatItRuns}
                        </button>
                        <button
                          type="button"
                          onClick={() => navigateTo('home', 'pricing')}
                          className="hover:text-[var(--accent-gold)] underline underline-offset-4 decoration-[var(--accent-gold)]/70 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {copy.heroLinks.pricing}
                        </button>
                        <button
                          type="button"
                          onClick={() => navigateTo('how-to')}
                          className="hover:text-[var(--accent-gold)] underline underline-offset-4 decoration-[var(--accent-gold)]/70 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {copy.heroLinks.howTo}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quiet Bottom Progress Cue & Section Controls aligned on unified rail */}
                <div className="pointer-events-none absolute bottom-5 inset-x-0 z-10">
                  <div className="max-w-7xl mx-auto px-6 sm:px-10">
                    <div className="pl-14 h-9 flex items-center justify-between gap-4 text-[11px] font-mono text-[var(--cream)]/80">
                      <span>{copy.heroLinks.scrollPrompt}</span>
                      <div className="pointer-events-auto flex items-center gap-3">
                        <div
                          className="inline-flex items-center gap-1.5"
                          role="group"
                          aria-label="Hero section navigation arrows"
                        >
                          <button
                            type="button"
                            onClick={() => stepHeroSection(-1)}
                            disabled={heroStageIndex === 0}
                            aria-label="Previous section"
                            className="inline-flex items-center justify-center w-8 h-7 squircle-btn liquid-glass-dark text-[var(--cream)] hover:text-[var(--accent-gold)] disabled:opacity-35 disabled:cursor-default cursor-pointer transition-colors"
                          >
                            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => stepHeroSection(1)}
                            aria-label="Next section"
                            className="inline-flex items-center justify-center w-8 h-7 squircle-btn liquid-glass-dark text-[var(--cream)] hover:text-[var(--accent-gold)] cursor-pointer transition-colors"
                          >
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <span className="relative inline-flex items-center overflow-hidden squircle-btn liquid-glass-dark px-3 py-1.5 text-[var(--cream)] tabular-nums">
                          <span
                            className="pointer-events-none absolute -inset-2 nav-water-refraction opacity-60"
                            aria-hidden="true"
                          />
                          <span className="relative">
                            0{heroStageIndex + 1} / 0{HERO_SCROLL_STAGES.length}
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div
                  className="pointer-events-none absolute bottom-0 left-0 right-0 h-[3px] bg-[var(--cream)]/20"
                  aria-hidden="true"
                >
                  <div
                    className={`h-full bg-[var(--accent-gold)] ${
                      isAutoRunActive ? 'transition-none' : 'transition-[width] duration-75 ease-out'
                    }`}
                    style={{
                      width: `${scrollProgressPct}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* PART 2: CONTINUING HORIZONTAL SCROLL SHOWCASE & PRICING */}
            <HorizontalShowcaseTrack
              copy={copy}
              trackRef={horizontalTrackRef}
              onNavigatePage={(page) => navigateTo(page)}
              onActivePanelChange={setActiveHorizontalPanel}
              onStepPrevSection={() => {
                const trackEl = heroTrackRef.current;
                const heroEndY = trackEl
                  ? Math.max(0, trackEl.offsetHeight - window.innerHeight)
                  : 0;
                bypassHeroGuardRef.current = true;
                smoothScrollToY(heroEndY, 580, () => {
                  bypassHeroGuardRef.current = false;
                });
              }}
              onStepNextSection={() => {
                const compareEl = document.getElementById('traditional-vs-aquaponics');
                const targetY = compareEl
                  ? Math.max(0, Math.round(compareEl.getBoundingClientRect().top + window.scrollY))
                  : Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
                smoothScrollToY(targetY, 580);
              }}
              onRequestDeployment={() =>
                openInquiryDrawer('Farm AI Deployment & Onboarding')
              }
            />

            {/* PART 3: TRADITIONAL FARMING VS AQUAPONICS RESEARCH COMPARISON SECTION */}
            <TraditionalVsAquaponicsSection
              variant="home-section"
              onNavigatePage={(page) => navigateTo(page)}
            />
          </main>
          <PageFooter onNavigate={navigateTo} />
        </>
      )}

      {/* STANDALONE PAGE: HOW TO SET UP HYDROVA */}
      {activePage === 'how-to' && (
        <>
          <main className="flex-1">
            <HowToPage
              onBackHome={() => navigateTo('home', 'top')}
              onRequestOnboarding={() =>
                openInquiryDrawer('Farm AI Deployment & Onboarding')
              }
            />
          </main>
          <PageFooter onNavigate={navigateTo} />
        </>
      )}

      {/* FOOTER-ONLY NOTE PAGE: CONSOLIDATED R&D (INCLUDES ALL 7 RESEARCH AREAS + R&D TRACKS) */}
      {activePage === 'rd' && (
        <>
          <main className="flex-1" data-nav-surface="light">
            <div
              data-nav-surface="dark"
              className="bg-[var(--green-900)] text-[var(--cream)] border-b border-[var(--accent-gold)]/25"
            >
              <div className="max-w-7xl mx-auto px-6 sm:px-10 pt-[136px] pb-14 sm:pb-16">
                <button
                  type="button"
                  onClick={() => navigateTo('home', 'top')}
                  className="inline-flex items-center gap-2 text-xs font-mono text-[var(--accent-gold)] hover:text-[var(--cream)] transition-colors mb-6 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Back to main site</span>
                </button>
                <p className="text-xs font-mono uppercase tracking-[0.16em] text-[var(--accent-gold)] mb-2">
                  Hydrova Science &amp; Engineering Archive
                </p>
                <h1 className="font-serif text-3xl sm:text-5xl font-normal tracking-tight leading-[1.1]">
                  Research &amp; Development
                </h1>
                <p className="mt-4 text-base text-[var(--cream)]/85 leading-relaxed max-w-2xl">
                  Consolidated scientific disciplines, literature syntheses, and Hydrova’s
                  deployed versus exploratory R&amp;D programs.
                </p>
              </div>
            </div>

            <ResearchAreasSection
              publicationsById={publicationsById}
              onSelectPublication={setActivePublication}
              onFilterPublications={(cat) => {
                setSelectedCategory(cat as 'All' | PublicationCategory);
                navigateTo('publications');
              }}
            />

            <HydrovaRdSection />

            {/* Research Collaboration Invitation */}
            <section className="py-20 lg:py-24 bg-[var(--cream)]">
              <div className="max-w-7xl mx-auto px-6 sm:px-10">
                <div className="squircle-card-lg border border-[var(--ink)]/14 bg-[var(--cream)] p-8 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-8">
                    <p className="text-xs font-mono uppercase tracking-[0.16em] text-[var(--green-700)] mb-3">
                      Research Collaboration
                    </p>
                    <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-normal tracking-tight text-[var(--ink)] leading-[1.15]">
                      Better agricultural systems are built through better research.
                    </h2>
                    <p className="mt-4 text-base text-[var(--green-900)] leading-relaxed max-w-2xl">
                      We welcome collaboration across controlled-environment biology, sensor
                      engineering, artificial intelligence, and agricultural science.
                    </p>
                  </div>
                  <div className="lg:col-span-4 lg:flex lg:justify-end">
                    <button
                      type="button"
                      onClick={() => openInquiryDrawer('Institutional & University Research')}
                      className="inline-flex items-center gap-2 squircle-btn bg-[var(--green-900)] text-[var(--cream)] border border-[var(--accent-gold)] hover:bg-[var(--green-600)] px-6 py-3.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Explore research collaboration</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </main>
          <PageFooter onNavigate={navigateTo} />
        </>
      )}

      {/* FOOTER-ONLY NOTE PAGE: PUBLICATIONS & KNOWLEDGE LIBRARY */}
      {activePage === 'publications' && (
        <>
          <main className="flex-1" data-nav-surface="light">
            <div
              data-nav-surface="dark"
              className="bg-[var(--green-900)] text-[var(--cream)] border-b border-[var(--accent-gold)]/25"
            >
              <div className="max-w-7xl mx-auto px-6 sm:px-10 pt-[136px] pb-8">
                <button
                  type="button"
                  onClick={() => navigateTo('home', 'top')}
                  className="inline-flex items-center gap-2 text-xs font-mono text-[var(--accent-gold)] hover:text-[var(--cream)] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Back to main site</span>
                </button>
              </div>
            </div>
            <FeaturedResearchSection
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              searchQuery={publicationSearch}
              onSearchChange={setPublicationSearch}
              onSelectPublication={setActivePublication}
            />
            <KnowledgeLibrarySection
              onSelectPublication={setActivePublication}
              onOpenSubmissionDrawer={() => openInquiryDrawer('Paper or Dataset Submission')}
            />
          </main>
          <PageFooter onNavigate={navigateTo} />
        </>
      )}

      {/* FOOTER-ONLY NOTE PAGE: DATA & INSIGHTS */}
      {activePage === 'data-insights' && (
        <>
          <main className="flex-1" data-nav-surface="light">
            <div
              data-nav-surface="dark"
              className="bg-[var(--green-900)] text-[var(--cream)] border-b border-[var(--accent-gold)]/25"
            >
              <div className="max-w-7xl mx-auto px-6 sm:px-10 pt-[136px] pb-8">
                <button
                  type="button"
                  onClick={() => navigateTo('home', 'top')}
                  className="inline-flex items-center gap-2 text-xs font-mono text-[var(--accent-gold)] hover:text-[var(--cream)] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Back to main site</span>
                </button>
              </div>
            </div>
            <ResearchInsightsSection
              publicationsById={publicationsById}
              onSelectPublication={setActivePublication}
            />
            <ResearchBenchmarksSection
              publicationsById={publicationsById}
              onSelectPublication={setActivePublication}
            />
          </main>
          <PageFooter onNavigate={navigateTo} />
        </>
      )}

      {/* RESEARCH PAGE: TRADITIONAL FARMING VS AQUAPONICS */}
      {activePage === 'traditional-vs-aquaponics' && (
        <>
          <main className="flex-1" data-nav-surface="light">
            <div
              data-nav-surface="dark"
              className="bg-[var(--green-900)] text-[var(--cream)] border-b border-[var(--accent-gold)]/25"
            >
              <div className="max-w-7xl mx-auto px-6 sm:px-10 pt-[136px] pb-12 sm:pb-14">
                <button
                  type="button"
                  onClick={() => navigateTo('home', 'top')}
                  className="inline-flex items-center gap-2 text-xs font-mono text-[var(--accent-gold)] hover:text-[var(--cream)] transition-colors mb-6 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Back to main site</span>
                </button>
                <p className="text-xs font-mono uppercase tracking-[0.16em] text-[var(--accent-gold)] mb-2">
                  Hydrova Research Benchmark
                </p>
                <h1 className="font-serif text-3xl sm:text-5xl font-normal tracking-tight leading-[1.1]">
                  Traditional Farming vs Aquaponics
                </h1>
              </div>
            </div>
            <TraditionalVsAquaponicsSection
              variant="standalone-page"
              onNavigatePage={(page) => navigateTo(page)}
            />
          </main>
          <PageFooter onNavigate={navigateTo} />
        </>
      )}

      {/* RESEARCH PAGE: CROP PAIR RESEARCH */}
      {activePage === 'crop-research' && (
        <>
          <main className="flex-1" data-nav-surface="light">
            <CropPairResearchPage
              onNavigatePage={(page) => navigateTo(page)}
              onRequestDeployment={(track) =>
                openInquiryDrawer(
                  (track as CollaborationTrack) || 'Farm AI Deployment & Onboarding'
                )
              }
            />
          </main>
          <PageFooter onNavigate={navigateTo} />
        </>
      )}

      {/* Bottom-Left Floating Liquid Glass Language & Generation Slang Dock */}
      <LanguageVibeDock
        vibe={vibe}
        lang={lang}
        isLightSurface={isDockOverLightSurface}
        onChangeVibe={setVibe}
        onChangeLang={setLang}
      />

      {/* Slide-Over Publication Dossier Drawer */}
      <PublicationDossierDrawer
        publication={activePublication}
        onClose={() => setActivePublication(null)}
      />

      {/* Slide-Over Farm Deployment & Research Collaboration Drawer */}
      <CollaborationDrawer
        open={collabOpen}
        initialTrack={collabTrack}
        onClose={() => setCollabOpen(false)}
      />
    </div>
  );
}
