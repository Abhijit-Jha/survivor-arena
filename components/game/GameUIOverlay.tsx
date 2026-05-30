'use client';

import { gameBridge } from '@/lib/gameBridge';
import { cn, formatNumber, formatTime } from '@/lib/utils';
import { selectXpToNext, useRunStore } from '@/stores/runStore';
import { Button } from '@/components/ui/button';

const RARITY_BORDER: Record<string, string> = {
  common: 'border-[#cccccc]',
  uncommon: 'border-[#44ff88]',
  rare: 'border-[#4488ff]',
  legendary: 'border-[#ffd700]',
};

export function LevelUpModal() {
  const pending = useRunStore((s) => s.pendingUpgrades);
  if (!pending?.length) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 pb-12 backdrop-blur-sm md:items-center md:pb-0" role="dialog" aria-modal="true" aria-label="Level up — choose an upgrade">
      <div className="w-full max-w-4xl px-4">
        <h2 className="mb-4 text-center font-serif text-3xl font-bold text-[#f4a261]">LEVEL UP</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {pending.map((opt, i) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => gameBridge.applyUpgrade(opt)}
              className={cn(
                'rounded-lg border-2 bg-[#2a2a3c] p-4 text-left transition hover:scale-105 hover:bg-[#3a3a4c] focus-visible:ring-2 focus-visible:ring-[#f4a261]',
                RARITY_BORDER[opt.rarity],
              )}
            >
              <span className="text-xs uppercase text-[#a8a8b8]">{opt.rarity} · [{i + 1}]</span>
              <h3 className="mt-1 text-lg font-bold text-[#f1faee]">{opt.name}</h3>
              <p className="mt-2 text-sm text-[#a8a8b8]">{opt.description}</p>
            </button>
          ))}
        </div>
        <p className="mt-4 text-center text-sm text-[#a8a8b8]">Press 1, 2, or 3 · Click to choose</p>
      </div>
    </div>
  );
}

export function PauseModal({ onResume, onQuit }: { onResume: () => void; onQuit: () => void }) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70" role="dialog" aria-label="Paused">
      <div className="rounded-lg border border-[#e63946]/40 bg-[#2a2a3c] p-8 text-center">
        <h2 className="font-serif text-2xl text-[#f1faee]">Paused</h2>
        <div className="mt-6 flex flex-col gap-3">
          <Button onClick={onResume}>Resume</Button>
          <Button variant="danger" onClick={onQuit}>Quit Run</Button>
        </div>
      </div>
    </div>
  );
}

export function ResultsModal({ onReplay, onMenu }: { onReplay: () => void; onMenu: () => void }) {
  const result = useRunStore((s) => s.runResult);
  if (!result) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" role="dialog" aria-label="Run results">
      <div className="w-full max-w-md rounded-lg border border-[#e63946]/40 bg-[#2a2a3c] p-6">
        <h2 className="text-center font-serif text-3xl font-bold text-[#f4a261]">
          {result.victory ? 'VICTORY' : 'DEFEATED'}
        </h2>
        <p className="mt-2 text-center text-[#a8a8b8]">Survived {formatTime(result.timeSec)}</p>
        <dl className="mt-6 grid grid-cols-2 gap-3 text-sm">
          <div><dt className="text-[#a8a8b8]">Kills</dt><dd className="text-lg text-[#f1faee]">{formatNumber(result.kills)}</dd></div>
          <div><dt className="text-[#a8a8b8]">Level</dt><dd className="text-lg text-[#f1faee]">{result.level}</dd></div>
          <div><dt className="text-[#a8a8b8]">Damage</dt><dd className="text-lg text-[#f1faee]">{formatNumber(result.damageDealt)}</dd></div>
          <div><dt className="text-[#a8a8b8]">Gold</dt><dd className="text-lg text-[#f1faee]">{result.gold}</dd></div>
        </dl>
        <div className="mt-6 flex gap-3">
          <Button className="flex-1" onClick={onReplay}>Play Again</Button>
          <Button variant="secondary" className="flex-1" onClick={onMenu}>Menu</Button>
        </div>
      </div>
    </div>
  );
}

export function GameHUD() {
  const run = useRunStore();
  const xpToNext = selectXpToNext(run);
  const xpPct = xpToNext > 0 ? (run.currentXp / xpToNext) * 100 : 100;

  if (!run.active || run.runEnded) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-10 mx-auto max-w-[1280px]" aria-live="polite">
      <div className="flex items-start justify-between p-4">
        <div className="rounded bg-black/40 px-3 py-1 font-mono text-lg text-[#f1faee]">{formatTime(run.runTimeSec)}</div>
        {run.bossActive && (
          <div className="w-64">
            <p className="text-center text-sm text-[#f4a261]">{run.bossName}</p>
            <div className="mt-1 h-3 overflow-hidden rounded-full bg-black/50">
              <div className="h-full bg-[#e63946] transition-all" style={{ width: `${(run.bossHp / run.bossMaxHp) * 100}%` }} />
            </div>
          </div>
        )}
        <div className="rounded bg-black/40 px-3 py-1 text-[#f1faee]">☠ {formatNumber(run.kills)}</div>
      </div>

      <div className="absolute bottom-4 left-4 right-4">
        <div className="mb-2 flex items-center gap-2">
          <span className="text-sm font-bold text-[#4cc9f0]">Lv.{run.level}</span>
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-black/50">
            <div className="h-full bg-[#4cc9f0] transition-all" style={{ width: `${xpPct}%` }} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-4 w-48 overflow-hidden rounded-full bg-black/50">
            <div
              className="h-full transition-all"
              style={{
                width: `${(run.hp / run.maxHp) * 100}%`,
                backgroundColor: run.hp / run.maxHp > 0.5 ? '#2ecc71' : run.hp / run.maxHp > 0.25 ? '#f4a261' : '#e63946',
              }}
            />
          </div>
          <span className="text-xs text-[#f1faee]">{Math.ceil(run.hp)}/{run.maxHp}</span>
        </div>
        {run.phase === 'countdown' && (
          <p className="mt-2 text-center text-xl font-bold text-[#f4a261]">Get Ready...</p>
        )}
        <p className="mt-2 text-center text-xs text-[#a8a8b8]/90">
          Tap or click where you want to shoot
        </p>
      </div>
    </div>
  );
}

export function GameUIOverlay({ onQuit }: { onQuit: () => void }) {
  const paused = useRunStore((s) => s.paused);
  const pending = useRunStore((s) => s.pendingUpgrades);
  const runEnded = useRunStore((s) => s.runEnded);
  const active = useRunStore((s) => s.active);

  return (
    <>
      {active && !runEnded && <GameHUD />}
      {pending && <LevelUpModal />}
      {paused && !pending && !runEnded && (
        <PauseModal onResume={() => gameBridge.resume()} onQuit={onQuit} />
      )}
    </>
  );
}
