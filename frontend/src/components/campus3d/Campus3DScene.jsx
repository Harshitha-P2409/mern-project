import React, { useRef, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { CAMPUS_BUILDINGS } from '../../data/campusBuildings';
import CampusTerrain from './CampusTerrain';
import CampusBuildingMesh from './CampusBuildings3D';
import CampusDecorations3D from './CampusDecorations3D';
import {
  WalkingStudent,
  SeatedStudent,
  SoftCloud,
  FlyingBird,
} from './CampusCharactersAndSky';

const TIME_PALETTES = {
  morning: {
    sky: '#e0f2fe',
    fog: '#f0f9ff',
    hemiSky: '#fef3c7',
    hemiGround: '#86efac',
    hemiIntensity: 0.72,
    sunColor: '#fde68a',
    sunIntensity: 1.15,
    sunPos: [20, 14, 10],
    windowEmissive: '#bae6fd',
    windowEmissiveIntensity: 0.12,
    lampIntensity: 0,
    cloudTint: '#fffbeb',
  },
  afternoon: {
    sky: '#bae6fd',
    fog: '#e0f2fe',
    hemiSky: '#e0f2fe',
    hemiGround: '#4ade80',
    hemiIntensity: 0.78,
    sunColor: '#fffbeb',
    sunIntensity: 1.35,
    sunPos: [14, 24, 14],
    windowEmissive: '#bae6fd',
    windowEmissiveIntensity: 0.08,
    lampIntensity: 0,
    cloudTint: '#ffffff',
  },
  sunset: {
    sky: '#fbcfe8',
    fog: '#fed7aa',
    hemiSky: '#f9a8d4',
    hemiGround: '#92400e',
    hemiIntensity: 0.72,
    sunColor: '#fb923c',
    sunIntensity: 1.3,
    sunPos: [-20, 9, 12],
    windowEmissive: '#fde047',
    windowEmissiveIntensity: 0.85,
    lampIntensity: 1.1,
    cloudTint: '#fed7aa',
  },
  night: {
    sky: '#182447',
    fog: '#1e2c54',
    hemiSky: '#a5b4fc',
    hemiGround: '#1e293b',
    hemiIntensity: 1.08,
    sunColor: '#e0e7ff',
    sunIntensity: 0.92,
    sunPos: [-12, 22, -10],
    windowEmissive: '#fde047',
    windowEmissiveIntensity: 1.45,
    lampIntensity: 2.2,
    cloudTint: '#475569',
  },
};

function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
  } catch {
    return false;
  }
}

const CAMPUS_CENTER = new THREE.Vector3(0, 0.6, -2.2);
const CAMPUS_BOX_SIZE = new THREE.Vector3(26, 5, 22);

function computeIdealZoom(width, height) {
  const isoWidth = CAMPUS_BOX_SIZE.x * 0.72 + CAMPUS_BOX_SIZE.z * 0.72;
  const isoHeight = CAMPUS_BOX_SIZE.y + (CAMPUS_BOX_SIZE.x + CAMPUS_BOX_SIZE.z) * 0.36;
  const zoomX = (width * 0.84) / isoWidth;
  const zoomY = (height * 0.84) / isoHeight;
  return THREE.MathUtils.clamp(Math.min(zoomX, zoomY), 16, 42);
}

