'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import Torches from './Torches';
import VolumetricFog from './VolumetricFog';
import MagicCircle from './MagicCircle';

interface DungeonEnvironmentProps {
  visible: boolean;
  fogDensity?: number;
}

// Stone tile floor material
function createFloorMaterial() {
  const mat = new THREE.MeshStandardMaterial({
    color: 0x0d0b14,
    roughness: 0.95,
    metalness: 0.05,
  });
  return mat;
}

// Broken pillar component
function BrokenPillar({
  position,
  height,
  broken,
}: {
  position: [number, number, number];
  height: number;
  broken: boolean;
}) {
  return (
    <group position={position}>
      {/* Base */}
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[1.2, 0.4, 1.2]} />
        <meshStandardMaterial color={0x14101e} roughness={0.95} metalness={0.05} />
      </mesh>
      {/* Shaft */}
      <mesh position={[0, height / 2 + 0.4, 0]}>
        <cylinderGeometry args={[0.4, 0.45, height, 8]} />
        <meshStandardMaterial color={0x0f0c18} roughness={0.9} metalness={0.05} />
      </mesh>
      {/* Capital or broken top */}
      {!broken ? (
        <mesh position={[0, height + 0.6, 0]}>
          <boxGeometry args={[1.0, 0.4, 1.0]} />
          <meshStandardMaterial color={0x14101e} roughness={0.9} />
        </mesh>
      ) : (
        // Broken jagged top — use multiple wedges
        <>
          <mesh position={[-0.15, height + 0.5, 0]} rotation={[0, 0, 0.3]}>
            <coneGeometry args={[0.25, 0.5, 5]} />
            <meshStandardMaterial color={0x14101e} roughness={0.9} />
          </mesh>
          <mesh position={[0.2, height + 0.4, 0.1]} rotation={[0.2, 0, -0.2]}>
            <coneGeometry args={[0.2, 0.4, 4]} />
            <meshStandardMaterial color={0x12101a} roughness={0.9} />
          </mesh>
        </>
      )}
      {/* Rune etch glow */}
      <mesh position={[0, height * 0.5 + 0.4, 0.46]}>
        <planeGeometry args={[0.3, height * 0.4]} />
        <meshStandardMaterial
          color={0x7c3aed}
          emissive={0x7c3aed}
          emissiveIntensity={0.4}
          transparent
          opacity={0.6}
        />
      </mesh>
    </group>
  );
}

// Dungeon wall section
function DungeonWall({
  position,
  rotation,
  width,
  height,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  width: number;
  height: number;
}) {
  return (
    <mesh position={position} rotation={rotation} receiveShadow>
      <planeGeometry args={[width, height, 4, 4]} />
      <meshStandardMaterial
        color={0x0c0a12}
        roughness={0.98}
        metalness={0.02}
      />
    </mesh>
  );
}

// Ancient arch doorway
function AncientArch({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Left jamb */}
      <mesh position={[-2.2, 3, 0]}>
        <boxGeometry args={[0.6, 6, 0.6]} />
        <meshStandardMaterial color={0x0f0c18} roughness={0.9} />
      </mesh>
      {/* Right jamb */}
      <mesh position={[2.2, 3, 0]}>
        <boxGeometry args={[0.6, 6, 0.6]} />
        <meshStandardMaterial color={0x0f0c18} roughness={0.9} />
      </mesh>
      {/* Lintel */}
      <mesh position={[0, 6.3, 0]}>
        <boxGeometry args={[5.2, 0.8, 0.7]} />
        <meshStandardMaterial color={0x0f0c18} roughness={0.9} />
      </mesh>
      {/* Keystone glow */}
      <mesh position={[0, 6.7, 0.36]}>
        <octahedronGeometry args={[0.25, 0]} />
        <meshStandardMaterial color={0x7c3aed} emissive={0x7c3aed} emissiveIntensity={2} />
      </mesh>
    </group>
  );
}

