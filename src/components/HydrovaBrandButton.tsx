import {
  forwardRef,
  useEffect,
  useRef,
  type MutableRefObject,
} from 'react';

interface HydrovaTabAquascapeProps {
  headerRef: MutableRefObject<HTMLDivElement | null>;
  isOverDarkBg: boolean;
}

interface HydrovaBrandButtonProps {
  isOverDarkBg: boolean;
  onClick: () => void;
}

interface DropParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface LeafStrand {
  anchorX: number;
  length: number;
  width: number;
  baseTilt: number;
  freq1: number;
  freq2: number;
  freq3: number;
  phase: number;
  shade: number;
}

// Strong opaque hanging leaves sprouting down from the top edge directly behind/above "Hydrova"
const LEAF_STRANDS: LeafStrand[] = [
  { anchorX: 22, length: 16.5, width: 3.6, baseTilt: -0.24, freq1: 1.7, freq2: 3.9, freq3: 6.4, phase: 0.2, shade: 0.2 },
  { anchorX: 33, length: 20.5, width: 4.0, baseTilt: 0.14, freq1: 2.1, freq2: 4.3, freq3: 7.1, phase: 1.4, shade: 0.7 },
  { anchorX: 45, length: 14.5, width: 3.2, baseTilt: -0.1, freq1: 1.5, freq2: 3.4, freq3: 5.8, phase: 2.7, shade: 0.4 },
  { anchorX: 58, length: 19.5, width: 3.8, baseTilt: 0.18, freq1: 1.9, freq2: 4.7, freq3: 6.9, phase: 3.9, shade: 0.9 },
  { anchorX: 71, length: 18.0, width: 3.6, baseTilt: -0.16, freq1: 2.3, freq2: 3.6, freq3: 7.4, phase: 4.8, shade: 0.3 },
  { anchorX: 83, length: 21.0, width: 4.1, baseTilt: 0.24, freq1: 1.6, freq2: 4.1, freq3: 6.2, phase: 5.5, shade: 0.65 },
  { anchorX: 95, length: 15.0, width: 3.3, baseTilt: -0.12, freq1: 2.0, freq2: 3.8, freq3: 6.7, phase: 0.9, shade: 0.5 },
];

