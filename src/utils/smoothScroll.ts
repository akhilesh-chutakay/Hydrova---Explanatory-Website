let activeAnimationFrame: number | null = null;
let cancelCurrentAnimation: (() => void) | null = null;

function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

export function cancelSmoothScroll(): void {
  if (activeAnimationFrame !== null) {
    window.cancelAnimationFrame(activeAnimationFrame);
    activeAnimationFrame = null;
  }
  if (cancelCurrentAnimation) {
    const cleanup = cancelCurrentAnimation;
    cancelCurrentAnimation = null;
    cleanup();
  }
}

export function isSmoothScrollActive(): boolean {
  return activeAnimationFrame !== null;
}

export function smoothScrollToY(
  targetY: number,
  durationMs = 620,
  onComplete?: () => void,
  easing: 'inOut' | 'out' = 'inOut'
): void {
  if (typeof window === 'undefined') return;

  cancelSmoothScroll();

  const clampedTarget = Math.max(
    0,
    Math.min(
      targetY,
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
    )
  );
  const startY = window.scrollY;
  const distance = clampedTarget - startY;

  if (
    Math.abs(distance) < 1.5 ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    window.scrollTo(0, clampedTarget);
    onComplete?.();
    return;
  }

  const adaptiveDuration = Math.max(
    300,
    Math.min(760, Math.round(durationMs * Math.min(1.12, Math.max(0.55, Math.abs(distance) / 480))))
  );
  const startTime = performance.now();
  let finished = false;

  const interrupt = () => {
    if (finished) return;
    finished = true;
    cleanupListeners();
    if (activeAnimationFrame !== null) {
      window.cancelAnimationFrame(activeAnimationFrame);
      activeAnimationFrame = null;
    }
    cancelCurrentAnimation = null;
    onComplete?.();
  };

  const onOpposingWheel = (e: WheelEvent) => {
    // Only yield if user intentionally scrolls in the opposite direction or strongly accelerates past
    if (
      (distance > 0 && e.deltaY < -10) ||
      (distance < 0 && e.deltaY > 10) ||
      Math.abs(e.deltaY) > 70
    ) {
      interrupt();
    }
  };

  const cleanupListeners = () => {
    window.removeEventListener('pointerdown', interrupt);
    window.removeEventListener('touchstart', interrupt);
    window.removeEventListener('wheel', onOpposingWheel);
  };

  window.addEventListener('pointerdown', interrupt, { passive: true });
  window.addEventListener('touchstart', interrupt, { passive: true });
  window.addEventListener('wheel', onOpposingWheel, { passive: true });
  cancelCurrentAnimation = cleanupListeners;

  const step = (now: number) => {
    if (finished) return;
    const elapsed = now - startTime;
    const rawT = Math.min(1, elapsed / adaptiveDuration);
    const easedT = easing === 'out' ? easeOutQuart(rawT) : easeInOutQuart(rawT);

    window.scrollTo(0, startY + distance * easedT);

    if (rawT < 1) {
      activeAnimationFrame = window.requestAnimationFrame(step);
    } else {
      finished = true;
      activeAnimationFrame = null;
      cancelCurrentAnimation = null;
      cleanupListeners();
      onComplete?.();
    }
  };

  activeAnimationFrame = window.requestAnimationFrame(step);
}
