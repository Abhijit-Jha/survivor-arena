'use client';

import { useEffect, useRef } from 'react';
import type Phaser from 'phaser';
import { createGame, type GameStartConfig } from '@/game/createGame';

interface GameCanvasProps {
  config: GameStartConfig;
}

export default function GameCanvas({ config }: GameCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    const parent = containerRef.current;
    if (!parent) return;

    const game = createGame(parent, config);
    gameRef.current = game;

    return () => {
      game.destroy(true);
      gameRef.current = null;
    };
  }, [config]);

  return (
    <div
      ref={containerRef}
      className="relative mx-auto aspect-video w-full max-w-[1280px] overflow-hidden rounded-lg border border-[#e63946]/30 shadow-2xl shadow-black/50"
      aria-label="Survivor Arena game canvas"
    />
  );
}