function CameraRig({ focusTarget, resetTrigger, controlsRef, onZoomChange }) {
  const { camera, size } = useThree();
  const desiredTarget = useRef(CAMPUS_CENTER.clone());
  const gliding = useRef(false);
  const initialized = useRef(false);
  const lastReportedZoom = useRef(28);

  useEffect(() => {
    const idealZoom = computeIdealZoom(size.width, size.height);
    if (!initialized.current) {
      camera.zoom = idealZoom;
      camera.updateProjectionMatrix();
      if (controlsRef.current) {
        controlsRef.current.target.copy(CAMPUS_CENTER);
        controlsRef.current.update();
      }
      initialized.current = true;
      lastReportedZoom.current = idealZoom;
      onZoomChange?.(idealZoom);
    }
  }, [size.width, size.height, camera, controlsRef, onZoomChange]);

  useEffect(() => {
    if (focusTarget) {
      desiredTarget.current.set(focusTarget[0], focusTarget[1], focusTarget[2]);
      gliding.current = true;
    }
  }, [focusTarget]);

  useEffect(() => {
    if (resetTrigger > 0) {
      desiredTarget.current.copy(CAMPUS_CENTER);
      camera.zoom = computeIdealZoom(size.width, size.height);
      camera.updateProjectionMatrix();
      gliding.current = true;
    }
  }, [resetTrigger, camera, size.width, size.height]);

  useFrame((_, delta) => {
    if (!controlsRef.current) return;
    if (gliding.current) {
      controlsRef.current.target.lerp(desiredTarget.current, Math.min(1, delta * 5));
      if (controlsRef.current.target.distanceTo(desiredTarget.current) < 0.04) {
        gliding.current = false;
      }
      controlsRef.current.update();
    }
    controlsRef.current.target.x = THREE.MathUtils.clamp(controlsRef.current.target.x, -10, 10);
    controlsRef.current.target.z = THREE.MathUtils.clamp(controlsRef.current.target.z, -12, 8);
    controlsRef.current.target.y = THREE.MathUtils.clamp(controlsRef.current.target.y, 0, 3);

    if (Math.abs(camera.zoom - lastReportedZoom.current) > 1.5) {
      lastReportedZoom.current = camera.zoom;
      onZoomChange?.(camera.zoom);
    }
  });

  return null;
}

