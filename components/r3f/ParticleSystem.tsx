'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Dust particle vertex shader
const dustVertexShader = `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aVelocity;
  
  uniform float uTime;
  uniform float uPixelRatio;
  
  varying float vAlpha;
  
  void main() {
    vec3 pos = position;
    
    // Drift upward slowly + swirl
    pos.y += mod(aPhase + uTime * 0.04, 1.0) * 20.0 - 10.0;
    pos.x += sin(aPhase * 6.28 + uTime * 0.3 + pos.y * 0.1) * 0.5;
    pos.z += cos(aPhase * 6.28 + uTime * 0.2 + pos.y * 0.1) * 0.5;
    
    // Fade at top and bottom
    float normalizedY = (pos.y + 10.0) / 20.0;
    vAlpha = sin(normalizedY * 3.14159) * 0.6;
    
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aSize * uPixelRatio * (300.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const dustFragmentShader = `
  varying float vAlpha;
  uniform vec3 uColor;
  
  void main() {
    // Soft circle point sprite
    vec2 cxy = 2.0 * gl_PointCoord - 1.0;
    float r = dot(cxy, cxy);
    if (r > 1.0) discard;
    
    float alpha = (1.0 - r) * vAlpha;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

// Ash particle shader (darker, faster)
const ashFragmentShader = `
  varying float vAlpha;
  uniform vec3 uColor;
  
  void main() {
    vec2 cxy = 2.0 * gl_PointCoord - 1.0;
    float r = dot(cxy, cxy);
    if (r > 1.0) discard;
    
    // Diamond-like shape
    float diamond = max(abs(gl_PointCoord.x - 0.5), abs(gl_PointCoord.y - 0.5));
    if (diamond > 0.45) discard;
    
    float alpha = (1.0 - r * r) * vAlpha * 0.7;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

type ParticleType = 'dust' | 'ash' | 'energy' | 'smoke';

interface ParticleSystemProps {
  count?: number;
  type?: ParticleType;
  spread?: [number, number, number];
  color?: string;
  size?: number;
  position?: [number, number, number];
  visible?: boolean;
}

export default function ParticleSystem({
  count = 8000,
  type = 'dust',
  spread = [20, 10, 20],
  color = '#7c3aed',
  size = 1.5,
  position = [0, 0, 0],
  visible = true,
}: ParticleSystemProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const velocities = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * spread[0];
      positions[i * 3 + 1] = (Math.random() - 0.5) * spread[1];
      positions[i * 3 + 2] = (Math.random() - 0.5) * spread[2];
      sizes[i] = Math.random() * size + size * 0.5;
      phases[i] = Math.random();
      velocities[i * 3] = (Math.random() - 0.5) * 0.01;
      velocities[i * 3 + 1] = Math.random() * 0.02 + 0.005;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.01;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aVelocity', new THREE.BufferAttribute(velocities, 3));

    const fragShader = type === 'ash' ? ashFragmentShader : dustFragmentShader;

    const mat = new THREE.ShaderMaterial({
      vertexShader: dustVertexShader,
      fragmentShader: fragShader,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(color) },
        uPixelRatio: { value: typeof window !== 'undefined' ? window.devicePixelRatio : 1 },
      },
      transparent: true,
      depthWrite: false,
      blending: type === 'energy' ? THREE.AdditiveBlending : THREE.NormalBlending,
    });

    return { geometry: geo, material: mat };
  }, [count, type, spread, color, size]);

  useFrame((state) => {
    if (material.uniforms) {
      material.uniforms.uTime.value = state.clock.getElapsedTime();
    }
  });

  if (!visible) return null;

  return (
    <points ref={pointsRef} geometry={geometry} material={material} position={position} />
  );
}
