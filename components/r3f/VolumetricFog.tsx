'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const fogVertexShader = `
  varying vec2 vUv;
  varying vec3 vWorldPosition;
  uniform float uTime;
  uniform float uWave;
  
  void main() {
    vUv = uv;
    vec3 pos = position;
    pos.y += sin(pos.x * 0.5 + uTime * 0.3) * uWave;
    pos.y += cos(pos.z * 0.3 + uTime * 0.2) * uWave * 0.5;
    
    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vWorldPosition = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const fogFragmentShader = `
  varying vec2 vUv;
  varying vec3 vWorldPosition;
  uniform float uTime;
  uniform float uDensity;
  uniform vec3 uColor;
  uniform float uScrollProgress;
  
  // Smooth noise
  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  
  float smoothNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1,0)), f.x),
      mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x),
      f.y
    );
  }
  
  float fbm(vec2 p) {
    float val = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 5; i++) {
      val += smoothNoise(p) * amp;
      p *= 2.1;
      amp *= 0.5;
    }
    return val;
  }
  
  void main() {
    vec2 uv = vUv;
    
    // Animated fog FBM
    float n = fbm(uv * 2.0 + vec2(uTime * 0.05, uTime * 0.03));
    float n2 = fbm(uv * 4.0 - vec2(uTime * 0.07, uTime * 0.04));
    
    float fog = mix(n, n2, 0.4);
    fog = smoothstep(0.2, 0.8, fog);
    
    // Edge fade
    float edgeFade = smoothstep(0.0, 0.2, uv.x) * smoothstep(1.0, 0.8, uv.x);
    edgeFade *= smoothstep(0.0, 0.15, uv.y) * smoothstep(1.0, 0.85, uv.y);
    
    float alpha = fog * edgeFade * uDensity;
    
    gl_FragColor = vec4(uColor, alpha);
  }
`;

interface VolumetricFogProps {
  density?: number;
  color?: string;
  position?: [number, number, number];
  scale?: [number, number, number];
  visible?: boolean;
  layers?: number;
}

export default function VolumetricFog({
  density = 0.4,
  color = '#2d1b4e',
  position = [0, 0, 0],
  scale = [30, 1, 30],
  visible = true,
  layers = 5,
}: VolumetricFogProps) {
  const groupRef = useRef<THREE.Group>(null);

  const materials = useMemo(() => {
    return Array.from({ length: layers }, (_, i) =>
      new THREE.ShaderMaterial({
        vertexShader: fogVertexShader,
        fragmentShader: fogFragmentShader,
        uniforms: {
          uTime: { value: i * 0.7 }, // phase offset per layer
          uDensity: { value: density * (0.6 + i * 0.1) },
          uColor: { value: new THREE.Color(color) },
          uWave: { value: 0.15 + i * 0.05 },
          uScrollProgress: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.NormalBlending,
      })
    );
  }, [layers, density, color]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    materials.forEach((mat, i) => {
      mat.uniforms.uTime.value = t + i * 0.7;
    });
  });

  if (!visible) return null;

  return (
    <group ref={groupRef} position={position}>
      {materials.map((mat, i) => (
        <mesh
          key={i}
          material={mat}
          rotation={[-Math.PI / 2, 0, i * 0.3]}
          position={[0, i * 0.3, 0]}
        >
          <planeGeometry args={[scale[0], scale[2], 32, 32]} />
        </mesh>
      ))}
    </group>
  );
}
