let activeAnimationFrame: number | null = null;
let cancelCurrentAnimation: (() => void) | null = null;

function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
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

export function smoothScrollToY(
  targetY: number,
  durationMs = 720,
  onComplete?: () => void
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
    window.scrollTo({ top: clampedTarget, behavior: 'auto' });
    onComplete?.();
    return;
  }

  const adaptiveDuration = Math.max(
    360,
    Math.min(920, Math.round(durationMs * Math.min(1.2, Math.max(0.65, Math.abs(distance) / 550))))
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

  const cleanupListeners = () => {
    window.removeEventListener('pointerdown', interrupt);
    window.removeEventListener('touchstart', interrupt);
  };

  window.addEventListener('pointerdown', interrupt, { passive: true });
  window.addEventListener('touchstart', interrupt, { passive: true });
  cancelCurrentAnimation = cleanupListeners;

  const step = (now: number) => {
    if (finished) return;
    const elapsed = now - startTime;
    const rawT = Math.min(1, elapsed / adaptiveDuration);
    const easedT = easeInOutQuart(rawT);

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
