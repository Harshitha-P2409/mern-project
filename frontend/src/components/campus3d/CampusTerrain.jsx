import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function createOrganicIslandShape() {
  const pts = [
    [-13.5, -10.5],
    [-8.5, -13.2],
    [0, -13.8],
    [8.8, -12.9],
    [13.4, -9.8],
    [14.2, -2.5],
    [13.6, 5.2],
    [10.2, 9.8],
    [3.5, 11.4],
    [-4.2, 11.2],
    [-10.8, 9.4],
    [-13.9, 4.4],
    [-14.2, -3.4],
  ];
  const curve = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const sampled = curve.getPoints(72);
  const shape = new THREE.Shape();
  shape.moveTo(sampled[0].x, sampled[0].y);
  for (let i = 1; i < sampled.length; i++) {
    shape.lineTo(sampled[i].x, sampled[i].y);
  }
  shape.closePath();
  return shape;
}

export function CampusTree({ position, variant = 'oak', scale = 1, reducedMotion = false }) {
  const crownRef = useRef();
  const offset = useMemo(() => (position[0] + position[2]) * 0.7, [position]);

  useFrame(({ clock }) => {
    if (reducedMotion || document.hidden || !crownRef.current) return;
    crownRef.current.rotation.z = Math.sin(clock.elapsedTime * 1.0 + offset) * 0.025;
  });

  const colors = {
    oak: ['#4f8a42', '#3f7334', '#639e52'],
    pine: ['#2c5e3b', '#1e462b', '#387248'],
    cherry: ['#f4a7c1', '#ec7fa6', '#fbcfe0'],
    willow: ['#659b47', '#4e7f35', '#7cb35c'],
  }[variant] || ['#4f8a42', '#3f7334', '#639e52'];

  return (
    <group position={position} scale={scale}>
      {/* Tapered Trunk + Root Flare */}
      <mesh position={[0, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.15, 0.9, 7]} />
        <meshStandardMaterial color="#6b442a" roughness={0.92} />
      </mesh>
      <group ref={crownRef} position={[0, 1.0, 0]}>
        {variant === 'pine' ? (
          <>
            <mesh position={[0, 0.05, 0]} castShadow>
              <coneGeometry args={[0.64, 0.95, 8]} />
              <meshStandardMaterial color={colors[1]} roughness={0.86} />
            </mesh>
            <mesh position={[0, 0.52, 0]} castShadow>
              <coneGeometry args={[0.48, 0.82, 8]} />
              <meshStandardMaterial color={colors[0]} roughness={0.84} />
            </mesh>
            <mesh position={[0, 0.94, 0]} castShadow>
              <coneGeometry args={[0.3, 0.58, 8]} />
              <meshStandardMaterial color={colors[2]} roughness={0.82} />
            </mesh>
          </>
        ) : (
          <>
            <mesh position={[0, 0.18, 0]} castShadow>
              <icosahedronGeometry args={[0.52, 1]} />
              <meshStandardMaterial color={colors[0]} roughness={0.82} />
            </mesh>
            <mesh position={[0.28, 0.02, 0.18]} castShadow>
              <icosahedronGeometry args={[0.36, 1]} />
              <meshStandardMaterial color={colors[1]} roughness={0.85} />
            </mesh>
            <mesh position={[-0.26, 0.06, -0.16]} castShadow>
              <icosahedronGeometry args={[0.37, 1]} />
              <meshStandardMaterial color={colors[2]} roughness={0.82} />
            </mesh>
            <mesh position={[0.04, 0.42, -0.12]} castShadow>
              <icosahedronGeometry args={[0.3, 1]} />
              <meshStandardMaterial color={colors[2]} roughness={0.8} />
            </mesh>
          </>
        )}
      </group>
    </group>
  );
}

export function StreetLamp({ position, lampIntensity }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.07, 0]}>
        <cylinderGeometry args={[0.09, 0.12, 0.14, 8]} />
        <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.72, 0]} castShadow>
        <cylinderGeometry args={[0.035, 0.05, 1.3, 7]} />
        <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.38, 0]}>
        <cylinderGeometry args={[0.11, 0.07, 0.16, 6]} />
        <meshStandardMaterial
          color="#fef3c7"
          emissive="#fbbf24"
          emissiveIntensity={lampIntensity > 0 ? 1.8 : 0.12}
        />
      </mesh>
      <mesh position={[0, 1.48, 0]}>
        <coneGeometry args={[0.14, 0.08, 6]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} />
      </mesh>
      {lampIntensity > 0 && (
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.95, 16]} />
          <meshBasicMaterial color="#fde68a" transparent opacity={0.18} />
        </mesh>
      )}
    </group>
  );
}

