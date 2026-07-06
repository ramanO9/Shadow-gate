import * as THREE from 'three';

// ===========================
// SCENE TIMING CONSTANTS
// ===========================

// Total scroll height multiplier — each "scene" = 100vh
export const TOTAL_SCROLL_SCENES = 9;
export const SCENE_HEIGHT = typeof window !== 'undefined' ? window.innerHeight : 900;

// Scene scroll ranges [0..1] normalized scroll progress
export const SCENE_RANGES = {
  S1: [0, 0.10],     // Awakening — black void + gate
  S2: [0.10, 0.25],  // Gate opens + fog
  S3: [0.25, 0.45],  // Dungeon interior
  S4: [0.45, 0.55],  // Statues + eye glow
  S5: [0.55, 0.70],  // Dark Monarch emerges
  S6: [0.70, 0.82],  // Shadow army
  S7: [0.82, 0.92],  // Power explosion
  S8: [0.92, 1.00],  // Silence + title
} as const;

// ===========================
// CAMERA WAYPOINTS
// CatmullRom spline control points
// ===========================
export const CAMERA_PATH: { pos: THREE.Vector3; target: THREE.Vector3; fov: number }[] = [
  { pos: new THREE.Vector3(0, 1.5, 22), target: new THREE.Vector3(0, 2, 0), fov: 50 },   // S1 start
  { pos: new THREE.Vector3(0, 1.5, 14), target: new THREE.Vector3(0, 3, 0), fov: 50 },   // S1 mid
  { pos: new THREE.Vector3(0, 1.5, 6),  target: new THREE.Vector3(0, 4, 0), fov: 55 },   // S2 approach gate
  { pos: new THREE.Vector3(0, 1.5, -2), target: new THREE.Vector3(0, 2, -10), fov: 60 }, // S2 entering gate
  { pos: new THREE.Vector3(0, 3, -15),  target: new THREE.Vector3(0, 2, -30), fov: 65 }, // S3 dungeon entry
  { pos: new THREE.Vector3(4, 3, -28),  target: new THREE.Vector3(0, 2, -40), fov: 65 }, // S3 mid dungeon
  { pos: new THREE.Vector3(-4, 3, -40), target: new THREE.Vector3(0, 5, -52), fov: 60 }, // S4 statues
  { pos: new THREE.Vector3(0, 2, -52),  target: new THREE.Vector3(0, 4, -65), fov: 55 }, // S5 monarch
  { pos: new THREE.Vector3(8, 3, -60),  target: new THREE.Vector3(0, 4, -65), fov: 60 }, // S6 orbit 1
  { pos: new THREE.Vector3(-8, 4, -58), target: new THREE.Vector3(0, 4, -65), fov: 60 }, // S6 orbit 2
  { pos: new THREE.Vector3(15, 8, -52), target: new THREE.Vector3(0, 3, -65), fov: 70 }, // S7 explosion
  { pos: new THREE.Vector3(0, 4, -60),  target: new THREE.Vector3(0, 6, -65), fov: 45 }, // S8 final zoom
];

// ===========================
// WORLD CONSTANTS
// ===========================
export const DUNGEON_LENGTH = 90; // world Z units total
export const GATE_POSITION = new THREE.Vector3(0, 0, 0);
export const DUNGEON_ENTRY = new THREE.Vector3(0, 0, -10);
export const MONARCH_POSITION = new THREE.Vector3(0, 0, -65);
export const STATUE_LEFT = new THREE.Vector3(-12, 0, -48);
export const STATUE_RIGHT = new THREE.Vector3(12, 0, -48);

// ===========================
// COLORS
// ===========================
export const COLORS = {
  voidBlack: '#000000',
  deepPurple: '#1a0a2e',
  royalPurple: '#2d1b69',
  electricPurple: '#7c3aed',
  energyBlue: '#1d4ed8',
  glowBlue: '#60a5fa',
  ancientGold: '#b45309',
  torchOrange: '#f97316',
  fogWhite: '#e8e0ff',
} as const;

export const COLOR_HEX = {
  purple: 0x7c3aed,
  blue: 0x1d4ed8,
  glowBlue: 0x60a5fa,
  gold: 0xb45309,
  torchOrange: 0xf97316,
  white: 0xffffff,
  fogPurple: 0x4a1a8a,
  darkPurple: 0x1a0a2e,
} as const;

// ===========================
// PERFORMANCE SETTINGS
// ===========================
export const PERF = {
  particleCount: {
    desktop: 15000,
    mobile: 4000,
  },
  soldierCount: {
    desktop: 80,
    mobile: 20,
  },
  shadowMapSize: {
    desktop: 1024,
    mobile: 512,
  },
} as const;
