import type { DamageType } from '@/types/game';

export interface WeaponDef {
  id: string;
  name: string;
  description: string;
  category: 'orbit' | 'projectile' | 'aura' | 'ground' | 'melee' | 'boomerang';
  baseDamage: number;
  baseCooldownMs: number;
  hitIntervalMs?: number;
  projectileCount: number;
  area: number;
  color: number;
  tags: string[];
}

export interface EnemyDef {
  id: string;
  name: string;
  category: 'fodder' | 'swarm' | 'ranged' | 'tank' | 'elite';
  baseHp: number;
  baseDamage: number;
  baseSpeed: number;
  xpValue: number;
  hitboxRadius: number;
  color: number;
  armor: number;
  unlockMinute: number;
  tokenCost: number;
  eliteEligible: boolean;
}

export interface StatUpgradeDef {
  id: string;
  name: string;
  description: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'legendary';
  statKey: keyof import('@/types/game').StatBlock;
  percent?: number;
  flat?: number;
  maxStacks?: number;
}

export interface PassiveDef {
  id: string;
  name: string;
  description: string;
  maxLevel: number;
  statKey: keyof import('@/types/game').StatBlock;
  perLevel: number;
  isPercent: boolean;
}

export const WEAPONS: Record<string, WeaponDef> = {
  w_magic_bolt: {
    id: 'w_magic_bolt',
    name: 'Arc Bolt',
    description: 'Click to fire bolts toward your cursor.',
    category: 'projectile',
    baseDamage: 18,
    baseCooldownMs: 1200,
    projectileCount: 1,
    area: 0,
    color: 0x44ccff,
    tags: ['lightning'],
  },
  w_blade_orbit: {
    id: 'w_blade_orbit',
    name: 'Circling Blades',
    description: 'Blades orbit and slice nearby foes.',
    category: 'orbit',
    baseDamage: 12,
    baseCooldownMs: 0,
    hitIntervalMs: 250,
    projectileCount: 1,
    area: 48,
    color: 0xcccccc,
    tags: ['physical'],
  },
  w_fire_ring: {
    id: 'w_fire_ring',
    name: 'Ember Aura',
    description: 'Burns enemies within radius.',
    category: 'aura',
    baseDamage: 8,
    baseCooldownMs: 500,
    hitIntervalMs: 500,
    projectileCount: 0,
    area: 40,
    color: 0xff6622,
    tags: ['fire'],
  },
  w_slash_wave: {
    id: 'w_slash_wave',
    name: 'Slash Wave',
    description: 'Cone slash in move direction.',
    category: 'melee',
    baseDamage: 25,
    baseCooldownMs: 1500,
    projectileCount: 0,
    area: 120,
    color: 0xff4444,
    tags: ['physical'],
  },
  w_bone_shard: {
    id: 'w_bone_shard',
    name: 'Bone Shards',
    description: 'Scatter piercing shards.',
    category: 'projectile',
    baseDamage: 10,
    baseCooldownMs: 900,
    projectileCount: 3,
    area: 30,
    color: 0xeeeeee,
    tags: ['physical'],
  },
  w_holy_water: {
    id: 'w_holy_water',
    name: 'Sanctified Pool',
    description: 'Holy ground damages foes.',
    category: 'ground',
    baseDamage: 6,
    baseCooldownMs: 2000,
    hitIntervalMs: 500,
    projectileCount: 0,
    area: 50,
    color: 0xffdd44,
    tags: ['holy'],
  },
  w_chakram: {
    id: 'w_chakram',
    name: 'Returning Disk',
    description: 'Boomerang pierces all in path.',
    category: 'boomerang',
    baseDamage: 20,
    baseCooldownMs: 1400,
    projectileCount: 1,
    area: 14,
    color: 0xaa44ff,
    tags: ['physical'],
  },
  w_poison_cloud: {
    id: 'w_poison_cloud',
    name: 'Miasma',
    description: 'Toxic clouds linger on foes.',
    category: 'ground',
    baseDamage: 5,
    baseCooldownMs: 1100,
    hitIntervalMs: 400,
    projectileCount: 0,
    area: 60,
    color: 0x44ff66,
    tags: ['poison'],
  },
};

