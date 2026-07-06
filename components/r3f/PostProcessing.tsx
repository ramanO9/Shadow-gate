'use client';

import { Bloom, DepthOfField, Vignette, ChromaticAberration, Noise } from '@react-three/postprocessing';
import { BlendFunction, KernelSize } from 'postprocessing';
import { Vector2 } from 'three';

interface PostProcessingProps {
  bloomIntensity?: number;
  vignetteIntensity?: number;
  chromaticOffset?: number;
  dofEnabled?: boolean;
  dofFocusDistance?: number;
}

export default function PostProcessing({
  bloomIntensity = 1.2,
  vignetteIntensity = 0.6,
  chromaticOffset = 0.0008,
  dofEnabled = false,
  dofFocusDistance = 0.02,
}: PostProcessingProps) {
  return (
    <>
      {/* Bloom — selective glow on emissive materials */}
      <Bloom
        intensity={bloomIntensity}
        kernelSize={KernelSize.LARGE}
        luminanceThreshold={0.2}
        luminanceSmoothing={0.6}
        mipmapBlur
      />

      {/* Deep vignette for cinematic framing */}
      <Vignette
        offset={0.3}
        darkness={vignetteIntensity}
        blendFunction={BlendFunction.NORMAL}
      />

      {/* Subtle chromatic aberration — increases at shock moments */}
      <ChromaticAberration
        offset={new Vector2(chromaticOffset, chromaticOffset)}
        blendFunction={BlendFunction.NORMAL}
        radialModulation={false}
        modulationOffset={0.5}
      />

      {/* Film grain — adds texture */}
      <Noise
        premultiply
        blendFunction={BlendFunction.ADD}
        opacity={0.04}
      />

      {/* Depth of field — only on final scene */}
      {dofEnabled && (
        <DepthOfField
          focusDistance={dofFocusDistance}
          focalLength={0.025}
          bokehScale={2}
          height={480}
        />
      )}
    </>
  );
}
