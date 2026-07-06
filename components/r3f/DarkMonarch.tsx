'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const capeVertexShader = `
  uniform float uTime;
  uniform float uWind;
  varying vec2 vUv;
  varying float vDist;
  
  void main() {
    vUv = uv;
    vec3 pos = position;
    
    // Physics-like cape simulation
    // More movement at bottom (lower y), anchored at top
    float influence = 1.0 - clamp(pos.y / 3.0, 0.0, 1.0);
    influence = pow(influence, 1.5);
    
    // Wind sway
    float wave = sin(pos.y * 2.0 + uTime * 2.0) * 0.15;
    float wave2 = cos(pos.x * 3.0 + uTime * 1.5) * 0.08;
    pos.z += (wave + wave2) * influence * uWind;
    pos.x += sin(pos.y * 1.5 + uTime * 1.8) * 0.05 * influence * uWind;
    
    vDist = influence;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const capeFragmentShader = `
  varying vec2 vUv;
  varying float vDist;
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uOpacity;
  
  void main() {
    vec2 uv = vUv;
    
    // Fabric weave pattern
    float weave = sin(uv.x * 80.0) * sin(uv.y * 80.0);
    weave = weave * 0.03 + 1.0;
    
    // Edge fade
    float edgeX = smoothstep(0.0, 0.1, uv.x) * smoothstep(1.0, 0.9, uv.x);
    float edgeY = smoothstep(0.0, 0.05, uv.y);
    float edge = edgeX * edgeY;
    
    // Subtle shimmer at edges
    float shimmer = sin(uv.x * 20.0 - uTime * 3.0) * 0.5 + 0.5;
    shimmer = pow(shimmer, 4.0) * (1.0 - edgeX) * 0.3;
    
    vec3 color = uColor * weave;
    color += vec3(0.3, 0.1, 0.8) * shimmer;
    
    float alpha = edge * uOpacity * (0.85 + vDist * 0.15);
    
    gl_FragColor = vec4(color, alpha);
  }
`;

interface DarkMonarchProps {
  emergeProgress: number; // 0=hidden, 1=fully visible
  visible: boolean;
}

export default function DarkMonarch({ emergeProgress, visible }: DarkMonarchProps) {
  const groupRef = useRef<THREE.Group>(null);
  const capeMeshRef = useRef<THREE.Mesh>(null);
  const swordRef = useRef<THREE.Group>(null);
  const eyeMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const handRightRef = useRef<THREE.Group>(null);

  const capeMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: capeVertexShader,
        fragmentShader: capeFragmentShader,
        uniforms: {
          uTime: { value: 0 },
          uWind: { value: 1.0 },
          uColor: { value: new THREE.Color(0x0a0010) },
          uOpacity: { value: 0.92 },
        },
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    []
  );

  const bodyMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: 0x08060f,
        roughness: 0.4,
        metalness: 0.8,
        envMapIntensity: 1.0,
      }),
    []
  );

  const armorAccentMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: 0x1a0a2e,
        roughness: 0.3,
        metalness: 0.9,
        emissive: 0x7c3aed,
        emissiveIntensity: 0.5,
      }),
    []
  );

  const eyeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: 0x60a5fa,
        emissive: 0x60a5fa,
        emissiveIntensity: 3,
      }),
    []
  );

  const swordGlowMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: 0x7c3aed,
        emissive: 0x7c3aed,
        emissiveIntensity: 2,
        transparent: true,
        opacity: 0.9,
      }),
    []
  );

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    capeMaterial.uniforms.uTime.value = t;

    // Emerge: rise from below
    if (groupRef.current) {
      const targetY = (emergeProgress - 1) * 6; // starts 6 units below
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        targetY,
        0.03
      );
      groupRef.current.position.z = -65;
    }

    // Subtle idle sway
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(t * 0.3) * 0.04;
    }

    // Eye pulse
    if (eyeMat) {
      eyeMat.emissiveIntensity = (2 + Math.sin(t * 2) * 0.8) * emergeProgress;
    }

    // Sword glow
    if (swordGlowMat) {
      swordGlowMat.emissiveIntensity = 1.5 + Math.sin(t * 3) * 0.5;
    }

    // Raised hand for Scene 6
    if (handRightRef.current) {
      const targetAngle = emergeProgress > 0.8 ? -Math.PI * 0.4 : 0;
      handRightRef.current.rotation.z = THREE.MathUtils.lerp(
        handRightRef.current.rotation.z,
        targetAngle,
        0.02
      );
    }
  });

  if (!visible) return null;

  const P = 3; // scale factor

  return (
    <group ref={groupRef} position={[0, -6, -65]} scale={[1, 1, 1]}>
      {/* === BODY === */}
      {/* Legs */}
      {[-0.4, 0.4].map((x, i) => (
        <mesh key={i} position={[x, 0.9, 0]} material={bodyMat}>
          <boxGeometry args={[0.55, 1.8, 0.5]} />
        </mesh>
      ))}

      {/* Torso */}
      <mesh position={[0, 2.4, 0]} material={bodyMat}>
        <boxGeometry args={[1.4, 1.8, 0.7]} />
      </mesh>

      {/* Chest armor plate */}
      <mesh position={[0, 2.5, 0.36]} material={armorAccentMat}>
        <boxGeometry args={[1.1, 1.2, 0.05]} />
      </mesh>

      {/* Shoulder pauldrons */}
      {[-0.95, 0.95].map((x, i) => (
        <group key={i}>
          <mesh position={[x, 3.1, 0]} material={armorAccentMat}>
            <boxGeometry args={[0.5, 0.3, 0.8]} />
          </mesh>
          {/* Pauldron spikes */}
          <mesh position={[x, 3.4, 0]} material={bodyMat}>
            <coneGeometry args={[0.12, 0.4, 5]} />
          </mesh>
        </group>
      ))}

      {/* Arms */}
      <mesh position={[-1.1, 2.3, 0]} material={bodyMat}>
        <boxGeometry args={[0.4, 1.6, 0.4]} />
      </mesh>

      <group ref={handRightRef} position={[1.1, 2.3, 0]}>
        <mesh material={bodyMat}>
          <boxGeometry args={[0.4, 1.6, 0.4]} />
        </mesh>
      </group>

      {/* Neck */}
      <mesh position={[0, 3.5, 0]} material={bodyMat}>
        <cylinderGeometry args={[0.22, 0.28, 0.4, 8]} />
      </mesh>

      {/* Head */}
      <mesh position={[0, 4.0, 0]} material={bodyMat}>
        <boxGeometry args={[0.8, 0.9, 0.75]} />
      </mesh>

      {/* Helmet visor */}
      <mesh position={[0, 4.05, 0.38]} material={armorAccentMat}>
        <boxGeometry args={[0.65, 0.25, 0.05]} />
      </mesh>

      {/* Helmet crown */}
      {[-0.3, -0.15, 0, 0.15, 0.3].map((x, i) => (
        <mesh key={i} position={[x, 4.65, 0]} material={armorAccentMat}>
          <coneGeometry args={[0.06, 0.3 + Math.abs(x) * 0.3, 4]} />
        </mesh>
      ))}

      {/* EYES — glowing slits */}
      {[-0.18, 0.18].map((x, i) => (
        <mesh key={i} position={[x, 4.07, 0.37]} material={eyeMat}>
          <boxGeometry args={[0.12, 0.06, 0.02]} />
        </mesh>
      ))}

      {/* Eye glow lights */}
      <pointLight position={[0, 4.0, 0.8]} color={0x60a5fa} intensity={emergeProgress * 3} distance={5} />

      {/* === CAPE === */}
      <mesh ref={capeMeshRef} material={capeMaterial} position={[0, 2.8, -0.4]}>
        <planeGeometry args={[2.2, 3.2, 20, 20]} />
      </mesh>

      {/* === SWORD === */}
      <group ref={swordRef} position={[-1.5, 1.5, 0.3]} rotation={[0, 0, Math.PI * 0.1]}>
        {/* Blade */}
        <mesh position={[0, 0.8, 0]} material={swordGlowMat}>
          <boxGeometry args={[0.08, 2.0, 0.04]} />
        </mesh>
        {/* Guard */}
        <mesh position={[0, 0, 0]} material={armorAccentMat}>
          <boxGeometry args={[0.5, 0.08, 0.12]} />
        </mesh>
        {/* Handle */}
        <mesh position={[0, -0.3, 0]} material={bodyMat}>
          <cylinderGeometry args={[0.04, 0.04, 0.5, 6]} />
        </mesh>
        {/* Pommel */}
        <mesh position={[0, -0.6, 0]} material={armorAccentMat}>
          <octahedronGeometry args={[0.1, 0]} />
        </mesh>
        {/* Blade glow light */}
        <pointLight position={[0, 1.0, 0]} color={0x7c3aed} intensity={emergeProgress * 2} distance={4} />
      </group>

      {/* === AMBIENT SHADOW SMOKE === */}
      <pointLight position={[0, 2, 0]} color={0x1d4ed8} intensity={emergeProgress * 1.5} distance={8} />
    </group>
  );
}
