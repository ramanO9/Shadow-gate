'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface StatuesProps {
  eyeGlowProgress: number; // 0..1
  visible: boolean;
}

function buildStatueGeometry() {
  const group = new THREE.Group();

  // Base plinth
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(3, 1.5, 3),
    new THREE.MeshStandardMaterial({ color: 0x1a1228, roughness: 0.9, metalness: 0.1 })
  );
  plinth.position.y = 0.75;
  group.add(plinth);

  // Legs
  for (const x of [-0.7, 0.7]) {
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 4, 0.9),
      new THREE.MeshStandardMaterial({ color: 0x15101e, roughness: 0.9 })
    );
    leg.position.set(x, 3.5, 0);
    group.add(leg);
  }

  // Torso
  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 3.5, 1.2),
    new THREE.MeshStandardMaterial({ color: 0x12101a, roughness: 0.9 })
  );
  torso.position.y = 7.3;
  group.add(torso);

  // Shoulder pads
  for (const x of [-1.6, 1.6]) {
    const shoulder = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.5, 1.4),
      new THREE.MeshStandardMaterial({ color: 0x0f0c18, roughness: 0.9 })
    );
    shoulder.position.set(x, 8.8, 0);
    group.add(shoulder);
  }

  // Arms
  for (const x of [-2.1, 2.1]) {
    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 3.2, 0.7),
      new THREE.MeshStandardMaterial({ color: 0x12101a, roughness: 0.9 })
    );
    arm.position.set(x, 7.0, 0);
    group.add(arm);
  }

  // Neck
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.6, 0.8, 8),
    new THREE.MeshStandardMaterial({ color: 0x12101a, roughness: 0.9 })
  );
  neck.position.y = 9.4;
  group.add(neck);

  // Head
  const head = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 1.8, 1.4),
    new THREE.MeshStandardMaterial({ color: 0x0f0c18, roughness: 0.9 })
  );
  head.position.y = 10.6;
  group.add(head);

  // Crown / helmet spikes
  for (let i = 0; i < 5; i++) {
    const spike = new THREE.Mesh(
      new THREE.ConeGeometry(0.15, 0.7, 4),
      new THREE.MeshStandardMaterial({ color: 0x1a0a2e, roughness: 0.7 })
    );
    spike.position.set(-0.8 + i * 0.4, 11.7, 0);
    group.add(spike);
  }

  return group;
}

