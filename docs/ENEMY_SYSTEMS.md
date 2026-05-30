# Survivor Arena — Enemy Systems

**Version:** 1.0.0

---

## Purpose

Define enemy taxonomy, stats, behaviors, death drops, elites, and data schema for 18 launch enemy types.

---

## Player Experience Goals

- Enemies readable at glance (silhouette + color)
- Fodder satisfying to kill; elites create panic moments
- Variety increases over run without overwhelming learning curve
- Bosses feel distinct from horde

---

## Implementation Goals

- Data-driven `EnemyDefinition` JSON
- Object pool per enemy type (min 50 each)
- Max 600 active enemies
- HP bars only for elites/bosses

---

## Enemy Categories

| Category | % Spawn Weight (Min 10) | Role |
|----------|-------------------------|------|
| Fodder | 55% | XP, density |
| Swarm | 25% | Pressure |
| Ranged | 8% | Zone control |
| Tank | 7% | Bullet sponge |
| Elite | 5% | Spike threat |

---

## Base Stat Formulas

```
spawnHp = baseHp × hpCurve(minute) × difficultyMult × eliteMult
spawnDamage = baseDamage × dmgCurve(minute) × difficultyMult
spawnSpeed = baseSpeed × (1 + 0.01 × minute) capped ×1.5

hpCurve(m) = 1 + 0.08 × m
dmgCurve(m) = 1 + 0.05 × m
eliteMult = 3.0 (HP), 1.8 (damage)
```

---

## Launch Roster

### Fodder

| ID | Name | HP | DMG | Speed | XP | Unlock Min |
|----|------|-----|-----|-------|-----|------------|
| `e_slime` | Ash Slime | 15 | 5 | 60 | 1 | 0 |
| `e_rat` | Coliseum Rat | 12 | 4 | 90 | 1 | 0 |
| `e_skeleton` | Bone Pawn | 22 | 8 | 75 | 2 | 2 |

### Swarm

| ID | Name | HP | DMG | Speed | XP | Unlock Min |
|----|------|-----|-----|-------|-----|------------|
| `e_bat` | Cinder Bat | 25 | 6 | 140 | 2 | 3 |
| `e_wisp` | Flame Wisp | 18 | 10 | 110 | 2 | 5 |
| `e_spider` | Arena Spider | 30 | 7 | 130 | 3 | 6 |

### Ranged

| ID | Name | HP | DMG | Speed | XP | Notes |
|----|------|-----|-----|-------|-----|-------|
| `e_archer` | Fallen Archer | 40 | 12 | 70 | 4 | Shoots every 2s |
| `e_mage` | Ember Mage | 35 | 15 | 65 | 5 | AoE ground telegraph |
| `e_cultist` | Ash Cultist | 45 | 10 | 80 | 4 | Summons 1 slime on death |

### Tank

| ID | Name | HP | DMG | Speed | XP | Unlock Min |
|----|------|-----|-----|-------|-----|------------|
| `e_brute` | Coliseum Brute | 200 | 20 | 50 | 8 | 4 |
| `e_shield` | Shield Bearer | 150 | 15 | 55 | 7 | 7 |
| `e_golem` | Cinder Golem | 350 | 25 | 40 | 12 | 9 |

### Elite

| ID | Name | HP | DMG | Speed | XP | Special |
|----|------|-----|-----|-------|-----|---------|
| `e_knight` | Ash Knight | 800 | 35 | 85 | 25 | Charge attack |
| `e_revenant` | Mini Revenant | 600 | 30 | 100 | 20 | Teleport 8s |
| `e_hydra_spawn` | Hydra Head | 400 | 22 | 70 | 15 | Spawned by boss |

---

## Enemy Definition Schema

```typescript
interface EnemyDefinition {
  id: string;
  name: string;
  category: EnemyCategory;
  baseHp: number;
  baseDamage: number;
  baseSpeed: number;
  xpValue: number;
  hitboxRadius: number;
  spriteKey: string;
  tint?: number;
  armor: number;
  resist: Partial<Record<DamageType, number>>;
  behaviorId: string;
  dropTableId: string;
  unlockMinute: number;
  eliteEligible: boolean;
}
```

---

## XP Drop on Death

Uses gem conversion — see `XP_SYSTEMS.md`:

```
totalXp = enemy.xpValue × gemDistributionTable
```

| enemy.xpValue | Typical Gems |
|---------------|--------------|
| 1 | 1 small |
| 5 | 1 medium |
| 25 | 1 large or 5 medium |

---

## Elite Variants

Any spawn roll can promote to elite:

```
eliteChance = baseEliteRate × (1 + minute × 0.02)
baseEliteRate = 0.03 (Normal)
```

Elite visual: +50% scale, red outline, crown icon.

Elite stat mult: HP ×3, Damage ×1.8, XP ×2.

---

## Death Behavior

```
onDeath:
  spawnXpGems()
  rollChest(enemy.dropTable)
  playDeathAnim(200ms)
  recycleToPool()
  if cultist: spawnSlime()
  if hydra_head: notifyBoss()
```

---

## HP Bar Display

| Enemy Type | HP Bar |
|------------|--------|
| Fodder/Swarm | None |
| Tank | Thin bar if damaged |
| Elite | Always visible |
| Boss | Large segmented bar |

---

## Enemy Scaling by Run Minute

| Minute | Allowed Pool |
|--------|--------------|
| 0-2 | slime, rat |
| 3-4 | + bat, skeleton |
| 5-6 | + wisp, brute |
| 7-8 | + spider, archer, shield |
| 9-10 | + mage, golem, cultist |
| 11+ | All + elevated elite rate |

---

## Edge Cases

| Case | Resolution |
|------|------------|
| Enemy pool exhausted | Skip spawn; log metric |
| Enemy stuck in wall | N/A open arena |
| 600 cap reached | Queue spawns; release as deaths occur |
| Enemy far from player >1200px | Despawn (no XP) — prevents hoarding off-screen |
| Simultaneous deaths | Batch XP gem spawn with jitter |

---

## Future Expansion

- Enemy affixes (fast, vampiric)
- Neutral factions
- Friendly fire between enemy types
- Summoner class enemies
- Regional biomes with unique rosters

---

## Implementation Notes

```typescript
class EnemyPool {
  pools: Map<string, Enemy[]> = new Map();
  
  spawn(defId: string, x: number, y: number): Enemy {
    const def = EnemyRegistry.get(defId);
    const e = this.acquire(defId);
    e.init(def, x, y, this.getScaledStats(def));
    return e;
  }
}
```

---

## Visual Spec Summary

| Category | Size (px) | Palette |
|----------|-----------|---------|
| Fodder | 24-28 | Muted red/orange |
| Swarm | 20-26 | Bright orange |
| Ranged | 28-32 | Purple accents |
| Tank | 40-56 | Dark gray |
| Elite | +50% | Red outline |

---

*End of Enemy Systems*
