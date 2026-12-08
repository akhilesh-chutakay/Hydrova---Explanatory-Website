import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  createRadialShadowTexture,
  detectSoftwareWebGL,
  disposeObject3D,
  getThemeColor,
  scheduleAfterDraw,
} from './threeUtils';

export type EcosystemLayerKey =
  | 'water'
  | 'fish'
  | 'plants'
  | 'roots'
  | 'nutrients'
  | 'sensors'
  | 'ai';

export interface ScrollStageNarrative {
  id: string;
  kicker: string;
  headline: string;
  description: string;
  aiHelp: string;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  emphasizedLayers: EcosystemLayerKey[];
}

export const HERO_SCROLL_STAGES: ScrollStageNarrative[] = [
  {
    id: 'overview',
    kicker: 'Hydrova AI',
    headline: 'Your farm runs itself. Literally.',
    description:
      'No 3 a.m. alarms. No guessing pH. Hydrova runs your whole hydroponics farm on autopilot 24/7.',
    aiHelp: 'AI: Balances water, nutrients, pumps & crop checks in real time.',
    cameraPosition: [10.4, 6.0, 13.6],
    cameraTarget: [-1.7, 1.15, 0.25],
    emphasizedLayers: ['water', 'fish', 'plants', 'roots', 'nutrients', 'sensors', 'ai'],
  },
  {
    id: 'water',
    kicker: '01 · Water & Flow',
    headline: 'Smart water flow. Way lower power bills.',
    description:
      'Pumps speed up when plants drink more and chill at night—saving electricity with zero dead zones.',
    aiHelp: 'AI: Tunes pump power live so you never over-pump.',
    cameraPosition: [3.92, 5.05, 13.0],
    cameraTarget: [-2.58, 0.3, 0.65],
    emphasizedLayers: ['water', 'nutrients', 'sensors'],
  },
  {
    id: 'fish',
    kicker: '02 · Bio & Nutrients',
    headline: 'Zero-guesswork nutrient feeding.',
    description:
      'No manual scoops or messy charts. Hydrova feeds the exact mix your system needs, every hour.',
    aiHelp: 'AI: Reads live uptake and oxygen before dosing.',
    cameraPosition: [-7.28, 3.05, 9.2],
    cameraTarget: [-5.28, 0.35, 1.25],
    emphasizedLayers: ['fish', 'water', 'sensors'],
  },
  {
    id: 'plants',
    kicker: '03 · Leaf Vision',
    headline: 'Spot stressed leaves days before you see them.',
    description:
      'Overhead cameras watch every tray and tell you the exact day each zone is ready to harvest.',
    aiHelp: 'AI: Catches early leaf stress & calls your harvest window.',
    cameraPosition: [6.32, 3.25, 8.7],
    cameraTarget: [0.67, 0.7, 1.05],
    emphasizedLayers: ['plants', 'sensors', 'ai'],
  },
  {
    id: 'roots',
    kicker: '04 · Root Zone',
    headline: 'Happy roots. Bigger harvests.',
    description:
      'pH and nutrients stay locked right in the sweet spot so crops absorb faster without hand testing.',
    aiHelp: 'AI: Micro-adjusts pH & minerals smoothly with zero spikes.',
    cameraPosition: [5.72, 1.55, 8.3],
    cameraTarget: [0.67, 0.35, 1.05],
    emphasizedLayers: ['roots', 'plants', 'nutrients'],
  },
  {
    id: 'nutrients',
    kicker: '05 · Water Chemistry',
    headline: 'Stops water crashes before they happen.',
    description:
      'Spots weird ammonia or oxygen dips hours ahead so your crop never stalls out overnight.',
    aiHelp: 'AI: Predicts chemistry drift hours ahead of a crash.',
    cameraPosition: [0.12, 2.75, 7.9],
    cameraTarget: [-1.88, 0.45, -0.15],
    emphasizedLayers: ['nutrients', 'water', 'sensors'],
  },
  {
    id: 'ai',
    kicker: '06 · Offline Safe',
    headline: 'Wi-Fi dies? Your farm stays chill.',
    description:
      'Runs right on-site with hardware backups that double-check sensors and protect life support offline.',
    aiHelp: 'AI: Catches glitchy probes & runs safe backups locally.',
    cameraPosition: [0.92, 5.95, 13.2],
    cameraTarget: [-2.38, 0.6, 0.8],
    emphasizedLayers: ['ai', 'sensors', 'water', 'fish', 'plants'],
  },
];

interface HoverInfo {
  title: string;
  subtitle: string;
  x: number;
  y: number;
}

interface ProbeAnnotation {
  id: string;
  title: string;
  subtitle: string;
  position: THREE.Vector3;
  size: [number, number, number];
}

interface HeroAquaponicsSceneProps {
  stageIndex: number;
  scrollProgress?: number;
  autoPlayActive?: boolean;
  onManualInteract?: () => void;
}

const _vec3 = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3(1, 1, 1);
const _color = new THREE.Color();

