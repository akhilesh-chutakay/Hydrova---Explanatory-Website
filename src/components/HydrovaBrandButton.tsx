import {
  forwardRef,
  useEffect,
  useRef,
  type MutableRefObject,
} from 'react';

interface HydrovaTabAquascapeProps {
  headerRef: MutableRefObject<HTMLDivElement | null>;
  brandRef: MutableRefObject<HTMLButtonElement | null>;
  isOverDarkBg: boolean;
}

interface HydrovaBrandButtonProps {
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

interface BubbleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  maxLife: number;
}

interface SurfaceRipple {
  x: number;
  y: number;
  rx: number;
  maxRx: number;
  alpha: number;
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

interface FishSpec {
  rx: number;
  ry: number;
  minXRatio: number;
  maxXRatio: number;
  speed: number;
  phaseOffset: number;
  depthRatio: number;
  jumpOffsetSec: number;
  jumpDur: number;
  jumpHeight: number;
  bodyStops: [string, string, string];
  finColor: string;
  tailColor: string;
  stripeColor: string;
}

// Strong opaque hanging leaves sprouting down from the top edge directly behind/above "Hydrova"
const LEAF_STRANDS: LeafStrand[] = [
  { anchorX: 20, length: 16.5, width: 3.6, baseTilt: -0.24, freq1: 1.7, freq2: 3.9, freq3: 6.4, phase: 0.2, shade: 0.2 },
  { anchorX: 32, length: 20.5, width: 4.0, baseTilt: 0.14, freq1: 2.1, freq2: 4.3, freq3: 7.1, phase: 1.4, shade: 0.7 },
  { anchorX: 44, length: 14.5, width: 3.2, baseTilt: -0.1, freq1: 1.5, freq2: 3.4, freq3: 5.8, phase: 2.7, shade: 0.4 },
  { anchorX: 57, length: 19.5, width: 3.8, baseTilt: 0.18, freq1: 1.9, freq2: 4.7, freq3: 6.9, phase: 3.9, shade: 0.9 },
  { anchorX: 70, length: 18.0, width: 3.6, baseTilt: -0.16, freq1: 2.3, freq2: 3.6, freq3: 7.4, phase: 4.8, shade: 0.3 },
  { anchorX: 83, length: 21.0, width: 4.1, baseTilt: 0.24, freq1: 1.6, freq2: 4.1, freq3: 6.2, phase: 5.5, shade: 0.65 },
  { anchorX: 96, length: 15.0, width: 3.3, baseTilt: -0.12, freq1: 2.0, freq2: 3.8, freq3: 6.7, phase: 0.9, shade: 0.5 },
];

const FISH_COHORT: FishSpec[] = [
  // Larger vibrant Koi-Gold / Coral hero fish swimming all across the water & leaping every 10s
  {
    rx: 11.4,
    ry: 5.5,
    minXRatio: 0.08,
    maxXRatio: 0.82,
    speed: 0.095,
    phaseOffset: 0.0,
    depthRatio: 0.36,
    jumpOffsetSec: 7.4,
    jumpDur: 1.04,
    jumpHeight: 21.0,
    bodyStops: ['#FF6B4A', '#FFB347', '#FFF0C8'],
    finColor: '#FF8E53',
    tailColor: '#FFD166',
    stripeColor: '#FFFFFF',
  },
  // Medium electric-cyan & emerald swimmer weaving opposite across the water and hopping staggered by 5s
  {
    rx: 8.6,
    ry: 4.2,
    minXRatio: 0.14,
    maxXRatio: 0.88,
    speed: 0.125,
    phaseOffset: 0.46,
    depthRatio: 0.56,
    jumpOffsetSec: 2.4,
    jumpDur: 0.86,
    jumpHeight: 15.5,
    bodyStops: ['#1CE8B5', '#2BD9FF', '#E2F8FF'],
    finColor: '#C9A24B',
    tailColor: '#66E3FF',
    stripeColor: '#FFE082',
  },
  // Playful colorful berry-gold darting fish circling mid/left pockets
  {
    rx: 6.5,
    ry: 3.3,
    minXRatio: 0.06,
    maxXRatio: 0.68,
    speed: 0.175,
    phaseOffset: 0.78,
    depthRatio: 0.72,
    jumpOffsetSec: 5.1,
    jumpDur: 0.78,
    jumpHeight: 13.0,
    bodyStops: ['#FF5CA8', '#FFB84D', '#5AD2FF'],
    finColor: '#FFD166',
    tailColor: '#FF85B8',
    stripeColor: '#FFF5D6',
  },
];

export function HydrovaTabAquascape({
  headerRef,
  brandRef,
  isOverDarkBg,
}: HydrovaTabAquascapeProps) {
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

    const sceneCanvas = document.createElement('canvas');
    const sceneCtx = sceneCanvas.getContext('2d');
    const blurCanvas = document.createElement('canvas');
    const blurCtx = blurCanvas.getContext('2d');
    const maskedBlurCanvas = document.createElement('canvas');
    const maskedBlurCtx = maskedBlurCanvas.getContext('2d');
    if (!sceneCtx || !blurCtx || !maskedBlurCtx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 280;
    let height = 56;
    let dpr = 1;
    let blurCenterX = 56;
    let blurCenterY = 28;
    let blurRadiusX = 54;
    let blurRadiusY = 24;

    const syncMetrics = () => {
      const cRect = canvas.getBoundingClientRect();
      const bRect = brandRef.current?.getBoundingClientRect();
      if (bRect && bRect.width > 0) {
        // Center directly on the letter 'r' inside "Hydrova" (~47% horizontal, 50% vertical)
        blurCenterX = bRect.left - cRect.left + bRect.width * 0.47;
        blurCenterY = bRect.top - cRect.top + bRect.height * 0.5;
        blurRadiusX = Math.max(46, bRect.width * 0.72);
        blurRadiusY = Math.max(20, bRect.height * 0.86);
      } else {
        blurCenterX = 56;
        blurCenterY = height * 0.5;
        blurRadiusX = 54;
        blurRadiusY = 24;
      }
    };

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      width = Math.max(240, Math.round(rect.width));
      height = Math.max(48, Math.round(rect.height));
      const pw = Math.round(width * dpr);
      const ph = Math.round(height * dpr);
      canvas.width = pw;
      canvas.height = ph;
      sceneCanvas.width = pw;
      sceneCanvas.height = ph;
      blurCanvas.width = pw;
      blurCanvas.height = ph;
      maskedBlurCanvas.width = pw;
      maskedBlurCanvas.height = ph;
      syncMetrics();
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(canvas);
    if (brandRef.current) ro.observe(brandRef.current);

    const hoverState = {
      x: 64,
      smoothX: 64,
      intensity: 0,
      targetIntensity: 0,
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = header.getBoundingClientRect();
      const localX = e.clientX - rect.left;
      if (localX >= 0 && localX <= width + 24) {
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
    const bubbles: BubbleParticle[] = [];
    const ripples: SurfaceRipple[] = [];
    const jumpStates = FISH_COHORT.map(() => ({ wasJumping: false, landingDone: false }));

    let rafId = 0;
    let prevTime = performance.now();
    let simTime = 0;
    let fishPhase = 0;
    let bubbleTimer = 0;
    let nibbleTimer = 0;

    const spawnSplash = (sx: number, sy: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI * 0.84 + (i / Math.max(1, count - 1)) * Math.PI * 0.68;
        const speed = 26 + ((i * 21) % 22);
        droplets.push({
          x: sx,
          y: sy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 12,
          life: 0,
          maxLife: 0.45 + (i % 3) * 0.08,
        });
      }
      ripples.push({
        x: sx,
        y: sy,
        rx: 3,
        maxRx: 18,
        alpha: 0.9,
      });
    };

    // Follows the drawn downward-sloping water contour from behind Hydrova toward the bottom-right fade tail
    const getBaseTrackY = (px: number) => {
      const u = Math.max(0, Math.min(1, px / width));
      if (u <= 0.36) {
        const t = u / 0.36;
        return 26.5 + t * t * 4;
      }
      const t = (u - 0.36) / 0.64;
      const smooth = t * 0.66 + t * t * 0.34;
      return 30.5 + smooth * (height - 30);
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;

      hoverState.intensity += (hoverState.targetIntensity - hoverState.intensity) * Math.min(1, dt * 8);
      hoverState.smoothX += (hoverState.x - hoverState.smoothX) * Math.min(1, dt * 10);

      if (!reducedMotion) {
        simTime += dt;
        fishPhase += dt * (1 + hoverState.intensity * 0.72);
        bubbleTimer += dt;
        nibbleTimer += dt;
      }

      const darkBg = isOverDarkRef.current;
      sceneCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sceneCtx.clearRect(0, 0, width, height);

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
            3.6 *
            hoverState.intensity;
        }
        return Math.min(height, getBaseTrackY(px) + flow + hoverDip);
      };

      // 1) Top plants hanging from the upper edge — strong crisp opacity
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
            0.48 *
            hoverState.intensity;
        }

        const swayAngle = leaf.baseTilt + windRaw * (0.52 + hoverState.intensity * 0.3) + hoverPush;
        const tipX = ax + Math.sin(swayAngle) * leaf.length;
        const tipY = Math.cos(swayAngle * 0.55) * leaf.length;
        const ctrlX = ax + Math.sin(swayAngle * 0.45) * (leaf.length * 0.56);
        const ctrlY = leaf.length * 0.52;

        sceneCtx.save();
        sceneCtx.beginPath();
        sceneCtx.moveTo(ax - leaf.width * 0.5, 0);
        sceneCtx.quadraticCurveTo(ctrlX - leaf.width * 0.45, ctrlY, tipX, tipY);
        sceneCtx.quadraticCurveTo(ctrlX + leaf.width * 0.45, ctrlY, ax + leaf.width * 0.5, 0);
        sceneCtx.closePath();

        const leafGrad = sceneCtx.createLinearGradient(ax, 0, tipX, tipY);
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
        sceneCtx.fillStyle = leafGrad;
        sceneCtx.fill();
        sceneCtx.restore();
      }

