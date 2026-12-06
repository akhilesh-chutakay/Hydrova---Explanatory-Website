import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type MouseEvent,
  type PointerEvent,
} from 'react';
import { MiniPlantPot3D } from './MiniPlantPot3D';

interface DeployAiWaterButtonProps {
  label: string;
  isOverDarkBg: boolean;
  onTriggerOpen: () => void;
}

interface WaterDroplet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  maxLife: number;
}

interface SplashRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.trim().replace('#', '');
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  const num = parseInt(clean.slice(0, 6), 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export const DeployAiWaterButton = forwardRef<HTMLButtonElement, DeployAiWaterButtonProps>(
  function DeployAiWaterButton({ label, isOverDarkBg, onTriggerOpen }, forwardedRef) {
    const buttonRef = useRef<HTMLButtonElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const openTimerRef = useRef<number | null>(null);
    const isOverDarkRef = useRef(isOverDarkBg);

    useEffect(() => {
      isOverDarkRef.current = isOverDarkBg;
    }, [isOverDarkBg]);

    useImperativeHandle(forwardedRef, () => buttonRef.current as HTMLButtonElement);

    const pointerRef = useRef({
      active: false,
      x: 0.5,
      y: 0.5,
      targetStrength: 0,
      strength: 0,
      smoothX: 0.5,
      smoothY: 0.5,
    });
    const dropletsRef = useRef<WaterDroplet[]>([]);
    const ripplesRef = useRef<SplashRipple[]>([]);
    const surgeRef = useRef(0);

    useEffect(() => {
      const canvas = canvasRef.current;
      const btn = buttonRef.current;
      if (!canvas || !btn) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const styles = getComputedStyle(document.documentElement);
      const green900 = hexToRgb(styles.getPropertyValue('--green-900') || '#0F3D33');
      const green700 = hexToRgb(styles.getPropertyValue('--green-700') || '#1E5E4E');
      const green600 = hexToRgb(styles.getPropertyValue('--green-600') || '#0F5E4A');
      const gold = hexToRgb(styles.getPropertyValue('--accent-gold') || '#C9A24B');
      const cream = hexToRgb(styles.getPropertyValue('--cream') || '#F1EDE2');
      const aquaVivid: [number, number, number] = [25, 174, 255];
      const cyanHighlight: [number, number, number] = [56, 214, 255];
      const deepAqua: [number, number, number] = [10, 122, 194];

      const rgbaStr = (rgb: [number, number, number], a: number) =>
        `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a})`;

      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      let width = 0;
      let height = 0;
      let dpr = 1;

      const syncSize = () => {
        const rect = btn.getBoundingClientRect();
        dpr = Math.min(2, window.devicePixelRatio || 1);
        width = Math.max(1, Math.round(rect.width));
        height = Math.max(1, Math.round(rect.height));
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      syncSize();
      const resizeObserver = new ResizeObserver(syncSize);
      resizeObserver.observe(btn);

      const streamNodes = Array.from({ length: 26 }, (_, i) => ({
        x: ((i + 0.5) / 26) * Math.max(80, width),
        y: ((i * 37) % 100) / 100,
        speed: 0.26 + (i % 5) * 0.06,
        size: 1.15 + (i % 3) * 0.45,
        phase: i * 0.7,
        dispX: 0,
        dispY: 0,
      }));

      let rafId = 0;
      let t = 0;
      let lastTime = performance.now();

      const drawFrame = (now: number) => {
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        if (!reducedMotion) {
          t += dt;
        }

        const ptr = pointerRef.current;
        ptr.strength += (ptr.targetStrength - ptr.strength) * Math.min(1, dt * 10);
        ptr.smoothX += (ptr.x - ptr.smoothX) * Math.min(1, dt * 14);
        ptr.smoothY += (ptr.y - ptr.smoothY) * Math.min(1, dt * 14);
        surgeRef.current *= Math.pow(0.04, dt);

        const mx = ptr.smoothX * width;
        const my = ptr.smoothY * height;
        const overDarkMain = isOverDarkRef.current; // true => button base bg is cream/white; false => button base bg is green

        ctx.clearRect(0, 0, width, height);

        // Translucent flowing water waves over adaptive white(cream) or green base bg
        const bands = overDarkMain
          ? [
              { yFrac: 0.36, amp: 3.0, freq: 0.075, speed: 1.65, color: aquaVivid, alpha: 0.22 },
              { yFrac: 0.58, amp: 2.5, freq: 0.095, speed: -1.15, color: deepAqua, alpha: 0.16 },
              { yFrac: 0.74, amp: 2.1, freq: 0.11, speed: 2.1, color: cyanHighlight, alpha: 0.2 },
              { yFrac: 0.46, amp: 1.7, freq: 0.13, speed: 1.4, color: green700, alpha: 0.08 },
            ]
          : [
              { yFrac: 0.36, amp: 3.0, freq: 0.075, speed: 1.65, color: aquaVivid, alpha: 0.28 },
              { yFrac: 0.58, amp: 2.5, freq: 0.095, speed: -1.15, color: green600, alpha: 0.32 },
              { yFrac: 0.74, amp: 2.1, freq: 0.11, speed: 2.1, color: cyanHighlight, alpha: 0.22 },
              { yFrac: 0.46, amp: 1.7, freq: 0.13, speed: 1.4, color: cream, alpha: 0.1 },
            ];

        for (const band of bands) {
          ctx.beginPath();
          const steps = 32;
          for (let s = 0; s <= steps; s++) {
            const px = (s / steps) * width;
            let py =
              band.yFrac * height +
              Math.sin(px * band.freq + t * band.speed) * band.amp +
              Math.cos(px * band.freq * 0.55 - t * 1.1) * (band.amp * 0.45);

            // Hover repulsion: push water wave smoothly away from the mouse
            if (ptr.strength > 0.01) {
              const dx = px - mx;
              const dy = py - my;
              const dist = Math.hypot(dx, dy);
              const radius = 34;
              if (dist < radius) {
                const falloff = (1 - dist / radius) * ptr.strength;
                const pushDir = dy >= 0 ? 1 : -1;
                py += pushDir * falloff * 10;
              }
            }

            // Click splash radial wave displacement
            for (const r of ripplesRef.current) {
              const dist = Math.hypot(px - r.x, py - r.y);
              const bandDist = Math.abs(dist - r.radius);
              if (bandDist < 12) {
                const wave = Math.sin((1 - bandDist / 12) * Math.PI) * r.alpha * 5.5;
                py += (py >= r.y ? 1 : -1) * wave;
              }
            }

            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.lineTo(width, height + 6);
          ctx.lineTo(0, height + 6);
          ctx.closePath();
          ctx.fillStyle = rgbaStr(band.color, band.alpha);
          ctx.fill();
        }

        // Mouse repulsion void + displaced water crest ring around pointer
        if (ptr.strength > 0.015) {
          const voidGrad = ctx.createRadialGradient(mx, my, 1, mx, my, 32);
          if (overDarkMain) {
            voidGrad.addColorStop(0, rgbaStr(cream, 0.42 * ptr.strength));
            voidGrad.addColorStop(0.55, rgbaStr(aquaVivid, 0.16 * ptr.strength));
            voidGrad.addColorStop(0.82, rgbaStr(deepAqua, 0.24 * ptr.strength));
            voidGrad.addColorStop(1, rgbaStr(aquaVivid, 0));
          } else {
            voidGrad.addColorStop(0, rgbaStr(green900, 0.44 * ptr.strength));
            voidGrad.addColorStop(0.55, rgbaStr(aquaVivid, 0.18 * ptr.strength));
            voidGrad.addColorStop(0.82, rgbaStr(cyanHighlight, 0.26 * ptr.strength));
            voidGrad.addColorStop(1, rgbaStr(cyanHighlight, 0));
          }
          ctx.fillStyle = voidGrad;
          ctx.fillRect(0, 0, width, height);
        }

        // Flowing micro-currents pushed away from mouse
        for (const node of streamNodes) {
          node.x += node.speed * (1 + surgeRef.current * 2.2) * (dt * 60);
          if (node.x > width + 8) node.x = -8;

          const baseY = node.y * height + Math.sin(t * 2.0 + node.phase) * 2.2;

          let targetDispX = 0;
          let targetDispY = 0;
          if (ptr.strength > 0.01) {
            const dx = node.x - mx;
            const dy = baseY - my;
            const dist = Math.max(3, Math.hypot(dx, dy));
            const repulseR = 34;
            if (dist < repulseR) {
              const force = ((repulseR - dist) / repulseR) * 14.5 * ptr.strength;
              targetDispX = (dx / dist) * force;
              targetDispY = (dy / dist) * force;
            }
          }

          node.dispX += (targetDispX - node.dispX) * Math.min(1, dt * 12);
          node.dispY += (targetDispY - node.dispY) * Math.min(1, dt * 12);

          const drawX = node.x + node.dispX;
          const drawY = baseY + node.dispY;

          ctx.beginPath();
          ctx.ellipse(drawX, drawY, node.size * 2.4, node.size * 0.55, 0, 0, Math.PI * 2);
          ctx.fillStyle = overDarkMain
            ? rgbaStr(deepAqua, 0.24 + ptr.strength * 0.12)
            : rgbaStr(cyanHighlight, 0.24 + ptr.strength * 0.12);
          ctx.fill();
        }

        // Click splash rings & droplets
        for (let i = ripplesRef.current.length - 1; i >= 0; i--) {
          const r = ripplesRef.current[i];
          r.radius += (r.maxRadius - r.radius) * Math.min(1, dt * 7.5) + dt * 55;
          r.alpha -= dt * 2.15;
          if (r.alpha <= 0.01) {
            ripplesRef.current.splice(i, 1);
            continue;
          }

          ctx.beginPath();
          ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
          ctx.strokeStyle = overDarkMain
            ? rgbaStr(deepAqua, Math.min(0.75, r.alpha * 0.85))
            : rgbaStr(cream, Math.min(0.75, r.alpha * 0.85));
          ctx.lineWidth = 1.65;
          ctx.stroke();

          if (r.radius > 6) {
            ctx.beginPath();
            ctx.arc(r.x, r.y, r.radius * 0.65, 0, Math.PI * 2);
            ctx.strokeStyle = overDarkMain
              ? rgbaStr(aquaVivid, Math.min(0.55, r.alpha * 0.65))
              : rgbaStr(gold, Math.min(0.5, r.alpha * 0.6));
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        for (let i = dropletsRef.current.length - 1; i >= 0; i--) {
          const d = dropletsRef.current[i];
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          d.vy += 170 * dt;
          d.life += dt;
          const alpha = Math.max(0, 1 - d.life / d.maxLife);
          if (alpha <= 0) {
            dropletsRef.current.splice(i, 1);
            continue;
          }
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
          ctx.fillStyle = overDarkMain
            ? rgbaStr(aquaVivid, alpha * 0.9)
            : rgbaStr(cream, alpha * 0.9);
          ctx.fill();
        }

        if (!reducedMotion) {
          rafId = window.requestAnimationFrame(drawFrame);
        }
      };

      rafId = window.requestAnimationFrame(drawFrame);

      return () => {
        resizeObserver.disconnect();
        if (rafId) window.cancelAnimationFrame(rafId);
        if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
      };
    }, []);

    const updatePointer = (e: PointerEvent<HTMLButtonElement>, active: boolean) => {
      const btn = buttonRef.current;
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerRef.current.x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      pointerRef.current.y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      pointerRef.current.active = active;
      pointerRef.current.targetStrength = active ? 1 : 0;
    };

    const spawnSplash = (clientX: number, clientY: number) => {
      const btn = buttonRef.current;
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      const sx =
        clientX > 0 && rect.width > 0
          ? Math.max(4, Math.min(rect.width - 4, clientX - rect.left))
          : rect.width * 0.5;
      const sy =
        clientY > 0 && rect.height > 0
          ? Math.max(4, Math.min(rect.height - 4, clientY - rect.top))
          : rect.height * 0.5;

      surgeRef.current = 1;
      ripplesRef.current.push(
        { x: sx, y: sy, radius: 2, maxRadius: rect.width * 0.85, alpha: 0.95 },
        { x: sx, y: sy, radius: 0, maxRadius: rect.width * 0.58, alpha: 0.7 }
      );

      for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2 + (i % 2) * 0.25;
        const speed = 38 + (i % 4) * 22;
        dropletsRef.current.push({
          x: sx,
          y: sy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed * 0.65 - 24,
          radius: 1.1 + (i % 3) * 0.45,
          life: 0,
          maxLife: 0.42 + (i % 3) * 0.08,
        });
      }
    };

    const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
      spawnSplash(e.clientX, e.clientY);
      if (openTimerRef.current) {
        window.clearTimeout(openTimerRef.current);
      }
      openTimerRef.current = window.setTimeout(() => {
        openTimerRef.current = null;
        onTriggerOpen();
      }, 220);
    };

    // Base button bg flips inversely against the main background behind it:
    // dark/green main bg -> white(cream) button bg with ink text; light/white main bg -> green button bg with cream text
    const adaptiveBaseClass = isOverDarkBg
      ? 'bg-[var(--cream)] text-[var(--ink)]'
      : 'bg-[var(--green-900)] text-[var(--cream)]';

    return (
      <button
        ref={buttonRef}
        type="button"
        onPointerEnter={(e) => updatePointer(e, true)}
        onPointerMove={(e) => updatePointer(e, true)}
        onPointerLeave={(e) => updatePointer(e, false)}
        onClick={handleClick}
        className={`group relative overflow-hidden squircle-btn border-0 hover:-translate-y-[1px] active:scale-[0.98] px-4 py-2 text-xs font-semibold transition-transform duration-200 whitespace-nowrap shrink-0 cursor-pointer ${adaptiveBaseClass}`}
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full z-0"
        />
        <MiniPlantPot3D />
        <span className="relative z-10">{label}</span>
      </button>
    );
  }
);
