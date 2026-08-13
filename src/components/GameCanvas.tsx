import React, { useEffect, useRef } from 'react';
import { GameEngine } from '../game/GameEngine';
import { GameRenderer } from '../game/GameRenderer';

interface GameCanvasProps {
  engine: GameEngine;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ engine }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let animFrameId: number;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      // Update game physics & logic
      engine.update(dt);

      // Render graphics
      ctx.clearRect(0, 0, GameEngine.LOGICAL_WIDTH, GameEngine.LOGICAL_HEIGHT);
      GameRenderer.render(ctx, engine);

      animFrameId = requestAnimationFrame(loop);
    };

    animFrameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animFrameId);
    };
  }, [engine]);

  // Handle ResizeObserver for responsive canvas scaling without blurring
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const updateScale = () => {
      const containerWidth = container.clientWidth;
      const containerHeight = container.clientHeight;

      const targetAspect = GameEngine.LOGICAL_WIDTH / GameEngine.LOGICAL_HEIGHT;
      let width = containerWidth;
      let height = containerWidth / targetAspect;

      if (height > containerHeight) {
        height = containerHeight;
        width = containerHeight * targetAspect;
      }

      canvas.style.width = `${Math.floor(width)}px`;
      canvas.style.height = `${Math.floor(height)}px`;
    };

    const resizeObserver = new ResizeObserver(() => {
      updateScale();
    });

    resizeObserver.observe(container);
    updateScale();

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  // Keyboard controls with preventDefault to prevent space page scrolling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        engine.handleFlap();
      } else if (e.code === 'Escape' || e.code === 'KeyP') {
        e.preventDefault();
        if (engine.state === 'PLAYING') {
          engine.pauseGame();
        } else if (engine.state === 'PAUSED') {
          engine.resumeGame();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [engine]);

  // Pointer / Touch controls
  const handlePointerDown = (e: React.PointerEvent) => {
    // Avoid triggering on button clicks inside modals
    if ((e.target as HTMLElement).tagName === 'BUTTON') return;
    engine.handleFlap();
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full flex items-center justify-center bg-slate-950 overflow-hidden select-none touch-none"
      onPointerDown={handlePointerDown}
    >
      <canvas
        ref={canvasRef}
        width={GameEngine.LOGICAL_WIDTH}
        height={GameEngine.LOGICAL_HEIGHT}
        className="rounded-xl shadow-2xl image-rendering-pixelated cursor-pointer border border-slate-800/80"
      />
    </div>
  );
};
