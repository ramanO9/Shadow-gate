'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface TorchesProps {
  positions: [number, number, number][];
  visible?: boolean;
}

// Fire particle system per torch
function TorchFire({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Points>(null);

  const { geo, mat } = useMemo(() => {
    const count = 60;
    const positions = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 0.1;
      positions[i * 3 + 1] = Math.random() * 0.4;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 0.1;
      phases[i] = Math.random();
      sizes[i] = Math.random() * 12 + 6;
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

    const m = new THREE.ShaderMaterial({
      vertexShader: `
        attribute float aPhase;
        attribute float aSize;
        uniform float uTime;
        varying float vLife;
        void main() {
          vec3 pos = position;
          float life = mod(aPhase + uTime * 1.5, 1.0);
          vLife = life;
          pos.y = life * 0.6;
          pos.x += sin(aPhase * 6.28 + uTime * 4.0) * 0.06 * (1.0 - life);
          pos.z += cos(aPhase * 6.28 + uTime * 3.0) * 0.06 * (1.0 - life);
          vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = aSize * (1.0 - life) * (280.0 / -mvPos.z);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        varying float vLife;
        void main() {
          vec2 c = 2.0 * gl_PointCoord - 1.0;
          float r = dot(c, c);
          if (r > 1.0) discard;
          
          // Fire gradient: white core -> orange -> red -> transparent
          vec3 col = mix(vec3(1.0, 1.0, 0.8), vec3(1.0, 0.4, 0.0), vLife);
          col = mix(col, vec3(0.8, 0.1, 0.0), vLife * vLife);
          
          float alpha = (1.0 - r) * (1.0 - vLife * vLife) * 0.9;
          gl_FragColor = vec4(col, alpha);
        }
      `,
      uniforms: { uTime: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { geo: g, mat: m };
  }, []);

  useFrame((s) => {
    mat.uniforms.uTime.value = s.clock.getElapsedTime();
  });

  return (
    <group position={position}>
      {/* Torch pole */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.04, 0.06, 1.2, 6]} />
        <meshStandardMaterial color={0x3d2010} roughness={0.9} />
      </mesh>
      {/* Torch head */}
      <mesh position={[0, 0.65, 0]}>
        <cylinderGeometry args={[0.08, 0.05, 0.2, 6]} />
        <meshStandardMaterial color={0x4a2a0a} roughness={0.8} />
      </mesh>
      {/* Fire particles */}
      <points geometry={geo} material={mat} position={[0, 0.75, 0]} />
      {/* Flickering point light */}
      <pointLight position={[0, 0.8, 0]} color={0xf97316} intensity={3} distance={8} />
    </group>
  );
}

export default function Torches({ positions, visible = true }: TorchesProps) {
  if (!visible) return null;

  return (
    <group>
      {positions.map((pos, i) => (
        <TorchFire key={i} position={pos} />
      ))}
    </group>
  );
}
