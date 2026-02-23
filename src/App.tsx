/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Target, Trophy, AlertTriangle, Languages } from 'lucide-react';
import { GameState, Turret, City, Rocket, Interceptor, Point, COLORS } from './types';
import { INITIAL_TURRETS, INITIAL_CITIES, I18N } from './constants';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('menu');
  const [score, setScore] = useState(0);
  const [lang, setLang] = useState<'en' | 'zh'>('zh');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Game state refs for the loop
  const turretsRef = useRef<Turret[]>(JSON.parse(JSON.stringify(INITIAL_TURRETS)));
  const citiesRef = useRef<City[]>(JSON.parse(JSON.stringify(INITIAL_CITIES)));
  const rocketsRef = useRef<Rocket[]>([]);
  const interceptorsRef = useRef<Interceptor[]>([]);
  const lastTimeRef = useRef<number>(0);
  const spawnTimerRef = useRef<number>(0);
  const scoreRef = useRef<number>(0);

  const t = I18N[lang];

  const resetGame = useCallback(() => {
    turretsRef.current = JSON.parse(JSON.stringify(INITIAL_TURRETS));
    citiesRef.current = JSON.parse(JSON.stringify(INITIAL_CITIES));
    rocketsRef.current = [];
    interceptorsRef.current = [];
    setScore(0);
    scoreRef.current = 0;
    setGameState('playing');
  }, []);

  const handleCanvasClick = (e: React.MouseEvent | React.TouchEvent) => {
    if (gameState !== 'playing') return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    // Find closest turret with missiles
    let bestTurretIndex = -1;
    let minDist = Infinity;

    turretsRef.current.forEach((turret, index) => {
      if (!turret.isDestroyed) {
        const tx = turret.x * canvas.width;
        const ty = turret.y * canvas.height;
        const dist = Math.sqrt(Math.pow(tx - x, 2) + Math.pow(ty - y, 2));
        if (dist < minDist) {
          minDist = dist;
          bestTurretIndex = index;
        }
      }
    });

    if (bestTurretIndex !== -1) {
      const turret = turretsRef.current[bestTurretIndex];
      
      const startX = turret.x * canvas.width;
      const startY = turret.y * canvas.height;

      interceptorsRef.current.push({
        id: Math.random().toString(36).substr(2, 9),
        start: { x: startX, y: startY },
        target: { x, y },
        current: { x: startX, y: startY },
        speed: 10,
        progress: 0,
        isExploding: false,
        explosionRadius: 0,
        maxExplosionRadius: 40,
        explosionSpeed: 2,
        state: 'flying'
      });
    }
  };

  const gameLoop = useCallback((time: number) => {
    if (gameState !== 'playing') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const deltaTime = time - lastTimeRef.current;
    lastTimeRef.current = time;

    // Clear canvas
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Spawn rockets
    spawnTimerRef.current += deltaTime;
    const spawnInterval = Math.max(200, 1000 - (scoreRef.current / 100) * 100);
    if (spawnTimerRef.current > spawnInterval) {
      spawnTimerRef.current = 0;
      
      const startX = Math.random() * canvas.width;
      const isTurretTarget = Math.random() > 0.6;
      let targetX, targetY, targetIndex;

      if (isTurretTarget) {
        targetIndex = Math.floor(Math.random() * turretsRef.current.length);
        targetX = turretsRef.current[targetIndex].x * canvas.width;
        targetY = turretsRef.current[targetIndex].y * canvas.height;
      } else {
        targetIndex = Math.floor(Math.random() * citiesRef.current.length);
        targetX = citiesRef.current[targetIndex].x * canvas.width;
        targetY = citiesRef.current[targetIndex].y * canvas.height;
      }

      rocketsRef.current.push({
        id: Math.random().toString(36).substr(2, 9),
        start: { x: startX, y: 0 },
        end: { x: targetX, y: targetY },
        current: { x: startX, y: 0 },
        speed: 2 + (scoreRef.current / 250),
        targetIndex,
        isTurretTarget
      });
    }

    // Update and draw rockets
    rocketsRef.current = rocketsRef.current.filter(rocket => {
      const dx = rocket.end.x - rocket.start.x;
      const dy = rocket.end.y - rocket.start.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const vx = (dx / dist) * rocket.speed;
      const vy = (dy / dist) * rocket.speed;

      rocket.current.x += vx;
      rocket.current.y += vy;

      // Draw rocket trail
      ctx.beginPath();
      ctx.strokeStyle = COLORS.enemy;
      ctx.lineWidth = 1;
      ctx.moveTo(rocket.start.x, rocket.start.y);
      ctx.lineTo(rocket.current.x, rocket.current.y);
      ctx.stroke();

      // Draw rocket head
      ctx.fillStyle = COLORS.enemy;
      ctx.fillRect(rocket.current.x - 2, rocket.current.y - 2, 4, 4);

      // Check impact
      const distToTarget = Math.sqrt(
        Math.pow(rocket.current.x - rocket.end.x, 2) + 
        Math.pow(rocket.current.y - rocket.end.y, 2)
      );

      if (distToTarget < 5) {
        if (rocket.isTurretTarget) {
          turretsRef.current[rocket.targetIndex].isDestroyed = true;
        } else {
          citiesRef.current[rocket.targetIndex].isDestroyed = true;
        }
        return false;
      }
      return true;
    });

    // Update and draw interceptors
    interceptorsRef.current = interceptorsRef.current.filter(inter => {
      if (inter.state === 'flying') {
        const dx = inter.target.x - inter.start.x;
        const dy = inter.target.y - inter.start.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const vx = (dx / dist) * inter.speed;
        const vy = (dy / dist) * inter.speed;

        inter.current.x += vx;
        inter.current.y += vy;

        // Draw trail
        ctx.beginPath();
        ctx.strokeStyle = COLORS.interceptor;
        ctx.setLineDash([2, 2]);
        ctx.moveTo(inter.start.x, inter.start.y);
        ctx.lineTo(inter.current.x, inter.current.y);
        ctx.stroke();
        ctx.setLineDash([]);

        const distToTarget = Math.sqrt(
          Math.pow(inter.current.x - inter.target.x, 2) + 
          Math.pow(inter.current.y - inter.target.y, 2)
        );

        if (distToTarget < 5) {
          inter.state = 'exploding';
        }
      } else if (inter.state === 'exploding') {
        inter.explosionRadius += inter.explosionSpeed;
        if (inter.explosionRadius >= inter.maxExplosionRadius) {
          inter.explosionSpeed = -inter.explosionSpeed;
        }
        if (inter.explosionRadius <= 0 && inter.explosionSpeed < 0) {
          inter.state = 'finished';
        }

        // Draw explosion
        ctx.beginPath();
        ctx.arc(inter.target.x, inter.target.y, inter.explosionRadius, 0, Math.PI * 2);
        ctx.fillStyle = COLORS.explosion + '88';
        ctx.fill();
        ctx.strokeStyle = COLORS.explosion;
        ctx.stroke();

        // Check collision with rockets
        rocketsRef.current = rocketsRef.current.filter(rocket => {
          const dist = Math.sqrt(
            Math.pow(rocket.current.x - inter.target.x, 2) + 
            Math.pow(rocket.current.y - inter.target.y, 2)
          );
          if (dist < inter.explosionRadius) {
            scoreRef.current += 20;
            setScore(scoreRef.current);
            return false;
          }
          return true;
        });
      }

      return inter.state !== 'finished';
    });

    // Draw Turrets
    turretsRef.current.forEach(turret => {
      if (turret.isDestroyed) {
        ctx.fillStyle = '#444';
      } else {
        ctx.fillStyle = COLORS.turret;
      }
      const tx = turret.x * canvas.width;
      const ty = turret.y * canvas.height;
      
      // Draw base
      ctx.beginPath();
      ctx.moveTo(tx - 20, ty);
      ctx.lineTo(tx + 20, ty);
      ctx.lineTo(tx + 10, ty - 20);
      ctx.lineTo(tx - 10, ty - 20);
      ctx.closePath();
      ctx.fill();

      // Draw ammo count
      if (!turret.isDestroyed) {
        ctx.fillStyle = COLORS.text;
        ctx.font = '14px monospace';
        ctx.textAlign = 'center';
        ctx.fillText("∞", tx, ty + 15);
      }
    });

    // Draw Cities
    citiesRef.current.forEach(city => {
      if (city.isDestroyed) {
        ctx.fillStyle = '#444';
      } else {
        ctx.fillStyle = COLORS.city;
      }
      const cx = city.x * canvas.width;
      const cy = city.y * canvas.height;
      
      ctx.fillRect(cx - 15, cy - 10, 30, 10);
      ctx.fillRect(cx - 10, cy - 15, 10, 5);
      ctx.fillRect(cx + 2, cy - 18, 8, 8);
    });

    // Check Loss (Win condition removed)
    if (turretsRef.current.every(t => t.isDestroyed)) {
      setGameState('lost');
    }

    requestAnimationFrame(gameLoop);
  }, [gameState]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    const animationId = requestAnimationFrame(gameLoop);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
    };
  }, [gameLoop]);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-sans text-white select-none touch-none">
      {/* Game Canvas */}
      <canvas
        ref={canvasRef}
        onMouseDown={handleCanvasClick}
        onTouchStart={handleCanvasClick}
        className="w-full h-full cursor-crosshair"
      />

      {/* HUD */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-none">
        <div className="bg-black/50 backdrop-blur-md border border-white/10 p-4 rounded-2xl">
          <div className="flex items-center gap-2 text-emerald-400 mb-1">
            <Trophy size={18} />
            <span className="text-xs font-bold uppercase tracking-wider">{t.score}</span>
          </div>
          <div className="text-3xl font-mono font-bold">{score}</div>
        </div>

        <div className="flex flex-col gap-2 pointer-events-auto">
          <button 
            onClick={() => setLang(lang === 'en' ? 'zh' : 'en')}
            className="bg-black/50 backdrop-blur-md border border-white/10 p-2 rounded-full hover:bg-white/10 transition-colors"
          >
            <Languages size={20} />
          </button>
        </div>
      </div>

      {/* Overlays */}
      <AnimatePresence>
        {gameState === 'menu' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-xl flex flex-center items-center justify-center p-6"
          >
            <div className="max-w-md w-full text-center">
              <motion.h1 
                initial={{ y: 20 }}
                animate={{ y: 0 }}
                className="text-5xl md:text-7xl font-bold mb-4 tracking-tighter bg-gradient-to-b from-white to-white/50 bg-clip-text text-transparent"
              >
                {t.title}
              </motion.h1>
              <p className="text-white/60 mb-12 leading-relaxed">
                {t.instructions}
              </p>
              <button
                onClick={resetGame}
                className="group relative px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-full font-bold text-lg transition-all hover:scale-105 active:scale-95 shadow-2xl shadow-blue-500/20"
              >
                <span className="relative z-10 flex items-center gap-2">
                  <Shield size={20} />
                  {t.start}
                </span>
              </button>
            </div>
          </motion.div>
        )}

        {(gameState === 'won' || gameState === 'lost') && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 bg-black/90 backdrop-blur-2xl flex items-center justify-center p-6"
          >
            <div className="text-center">
              <div className={`mb-6 inline-flex p-6 rounded-full ${gameState === 'won' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                {gameState === 'won' ? <Trophy size={64} /> : <AlertTriangle size={64} />}
              </div>
              <h2 className={`text-6xl font-bold mb-2 ${gameState === 'won' ? 'text-emerald-400' : 'text-red-400'}`}>
                {gameState === 'won' ? t.win : t.lose}
              </h2>
              <div className="text-2xl font-mono mb-12 text-white/60">
                {t.score}: {score}
              </div>
              <button
                onClick={resetGame}
                className="px-12 py-4 bg-white text-black hover:bg-white/90 rounded-full font-bold text-lg transition-all hover:scale-105 active:scale-95"
              >
                {t.restart}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Hint */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[10px] text-white/20 uppercase tracking-[0.2em] pointer-events-none">
        Target & Intercept
      </div>
    </div>
  );
}
