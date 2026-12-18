import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

export const CAMPUS_ZONES = [
  { id: 'zone_quad_north', name: 'North Quad Lawn', x: -6.5, z: -4.5 },
  { id: 'zone_quad_east', name: 'East Courtyard', x: 7.2, z: -3.8 },
  { id: 'zone_library_front', name: 'Library Terrace', x: -11.5, z: 3.5 },
  { id: 'zone_lab_plaza', name: 'Tech Plaza', x: 11.8, z: 2.5 },
  { id: 'zone_garden_west', name: 'Botanical Corner', x: -9.5, z: 10.5 },
  { id: 'zone_garden_east', name: 'Lakeside Meadow', x: 8.5, z: 10.8 },
  { id: 'zone_promenade_left', name: 'West Promenade', x: -4.2, z: 6.2 },
  { id: 'zone_promenade_right', name: 'East Promenade', x: 4.5, z: 6.2 },
  { id: 'zone_observatory_hill', name: 'Observatory Overlook', x: 13.5, z: -8.5 },
  { id: 'zone_residence_lawn', name: 'Residence Lawn', x: -13.5, z: -8.0 },
];

function DecorationModel({ itemId, isNight, reducedMotion }) {
  const waterRef = useRef();

  useFrame(({ clock }) => {
    if (!reducedMotion && waterRef.current) {
      waterRef.current.position.y = 0.72 + Math.sin(clock.elapsedTime * 3.5) * 0.03;
    }
  });

  switch (itemId) {
    case 'deco_cherry_grove':
      return (
        <group>
          {[
            [0, 0, 1],
            [-0.65, 0.35, 0.8],
            [0.6, -0.3, 0.85],
          ].map(([ox, oz, s], idx) => (
            <group key={idx} position={[ox, 0, oz]} scale={[s, s, s]}>
              <mesh position={[0, 0.55, 0]} castShadow>
                <cylinderGeometry args={[0.1, 0.14, 1.1, 8]} />
                <meshStandardMaterial color="#78350f" roughness={0.9} />
              </mesh>
              <mesh position={[0, 1.25, 0]} castShadow>
                <dodecahedronGeometry args={[0.62, 1]} />
                <meshStandardMaterial color="#f9a8d4" roughness={0.75} />
              </mesh>
              <mesh position={[0.25, 1.1, 0.2]} castShadow>
                <dodecahedronGeometry args={[0.42, 1]} />
                <meshStandardMaterial color="#fbcfe8" roughness={0.75} />
              </mesh>
            </group>
          ))}
        </group>
      );

    case 'deco_flower_garden':
      return (
        <group>
          <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.6, 0.24, 1.1]} />
            <meshStandardMaterial color="#92400e" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.22, 0]} receiveShadow>
            <boxGeometry args={[1.42, 0.06, 0.92]} />
            <meshStandardMaterial color="#3f2e21" roughness={0.95} />
          </mesh>
          {[
            [-0.45, -0.22, '#f43f5e'],
            [0, -0.22, '#fbbf24'],
            [0.45, -0.22, '#ec4899'],
            [-0.45, 0.22, '#a855f7'],
            [0, 0.22, '#fb7185'],
            [0.45, 0.22, '#38bdf8'],
          ].map(([fx, fz, col], i) => (
            <group key={i} position={[fx, 0.34, fz]}>
              <mesh>
                <cylinderGeometry args={[0.025, 0.025, 0.2, 6]} />
                <meshStandardMaterial color="#16a34a" />
              </mesh>
              <mesh position={[0, 0.12, 0]} castShadow>
                <sphereGeometry args={[0.1, 8, 8]} />
                <meshStandardMaterial color={col} roughness={0.6} />
              </mesh>
            </group>
          ))}
        </group>
      );

    case 'deco_decorative_hedge':
      return (
        <group>
          <mesh position={[0, 0.08, 0]} receiveShadow>
            <boxGeometry args={[1.8, 0.16, 0.7]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.42, 0]} castShadow>
            <boxGeometry args={[1.65, 0.56, 0.52]} />
            <meshStandardMaterial color="#15803d" roughness={0.8} />
          </mesh>
          <mesh position={[-0.6, 0.78, 0]} castShadow>
            <sphereGeometry args={[0.24, 10, 10]} />
            <meshStandardMaterial color="#16a34a" roughness={0.75} />
          </mesh>
          <mesh position={[0.6, 0.78, 0]} castShadow>
            <sphereGeometry args={[0.24, 10, 10]} />
            <meshStandardMaterial color="#16a34a" roughness={0.75} />
          </mesh>
        </group>
      );

    case 'deco_lanterns':
      return (
        <group>
          {[-0.45, 0.45].map((lx, idx) => (
            <group key={idx} position={[lx, 0, 0]}>
              <mesh position={[0, 0.65, 0]} castShadow>
                <cylinderGeometry args={[0.05, 0.08, 1.3, 8]} />
                <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
              </mesh>
              <mesh position={[0, 1.38, 0]}>
                <sphereGeometry args={[0.16, 10, 10]} />
                <meshStandardMaterial
                  color="#fef3c7"
                  emissive="#fbbf24"
                  emissiveIntensity={isNight ? 2.2 : 0.35}
                />
              </mesh>
              {isNight && (
                <pointLight position={[0, 1.4, 0]} color="#fbbf24" intensity={1.8} distance={5} />
              )}
            </group>
          ))}
        </group>
      );

    case 'deco_cafe_seating':
      return (
        <group>
          {/* Table */}
          <mesh position={[0, 0.32, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.08, 0.64, 8]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[0, 0.65, 0]} castShadow>
            <cylinderGeometry args={[0.48, 0.48, 0.06, 16]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.5} />
          </mesh>
          {/* Umbrella */}
          <mesh position={[0, 1.2, 0]} castShadow>
            <cylinderGeometry args={[0.03, 0.03, 1.1, 8]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh position={[0, 1.72, 0]} castShadow>
            <coneGeometry args={[0.92, 0.38, 12]} />
            <meshStandardMaterial color="#0ea5e9" roughness={0.6} />
          </mesh>
          {/* Two chairs */}
          {[-0.68, 0.68].map((cx, i) => (
            <group key={i} position={[cx, 0, 0]}>
              <mesh position={[0, 0.35, 0]} castShadow>
                <boxGeometry args={[0.32, 0.06, 0.32]} />
                <meshStandardMaterial color="#b45309" />
              </mesh>
              <mesh position={[0, 0.17, 0]}>
                <cylinderGeometry args={[0.04, 0.04, 0.34, 6]} />
                <meshStandardMaterial color="#334155" />
              </mesh>
            </group>
          ))}
        </group>
      );

    case 'deco_water_fountain':
      return (
        <group>
          <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.95, 1.05, 0.36, 16]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.37, 0]}>
            <cylinderGeometry args={[0.84, 0.84, 0.05, 16]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive={isNight ? '#0284c7' : '#000000'}
              emissiveIntensity={isNight ? 0.6 : 0}
              roughness={0.2}
            />
          </mesh>
          <mesh position={[0, 0.56, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.24, 0.52, 12]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.6} />
          </mesh>
          <mesh ref={waterRef} position={[0, 0.72, 0]}>
            <sphereGeometry args={[0.18, 10, 10]} />
            <meshStandardMaterial color="#bae6fd" emissive="#38bdf8" emissiveIntensity={0.4} transparent opacity={0.85} />
          </mesh>
        </group>
      );

    case 'deco_reading_pavilion':
      return (
        <group>
          <mesh position={[0, 0.06, 0]} receiveShadow>
            <boxGeometry args={[1.9, 0.12, 1.5]} />
            <meshStandardMaterial color="#d6d3d1" roughness={0.8} />
          </mesh>
          {[
            [-0.8, -0.6],
            [0.8, -0.6],
            [-0.8, 0.6],
            [0.8, 0.6],
          ].map(([px, pz], idx) => (
            <mesh key={idx} position={[px, 0.75, pz]} castShadow>
              <boxGeometry args={[0.1, 1.35, 0.1]} />
              <meshStandardMaterial color="#92400e" roughness={0.8} />
            </mesh>
          ))}
          <mesh position={[0, 1.58, 0]} castShadow>
            <coneGeometry args={[1.45, 0.55, 4]} />
            <meshStandardMaterial color="#b45309" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.42, 0]} castShadow>
            <boxGeometry args={[0.9, 0.08, 0.5]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
        </group>
      );

    case 'deco_wooden_gazebo':
      return (
        <group>
          <mesh position={[0, 0.08, 0]} receiveShadow>
            <cylinderGeometry args={[1.1, 1.15, 0.16, 8]} />
            <meshStandardMaterial color="#92400e" roughness={0.85} />
          </mesh>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const ang = (i / 6) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(ang) * 0.85, 0.78, Math.sin(ang) * 0.85]} castShadow>
                <cylinderGeometry args={[0.05, 0.05, 1.3, 8]} />
                <meshStandardMaterial color="#78350f" />
              </mesh>
            );
          })}
          <mesh position={[0, 1.65, 0]} castShadow>
            <coneGeometry args={[1.3, 0.68, 8]} />
            <meshStandardMaterial color="#334155" roughness={0.75} />
          </mesh>
          <mesh position={[0, 1.3, 0]}>
            <sphereGeometry args={[0.12, 8, 8]} />
            <meshStandardMaterial color="#fef08a" emissive="#f59e0b" emissiveIntensity={isNight ? 2.0 : 0.4} />
          </mesh>
        </group>
      );

    case 'deco_campus_banner':
      return (
        <group>
          <mesh position={[0, 0.1, 0]} receiveShadow>
            <cylinderGeometry args={[0.25, 0.3, 0.2, 8]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          <mesh position={[0, 1.15, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.05, 2.1, 8]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.5} />
          </mesh>
          <mesh position={[0.35, 1.75, 0]} castShadow>
            <boxGeometry args={[0.68, 0.42, 0.04]} />
            <meshStandardMaterial color="#4f46e5" roughness={0.5} />
          </mesh>
          <mesh position={[0.35, 1.75, 0.025]}>
            <boxGeometry args={[0.25, 0.2, 0.02]} />
            <meshStandardMaterial color="#fbbf24" />
          </mesh>
        </group>
      );

    case 'deco_garden_statue':
      return (
        <group>
          <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.95, 0.5, 0.95]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.85, 0]} castShadow>
            <cylinderGeometry args={[0.26, 0.32, 0.7, 12]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.45} />
          </mesh>
          <mesh position={[0, 1.38, 0]} castShadow>
            <sphereGeometry args={[0.26, 12, 12]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.65} roughness={0.25} />
          </mesh>
        </group>
      );

    default:
      return (
        <mesh position={[0, 0.4, 0]} castShadow>
          <boxGeometry args={[0.7, 0.8, 0.7]} />
          <meshStandardMaterial color="#10b981" />
        </mesh>
      );
  }
}

