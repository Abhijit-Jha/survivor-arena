# Survivor Arena — Spawning Systems

**Version:** 1.0.0

---

## Purpose

Define enemy spawn rates, locations, budgets, wave composition, caps, and integration with run phases.

---

## Player Experience Goals

- Constant pressure without instant overwhelm early
- Density ramps create "horde fantasy" by minute 15
- Boss windows provide breathing room then payoff spike
- Spawns feel "from the edges" not pop-in on player

---

## Implementation Goals

- Budget-based spawner (not hardcoded waves)
- Config-driven tables per phase
- Respect 600 enemy cap with queue
- Spawn outside camera view always

---

## Spawner Architecture

```typescript
interface SpawnBudget {
  tokensPerSecond: number;
  tokenCostByCategory: Record<EnemyCategory, number>;
  maxConcurrent: number;
  compositionWeights: Record<string, number>; // enemyId → weight
}

class SpawnSystem {
  tokens: number = 0;
  spawnQueue: SpawnRequest[] = [];
}
```

---

## Token Economy

Each enemy costs tokens by category:

| Category | Token Cost |
|----------|------------|
| Fodder | 1 |
| Swarm | 2 |
| Ranged | 4 |
| Tank | 8 |
| Elite | 15 |

```
tokens += tokensPerSecond × deltaSec
while tokens >= cheapestAffordableEnemy AND count < maxConcurrent:
  spawn weighted random from composition
  tokens -= cost
```

---

## Phase Spawn Config

| Phase | tokens/sec | maxConcurrent | Elite Weight Mult |
|-------|------------|---------------|-------------------|
| WARMUP | 0.6 | 80 | 0.5× |
| ESCALATION | 1.2 | 150 | 0.8× |
| POWER_SPIKE | 1.8 | 250 | 1.0× |
| BOSS_WINDOW | 0.8 (boss active: 0.2) | 200 | 1.2× |
| OVERDRIVE | 2.5 | 450 | 1.5× |
| SUDDEN_DEATH | 3.2 | 600 | 2.0× |

### Difficulty Multipliers

```
effectiveTokensPerSec = base × difficultySpawnMult
```

| Difficulty | Spawn Mult |
|------------|------------|
| Easy | 0.90 |
| Normal | 1.0 |
| Hard | 1.10 |
| Nightmare | 1.20 |

---

## Spawn Position

```
cameraRect = expanded by 120px margin
spawnSide = random(NORTH, SOUTH, EAST, WEST)
position = point on arena edge outside cameraRect
validate: distance to player >= 200px
retry up to 5 times
```

### Arena Edge Spawn Coordinates

```typescript
function getSpawnPoint(side: Side, camera: Camera): Vector2 {
  switch(side) {
    case NORTH: return (randomX, camera.top - 80);
    // ...
  }
}
```

---

## Composition Weight Tables

### WARMUP (minute 0-3)

| Enemy | Weight |
|-------|--------|
| e_slime | 500 |
| e_rat | 300 |
| e_skeleton | 100 |

### ESCALATION (minute 3-6)

| Enemy | Weight |
|-------|--------|
| e_slime | 300 |
| e_bat | 250 |
| e_rat | 200 |
| e_skeleton | 150 |
| e_brute | 50 |

### OVERDRIVE (minute 15+)

| Enemy | Weight |
|-------|--------|
| e_bat | 200 |
| e_spider | 180 |
| e_wisp | 150 |
| e_brute | 120 |
| e_archer | 100 |
| e_golem | 80 |
| e_knight | 40 (elite) |
| e_slime | 130 |

Weights filtered by `unlockMinute <= currentMinute`.

---

## Special Spawns

| Event | Time | Spawn |
|-------|------|-------|
| Mini-boss | 6:00 | 1× Coliseum Brute (elite stats ×5 HP) |
| Main boss | 10:00 | Ash Revenant |
| Second boss | 18:00 | Cinder Hydra |
| Level-up fodder pack | On level-up | 5× slime near player 300px |
| Boss add | Phase-dependent | Per boss script |

### Boss Spawn Protocol

```
1. spawnBudget.tokens = 0 for 3s telegraph
2. clear fodder in 400px radius (kill or despawn)
3. spawn boss at arena edge nearest player
4. pause budget for boss intro 5s
5. resume at reduced rate
```

---

## Spawn Cap & Queue

```
if activeEnemies >= maxConcurrent:
  queueSpawn(request) // max queue 50
onEnemyDeath:
  processQueue up to 5 per frame
```

---

## Formulas

### Spawn Rate Scaling

```
tokensPerSecond(phase, minute) = phaseBase × (1 + 0.02 × floor(minute/3))
```

### Expected Enemy Count Steady State

```
steadyCount ≈ tokensPerSec × avgLifetime
avgLifetime = enemyHp / playerDPS (varies)
Target at minute 10: 150-250 enemies
Target at minute 20: 350-500 enemies
```

---

## Edge Cases

| Case | Resolution |
|------|------------|
| Player kiting single direction | Spawns still from all edges |
| Boss + max cap | Cap excludes boss (boss + 600 fodder) |
| Queue overflow | Drop oldest queued spawns |
| Invalid spawn position | Use fallback arena corner |
| Phase transition mid-spawn | Apply new config next frame |

---

## Visual Telegraph

- Spawn flash: 100ms white puff at spawn point (optional v1.1)
- Boss: 3s skull icon + siren SFX

---

## Future Expansion

- Directed waves ("north rush")
- Air drops with shadow telegraph
- Environmental spawn points per arena
- Co-op: spawn scales ×1.6 per player

---

## Implementation Notes

```typescript
// config/spawnPhases.json
{
  "WARMUP": {
    "tokensPerSecond": 0.6,
    "maxConcurrent": 80,
    "composition": "warmup_table"
  }
}
```

```typescript
class SpawnSystem {
  update(dt: number) {
    this.accumulateTokens(dt);
    this.trySpawnFromBudget();
    this.processQueue();
  }
}
```

---

## Telemetry

Log for balancing:

- `avgConcurrentEnemies` per minute
- `spawnQueueDrops`
- `tokensSpentByCategory`

---

*End of Spawning Systems*