export const ENEMIES: Record<string, EnemyDef> = {
  e_slime: {
    id: 'e_slime', name: 'Ash Slime', category: 'fodder',
    baseHp: 15, baseDamage: 5, baseSpeed: 60, xpValue: 1,
    hitboxRadius: 12, color: 0xff6644, armor: 0, unlockMinute: 0, tokenCost: 1, eliteEligible: true,
  },
  e_rat: {
    id: 'e_rat', name: 'Coliseum Rat', category: 'fodder',
    baseHp: 12, baseDamage: 4, baseSpeed: 90, xpValue: 1,
    hitboxRadius: 10, color: 0x886644, armor: 0, unlockMinute: 0, tokenCost: 1, eliteEligible: true,
  },
  e_bat: {
    id: 'e_bat', name: 'Cinder Bat', category: 'swarm',
    baseHp: 25, baseDamage: 6, baseSpeed: 140, xpValue: 2,
    hitboxRadius: 11, color: 0xff8800, armor: 0, unlockMinute: 3, tokenCost: 2, eliteEligible: true,
  },
  e_skeleton: {
    id: 'e_skeleton', name: 'Bone Pawn', category: 'fodder',
    baseHp: 22, baseDamage: 8, baseSpeed: 75, xpValue: 2,
    hitboxRadius: 12, color: 0xddddcc, armor: 2, unlockMinute: 2, tokenCost: 1, eliteEligible: true,
  },
  e_brute: {
    id: 'e_brute', name: 'Coliseum Brute', category: 'tank',
    baseHp: 200, baseDamage: 20, baseSpeed: 50, xpValue: 8,
    hitboxRadius: 22, color: 0x666666, armor: 10, unlockMinute: 4, tokenCost: 8, eliteEligible: false,
  },
  e_archer: {
    id: 'e_archer', name: 'Fallen Archer', category: 'ranged',
    baseHp: 40, baseDamage: 12, baseSpeed: 70, xpValue: 4,
    hitboxRadius: 12, color: 0x9944ff, armor: 0, unlockMinute: 7, tokenCost: 4, eliteEligible: true,
  },
  e_wisp: {
    id: 'e_wisp', name: 'Flame Wisp', category: 'swarm',
    baseHp: 18, baseDamage: 10, baseSpeed: 110, xpValue: 2,
    hitboxRadius: 10, color: 0xffaa22, armor: 0, unlockMinute: 5, tokenCost: 2, eliteEligible: true,
  },
  e_knight: {
    id: 'e_knight', name: 'Ash Knight', category: 'elite',
    baseHp: 800, baseDamage: 35, baseSpeed: 85, xpValue: 25,
    hitboxRadius: 18, color: 0xcc2222, armor: 15, unlockMinute: 11, tokenCost: 15, eliteEligible: false,
  },
};

export const STAT_UPGRADES: StatUpgradeDef[] = [
  { id: 'u_might', name: 'Might', description: '+8% damage', rarity: 'common', statKey: 'damageMult', percent: 0.08 },
  { id: 'u_armor', name: 'Armor', description: '+3 armor', rarity: 'common', statKey: 'armor', flat: 3 },
  { id: 'u_haste', name: 'Haste', description: '+5% cooldown reduction', rarity: 'uncommon', statKey: 'cooldownReduction', percent: 0.05, maxStacks: 10 },
  { id: 'u_vitality', name: 'Vitality', description: '+15 max HP', rarity: 'common', statKey: 'maxHp', flat: 15 },
  { id: 'u_magnet', name: 'Magnet', description: '+12% pickup radius', rarity: 'common', statKey: 'pickupRadius', percent: 0.12, maxStacks: 8 },
  { id: 'u_swift', name: 'Swiftness', description: '+7% move speed', rarity: 'uncommon', statKey: 'moveSpeed', percent: 0.07, maxStacks: 6 },
  { id: 'u_crit', name: 'Precision', description: '+5% crit chance', rarity: 'rare', statKey: 'critChance', flat: 0.05, maxStacks: 5 },
  { id: 'u_area', name: 'Amplify', description: '+10% area', rarity: 'uncommon', statKey: 'areaMult', percent: 0.1, maxStacks: 8 },
  { id: 'u_amount', name: 'Multishot', description: '+1 projectile', rarity: 'legendary', statKey: 'projectileCount', flat: 1, maxStacks: 3 },
];