function WebGLFallbackCampus({ userLevel, selectedId, onSelect }) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-cq-secondary/60 text-center">
      <h3 className="text-base font-extrabold text-cq-text mb-1">Interactive Campus Directory</h3>
      <p className="text-xs text-cq-muted mb-5 max-w-md">
        3D WebGL rendering is unavailable on this device. Select any campus building below to navigate directly.
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl w-full">
        {CAMPUS_BUILDINGS.map((b) => {
          const unlocked = userLevel >= b.unlockLevel;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => onSelect(b)}
              className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                selectedId === b.id
                  ? 'bg-cq-accentSoft border-indigo-500'
                  : 'bg-cq-surface border-cq-border hover:border-cq-borderHover'
              }`}
            >
              <div className="text-xs font-extrabold text-cq-text">{b.name}</div>
              <div className="text-[11px] text-cq-muted mt-0.5">{b.subtitle}</div>
              <div className="text-[10px] font-bold mt-2 text-indigo-600 dark:text-violet-400">
                {unlocked ? 'Upgraded' : `Upgrade at L${b.unlockLevel}`}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SmoothEnvironmentController({ palette, reducedMotion, isNight }) {
  const { scene } = useThree();
  const fogRef = useRef();
  const hemiRef = useRef();
  const dirRef = useRef();
  const starsRef = useRef();

  const targetSky = useRef(new THREE.Color(palette.sky));
  const targetFog = useRef(new THREE.Color(palette.fog));
  const targetHemiSky = useRef(new THREE.Color(palette.hemiSky));
  const targetHemiGround = useRef(new THREE.Color(palette.hemiGround));
  const targetSunColor = useRef(new THREE.Color(palette.sunColor));
  const targetSunPos = useRef(new THREE.Vector3(...palette.sunPos));

  useEffect(() => {
    targetSky.current.set(palette.sky);
    targetFog.current.set(palette.fog);
    targetHemiSky.current.set(palette.hemiSky);
    targetHemiGround.current.set(palette.hemiGround);
    targetSunColor.current.set(palette.sunColor);
    targetSunPos.current.set(...palette.sunPos);
  }, [palette]);

  useEffect(() => {
    if (!scene.background) {
      scene.background = new THREE.Color(palette.sky);
    }
  }, [scene]);

  useFrame((_, delta) => {
    const t = reducedMotion ? 1 : Math.min(1, 1 - Math.exp(-delta * 2.6));

    if (scene.background && scene.background.isColor) {
      scene.background.lerp(targetSky.current, t);
    }
    if (fogRef.current) {
      fogRef.current.color.lerp(targetFog.current, t);
    }
    if (hemiRef.current) {
      hemiRef.current.color.lerp(targetHemiSky.current, t);
      hemiRef.current.groundColor.lerp(targetHemiGround.current, t);
      hemiRef.current.intensity = THREE.MathUtils.lerp(
        hemiRef.current.intensity,
        palette.hemiIntensity,
        t
      );
    }
    if (dirRef.current) {
      dirRef.current.color.lerp(targetSunColor.current, t);
      dirRef.current.intensity = THREE.MathUtils.lerp(
        dirRef.current.intensity,
        palette.sunIntensity,
        t
      );
      dirRef.current.position.lerp(targetSunPos.current, t);
    }
    if (starsRef.current) {
      const targetOpacity = isNight ? 0.85 : 0;
      starsRef.current.material.opacity = THREE.MathUtils.lerp(
        starsRef.current.material.opacity,
        targetOpacity,
        t
      );
      starsRef.current.visible = starsRef.current.material.opacity > 0.02;
    }
  });

  const starPositions = React.useMemo(() => {
    const arr = new Float32Array(90 * 3);
    for (let i = 0; i < 90; i++) {
      const angle = (i * 2.39996) % (Math.PI * 2);
      const r = 18 + (i % 7) * 3.2;
      arr[i * 3] = Math.cos(angle) * r;
      arr[i * 3 + 1] = 16 + (i % 5) * 2.4;
      arr[i * 3 + 2] = Math.sin(angle) * r;
    }
    return arr;
  }, []);

  return (
    <>
      <fog ref={fogRef} attach="fog" args={[palette.fog, 42, 85]} />
      <hemisphereLight ref={hemiRef} args={[palette.hemiSky, palette.hemiGround, palette.hemiIntensity]} />
      <directionalLight
        ref={dirRef}
        position={palette.sunPos}
        color={palette.sunColor}
        intensity={palette.sunIntensity}
        castShadow
        shadow-bias={-0.0004}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
      />
      {isNight && (
        <mesh position={[-14, 18, -14]}>
          <sphereGeometry args={[1.15, 16, 16]} />
          <meshBasicMaterial color="#fef9c3" />
        </mesh>
      )}
      <points ref={starsRef} visible={isNight}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={90}
            array={starPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#fef9c3"
          size={0.22}
          transparent
          opacity={isNight ? 0.85 : 0}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </>
  );
}

export default function Campus3DScene({
  userLevel = 1,
  timeOfDay = 'afternoon',
  selectedBuilding,
  focusTarget,
  showAllLabels = false,
  onSelectBuilding,
  zoomCommand,
  resetTrigger,
  reducedMotion = false,
  placedDecorations = [],
  decorateMode = false,
  selectedZoneId = null,
  onSelectZone,
}) {
  const [hoveredId, setHoveredId] = useState(null);
  const [currentZoom, setCurrentZoom] = useState(28);
  const [webglSupported] = useState(() => isWebGLAvailable());
  const controlsRef = useRef();
  const palette = TIME_PALETTES[timeOfDay] || TIME_PALETTES.afternoon;

  useEffect(() => {
    if (!zoomCommand || !controlsRef.current) return;
    const cam = controlsRef.current.object;
    cam.zoom = THREE.MathUtils.clamp(cam.zoom + (zoomCommand.delta || 0), 14, 62);
    cam.updateProjectionMatrix();
    setCurrentZoom(cam.zoom);
  }, [zoomCommand]);

  if (!webglSupported) {
    return (
      <WebGLFallbackCampus
        userLevel={userLevel}
        selectedId={selectedBuilding?.id}
        onSelect={onSelectBuilding}
      />
    );
  }

  return (
    <Canvas
      orthographic
      shadows
      dpr={[1, 1.5]}
      camera={{ position: [19, 16.5, 19], zoom: 28, near: 0.1, far: 130 }}
      gl={{ antialias: true, powerPreference: 'default' }}
    >
      <SmoothEnvironmentController
        palette={palette}
        reducedMotion={reducedMotion}
        isNight={timeOfDay === 'night'}
      />

      <CampusTerrain
        timeOfDay={timeOfDay}
        lampIntensity={palette.lampIntensity}
        reducedMotion={reducedMotion}
      />

      {CAMPUS_BUILDINGS.map((b) => (
        <CampusBuildingMesh
          key={b.id}
          building={b}
          userLevel={userLevel}
          isSelected={selectedBuilding?.id === b.id}
          isHovered={hoveredId === b.id}
          showLabel={showAllLabels && currentZoom >= 20}
          onSelect={onSelectBuilding}
          onHover={setHoveredId}
          palette={palette}
          reducedMotion={reducedMotion}
        />
      ))}

      <CampusDecorations3D
        placedDecorations={placedDecorations}
        decorateMode={decorateMode}
        selectedZoneId={selectedZoneId}
        onSelectZone={onSelectZone}
        isNight={timeOfDay === 'night'}
        reducedMotion={reducedMotion}
      />

      {/* Articulated Walking & Seated Students along Actual Pathways & Benches */}
      <WalkingStudent
        waypoints={[
          [-3.0, 0.06, 0.4],
          [3.0, 0.06, 0.4],
          [3.2, 0.06, 3.6],
          [-3.2, 0.06, 3.6],
        ]}
        shirtColor="#4f46e5"
        hairColor="#2c1b18"
        speed={0.85}
        reducedMotion={reducedMotion}
      />
      <WalkingStudent
        waypoints={[
          [-5.6, 0.06, -1.2],
          [0, 0.06, 0.5],
          [5.6, 0.06, -1.2],
        ]}
        shirtColor="#e11d48"
        hairColor="#b45309"
        speed={0.72}
        reducedMotion={reducedMotion}
      />
      <WalkingStudent
        waypoints={[
          [-2.2, 0.06, 5.2],
          [0, 0.06, 5.6],
          [2.8, 0.06, 5.2],
        ]}
        shirtColor="#059669"
        hairColor="#1e293b"
        speed={0.65}
        reducedMotion={reducedMotion}
      />
      <SeatedStudent position={[-3.3, 0.06, 1.5]} rotation={[0, Math.PI / 2.2, 0]} shirtColor="#0284c7" />
      <SeatedStudent position={[3.3, 0.06, 1.5]} rotation={[0, -Math.PI / 2.2, 0]} shirtColor="#7c3aed" />
      <SeatedStudent position={[-2.2, 0.06, 4.9]} rotation={[0, 0.35, 0]} shirtColor="#d97706" />

      {/* Soft Clouds & Birds */}
      <SoftCloud position={[-7.5, 9.8, -8.5]} speed={0.18} tint={palette.cloudTint} reducedMotion={reducedMotion} />
      <SoftCloud position={[6.8, 10.4, -5.5]} speed={0.14} tint={palette.cloudTint} reducedMotion={reducedMotion} />
      <FlyingBird center={[0, 6.4, -2]} radius={5.5} speed={0.45} reducedMotion={reducedMotion} />
      <FlyingBird center={[1, 7.0, -3]} radius={4.0} speed={-0.38} reducedMotion={reducedMotion} />

      <OrbitControls
        ref={controlsRef}
        enableRotate
        enablePan
        enableZoom
        minZoom={14}
        maxZoom={62}
        minPolarAngle={Math.PI / 5}
        maxPolarAngle={Math.PI / 2.6}
        target={[0, 0.6, -2.2]}
      />

      <CameraRig
        focusTarget={focusTarget}
        resetTrigger={resetTrigger}
        controlsRef={controlsRef}
        onZoomChange={setCurrentZoom}
      />
    </Canvas>
  );
}
