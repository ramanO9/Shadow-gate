'use client';

import { useRef, useState, useEffect, useCallback, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { EffectComposer } from '@react-three/postprocessing';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';

import CameraRig from './r3f/CameraRig';
import AncientGate from './r3f/AncientGate';
import DungeonEnvironment from './r3f/DungeonEnvironment';
import Statues from './r3f/Statues';
import DarkMonarch from './r3f/DarkMonarch';
import ShadowSoldiers from './r3f/ShadowSoldiers';
import EnergyExplosion from './r3f/EnergyExplosion';
import ParticleSystem from './r3f/ParticleSystem';
import VolumetricFog from './r3f/VolumetricFog';
import MagicCircle from './r3f/MagicCircle';
import PostProcessing from './r3f/PostProcessing';

import ScrollPrompt from './ui/ScrollPrompt';
import SceneTitle from './ui/SceneTitle';
import AudioManager from './audio/AudioManager';

import { SCENE_RANGES, TOTAL_SCROLL_SCENES } from '@/lib/constants';
import { gsap, ScrollTrigger } from '@/lib/gsap';

// Map a value from one range to another, clamped
function mapRange(val: number, inMin: number, inMax: number, outMin = 0, outMax = 1): number {
  return Math.min(outMax, Math.max(outMin, ((val - inMin) / (inMax - inMin)) * (outMax - outMin) + outMin));
}

function getSceneIndex(progress: number): number {
  const ranges = Object.values(SCENE_RANGES);
  for (let i = 0; i < ranges.length; i++) {
    if (progress >= ranges[i][0] && progress <= ranges[i][1]) return i + 1;
  }
  return 8;
}

// The 3D scene graph — lives inside the Canvas
function SceneGraph({
  scrollProgress,
  screenShake,
}: {
  scrollProgress: number;
  screenShake: boolean;
}) {
  const [S1, S2, S3, S4, S5, S6, S7, S8] = Object.values(SCENE_RANGES);

  // Derived progress values for each scene
  const gateOpenProgress = mapRange(scrollProgress, S2[0], S2[1]);
  const dungeonProgress = mapRange(scrollProgress, S3[0], S3[1]);
  const statueGlowProgress = mapRange(scrollProgress, S4[0], S4[1]);
  const monarchProgress = mapRange(scrollProgress, S5[0], S5[1]);
  const armyProgress = mapRange(scrollProgress, S6[0], S6[1]);
  const explosionProgress = mapRange(scrollProgress, S7[0], S7[1]);
  const silenceProgress = mapRange(scrollProgress, S8[0], S8[1]);

  // Bloom intensity increases toward explosion
  const bloomIntensity = 0.8 + explosionProgress * 2.5 + statueGlowProgress * 0.5;
  const chromaticOffset = 0.0006 + explosionProgress * 0.004 + (screenShake ? 0.004 : 0);

  return (
    <>
      {/* Camera driven by scroll */}
      <CameraRig scrollProgress={scrollProgress} screenShake={screenShake} />

      {/* Ambient base light */}
      <ambientLight color={0x040308} intensity={0.2} />

      {/* Deep space stars (visible in Scene 1 only) */}
      <Stars
        radius={80}
        depth={40}
        count={1500}
        factor={2}
        saturation={0.5}
        fade
        speed={0.3}
      />

      {/* ===== SCENE 1 — GATE ===== */}
      {/* Global floating dust */}
      <ParticleSystem
        count={5000}
        type="dust"
        spread={[30, 12, 30]}
        color="#4a1a8a"
        size={0.6}
        position={[0, 2, -30]}
        visible={scrollProgress < S3[1]}
      />

      {/* Gate area extra energy particles */}
      <ParticleSystem
        count={1500}
        type="energy"
        spread={[5, 7, 2]}
        color="#7c3aed"
        size={0.5}
        position={[0, 3, 0]}
        visible={scrollProgress < S3[0]}
      />

      {/* THE GATE */}
      <AncientGate
        openProgress={gateOpenProgress}
        visible={scrollProgress < S3[0] + 0.05}
      />

      {/* Gate foreground fog */}
      <VolumetricFog
        density={0.5 - gateOpenProgress * 0.2}
        color="#1a0a2e"
        position={[0, 0, 5]}
        scale={[30, 1, 10]}
        layers={3}
        visible={scrollProgress < S3[0]}
      />

      {/* Fog escaping as gate opens */}
      <VolumetricFog
        density={gateOpenProgress * 0.6}
        color="#2d1b4e"
        position={[0, 1, 3]}
        scale={[20, 1, 15]}
        layers={4}
        visible={scrollProgress >= S2[0] && scrollProgress < S3[0]}
      />

      {/* ===== SCENE 3 — DUNGEON ===== */}
      <DungeonEnvironment
        visible={scrollProgress >= S2[1] * 0.5}
        fogDensity={0.3 + explosionProgress * 0.3}
      />

      {/* Dungeon ash particles */}
      <ParticleSystem
        count={2500}
        type="ash"
        spread={[22, 8, 70]}
        color="#3a1a5a"
        size={0.4}
        position={[0, 2, -40]}
        visible={scrollProgress >= S2[1] * 0.5}
      />

      {/* ===== SCENE 4 — STATUES ===== */}
      <Statues
        eyeGlowProgress={statueGlowProgress}
        visible={scrollProgress >= S3[0] + 0.1}
      />

      {/* Scene 4 purple leak light */}
      {statueGlowProgress > 0.3 && (
        <pointLight
          position={[0, 8, -48]}
          color={0x7c3aed}
          intensity={statueGlowProgress * 6}
          distance={25}
        />
      )}

      {/* ===== SCENE 5 — MONARCH ===== */}
      <DarkMonarch
        emergeProgress={monarchProgress}
        visible={scrollProgress >= S4[1] * 0.8}
      />

      {/* Monarch smoke effect */}
      <ParticleSystem
        count={1500}
        type="dust"
        spread={[5, 4, 3]}
        color="#1a0a3e"
        size={0.8}
        position={[0, 1, -65]}
        visible={scrollProgress >= S5[0]}
      />

      {/* ===== SCENE 6 — SHADOW ARMY ===== */}
      <ShadowSoldiers
        count={60}
        summonProgress={armyProgress}
        visible={scrollProgress >= S6[0]}
      />

      {/* Multiple magic circles for summoning */}
      {[
        { pos: [0, 0.02, -60] as [number, number, number], r: 7, c: '#7c3aed' },
        { pos: [-6, 0.02, -65] as [number, number, number], r: 4, c: '#1d4ed8' },
        { pos: [6, 0.02, -65] as [number, number, number], r: 4, c: '#1d4ed8' },
        { pos: [0, 0.02, -70] as [number, number, number], r: 5, c: '#7c3aed' },
      ].map((circle, i) => (
        <MagicCircle
          key={i}
          position={circle.pos}
          rotation={[-Math.PI / 2, 0, 0]}
          radius={circle.r}
          color={circle.c}
          intensity={armyProgress * 1.2}
          visible={scrollProgress >= S6[0]}
        />
      ))}

      {/* ===== SCENE 7 — EXPLOSION ===== */}
      <EnergyExplosion
        progress={explosionProgress}
        visible={scrollProgress >= S7[0]}
      />

      {/* Extra explosion particles */}
      {explosionProgress > 0.1 && (
        <ParticleSystem
          count={3000}
          type="energy"
          spread={[18, 12, 18]}
          color="#7c3aed"
          size={0.8}
          position={[0, 4, -65]}
          visible
        />
      )}

      {/* ===== POST PROCESSING ===== */}
      <EffectComposer multisampling={0}>
        <PostProcessing
          bloomIntensity={bloomIntensity}
          vignetteIntensity={0.65 + silenceProgress * 0.15}
          chromaticOffset={chromaticOffset}
          dofEnabled={silenceProgress > 0.5}
          dofFocusDistance={0.015}
        />
      </EffectComposer>
    </>
  );
}

// ===========================
// MAIN EXPERIENCE COMPONENT
// ===========================
export default function Experience({ isActive = false }: { isActive?: boolean }) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [loaded, setLoaded] = useState(true); // loading handled by LoadingScreen parent
  const [screenShake, setScreenShake] = useState(false);
  const [audioActive, setAudioActive] = useState(false);
  const [currentScene, setCurrentScene] = useState(1);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const shakeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Activate audio on first scroll
  const activateAudio = useCallback(() => {
    setAudioActive(true);
  }, []);

  useEffect(() => {
    window.addEventListener('wheel', activateAudio, { once: true });
    window.addEventListener('touchstart', activateAudio, { once: true });
    return () => {
      window.removeEventListener('wheel', activateAudio);
      window.removeEventListener('touchstart', activateAudio);
    };
  }, [activateAudio]);

  // Initialize Lenis + GSAP scroll
  useEffect(() => {
    let lenis: any;

    const initLenis = async () => {
      const { default: Lenis } = await import('lenis');

      lenis = new Lenis({
        duration: 1.8,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 0.9,
        touchMultiplier: 1.5,
      });

      // Connect Lenis to GSAP ticker
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);

      lenis.on('scroll', ({ progress }: { progress: number }) => {
        progressRef.current = progress;
        setScrollProgress(progress);

        // Update current scene
        const scene = getSceneIndex(progress);
        setCurrentScene((prev) => {
          if (prev !== scene) return scene;
          return prev;
        });
      });

      // Set scroll container height
      if (scrollContainerRef.current) {
        scrollContainerRef.current.style.height = `${TOTAL_SCROLL_SCENES * 100}vh`;
      }
    };

    initLenis();

    return () => {
      if (lenis) lenis.destroy();
    };
  }, []);

  // Screen shake on statue scene
  useEffect(() => {
    const [S4start] = SCENE_RANGES.S4;
    const wasBeforeS4 = progressRef.current < S4start;

    if (!wasBeforeS4) return;

    const checkShake = () => {
      const p = progressRef.current;
      if (Math.abs(p - S4start) < 0.01) {
        setScreenShake(true);
        if (shakeTimeoutRef.current) clearTimeout(shakeTimeoutRef.current);
        shakeTimeoutRef.current = setTimeout(() => setScreenShake(false), 1500);
      }
    };

    window.addEventListener('scroll', checkShake, { passive: true });
    return () => window.removeEventListener('scroll', checkShake);
  }, []);

  // Scene UI visibility helpers
  const p = scrollProgress;
  const showScrollPrompt = p < 0.06;
  const showS8Title = p >= SCENE_RANGES.S8[0] + 0.02;

  return (
    <>
      {/* ========================
          SCROLLABLE CONTAINER
          ======================== */}
      <div
        ref={scrollContainerRef}
        style={{ position: 'relative', height: `${TOTAL_SCROLL_SCENES * 100}vh` }}
      />

      {/* ========================
          FIXED 3D CANVAS
          ======================== */}
      <div
        className="canvas-container"
        style={{
          opacity: isActive ? 1 : 0,
          transition: 'opacity 1.5s ease',
        }}
      >
        <Canvas
          camera={{ position: [0, 1.5, 22], fov: 50, near: 0.1, far: 300 }}
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.1,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
          shadows
          dpr={[1, 2]}
        >
          <Suspense fallback={null}>
            <SceneGraph scrollProgress={scrollProgress} screenShake={screenShake} />
          </Suspense>
        </Canvas>
      </div>

      {/* ========================
          UI OVERLAY LAYER
          ======================== */}
      <div className="ui-overlay">
        {/* Screen-edge vignette */}
        <div className="vignette-overlay" />

        {/* Scene 1 scroll prompt */}
        <ScrollPrompt visible={showScrollPrompt} />

        {/* Scene 8 final title */}
        <SceneTitle
          eyebrow="The Dark Realm Awaits"
          title="Shadow Sovereign"
          subtitle="Where light surrenders to eternal darkness"
          visible={showS8Title}
          alignment="center"
        />

        {/* Scene 4 subtitle — statues */}
        <SceneTitle
          eyebrow="Ancient Guardians"
          title="They Watch"
          subtitle="Remnants of a forgotten war"
          visible={p >= SCENE_RANGES.S4[0] + 0.15 && p < SCENE_RANGES.S4[1] - 0.05}
          alignment="left"
        />

        {/* Scene 5 — monarch emerges */}
        <SceneTitle
          eyebrow="The Dark Monarch"
          title="He Rises"
          subtitle="From shadows, a sovereign is born"
          visible={p >= SCENE_RANGES.S5[0] + 0.2 && p < SCENE_RANGES.S5[1] - 0.05}
          alignment="right"
        />

        {/* Scene 6 — army */}
        <SceneTitle
          eyebrow="Shadow Dominion"
          title="The Eternal Army"
          subtitle="Ten thousand shadows answer the call"
          visible={p >= SCENE_RANGES.S6[0] + 0.15 && p < SCENE_RANGES.S6[1] - 0.05}
          alignment="left"
        />

        {/* Scene 7 — power */}
        <SceneTitle
          eyebrow="Absolute Power"
          title="Unleashed"
          visible={p >= SCENE_RANGES.S7[0] + 0.1 && p < SCENE_RANGES.S7[1] - 0.05}
          alignment="center"
        />

        {/* Top-left corner logo — always visible but subtle */}
        <div
          style={{
            position: 'absolute',
            top: '2rem',
            left: '2.5rem',
            opacity: Math.max(0, 1 - p * 15),
            transition: 'opacity 0.5s',
            pointerEvents: 'none',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-cinzel)',
              fontSize: '0.7rem',
              letterSpacing: '0.4em',
              textTransform: 'uppercase',
              color: 'rgba(124,58,237,0.6)',
            }}
          >
            Shadow Sovereign
          </span>
        </div>

        {/* Screen shake CSS overlay pulse */}
        {screenShake && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(124,58,237,0.05)',
              animation: 'screenShakeOverlay 0.5s ease-out',
            }}
          />
        )}
      </div>

      {/* Audio manager */}
      <AudioManager scene={currentScene} active={audioActive} />

      <style>{`
        @keyframes screenShakeOverlay {
          0% { opacity: 1; }
          100% { opacity: 0; }
        }
      `}</style>
    </>
  );
}
