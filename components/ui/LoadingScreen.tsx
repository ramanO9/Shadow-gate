'use client';

import { useEffect, useRef, useState } from 'react';

interface LoadingScreenProps {
  onComplete: () => void;
}

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'loading' | 'ready' | 'entering'>('loading');
  const progressRef = useRef(0);

  useEffect(() => {
    // Simulate loading with accelerating progress
    const intervals: ReturnType<typeof setTimeout>[] = [];

    const tick = () => {
      progressRef.current += Math.random() * 8 + 2;
      if (progressRef.current >= 100) {
        progressRef.current = 100;
        setProgress(100);
        setTimeout(() => setPhase('ready'), 600);
        return;
      }
      setProgress(Math.floor(progressRef.current));
      const delay = 80 + (progressRef.current / 100) * 120;
      const id = setTimeout(tick, delay);
      intervals.push(id);
    };

    const startId = setTimeout(tick, 400);
    intervals.push(startId);

    return () => intervals.forEach(clearTimeout);
  }, []);

  const handleEnter = () => {
    setPhase('entering');
    setTimeout(onComplete, 1200);
  };

  return (
    <div
      className="loading-screen"
      style={{
        opacity: phase === 'entering' ? 0 : 1,
        transition: 'opacity 1.2s ease',
        pointerEvents: phase === 'entering' ? 'none' : 'all',
      }}
    >
      {/* Particle background */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at 50% 60%, rgba(30,10,60,0.8) 0%, rgba(0,0,0,1) 70%)',
        }}
      />

      {/* Animated rune circle in background */}
      <div
        style={{
          position: 'absolute',
          width: '500px',
          height: '500px',
          border: '1px solid rgba(124,58,237,0.1)',
          borderRadius: '50%',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%,-50%)',
          animation: 'spin 20s linear infinite',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: '380px',
          height: '380px',
          border: '1px solid rgba(96,165,250,0.08)',
          borderRadius: '50%',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%,-50%)',
          animation: 'spin 12s linear infinite reverse',
        }}
      />

      {/* Content */}
      <div style={{ position: 'relative', textAlign: 'center', zIndex: 2 }}>
        {/* Eye/sigil icon */}
        <div
          style={{
            width: '60px',
            height: '60px',
            margin: '0 auto 2rem',
            position: 'relative',
          }}
        >
          <div
            style={{
              width: '60px',
              height: '30px',
              border: '2px solid rgba(124,58,237,0.8)',
              borderRadius: '50px 50px 0 0',
              borderBottom: 'none',
              position: 'absolute',
              top: 0,
            }}
          />
          <div
            style={{
              width: '60px',
              height: '30px',
              border: '2px solid rgba(124,58,237,0.8)',
              borderRadius: '0 0 50px 50px',
              borderTop: 'none',
              position: 'absolute',
              bottom: 0,
            }}
          />
          <div
            style={{
              width: '14px',
              height: '14px',
              borderRadius: '50%',
              background: 'rgba(96,165,250,0.9)',
              boxShadow: '0 0 12px rgba(96,165,250,0.8)',
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%,-50%)',
            }}
          />
        </div>

        <h1 className="loading-title">Shadow Sovereign</h1>

        <p
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontStyle: 'italic',
            color: 'rgba(255,255,255,0.3)',
            fontSize: '1rem',
            letterSpacing: '0.2em',
            marginTop: '0.5rem',
            marginBottom: '2.5rem',
          }}
        >
          Beyond the Gate, Lies Eternity
        </p>

        {phase === 'loading' && (
          <>
            {/* Progress bar */}
            <div className="loading-bar-container" style={{ margin: '0 auto 1.5rem' }}>
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  height: '100%',
                  width: `${progress}%`,
                  background: 'linear-gradient(90deg, transparent, #7c3aed, #60a5fa)',
                  transition: 'width 0.2s ease',
                }}
              />
            </div>
            <p className="loading-text">
              {progress < 30
                ? 'Awakening ancient forces...'
                : progress < 60
                ? 'Forging the realm...'
                : progress < 90
                ? 'Summoning the darkness...'
                : 'The gate stirs...'}
            </p>
          </>
        )}

        {phase === 'ready' && (
          <button
            onClick={handleEnter}
            style={{
              background: 'transparent',
              border: '1px solid rgba(124,58,237,0.6)',
              color: 'rgba(255,255,255,0.8)',
              padding: '0.8rem 3rem',
              fontFamily: 'var(--font-cinzel)',
              fontSize: '0.75rem',
              letterSpacing: '0.5em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              marginTop: '1rem',
              transition: 'all 0.4s ease',
              animation: 'pulseButton 2s ease-in-out infinite',
            }}
            onMouseEnter={(e) => {
              (e.target as HTMLElement).style.background = 'rgba(124,58,237,0.2)';
              (e.target as HTMLElement).style.borderColor = 'rgba(124,58,237,1)';
              (e.target as HTMLElement).style.boxShadow = '0 0 30px rgba(124,58,237,0.4)';
            }}
            onMouseLeave={(e) => {
              (e.target as HTMLElement).style.background = 'transparent';
              (e.target as HTMLElement).style.borderColor = 'rgba(124,58,237,0.6)';
              (e.target as HTMLElement).style.boxShadow = 'none';
            }}
          >
            Enter the Realm
          </button>
        )}
      </div>

      <style>{`
        @keyframes spin {
          from { transform: translate(-50%,-50%) rotate(0deg); }
          to { transform: translate(-50%,-50%) rotate(360deg); }
        }
        @keyframes pulseButton {
          0%, 100% { opacity: 0.7; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