export function HydrovaTabAquascape({ headerRef, isOverDarkBg }: HydrovaTabAquascapeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isOverDarkRef = useRef(isOverDarkBg);

  useEffect(() => {
    isOverDarkRef.current = isOverDarkBg;
  }, [isOverDarkBg]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const header = headerRef.current;
    if (!canvas || !header) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 270;
    let height = 56;

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = Math.max(220, Math.round(rect.width));
      height = Math.max(48, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(canvas);

    const hoverState = {
      x: 60,
      smoothX: 60,
      intensity: 0,
      targetIntensity: 0,
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = header.getBoundingClientRect();
      const localX = e.clientX - rect.left;
      if (localX >= 0 && localX <= width + 20) {
        hoverState.x = Math.max(0, Math.min(width, localX));
        hoverState.targetIntensity = 1;
      } else {
        hoverState.targetIntensity = 0;
      }
    };

    const onPointerLeave = () => {
      hoverState.targetIntensity = 0;
    };

    header.addEventListener('pointermove', onPointerMove);
    header.addEventListener('pointerleave', onPointerLeave);

    const droplets: DropParticle[] = [];
    let rafId = 0;
    let prevTime = performance.now();
    let simTime = 0;
    let fishPhase = 0;
    let wasJumping = false;
    let jumpSplashEntryDone = false;

    const spawnSplash = (sx: number, sy: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI * 0.84 + (i / Math.max(1, count - 1)) * Math.PI * 0.68;
        const speed = 26 + ((i * 21) % 20);
        droplets.push({
          x: sx,
          y: sy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 11,
          life: 0,
          maxLife: 0.45 + (i % 3) * 0.08,
        });
      }
    };

    // Follows the drawn downward-sloping water contour from behind Hydrova toward the bottom-right fade tail
    const getBaseTrackY = (px: number) => {
      const u = Math.max(0, Math.min(1, px / width));
      if (u <= 0.36) {
        // Behind "Hydrova": starts near mid-bar (~27px) and dips gently to ~31px
        const t = u / 0.36;
        return 27 + t * t * 4;
      }
      // Past "Hydrova" (x ~ 97px -> 270px): descends diagonally along the drawn track down to bottom edge (56px)
      const t = (u - 0.36) / 0.64;
      const smooth = t * 0.72 + t * t * 0.28;
      return 31 + smooth * (height - 30.5);
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;

      hoverState.intensity += (hoverState.targetIntensity - hoverState.intensity) * Math.min(1, dt * 8);
      hoverState.smoothX += (hoverState.x - hoverState.smoothX) * Math.min(1, dt * 10);

      if (!reducedMotion) {
        simTime += dt;
        fishPhase += dt * (1 + hoverState.intensity * 0.65);
      }

      const darkBg = isOverDarkRef.current;
      ctx.clearRect(0, 0, width, height);

      const getWaveY = (px: number) => {
        const u = Math.max(0, Math.min(1, px / width));
        const waveAmpScale = u < 0.88 ? 1 : Math.max(0.2, (1 - u) / 0.12);
        const flow =
          (Math.sin(px * 0.095 - simTime * 2.6) * 2.1 +
            Math.cos(px * 0.058 + simTime * 1.8) * 1.15 +
            Math.sin(px * 0.16 - simTime * 3.9) * 0.5) *
          waveAmpScale;

        let hoverDip = 0;
        if (hoverState.intensity > 0.01) {
          const dist = (px - hoverState.smoothX) / 34;
          hoverDip =
            Math.exp(-dist * dist) *
            Math.sin(dist * 3.1 - simTime * 7.8) *
            3.4 *
            hoverState.intensity;
        }
        return Math.min(height, getBaseTrackY(px) + flow + hoverDip);
      };

      // 1) Top plants hanging from the upper edge — strong crisp opacity (no horizontal fade)
      for (let i = 0; i < LEAF_STRANDS.length; i++) {
        const leaf = LEAF_STRANDS[i];
        const ax = leaf.anchorX;

        const windRaw =
          Math.sin(simTime * leaf.freq1 + leaf.phase) * 0.56 +
          Math.sin(simTime * leaf.freq2 + leaf.phase * 1.7) * 0.34 +
          Math.cos(simTime * leaf.freq3 + leaf.phase * 0.6) * 0.2;

        let hoverPush = 0;
        if (hoverState.intensity > 0.01) {
          const dx = ax - hoverState.smoothX;
          const norm = Math.max(-1, Math.min(1, dx / 52));
          hoverPush =
            (norm >= 0 ? 1 : -1) *
            (1 - Math.abs(norm) * 0.45) *
            0.46 *
            hoverState.intensity;
        }

        const swayAngle = leaf.baseTilt + windRaw * (0.5 + hoverState.intensity * 0.28) + hoverPush;
        const tipX = ax + Math.sin(swayAngle) * leaf.length;
        const tipY = Math.cos(swayAngle * 0.55) * leaf.length;
        const ctrlX = ax + Math.sin(swayAngle * 0.45) * (leaf.length * 0.56);
        const ctrlY = leaf.length * 0.52;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(ax - leaf.width * 0.5, 0);
        ctx.quadraticCurveTo(ctrlX - leaf.width * 0.45, ctrlY, tipX, tipY);
        ctx.quadraticCurveTo(ctrlX + leaf.width * 0.45, ctrlY, ax + leaf.width * 0.5, 0);
        ctx.closePath();

        const leafGrad = ctx.createLinearGradient(ax, 0, tipX, tipY);
        if (darkBg) {
          leafGrad.addColorStop(
            0,
            leaf.shade > 0.5 ? 'rgba(34, 152, 108, 0.96)' : 'rgba(22, 122, 88, 0.98)'
          );
          leafGrad.addColorStop(1, 'rgba(72, 204, 142, 0.94)');
        } else {
          leafGrad.addColorStop(
            0,
            leaf.shade > 0.5 ? 'rgba(15, 104, 78, 0.96)' : 'rgba(26, 124, 92, 0.98)'
          );
          leafGrad.addColorStop(1, 'rgba(46, 162, 112, 0.94)');
        }
        ctx.fillStyle = leafGrad;
        ctx.fill();
        ctx.restore();
      }

      // 2) Tiny half-submerged fish gliding smoothly under/behind "Hydrova" and jumping every 10s — strong opacity
      const glideCycle = (fishPhase * 0.14) % 1;
      const fishX = 28 + 64 * (0.5 - 0.5 * Math.cos(glideCycle * Math.PI * 2));
      const fishDir = Math.sin(glideCycle * Math.PI * 2) >= 0 ? 1 : -1;

      const jumpClock = (simTime + 7.5) % 10;
      const jumpDur = 0.94;
      const isJumping = !reducedMotion && jumpClock < jumpDur;
      let jumpOffset = 0;
      let fishTilt = fishDir * Math.sin(fishPhase * 2.8) * 0.08;

      if (isJumping) {
        const u = jumpClock / jumpDur;
        jumpOffset = Math.sin(u * Math.PI) * 17.5;
        fishTilt = -Math.cos(u * Math.PI) * 0.58;
        if (!wasJumping) {
          spawnSplash(fishX, getWaveY(fishX), 6);
          jumpSplashEntryDone = false;
        }
        if (u > 0.84 && !jumpSplashEntryDone) {
          spawnSplash(fishX, getWaveY(fishX), 6);
          jumpSplashEntryDone = true;
        }
      }
      wasJumping = isJumping;

      const surfaceYAtFish = getWaveY(fishX);
      const fishY = surfaceYAtFish + 2.2 - jumpOffset;

      ctx.save();
      ctx.translate(fishX, fishY);
      ctx.scale(fishDir, 1);
      ctx.rotate(fishTilt);

      // Tail fin
      const tailWag = Math.sin(fishPhase * (isJumping ? 16 : 8)) * 1.6;
      ctx.beginPath();
      ctx.moveTo(-6.6, 0);
      ctx.lineTo(-11.8, -3.4 + tailWag * 0.55);
      ctx.lineTo(-10.5, tailWag * 0.45);
      ctx.lineTo(-11.8, 3.4 + tailWag * 0.55);
      ctx.closePath();
      ctx.fillStyle = 'rgba(138, 224, 255, 0.98)';
      ctx.fill();

      // Dorsal arch fin
      ctx.beginPath();
      ctx.moveTo(-2.2, -3.1);
      ctx.quadraticCurveTo(0.8, -6.5, 3.4, -2.8);
      ctx.closePath();
      ctx.fillStyle = 'rgba(208, 168, 78, 0.98)';
      ctx.fill();

      // Streamlined tiny fish body — strong solid luminance
      const bodyGrad = ctx.createLinearGradient(-7, -4, 7.5, 4);
      bodyGrad.addColorStop(0, '#5AD2FF');
      bodyGrad.addColorStop(0.55, '#9EE8FF');
      bodyGrad.addColorStop(1, '#D1A94E');
      ctx.beginPath();
      ctx.ellipse(0, 0, 7.4, 3.7, 0, 0, Math.PI * 2);
      ctx.fillStyle = bodyGrad;
      ctx.fill();

      // Crisp eye dot
      ctx.beginPath();
      ctx.arc(3.9, -0.8, 0.95, 0, Math.PI * 2);
      ctx.fillStyle = '#0B1F1A';
      ctx.fill();
      ctx.restore();

      // 3) Sloping flowing water track: strong opacity on the left under Hydrova, fading smoothly toward the right tail
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let px = 0; px <= width; px += 3) {
        ctx.lineTo(px, getWaveY(px));
      }
      ctx.lineTo(width, height);
      ctx.closePath();

      // Horizontal gradient controls strong-left -> fade-right opacity along the water track
      const waterGrad = ctx.createLinearGradient(0, 0, width, 0);
      if (darkBg) {
        waterGrad.addColorStop(0, 'rgba(0, 134, 255, 0.78)');
        waterGrad.addColorStop(0.36, 'rgba(0, 122, 248, 0.74)');
        waterGrad.addColorStop(0.68, 'rgba(0, 108, 232, 0.36)');
        waterGrad.addColorStop(0.96, 'rgba(0, 96, 218, 0)');
      } else {
        waterGrad.addColorStop(0, 'rgba(0, 128, 255, 0.72)');
        waterGrad.addColorStop(0.36, 'rgba(0, 118, 242, 0.68)');
        waterGrad.addColorStop(0.68, 'rgba(0, 104, 226, 0.32)');
        waterGrad.addColorStop(0.96, 'rgba(0, 92, 212, 0)');
      }
      ctx.fillStyle = waterGrad;
      ctx.fill();

      // Bright surface wave crest that also fades cleanly toward the right end
      ctx.beginPath();
      for (let px = 0; px <= width; px += 3) {
        const py = getWaveY(px);
        if (px === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      const crestGrad = ctx.createLinearGradient(0, 0, width, 0);
      const crestBoost = hoverState.intensity * 0.14;
      if (darkBg) {
        crestGrad.addColorStop(0, `rgba(128, 224, 255, ${Math.min(1, 0.88 + crestBoost)})`);
        crestGrad.addColorStop(0.38, `rgba(92, 208, 255, ${Math.min(1, 0.84 + crestBoost)})`);
        crestGrad.addColorStop(0.72, 'rgba(56, 188, 255, 0.38)');
        crestGrad.addColorStop(0.97, 'rgba(56, 188, 255, 0)');
      } else {
        crestGrad.addColorStop(0, `rgba(0, 118, 248, ${Math.min(1, 0.86 + crestBoost)})`);
        crestGrad.addColorStop(0.38, `rgba(0, 110, 242, ${Math.min(1, 0.8 + crestBoost)})`);
        crestGrad.addColorStop(0.72, 'rgba(0, 100, 228, 0.35)');
        crestGrad.addColorStop(0.97, 'rgba(0, 96, 218, 0)');
      }
      ctx.strokeStyle = crestGrad;
      ctx.lineWidth = 1.65;
      ctx.stroke();

      // 4) Splash droplets
      for (let i = droplets.length - 1; i >= 0; i--) {
        const p = droplets[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          droplets.splice(i, 1);
          continue;
        }
        p.vy += 125 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const alpha = 1 - p.life / p.maxLife;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.25, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(148, 232, 255, ${alpha * 0.96})`;
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      header.removeEventListener('pointermove', onPointerMove);
      header.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [headerRef]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute left-0 inset-y-0 w-[265px] sm:w-[290px] z-0"
      aria-hidden="true"
    />
  );
}

export const HydrovaBrandButton = forwardRef<HTMLButtonElement, HydrovaBrandButtonProps>(
  function HydrovaBrandButton({ isOverDarkBg, onClick }, forwardedRef) {
    return (
      <button
        ref={forwardedRef}
        type="button"
        onClick={onClick}
        className={`relative z-10 inline-flex items-center justify-center py-1 px-1.5 -mx-1.5 font-serif text-xl tracking-tight whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
          isOverDarkBg ? 'text-[var(--cream)]' : 'text-[var(--ink)]'
        }`}
      >
        {/* Minimal gently fading blur directly behind Hydrova text */}
        <span
          className="pointer-events-none absolute -inset-x-2 -inset-y-1 z-0"
          aria-hidden="true"
          style={{
            backdropFilter: 'blur(2px)',
            WebkitBackdropFilter: 'blur(2px)',
            maskImage:
              'radial-gradient(ellipse 76% 68% at 50% 50%, rgba(0,0,0,0.88) 18%, rgba(0,0,0,0.4) 52%, transparent 92%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 76% 68% at 50% 50%, rgba(0,0,0,0.88) 18%, rgba(0,0,0,0.4) 52%, transparent 92%)',
          }}
        />
        <span className="relative z-10">Hydrova</span>
      </button>
    );
  }
);
