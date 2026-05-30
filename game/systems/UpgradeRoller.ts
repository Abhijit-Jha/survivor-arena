import {
  PASSIVES,
  STAT_UPGRADES,
  WEAPONS,
  type StatUpgradeDef,
} from '@/config/gameData';
import { GAME_CONSTANTS } from '@/config/gameConstants';
import type { PassiveInstance, StatBlock, UpgradeOption, WeaponInstance } from '@/types/game';
import { SeededRng } from '@/game/utils/SpatialHash';

interface RollContext {
  seed: number;
  level: number;
  weapons: WeaponInstance[];
  passives: PassiveInstance[];
  unlocks: string[];
  statStacks: Record<string, number>;
}

const RARITY_WEIGHT: Record<string, number> = {
  common: 700,
  uncommon: 220,
  rare: 65,
  legendary: 15,
};

function toOptionStat(s: StatUpgradeDef): UpgradeOption {
  return {
    id: s.id,
    name: s.name,
    description: s.description,
    category: 'stat',
    rarity: s.rarity,
    statKey: s.statKey,
    statPercent: s.percent,
    statFlat: s.flat,
  };
}

function toOptionWeapon(id: string, upgrade: boolean): UpgradeOption {
  const w = WEAPONS[id]!;
  return {
    id: upgrade ? `${id}_up` : id,
    name: upgrade ? `${w.name} +1` : w.name,
    description: w.description,
    category: 'weapon',
    rarity: 'uncommon',
    weaponId: id,
  };
}

function toOptionPassive(id: string, level: number): UpgradeOption {
  const p = PASSIVES[id]!;
  return {
    id: level > 0 ? `${id}_up` : id,
    name: level > 0 ? `${p.name} Lv${level + 1}` : p.name,
    description: p.description,
    category: 'passive',
    rarity: 'uncommon',
    passiveId: id,
  };
}

export function rollUpgrades(ctx: RollContext): UpgradeOption[] {
  const rng = new SeededRng(ctx.seed + ctx.level * 7919);
  const pool: UpgradeOption[] = [];

  const weaponIds = Object.keys(WEAPONS).filter((id) => ctx.unlocks.includes(id));
  const emptySlots = GAME_CONSTANTS.MAX_WEAPON_SLOTS - ctx.weapons.length;

  for (const id of weaponIds) {
    const owned = ctx.weapons.find((w) => w.defId === id);
    if (!owned && emptySlots > 0) pool.push(toOptionWeapon(id, false));
    else if (owned && owned.level < GAME_CONSTANTS.MAX_WEAPON_LEVEL) pool.push(toOptionWeapon(id, true));
  }

  for (const s of STAT_UPGRADES) {
    const stacks = ctx.statStacks[s.id] ?? 0;
    if (s.maxStacks && stacks >= s.maxStacks) continue;
    pool.push(toOptionStat(s));
  }

  for (const id of Object.keys(PASSIVES)) {
    if (!ctx.unlocks.includes(id) && !PASSIVES[id]) continue;
    const owned = ctx.passives.find((p) => p.defId === id);
    const lv = owned?.level ?? 0;
    if (lv < PASSIVES[id]!.maxLevel) pool.push(toOptionPassive(id, lv));
  }

  if (pool.length === 0) {
    return STAT_UPGRADES.slice(0, 3).map(toOptionStat);
  }

  const picks: UpgradeOption[] = [];
  const available = [...pool];
  for (let i = 0; i < 3 && available.length > 0; i++) {
    const weights = available.map((o) => RARITY_WEIGHT[o.rarity] ?? 100);
    const total = weights.reduce((a, b) => a + b, 0);
    let roll = rng.next() * total;
    let idx = 0;
    for (let j = 0; j < weights.length; j++) {
      roll -= weights[j]!;
      if (roll <= 0) { idx = j; break; }
    }
    picks.push(available[idx]!);
    available.splice(idx, 1);
  }
  return picks;
}

export function applyUpgradeOption(
  option: UpgradeOption,
  state: {
    weapons: WeaponInstance[];
    passives: PassiveInstance[];
    stats: StatBlock;
    hp: number;
    statStacks: Record<string, number>;
    statMods: { percent: Partial<StatBlock>; flat: Partial<StatBlock> };
  },
): { hp: number; maxHp: number } {
  let hp = state.hp;
  let maxHp = state.stats.maxHp;

  if (option.category === 'weapon' && option.weaponId) {
    const existing = state.weapons.find((w) => w.defId === option.weaponId);
    if (existing) existing.level = Math.min(GAME_CONSTANTS.MAX_WEAPON_LEVEL, existing.level + 1);
    else if (state.weapons.length < GAME_CONSTANTS.MAX_WEAPON_SLOTS) {
      state.weapons.push({ defId: option.weaponId, level: 1, cooldownTimer: 0, evolved: false });
    }
  } else if (option.category === 'passive' && option.passiveId) {
    const p = PASSIVES[option.passiveId]!;
    const existing = state.passives.find((x) => x.defId === option.passiveId);
    if (existing) existing.level = Math.min(p.maxLevel, existing.level + 1);
    else if (state.passives.length < GAME_CONSTANTS.MAX_PASSIVE_SLOTS) {
      state.passives.push({ defId: option.passiveId, level: 1 });
    }
    const inst = state.passives.find((x) => x.defId === option.passiveId)!;
    const val = p.perLevel * inst.level * Math.pow(0.85, inst.level - 1);
    if (p.isPercent) state.statMods.percent[p.statKey] = (state.statMods.percent[p.statKey] ?? 0) + val;
    else state.statMods.flat[p.statKey] = (state.statMods.flat[p.statKey] ?? 0) + val;
  } else if (option.category === 'stat') {
    state.statStacks[option.id] = (state.statStacks[option.id] ?? 0) + 1;
    if (option.statPercent) {
      state.statMods.percent[option.statKey!] = (state.statMods.percent[option.statKey!] ?? 0) + option.statPercent;
    }
    if (option.statFlat) {
      state.statMods.flat[option.statKey!] = (state.statMods.flat[option.statKey!] ?? 0) + option.statFlat;
    }
    if (option.id === 'u_vitality') hp += 15;
  }

  return { hp, maxHp };
}
