'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Vertex shader for energy portal effect
const energyVertexShader = `
  varying vec2 vUv;
  varying vec3 vPosition;
  uniform float uTime;
  
  void main() {
    vUv = uv;
    vPosition = position;
    
    vec3 pos = position;
    // Subtle vertex displacement for living gate
    pos.x += sin(pos.y * 3.0 + uTime * 2.0) * 0.02;
    pos.y += cos(pos.x * 3.0 + uTime * 1.5) * 0.02;
    
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const energyFragmentShader = `
  varying vec2 vUv;
  varying vec3 vPosition;
  uniform float uTime;
  uniform float uOpen;  // 0=closed, 1=open
  uniform vec3 uColor1; // purple
  uniform vec3 uColor2; // blue
  
  // Simplex-style noise
  vec3 permute(vec3 x) { return mod(((x*34.0)+1.0)*x, 289.0); }
  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
    vec2 i  = floor(v + dot(v, C.yy));
    vec2 x0 = v -   i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod(i, 289.0);
    vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
    m = m*m; m = m*m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0*a0+h*h);
    vec3 g;
    g.x  = a0.x  * x0.x  + h.x  * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }
  
  void main() {
    vec2 uv = vUv;
    vec2 center = uv - 0.5;
    float dist = length(center);
    
    // Animated noise layers
    float n1 = snoise(uv * 3.0 + vec2(uTime * 0.3, uTime * 0.2));
    float n2 = snoise(uv * 6.0 - vec2(uTime * 0.5, uTime * 0.1));
    float n3 = snoise(uv * 12.0 + vec2(uTime * 0.8, -uTime * 0.4));
    float noise = n1 * 0.5 + n2 * 0.3 + n3 * 0.2;
    
    // Spiral pattern
    float angle = atan(center.y, center.x);
    float spiral = sin(angle * 5.0 - uTime * 3.0 + dist * 15.0) * 0.5 + 0.5;
    
    // Portal core
    float core = smoothstep(0.5, 0.0, dist);
    float rim = smoothstep(0.5, 0.45, dist) * smoothstep(0.0, 0.1, dist);
    
    // Color
    float colorMix = noise * 0.5 + spiral * 0.3 + core * 0.2;
    vec3 color = mix(uColor1, uColor2, colorMix);
    
    // Brightness pulse
    float pulse = sin(uTime * 2.5) * 0.15 + 0.85;
    color *= pulse;
    
    // Rim glow
    color += uColor2 * rim * 2.0;
    
    // Alpha — circular mask with noise edge
    float alpha = core * (0.7 + noise * 0.3);
    alpha *= uOpen; // fade with open state
    
    // Edge energy lines
    float lines = sin(dist * 30.0 - uTime * 5.0) * 0.5 + 0.5;
    lines = pow(lines, 4.0) * rim;
    color += vec3(0.4, 0.6, 1.0) * lines * 1.5;
    
    gl_FragColor = vec4(color, alpha);
  }
`;

// Fragment shader for gate frame energy crackling
const crackleFragmentShader = `
  varying vec2 vUv;
  uniform float uTime;
  uniform vec3 uColor;
  
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  
  void main() {
    vec2 uv = vUv;
    
    // Crackling energy along edges
    float edge = min(uv.x, min(uv.y, min(1.0 - uv.x, 1.0 - uv.y)));
    float crackle = hash(vec2(floor(uv.x * 50.0), floor(uTime * 20.0)));
    float glow = smoothstep(0.05, 0.0, edge) * (0.5 + crackle * 0.5);
    
    float pulse = sin(uTime * 4.0 + uv.y * 10.0) * 0.5 + 0.5;
    glow *= pulse;
    
    vec3 color = uColor * glow * 3.0;
    float alpha = glow * 0.8;
    
    gl_FragColor = vec4(color, alpha);
  }
