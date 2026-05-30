# Survivor Arena — Game Difficulty Curve

**Version:** 1.0.0

---

## Purpose

Define how challenge scales over time: enemy stats, spawn pressure, player power offset, and difficulty tiers.

---

## Player Experience Goals

- Minute 0-3: learn without frustration
- Minute 6-10: tension rises, first deaths possible
- Minute 15+: overwhelming visuals but survivable with good build
- Difficulty tiers meaningfully change experience

---

## Implementation Goals

- Single `ThreatTier` scalar drives subsystems
- Config curves in JSON
- Debug overlay shows ThreatTier live

---

## Threat Tier

```
ThreatTier = clamp(1, 10, floor(runMinute / 2) + difficultyOffset + eventBonus)
```

| Difficulty | Offset |
|------------|--------|
| Easy | -1 |
| Normal | 0 |
| Hard | +1 |
| Nightmare | +2 |

| Event | eventBonus |
|-------|------------|
| Blood Moon micro-event | +0.5 |
| Boss active | -1 (except boss itself) |
| Sudden Death | +2 |

---

## Enemy Stat Scaling

```
hpMult(minute, tier) = (1 + 0.08 × minute) × (1 + 0.05 × (tier - 1)) × difficultyHpMult
dmgMult(minute, tier) = (1 + 0.05 × minute) × (1 + 0.04 × (tier - 1)) × difficultyDmgMult
speedMult(minute) = min(1.5, 1 + 0.01 × minute)
```

### Example: Slime HP at Minute 10, Normal

```
baseHp = 15
hpMult = (1 + 0.8) × 1.0 × 1.0 = 1.8
HP = 15 × 1.8 = 27
```

---

## Spawn Pressure Curve

See `SPAWNING_SYSTEMS.md` — tokens/sec by phase.

Combined pressure index:

```
pressure = spawnRate × avgEnemyHp × avgEnemyDamage / playerEffectiveEHP
```

Target pressure:

| Minute | Index |
|--------|-------|
| 1 | 0.3 |
| 5 | 0.8 |
| 10 | 1.2 |
| 15 | 1.8 |
| 20 | 2.5 |

---

## Player Power Offset

Player power not auto-scaled — curves must assume:

| Minute | Expected Level | Expected DPS |
|--------|----------------|----------------|
| 5 | 16 | 80 |
| 10 | 24 | 350 |
| 15 | 32 | 1200 |
| 20 | 38 | 4000 |

If telemetry shows DPS 2× target → increase enemy HP 5% patch.

---

## Phase Difficulty Steps

| Transition | HP Spike | Spawn Spike |
|------------|----------|-------------|
| → ESCALATION | +5% | +40% |
| → POWER_SPIKE | +8% | +30% |
| → BOSS_WINDOW | +0% | -50% then +20% post boss |
| → OVERDRIVE | +10% | +50% |
| → SUDDEN_DEATH | +15% | +30% |

---

## Boss Difficulty

Boss HP scales +5% per run minute at spawn.

Boss enrage: if fight >120s, boss damage +10% per 30s thereafter.

---

## Near-Death Design

Target 2-5 moments per run where HP <25%:

- Achieved via density spikes not cheap hits
- Contact damage cooldown prevents burst unfairness

---

## Easy Mode Adjustments

- Offset -1 ThreatTier
- 15% fewer elites
- +20% pickup radius meta feel (not stat — gem quality)

---

## Nightmare Mode

- Offset +2 ThreatTier
- Elite chance ×1.5
- No HP regen passives in pool (ban)

---

## Edge Cases

| Case | Resolution |
|------|------------|
| Speedrun low minute boss | Boss HP uses spawn minute |
| Player overleveled | Enemy HP curve catches via minute scaling |
| Stuck on boss | Enrage timer |

---

## Future Expansion

- Custom curves per arena
- Adaptive difficulty (disabled v1)
- Endless super-scaling post-25 min

---

## Implementation Notes

```typescript
class DifficultyController {
  getThreatTier(runTimeSec: number): number {
    const minute = runTimeSec / 60;
    return clamp(1, 10, Math.floor(minute / 2) + this.difficultyOffset + this.eventBonus);
  }
  
  scaleEnemyStats(base: EnemyStats, minute: number): EnemyStats {
    return {
      hp: base.hp * this.hpMult(minute),
      damage: base.damage * this.dmgMult(minute),
      speed: base.speed * this.speedMult(minute),
    };
  }
}
```

---

*End of Game Difficulty Curve*
