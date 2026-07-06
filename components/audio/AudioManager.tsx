'use client';

import { useEffect, useRef } from 'react';

// Web Audio API procedural audio manager
// No external audio files needed — everything generated programmatically

class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private heartbeatInterval: ReturnType<typeof setInterval> | null = null;
  private ambientNodes: OscillatorNode[] = [];
  private running = false;

  init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0;
    this.masterGain.connect(this.ctx.destination);

    // Fade in master volume
    this.masterGain.gain.linearRampToValueAtTime(0.4, this.ctx.currentTime + 3);
    this.running = true;

    this.startAmbientDrone();
  }

  // Dark ambient drone — two detuned oscillators
  private startAmbientDrone() {
    if (!this.ctx || !this.masterGain) return;

    const frequencies = [32.7, 65.4, 98.0, 36.7]; // Low octaves
    const droneGain = this.ctx.createGain();
    droneGain.gain.value = 0.15;
    droneGain.connect(this.masterGain);

    // Add reverb
    const convolver = this.ctx.createConvolver();
    const reverbLen = this.ctx.sampleRate * 4;
    const reverbBuf = this.ctx.createBuffer(2, reverbLen, this.ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = reverbBuf.getChannelData(c);
      for (let i = 0; i < reverbLen; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / reverbLen, 2);
      }
    }
    convolver.buffer = reverbBuf;
    droneGain.connect(convolver);
    convolver.connect(this.masterGain);

    frequencies.forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const oscGain = this.ctx!.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      // Slight detune for haunting effect
      osc.detune.value = (i - 1.5) * 5;
      oscGain.gain.value = 0.06 / (i + 1);
      osc.connect(oscGain);
      oscGain.connect(droneGain);
      osc.start();
      this.ambientNodes.push(osc);
    });

    // LFO for slow pulse
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = 0.08;
    lfoGain.gain.value = 0.05;
    lfo.connect(lfoGain);
    lfoGain.connect(droneGain.gain);
    lfo.start();
  }

  // Cinematic heartbeat
  startHeartbeat() {
    if (!this.ctx || !this.masterGain || this.heartbeatInterval) return;

    const beat = (delay: number = 0) => {
      if (!this.ctx || !this.masterGain) return;

      const beatGain = this.ctx.createGain();
      beatGain.connect(this.masterGain);

      // Thump — low frequency burst
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(60, this.ctx.currentTime + delay);
      osc.frequency.exponentialRampToValueAtTime(20, this.ctx.currentTime + delay + 0.3);
      beatGain.gain.setValueAtTime(0.6, this.ctx.currentTime + delay);
      beatGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + delay + 0.4);
      osc.connect(beatGain);
      osc.start(this.ctx.currentTime + delay);
      osc.stop(this.ctx.currentTime + delay + 0.4);

      // Double beat (lub-dub)
      setTimeout(() => beat(0.35), delay * 1000 + 350);
    };

    beat();
    this.heartbeatInterval = setInterval(() => {
      beat();
    }, 1200);
  }

  stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  // Magic hum for gate energy
  playMagicHum() {
    if (!this.ctx || !this.masterGain) return;

    const humGain = this.ctx.createGain();
    humGain.gain.value = 0;
    humGain.gain.linearRampToValueAtTime(0.12, this.ctx.currentTime + 2);
    humGain.connect(this.masterGain);

    const freqs = [220, 440, 660, 880];
    freqs.forEach((f) => {
      const osc = this.ctx!.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      osc.detune.value = (Math.random() - 0.5) * 10;
      osc.connect(humGain);
      osc.start();
      this.ambientNodes.push(osc);
    });
  }

  // Low frequency impact — for screen shake moments
  playImpact() {
    if (!this.ctx || !this.masterGain) return;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.8, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1.5);
    gain.connect(this.masterGain);

    // Sub-bass burst
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(50, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(15, this.ctx.currentTime + 0.8);
    osc.connect(gain);
    osc.start();
    osc.stop(this.ctx.currentTime + 1.5);

    // Noise burst
    const bufSize = this.ctx.sampleRate * 0.3;
    const noiseBuf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuf;
    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);
    noise.connect(noiseGain);
    noiseGain.connect(this.masterGain);
    noise.start();

    // Rumble LFO
    const lfo = this.ctx.createOscillator();
    const lfoG = this.ctx.createGain();
    lfo.frequency.value = 25;
    lfoG.gain.value = 0.2;
    lfo.connect(lfoG);
    lfoG.connect(gain.gain);
    lfo.start();
    lfo.stop(this.ctx.currentTime + 1.0);
  }

  // Wind ambience
  playWind() {
    if (!this.ctx || !this.masterGain) return;

    const windGain = this.ctx.createGain();
    windGain.gain.value = 0.06;
    windGain.connect(this.masterGain);

    const bufSize = this.ctx.sampleRate * 3;
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;

    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 800;
    filter.Q.value = 0.5;

    src.connect(filter);
    filter.connect(windGain);
    src.start();
  }

  setMasterVolume(vol: number) {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.linearRampToValueAtTime(vol, this.ctx.currentTime + 1.5);
    }
  }

  resume() {
    this.ctx?.resume();
  }

  destroy() {
    this.ambientNodes.forEach((n) => { try { n.stop(); } catch {} });
    this.stopHeartbeat();
    this.ctx?.close();
    this.ctx = null;
  }
}

// Singleton
let engine: AudioEngine | null = null;

function getEngine(): AudioEngine {
  if (!engine) engine = new AudioEngine();
  return engine;
}

interface AudioManagerProps {
  scene: number;
  active: boolean;
}

export default function AudioManager({ scene, active }: AudioManagerProps) {
  const initialized = useRef(false);

  useEffect(() => {
    if (!active || initialized.current) return;
    const eng = getEngine();
    eng.init();
    eng.startHeartbeat();
    eng.playWind();
    initialized.current = true;

    return () => {
      // Don't destroy on unmount — keep audio playing
    };
  }, [active]);

  useEffect(() => {
    if (!initialized.current) return;
    const eng = getEngine();

    if (scene === 1) {
      eng.startHeartbeat();
    } else if (scene === 2) {
      eng.stopHeartbeat();
      eng.playMagicHum();
    } else if (scene === 4) {
      eng.playImpact();
    } else if (scene === 7) {
      eng.playImpact();
      setTimeout(() => eng.playImpact(), 400);
    }
  }, [scene]);

  return null;
}

export { getEngine };
