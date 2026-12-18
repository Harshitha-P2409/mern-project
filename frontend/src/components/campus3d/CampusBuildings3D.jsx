import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { WoodenBench } from './CampusTerrain';

function WindowGrid({ rows, cols, width, height, z, yBase, winMat, frameColor = '#ede3d2', xOffset = 0 }) {
  const items = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = xOffset + (c - (cols - 1) / 2) * (width / cols);
      const wy = yBase + r * (height / rows);
      items.push(
        <group key={`${r}-${c}`} position={[wx, wy, z]}>
          <mesh>
            <boxGeometry args={[0.28, 0.38, 0.05]} />
            <meshStandardMaterial color={frameColor} roughness={0.85} />
          </mesh>
          <mesh position={[0, 0, 0.015]}>
            <boxGeometry args={[0.2, 0.3, 0.04]} />
            {winMat}
          </mesh>
        </group>
      );
    }
  }
  return <>{items}</>;
}

export default function CampusBuildingMesh({
  building,
  userLevel,
  isSelected,
  isHovered,
  showLabel,
  onSelect,
  onHover,
  palette,
  reducedMotion,
}) {
  const unlocked = userLevel >= building.unlockLevel;
  const flagRef = useRef();
  const fountainWaterRef = useRef();

  useFrame(({ clock }) => {
    if (reducedMotion || document.hidden) return;
    if (flagRef.current) {
      flagRef.current.rotation.y = Math.sin(clock.elapsedTime * 2.4) * 0.2;
    }
    if (fountainWaterRef.current) {
      const s = 1 + Math.sin(clock.elapsedTime * 4) * 0.1;
      fountainWaterRef.current.scale.set(s, 1 + Math.cos(clock.elapsedTime * 4) * 0.12, s);
    }
  });

  const winMat = (
    <meshStandardMaterial
      color="#dbeafe"
      emissive={palette.windowEmissive}
      emissiveIntensity={palette.windowEmissiveIntensity}
      roughness={0.22}
    />
  );

  // Elevated Academic Terrace buildings sit +0.48 above main courtyard
  const onTerrace = ['academic', 'activity', 'research'].includes(building.id);
  const baseElevation = onTerrace ? 0.48 : 0.04;
  const pos = [building.position[0], baseElevation, building.position[2]];

  const highlightRing = isSelected || isHovered;
  const showFloatingLabel = isSelected || isHovered || showLabel;

  return (
    <group
      position={pos}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(building);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        onHover(building.id);
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
        onHover(null);
      }}
    >
      {/* Selection / Hover Ring */}
      {highlightRing && (
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.25, 2.55, 32]} />
          <meshBasicMaterial color={isSelected ? '#f59e0b' : '#4f46e5'} />
        </mesh>
      )}

      {/* A. MAIN ACADEMIC HALL (Grand Red-Brick + Clock Tower + Terracotta Roofs) */}
      {building.id === 'academic' && (
        <group>
          <mesh position={[0, 0.12, 0]} receiveShadow castShadow>
            <boxGeometry args={[4.4, 0.24, 2.5]} />
            <meshStandardMaterial color="#d4c6b0" roughness={0.88} />
          </mesh>
          {/* Main Brick Wings */}
          <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.1, 1.65, 2.15]} />
            <meshStandardMaterial color="#9e4334" roughness={0.84} />
          </mesh>
          {/* Cream Stone Cornice & Quoins */}
          <mesh position={[0, 1.88, 0]}>
            <boxGeometry args={[4.22, 0.12, 2.26]} />
            <meshStandardMaterial color="#ede3d2" roughness={0.8} />
          </mesh>
          {/* Left & Right Pitched Terracotta Roofs */}
          <mesh position={[-1.08, 2.25, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[1.45, 0.72, 4]} />
            <meshStandardMaterial color="#a8432b" roughness={0.76} />
          </mesh>
          <mesh position={[1.08, 2.25, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[1.45, 0.72, 4]} />
            <meshStandardMaterial color="#a8432b" roughness={0.76} />
          </mesh>
          {/* Chimneys */}
          <mesh position={[-1.85, 2.42, 0]} castShadow>
            <boxGeometry args={[0.26, 0.7, 0.26]} />
            <meshStandardMaterial color="#873527" />
          </mesh>
          <mesh position={[1.85, 2.42, 0]} castShadow>
            <boxGeometry args={[0.26, 0.7, 0.26]} />
            <meshStandardMaterial color="#873527" />
          </mesh>
          {/* Tall Central Brick Clock Tower */}
          <mesh position={[0, 2.45, 0.08]} castShadow>
            <boxGeometry args={[1.15, 2.7, 1.15]} />
            <meshStandardMaterial color="#9e4334" roughness={0.8} />
          </mesh>
          <mesh position={[0, 3.82, 0.08]}>
            <boxGeometry args={[1.28, 0.12, 1.28]} />
            <meshStandardMaterial color="#ede3d2" />
          </mesh>
          {/* Lantern Cupola & Slate Dome */}
          <mesh position={[0, 4.15, 0.08]} castShadow>
            <cylinderGeometry args={[0.42, 0.48, 0.56, 8]} />
            <meshStandardMaterial color="#ede3d2" roughness={0.75} />
          </mesh>
          <mesh position={[0, 4.62, 0.08]} castShadow>
            <sphereGeometry args={[0.42, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#3b4252" metalness={0.35} roughness={0.45} />
          </mesh>
          <mesh position={[0, 5.15, 0.08]}>
            <cylinderGeometry args={[0.02, 0.025, 0.42, 6]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.7} />
          </mesh>
          {/* Clock Face + Hands */}
          <group position={[0, 3.25, 0.67]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.34, 0.34, 0.05, 18]} />
              <meshStandardMaterial color="#fef9c3" emissive="#fde68a" emissiveIntensity={palette.lampIntensity > 0 ? 0.95 : 0.15} />
            </mesh>
            <mesh position={[0, 0.09, 0.04]}>
              <boxGeometry args={[0.03, 0.18, 0.02]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
            <mesh position={[0.08, 0, 0.04]}>
              <boxGeometry args={[0.15, 0.03, 0.02]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
          </group>
          {/* Grand Arched Entrance + Columns + Front Steps */}
          <mesh position={[0, 0.68, 1.15]} castShadow>
            <boxGeometry args={[1.05, 1.0, 0.34]} />
            <meshStandardMaterial color="#ede3d2" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.56, 1.33]}>
            <boxGeometry args={[0.48, 0.68, 0.04]} />
            <meshStandardMaterial color="#451a03" />
          </mesh>
          <mesh position={[0, 0.1, 1.48]} receiveShadow>
            <boxGeometry args={[1.3, 0.18, 0.45]} />
            <meshStandardMaterial color="#d4c6b0" />
          </mesh>
          {/* Multi-floor Windows */}
          <WindowGrid rows={2} cols={3} width={1.25} height={1.15} z={1.08} yBase={0.68} xOffset={-1.35} winMat={winMat} />
          <WindowGrid rows={2} cols={3} width={1.25} height={1.15} z={1.08} yBase={0.68} xOffset={1.35} winMat={winMat} />
        </group>
      )}

      {/* B. SCHOLAR'S LIBRARY (Classical Cream Stone + Pediment Columns + Arched Windows) */}
      {building.id === 'library' && (
        <group>
          <mesh position={[0, 0.14, 0]} receiveShadow castShadow>
            <boxGeometry args={[3.9, 0.28, 2.8]} />
            <meshStandardMaterial color="#d4c6b0" roughness={0.88} />
          </mesh>
          <mesh position={[0, 1.12, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.6, 1.7, 2.45]} />
            <meshStandardMaterial color="#e5dac7" roughness={0.8} />
          </mesh>
          {/* Slate Roof & Skylight */}
          <mesh position={[0, 2.28, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[2.55, 0.72, 4]} />
            <meshStandardMaterial color="#3b495e" roughness={0.7} />
          </mesh>
          {/* Front Classical Portico: 4 Columns + Triangular Pediment */}
          {[-0.85, -0.3, 0.3, 0.85].map((cx, idx) => (
            <mesh key={idx} position={[cx, 1.05, 1.38]} castShadow>
              <cylinderGeometry args={[0.09, 0.11, 1.65, 10]} />
              <meshStandardMaterial color="#f5efe4" roughness={0.72} />
            </mesh>
          ))}
          <mesh position={[0, 2.08, 1.35]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[1.38, 0.5, 4]} />
            <meshStandardMaterial color="#d6cab7" roughness={0.78} />
          </mesh>
          {/* Entrance Steps & Warm Doors */}
          <mesh position={[0, 0.12, 1.62]} receiveShadow>
            <boxGeometry args={[2.1, 0.22, 0.45]} />
            <meshStandardMaterial color="#d4c6b0" />
          </mesh>
          <mesh position={[0, 0.65, 1.24]}>
            <boxGeometry args={[0.62, 0.82, 0.05]} />
            <meshStandardMaterial color="#5c3317" />
          </mesh>
          {/* Tall Arched Side & Front Windows */}
          {[-1.35, 1.35].map((wx, i) => (
            <group key={i} position={[wx, 1.15, 1.24]}>
              <mesh>
                <boxGeometry args={[0.42, 1.05, 0.05]} />
                {winMat}
              </mesh>
            </group>
          ))}
          {[-0.75, 0, 0.75].map((wz, i) => (
            <mesh key={i} position={[1.82, 1.12, wz]}>
              <boxGeometry args={[0.05, 0.95, 0.42]} />
              {winMat}
            </mesh>
          ))}
        </group>
      )}

      {/* C. COMPUTER LAB (Modern Glass & Steel + Solar Panels) */}
      {building.id === 'lab' && (
        <group>
          <mesh position={[0, 0.12, 0]} receiveShadow castShadow>
            <boxGeometry args={[3.7, 0.24, 2.7]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
          </mesh>
          {/* Brick & Concrete Core */}
          <mesh position={[0, 1.08, -0.2]} castShadow receiveShadow>
            <boxGeometry args={[3.4, 1.72, 2.1]} />
            <meshStandardMaterial color="#64748b" roughness={0.7} />
          </mesh>
          {/* Modern Glass Atrium Front */}
          <mesh position={[0, 1.06, 0.65]} castShadow>
            <boxGeometry args={[3.2, 1.65, 0.85]} />
            <meshStandardMaterial
              color="#7dd3fc"
              emissive={palette.windowEmissive}
              emissiveIntensity={palette.windowEmissiveIntensity * 1.1}
              metalness={0.3}
              roughness={0.18}
              transparent
              opacity={0.88}
            />
          </mesh>
          {/* Steel Mullion Dividers */}
          {[-1.1, -0.36, 0.36, 1.1].map((mx, i) => (
            <mesh key={i} position={[mx, 1.06, 1.09]}>
              <boxGeometry args={[0.06, 1.65, 0.04]} />
              <meshStandardMaterial color="#1e293b" metalness={0.6} />
            </mesh>
          ))}
          <mesh position={[0, 1.08, 1.09]}>
            <boxGeometry args={[3.22, 0.07, 0.05]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} />
          </mesh>
          {/* Flat Roof Parapet + Tilted Solar Panels */}
          <mesh position={[0, 1.98, 0.1]} castShadow>
            <boxGeometry args={[3.55, 0.14, 2.55]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          {[-0.8, 0.35].map((sx, i) => (
            <mesh key={i} position={[sx, 2.22, -0.25]} rotation={[-0.38, 0, 0]} castShadow>
              <boxGeometry args={[0.92, 0.05, 0.72]} />
              <meshStandardMaterial color="#1d4ed8" metalness={0.65} roughness={0.22} />
            </mesh>
          ))}
        </group>
      )}

      {/* D. STUDENT RESIDENCE (Cozy Multi-Storey Brick Dormitory + Gables + Balconies) */}
      {building.id === 'residence' && (
        <group>
          <mesh position={[0, 0.12, 0]} receiveShadow castShadow>
            <boxGeometry args={[3.6, 0.24, 2.5]} />
            <meshStandardMaterial color="#d4c6b0" roughness={0.88} />
          </mesh>
          <mesh position={[0, 1.08, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.35, 1.72, 2.2]} />
            <meshStandardMaterial color="#a64b38" roughness={0.84} />
          </mesh>
          {/* Slate Gable Roof + Dormer Gables */}
          <mesh position={[0, 2.28, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[2.38, 0.75, 4]} />
            <meshStandardMaterial color="#3f4756" roughness={0.75} />
          </mesh>
          {/* Front Balconies */}
          {[-0.95, 0.95].map((bx, i) => (
            <group key={i} position={[bx, 1.15, 1.2]}>
              <mesh castShadow>
                <boxGeometry args={[0.85, 0.08, 0.32]} />
                <meshStandardMaterial color="#ede3d2" />
              </mesh>
              <mesh position={[0, 0.16, 0.14]}>
                <boxGeometry args={[0.85, 0.22, 0.04]} />
                <meshStandardMaterial color="#334155" />
              </mesh>
            </group>
          ))}
          <WindowGrid rows={2} cols={4} width={2.8} height={1.18} z={1.12} yBase={0.68} winMat={winMat} />
          <mesh position={[0, 0.54, 1.12]}>
            <boxGeometry args={[0.48, 0.68, 0.05]} />
            <meshStandardMaterial color="#5c3317" />
          </mesh>
        </group>
      )}

      {/* E. CAMPUS GARDEN (Grand Tiered Stone Fountain with Animated Water) */}
      {building.id === 'garden' && (
        <group>
          <mesh position={[0, 0.18, 0]} receiveShadow castShadow>
            <cylinderGeometry args={[1.62, 1.74, 0.36, 24]} />
            <meshStandardMaterial color="#d9cdb9" roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.37, 0]}>
            <cylinderGeometry args={[1.42, 1.42, 0.06, 24]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive={palette.lampIntensity > 0 ? '#0284c7' : '#000000'}
              emissiveIntensity={palette.lampIntensity > 0 ? 0.8 : 0}
              roughness={0.18}
            />
          </mesh>
          {/* Second Tier Basin */}
          <mesh position={[0, 0.68, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.32, 0.68, 14]} />
            <meshStandardMaterial color="#cfc2ac" roughness={0.78} />
          </mesh>
          <mesh position={[0, 1.02, 0]} castShadow>
            <cylinderGeometry args={[0.68, 0.36, 0.2, 18]} />
            <meshStandardMaterial color="#d9cdb9" roughness={0.78} />
          </mesh>
          <mesh ref={fountainWaterRef} position={[0, 1.32, 0]}>
            <sphereGeometry args={[0.24, 12, 12]} />
            <meshStandardMaterial
              color="#bae6fd"
              emissive="#38bdf8"
              emissiveIntensity={0.45}
              transparent
              opacity={0.85}
            />
          </mesh>
          <WoodenBench position={[-2.1, 0.02, 0]} rotation={[0, Math.PI / 2, 0]} />
          <WoodenBench position={[2.1, 0.02, 0]} rotation={[0, -Math.PI / 2, 0]} />
        </group>
      )}

      {/* F. STUDENT ACTIVITY CENTRE (Clubhouse + Mini Sports Court + Flags) */}
      {building.id === 'activity' && (
        <group>
          <mesh position={[0, 0.1, 0]} receiveShadow castShadow>
            <boxGeometry args={[3.4, 0.2, 2.3]} />
            <meshStandardMaterial color="#d4c6b0" roughness={0.88} />
          </mesh>
          <mesh position={[-0.35, 0.88, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.5, 1.38, 1.9]} />
            <meshStandardMaterial color="#0f766e" roughness={0.78} />
          </mesh>
          <mesh position={[-0.35, 1.66, 0]} castShadow>
            <boxGeometry args={[2.75, 0.16, 2.15]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.65} />
          </mesh>
          {/* Mini Sports Court beside Clubhouse */}
          <mesh position={[2.1, 0.05, 0.2]} receiveShadow>
            <boxGeometry args={[1.65, 0.08, 2.2]} />
            <meshStandardMaterial color="#15803d" roughness={0.88} />
          </mesh>
          <mesh position={[2.1, 0.095, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.32, 0.37, 20]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <group ref={flagRef} position={[0.45, 2.1, 0]}>
            <mesh>
              <cylinderGeometry args={[0.03, 0.03, 0.9, 6]} />
              <meshStandardMaterial color="#f8fafc" />
            </mesh>
            <mesh position={[0.25, 0.3, 0]}>
              <boxGeometry args={[0.48, 0.28, 0.03]} />
              <meshStandardMaterial color="#f43f5e" />
            </mesh>
          </group>
          <WindowGrid rows={1} cols={3} width={2.0} height={0.7} z={0.97} yBase={0.88} xOffset={-0.35} winMat={winMat} />
        </group>
      )}

      {/* G. RESEARCH CENTRE (Observatory Dome + Telescope + Glass Lab Wing) */}
      {building.id === 'research' && (
        <group>
          <mesh position={[0, 0.1, 0]} receiveShadow castShadow>
            <boxGeometry args={[3.5, 0.2, 2.4]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.95, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.2, 1.5, 2.0]} />
            <meshStandardMaterial color="#475569" roughness={0.72} />
          </mesh>
          {/* Observatory Drum & Metallic Dome */}
          <mesh position={[0, 1.95, 0]} castShadow>
            <cylinderGeometry args={[0.88, 0.95, 0.55, 18]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
          </mesh>
          <mesh position={[0, 2.25, 0]} castShadow>
            <sphereGeometry args={[0.88, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#6366f1" metalness={0.45} roughness={0.35} />
          </mesh>
          {/* Telescope Barrel */}
          <mesh position={[0.45, 2.55, 0.42]} rotation={[0.6, 0, -0.5]} castShadow>
            <cylinderGeometry args={[0.1, 0.13, 0.95, 10]} />
            <meshStandardMaterial color="#f8fafc" metalness={0.55} />
          </mesh>
          <WindowGrid rows={1} cols={4} width={2.5} height={0.75} z={1.02} yBase={0.95} winMat={winMat} />
        </group>
      )}

      {/* H. HALL OF FAME (Grand Golden Dome + Classical Pillars + Trophy Monument) */}
      {building.id === 'hall_of_fame' && (
        <group>
          <mesh position={[0, 0.14, 0]} receiveShadow castShadow>
            <boxGeometry args={[3.5, 0.28, 2.7]} />
            <meshStandardMaterial color="#d4c6b0" roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.9, 1.6, 2.2]} />
            <meshStandardMaterial color="#ede3d2" roughness={0.76} />
          </mesh>
          {[-1.12, -0.42, 0.42, 1.12].map((px, idx) => (
            <mesh key={idx} position={[px, 1.05, 1.16]} castShadow>
              <cylinderGeometry args={[0.1, 0.12, 1.56, 10]} />
              <meshStandardMaterial color="#faf6ef" roughness={0.7} />
            </mesh>
          ))}
          <mesh position={[0, 2.02, 0]} castShadow>
            <sphereGeometry args={[1.05, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#eab308" metalness={0.55} roughness={0.28} />
          </mesh>
          {/* Golden Trophy Finial */}
          <mesh position={[0, 3.22, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.08, 0.36, 12]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.7} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.62, 1.12]}>
            <boxGeometry args={[0.52, 0.8, 0.05]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
        </group>
      )}

      {/* Compact Marker Pin + Hover/Selected Pill (never uses distanceFactor) */}
      <group position={[0, building.id === 'academic' ? 5.65 : building.id === 'garden' ? 2.1 : 3.55, 0]}>
        <Html center zIndexRange={[10, 0]}>
          {showFloatingLabel ? (
            <button
              type="button"
              onClick={() => onSelect(building)}
              style={{
                whiteSpace: 'nowrap',
                padding: '3px 10px',
                borderRadius: '9999px',
                fontSize: '11px',
                fontWeight: 700,
                border: isSelected ? '2px solid #f59e0b' : '1px solid rgba(15,23,42,0.16)',
                background: isSelected ? '#fbbf24' : 'rgba(255,255,255,0.94)',
                color: '#0f172a',
                boxShadow: '0 4px 12px rgba(0,0,0,0.16)',
                cursor: 'pointer',
              }}
            >
              {building.name}
              {!unlocked && ` (L${building.unlockLevel})`}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSelect(building)}
              title={building.name}
              aria-label={`Select ${building.name}`}
              style={{
                width: '13px',
                height: '13px',
                borderRadius: '9999px',
                border: '2px solid #ffffff',
                background: unlocked ? building.color : '#64748b',
                boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
                cursor: 'pointer',
              }}
            />
          )}
        </Html>
      </group>
    </group>
  );
}