      // 2) Vibrant, varied, larger fish moving all throughout the water, diving, nibbling & jumping
      const fishPositions: { x: number; y: number; jumping: boolean }[] = [];

      for (let idx = 0; idx < FISH_COHORT.length; idx++) {
        const f = FISH_COHORT[idx];
        const jState = jumpStates[idx];
        const cycle = (fishPhase * f.speed + f.phaseOffset) % 1;
        // Organic non-linear ping-pong swim with slight playful surge modulation
        const smoothPingPong = 0.5 - 0.5 * Math.cos(cycle * Math.PI * 2 + Math.sin(cycle * Math.PI * 4) * 0.18);
        const fishX = (f.minXRatio + (f.maxXRatio - f.minXRatio) * smoothPingPong) * width;
        const fishDir = Math.sin(cycle * Math.PI * 2 + Math.sin(cycle * Math.PI * 4) * 0.18) >= 0 ? 1 : -1;

        const jumpClock = (simTime + f.jumpOffsetSec) % 10;
        const isJumping = !reducedMotion && jumpClock < f.jumpDur;
        let jumpArcY = 0;
        const bobTilt = fishDir * Math.sin(fishPhase * (2.6 + idx * 0.7) + idx) * 0.12;
        let fishTilt = bobTilt;

        if (isJumping) {
          const u = jumpClock / f.jumpDur;
          jumpArcY = Math.sin(u * Math.PI) * f.jumpHeight;
          fishTilt = -Math.cos(u * Math.PI) * 0.62;
          if (!jState.wasJumping) {
            spawnSplash(fishX, getWaveY(fishX), 6);
            jState.landingDone = false;
          }
          if (u > 0.84 && !jState.landingDone) {
            spawnSplash(fishX, getWaveY(fishX), 5);
            jState.landingDone = true;
          }
        }
        jState.wasJumping = isJumping;

        const surfaceY = getWaveY(fishX);
        const waterThickness = Math.max(4, height - surfaceY);
        const organicDive =
          Math.sin(fishPhase * (1.7 + idx * 0.65) + idx * 1.9) * (waterThickness * 0.28);
        const swimDepth = Math.max(
          1.6,
          Math.min(waterThickness - f.ry * 0.65, waterThickness * f.depthRatio + organicDive)
        );
        const fishY = surfaceY + swimDepth - jumpArcY;

        fishPositions.push({ x: fishX, y: fishY, jumping: isJumping });

        sceneCtx.save();
        sceneCtx.translate(fishX, fishY);
        sceneCtx.scale(fishDir, 1);
        sceneCtx.rotate(fishTilt);

        // Flowing forked tail fin
        const tailWag = Math.sin(fishPhase * (isJumping ? 18 : 9 + idx * 2)) * 2.1;
        sceneCtx.beginPath();
        sceneCtx.moveTo(-f.rx * 0.85, 0);
        sceneCtx.quadraticCurveTo(-f.rx * 1.35, -f.ry * 0.95 + tailWag * 0.5, -f.rx * 1.62, -f.ry * 0.8 + tailWag * 0.65);
        sceneCtx.lineTo(-f.rx * 1.28, tailWag * 0.35);
        sceneCtx.quadraticCurveTo(-f.rx * 1.35, f.ry * 0.95 + tailWag * 0.5, -f.rx * 1.62, f.ry * 0.8 + tailWag * 0.65);
        sceneCtx.closePath();
        sceneCtx.fillStyle = f.tailColor;
        sceneCtx.fill();

        // Dorsal arch fin
        sceneCtx.beginPath();
        sceneCtx.moveTo(-f.rx * 0.28, -f.ry * 0.82);
        sceneCtx.quadraticCurveTo(f.rx * 0.08, -f.ry * 1.65, f.rx * 0.44, -f.ry * 0.72);
        sceneCtx.closePath();
        sceneCtx.fillStyle = f.finColor;
        sceneCtx.fill();

        // Ventral pectoral fin
        sceneCtx.beginPath();
        sceneCtx.moveTo(f.rx * 0.1, f.ry * 0.45);
        sceneCtx.quadraticCurveTo(-f.rx * 0.25, f.ry * 1.25, -f.rx * 0.45, f.ry * 0.65);
        sceneCtx.closePath();
        sceneCtx.fillStyle = f.finColor;
        sceneCtx.fill();

        // Vibrant multi-stop colorful fish body (full strong opacity)
        const bodyGrad = sceneCtx.createLinearGradient(-f.rx, -f.ry, f.rx, f.ry);
        bodyGrad.addColorStop(0, f.bodyStops[0]);
        bodyGrad.addColorStop(0.54, f.bodyStops[1]);
        bodyGrad.addColorStop(1, f.bodyStops[2]);
        sceneCtx.beginPath();
        sceneCtx.ellipse(0, 0, f.rx, f.ry, 0, 0, Math.PI * 2);
        sceneCtx.fillStyle = bodyGrad;
        sceneCtx.fill();

        // Subtle Koi/tropic accent marking along flank
        sceneCtx.beginPath();
        sceneCtx.ellipse(-f.rx * 0.16, -f.ry * 0.12, f.rx * 0.26, f.ry * 0.42, 0.35, 0, Math.PI * 2);
        sceneCtx.fillStyle = f.stripeColor;
        sceneCtx.globalAlpha = 0.55;
        sceneCtx.fill();
        sceneCtx.globalAlpha = 1;

        // Crisp eye with tiny glint
        sceneCtx.beginPath();
        sceneCtx.arc(f.rx * 0.54, -f.ry * 0.22, Math.max(0.85, f.ry * 0.22), 0, Math.PI * 2);
        sceneCtx.fillStyle = '#0B1F1A';
        sceneCtx.fill();
        sceneCtx.beginPath();
        sceneCtx.arc(f.rx * 0.58, -f.ry * 0.28, Math.max(0.35, f.ry * 0.08), 0, Math.PI * 2);
        sceneCtx.fillStyle = '#FFFFFF';
        sceneCtx.fill();

        sceneCtx.restore();
      }

