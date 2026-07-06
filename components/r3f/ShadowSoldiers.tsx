'use client';

import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ShadowSoldiersProps {
  count?: number;
  summonProgress: number; // 0..1
  visible: boolean;
}

export default function ShadowSoldiers({
  count = 60,
  summonProgress,
  visible,
}: ShadowSoldiersProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Generate soldier formation positions
  const soldierData = useMemo(() => {
    const data: { pos: THREE.Vector3; rot: number; scale: number; delay: number }[] = [];
    const rows = 6;
    const cols = 10;

    for (let i = 0; i < count; i++) {
      const row = Math.floor(i / cols);
      const col = i % cols;

      // Radial arc formation
      const angle = (col / cols) * Math.PI - Math.PI / 2;
      const radius = 4 + row * 3;

      data.push({
        pos: new THREE.Vector3(
          Math.cos(angle) * radius,
          0,
          -65 - row * 2 + Math.cos(angle) * 2
        ),
        rot: angle + Math.PI,
        scale: 0.8 + Math.random() * 0.4,
        delay: (row * 0.15 + col * 0.05) * (1 / Math.max(summonProgress, 0.01)),
      });
    }
    return data;
  }, [count]);

  // Geometry for a single soldier (simplified humanoid)
  const soldierGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const vertices: number[] = [];
    const normals: number[] = [];

    // Helper to add a box
    const addBox = (cx: number, cy: number, cz: number, w: number, h: number, d: number) => {
      const hw = w / 2, hh = h / 2, hd = d / 2;
      // Front face
      vertices.push(cx - hw, cy - hh, cz + hd, cx + hw, cy - hh, cz + hd, cx + hw, cy + hh, cz + hd);
      vertices.push(cx - hw, cy - hh, cz + hd, cx + hw, cy + hh, cz + hd, cx - hw, cy + hh, cz + hd);
      // Back face
      vertices.push(cx + hw, cy - hh, cz - hd, cx - hw, cy - hh, cz - hd, cx - hw, cy + hh, cz - hd);
      vertices.push(cx + hw, cy - hh, cz - hd, cx - hw, cy + hh, cz - hd, cx + hw, cy + hh, cz - hd);
      // Top
      vertices.push(cx - hw, cy + hh, cz + hd, cx + hw, cy + hh, cz + hd, cx + hw, cy + hh, cz - hd);
      vertices.push(cx - hw, cy + hh, cz + hd, cx + hw, cy + hh, cz - hd, cx - hw, cy + hh, cz - hd);
      // Bottom
      vertices.push(cx + hw, cy - hh, cz + hd, cx - hw, cy - hh, cz + hd, cx - hw, cy - hh, cz - hd);
      vertices.push(cx + hw, cy - hh, cz + hd, cx - hw, cy - hh, cz - hd, cx + hw, cy - hh, cz - hd);
      // Left
      vertices.push(cx - hw, cy - hh, cz - hd, cx - hw, cy - hh, cz + hd, cx - hw, cy + hh, cz + hd);
      vertices.push(cx - hw, cy - hh, cz - hd, cx - hw, cy + hh, cz + hd, cx - hw, cy + hh, cz - hd);
      // Right
      vertices.push(cx + hw, cy - hh, cz + hd, cx + hw, cy - hh, cz - hd, cx + hw, cy + hh, cz - hd);
      vertices.push(cx + hw, cy - hh, cz + hd, cx + hw, cy + hh, cz - hd, cx + hw, cy + hh, cz + hd);

      for (let f = 0; f < 6; f++) normals.push(0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1);
    };

    // Simplified soldier silhouette
    addBox(0, 0.5, 0, 0.4, 1.0, 0.3); // legs combined
    addBox(0, 1.8, 0, 0.9, 1.2, 0.45); // torso
    addBox(0, 3.0, 0, 0.55, 0.6, 0.5); // head
    addBox(-0.7, 2.0, 0, 0.28, 1.1, 0.28); // left arm
    addBox(0.7, 2.0, 0, 0.28, 1.1, 0.28); // right arm
    // Sword
    addBox(0.9, 1.5, 0, 0.06, 1.8, 0.04);

    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(vertices), 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  const soldierMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: 0x08060f,
        roughness: 0.6,
        metalness: 0.7,
        emissive: 0x1a0a2e,
        emissiveIntensity: 0.3,
        transparent: true,
        opacity: 1,
      }),
    []
  );

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.getElapsedTime();

    soldierData.forEach((soldier, i) => {
      // Staggered appear from below
      const progress = Math.max(0, Math.min(1, summonProgress * 3 - i * 0.04));
      const yOffset = (1 - progress) * -4;
      const currentScale = progress * soldier.scale;

      dummy.position.set(soldier.pos.x, soldier.pos.y + yOffset, soldier.pos.z);
      dummy.rotation.y = soldier.rot;
      dummy.scale.setScalar(currentScale);

      // Idle sway
      dummy.rotation.z = Math.sin(t * 1.2 + i * 0.5) * 0.02;

      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (!visible) return null;

  return (
    <instancedMesh
      ref={meshRef}
      args={[soldierGeometry, soldierMaterial, count]}
      castShadow
      receiveShadow
    />
  );
}
