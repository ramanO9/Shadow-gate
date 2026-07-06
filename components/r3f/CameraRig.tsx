'use client';

import { useEffect, useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { gsap } from '@/lib/gsap';
import { CAMERA_PATH, SCENE_RANGES } from '@/lib/constants';

interface CameraRigProps {
  scrollProgress: number;
  screenShake?: boolean;
}

// Lerp between camera waypoints based on scroll progress
function interpolateCameraPath(t: number) {
  const len = CAMERA_PATH.length - 1;
  const scaled = t * len;
  const indexA = Math.floor(scaled);
  const indexB = Math.min(indexA + 1, len);
  const alpha = scaled - indexA;

  const a = CAMERA_PATH[indexA];
  const b = CAMERA_PATH[indexB];

  const eased = alpha < 0.5
    ? 4 * alpha * alpha * alpha
    : 1 - Math.pow(-2 * alpha + 2, 3) / 2; // cubic ease in-out

  return {
    pos: new THREE.Vector3().lerpVectors(a.pos, b.pos, eased),
    target: new THREE.Vector3().lerpVectors(a.target, b.target, eased),
    fov: THREE.MathUtils.lerp(a.fov, b.fov, eased),
  };
}

export default function CameraRig({ scrollProgress, screenShake = false }: CameraRigProps) {
  const { camera } = useThree();
  const shakeRef = useRef({ x: 0, y: 0, intensity: 0 });
  const currentPos = useRef(new THREE.Vector3(0, 1.5, 22));
  const currentTarget = useRef(new THREE.Vector3(0, 2, 0));
  const currentFov = useRef(50);

  // Screen shake
  useEffect(() => {
    if (screenShake) {
      let elapsed = 0;
      const duration = 1.2;
      const intensity = 0.08;

      const tick = () => {
        elapsed += 0.016;
        const decay = Math.max(0, 1 - elapsed / duration);
        shakeRef.current.x = (Math.random() - 0.5) * intensity * decay;
        shakeRef.current.y = (Math.random() - 0.5) * intensity * decay;
        shakeRef.current.intensity = decay;

        if (elapsed < duration) {
          requestAnimationFrame(tick);
        } else {
          shakeRef.current = { x: 0, y: 0, intensity: 0 };
        }
      };
      requestAnimationFrame(tick);
    }
  }, [screenShake]);

  useFrame((_, delta) => {
    const lerped = interpolateCameraPath(Math.max(0, Math.min(1, scrollProgress)));

    // Smooth camera movement
    const lerpSpeed = 2.5 * delta;
    currentPos.current.lerp(lerped.pos, lerpSpeed);
    currentTarget.current.lerp(lerped.target, lerpSpeed);
    currentFov.current = THREE.MathUtils.lerp(currentFov.current, lerped.fov, lerpSpeed);

    // Apply shake offset
    camera.position.set(
      currentPos.current.x + shakeRef.current.x,
      currentPos.current.y + shakeRef.current.y,
      currentPos.current.z
    );

    camera.lookAt(currentTarget.current);

    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = currentFov.current;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
