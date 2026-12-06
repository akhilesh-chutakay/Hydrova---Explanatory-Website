import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  detectSoftwareWebGL,
  disposeObject3D,
  getThemeColor,
  scheduleAfterDraw,
} from './threeUtils';

export type CutawayStageKey = 'overview' | 'tank' | 'clarifier' | 'biofilter' | 'raceway';

const STAGE_DETAILS: Record<
  CutawayStageKey,
  {
    label: string;
    boundaryNote: string;
    aiHelp: string;
    position: [number, number, number];
    target: [number, number, number];
  }
> = {
  overview: {
    label: 'Full Hydraulic Loop',
    boundaryNote: 'Closed system boundary: ~98.5% daily volume recirculated; 1.5% makeup for evapotranspiration & sludge purge.',
    aiHelp: 'Hydrova AI: Synchronizes pump speeds and makeup dosing across the closed loop to cut energy and water loss.',
    position: [6.8, 4.4, 7.6],
    target: [0, 0.7, 0],
  },
  tank: {
    label: '1. Fish Rearing Basin',
    boundaryNote: 'Inputs: 32% protein feed + O2. Output: ammonia-rich effluent & settleable solids (~65–75% of feed N).',
    aiHelp: 'Hydrova AI: Tracks feeding vigor and predicts post-meal oxygen demand before DO drops.',
    position: [-4.6, 2.8, 4.4],
    target: [-2.6, 0.8, 0],
  },
  clarifier: {
    label: '2. Swirl Solids Clarifier',
    boundaryNote: 'Gravity vortex removes >60 um organic particulates (<30 min HRT), preventing heterotrophic biofilter fouling.',
    aiHelp: 'Hydrova AI: Schedules automated clarifier purges from feed load and turbidity trends.',
    position: [-2.0, 2.9, 4.2],
    target: [-0.8, 0.9, -0.5],
  },
  biofilter: {
    label: '3. Moving-Bed Biofilter',
    boundaryNote: 'High-surface-area media hosts aerobic Nitrosomonas & Nitrospira oxidizing toxic TAN into plant-available NO3-.',
    aiHelp: 'Hydrova AI: Estimates nitrification headroom and flags dissolved-oxygen dips early.',
    position: [1.4, 2.9, 4.2],
    target: [0.8, 0.9, -0.5],
  },
  raceway: {
    label: '4. DWC Raceway & Sump',
    boundaryNote: 'Plant roots strip dissolved NO3-, P & micronutrients; gravity sump buffers level before low-head pump return.',
    aiHelp: 'Hydrova AI: Balances sump flow and predicts nitrate uptake across crop stages.',
    position: [4.8, 2.8, 4.8],
    target: [2.6, 0.85, 0.2],
  },
};

const _vec3 = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3(1, 1, 1);