      // Periodically spawn playful underwater oxygen bubbles & gentle surface nibbles
      if (!reducedMotion && bubbleTimer > (hoverState.intensity > 0.2 ? 0.38 : 0.72)) {
        bubbleTimer = 0;
        const host = fishPositions[Math.floor((simTime * 3) % fishPositions.length)];
        if (host && !host.jumping) {
          bubbles.push({
            x: host.x,
            y: host.y,
            vx: (Math.sin(simTime * 11) - 0.2) * 8,
            vy: -14 - (simTime % 6),
            radius: 0.9 + (simTime % 0.9),
            life: 0,
            maxLife: 1.05,
          });
        }
      }
      if (!reducedMotion && nibbleTimer > 3.6) {
        nibbleTimer = 0;
        const nibbler = fishPositions[1] ?? fishPositions[0];
        if (nibbler && !nibbler.jumping) {
          ripples.push({
            x: nibbler.x,
            y: getWaveY(nibbler.x),
            rx: 2,
            maxRx: 14,
            alpha: 0.75,
          });
        }
      }

      // 3) Sloping flowing water track: strong opacity on the left under Hydrova, fading smoothly toward the right tail
      sceneCtx.beginPath();
      sceneCtx.moveTo(0, height);
      for (let px = 0; px <= width; px += 3) {
        sceneCtx.lineTo(px, getWaveY(px));
      }
      sceneCtx.lineTo(width, height);
      sceneCtx.closePath();

