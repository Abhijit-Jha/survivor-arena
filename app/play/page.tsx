'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { gameBridge } from '@/lib/gameBridge';
import { useMetaStore, useUIStore } from '@/stores/metaStore';
import { useRunStore } from '@/stores/runStore';
import { GameUIOverlay, ResultsModal } from '@/components/game/GameUIOverlay';
import { Button } from '@/components/ui/button';

const GameCanvas = dynamic(() => import('@/components/game/GameCanvas'), { ssr: false });

export default function PlayPage() {
  const router = useRouter();
  const difficulty = useUIStore((s) => s.difficulty);
  const meta = useMetaStore((s) => s.meta);
  const loaded = useMetaStore((s) => s.loaded);
  const loadAll = useMetaStore((s) => s.loadAll);
  const finalizeRun = useMetaStore((s) => s.finalizeRun);
  const runResult = useRunStore((s) => s.runResult);
  const resetRun = useRunStore((s) => s.reset);
  const [gloryAwarded, setGloryAwarded] = useState<number | null>(null);
  const [seed] = useState(() => Math.floor(Math.random() * 1_000_000));

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    resetRun();
    return () => resetRun();
  }, [resetRun, seed]);

  useEffect(() => {
    if (!runResult || gloryAwarded !== null) return;
    void finalizeRun(runResult, difficulty).then(setGloryAwarded);
  }, [runResult, gloryAwarded, finalizeRun, difficulty]);

  const gameConfig = useMemo(
    () => ({
      seed,
      difficulty,
      meta,
      unlocks: meta.unlocks,
    }),
    [seed, difficulty, meta],
  );

  const handleQuit = useCallback(() => {
    gameBridge.quitRun();
  }, []);

  const handleReplay = useCallback(() => {
    window.location.reload();
  }, []);

  const handleMenu = useCallback(() => {
    router.push('/');
  }, [router]);

  if (!loaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#1d1d2b] text-[#f1faee]">
        Loading arena...
      </div>
    );
  }

  return (
    <main className="relative min-h-screen bg-[#1d1d2b] px-4 py-6">
      <div className="relative mx-auto max-w-[1280px]">
        <GameCanvas config={gameConfig} />
        <GameUIOverlay onQuit={handleQuit} />
        {runResult && (
          <ResultsModal onReplay={handleReplay} onMenu={handleMenu} />
        )}
        {gloryAwarded !== null && runResult && (
          <p className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 text-sm text-[#f4a261]">
            +{gloryAwarded} Glory earned
          </p>
        )}
      </div>
      <div className="mx-auto mt-4 flex max-w-[1280px] justify-between">
        <Button variant="ghost" size="sm" onClick={() => gameBridge.pause()}>Pause (ESC)</Button>
        <Button variant="ghost" size="sm" onClick={handleMenu}>Menu</Button>
      </div>
    </main>
  );
}
