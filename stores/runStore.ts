import { create } from 'zustand';
import type { DifficultyTier } from '@/config/gameConstants';
import type { PassiveInstance, RunPhase, RunStatsSnapshot, StatBlock, UpgradeOption, WeaponInstance } from '@/types/game';
import { xpRequired } from '@/lib/formulas';

interface RunStore {
  active: boolean;
  seed: number;
  difficulty: DifficultyTier;
  phase: RunPhase;
  runTimeSec: number;
  level: number;
  currentXp: number;
  kills: number;
  gold: number;
  hp: number;
  maxHp: number;
  stats: StatBlock;
  weapons: WeaponInstance[];
  passives: PassiveInstance[];
  paused: boolean;
  bossesDefeated: string[];
  damageDealt: number;
  damageTaken: number;
  pendingUpgrades: UpgradeOption[] | null;
  runEnded: boolean;
  runResult: RunStatsSnapshot | null;
  fps: number;
  bossActive: boolean;
  bossName: string;
  bossHp: number;
  bossMaxHp: number;
  setFromGame: (partial: Partial<RunStore>) => void;
  setPendingUpgrades: (options: UpgradeOption[] | null) => void;
  setRunResult: (result: RunStatsSnapshot | null) => void;
  reset: () => void;
}

const initial = (): Omit<RunStore, 'setFromGame' | 'setPendingUpgrades' | 'setRunResult' | 'reset'> => ({
  active: false,
  seed: 0,
  difficulty: 'normal',
  phase: 'countdown',
  runTimeSec: 0,
  level: 1,
  currentXp: 0,
  kills: 0,
  gold: 0,
  hp: 100,
  maxHp: 100,
  stats: {
    maxHp: 100, hpRegen: 0, moveSpeed: 180, armor: 0, pickupRadius: 64,
    luck: 0, critChance: 0.05, critDamage: 1.5, damageMult: 1, cooldownReduction: 0,
    projectileSpeedMult: 1, areaMult: 1, durationMult: 1, projectileCount: 0,
  },
  weapons: [],
  passives: [],
  paused: false,
  bossesDefeated: [],
  damageDealt: 0,
  damageTaken: 0,
  pendingUpgrades: null,
  runEnded: false,
  runResult: null,
  fps: 60,
  bossActive: false,
  bossName: '',
  bossHp: 0,
  bossMaxHp: 0,
});

export const useRunStore = create<RunStore>((set) => ({
  ...initial(),
  setFromGame: (partial) => set((s) => ({ ...s, ...partial })),
  setPendingUpgrades: (options) => set({ pendingUpgrades: options, paused: options !== null }),
  setRunResult: (result) => set({ runResult: result, runEnded: result !== null, active: false }),
  reset: () => set(initial()),
}));

export function selectXpToNext(state: { level: number }) {
  if (state.level >= 40) return 0;
  return xpRequired(state.level);
}