export function HeroAquaponicsScene({
  stageIndex,
  scrollProgress,
  autoPlayActive = false,
  onManualInteract,
}: HeroAquaponicsSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hoverInfo, setHoverInfo] = useState<HoverInfo | null>(null);

  const stageIndexRef = useRef(stageIndex);
  stageIndexRef.current = stageIndex;
  const autoPlayActiveRef = useRef(autoPlayActive);
  const onManualInteractRef = useRef(onManualInteract);
  onManualInteractRef.current = onManualInteract;

  const lastActivityRef = useRef<number>(
    typeof performance !== 'undefined' ? performance.now() : 0
  );
  const prevScrollProgressRef = useRef<number | undefined>(scrollProgress);
  const suppressCameraSyncUntilRef = useRef<number>(0);

  useEffect(() => {
    const wasAuto = autoPlayActiveRef.current;
    autoPlayActiveRef.current = autoPlayActive;
    if (wasAuto && !autoPlayActive) {
      lastActivityRef.current = performance.now();
    }
  }, [autoPlayActive]);

  const cameraTransitionRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(...HERO_SCROLL_STAGES[0].cameraPosition),
    target: new THREE.Vector3(...HERO_SCROLL_STAGES[0].cameraTarget),
  });

  useEffect(() => {
    const now = typeof performance !== 'undefined' ? performance.now() : 0;
    const prevVal = prevScrollProgressRef.current;
    const scrollChanged =
      typeof scrollProgress === 'number' &&
      (prevVal === undefined || Math.abs(scrollProgress - prevVal) > 0.0012);
    prevScrollProgressRef.current = scrollProgress;

    if (now < suppressCameraSyncUntilRef.current && !scrollChanged) {
      return;
    }

    if (scrollChanged) {
      lastActivityRef.current = now;
    }

    if (typeof scrollProgress === 'number') {
      if (now < suppressCameraSyncUntilRef.current) {
        return;
      }
      const clamped = Math.max(0, Math.min(1, scrollProgress));
      const scaled = clamped * (HERO_SCROLL_STAGES.length - 1);
      const lowerIdx = Math.min(HERO_SCROLL_STAGES.length - 1, Math.floor(scaled));
      const upperIdx = Math.min(HERO_SCROLL_STAGES.length - 1, lowerIdx + 1);
      const t = scaled - lowerIdx;

      const fromStage = HERO_SCROLL_STAGES[lowerIdx];
      const toStage = HERO_SCROLL_STAGES[upperIdx];

      const pos = new THREE.Vector3(...fromStage.cameraPosition).lerp(
        new THREE.Vector3(...toStage.cameraPosition),
        t
      );
      const target = new THREE.Vector3(...fromStage.cameraTarget).lerp(
        new THREE.Vector3(...toStage.cameraTarget),
        t
      );

      cameraTransitionRef.current = {
        active: true,
        pos,
        target,
      };
      return;
    }

    lastActivityRef.current = now;
    const stage = HERO_SCROLL_STAGES[stageIndex] ?? HERO_SCROLL_STAGES[0];
    cameraTransitionRef.current = {
      active: true,
      pos: new THREE.Vector3(...stage.cameraPosition),
      target: new THREE.Vector3(...stage.cameraTarget),
    };
  }, [stageIndex, scrollProgress]);

  useEffect(() => {
    const mount = containerRef.current;
    if (!mount) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const width = mount.clientWidth || 1280;
    const height = mount.clientHeight || 720;

    const cGreen900 = getThemeColor('--green-900');
    const cGreen700 = getThemeColor('--green-700');
    const cGreen600 = getThemeColor('--green-600');
    const cGold = getThemeColor('--accent-gold');
    const cCream = getThemeColor('--cream');
    const cInk = getThemeColor('--ink');

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(cGreen900);
    scene.fog = new THREE.FogExp2(cGreen900, 0.034);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(...HERO_SCROLL_STAGES[0].cameraPosition);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    // Quiet-luxury 3-point lighting rig
    const hemiLight = new THREE.HemisphereLight(cCream, cInk, 0.88);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(cCream, 1.85);
    keyLight.position.set(7, 11, 8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 30;
    keyLight.shadow.camera.left = -8;
    keyLight.shadow.camera.right = 8;
    keyLight.shadow.camera.top = 8;
    keyLight.shadow.camera.bottom = -8;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#008CFF', 1.5);
    rimLight.position.set(-8, 6, -7);
    scene.add(rimLight);

    const aquaFillLight = new THREE.PointLight('#0077FF', 4.6, 14.5, 1.35);
    aquaFillLight.position.set(-1.2, 2.3, 1.6);
    scene.add(aquaFillLight);

    // Controls: damped user orbit; idle rotation/scale showcase engages smoothly after 3.5s inactivity
    const controls = new OrbitControls(camera, renderer.domElement);
    renderer.domElement.style.touchAction = 'pan-y';
    controls.target.set(...HERO_SCROLL_STAGES[0].cameraTarget);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.05;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.minDistance = 4.2;
    controls.maxDistance = 17.5;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.autoRotate = false;

    const markUserActivity = () => {
      lastActivityRef.current = performance.now();
    };

    const onControlStart = () => {
      cameraTransitionRef.current.active = false;
      suppressCameraSyncUntilRef.current = performance.now() + 350;
      markUserActivity();
      onManualInteractRef.current?.();
    };
    controls.addEventListener('start', onControlStart);
    window.addEventListener('scroll', markUserActivity, { passive: true });
    window.addEventListener('wheel', markUserActivity, { passive: true });
    window.addEventListener('pointerdown', markUserActivity, { passive: true });

    // Ecosystem root for gradual idle scale + yaw motion
    const ecosystemRoot = new THREE.Group();
    scene.add(ecosystemRoot);

    // Ground plane & soft contact shadow
    const floorGroup = new THREE.Group();
    ecosystemRoot.add(floorGroup);

    const floorMesh = new THREE.Mesh(
      new THREE.CircleGeometry(7.8, 64),
      new THREE.MeshStandardMaterial({
        color: cInk,
        roughness: 0.92,
        metalness: 0.04,
      })
    );
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -0.02;
    floorMesh.receiveShadow = true;
    floorGroup.add(floorMesh);

    const gridRing = new THREE.Mesh(
      new THREE.RingGeometry(6.6, 6.64, 96),
      new THREE.MeshBasicMaterial({
        color: cGold,
        transparent: true,
        opacity: 0.26,
        side: THREE.DoubleSide,
      })
    );
    gridRing.rotation.x = -Math.PI / 2;
    floorGroup.add(gridRing);

    const shadowTex = createRadialShadowTexture();
    const contactPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(14.5, 9.5),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.55,
      })
    );
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.set(0.2, 0.01, 0);
    floorGroup.add(contactPlane);

    // Layer Groups
    const layerGroups: Record<EcosystemLayerKey, THREE.Group> = {
      water: new THREE.Group(),
      fish: new THREE.Group(),
      plants: new THREE.Group(),
      roots: new THREE.Group(),
      nutrients: new THREE.Group(),
      sensors: new THREE.Group(),
      ai: new THREE.Group(),
    };
    Object.values(layerGroups).forEach((g) => ecosystemRoot.add(g));

    const brushedSteelMat = new THREE.MeshStandardMaterial({
      color: cCream,
      metalness: 0.85,
      roughness: 0.24,
    });
    const darkSlateMat = new THREE.MeshStandardMaterial({
      color: cInk,
      metalness: 0.15,
      roughness: 0.72,
    });
    const glassTankMat = new THREE.MeshPhysicalMaterial({
      color: cCream,
      metalness: 0.0,
      roughness: 0.08,
      transmission: isSoftwareGl ? 0 : 0.76,
      transparent: true,
      opacity: isSoftwareGl ? 0.34 : 0.92,
      ior: 1.48,
      thickness: 0.4,
      depthWrite: false,
    });
    const tankWaterMat = new THREE.MeshPhysicalMaterial({
      color: '#0068FF',
      emissive: '#0048EE',
      emissiveIntensity: 0.56,
      metalness: 0.0,
      roughness: 0.14,
      ior: 1.333,
      clearcoat: 0.34,
      clearcoatRoughness: 0.16,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
    });
    const waterVolumeMat = new THREE.MeshPhysicalMaterial({
      color: '#006EFF',
      emissive: '#004DFF',
      emissiveIntensity: 0.86,
      metalness: 0.0,
      roughness: 0.14,
      ior: 1.333,
      clearcoat: 0.38,
      clearcoatRoughness: 0.16,
      transparent: true,
      opacity: 0.74,
      depthWrite: false,
    });

    // 1. WATER CIRCULATION INFRASTRUCTURE
    const tankPos = new THREE.Vector3(-3.3, 0, 0.3);

    const tankBase = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.88, 0.24, 48),
      darkSlateMat
    );
    tankBase.position.set(tankPos.x, 0.12, tankPos.z);
    tankBase.castShadow = true;
    tankBase.receiveShadow = true;
    layerGroups.water.add(tankBase);

    const tankWall = new THREE.Mesh(
      new THREE.CylinderGeometry(1.7, 1.7, 1.9, 48, 1, true),
      glassTankMat
    );
    tankWall.position.set(tankPos.x, 1.19, tankPos.z);
    tankWall.renderOrder = 2;
    layerGroups.water.add(tankWall);

    const tankRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.7, 0.055, 16, 64),
      brushedSteelMat
    );
    tankRim.rotation.x = Math.PI / 2;
    tankRim.position.set(tankPos.x, 2.14, tankPos.z);
    layerGroups.water.add(tankRim);

    const tankWater = new THREE.Mesh(
      new THREE.CylinderGeometry(1.64, 1.64, 1.62, 40),
      tankWaterMat
    );
    tankWater.position.set(tankPos.x, 1.05, tankPos.z);
    tankWater.renderOrder = 1;
    layerGroups.water.add(tankWater);

    // Clarifier
    const clarifierPos = new THREE.Vector3(-0.7, 0, -1.35);
    const clarifierCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.68, 0.75, 32),
      darkSlateMat
    );
    clarifierCone.rotation.x = Math.PI;
    clarifierCone.position.set(clarifierPos.x, 0.45, clarifierPos.z);
    layerGroups.water.add(clarifierCone);

    const clarifierBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.68, 1.25, 32, 1, true),
      glassTankMat
    );
    clarifierBody.position.set(clarifierPos.x, 1.45, clarifierPos.z);
    clarifierBody.renderOrder = 2;
    layerGroups.water.add(clarifierBody);

    const clarifierRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.035, 12, 48),
      brushedSteelMat
    );
    clarifierRim.rotation.x = Math.PI / 2;
    clarifierRim.position.set(clarifierPos.x, 2.08, clarifierPos.z);
    layerGroups.water.add(clarifierRim);

    // Biofilter
    const bioPos = new THREE.Vector3(0.75, 0, -1.2);
    const bioBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.72, 0.78, 0.22, 32),
      darkSlateMat
    );
    bioBase.position.set(bioPos.x, 0.11, bioPos.z);
    layerGroups.water.add(bioBase);

    const bioWall = new THREE.Mesh(
      new THREE.CylinderGeometry(0.66, 0.66, 1.85, 32, 1, true),
      glassTankMat
    );
    bioWall.position.set(bioPos.x, 1.15, bioPos.z);
    bioWall.renderOrder = 2;
    layerGroups.water.add(bioWall);

    const bioWater = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.62, 1.68, 28),
      waterVolumeMat
    );
    bioWater.position.set(bioPos.x, 1.07, bioPos.z);
    bioWater.renderOrder = 1;
    layerGroups.water.add(bioWater);

    const bioRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.66, 0.035, 12, 48),
      brushedSteelMat
    );
    bioRim.rotation.x = Math.PI / 2;
    bioRim.position.set(bioPos.x, 2.08, bioPos.z);
    layerGroups.water.add(bioRim);

    const beadCount = 56;
    const beadGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.05, 10);
    const beadMat = new THREE.MeshStandardMaterial({
      color: cCream,
      roughness: 0.55,
      metalness: 0.05,
    });
    const bioBeads = new THREE.InstancedMesh(beadGeo, beadMat, beadCount);
    const beadSeeds: { angle: number; radius: number; yBase: number; speed: number }[] = [];
    for (let i = 0; i < beadCount; i++) {
      const angle = (i / beadCount) * Math.PI * 2 * 3;
      const radius = 0.12 + ((i * 19) % 42) / 100;
      const yBase = 0.35 + ((i * 37) % 135) / 100;
      beadSeeds.push({ angle, radius, yBase, speed: 0.6 + (i % 5) * 0.15 });
      _vec3.set(
        bioPos.x + Math.cos(angle) * radius,
        yBase,
        bioPos.z + Math.sin(angle) * radius
      );
      _quat.setFromEuler(new THREE.Euler(i * 0.4, i * 0.7, 0));
      _mat4.compose(_vec3, _quat, _scale);
      bioBeads.setMatrixAt(i, _mat4);
    }
    bioBeads.instanceMatrix.needsUpdate = true;
    bioBeads.computeBoundingSphere();
    layerGroups.water.add(bioBeads);

    // Hydroponic Raceway
    const bedCenter = new THREE.Vector3(3.15, 0.98, 0.25);
    const bedLegPositions: [number, number][] = [
      [1.7, -0.75],
      [4.6, -0.75],
      [1.7, 1.25],
      [4.6, 1.25],
    ];
    bedLegPositions.forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.08, 0.85, 14),
        darkSlateMat
      );
      leg.position.set(lx, 0.425, lz);
      leg.castShadow = true;
      layerGroups.water.add(leg);
    });

    const troughFrame = new THREE.Mesh(
      new THREE.BoxGeometry(3.45, 0.18, 2.3),
      darkSlateMat
    );
    troughFrame.position.set(bedCenter.x, 0.88, bedCenter.z);
    troughFrame.castShadow = true;
    troughFrame.receiveShadow = true;
    layerGroups.water.add(troughFrame);

    const troughGlass = new THREE.Mesh(
      new THREE.BoxGeometry(3.38, 0.66, 2.22),
      glassTankMat
    );
    troughGlass.position.set(bedCenter.x, 1.3, bedCenter.z);
    troughGlass.renderOrder = 2;
    layerGroups.water.add(troughGlass);

    const troughWater = new THREE.Mesh(
      new THREE.BoxGeometry(3.3, 0.54, 2.14),
      waterVolumeMat
    );
    troughWater.position.set(bedCenter.x, 1.25, bedCenter.z);
    troughWater.renderOrder = 1;
    layerGroups.water.add(troughWater);

    // Pipes
    const pipeCurve1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.1, 0.5, 0.1),
      new THREE.Vector3(-1.35, 0.5, -0.75),
      new THREE.Vector3(-0.7, 1.75, -1.35),
    ]);
    const pipeCurve2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.15, 1.72, -1.3),
      new THREE.Vector3(0.22, 1.72, -1.25),
      new THREE.Vector3(0.75, 1.72, -1.2),
    ]);
    const pipeCurve3 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.28, 1.62, -1.0),
      new THREE.Vector3(1.75, 1.56, -0.4),
      new THREE.Vector3(1.85, 1.32, 0.25),
    ]);
    const pipeCurveReturn = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.85, 0.96, 1.15),
      new THREE.Vector3(0.4, 0.45, 1.65),
      new THREE.Vector3(-1.4, 0.45, 1.4),
      new THREE.Vector3(-2.45, 1.68, 1.1),
    ]);

    const pipeMat = new THREE.MeshStandardMaterial({
      color: '#007BFF',
      emissive: '#0055FF',
      emissiveIntensity: 0.68,
      roughness: 0.22,
      metalness: 0.24,
      transparent: true,
      opacity: 0.9,
    });

    [pipeCurve1, pipeCurve2, pipeCurve3, pipeCurveReturn].forEach((curve) => {
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 36, 0.055, 12, false),
        pipeMat
      );
      layerGroups.water.add(tube);
    });

    // 2. FISH COHORT (Colorful varied koi & tropical school clearly visible through the blue tank water)
    const fishSpecs = [
      {
        radius: 1.05,
        y: 1.02,
        speed: 0.55,
        phase: 0.0,
        scale: 1.5,
        bodyColor: '#FF5733',
        finColor: '#FFD166',
        stripeColor: '#FFF5E1',
      },
      {
        radius: 1.18,
        y: 1.32,
        speed: 0.46,
        phase: 1.3,
        scale: 1.36,
        bodyColor: '#10F0A4',
        finColor: '#56E8FF',
        stripeColor: '#FFE066',
      },
      {
        radius: 0.82,
        y: 1.5,
        speed: 0.64,
        phase: 2.5,
        scale: 1.26,
        bodyColor: '#FF4D94',
        finColor: '#FFB703',
        stripeColor: '#FFF0F6',
      },
      {
        radius: 1.24,
        y: 0.84,
        speed: 0.41,
        phase: 3.6,
        scale: 1.56,
        bodyColor: '#FFC300',
        finColor: '#FF6B35',
        stripeColor: '#FFFFFF',
      },
      {
        radius: 1.02,
        y: 1.18,
        speed: 0.52,
        phase: 4.8,
        scale: 1.38,
        bodyColor: '#9B6BFF',
        finColor: '#38E8FF',
        stripeColor: '#FFE699',
      },
      {
        radius: 0.86,
        y: 1.62,
        speed: 0.58,
        phase: 5.5,
        scale: 1.22,
        bodyColor: '#7BFF2E',
        finColor: '#FFD166',
        stripeColor: '#F0FFF4',
      },
    ];

    const fishBodyGeo = new THREE.SphereGeometry(0.14, 18, 12);
    fishBodyGeo.scale(1.9, 0.92, 0.58);

    const fishStripeGeo = new THREE.TorusGeometry(0.115, 0.022, 8, 22);
    fishStripeGeo.rotateY(Math.PI / 2);
    fishStripeGeo.scale(1.0, 1.08, 0.66);

    const fishDorsalGeo = new THREE.ConeGeometry(0.06, 0.14, 4);
    fishDorsalGeo.scale(1.6, 1, 0.3);

    const fishTailGeo = new THREE.ConeGeometry(0.088, 0.18, 4);
    fishTailGeo.scale(0.35, 1.38, 1);
    fishTailGeo.rotateZ(-Math.PI / 2);

    const fishPectoralGeo = new THREE.ConeGeometry(0.036, 0.09, 4);
    fishPectoralGeo.scale(0.35, 1.0, 0.9);
    fishPectoralGeo.rotateZ(-Math.PI / 2.6);

    const fishEyeGeo = new THREE.SphereGeometry(0.018, 8, 8);

    const fishActors: {
      group: THREE.Group;
      tail: THREE.Mesh;
      radius: number;
      y: number;
      speed: number;
      phase: number;
    }[] = [];

    fishSpecs.forEach((spec) => {
      const fishGroup = new THREE.Group();

      const bodyMat = new THREE.MeshStandardMaterial({
        color: spec.bodyColor,
        emissive: spec.bodyColor,
        emissiveIntensity: 1.12,
        roughness: 0.18,
        metalness: 0.12,
      });
      const finMat = new THREE.MeshStandardMaterial({
        color: spec.finColor,
        emissive: spec.finColor,
        emissiveIntensity: 0.95,
        roughness: 0.45,
        metalness: 0.05,
      });
      const stripeMat = new THREE.MeshStandardMaterial({
        color: spec.stripeColor,
        emissive: spec.stripeColor,
        emissiveIntensity: 0.78,
        roughness: 0.28,
        metalness: 0.08,
      });

      const body = new THREE.Mesh(fishBodyGeo, bodyMat);
      fishGroup.add(body);

      const stripe = new THREE.Mesh(fishStripeGeo, stripeMat);
      stripe.position.set(0.03, 0, 0);
      fishGroup.add(stripe);

      const dorsal = new THREE.Mesh(fishDorsalGeo, finMat);
      dorsal.position.set(-0.02, 0.13, 0);
      dorsal.rotation.z = 0.25;
      fishGroup.add(dorsal);

      const tail = new THREE.Mesh(fishTailGeo, finMat);
      tail.position.set(-0.27, 0, 0);
      fishGroup.add(tail);

      const pectLeft = new THREE.Mesh(fishPectoralGeo, finMat);
      pectLeft.position.set(0.06, -0.04, 0.075);
      pectLeft.rotation.y = 0.45;
      fishGroup.add(pectLeft);

      const pectRight = new THREE.Mesh(fishPectoralGeo, finMat);
      pectRight.position.set(0.06, -0.04, -0.075);
      pectRight.rotation.y = -0.45;
      fishGroup.add(pectRight);

      const eyeLeft = new THREE.Mesh(fishEyeGeo, darkSlateMat);
      eyeLeft.position.set(0.18, 0.03, 0.052);
      fishGroup.add(eyeLeft);

      const eyeRight = new THREE.Mesh(fishEyeGeo, darkSlateMat);
      eyeRight.position.set(0.18, 0.03, -0.052);
      fishGroup.add(eyeRight);

      fishGroup.scale.setScalar(spec.scale);
      layerGroups.fish.add(fishGroup);
      fishActors.push({
        group: fishGroup,
        tail,
        radius: spec.radius,
        y: spec.y,
        speed: spec.speed,
        phase: spec.phase,
      });
    });

    // 3. FLOATING RAFT, PLANTS & ROOTS
    const raftMesh = new THREE.Mesh(
      new THREE.BoxGeometry(3.16, 0.07, 1.98),
      new THREE.MeshStandardMaterial({
        color: cCream,
        roughness: 0.78,
        metalness: 0.02,
      })
    );
    raftMesh.position.set(bedCenter.x, 1.56, bedCenter.z);
    raftMesh.castShadow = true;
    raftMesh.receiveShadow = true;
    layerGroups.plants.add(raftMesh);

    const plantCoords: [number, number][] = [];
    for (let ix = -1.1; ix <= 1.15; ix += 0.72) {
      for (let iz = -0.62; iz <= 0.65; iz += 0.62) {
        plantCoords.push([bedCenter.x + ix, bedCenter.z + iz]);
      }
    }

    const leafGeo = new THREE.SphereGeometry(0.14, 12, 10);
    leafGeo.scale(1.15, 0.24, 0.78);
    leafGeo.translate(0.11, 0, 0);
    const leafMat = new THREE.MeshStandardMaterial({
      color: cGreen700,
      roughness: 0.56,
      metalness: 0.04,
    });
    const totalLeaves = plantCoords.length * 9;
    const leafInstanced = new THREE.InstancedMesh(leafGeo, leafMat, totalLeaves);
    leafInstanced.castShadow = true;

    const colDeepLeaf = new THREE.Color(cGreen600);
    const colEmeraldLeaf = new THREE.Color(cGreen700);
    const cupMat = new THREE.MeshStandardMaterial({
      color: cInk,
      roughness: 0.7,
    });
    const cupGeo = new THREE.CylinderGeometry(0.06, 0.045, 0.08, 12);

    let leafIdx = 0;
    plantCoords.forEach(([px, pz], pIndex) => {
      const cup = new THREE.Mesh(cupGeo, cupMat);
      cup.position.set(px, 1.6, pz);
      layerGroups.plants.add(cup);

      for (let l = 0; l < 9; l++) {
        const tier = l < 5 ? 0 : 1;
        const angle = l * 2.39996 + pIndex * 0.6;
        const tilt = tier === 0 ? 0.28 : 0.62;
        const s = (tier === 0 ? 1.05 : 0.72) * (0.9 + ((pIndex + l) % 3) * 0.08);
        _vec3.set(px, 1.64 + tier * 0.05, pz);
        _quat.setFromEuler(new THREE.Euler(0, angle, tilt));
        _scale.setScalar(s);
        _mat4.compose(_vec3, _quat, _scale);
        leafInstanced.setMatrixAt(leafIdx, _mat4);
        const shadeBlend = tier === 0 ? 0.35 + ((pIndex + l) % 3) * 0.15 : 0.75 + ((pIndex + l) % 2) * 0.25;
        _color.lerpColors(colDeepLeaf, colEmeraldLeaf, shadeBlend);
        leafInstanced.setColorAt(leafIdx, _color);
        leafIdx++;
      }
    });
    leafInstanced.instanceMatrix.needsUpdate = true;
    if (leafInstanced.instanceColor) leafInstanced.instanceColor.needsUpdate = true;
    leafInstanced.computeBoundingSphere();
    layerGroups.plants.add(leafInstanced);

    const rootMat = new THREE.MeshStandardMaterial({
      color: cCream,
      roughness: 0.75,
      metalness: 0.0,
    });
    const rootClusters: THREE.Group[] = [];
    plantCoords.forEach(([px, pz], pIndex) => {
      const cluster = new THREE.Group();
      cluster.position.set(px, 1.52, pz);
      for (let r = 0; r < 4; r++) {
        const angle = (r / 4) * Math.PI * 2 + pIndex * 0.4;
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(Math.cos(angle) * 0.06, -0.18, Math.sin(angle) * 0.06),
          new THREE.Vector3(Math.cos(angle + 0.5) * 0.11, -0.36, Math.sin(angle + 0.5) * 0.11),
          new THREE.Vector3(Math.cos(angle + 0.8) * 0.05, -0.49, Math.sin(angle + 0.8) * 0.05),
        ]);
        const strand = new THREE.Mesh(
          new THREE.TubeGeometry(curve, 10, 0.012, 6, false),
          rootMat
        );
        cluster.add(strand);
      }
      layerGroups.roots.add(cluster);
      rootClusters.push(cluster);
    });

    // 4. NUTRIENT TRACERS
    const fullLoopCurves = [pipeCurve1, pipeCurve2, pipeCurve3, pipeCurveReturn];
    const tracerCount = 48;
    const tracerGeo = new THREE.SphereGeometry(0.048, 10, 10);
    const tracerMat = new THREE.MeshStandardMaterial({
      color: cCream,
      emissive: '#0088FF',
      emissiveIntensity: 0.96,
      roughness: 0.18,
    });
    const nutrientTracers = new THREE.InstancedMesh(tracerGeo, tracerMat, tracerCount);
    nutrientTracers.frustumCulled = false;

    for (let i = 0; i < tracerCount; i++) {
      const stage = i % 4;
      if (stage === 0) _color.set('#007FFF');
      else if (stage === 1) _color.set(cGold);
      else if (stage === 2) _color.set('#00A2FF');
      else _color.set(cCream);
      nutrientTracers.setColorAt(i, _color);
    }
    if (nutrientTracers.instanceColor) nutrientTracers.instanceColor.needsUpdate = true;
    layerGroups.nutrients.add(nutrientTracers);

    // 5. SENSORS & AI MESH
    const sensorPositions: [number, number, number][] = [
      [tankPos.x + 1.15, 1.82, tankPos.z - 0.55],
      [bioPos.x, 1.98, bioPos.z],
      [bedCenter.x - 1.15, 1.66, bedCenter.z - 0.55],
      [bedCenter.x + 0.95, 2.38, bedCenter.z + 0.1],
    ];

    const sensorBodyMat = new THREE.MeshStandardMaterial({
      color: cCream,
      metalness: 0.82,
      roughness: 0.22,
    });
    const sensorHaloMat = new THREE.MeshStandardMaterial({
      color: cGold,
      emissive: cGold,
      emissiveIntensity: 0.72,
      roughness: 0.28,
    });

    sensorPositions.forEach(([sx, sy, sz], idx) => {
      const probeGroup = new THREE.Group();
      probeGroup.position.set(sx, sy, sz);

      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.022, idx === 3 ? 0.32 : 0.72, 12),
        sensorBodyMat
      );
      stem.position.y = idx === 3 ? 0 : -0.25;
      probeGroup.add(stem);

      const collar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.058, 0.058, 0.14, 16),
        darkSlateMat
      );
      collar.position.y = 0.08;
      probeGroup.add(collar);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.075, 0.014, 10, 24),
        sensorHaloMat
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.15;
      probeGroup.add(ring);

      layerGroups.sensors.add(probeGroup);
    });

    const aiHubPos = new THREE.Vector3(0.25, 3.25, -0.25);
    const aiRingOuter = new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.016, 12, 48),
      new THREE.MeshBasicMaterial({
        color: cGold,
        transparent: true,
        opacity: 0.7,
      })
    );
    aiRingOuter.rotation.x = Math.PI / 2.6;
    aiRingOuter.position.copy(aiHubPos);
    layerGroups.ai.add(aiRingOuter);

    const aiCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.14, 1),
      new THREE.MeshStandardMaterial({
        color: cCream,
        emissive: cGold,
        emissiveIntensity: 0.55,
        roughness: 0.2,
        metalness: 0.4,
        wireframe: true,
      })
    );
    aiCore.position.copy(aiHubPos);
    layerGroups.ai.add(aiCore);

    const aiFilamentMat = new THREE.MeshBasicMaterial({
      color: '#4CE0FF',
      transparent: true,
      opacity: 0.44,
    });
    const aiCurves = sensorPositions.map(([sx, sy, sz]) => {
      const start = new THREE.Vector3(sx, sy + 0.16, sz);
      const mid = start.clone().lerp(aiHubPos, 0.5);
      mid.y += 0.55;
      return new THREE.CatmullRomCurve3([start, mid, aiHubPos]);
    });
    aiCurves.forEach((curve) => {
      const filament = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 24, 0.011, 6, false),
        aiFilamentMat
      );
      layerGroups.ai.add(filament);
    });

    // 6. HOVER RAYCASTING PROXIES
    const hoverTargets: ProbeAnnotation[] = [
      {
        id: 'fish-tank',
        title: 'Aquaculture Rearing Basin',
        subtitle: 'Optical feeding ration & dissolved-oxygen protection',
        position: new THREE.Vector3(tankPos.x, 1.2, tankPos.z),
        size: [3.4, 2.0, 3.4],
      },
      {
        id: 'clarifier',
        title: 'Swirl Solids Clarifier',
        subtitle: 'Automated purge scheduling & 98.5% water retention',
        position: new THREE.Vector3(clarifierPos.x, 1.3, clarifierPos.z),
        size: [1.5, 1.8, 1.5],
      },
      {
        id: 'biofilter',
        title: 'Aerobic Nitrification Biofilter',
        subtitle: 'Predicts Nitrosomonas & Nitrospira load before spikes',
        position: new THREE.Vector3(bioPos.x, 1.25, bioPos.z),
        size: [1.5, 2.0, 1.5],
      },
      {
        id: 'raft-bed',
        title: 'DWC Hydroponic Raceway & Rhizosphere',
        subtitle: 'Canopy vision growth tracking & root-zone balance',
        position: new THREE.Vector3(bedCenter.x, 1.45, bedCenter.z),
        size: [3.4, 1.4, 2.2],
      },
      {
        id: 'ai-hub',
        title: 'Closed-Loop Sensor & AI Mesh',
        subtitle: 'Drift-corrected telemetry & deterministic hardware interlocks',
        position: aiHubPos.clone(),
        size: [1.4, 1.0, 1.4],
      },
    ];

    const BASE_FARM_SCALE = 1.28;
    ecosystemRoot.position.set(-0.88, -0.75, 0.8);
    ecosystemRoot.scale.setScalar(BASE_FARM_SCALE);

    const proxyMeshes: THREE.Mesh[] = [];
    const proxyMat = new THREE.MeshBasicMaterial({ visible: false });
    hoverTargets.forEach((target) => {
      const proxy = new THREE.Mesh(
        new THREE.BoxGeometry(target.size[0], target.size[1], target.size[2]),
        proxyMat
      );
      proxy.position.copy(target.position);
      proxy.layers.set(1);
      proxy.userData.annotation = target;
      ecosystemRoot.add(proxy);
      proxyMeshes.push(proxy);
    });

    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointerNdc = new THREE.Vector2();
    let lastRaycastAt = 0;

    const handlePointerMove = (e: PointerEvent) => {
      markUserActivity();
      const now = performance.now();
      if (now - lastRaycastAt < 45) return;
      lastRaycastAt = now;

      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(proxyMeshes, false);
      if (hits.length > 0) {
        const annotation = hits[0].object.userData.annotation as ProbeAnnotation;
        ecosystemRoot.updateMatrixWorld();
        _vec3.copy(annotation.position).applyMatrix4(ecosystemRoot.matrixWorld).project(camera);
        const screenX = ((_vec3.x + 1) / 2) * rect.width;
        const screenY = ((-_vec3.y + 1) / 2) * rect.height;
        renderer.domElement.style.cursor = 'pointer';
        setHoverInfo({
          title: annotation.title,
          subtitle: annotation.subtitle,
          x: Math.min(Math.max(screenX, 140), rect.width - 140),
          y: Math.min(Math.max(screenY - 26, 56), rect.height - 70),
        });
      } else {
        renderer.domElement.style.cursor = 'grab';
        setHoverInfo(null);
      }
    };

    const handlePointerLeave = () => {
      renderer.domElement.style.cursor = 'grab';
      setHoverInfo(null);
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || 1280;
      const h = mount.clientHeight || 720;
      const aspect = w / h;
      camera.aspect = aspect;
      // Higher visual field view under top bar while keeping the 3D ecosystem framed
      camera.fov = aspect < 1.55 ? Math.min(56, 44 + (1.55 - aspect) * 18) : 44;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    handleResize();
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(mount);

    const clock = new THREE.Clock();
    let frameId = 0;
    const timers: number[] = [];
    let disposed = false;
    let idleBlend = 0;
    let idleYaw = 0;
    let idlePhase = 0;
    let currentScale = BASE_FARM_SCALE;
    const projVec = new THREE.Vector3();

    const registerTimer = (id: number) => timers.push(id);

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();
      const nowMs = performance.now();

      // Gradual scale & rotate idle motion starts smoothly after 3.5 seconds of inactivity once the initial showcase run finishes
      const isIdle =
        !prefersReducedMotion &&
        !autoPlayActiveRef.current &&
        nowMs - lastActivityRef.current >= 3500;
      idleBlend = THREE.MathUtils.damp(idleBlend, isIdle ? 1 : 0, isIdle ? 1.35 : 3.2, delta);

      if (idleBlend > 0.001) {
        idleYaw += delta * 0.14 * idleBlend;
        idlePhase += delta * idleBlend;
        ecosystemRoot.rotation.y = idleYaw;
        const targetScale = BASE_FARM_SCALE * (1 + Math.sin(idlePhase * 0.48) * 0.036 * idleBlend);
        currentScale = THREE.MathUtils.damp(currentScale, targetScale, 2.2, delta);
        ecosystemRoot.scale.setScalar(currentScale);
      } else {
        currentScale = THREE.MathUtils.damp(currentScale, BASE_FARM_SCALE, 3.0, delta);
        ecosystemRoot.scale.setScalar(currentScale);
      }

      const activeStage = HERO_SCROLL_STAGES[stageIndexRef.current] ?? HERO_SCROLL_STAGES[0];
      const emphasized = new Set(activeStage.emphasizedLayers);

      // Subtle emphasis on active scroll-driven layer without hiding the ecosystem
      tracerMat.emissiveIntensity = emphasized.has('nutrients') ? 1.15 : 0.45;
      sensorHaloMat.emissiveIntensity = emphasized.has('sensors') ? 1.25 : 0.45;
      aiFilamentMat.opacity = emphasized.has('ai') ? 0.56 : 0.16;
      glassTankMat.opacity = isSoftwareGl
        ? emphasized.has('water')
          ? 0.42
          : 0.24
        : emphasized.has('water')
        ? 0.94
        : 0.72;

      // Smooth damped camera transition driven by horizontal scroll stage
      if (cameraTransitionRef.current.active) {
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          cameraTransitionRef.current.pos.x,
          3.8,
          delta
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          cameraTransitionRef.current.pos.y,
          3.8,
          delta
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          cameraTransitionRef.current.pos.z,
          3.8,
          delta
        );
        controls.target.x = THREE.MathUtils.damp(
          controls.target.x,
          cameraTransitionRef.current.target.x,
          4.0,
          delta
        );
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          cameraTransitionRef.current.target.y,
          4.0,
          delta
        );
        controls.target.z = THREE.MathUtils.damp(
          controls.target.z,
          cameraTransitionRef.current.target.z,
          4.0,
          delta
        );

        if (camera.position.distanceTo(cameraTransitionRef.current.pos) < 0.04) {
          cameraTransitionRef.current.active = false;
        }
      }

      if (!prefersReducedMotion) {
        for (let i = 0; i < fishActors.length; i++) {
          const f = fishActors[i];
          const t = elapsed * f.speed + f.phase;
          const x = tankPos.x + Math.cos(t) * f.radius;
          const z = tankPos.z + Math.sin(t) * f.radius;
          const y = f.y + Math.sin(t * 1.8) * 0.06;
          f.group.position.set(x, y, z);
          f.group.rotation.y = -t + Math.PI / 2;
          f.tail.rotation.y = Math.sin(elapsed * 7.5 + f.phase) * 0.34;
        }

        for (let i = 0; i < beadCount; i++) {
          const b = beadSeeds[i];
          const ang = b.angle + elapsed * 0.38 * b.speed;
          const bob = Math.sin(elapsed * 1.4 + i) * 0.06;
          _vec3.set(
            bioPos.x + Math.cos(ang) * b.radius,
            b.yBase + bob,
            bioPos.z + Math.sin(ang) * b.radius
          );
          _quat.setFromEuler(new THREE.Euler(elapsed * 0.6 + i, ang, 0));
          _scale.set(1, 1, 1);
          _mat4.compose(_vec3, _quat, _scale);
          bioBeads.setMatrixAt(i, _mat4);
        }
        bioBeads.instanceMatrix.needsUpdate = true;

        for (let i = 0; i < rootClusters.length; i++) {
          rootClusters[i].rotation.z = Math.sin(elapsed * 0.9 + i * 0.7) * 0.045;
        }

        for (let i = 0; i < tracerCount; i++) {
          const curve = fullLoopCurves[i % 4];
          const progress = (((elapsed * 0.14 + i / tracerCount) % 1) + 1) % 1;
          curve.getPointAt(progress, _vec3);
          _quat.identity();
          _scale.setScalar(1);
          _mat4.compose(_vec3, _quat, _scale);
          nutrientTracers.setMatrixAt(i, _mat4);
        }
        nutrientTracers.instanceMatrix.needsUpdate = true;

        aiCore.rotation.y = elapsed * 0.45;
        aiRingOuter.rotation.z = elapsed * 0.22;
      }

      controls.update();
      renderer.render(scene, camera);

      // Project live 3D element positions horizontally for subtle lower-half navbar color refraction
      if (typeof document !== 'undefined') {
        ecosystemRoot.updateMatrixWorld();
        const projectPct = (localVec: THREE.Vector3) => {
          projVec.copy(localVec).applyMatrix4(ecosystemRoot.matrixWorld).project(camera);
          return Math.max(4, Math.min(96, ((projVec.x + 1) * 0.5) * 100));
        };
        const rootStyle = document.documentElement.style;
        rootStyle.setProperty('--refract-gold-x', `${projectPct(tankPos).toFixed(1)}%`);
        rootStyle.setProperty('--refract-blue-x', `${projectPct(clarifierPos).toFixed(1)}%`);
        rootStyle.setProperty('--refract-cream-x', `${projectPct(bioPos).toFixed(1)}%`);
        rootStyle.setProperty('--refract-emerald-x', `${projectPct(bedCenter).toFixed(1)}%`);
        rootStyle.setProperty('--refract-ai-x', `${projectPct(aiHubPos).toFixed(1)}%`);
      }

      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, registerTimer);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      scheduleAfterDraw(renderer, tick, registerTimer);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      timers.forEach((id) => clearTimeout(id));
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      window.removeEventListener('scroll', markUserActivity);
      window.removeEventListener('wheel', markUserActivity);
      window.removeEventListener('pointerdown', markUserActivity);
      controls.dispose();
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
      disposeObject3D(scene);
      envTexture.dispose();
      shadowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full">
      <div
        ref={containerRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D visualization of an autonomous aquaponics ecosystem"
      />

      {hoverInfo && (
        <div
          className="popup-animate pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full squircle-inner border border-[var(--accent-gold)]/40 bg-[var(--green-900)]/95 px-3.5 py-2 text-left shadow-sm"
          style={{ left: hoverInfo.x, top: hoverInfo.y }}
        >
          <p className="text-xs font-semibold text-[var(--cream)] whitespace-nowrap">
            {hoverInfo.title}
          </p>
          <p className="text-[11px] font-mono text-[var(--accent-gold)] whitespace-nowrap mt-0.5">
            {hoverInfo.subtitle}
          </p>
        </div>
      )}
    </div>
  );
}
