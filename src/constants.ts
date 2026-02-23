import { GameState, Turret, City, Rocket, Interceptor, Point } from './types';

export const INITIAL_TURRETS: Turret[] = [
  { x: 0.1, y: 0.9, missiles: 20, maxMissiles: 20, isDestroyed: false },
  { x: 0.5, y: 0.9, missiles: 40, maxMissiles: 40, isDestroyed: false },
  { x: 0.9, y: 0.9, missiles: 20, maxMissiles: 20, isDestroyed: false },
];

export const INITIAL_CITIES: City[] = [
  { x: 0.25, y: 0.92, isDestroyed: false },
  { x: 0.35, y: 0.92, isDestroyed: false },
  { x: 0.65, y: 0.92, isDestroyed: false },
  { x: 0.75, y: 0.92, isDestroyed: false },
];

export const I18N = {
  en: {
    title: 'Tina Nova Defense',
    start: 'Start Game',
    restart: 'Play Again',
    win: 'Victory!',
    lose: 'Game Over',
    score: 'Score',
    missiles: 'Missiles',
    instructions: 'Click anywhere to intercept incoming rockets. Protect your cities and turrets!',
  },
  zh: {
    title: 'Tina新星防御',
    start: '开始游戏',
    restart: '再玩一次',
    win: '胜利！',
    lose: '游戏结束',
    score: '得分',
    missiles: '导弹',
    instructions: '点击屏幕任何位置发射拦截导弹。保护你的城市和炮台！',
  }
};
