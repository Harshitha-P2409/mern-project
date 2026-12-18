import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/* Articulated Miniature Walking Student (legs, torso, backpack, head, hair, swinging limbs) */
export function WalkingStudent({
  waypoints,
  speed = 0.85,
  shirtColor = '#4f46e5',
  hairColor = '#2c1b18',
  reducedMotion = false,
}) {
  const groupRef = useRef();
  const leftLegRef = useRef();
  const rightLegRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const progressRef = useRef(Math.random() * waypoints.length);

  useFrame(({ clock }, delta) => {
    if (reducedMotion || document.hidden || !groupRef.current || waypoints.length < 2) return;
    progressRef.current = (progressRef.current + delta * speed * 0.24) % waypoints.length;
    const idx = Math.floor(progressRef.current);
    const nextIdx = (idx + 1) % waypoints.length;
    const t = progressRef.current - idx;
    const a = waypoints[idx];
    const b = waypoints[nextIdx];
    const x = THREE.MathUtils.lerp(a[0], b[0], t);
    const z = THREE.MathUtils.lerp(a[2], b[2], t);

    const stride = Math.sin(clock.elapsedTime * 7.5 * speed);
    groupRef.current.position.set(x, 0.08 + Math.abs(stride) * 0.025, z);
    groupRef.current.rotation.y = Math.atan2(b[0] - a[0], b[2] - a[2]);

    if (leftLegRef.current) leftLegRef.current.rotation.x = stride * 0.45;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -stride * 0.45;
    if (leftArmRef.current) leftArmRef.current.rotation.x = -stride * 0.35;
    if (rightArmRef.current) rightArmRef.current.rotation.x = stride * 0.35;
  });

  return (
    <group ref={groupRef} position={waypoints[0]}>
      {/* Legs */}
      <mesh ref={leftLegRef} position={[-0.045, 0.1, 0]} castShadow>
        <boxGeometry args={[0.055, 0.18, 0.055]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh ref={rightLegRef} position={[0.045, 0.1, 0]} castShadow>
        <boxGeometry args={[0.055, 0.18, 0.055]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      {/* Torso */}
      <mesh position={[0, 0.27, 0]} castShadow>
        <boxGeometry args={[0.16, 0.2, 0.1]} />
        <meshStandardMaterial color={shirtColor} roughness={0.75} />
      </mesh>
      {/* Backpack */}
      <mesh position={[0, 0.27, -0.07]} castShadow>
        <boxGeometry args={[0.12, 0.15, 0.05]} />
        <meshStandardMaterial color="#d97706" />
      </mesh>
      {/* Arms */}
      <mesh ref={leftArmRef} position={[-0.11, 0.26, 0]}>
        <boxGeometry args={[0.045, 0.16, 0.045]} />
        <meshStandardMaterial color={shirtColor} />
      </mesh>
      <mesh ref={rightArmRef} position={[0.11, 0.26, 0]}>
        <boxGeometry args={[0.045, 0.16, 0.045]} />
        <meshStandardMaterial color={shirtColor} />
      </mesh>
      {/* Head & Hair */}
      <mesh position={[0, 0.45, 0]} castShadow>
        <sphereGeometry args={[0.085, 10, 10]} />
        <meshStandardMaterial color="#f1c27d" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.49, -0.01]}>
        <sphereGeometry args={[0.088, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
        <meshStandardMaterial color={hairColor} roughness={0.85} />
      </mesh>
    </group>
  );
}

/* Seated Student on Bench / Study Area */
export function SeatedStudent({ position, rotation = [0, 0, 0], shirtColor = '#0d9488' }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.34, 0]} castShadow>
        <boxGeometry args={[0.15, 0.19, 0.1]} />
        <meshStandardMaterial color={shirtColor} />
      </mesh>
      <mesh position={[0, 0.23, 0.07]}>
        <boxGeometry args={[0.14, 0.06, 0.14]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh position={[0, 0.5, 0]} castShadow>
        <sphereGeometry args={[0.08, 10, 10]} />
        <meshStandardMaterial color="#e0ac69" />
      </mesh>
    </group>
  );
}

/* Soft Multi-Puff Atmospheric Cloud */
export function SoftCloud({ position, speed = 0.2, tint = '#ffffff', reducedMotion = false }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (reducedMotion || document.hidden || !ref.current) return;
    ref.current.position.x = position[0] + Math.sin(clock.elapsedTime * speed) * 2.2;
  });

  return (
    <group ref={ref} position={position}>
      {[
        [0, 0, 0, 0.75],
        [0.65, -0.1, 0.1, 0.55],
        [-0.6, -0.12, -0.05, 0.52],
        [0.25, 0.18, -0.1, 0.48],
      ].map(([cx, cy, cz, r], i) => (
        <mesh key={i} position={[cx, cy, cz]}>
          <sphereGeometry args={[r, 12, 10]} />
          <meshStandardMaterial color={tint} transparent opacity={0.55} roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

/* Flying Bird */
export function FlyingBird({ center = [0, 6.5, -2], radius = 5, speed = 0.45, reducedMotion = false }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (reducedMotion || document.hidden || !ref.current) return;
    const t = clock.elapsedTime * speed;
    ref.current.position.set(
      center[0] + Math.cos(t) * radius,
      center[1] + Math.sin(t * 2) * 0.3,
      center[2] + Math.sin(t) * radius
    );
    ref.current.rotation.y = -t;
  });

  return (
    <group ref={ref} position={[center[0] + radius, center[1], center[2]]}>
      <mesh rotation={[0, 0, 0.25]} position={[-0.1, 0, 0]}>
        <boxGeometry args={[0.2, 0.03, 0.07]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh rotation={[0, 0, -0.25]} position={[0.1, 0, 0]}>
        <boxGeometry args={[0.2, 0.03, 0.07]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
    </group>
  );
}
