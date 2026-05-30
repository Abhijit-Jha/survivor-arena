import type { StatBlock } from '@/types/game';

export function xpRequired(level: number): number {
  return Math.floor(10 * Math.pow(level, 1.35));
}

export function cumulativeXp(level: number): number {
  let total = 0;
  for (let i = 1; i <= level; i++) total += xpRequired(i);
  return total;
}

export function applySoftCap(value: number, cap: number, excessFactor: number): number {
  if (value <= cap) return value;
  return cap + (value - cap) * excessFactor;
}

export function computeStats(base: StatBlock, modifiers: { percent: Partial<StatBlock>; flat: Partial<StatBlock> }): StatBlock {
  const result = { ...base };
  for (const key of Object.keys(base) as (keyof StatBlock)[]) {
    const b = base[key];
    const flat = modifiers.flat[key] ?? 0;
    const pct = modifiers.percent[key] ?? 0;
    if (typeof b === 'number') {
      let v = (b + flat) * (1 + pct);
      if (key === 'cooldownReduction') v = applySoftCap(v, 0.5, 0.25);
      if (key === 'critChance') v = applySoftCap(v, 0.6, 0.2);
      if (key === 'pickupRadius') v = applySoftCap(v, 180, 0.3);
      if (key === 'moveSpeed') v = applySoftCap(v, 320, 0.4);
      (result[key] as number) = v;
    }
  }
  return result;
}

export function calculateOutgoingDamage(
  baseDamage: number,
  weaponLevel: number,
  stats: StatBlock,
  enemyArmor: number,
  canCrit: boolean,
  rng: () => number,
): { damage: number; crit: boolean } {
  const levelScaling = 1 + (weaponLevel - 1) * 0.12;
  const scaled = baseDamage * levelScaling * stats.damageMult;
  const crit = canCrit && rng() < stats.critChance;
  const critMult = crit ? stats.critDamage : 1;
  const mitigated = scaled * critMult * (100 / (100 + enemyArmor));
  return { damage: Math.max(1, Math.floor(mitigated)), crit };
}

export function calculateIncomingDamage(raw: number, armor: number): number {
  const mitigated = raw * (100 / (100 + armor));
  return Math.max(1, Math.floor(mitigated));
}

export function weaponLevelScaling(level: number): number {
  return 1 + (level - 1) * 0.12;
}

export function enemyHpMult(minute: number, difficultyHp: number): number {
  return (1 + 0.08 * minute) * difficultyHp;
}

export function enemyDmgMult(minute: number, difficultyDmg: number): number {
  return (1 + 0.05 * minute) * difficultyDmg;
}

export function gloryFromRun(
  timeSec: number,
  kills: number,
  level: number,
  bosses: number,
  victory: boolean,
  gloryMult: number,
  quit: boolean,
): number {
  const base = Math.floor(timeSec / 6) + Math.floor(kills * 0.5) + level * 3 + bosses * 100;
  const bonus = victory ? 500 : 0;
  let total = (base + bonus) * gloryMult;
  if (quit) total *= 0.5;
  if (timeSec >= 30 && total < 10) total = 10;
  return Math.floor(total);
}

export function threatTier(runMinute: number, difficultyOffset: number): number {
  return Math.min(10, Math.max(1, Math.floor(runMinute / 2) + difficultyOffset));
}
