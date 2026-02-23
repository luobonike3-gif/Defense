/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Point {
  x: number;
  y: number;
}

export interface Rocket {
  id: string;
  start: Point;
  end: Point;
  current: Point;
  speed: number;
  targetIndex: number; // Index of city or turret
  isTurretTarget: boolean;
}

export interface Interceptor {
  id: string;
  start: Point;
  target: Point;
  current: Point;
  speed: number;
  progress: number;
  isExploding: boolean;
  explosionRadius: number;
  maxExplosionRadius: number;
  explosionSpeed: number;
  state: 'flying' | 'exploding' | 'finished';
}

export interface Turret {
  x: number;
  y: number;
  missiles: number;
  maxMissiles: number;
  isDestroyed: boolean;
}

export interface City {
  x: number;
  y: number;
  isDestroyed: boolean;
}

export type GameState = 'menu' | 'playing' | 'won' | 'lost';

export const COLORS = {
  bg: '#0a0a0a',
  turret: '#3b82f6',
  city: '#10b981',
  enemy: '#ef4444',
  interceptor: '#ffffff',
  explosion: '#fbbf24',
  text: '#ffffff',
};
