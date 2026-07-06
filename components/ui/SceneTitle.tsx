'use client';

import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';

interface SceneTitleProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  visible: boolean;
  alignment?: 'center' | 'left' | 'right';
}

export default function SceneTitle({
  eyebrow,
  title,
  subtitle,
  visible,
  alignment = 'center',
}: SceneTitleProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLParagraphElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const dividerRef = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const els = [eyebrowRef.current, titleRef.current, dividerRef.current, subtitleRef.current].filter(Boolean);
    if (!containerRef.current) return;

    if (visible) {
      gsap.fromTo(
        containerRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.5, ease: 'power2.out' }
      );
      gsap.fromTo(
        els,
        { opacity: 0, y: 30, filter: 'blur(8px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 1.2,
          stagger: 0.15,
          ease: 'power3.out',
          delay: 0.2,
        }
      );
    } else {
      gsap.to(containerRef.current, {
        opacity: 0,
        duration: 0.6,
        ease: 'power2.in',
      });
    }
  }, [visible]);

  const alignStyle: React.CSSProperties = {
    textAlign: alignment,
    alignItems:
      alignment === 'center' ? 'center' : alignment === 'left' ? 'flex-start' : 'flex-end',
  };

  return (
    <div
      ref={containerRef}
      className="scene-title-container"
      style={{ opacity: 0, ...alignStyle, padding: '0 2rem' }}
    >
      {eyebrow && (
        <p ref={eyebrowRef} className="scene-title-eyebrow">
          {eyebrow}
        </p>
      )}
      <h2 ref={titleRef} className="scene-title-main">
        {title}
      </h2>
      {(subtitle || dividerRef) && (
        <div ref={dividerRef} className="scene-title-divider" />
      )}
      {subtitle && (
        <p ref={subtitleRef} className="scene-title-sub">
          {subtitle}
        </p>
      )}
    </div>
  );
}
