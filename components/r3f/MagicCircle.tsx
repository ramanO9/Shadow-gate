'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const runeVertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const runeFragmentShader = `
  varying vec2 vUv;
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uIntensity;
  
  float sdLine(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p-a, ba = b-a;
    float h = clamp(dot(pa,ba)/dot(ba,ba),0.0,1.0);
    return length(pa-ba*h);
  }
  
  float sdCircle(vec2 p, float r) { return length(p) - r; }
  
  float drawLine(vec2 uv, vec2 a, vec2 b, float thickness) {
    float d = sdLine(uv, a, b);
    return 1.0 - smoothstep(0.0, thickness, d);
  }
  
  void main() {
    vec2 uv = vUv * 2.0 - 1.0;
    
    float alpha = 0.0;
    
    // Outer circle
    float r1 = sdCircle(uv, 0.9);
    alpha += smoothstep(0.03, 0.0, abs(r1)) * 0.8;
    
    // Inner circle
    float r2 = sdCircle(uv, 0.6);
    alpha += smoothstep(0.02, 0.0, abs(r2)) * 0.6;
    
    // Innermost
    float r3 = sdCircle(uv, 0.3);
    alpha += smoothstep(0.02, 0.0, abs(r3)) * 0.5;
    
    // Rotating star lines
    for (int i = 0; i < 6; i++) {
      float angle = float(i) * 3.14159 / 3.0 + uTime * 0.5;
      vec2 a = vec2(cos(angle), sin(angle)) * 0.9;
      vec2 b = -a;
      alpha += drawLine(uv, a, b, 0.015) * 0.4;
    }
    
    // Animated dashes on outer ring
    float ringAngle = atan(uv.y, uv.x) / (2.0 * 3.14159) + 0.5;
    float dash = mod(ringAngle * 24.0 + uTime * 2.0, 1.0);
    if (abs(sdCircle(uv, 0.9)) < 0.06) {
      alpha += step(0.3, dash) * step(dash, 0.7) * 1.0;
    }
    
    // Corner rune marks
    for (int i = 0; i < 4; i++) {
      float a = float(i) * 1.5708 + uTime * 0.2;
      vec2 mark = vec2(cos(a), sin(a)) * 0.72;
      float d = length(uv - mark);
      alpha += smoothstep(0.08, 0.0, d) * 1.2;
    }
    
    alpha = clamp(alpha, 0.0, 1.0);
    float pulse = 0.7 + sin(uTime * 2.0) * 0.3;
    
    gl_FragColor = vec4(uColor, alpha * uIntensity * pulse);
  }
`;

interface MagicCircleProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  radius?: number;
  color?: string;
  intensity?: number;
  visible?: boolean;
}

export default function MagicCircle({
  position = [0, 0, 0],
  rotation = [-Math.PI / 2, 0, 0],
  radius = 5,
  color = '#7c3aed',
  intensity = 1.0,
  visible = true,
}: MagicCircleProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: runeVertexShader,
        fragmentShader: runeFragmentShader,
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color(color) },
          uIntensity: { value: intensity },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    [color, intensity]
  );

  useFrame((state) => {
    if (material.uniforms) {
      material.uniforms.uTime.value = state.clock.getElapsedTime();
    }
  });

  if (!visible) return null;

  return (
    <group position={position} rotation={rotation}>
      <mesh ref={meshRef} material={material}>
        <planeGeometry args={[radius * 2, radius * 2, 1, 1]} />
      </mesh>
      {/* Glow point light underneath */}
      <pointLight
        position={[0, 0.5, 0]}
        color={color}
        intensity={intensity * 1.5}
        distance={radius * 3}
      />
    </group>
  );
}
