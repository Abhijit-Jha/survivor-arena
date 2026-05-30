import type { DifficultyTier } from '@/config/gameConstants';

export type DamageType = 'physical' | 'fire' | 'lightning' | 'poison' | 'holy';
export type RunPhase =
  | 'countdown'
  | 'warmup'
  | 'escalation'
  | 'power_spike'
  | 'boss_window'
  | 'overdrive'
  | 'sudden_death'
  | 'victory'
  | 'defeat';

export interface Vector2 {
  x: number;
  y: number;
}

export interface StatBlock {
  maxHp: number;
  hpRegen: number;
  moveSpeed: number;
  armor: number;
  pickupRadius: number;
  luck: number;
  critChance: number;
  critDamage: number;
  damageMult: number;
  cooldownReduction: number;
  projectileSpeedMult: number;
  areaMult: number;
  durationMult: number;
  projectileCount: number;
}

export interface WeaponInstance {
  defId: string;
  level: number;
  cooldownTimer: number;
  evolved: boolean;
}

export interface PassiveInstance {
  defId: string;
  level: number;
}

export interface UpgradeOption {
  id: string;
  name: string;
  description: string;
  category: 'weapon' | 'passive' | 'stat' | 'evolution';
  rarity: 'common' | 'uncommon' | 'rare' | 'legendary';
  weaponId?: string;
  passiveId?: string;
  statKey?: keyof StatBlock;
  statPercent?: number;
  statFlat?: number;
}

export interface RunStatsSnapshot {
  timeSec: number;
  kills: number;
  level: number;
  damageDealt: number;
  damageTaken: number;
  gold: number;
  bossesDefeated: string[];
  victory: boolean;
  gloryEarned: number;
}

export interface RunSummary {
  seed: number;
  difficulty: DifficultyTier;
  phase: RunPhase;
  runTimeSec: number;
  level: number;
  currentXp: number;
  xpToNext: number;
  kills: number;
  gold: number;
  hp: number;
  maxHp: number;
  weapons: WeaponInstance[];
  passives: PassiveInstance[];
  paused: boolean;
  bossesDefeated: string[];
}
