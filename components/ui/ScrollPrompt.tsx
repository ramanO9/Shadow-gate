'use client';

import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';

interface ScrollPromptProps {
  visible: boolean;
}

export default function ScrollPrompt({ visible }: ScrollPromptProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    gsap.to(containerRef.current, {
      opacity: visible ? 1 : 0,
      y: visible ? 0 : 10,
      duration: 0.8,
      ease: 'power2.out',
    });
  }, [visible]);

  return (
    <div
      ref={containerRef}
      className="scroll-prompt"
      style={{ opacity: 0 }}
    >
      <span className="scroll-prompt-text">Scroll to Enter</span>
      <div className="scroll-prompt-line" />
    </div>
  );
}