export function WoodenBench({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.22, 0]} castShadow>
        <boxGeometry args={[0.92, 0.07, 0.34]} />
        <meshStandardMaterial color="#8c542b" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.4, -0.13]} castShadow>
        <boxGeometry args={[0.92, 0.24, 0.06]} />
        <meshStandardMaterial color="#754320" roughness={0.84} />
      </mesh>
      <mesh position={[-0.36, 0.11, 0]}>
        <boxGeometry args={[0.07, 0.22, 0.3]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh position={[0.36, 0.11, 0]}>
        <boxGeometry args={[0.07, 0.22, 0.3]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
    </group>
  );
}

function StudyUmbrellaTable({ position, umbrellaColor = '#e2d5be' }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.26, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.06, 0.52, 8]} />
        <meshStandardMaterial color="#475569" />
      </mesh>
      <mesh position={[0, 0.54, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.42, 0.05, 14]} />
        <meshStandardMaterial color="#a16236" roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.02, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.96, 8]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      <mesh position={[0, 1.48, 0]} castShadow>
        <coneGeometry args={[0.78, 0.3, 12]} />
        <meshStandardMaterial color={umbrellaColor} roughness={0.7} />
      </mesh>
    </group>
  );
}

function BicycleRack({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.04, 0]}>
        <boxGeometry args={[1.5, 0.06, 0.35]} />
        <meshStandardMaterial color="#475569" metalness={0.5} />
      </mesh>
      {[-0.45, 0, 0.45].map((bx, idx) => (
        <group key={idx} position={[bx, 0.24, 0]}>
          <mesh position={[-0.14, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.14, 0.025, 6, 12]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh position={[0.14, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.14, 0.025, 6, 12]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh position={[0, 0.1, 0]}>
            <boxGeometry args={[0.28, 0.04, 0.04]} />
            <meshStandardMaterial color={['#ef4444', '#0ea5e9', '#10b981'][idx]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function CobblePath({ start, end, width = 1.05, y = 0.028, color = '#cfc0a8', borderColor = '#b3a38c' }) {
  const dx = end[0] - start[0];
  const dz = end[1] - start[1];
  const length = Math.sqrt(dx * dx + dz * dz);
  const angle = Math.atan2(dx, dz);
  const cx = (start[0] + end[0]) / 2;
  const cz = (start[1] + end[1]) / 2;

  return (
    <group position={[cx, y, cz]} rotation={[0, angle, 0]}>
      <mesh receiveShadow>
        <boxGeometry args={[width + 0.18, 0.03, length + 0.2]} />
        <meshStandardMaterial color={borderColor} roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.014, 0]} receiveShadow>
        <boxGeometry args={[width, 0.02, length + 0.1]} />
        <meshStandardMaterial color={color} roughness={0.88} />
      </mesh>
    </group>
  );
}

function StoneStaircase({ position, steps = 5, width = 1.7, height = 0.48, depth = 1.15 }) {
  const stepH = height / steps;
  const stepD = depth / steps;
  return (
    <group position={position}>
      {Array.from({ length: steps }).map((_, i) => (
        <mesh
          key={i}
          position={[0, stepH * (i + 0.5), -depth / 2 + stepD * (i + 0.5)]}
          receiveShadow
          castShadow
        >
          <boxGeometry args={[width, stepH * (i + 1), stepD + 0.02]} />
          <meshStandardMaterial color="#d4c6b0" roughness={0.88} />
        </mesh>
      ))}
      <mesh position={[-width / 2 - 0.08, height * 0.5, 0]} castShadow>
        <boxGeometry args={[0.14, height + 0.14, depth + 0.1]} />
        <meshStandardMaterial color="#b9aa94" roughness={0.9} />
      </mesh>
      <mesh position={[width / 2 + 0.08, height * 0.5, 0]} castShadow>
        <boxGeometry args={[0.14, height + 0.14, depth + 0.1]} />
        <meshStandardMaterial color="#b9aa94" roughness={0.9} />
      </mesh>
    </group>
  );
}

function ArchedWoodenBridge({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {[-0.85, -0.42, 0, 0.42, 0.85].map((bx, i) => {
        const archY = 0.22 + (1 - Math.abs(bx) / 1.05) * 0.28;
        return (
          <group key={i} position={[bx, archY, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.38, 0.09, 1.35]} />
              <meshStandardMaterial color="#8c5327" roughness={0.82} />
            </mesh>
            <mesh position={[0, 0.26, -0.62]} castShadow>
              <cylinderGeometry args={[0.035, 0.04, 0.48, 6]} />
              <meshStandardMaterial color="#6e3f1c" />
            </mesh>
            <mesh position={[0, 0.26, 0.62]} castShadow>
              <cylinderGeometry args={[0.035, 0.04, 0.48, 6]} />
              <meshStandardMaterial color="#6e3f1c" />
            </mesh>
          </group>
        );
      })}
      {/* Handrails */}
      <mesh position={[0, 0.66, -0.62]} castShadow>
        <boxGeometry args={[2.1, 0.06, 0.07]} />
        <meshStandardMaterial color="#754420" />
      </mesh>
      <mesh position={[0, 0.66, 0.62]} castShadow>
        <boxGeometry args={[2.1, 0.06, 0.07]} />
        <meshStandardMaterial color="#754420" />
      </mesh>
    </group>
  );
}

function FlowerBed({ position, width = 1.6, depth = 0.6, colors = ['#f472b6', '#fbbf24', '#fb7185'] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <boxGeometry args={[width, 0.12, depth]} />
        <meshStandardMaterial color="#4e3629" roughness={0.95} />
      </mesh>
      {[-0.45, -0.15, 0.15, 0.45].map((fx, i) => (
        <mesh key={i} position={[fx * (width / 1.4), 0.18, (i % 2 === 0 ? 1 : -1) * depth * 0.2]}>
          <dodecahedronGeometry args={[0.13, 0]} />
          <meshStandardMaterial color={colors[i % colors.length]} roughness={0.75} />
        </mesh>
      ))}
    </group>
  );
}

export default function CampusTerrain({ timeOfDay, lampIntensity, reducedMotion }) {
  const isNight = timeOfDay === 'night';
  const grassMain = isNight ? '#24452e' : timeOfDay === 'morning' ? '#6da056' : '#5e8f49';
  const grassEdge = isNight ? '#1b3623' : '#4a7639';
  const soilColor = isNight ? '#3d2c21' : '#6f513b';
  const rockColor = isNight ? '#475569' : '#78716c';
  const pathColor = isNight ? '#59544e' : '#d5c6af';
  const pathBorder = isNight ? '#3f3b37' : '#b5a48b';

  const islandGeo = useMemo(() => {
    const shape = createOrganicIslandShape();
    const g = new THREE.ExtrudeGeometry(shape, { depth: 1.45, bevelEnabled: true, bevelThickness: 0.18, bevelSize: 0.22, bevelSegments: 2 });
    g.rotateX(Math.PI / 2);
    return g;
  }, []);

  const topGrassGeo = useMemo(() => {
    const shape = createOrganicIslandShape();
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.18, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.1, bevelSegments: 2 });
    g.rotateX(Math.PI / 2);
    return g;
  }, []);

  const pondWaterRef = useRef();
  useFrame(({ clock }) => {
    if (reducedMotion || document.hidden || !pondWaterRef.current) return;
    pondWaterRef.current.position.y = 0.045 + Math.sin(clock.elapsedTime * 1.8) * 0.006;
  });

  return (
    <group>
      {/* Layered Floating University Diorama Island (top grass surface at y = 0.00) */}
      <mesh geometry={islandGeo} position={[0, -0.26, 0]} receiveShadow>
        <meshStandardMaterial color={soilColor} roughness={0.96} />
      </mesh>
      <mesh geometry={topGrassGeo} position={[0, -0.08, 0]} receiveShadow>
        <meshStandardMaterial color={grassMain} roughness={0.9} />
      </mesh>

      {/* Outer Grass Curb & Cliff Rocks */}
      {[
        [-12.5, -6.5, 0.75],
        [12.8, -5.8, 0.85],
        [-12.2, 6.2, 0.7],
        [11.4, 7.2, 0.9],
        [-3.5, 11.1, 0.8],
        [4.8, 10.9, 0.75],
        [0, -13.6, 0.95],
      ].map(([rx, rz, rs], idx) => (
        <mesh key={idx} position={[rx, -0.35, rz]} scale={rs} castShadow receiveShadow>
          <dodecahedronGeometry args={[0.9, 0]} />
          <meshStandardMaterial color={rockColor} roughness={0.92} />
        </mesh>
      ))}

      {/* Elevated Academic Terrace (Back District) */}
      <group position={[0, 0.24, -8.2]}>
        <mesh receiveShadow castShadow>
          <boxGeometry args={[18.8, 0.48, 8.8]} />
          <meshStandardMaterial color={grassEdge} roughness={0.9} />
        </mesh>
        {/* Cream Stone Retaining Wall along front of Terrace */}
        <mesh position={[0, 0, 4.44]} receiveShadow castShadow>
          <boxGeometry args={[19.0, 0.52, 0.24]} />
          <meshStandardMaterial color={isNight ? '#5c5852' : '#d6c8b2'} roughness={0.85} />
        </mesh>
      </group>

      {/* Two Grand Stone Staircases from Central Plaza to Academic Terrace */}
      <StoneStaircase position={[-2.8, 0.02, -3.35]} />
      <StoneStaircase position={[2.8, 0.02, -3.35]} />

      {/* Central Circular Fountain Plaza */}
      <group position={[0, 0.025, 2.0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[4.4, 36]} />
          <meshStandardMaterial color={pathBorder} roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[4.12, 36]} />
          <meshStandardMaterial color={pathColor} roughness={0.86} />
        </mesh>
        <mesh position={[0, 0.022, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <ringGeometry args={[2.3, 2.48, 32]} />
          <meshStandardMaterial color={pathBorder} roughness={0.88} />
        </mesh>
      </group>

      {/* Connected Warm Cobblestone Pathways between ALL Buildings */}
      <CobblePath start={[-2.8, -2.6]} end={[-2.8, 0.2]} width={1.2} color={pathColor} borderColor={pathBorder} />
      <CobblePath start={[2.8, -2.6]} end={[2.8, 0.2]} width={1.2} color={pathColor} borderColor={pathBorder} />
      <CobblePath start={[-2.8, -4.4]} end={[0, -5.0]} width={1.15} y={0.49} color={pathColor} borderColor={pathBorder} />
      <CobblePath start={[2.8, -4.4]} end={[0, -5.0]} width={1.15} y={0.49} color={pathColor} borderColor={pathBorder} />
      <CobblePath start={[0, -5.5]} end={[-3.2, -9.8]} width={1.0} y={0.49} color={pathColor} borderColor={pathBorder} />
      <CobblePath start={[0, -5.5]} end={[5.8, -8.5]} width={1.0} y={0.49} color={pathColor} borderColor={pathBorder} />
      <CobblePath start={[3.2, 0.6]} end={[6.8, -2.0]} width={1.1} color={pathColor} borderColor={pathBorder} />
      <CobblePath start={[-3.2, 0.6]} end={[-6.8, -1.8]} width={1.1} color={pathColor} borderColor={pathBorder} />
      <CobblePath start={[-3.6, 2.6]} end={[-6.8, 4.8]} width={1.05} color={pathColor} borderColor={pathBorder} />
      <CobblePath start={[3.6, 2.6]} end={[6.8, 4.8]} width={1.05} color={pathColor} borderColor={pathBorder} />
      <CobblePath start={[0, 5.2]} end={[0, 7.6]} width={1.1} color={pathColor} borderColor={pathBorder} />

      {/* Foreground Curved Pond & Arched Wooden Bridge */}
      <group position={[1.2, 0, 7.4]}>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[2.55, 28]} />
          <meshStandardMaterial color={isNight ? '#475569' : '#9ca3af'} roughness={0.9} />
        </mesh>
        <mesh ref={pondWaterRef} position={[0, 0.055, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[2.32, 28]} />
          <meshStandardMaterial
            color={isNight ? '#1e4b6e' : '#3b82a6'}
            emissive={isNight ? '#0e7490' : '#000000'}
            emissiveIntensity={isNight ? 0.35 : 0}
            roughness={0.18}
            metalness={0.15}
            transparent
            opacity={0.92}
          />
        </mesh>
        {/* Lily Pads */}
        {[-0.8, 0.65, -0.35].map((lx, i) => (
          <mesh key={i} position={[lx, 0.072, (i - 1) * 0.55]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.18, 10]} />
            <meshStandardMaterial color="#4d8b3e" roughness={0.8} />
          </mesh>
        ))}
        {/* Wooden Arched Bridge over Pond */}
        <ArchedWoodenBridge position={[0.1, 0, 0.1]} rotation={[0, 0.2, 0]} />
      </group>

      {/* Plaza Benches & Flower Beds */}
      <WoodenBench position={[-3.3, 0.03, 1.5]} rotation={[0, Math.PI / 2.2, 0]} />
      <WoodenBench position={[3.3, 0.03, 1.5]} rotation={[0, -Math.PI / 2.2, 0]} />
      <WoodenBench position={[-2.2, 0.03, 4.9]} rotation={[0, 0.35, 0]} />
      <WoodenBench position={[2.3, 0.03, 4.9]} rotation={[0, -0.35, 0]} />

      <FlowerBed position={[-4.5, 0.03, 0.2]} />
      <FlowerBed position={[4.5, 0.03, 0.2]} />
      <FlowerBed position={[-2.8, 0.03, 8.2]} colors={['#60a5fa', '#f472b6', '#fbbf24']} />
      <FlowerBed position={[4.4, 0.03, 8.1]} colors={['#fb7185', '#a78bfa', '#34d399']} />

      {/* Study Umbrella Tables & Bicycle Stand */}
      <StudyUmbrellaTable position={[-5.4, 0.03, 1.8]} umbrellaColor="#f5e6ca" />
      <StudyUmbrellaTable position={[5.2, 0.03, 1.9]} umbrellaColor="#dbeafe" />
      <BicycleRack position={[-9.5, 0.03, -0.4]} rotation={[0, 0.3, 0]} />

      {/* Vintage Street Lamps */}
      {[
        [-3.6, 0.03, 0.2],
        [3.6, 0.03, 0.2],
        [-3.6, 0.03, 3.8],
        [3.6, 0.03, 3.8],
        [-1.8, 0.5, -3.9],
        [1.8, 0.5, -3.9],
        [-1.6, 0.03, 6.2],
      ].map(([lx, ly, lz], idx) => (
        <StreetLamp key={idx} position={[lx, ly, lz]} lampIntensity={lampIntensity} />
      ))}

      {/* Varied Oak, Pine & Cherry Blossom Trees framing the Diorama */}
      <CampusTree position={[-10.5, 0.03, -5.8]} variant="pine" scale={1.15} reducedMotion={reducedMotion} />
      <CampusTree position={[-11.2, 0.03, 1.2]} variant="oak" scale={1.08} reducedMotion={reducedMotion} />
      <CampusTree position={[-9.8, 0.03, 7.6]} variant="cherry" scale={1.05} reducedMotion={reducedMotion} />
      <CampusTree position={[10.8, 0.03, -4.8]} variant="pine" scale={1.18} reducedMotion={reducedMotion} />
      <CampusTree position={[10.4, 0.03, 2.2]} variant="oak" scale={1.05} reducedMotion={reducedMotion} />
      <CampusTree position={[9.6, 0.03, 7.6]} variant="willow" scale={1.1} reducedMotion={reducedMotion} />
      <CampusTree position={[-3.4, 0.48, -5.4]} variant="cherry" scale={0.95} reducedMotion={reducedMotion} />
      <CampusTree position={[3.5, 0.48, -5.4]} variant="cherry" scale={0.95} reducedMotion={reducedMotion} />
      <CampusTree position={[-7.8, 0.48, -9.8]} variant="pine" scale={1.12} reducedMotion={reducedMotion} />
      <CampusTree position={[9.4, 0.48, -8.8]} variant="pine" scale={1.1} reducedMotion={reducedMotion} />
      <CampusTree position={[0.2, 0.48, -11.6]} variant="oak" scale={1.05} reducedMotion={reducedMotion} />
    </group>
  );
}
