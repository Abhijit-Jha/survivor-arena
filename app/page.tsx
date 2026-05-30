'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useMetaStore, useUIStore } from '@/stores/metaStore';
import { Button } from '@/components/ui/button';
import { formatNumber, formatTime } from '@/lib/utils';
import type { DifficultyTier } from '@/config/gameConstants';

const DIFFICULTIES: { id: DifficultyTier; label: string; desc: string }[] = [
  { id: 'easy', label: 'Easy', desc: 'Forgiving — learn the arena' },
  { id: 'normal', label: 'Normal', desc: 'Balanced survival run' },
  { id: 'hard', label: 'Hard', desc: 'Spiraling pressure' },
  { id: 'nightmare', label: 'Nightmare', desc: 'Absolute chaos' },
];

export default function HomePage() {
  const loadAll = useMetaStore((s) => s.loadAll);
  const loaded = useMetaStore((s) => s.loaded);
  const meta = useMetaStore((s) => s.meta);
  const stats = useMetaStore((s) => s.stats);
  const difficulty = useUIStore((s) => s.difficulty);
  const setDifficulty = useUIStore((s) => s.setDifficulty);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#1d1d2b] px-4 text-[#f1faee]">
      <div className="absolute inset-0 overflow-hidden opacity-20">
        <div className="absolute left-1/4 top-1/4 h-64 w-64 rounded-full bg-[#e63946] blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 h-48 w-48 rounded-full bg-[#f4a261] blur-[100px]" />
      </div>

      <div className="relative z-10 w-full max-w-lg text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-[#f4a261]">Arena Survival Roguelite</p>
        <h1 className="mt-2 font-serif text-5xl font-bold text-[#f1faee] md:text-6xl">Survivor Arena</h1>
        <p className="mt-4 text-[#a8a8b8]">Start weak. End broken. Survive 20 minutes — if you can.</p>

        {loaded && (
          <p className="mt-4 text-sm text-[#f4a261]">Glory: {formatNumber(meta.glory)} · Runs: {stats.totalRuns}</p>
        )}

        <div className="mt-8 grid grid-cols-2 gap-2">
          {DIFFICULTIES.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDifficulty(d.id)}
              className={`rounded-lg border p-3 text-left transition ${
                difficulty === d.id
                  ? 'border-[#e63946] bg-[#e63946]/20'
                  : 'border-[#2a2a3c] bg-[#2a2a3c] hover:border-[#e63946]/50'
              }`}
            >
              <span className="font-bold">{d.label}</span>
              <span className="mt-1 block text-xs text-[#a8a8b8]">{d.desc}</span>
            </button>
          ))}
        </div>

        <Link href="/play" className="mt-8 block">
          <Button size="lg" className="w-full text-xl">ENTER ARENA</Button>
        </Link>

        <div className="mt-4 flex justify-center gap-4 text-sm">
          <Link href="/glory" className="text-[#a8a8b8] hover:text-[#f4a261]">Glory Forge</Link>
          <Link href="/stats" className="text-[#a8a8b8] hover:text-[#f4a261]">Statistics</Link>
        </div>

        {loaded && stats.bestTimeSec > 0 && (
          <p className="mt-6 text-xs text-[#a8a8b8]">
            Best survival: {formatTime(stats.bestTimeSec)} · Best kills: {formatNumber(stats.bestKills)}
          </p>
        )}
      </div>
    </main>
  );
}