export default function DungeonEnvironment({ visible, fogDensity = 0.35 }: DungeonEnvironmentProps) {
  const floorMat = useMemo(createFloorMaterial, []);

  // Torch positions along corridor walls
  const torchPositions: [number, number, number][] = [
    [-5, 3.5, -12], [5, 3.5, -12],
    [-6, 3.5, -22], [6, 3.5, -22],
    [-5, 3.5, -32], [5, 3.5, -32],
    [-7, 3.5, -42], [7, 3.5, -42],
    [-4, 3.5, -52], [4, 3.5, -52],
    [-5, 3.5, -62], [5, 3.5, -62],
  ];

  // Pillar positions
  const pillars: { pos: [number, number, number]; height: number; broken: boolean }[] = [
    { pos: [-5, 0, -15], height: 5, broken: false },
    { pos: [5, 0, -15], height: 5, broken: false },
    { pos: [-5, 0, -22], height: 5, broken: true },
    { pos: [5, 0, -22], height: 4.2, broken: true },
    { pos: [-5, 0, -30], height: 5, broken: false },
    { pos: [5, 0, -30], height: 5, broken: false },
    { pos: [-5, 0, -38], height: 4.5, broken: true },
    { pos: [5, 0, -38], height: 5, broken: false },
    { pos: [-5, 0, -46], height: 5, broken: false },
    { pos: [5, 0, -46], height: 5, broken: false },
    { pos: [-5, 0, -56], height: 4, broken: true },
    { pos: [5, 0, -56], height: 5, broken: true },
    // Outer row
    { pos: [-10, 0, -18], height: 6, broken: true },
    { pos: [10, 0, -18], height: 6, broken: false },
    { pos: [-10, 0, -34], height: 6, broken: false },
    { pos: [10, 0, -34], height: 5.5, broken: true },
    { pos: [-10, 0, -50], height: 6, broken: true },
    { pos: [10, 0, -50], height: 6, broken: false },
  ];

  if (!visible) return null;

  return (
    <group>
      {/* === FLOOR === */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -40]} receiveShadow>
        <planeGeometry args={[24, 80, 12, 40]} />
        <meshStandardMaterial color={0x0d0b14} roughness={0.95} metalness={0.05} />
      </mesh>

      {/* Floor tile joints (dark lines) */}
      {Array.from({ length: 20 }, (_, i) => (
        <mesh key={`fz-${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -10 - i * 4]}>
          <planeGeometry args={[24, 0.04]} />
          <meshStandardMaterial color={0x050408} />
        </mesh>
      ))}
      {[-8, -4, 0, 4, 8].map((x, i) => (
        <mesh key={`fx-${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.005, -40]}>
          <planeGeometry args={[0.04, 80]} />
          <meshStandardMaterial color={0x050408} />
        </mesh>
      ))}

      {/* === CEILING === */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 9, -40]} receiveShadow>
        <planeGeometry args={[24, 80, 6, 20]} />
        <meshStandardMaterial color={0x06050c} roughness={0.99} />
      </mesh>

      {/* === WALLS === */}
      {/* Left wall */}
      <DungeonWall position={[-12, 4.5, -40]} rotation={[0, Math.PI / 2, 0]} width={80} height={9} />
      {/* Right wall */}
      <DungeonWall position={[12, 4.5, -40]} rotation={[0, -Math.PI / 2, 0]} width={80} height={9} />
      {/* Back wall */}
      <DungeonWall position={[0, 4.5, -80]} rotation={[0, 0, 0]} width={24} height={9} />

      {/* === PILLARS === */}
      {pillars.map((p, i) => (
        <BrokenPillar key={i} position={p.pos} height={p.height} broken={p.broken} />
      ))}

      {/* === ARCHWAYS === */}
      <AncientArch position={[0, 0, -13]} />
      <AncientArch position={[0, 0, -32]} />
      <AncientArch position={[0, 0, -52]} />

      {/* === TORCHES === */}
      <Torches positions={torchPositions} visible />

      {/* === RUBBLE / DEBRIS === */}
      {Array.from({ length: 30 }, (_, i) => {
        const x = (Math.random() - 0.5) * 20;
        const z = -10 - Math.random() * 60;
        const s = 0.1 + Math.random() * 0.3;
        return (
          <mesh key={i} position={[x, s / 2, z]} rotation={[Math.random(), Math.random(), Math.random()]}>
            <dodecahedronGeometry args={[s, 0]} />
            <meshStandardMaterial color={0x0d0b14} roughness={0.98} />
          </mesh>
        );
      })}

      {/* === ANCIENT SYMBOLS ON WALLS === */}
      {[-8, 8].map((x, wi) =>
        [-15, -25, -35, -45, -55].map((z, i) => (
          <mesh key={`sym-${wi}-${i}`} position={[x, 4.5, z]} rotation={[0, wi === 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
            <torusGeometry args={[0.3, 0.03, 6, 20]} />
            <meshStandardMaterial color={0x7c3aed} emissive={0x7c3aed} emissiveIntensity={0.8} />
          </mesh>
        ))
      )}

      {/* === MAGIC CIRCLES ON FLOOR === */}
      <MagicCircle position={[0, 0.02, -35]} rotation={[-Math.PI / 2, 0, 0]} radius={4} color="#7c3aed" intensity={0.6} />
      <MagicCircle position={[0, 0.02, -60]} rotation={[-Math.PI / 2, 0, 0]} radius={6} color="#1d4ed8" intensity={0.8} />

      {/* === VOLUMETRIC FOG === */}
      <VolumetricFog density={fogDensity} color="#1a0a2e" position={[0, 0.5, -30]} scale={[24, 1, 70]} layers={4} />
      <VolumetricFog density={fogDensity * 0.7} color="#0d0820" position={[0, 4, -30]} scale={[20, 1, 65]} layers={3} />

      {/* === AMBIENT DUNGEON LIGHTS === */}
      <ambientLight color={0x0a0510} intensity={0.3} />
      <pointLight position={[0, 5, -20]} color={0x1a0a2e} intensity={1} distance={20} />
      <pointLight position={[0, 5, -45]} color={0x0a0518} intensity={0.8} distance={18} />

      {/* === CHAINS ON WALLS === */}
      {[-9, 9].map((x, wi) =>
        [-18, -38, -58].map((z, i) => (
          <group key={`chain-${wi}-${i}`} position={[x, 5, z]}>
            {[0, 0.3, 0.6, 0.9, 1.2].map((dy, j) => (
              <mesh key={j} position={[0, -dy, 0]} rotation={[0, 0, j % 2 === 0 ? 0 : Math.PI / 4]}>
                <torusGeometry args={[0.08, 0.025, 4, 8]} />
                <meshStandardMaterial color={0x2a1a1a} roughness={0.4} metalness={0.9} />
              </mesh>
            ))}
          </group>
        ))
      )}
    </group>
  );
}