export default function CampusDecorations3D({
  placedDecorations = [],
  decorateMode = false,
  selectedZoneId = null,
  onSelectZone,
  isNight = false,
  reducedMotion = false,
}) {
  const occupiedByZone = new Map(placedDecorations.map((d) => [d.zoneId, d]));

  return (
    <group>
      {/* Render all placed decorations */}
      {placedDecorations.map((deco) => (
        <group
          key={deco.id}
          position={[deco.x, 0, deco.z]}
          rotation={[0, ((deco.rotation || 0) * Math.PI) / 180, 0]}
          onClick={(e) => {
            if (!decorateMode) return;
            e.stopPropagation();
            onSelectZone?.(deco.zoneId);
          }}
        >
          <DecorationModel
            itemId={deco.itemId}
            isNight={isNight}
            reducedMotion={reducedMotion}
          />
        </group>
      ))}

      {/* Highlight designated placement zones in Decorate Campus mode */}
      {decorateMode &&
        CAMPUS_ZONES.map((zone) => {
          const isOccupied = occupiedByZone.has(zone.id);
          const isSelected = selectedZoneId === zone.id;
          return (
            <group
              key={zone.id}
              position={[zone.x, 0.04, zone.z]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectZone?.(zone.id);
              }}
            >
              <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.75, 1.05, 24]} />
                <meshBasicMaterial
                  color={isSelected ? '#fbbf24' : isOccupied ? '#38bdf8' : '#10b981'}
                  transparent
                  opacity={isSelected ? 0.95 : 0.72}
                />
              </mesh>
            </group>
          );
        })}
    </group>
  );
}
