# Survivor Arena — Economy & Balancing

**Version:** 1.0.0

---

## Purpose

Master balancing framework: DPS curves, TTK, currency flows, difficulty scaling, tuning workflow, and simulation targets.

---

## Player Experience Goals

- Power curve matches vision doc (weak → broken)
- No single dominant strategy at launch
- Deaths feel fair — player could have dodged
- Meta progression meaningful but not mandatory

---

## Implementation Goals

- All tuning values in `/config/balance/`
- Hot-reload in dev mode
- Telemetry hooks for simulation
- Single `BalanceConfig` loader

---

## Balancing Philosophy

1. **Fun first:** If spreadsheet says nerf but playtest fun, adjust spreadsheet
2. **Readable chaos:** Cap VFX before cap kills
3. **Soft caps prevent degeneracy:** CDR, crit, pickup radius
4. **Enemies scale HP faster than player DPS mid-run** — then evolutions catch up
5. **Gold is bonus; XP is core** — don't gate power behind gold in-run v1

---

## Power Curve Model

### Player Effective DPS

```
playerDPS = Σ weaponDPS × damageMult × synergyMult
```

Target by minute (Normal, skilled player):

| Minute | Target DPS | Build Assumption |
|--------|------------|------------------|
| 1 | 15 | 1 weapon L1 |
| 3 | 60 | 2 weapons L2-3 |
| 6 | 150 | 3 weapons L4-5 |
| 10 | 400 | 4 weapons + 1 evo |
| 15 | 1,200 | 5-6 weapons + passives |
| 20 | 4,000+ | Full build + 2 evos |

### Enemy Effective HP on Screen

```
totalEnemyHP ≈ avgEnemyHp × concurrentCount
concurrentCount from SPAWN_SYSTEMS
```

Balance check at minute 10:

```
playerDPS × 3s ≈ 1200 damage burst
avg concurrent 180 × avgHP 80 = 14,400 total HP
TTK wave ≈ 12s without moving — movement required
```

---

## Damage Economy

### Weapon DPS Contribution (End Run Target)

Ideal 6-weapon build: no weapon >35% total damage (build diversity).

| Role | Target Share |
|------|--------------|
| Primary carry | 25-35% |
| Secondary | 15-25% |
| Support AoE | 10-20% |
| Single target | 10-15% |

Telemetry flag if one weapon >50% — nerf candidate.

---

## Currency: Gold (In-Run)

| Source | Gold |
|--------|------|
| Small enemy | 0-1 (20% drop) |
| Chest wooden | 10-30 |
| Chest gold | 50-100 |
| Chest legendary | 150-300 |
| Minute survival | 5 × minute (on death/victory) |

v1: Gold displayed but **spending disabled** except statistics. Future shrines.

---

## Currency: Glory (Meta)

See `META_PROGRESSION.md`.

Earn formula on run end:

```
glory = floor(timeSec / 6) + kills × 0.5 + level × 3 + bosses × 100
bonusVictory = 500
difficultyMult: Easy 0.8, Normal 1.0, Hard 1.2, Nightmare 1.5
```

Example 14 min run, 2000 kills, level 32, 1 boss, Normal:

```
glory = floor(840/6) + 1000 + 96 + 100 = 140 + 1000 + 96 + 100 = 1336
```

---

## Difficulty Tiers

| Tier | Enemy HP | Enemy DMG | Spawn | Glory Mult |
|------|----------|-----------|-------|------------|
| Easy | 0.85× | 0.85× | 0.90× | 0.8× |
| Normal | 1.0× | 1.0× | 1.0× | 1.0× |
| Hard | 1.15× | 1.20× | 1.10× | 1.2× |
| Nightmare | 1.35× | 1.40× | 1.20× | 1.5× |

---

## Stat Soft Caps Reference

| Stat | Soft Cap | Post-Cap Efficiency |
|------|----------|---------------------|
| CDR | 50% | 25% |
| Crit Chance | 60% | 20% |
| Pickup Radius | 180px | 30% |
| Move Speed | 320 | 40% |
| Damage Mult | 3.0× | 50% |
| Area Mult | 2.5× | 40% |

---

## Synergy Multipliers

When player has ≥2 items with same tag:

```
synergyBonus = 1 + 0.05 × (matchingItems - 1)
cap at 1.25
```

---

## Balancing Workflow

1. Change JSON config
2. Run headless sim (see `TESTING_STRATEGY.md`)
3. Manual playtest 10 min × 3 builds
4. Compare telemetry to targets
5. Patch notes in `CONTENT_ROADMAP.md`

---

## Edge Cases

| Scenario | Balance Response |
|----------|------------------|
| Player AFK wins | Enrage timer increases spawn |
| Infinite range build | Enemy HP scaling + ranged spawn |
| Zero damage death | Minimum enemy contact damage 1 |
| Speed run 5 min kill boss | Boss HP scales with minute |

---

## Simulation Formulas

Headless DPS estimator:

```typescript
function estimateDPS(build: Build, minute: number): number {
  return build.weapons.reduce((sum, w) => 
    sum + weaponDPS(w, minute) * build.damageMult, 0);
}
```

---

## KPI Targets (Launch)

| Metric | Target |
|--------|--------|
| Win rate Normal 20min | 25-35% |
| Median survival | 12 min |
| Builds with >30% win rate | ≥6 archetypes |
| Average kills/run | 1800 |

---

## Future Expansion

- Daily balance mutators
- Ranked with separate tuning table
- Live ops config CDN
- A/B test framework

---

## Config File Index

```
config/balance/
  playerBase.json
  xpCurve.json
  spawnPhases.json
  enemyStats.json
  weaponStats.json
  gloryFormula.json
  difficultyTiers.json
  softCaps.json
```

---

*End of Economy & Balancing*