      const waterGrad = sceneCtx.createLinearGradient(0, 0, width, 0);
      if (darkBg) {
        waterGrad.addColorStop(0, 'rgba(0, 134, 255, 0.7)');
        waterGrad.addColorStop(0.36, 'rgba(0, 122, 248, 0.65)');
        waterGrad.addColorStop(0.68, 'rgba(0, 108, 232, 0.34)');
        waterGrad.addColorStop(0.96, 'rgba(0, 96, 218, 0)');
      } else {
        waterGrad.addColorStop(0, 'rgba(0, 128, 255, 0.64)');
        waterGrad.addColorStop(0.36, 'rgba(0, 118, 242, 0.58)');
        waterGrad.addColorStop(0.68, 'rgba(0, 104, 226, 0.3)');
        waterGrad.addColorStop(0.96, 'rgba(0, 92, 212, 0)');
      }
      sceneCtx.fillStyle = waterGrad;
      sceneCtx.fill();

      // Bright surface wave crest fading cleanly toward the right end
      sceneCtx.beginPath();
      for (let px = 0; px <= width; px += 3) {
        const py = getWaveY(px);
        if (px === 0) sceneCtx.moveTo(px, py);
        else sceneCtx.lineTo(px, py);
      }
      const crestGrad = sceneCtx.createLinearGradient(0, 0, width, 0);
      const crestBoost = hoverState.intensity * 0.14;
      if (darkBg) {
        crestGrad.addColorStop(0, `rgba(128, 224, 255, ${Math.min(1, 0.9 + crestBoost)})`);
        crestGrad.addColorStop(0.38, `rgba(92, 208, 255, ${Math.min(1, 0.85 + crestBoost)})`);
        crestGrad.addColorStop(0.72, 'rgba(56, 188, 255, 0.42)');
        crestGrad.addColorStop(0.97, 'rgba(56, 188, 255, 0)');
      } else {
        crestGrad.addColorStop(0, `rgba(0, 118, 248, ${Math.min(1, 0.88 + crestBoost)})`);
        crestGrad.addColorStop(0.38, `rgba(0, 110, 242, ${Math.min(1, 0.82 + crestBoost)})`);
        crestGrad.addColorStop(0.72, 'rgba(0, 100, 228, 0.38)');
        crestGrad.addColorStop(0.97, 'rgba(0, 96, 218, 0)');
      }
      sceneCtx.strokeStyle = crestGrad;
      sceneCtx.lineWidth = 1.65;
      sceneCtx.stroke();

