'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useMetaStore } from '@/stores/metaStore';
import { formatNumber, formatTime } from '@/lib/utils';

export default function StatsPage() {
  const loadAll = useMetaStore((s) => s.loadAll);
  const stats = useMetaStore((s) => s.stats);
  const meta = useMetaStore((s) => s.meta);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const winRate = stats.totalRuns > 0 ? ((stats.totalVictories / stats.totalRuns) * 100).toFixed(1) : '0';

  return (
    <main className="min-h-screen bg-[#1d1d2b] px-4 py-8 text-[#f1faee]">
      <div className="mx-auto max-w-2xl">
        <Link href="/" className="text-sm text-[#a8a8b8] hover:text-[#f4a261]">← Back</Link>
        <h1 className="mt-4 font-serif text-4xl font-bold text-[#f4a261]">Statistics</h1>

        <dl className="mt-8 grid grid-cols-2 gap-4">
          <div className="rounded-lg bg-[#2a2a3c] p-4"><dt className="text-[#a8a8b8]">Total Runs</dt><dd className="text-2xl">{stats.totalRuns}</dd></div>
          <div className="rounded-lg bg-[#2a2a3c] p-4"><dt className="text-[#a8a8b8]">Total Kills</dt><dd className="text-2xl">{formatNumber(stats.totalKills)}</dd></div>
          <div className="rounded-lg bg-[#2a2a3c] p-4"><dt className="text-[#a8a8b8]">Time Survived</dt><dd className="text-2xl">{formatTime(stats.totalTimeSec)}</dd></div>
          <div className="rounded-lg bg-[#2a2a3c] p-4"><dt className="text-[#a8a8b8]">Win Rate</dt><dd className="text-2xl">{winRate}%</dd></div>
          <div className="rounded-lg bg-[#2a2a3c] p-4"><dt className="text-[#a8a8b8]">Best Time</dt><dd className="text-2xl">{formatTime(stats.bestTimeSec)}</dd></div>
          <div className="rounded-lg bg-[#2a2a3c] p-4"><dt className="text-[#a8a8b8]">Glory Earned</dt><dd className="text-2xl">{formatNumber(meta.totalGloryEarned)}</dd></div>
        </dl>
      </div>
    </main>
  );
}