export function WaterCutawayScene() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [activeStage, setActiveStage] = useState<CutawayStageKey>('overview');

  const stageTargetRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(...STAGE_DETAILS.overview.position),
    target: new THREE.Vector3(...STAGE_DETAILS.overview.target),
  });

  const handleStageSelect = (stage: CutawayStageKey) => {
    setActiveStage(stage);
    const info = STAGE_DETAILS[stage];
    stageTargetRef.current = {
      active: true,
      pos: new THREE.Vector3(...info.position),
      target: new THREE.Vector3(...info.target),
    };
  };

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = mount.clientWidth || 720;
    const height = mount.clientHeight || 420;

    const cGreen900 = getThemeColor('--green-900');
    const cGreen700 = getThemeColor('--green-700');
    const cGreen600 = getThemeColor('--green-600');
    const cGold = getThemeColor('--accent-gold');
    const cCream = getThemeColor('--cream');
    const cInk = getThemeColor('--ink');

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(cGreen900);
    scene.fog = new THREE.Fog(cGreen900, 14, 28);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 80);
    camera.position.set(...STAGE_DETAILS.overview.position);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    mount.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    scene.add(new THREE.HemisphereLight(cCream, cInk, 0.9));
    const keyLight = new THREE.DirectionalLight(cCream, 1.6);
    keyLight.position.set(6, 10, 7);
    scene.add(keyLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...STAGE_DETAILS.overview.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 4.2;
    controls.maxDistance = 13.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.08;

    const onStart = () => {
      stageTargetRef.current.active = false;
    };
    controls.addEventListener('start', onStart);

    // Architectural Cutaway Base Deck
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(8.2, 0.14, 4.4),
      new THREE.MeshStandardMaterial({
        color: cInk,
        roughness: 0.85,
        metalness: 0.1,
      })
    );
    deck.position.set(0, -0.07, 0);
    scene.add(deck);

    // Cutaway Vessel Material (half-section open)
    const wallMat = new THREE.MeshStandardMaterial({
      color: cGreen700,
      roughness: 0.45,
      metalness: 0.25,
      side: THREE.DoubleSide,
    });
    const waterCutMat = new THREE.MeshPhysicalMaterial({
      color: '#006EFF',
      emissive: '#004DFF',
      emissiveIntensity: 0.78,
      roughness: 0.14,
      clearcoat: 0.42,
      transparent: true,
      opacity: 0.76,
      depthWrite: false,
    });

    // 1. Cutaway Fish Tank (240-deg arc cutaway)
    const tankShell = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.15, 1.35, 36, 1, true, Math.PI * 0.35, Math.PI * 1.45),
      wallMat
    );
    tankShell.position.set(-2.6, 0.72, 0);
    scene.add(tankShell);

    const tankWater = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.1, 1.12, 32),
      waterCutMat
    );
    tankWater.position.set(-2.6, 0.6, 0);
    scene.add(tankWater);

    // 2. Cutaway Swirl Clarifier
    const clarifierShell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.5, 1.15, 24, 1, true, Math.PI * 0.25, Math.PI * 1.5),
      wallMat
    );
    clarifierShell.position.set(-0.85, 0.82, -0.5);
    scene.add(clarifierShell);

    const sludgeCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.48, 0.45, 24),
      new THREE.MeshStandardMaterial({ color: cGold, roughness: 0.8 })
    );
    sludgeCone.rotation.x = Math.PI;
    sludgeCone.position.set(-0.85, 0.18, -0.5);
    scene.add(sludgeCone);

    // 3. Cutaway Biofilter
    const bioShell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.52, 0.52, 1.25, 24, 1, true, Math.PI * 0.25, Math.PI * 1.5),
      wallMat
    );
    bioShell.position.set(0.75, 0.72, -0.5);
    scene.add(bioShell);

    const bioWater = new THREE.Mesh(
      new THREE.CylinderGeometry(0.49, 0.49, 1.1, 24),
      waterCutMat
    );
    bioWater.position.set(0.75, 0.65, -0.5);
    scene.add(bioWater);

    // 4. Raceway & Sump Return
    const racewayBed = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.48, 1.65),
      wallMat
    );
    racewayBed.position.set(2.55, 0.92, 0.15);
    scene.add(racewayBed);

    const racewayWater = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.36, 1.54),
      waterCutMat
    );
    racewayWater.position.set(2.55, 0.98, 0.15);
    scene.add(racewayWater);

    const sumpTank = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.44, 0.95),
      waterCutMat
    );
    sumpTank.position.set(2.4, 0.28, 1.25);
    scene.add(sumpTank);

    // Crop leaves along raceway
    const cropMat = new THREE.MeshStandardMaterial({ color: cGreen700, roughness: 0.55 });
    for (let cx = 1.8; cx <= 3.3; cx += 0.5) {
      for (let cz = -0.3; cz <= 0.6; cz += 0.45) {
        const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 1), cropMat);
        crown.scale.set(1.2, 0.7, 1.2);
        crown.position.set(cx, 1.28, cz);
        scene.add(crown);
      }
    }

    // Closed hydraulic flow curve + animated water packets
    const flowCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-2.6, 0.55, 0.0),
        new THREE.Vector3(-1.65, 0.55, -0.3),
        new THREE.Vector3(-0.85, 1.25, -0.5),
        new THREE.Vector3(0.0, 1.2, -0.5),
        new THREE.Vector3(0.75, 1.15, -0.5),
        new THREE.Vector3(1.55, 1.05, 0.15),
        new THREE.Vector3(3.4, 1.02, 0.15),
        new THREE.Vector3(2.4, 0.3, 1.25),
        new THREE.Vector3(-0.5, 0.25, 1.25),
        new THREE.Vector3(-2.2, 1.25, 0.7),
      ],
      true
    );

    const flowTube = new THREE.Mesh(
      new THREE.TubeGeometry(flowCurve, 72, 0.04, 10, true),
      new THREE.MeshStandardMaterial({
        color: '#007BFF',
        emissive: '#0055FF',
        emissiveIntensity: 0.68,
        transparent: true,
        opacity: 0.84,
        roughness: 0.18,
      })
    );
    scene.add(flowTube);

    const packetCount = 24;
    const packetMesh = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.055, 10, 10),
      new THREE.MeshStandardMaterial({
        color: cCream,
        emissive: '#008EFF',
        emissiveIntensity: 0.96,
      }),
      packetCount
    );
    packetMesh.frustumCulled = false;
    scene.add(packetMesh);

    const handleResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || 720;
      const h = mount.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(mount);

    const clock = new THREE.Clock();
    let frameId = 0;
    const timers: number[] = [];
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();

      if (stageTargetRef.current.active) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, stageTargetRef.current.pos.x, 4.5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, stageTargetRef.current.pos.y, 4.5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, stageTargetRef.current.pos.z, 4.5, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, stageTargetRef.current.target.x, 4.5, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, stageTargetRef.current.target.y, 4.5, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, stageTargetRef.current.target.z, 4.5, delta);
        if (camera.position.distanceTo(stageTargetRef.current.pos) < 0.04) {
          stageTargetRef.current.active = false;
        }
      }

      if (!prefersReducedMotion) {
        for (let i = 0; i < packetCount; i++) {
          const t = ((elapsed * 0.1 + i / packetCount) % 1 + 1) % 1;
          flowCurve.getPointAt(t, _vec3);
          _quat.identity();
          _mat4.compose(_vec3, _quat, _scale);
          packetMesh.setMatrixAt(i, _mat4);
        }
        packetMesh.instanceMatrix.needsUpdate = true;
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, (id) => timers.push(id));
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      scheduleAfterDraw(renderer, tick, (id) => timers.push(id));
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      timers.forEach((id) => clearTimeout(id));
      ro.disconnect();
      controls.removeEventListener('start', onStart);
      controls.dispose();
      disposeObject3D(scene);
      envTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  const currentStage = STAGE_DETAILS[activeStage];

  return (
    <div className="squircle-card border border-[var(--accent-gold)]/30 bg-[var(--green-900)] overflow-hidden">
      <div className="relative h-[380px] sm:h-[420px] w-full">
        <div
          ref={mountRef}
          className="w-full h-full cursor-grab active:cursor-grabbing"
          aria-label="Interactive 3D cutaway of water circulation and filtration boundaries"
        />
        <div className="pointer-events-none absolute top-4 left-4 right-4 flex justify-between items-start gap-4">
          <div className="squircle-inner border border-[var(--accent-gold)]/35 bg-[var(--ink)]/95 px-3.5 py-2 max-w-md">
            <p className="text-xs font-semibold text-[var(--cream)]">{currentStage.label}</p>
            <p className="text-xs text-[var(--cream)]/85 mt-0.5 leading-relaxed">
              {currentStage.boundaryNote}
            </p>
            <p className="text-[11px] font-mono text-[var(--accent-gold)] mt-1 leading-relaxed">
              {currentStage.aiHelp}
            </p>
          </div>
        </div>
      </div>

      {/* Stage Focus Controls */}
      <div className="border-t border-[var(--accent-gold)]/25 bg-[var(--ink)] px-4 py-3 flex flex-wrap items-center gap-1.5">
        {(Object.keys(STAGE_DETAILS) as CutawayStageKey[]).map((key) => {
          const active = activeStage === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => handleStageSelect(key)}
              className={`squircle-btn px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                active
                  ? 'bg-[var(--green-900)] text-[var(--cream)] border-[var(--accent-gold)]'
                  : 'bg-[var(--green-700)]/45 border-transparent text-[var(--cream)]/85 hover:text-[var(--cream)] hover:bg-[var(--green-600)]'
              }`}
            >
              {STAGE_DETAILS[key].label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
