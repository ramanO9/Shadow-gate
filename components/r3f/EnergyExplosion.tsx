'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Energy explosion VFX — Scene 7
interface EnergyExplosionProps {
  progress: number; // 0..1 explosion lifecycle
  visible: boolean;
}

// Floating rock component
function FloatingRock({
  position,
  size,
  phase,
  explosionProgress,
}: {
  position: THREE.Vector3;
  size: number;
  phase: number;
  explosionProgress: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.getElapsedTime();

    const launchHeight = explosionProgress * (3 + Math.sin(phase * 6.28) * 2);
    const spread = explosionProgress * (Math.cos(phase * 6.28) * 4);

    meshRef.current.position.set(
      position.x + spread,
      position.y + launchHeight,
      position.z
    );
    meshRef.current.rotation.x = t * 1.5 + phase;
    meshRef.current.rotation.y = t * 1.2 + phase * 2;
    meshRef.current.rotation.z = t * 0.8 + phase * 3;
  });

  return (
    <mesh ref={meshRef}>
      <dodecahedronGeometry args={[size, 0]} />
      <meshStandardMaterial
        color={0x1a1228}
        roughness={0.9}
        emissive={0x7c3aed}
        emissiveIntensity={0.2}
      />
    </mesh>
  );
}

// Lightning bolt shader
const lightningMat = new THREE.MeshStandardMaterial({
  color: 0x7c3aed,
  emissive: 0x7c3aed,
  emissiveIntensity: 5,
  transparent: true,
  opacity: 0.9,
});

// Ground crack decal
const crackVertShader = `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const crackFragShader = `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uProgress;
  uniform vec3 uColor;
  
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5); }
  
  float cracks(vec2 uv) {
    float result = 0.0;
    vec2 center = uv - 0.5;
    
    // Radial cracks
    for (int i = 0; i < 8; i++) {
      float angle = float(i) * 0.7854;
      vec2 dir = vec2(cos(angle), sin(angle));
      float proj = dot(center, dir);
      float perp = length(center - dir * proj);
      float len = 0.3 + hash(dir) * 0.2;
      if (proj > 0.0 && proj < len) {
        result += smoothstep(0.015, 0.0, perp) * smoothstep(len, len * 0.3, proj);
      }
    }
    return result;
  }
  
  void main() {
    float c = cracks(vUv);
    float dist = length(vUv - 0.5);
    float center = smoothstep(0.1, 0.0, dist);
    
    c = max(c, center) * uProgress;
    vec3 color = uColor * (2.0 + sin(uTime * 8.0) * 0.5);
    
    gl_FragColor = vec4(color, c * 0.9);
  }
`;

export default function EnergyExplosion({ progress, visible }: EnergyExplosionProps) {
  const crackMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: crackVertShader,
        fragmentShader: crackFragShader,
        uniforms: {
          uTime: { value: 0 },
          uProgress: { value: 0 },
          uColor: { value: new THREE.Color(0x7c3aed) },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  const rocks = useMemo(() => {
    return Array.from({ length: 14 }, (_, i) => ({
      position: new THREE.Vector3(
        (Math.random() - 0.5) * 8,
        0.5,
        -65 + (Math.random() - 0.5) * 6
      ),
      size: 0.15 + Math.random() * 0.35,
      phase: i / 14,
    }));
  }, []);

  // Lightning bolts positions
  const lightningPositions = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => ({
      x: (Math.random() - 0.5) * 12,
      z: -65 + (Math.random() - 0.5) * 8,
      height: 3 + Math.random() * 5,
      phase: i * 0.5,
    }));
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    crackMat.uniforms.uTime.value = t;
    crackMat.uniforms.uProgress.value = progress;
  });

  if (!visible) return null;

  return (
    <group>
      {/* Ground cracks */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.02, -65]}
        material={crackMat}
      >
        <planeGeometry args={[16, 16]} />
      </mesh>

      {/* Floating rocks */}
      {rocks.map((rock, i) => (
        <FloatingRock
          key={i}
          position={rock.position}
          size={rock.size}
          phase={rock.phase}
          explosionProgress={progress}
        />
      ))}

      {/* Lightning pillars */}
      {lightningPositions.map((l, i) => {
        const visible = progress > l.phase * 0.3;
        if (!visible) return null;
        return (
          <mesh
            key={i}
            position={[l.x, l.height / 2, l.z]}
            material={lightningMat}
          >
            <cylinderGeometry args={[0.02, 0.04, l.height, 4]} />
          </mesh>
        );
      })}

      {/* Central explosion light */}
      <pointLight
        position={[0, 3, -65]}
        color={0x7c3aed}
        intensity={progress * 15}
        distance={30}
      />
      <pointLight
        position={[0, 1, -65]}
        color={0x1d4ed8}
        intensity={progress * 8}
        distance={20}
      />
    </group>
  );
}