`;

interface AncientGateProps {
  openProgress: number; // 0=closed, 1=fully open
  visible: boolean;
}

export default function AncientGate({ openProgress, visible }: AncientGateProps) {
  const portalRef = useRef<THREE.Mesh>(null);
  const leftDoorRef = useRef<THREE.Group>(null);
  const rightDoorRef = useRef<THREE.Group>(null);
  const energyRef = useRef<THREE.Mesh>(null);
  const glowLightRef = useRef<THREE.PointLight>(null);

  const portalMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: energyVertexShader,
        fragmentShader: energyFragmentShader,
        uniforms: {
          uTime: { value: 0 },
          uOpen: { value: 0 },
          uColor1: { value: new THREE.Color(0x7c3aed) },
          uColor2: { value: new THREE.Color(0x1d4ed8) },
        },
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  const crackleMatLeft = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: crackleFragmentShader,
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color(0x7c3aed) },
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    []
  );

  const crackleMatRight = useMemo(() => crackleMatLeft.clone(), [crackleMatLeft]);

  // Gate arch geometry
  const archGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    const w = 3.2, h = 5.5, r = 1.6;
    shape.moveTo(-w, 0);
    shape.lineTo(-w, h - r);
    shape.quadraticCurveTo(-w, h, -w + r, h);
    shape.lineTo(0, h + r * 0.5); // peak
    shape.lineTo(w - r, h);
    shape.quadraticCurveTo(w, h, w, h - r);
    shape.lineTo(w, 0);
    // Inner hole
    const hole = new THREE.Path();
    hole.moveTo(-2.6, 0.1);
    hole.lineTo(-2.6, h - r - 0.4);
    hole.quadraticCurveTo(-2.6, h - 0.4, -2.6 + r, h - 0.4);
    hole.lineTo(0, h + r * 0.5 - 0.5);
    hole.lineTo(2.6 - r, h - 0.4);
    hole.quadraticCurveTo(2.6, h - 0.4, 2.6, h - r - 0.4);
    hole.lineTo(2.6, 0.1);
    shape.holes.push(hole);

    return new THREE.ExtrudeGeometry(shape, { depth: 0.6, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05 });
  }, []);

  // Door geometry (half arch for each side)
  const doorGeometryLeft = useMemo(() => {
    return new THREE.BoxGeometry(2.5, 5.2, 0.25);
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    // Update shader uniforms
    portalMaterial.uniforms.uTime.value = t;
    portalMaterial.uniforms.uOpen.value = openProgress;
    crackleMatLeft.uniforms.uTime.value = t;
    crackleMatRight.uniforms.uTime.value = t;

    // Animate door opening
    if (leftDoorRef.current && rightDoorRef.current) {
      const angle = openProgress * Math.PI * 0.55;
      leftDoorRef.current.rotation.y = angle;
      rightDoorRef.current.rotation.y = -angle;
    }

    // Pulse the glow light
    if (glowLightRef.current) {
      glowLightRef.current.intensity = (2 + Math.sin(t * 3) * 0.5) * (0.2 + openProgress * 0.8);
    }
  });

  if (!visible) return null;

  return (
    <group position={[0, 0, 0]}>
      {/* Portal energy core */}
      <mesh ref={energyRef} material={portalMaterial} position={[0, 3.2, 0.05]}>
        <planeGeometry args={[5.2, 6.5, 32, 32]} />
      </mesh>

      {/* Gate frame */}
      <mesh geometry={archGeometry} position={[0, -0.1, 0]}>
        <meshStandardMaterial
          color={0x1a0a2e}
          roughness={0.8}
          metalness={0.3}
          envMapIntensity={0.5}
        />
      </mesh>

      {/* Rune etchings on frame */}
      <mesh position={[0, -0.1, 0.32]}>
        <torusGeometry args={[3.0, 0.04, 8, 64]} />
        <meshStandardMaterial color={0x7c3aed} emissive={0x7c3aed} emissiveIntensity={1.5} />
      </mesh>

      {/* Left door */}
      <group ref={leftDoorRef} position={[-1.25, 2.6, 0]}>
        <mesh geometry={doorGeometryLeft}>
          <meshStandardMaterial
            color={0x0d0820}
            roughness={0.9}
            metalness={0.5}
          />
        </mesh>
        <mesh position={[0, 0, 0.13]} material={crackleMatLeft}>
          <planeGeometry args={[2.4, 5.0]} />
        </mesh>
      </group>

      {/* Right door */}
      <group ref={rightDoorRef} position={[1.25, 2.6, 0]}>
        <mesh geometry={doorGeometryLeft}>
          <meshStandardMaterial
            color={0x0d0820}
            roughness={0.9}
            metalness={0.5}
          />
        </mesh>
        <mesh position={[0, 0, 0.13]} material={crackleMatRight}>
          <planeGeometry args={[2.4, 5.0]} />
        </mesh>
      </group>

      {/* Glow light inside gate */}
      <pointLight ref={glowLightRef} position={[0, 3, 1]} color={0x7c3aed} intensity={2} distance={15} />
      <pointLight position={[0, 3, -1]} color={0x1d4ed8} intensity={1.5} distance={12} />

      {/* Chain decorations left */}
      {[-1.8, -2.4, -3.0].map((x, i) => (
        <mesh key={i} position={[x, 2.0 - i * 0.5, 0.3]}>
          <torusGeometry args={[0.15, 0.04, 6, 16]} />
          <meshStandardMaterial color={0x2d1b1b} roughness={0.4} metalness={0.9} />
        </mesh>
      ))}

      {/* Chain decorations right */}
      {[1.8, 2.4, 3.0].map((x, i) => (
        <mesh key={i} position={[x, 2.0 - i * 0.5, 0.3]}>
          <torusGeometry args={[0.15, 0.04, 6, 16]} />
          <meshStandardMaterial color={0x2d1b1b} roughness={0.4} metalness={0.9} />
        </mesh>
      ))}

      {/* Ancient symbols carved in stone */}
      {[-2.0, 0, 2.0].map((x, i) => (
        <mesh key={i} position={[x, 5.5, 0.31]}>
          <octahedronGeometry args={[0.15, 0]} />
          <meshStandardMaterial
            color={0x7c3aed}
            emissive={0x7c3aed}
            emissiveIntensity={2.0 + Math.sin(i) * 0.5}
          />
        </mesh>
      ))}
    </group>
  );
}
