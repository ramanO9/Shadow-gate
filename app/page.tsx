'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import LoadingScreen from '@/components/ui/LoadingScreen';
import CustomCursor from '@/components/ui/CustomCursor';

// Dynamically import Experience to avoid SSR issues with Three.js
const Experience = dynamic(() => import('@/components/Experience'), {
  ssr: false,
  loading: () => null,
});

export default function Home() {
  const [loaded, setLoaded] = useState(false);

  return (
    <main style={{ background: '#000', minHeight: '100vh' }}>
      <CustomCursor />

      {/* Loading screen — unmounts once complete */}
      {!loaded && <LoadingScreen onComplete={() => setLoaded(true)} />}

      {/* 3D Experience — always mounted so Three.js can preload */}
      <Experience isActive={loaded} />
    </main>
  );
}