export default function Statues({ eyeGlowProgress, visible }: StatuesProps) {
  const leftStatueRef = useRef<THREE.Group>(null);
  const rightStatueRef = useRef<THREE.Group>(null);
  const leftEyesRef = useRef<THREE.Mesh[]>([]);
  const rightEyesRef = useRef<THREE.Mesh[]>([]);

  const eyeMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: 0x7c3aed,
        emissive: 0x7c3aed,
        emissiveIntensity: 0,
      }),
    []
  );

  const eyeMaterialRight = useMemo(() => eyeMaterial.clone(), [eyeMaterial]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    // Slowly look toward camera as eyeGlowProgress increases
    if (leftStatueRef.current) {
      const targetRotY = eyeGlowProgress * 0.3;
      leftStatueRef.current.rotation.y = THREE.MathUtils.lerp(
        leftStatueRef.current.rotation.y,
        targetRotY,
        0.02
      );
    }
    if (rightStatueRef.current) {
      const targetRotY = eyeGlowProgress * -0.3;
      rightStatueRef.current.rotation.y = THREE.MathUtils.lerp(
        rightStatueRef.current.rotation.y,
        targetRotY,
        0.02
      );
    }

    // Eye glow pulse
    const glowIntensity = eyeGlowProgress * (3 + Math.sin(t * 3) * 0.8);
    eyeMaterial.emissiveIntensity = glowIntensity;
    eyeMaterialRight.emissiveIntensity = glowIntensity;
  });

  if (!visible) return null;

  return (
    <group>
      {/* Left statue */}
      <group ref={leftStatueRef} position={[-12, 0, -48]}>
        {/* Statue body parts as primitive geometry */}
        <mesh position={[0, 0.75, 0]}>
          <boxGeometry args={[3, 1.5, 3]} />
          <meshStandardMaterial color={0x1a1228} roughness={0.9} metalness={0.1} />
        </mesh>
        {[-0.7, 0.7].map((x, i) => (
          <mesh key={i} position={[x, 3.5, 0]}>
            <boxGeometry args={[0.9, 4, 0.9]} />
            <meshStandardMaterial color={0x15101e} roughness={0.9} />
          </mesh>
        ))}
        <mesh position={[0, 7.3, 0]}>
          <boxGeometry args={[2.6, 3.5, 1.2]} />
          <meshStandardMaterial color={0x12101a} roughness={0.9} />
        </mesh>
        {[-1.6, 1.6].map((x, i) => (
          <mesh key={i} position={[x, 8.8, 0]}>
            <boxGeometry args={[0.9, 0.5, 1.4]} />
            <meshStandardMaterial color={0x0f0c18} roughness={0.9} />
          </mesh>
        ))}
        {[-2.1, 2.1].map((x, i) => (
          <mesh key={i} position={[x, 7.0, 0]}>
            <boxGeometry args={[0.7, 3.2, 0.7]} />
            <meshStandardMaterial color={0x12101a} roughness={0.9} />
          </mesh>
        ))}
        <mesh position={[0, 9.4, 0]}>
          <cylinderGeometry args={[0.4, 0.6, 0.8, 8]} />
          <meshStandardMaterial color={0x12101a} roughness={0.9} />
        </mesh>
        <mesh position={[0, 10.6, 0]}>
          <boxGeometry args={[1.6, 1.8, 1.4]} />
          <meshStandardMaterial color={0x0f0c18} roughness={0.9} />
        </mesh>
        {/* Crown spikes */}
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[-0.8 + i * 0.4, 11.7, 0]}>
            <coneGeometry args={[0.15, 0.7, 4]} />
            <meshStandardMaterial color={0x1a0a2e} roughness={0.7} />
          </mesh>
        ))}
        {/* Left eye */}
        <mesh position={[-0.3, 10.7, 0.72]} material={eyeMaterial}>
          <sphereGeometry args={[0.15, 8, 8]} />
        </mesh>
        {/* Right eye */}
        <mesh position={[0.3, 10.7, 0.72]} material={eyeMaterial}>
          <sphereGeometry args={[0.15, 8, 8]} />
        </mesh>
        {/* Eye glow light */}
        <pointLight position={[0, 10.7, 1.5]} color={0x7c3aed} intensity={eyeGlowProgress * 4} distance={12} />
      </group>

      {/* Right statue (mirrored) */}
      <group ref={rightStatueRef} position={[12, 0, -48]}>
        <mesh position={[0, 0.75, 0]}>
          <boxGeometry args={[3, 1.5, 3]} />
          <meshStandardMaterial color={0x1a1228} roughness={0.9} metalness={0.1} />
        </mesh>
        {[-0.7, 0.7].map((x, i) => (
          <mesh key={i} position={[x, 3.5, 0]}>
            <boxGeometry args={[0.9, 4, 0.9]} />
            <meshStandardMaterial color={0x15101e} roughness={0.9} />
          </mesh>
        ))}
        <mesh position={[0, 7.3, 0]}>
          <boxGeometry args={[2.6, 3.5, 1.2]} />
          <meshStandardMaterial color={0x12101a} roughness={0.9} />
        </mesh>
        {[-1.6, 1.6].map((x, i) => (
          <mesh key={i} position={[x, 8.8, 0]}>
            <boxGeometry args={[0.9, 0.5, 1.4]} />
            <meshStandardMaterial color={0x0f0c18} roughness={0.9} />
          </mesh>
        ))}
        {[-2.1, 2.1].map((x, i) => (
          <mesh key={i} position={[x, 7.0, 0]}>
            <boxGeometry args={[0.7, 3.2, 0.7]} />
            <meshStandardMaterial color={0x12101a} roughness={0.9} />
          </mesh>
        ))}
        <mesh position={[0, 9.4, 0]}>
          <cylinderGeometry args={[0.4, 0.6, 0.8, 8]} />
          <meshStandardMaterial color={0x12101a} roughness={0.9} />
        </mesh>
        <mesh position={[0, 10.6, 0]}>
          <boxGeometry args={[1.6, 1.8, 1.4]} />
          <meshStandardMaterial color={0x0f0c18} roughness={0.9} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[-0.8 + i * 0.4, 11.7, 0]}>
            <coneGeometry args={[0.15, 0.7, 4]} />
            <meshStandardMaterial color={0x1a0a2e} roughness={0.7} />
          </mesh>
        ))}
        {/* Eyes */}
        <mesh position={[-0.3, 10.7, 0.72]} material={eyeMaterialRight}>
          <sphereGeometry args={[0.15, 8, 8]} />
        </mesh>
        <mesh position={[0.3, 10.7, 0.72]} material={eyeMaterialRight}>
          <sphereGeometry args={[0.15, 8, 8]} />
        </mesh>
        <pointLight position={[0, 10.7, 1.5]} color={0x7c3aed} intensity={eyeGlowProgress * 4} distance={12} />
      </group>
    </group>
  );
}
