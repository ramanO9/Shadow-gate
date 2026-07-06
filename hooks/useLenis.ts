'use client';

import { useEffect, useRef, useCallback } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';

interface ScrollState {
  progress: number;      // 0..1 overall
  velocity: number;      // scroll velocity
  direction: 1 | -1;
}

type ScrollCallback = (state: ScrollState) => void;

let lenisInstance: any = null;

export function useLenis() {
  const callbacksRef = useRef<ScrollCallback[]>([]);

  useEffect(() => {
    let lenis: any;

    const init = async () => {
      const { default: Lenis } = await import('lenis');

      lenis = new Lenis({
        duration: 1.6,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        smoothWheel: true,
        touchMultiplier: 1.5,
        infinite: false,
      });

      lenisInstance = lenis;

      lenis.on('scroll', ({ progress, velocity, direction }: any) => {
        // Sync GSAP ScrollTrigger
        ScrollTrigger.update();

        // Call all registered callbacks
        callbacksRef.current.forEach((cb) => {
          cb({
            progress,
            velocity,
            direction: direction >= 0 ? 1 : -1,
          });
        });
      });

      // Connect Lenis to GSAP ticker
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });

      gsap.ticker.lagSmoothing(0);
    };

    init();

    return () => {
      if (lenis) {
        lenis.destroy();
        lenisInstance = null;
      }
    };
  }, []);

  const subscribe = useCallback((cb: ScrollCallback) => {
    callbacksRef.current.push(cb);
    return () => {
      callbacksRef.current = callbacksRef.current.filter((c) => c !== cb);
    };
  }, []);

  return { subscribe };
}

export function getLenis() {
  return lenisInstance;
}
