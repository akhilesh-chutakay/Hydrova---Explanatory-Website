import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

const HASH_TO_PAGE: Record<string, AppPageKey> = {
  '': 'home',
  '#': 'home',
  '#/': 'home',
  '#/how-to': 'how-to',
  '#/publications': 'publications',
  '#/data-insights': 'data-insights',
  '#/rd': 'rd',
};

const PAGE_TO_HASH: Record<AppPageKey, string> = {
  home: '#/',
  'how-to': '#/how-to',
  publications: '#/publications',
  'data-insights': '#/data-insights',
  rd: '#/rd',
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

// Fraction of the Hero vertical track dedicated to the 7 3D stages vs the forceful exit resistance zone
const STAGE_PROGRESS_SHARE = 0.78;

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

  // Scrollytelling & forceful transition resistance state
  const [rawTrackProgress, setRawTrackProgress] = useState(0);
  const [wheelCharge, setWheelCharge] = useState(0);
  const [activeHorizontalPanel, setActiveHorizontalPanel] = useState(0);
  const [isOverLightSurface, setIsOverLightSurface] = useState(false);
  const [isDockOverLightSurface, setIsDockOverLightSurface] = useState(false);
  const [navItemDark, setNavItemDark] = useState<Record<NavItemKey, boolean>>(DEFAULT_NAV_DARK);

  const heroTrackRef = useRef<HTMLDivElement | null>(null);
  const horizontalTrackRef = useRef<HTMLElement | null>(null);
  const pendingAnchorRef = useRef<HomeAnchorKey | null>(null);
  const wheelChargeRef = useRef(0);
  const decayTimerRef = useRef<number | null>(null);
  const snappingRef = useRef(false);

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
    window.setTimeout(() => {
      snappingRef.current = false;
    }, 850);

    if (anchor === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = horizontalTrackRef.current;
    if (!el) return;

    const stickyHeight = Math.max(1, window.innerHeight);
    const maxScroll = Math.max(1, el.offsetHeight - stickyHeight);
    const trackTop = el.getBoundingClientRect().top + window.scrollY;
    const targetProgress =
      anchor === 'pricing' ? PANEL_JUMP_PROGRESS[3] : PANEL_JUMP_PROGRESS[0];
    const targetY = trackTop + targetProgress * maxScroll;

    window.scrollTo({ top: targetY, behavior: 'smooth' });
  }, []);

  const navigateTo = useCallback(
    (page: AppPageKey, homeAnchor?: HomeAnchorKey) => {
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
        setRawTrackProgress(0);
        setWheelCharge(0);
        wheelChargeRef.current = 0;
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [activePage, scrollToHomeAnchor]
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
        setRawTrackProgress(0);
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Track vertical scroll along the 3D explainer + update adaptive liquid-glass bar & per-item colors
  useEffect(() => {
    let rafId = 0;

    const sampleAdaptiveSurfaces = () => {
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

      // Sample surface right under bottom-left corner dock trigger using its real bounding rect
      if (typeof document !== 'undefined') {
        const dockTrigger = document.querySelector<HTMLElement>('[data-vibe-dock] button:last-of-type');
        const dockRect = dockTrigger?.getBoundingClientRect();
        const sampleX = dockRect ? dockRect.left + dockRect.width * 0.5 : 46;
        const sampleY = dockRect ? dockRect.top + dockRect.height * 0.5 : window.innerHeight - 42;
        const dockStack = document.elementsFromPoint(sampleX, sampleY);
        for (const node of dockStack) {
          if ((node as HTMLElement).closest?.('[data-vibe-dock]')) continue;
          const surface = (node as HTMLElement).closest?.('[data-nav-surface]');
          if (surface) {
            const val = surface.getAttribute('data-nav-surface');
            if (val === 'dark' || val === 'light') {
              setIsDockOverLightSurface(val === 'light');
              break;
            }
          }
        }
      }
    };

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
        const rect = trackEl.getBoundingClientRect();
        const scrolledIntoTrack = Math.max(0, -rect.top);
        const nextProgress = Math.max(0, Math.min(1, scrolledIntoTrack / maxScroll));
        setRawTrackProgress(nextProgress);
      }

      sampleAdaptiveSurfaces();
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollState);
      }
    };

    updateScrollState();
    const settleTimer = window.setTimeout(sampleAdaptiveSurfaces, 80);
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
  }, [activePage, activeHorizontalPanel, lang, vibe]);

  // Tactile scroll resistance gate + >85% auto-snap between 3D Stage 07 and Horizontal Showcase
  useEffect(() => {
    if (activePage !== 'home') return;

    let boundaryIdleTimer: number | null = null;
    let lastY = window.scrollY;
    let scrollDir: 1 | -1 = 1;
    let isPointerDown = false;

    const onPointerDown = () => {
      isPointerDown = true;
    };
    const onPointerUp = () => {
      isPointerDown = false;
    };

    const snapBoundaryIfMid = () => {
      if (collabOpen || activePublication || snappingRef.current || isPointerDown) return;
      const trackEl = heroTrackRef.current;
      const horizEl = horizontalTrackRef.current;
      if (!trackEl || !horizEl) return;

      const maxScroll = Math.max(1, trackEl.offsetHeight - window.innerHeight);
      const resistanceStartY = maxScroll * STAGE_PROGRESS_SHARE;
      const horizTopY = horizEl.getBoundingClientRect().top + window.scrollY;
      const y = window.scrollY;

      if (y > resistanceStartY + 12 && y < horizTopY - 12) {
        const fraction = (y - resistanceStartY) / Math.max(1, horizTopY - resistanceStartY);
        const targetY = fraction >= 0.5 ? horizTopY : resistanceStartY;
        snappingRef.current = true;
        window.scrollTo({ top: targetY, behavior: 'smooth' });
        window.setTimeout(() => {
          snappingRef.current = false;
        }, 650);
      }
    };

    const onScrollBoundaryCheck = () => {
      const y = window.scrollY;
      if (y !== lastY) {
        scrollDir = y > lastY ? 1 : -1;
        lastY = y;
      }
      if (collabOpen || activePublication || snappingRef.current) return;

      const trackEl = heroTrackRef.current;
      const horizEl = horizontalTrackRef.current;
      if (!trackEl || !horizEl) return;

      const maxScroll = Math.max(1, trackEl.offsetHeight - window.innerHeight);
      const resistanceStartY = maxScroll * STAGE_PROGRESS_SHARE;
      const horizTopY = horizEl.getBoundingClientRect().top + window.scrollY;

      if (y > resistanceStartY + 12 && y < horizTopY - 12) {
        const fraction = (y - resistanceStartY) / Math.max(1, horizTopY - resistanceStartY);
        if (scrollDir > 0 && fraction >= 0.85) {
          if (boundaryIdleTimer) window.clearTimeout(boundaryIdleTimer);
          snappingRef.current = true;
          window.scrollTo({ top: horizTopY, behavior: 'smooth' });
          window.setTimeout(() => {
            snappingRef.current = false;
          }, 650);
          return;
        }
        if (scrollDir < 0 && fraction <= 0.15) {
          if (boundaryIdleTimer) window.clearTimeout(boundaryIdleTimer);
          snappingRef.current = true;
          window.scrollTo({ top: resistanceStartY, behavior: 'smooth' });
          window.setTimeout(() => {
            snappingRef.current = false;
          }, 650);
          return;
        }

        if (boundaryIdleTimer) window.clearTimeout(boundaryIdleTimer);
        boundaryIdleTimer = window.setTimeout(snapBoundaryIfMid, 115);
      } else if (boundaryIdleTimer) {
        window.clearTimeout(boundaryIdleTimer);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (collabOpen || activePublication || snappingRef.current) return;
      const trackEl = heroTrackRef.current;
      const horizEl = horizontalTrackRef.current;
      if (!trackEl || !horizEl) return;

      const maxScroll = Math.max(1, trackEl.offsetHeight - window.innerHeight);
      const resistanceStartY = maxScroll * STAGE_PROGRESS_SHARE;
      const horizTopY = horizEl.getBoundingClientRect().top + window.scrollY;
      const y = window.scrollY;

      if (e.deltaY > 0 && y >= resistanceStartY - 12 && y < horizTopY - 40) {
        e.preventDefault();

        const nextCharge = Math.min(1, wheelChargeRef.current + Math.abs(e.deltaY) / 360);
        wheelChargeRef.current = nextCharge;
        setWheelCharge(nextCharge);

        if (decayTimerRef.current) {
          window.clearTimeout(decayTimerRef.current);
        }

        if (nextCharge >= 0.85) {
          snappingRef.current = true;
          wheelChargeRef.current = 0;
          setWheelCharge(0);
          window.scrollTo({ top: horizTopY, behavior: 'smooth' });
          window.setTimeout(() => {
            snappingRef.current = false;
          }, 750);
          return;
        }

        decayTimerRef.current = window.setTimeout(() => {
          wheelChargeRef.current = 0;
          setWheelCharge(0);
        }, 420);
      } else if (e.deltaY < 0 && wheelChargeRef.current > 0) {
        wheelChargeRef.current = 0;
        setWheelCharge(0);
      }
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('scroll', onScrollBoundaryCheck, { passive: true });
    window.addEventListener('scrollend', snapBoundaryIfMid, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('scroll', onScrollBoundaryCheck);
      window.removeEventListener('scrollend', snapBoundaryIfMid);
      window.removeEventListener('wheel', onWheel);
      if (decayTimerRef.current) window.clearTimeout(decayTimerRef.current);
      if (boundaryIdleTimer) window.clearTimeout(boundaryIdleTimer);
    };
  }, [activePage, collabOpen, activePublication]);

  // Derived 3D stage progress & exit compression values
  const heroStageProgress = Math.min(1, rawTrackProgress / STAGE_PROGRESS_SHARE);
  const rawReleaseProgress =
    rawTrackProgress <= STAGE_PROGRESS_SHARE
      ? 0
      : (rawTrackProgress - STAGE_PROGRESS_SHARE) / (1 - STAGE_PROGRESS_SHARE);

  const releaseTension = Math.min(1, Math.max(rawReleaseProgress, wheelCharge));
  const easedCompression = Math.pow(releaseTension, 1.85);

  const heroStageIndex = Math.min(
    HERO_SCROLL_STAGES.length - 1,
    Math.round(heroStageProgress * (HERO_SCROLL_STAGES.length - 1))
  );

  // Optional keyboard step navigation through 3D stages
  useEffect(() => {
    if (activePage !== 'home') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (collabOpen || activePublication) return;
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const trackEl = heroTrackRef.current;
      if (!trackEl) return;
      const maxStageScroll =
        Math.max(1, trackEl.offsetHeight - window.innerHeight) * STAGE_PROGRESS_SHARE;
      if (window.scrollY > maxStageScroll + 40) return;

      const nextStage =
        e.key === 'ArrowRight'
          ? Math.min(HERO_SCROLL_STAGES.length - 1, heroStageIndex + 1)
          : Math.max(0, heroStageIndex - 1);
      const targetTop = (nextStage / (HERO_SCROLL_STAGES.length - 1)) * maxStageScroll;
      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePage, collabOpen, activePublication, heroStageIndex]);

  const openInquiryDrawer = (track: CollaborationTrack) => {
    setCollabTrack(track);
    setCollabOpen(true);
  };

  const currentStageText = copy.heroStages[heroStageIndex] ?? copy.heroStages[0];
  const scrollProgressPct =
    ((heroStageProgress * (HERO_SCROLL_STAGES.length - 1) + 1) /
      HERO_SCROLL_STAGES.length) *
    100;

  return (
    <div className="min-h-screen bg-[#f7f5ef] text-[#13231a] flex flex-col">
      {/* Curved Floating Liquid Glass Tab Bar aligned on unified max-w-7xl grid */}
      <header className="fixed top-4 inset-x-0 z-50 pointer-events-none">
        <div className="max-w-7xl mx-auto px-6 sm:px-10">
          <div
            ref={headerPillRef}
            className={`relative pointer-events-auto h-14 px-5 sm:px-6 squircle-bar overflow-hidden flex items-center justify-between gap-6 transition-all duration-300 ${
              isOverLightSurface ? 'liquid-glass-light' : 'liquid-glass-dark'
            }`}
          >
            {/* Subtle Slow-Moving Greenery & Blue Water Light Refraction Layer */}
            <div
              className="pointer-events-none absolute -inset-4 nav-water-refraction"
              aria-hidden="true"
            />

            <button
              ref={brandRef}
              type="button"
              onClick={() => navigateTo('home', 'top')}
              className={`relative font-serif text-xl tracking-tight whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer ${
                navItemDark.brand ? 'text-[#f7f5ef]' : 'text-[#13231a]'
              }`}
            >
              Hydrova
            </button>

            <nav
              className="relative flex items-center gap-5 sm:gap-8 text-xs sm:text-sm font-medium overflow-x-auto"
              aria-label="Primary navigation"
            >
              <button
                ref={overviewRef}
                type="button"
                onClick={() => navigateTo('home', 'top')}
                aria-current={activePage === 'home' ? 'page' : undefined}
                className={`transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer underline-offset-4 ${
                  navItemDark.overview ? 'text-[#f7f5ef]' : 'text-[#13231a]'
                } ${
                  activePage === 'home'
                    ? navItemDark.overview
                      ? 'underline decoration-[#9ec7b4]'
                      : 'underline decoration-[#234e37]'
                    : 'opacity-90 hover:opacity-100 hover:underline'
                }`}
              >
                {copy.nav.overview}
              </button>
              <button
                ref={automationRef}
                type="button"
                onClick={() => navigateTo('home', 'automation')}
                className={`transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer hover:underline underline-offset-4 opacity-90 hover:opacity-100 ${
                  navItemDark.automation ? 'text-[#f7f5ef]' : 'text-[#13231a]'
                }`}
              >
                {copy.nav.whatItRuns}
              </button>
              <button
                ref={pricingRef}
                type="button"
                onClick={() => navigateTo('home', 'pricing')}
                className={`transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer hover:underline underline-offset-4 opacity-90 hover:opacity-100 ${
                  navItemDark.pricing ? 'text-[#f7f5ef]' : 'text-[#13231a]'
                }`}
              >
                {copy.nav.pricing}
              </button>
              <button
                ref={howToRef}
                type="button"
                onClick={() => navigateTo('how-to')}
                aria-current={activePage === 'how-to' ? 'page' : undefined}
                className={`transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer underline-offset-4 ${
                  navItemDark.howto ? 'text-[#f7f5ef]' : 'text-[#13231a]'
                } ${
                  activePage === 'how-to'
                    ? navItemDark.howto
                      ? 'underline decoration-[#9ec7b4]'
                      : 'underline decoration-[#234e37]'
                    : 'opacity-90 hover:opacity-100 hover:underline'
                }`}
              >
                {copy.nav.howTo}
              </button>
            </nav>

            <div className="relative shrink-0">
              <button
                ref={ctaRef}
                type="button"
                onClick={() => openInquiryDrawer('Farm AI Deployment & Onboarding')}
                className={`squircle-btn px-4 py-2 text-xs font-semibold transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                  navItemDark.cta
                    ? 'bg-[#f7f5ef] text-[#0d2017] hover:bg-[#efeae0]'
                    : 'bg-[#13231a] text-[#f7f5ef] hover:bg-[#234e37]'
                }`}
              >
                {copy.nav.deployCta}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN ONE-PAGE SCROLLABLE EXPERIENCE */}
      {activePage === 'home' && (
        <>
          <main className="flex-1 bg-[#0d2017]">
            {/* PART 1: VERTICAL SCROLLYTELLING 3D FARM EXPLAINER + FORCEFUL EXIT GATE */}
            <div
              ref={heroTrackRef}
              data-nav-surface="dark"
              className="relative bg-[#0d2017] text-[#f7f5ef]"
              style={{ height: `${HERO_SCROLL_STAGES.length * 64 + 105}vh` }}
            >
              <div
                data-nav-surface="dark"
                className="sticky top-0 h-dvh w-full overflow-hidden select-none will-change-transform origin-center transition-transform duration-75"
                style={{
                  transform: `scale(${1 - easedCompression * 0.06}) translateY(${-easedCompression * 18}px)`,
                }}
              >
                <HeroAquaponicsScene
                  stageIndex={heroStageIndex}
                  scrollProgress={heroStageProgress}
                />

                {/* Left-Top Gradient Scrim for crisp contrast over 3D */}
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#08150f]/88 via-[#0d2017]/28 to-transparent"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-52 bg-gradient-to-b from-[#08150f]/70 to-transparent"
                  aria-hidden="true"
                />

                {/* Top-Left Enlarged Copy Aligned Flush with Unified max-w-7xl Grid */}
                <div className="pointer-events-none absolute top-24 inset-x-0 z-10">
                  <div className="max-w-7xl mx-auto px-6 sm:px-10">
                    <div className="w-[min(470px,86vw)]">
                      <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#a5bcae]">
                        {currentStageText.kicker}
                      </p>
                      <h1 className="mt-2 font-serif text-[clamp(1.8rem,3.2vw,2.75rem)] font-normal tracking-tight text-[#f7f5ef] leading-[1.1]">
                        {currentStageText.headline}
                      </h1>
                      <p className="mt-3 text-sm sm:text-base text-[#e3ece7] leading-relaxed">
                        {currentStageText.description}
                      </p>
                      <p className="mt-2.5 text-xs font-mono text-[#9ec7b4] leading-relaxed">
                        {currentStageText.aiHelp}
                      </p>

                      {/* Understated Quick Links */}
                      <div className="pointer-events-auto mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm font-medium text-[#f7f5ef]">
                        <button
                          type="button"
                          onClick={() => navigateTo('home', 'automation')}
                          className="hover:text-[#a5bcae] underline underline-offset-4 decoration-[#7f9b89]/60 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {copy.heroLinks.whatItRuns}
                        </button>
                        <button
                          type="button"
                          onClick={() => navigateTo('home', 'pricing')}
                          className="hover:text-[#a5bcae] underline underline-offset-4 decoration-[#7f9b89]/60 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {copy.heroLinks.pricing}
                        </button>
                        <button
                          type="button"
                          onClick={() => navigateTo('how-to')}
                          className="hover:text-[#a5bcae] underline underline-offset-4 decoration-[#7f9b89]/60 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {copy.heroLinks.howTo}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quiet Bottom Progress + Forceful Threshold Cue aligned on unified rail */}
                <div className="pointer-events-none absolute bottom-5 inset-x-0 z-10">
                  <div className="max-w-7xl mx-auto px-6 sm:px-10">
                    <div className="pl-16 h-12 flex items-center justify-between gap-4 text-[11px] font-mono text-[#a5bcae]">
                      <span>
                        {releaseTension > 0.08
                          ? releaseTension > 0.72
                            ? copy.heroLinks.enteringPrompt
                            : copy.heroLinks.pushPrompt
                          : copy.heroLinks.scrollPrompt}
                      </span>
                      <span className="tabular-nums">
                        0{heroStageIndex + 1} / 0{HERO_SCROLL_STAGES.length}
                      </span>
                    </div>
                  </div>
                </div>
                <div
                  className="pointer-events-none absolute bottom-0 left-0 right-0 h-[3px] bg-[#a5bcae]/20"
                  aria-hidden="true"
                >
                  <div
                    className="h-full bg-[#a5bcae] transition-[width] duration-100 ease-out"
                    style={{
                      width: `${
                        releaseTension > 0.04
                          ? Math.min(100, releaseTension * 100)
                          : scrollProgressPct
                      }%`,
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
              onRequestDeployment={() =>
                openInquiryDrawer('Farm AI Deployment & Onboarding')
              }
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
              className="bg-[#0d2017] text-[#f7f5ef] border-b border-[#a5bcae]/15"
            >
              <div className="max-w-7xl mx-auto px-6 sm:px-10 pt-24 pb-14 sm:pt-28 sm:pb-16">
                <button
                  type="button"
                  onClick={() => navigateTo('home', 'top')}
                  className="inline-flex items-center gap-2 text-xs font-mono text-[#a5bcae] hover:text-[#f7f5ef] transition-colors mb-6 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Back to main site</span>
                </button>
                <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#a5bcae] mb-2">
                  Hydrova Science &amp; Engineering Archive
                </p>
                <h1 className="font-serif text-3xl sm:text-5xl font-normal tracking-tight leading-[1.1]">
                  Research &amp; Development
                </h1>
                <p className="mt-4 text-base text-[#cddbd2] leading-relaxed max-w-2xl">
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
            <section className="py-20 lg:py-24 bg-[#f7f5ef]">
              <div className="max-w-7xl mx-auto px-6 sm:px-10">
                <div className="squircle-card-lg border border-[#13231a]/12 bg-[#efeae0] p-8 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-8">
                    <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#466151] mb-3">
                      Research Collaboration
                    </p>
                    <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-normal tracking-tight text-[#13231a] leading-[1.15]">
                      Better agricultural systems are built through better research.
                    </h2>
                    <p className="mt-4 text-base text-[#35473c] leading-relaxed max-w-2xl">
                      We welcome collaboration across controlled-environment biology, sensor
                      engineering, artificial intelligence, and agricultural science.
                    </p>
                  </div>
                  <div className="lg:col-span-4 lg:flex lg:justify-end">
                    <button
                      type="button"
                      onClick={() => openInquiryDrawer('Institutional & University Research')}
                      className="inline-flex items-center gap-2 squircle-btn bg-[#13231a] px-6 py-3.5 text-sm font-semibold text-[#f7f5ef] hover:bg-[#234e37] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
              className="bg-[#0d2017] text-[#f7f5ef] border-b border-[#a5bcae]/15"
            >
              <div className="max-w-7xl mx-auto px-6 sm:px-10 pt-24 pb-8">
                <button
                  type="button"
                  onClick={() => navigateTo('home', 'top')}
                  className="inline-flex items-center gap-2 text-xs font-mono text-[#a5bcae] hover:text-[#f7f5ef] transition-colors cursor-pointer"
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
              className="bg-[#0d2017] text-[#f7f5ef] border-b border-[#a5bcae]/15"
            >
              <div className="max-w-7xl mx-auto px-6 sm:px-10 pt-24 pb-8">
                <button
                  type="button"
                  onClick={() => navigateTo('home', 'top')}
                  className="inline-flex items-center gap-2 text-xs font-mono text-[#a5bcae] hover:text-[#f7f5ef] transition-colors cursor-pointer"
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