      // 4) Expanding surface ripples, rising bubbles, and splash droplets
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.rx += 26 * dt;
        r.alpha -= 1.3 * dt;
        if (r.alpha <= 0.02 || r.rx >= r.maxRx) {
          ripples.splice(i, 1);
          continue;
        }
        sceneCtx.beginPath();
        sceneCtx.ellipse(r.x, getWaveY(r.x), r.rx, 1.8, 0, 0, Math.PI * 2);
        sceneCtx.strokeStyle = `rgba(165, 236, 255, ${r.alpha})`;
        sceneCtx.lineWidth = 1.0;
        sceneCtx.stroke();
      }

      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        b.life += dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        const surfY = getWaveY(b.x);
        if (b.life >= b.maxLife || b.y <= surfY) {
          bubbles.splice(i, 1);
          continue;
        }
        const fadeOut = Math.max(0, 1 - b.life / b.maxLife);
        sceneCtx.beginPath();
        sceneCtx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        sceneCtx.strokeStyle = `rgba(205, 245, 255, ${fadeOut * 0.85})`;
        sceneCtx.lineWidth = 0.85;
        sceneCtx.stroke();
      }

      for (let i = droplets.length - 1; i >= 0; i--) {
        const p = droplets[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          droplets.splice(i, 1);
          continue;
        }
        p.vy += 128 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const alpha = 1 - p.life / p.maxLife;
        sceneCtx.beginPath();
        sceneCtx.arc(p.x, p.y, 1.3, 0, Math.PI * 2);
        sceneCtx.fillStyle = `rgba(148, 232, 255, ${alpha * 0.96})`;
        sceneCtx.fill();
      }

      // 5) Canvas-native center-peaked radial blur centered on 'r' in "Hydrova" (no rectangular/whitish CSS box)
      blurCtx.setTransform(1, 0, 0, 1, 0, 0);
      blurCtx.clearRect(0, 0, blurCanvas.width, blurCanvas.height);
      blurCtx.filter = `blur(${3.2 * dpr}px)`;
      blurCtx.drawImage(sceneCanvas, 0, 0);
      blurCtx.filter = 'none';

      const drawRadialMask = (targetCtx: CanvasRenderingContext2D, compositeMode: GlobalCompositeOperation) => {
        targetCtx.save();
        targetCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        targetCtx.globalCompositeOperation = compositeMode;
        targetCtx.translate(blurCenterX, blurCenterY);
        targetCtx.scale(1, blurRadiusY / blurRadiusX);
        const g = targetCtx.createRadialGradient(0, 0, 0, 0, 0, blurRadiusX);
        // Maximum blur at center 'r', smoothing & gently reducing outward while retained across ~85% of the text
        g.addColorStop(0, 'rgba(0, 0, 0, 0.94)');
        g.addColorStop(0.22, 'rgba(0, 0, 0, 0.82)');
        g.addColorStop(0.45, 'rgba(0, 0, 0, 0.62)');
        g.addColorStop(0.68, 'rgba(0, 0, 0, 0.36)');
        g.addColorStop(0.84, 'rgba(0, 0, 0, 0.14)');
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        targetCtx.fillStyle = g;
        targetCtx.fillRect(-blurRadiusX, -blurRadiusX, blurRadiusX * 2, blurRadiusX * 2);
        targetCtx.restore();
      };

      maskedBlurCtx.setTransform(1, 0, 0, 1, 0, 0);
      maskedBlurCtx.clearRect(0, 0, maskedBlurCanvas.width, maskedBlurCanvas.height);
      maskedBlurCtx.globalCompositeOperation = 'source-over';
      maskedBlurCtx.drawImage(blurCanvas, 0, 0);
      drawRadialMask(maskedBlurCtx, 'destination-in');

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(sceneCanvas, 0, 0);
      drawRadialMask(ctx, 'destination-out');
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(maskedBlurCanvas, 0, 0);
      ctx.globalCompositeOperation = 'source-over';

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      header.removeEventListener('pointermove', onPointerMove);
      header.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [headerRef, brandRef]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute left-0 inset-y-0 w-[275px] sm:w-[300px] z-0"
      aria-hidden="true"
    />
  );
}

export const HydrovaBrandButton = forwardRef<HTMLButtonElement, HydrovaBrandButtonProps>(
  function HydrovaBrandButton({ onClick }, forwardedRef) {
    return (
      <button
        ref={forwardedRef}
        type="button"
        onClick={onClick}
        className="relative z-10 inline-flex items-center justify-center py-1 px-1.5 -mx-1.5 font-serif text-xl tracking-tight whitespace-nowrap shrink-0 cursor-pointer text-white"
      >
        <span className="relative z-10 drop-shadow-[0_1px_3px_rgba(11,31,26,0.42)]">Hydrova</span>
      </button>
    );
  }
);