export const PASSIVES: Record<string, PassiveDef> = {
  p_spinach: { id: 'p_spinach', name: 'Spinach', description: '+10% damage per level', maxLevel: 5, statKey: 'damageMult', perLevel: 0.1, isPercent: true },
  p_wings: { id: 'p_wings', name: 'Wings', description: '+8% move per level', maxLevel: 5, statKey: 'moveSpeed', perLevel: 0.08, isPercent: true },
  p_armor_plate: { id: 'p_armor_plate', name: 'Plate', description: '+5 armor per level', maxLevel: 5, statKey: 'armor', perLevel: 5, isPercent: false },
  p_candelabra: { id: 'p_candelabra', name: 'Candelabra', description: '+10% area per level', maxLevel: 5, statKey: 'areaMult', perLevel: 0.1, isPercent: true },
  p_mask: { id: 'p_mask', name: 'Mask', description: '+5% crit per level', maxLevel: 5, statKey: 'critChance', perLevel: 0.05, isPercent: false },
  p_luck: { id: 'p_luck', name: 'Clover', description: '+8 luck per level', maxLevel: 5, statKey: 'luck', perLevel: 8, isPercent: false },
};

export const STARTER_WEAPONS = ['w_magic_bolt'];

export const SPAWN_PHASES = {
  warmup: { tokensPerSecond: 0.6, maxConcurrent: 80, mult: 1.0 },
  escalation: { tokensPerSecond: 1.2, maxConcurrent: 150, mult: 1.4 },
  power_spike: { tokensPerSecond: 1.8, maxConcurrent: 250, mult: 1.8 },
  boss_window: { tokensPerSecond: 0.8, maxConcurrent: 200, mult: 1.2 },
  overdrive: { tokensPerSecond: 2.5, maxConcurrent: 450, mult: 2.2 },
  sudden_death: { tokensPerSecond: 3.2, maxConcurrent: 600, mult: 2.8 },
} as const;

export const BOSS_DEFS = {
  b_brute_mini: { id: 'b_brute_mini', name: 'Coliseum Brute', baseHp: 3000, baseDamage: 35, speed: 55, radius: 28, color: 0x884444, spawnTime: 360 },
  b_ash_revenant: { id: 'b_ash_revenant', name: 'Ash Revenant', baseHp: 25000, baseDamage: 40, speed: 90, radius: 48, color: 0x662222, spawnTime: 600 },
  b_cinder_hydra: { id: 'b_cinder_hydra', name: 'Cinder Hydra', baseHp: 45000, baseDamage: 35, speed: 60, radius: 52, color: 0xff4400, spawnTime: 1080 },
};

export const GEM_VALUES = { small: 1, medium: 5, large: 25, epic: 100 } as const;

export function decomposeXp(totalXp: number): number[] {
  const gems: number[] = [];
  let rem = totalXp;
  while (rem >= 100) { gems.push(100); rem -= 100; }
  while (rem >= 25) { gems.push(25); rem -= 25; }
  while (rem >= 5) { gems.push(5); rem -= 5; }
  while (rem >= 1) { gems.push(1); rem -= 1; }
  return gems;
}

export type DamageTypeExport = DamageType;
