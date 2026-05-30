# Survivor Arena — Boss Systems

**Version:** 1.0.0

---

## Purpose

Define boss encounters, phases, attacks, rewards, spawn timing, and integration with run pacing.

---

## Player Experience Goals

- Bosses are run milestones — excitement + relief cycle
- Patterns learnable within 1–2 encounters
- Defeating boss feels like loot pinata + power validation
- Near-death during boss = memorable stories

---

## Implementation Goals

- Separate `BossEntity` extends `Enemy`
- Pattern scripts data-driven (timeline JSON)
- Boss fights pause spawn budget (not game time)
- Guaranteed rewards on kill

---

## Boss Roster (Launch)

| ID | Name | Spawn Time | Base HP | Role |
|----|------|------------|---------|------|
| `b_brute_mini` | Coliseum Brute (Mini) | 6:00 | 3,000 | Skill check |
| `b_ash_revenant` | Ash Revenant | 10:00 | 25,000 | Mid-run climax |
| `b_cinder_hydra` | Cinder Hydra | 18:00 | 45,000 | Late challenge |
| `b_final` | Arena Titan (future) | 20:00 victory | — | v1.1 |

---

## HP Scaling

```
bossHp = baseHp × difficultyHpMult × (1 + 0.05 × runMinute) × (1 + 0.1 × playersCountFuture)
```

| Difficulty | HP Mult |
|------------|---------|
| Easy | 0.75 |
| Normal | 1.0 |
| Hard | 1.25 |
| Nightmare | 1.6 |

### Example: Ash Revenant @ Normal, Minute 10

```
HP = 25000 × 1.0 × (1 + 0.05×10) = 25000 × 1.5 = 37,500
```

---

## Phase System

```typescript
interface BossPhase {
  hpThreshold: number; // % remaining to ENTER phase
  patterns: PatternId[];
  passiveModifiers: StatModifier[];
  onEnter: BossEventHook[];
}
```

Standard 3-phase structure:

| Phase | HP Range | Typical Escalation |
|-------|----------|-------------------|
| 1 | 100%-60% | Base patterns |
| 2 | 60%-30% | +1 attack, +10% armor |
| 3 | 30%-0% | Enrage, faster intervals |

Phase transition:

- 1.5s invuln on boss
- Screen shake 0.4 intensity
- Music layer swap

---

## Boss: Coliseum Brute (Mini-Boss)

**Spawn:** 6:00, single elite brute with modifiers.

| Stat | Value |
|------|-------|
| HP | 3,000 × difficulty |
| Damage | 35 |
| Speed | 55 |

**Pattern:**

- Slow seek
- Ground slam every 5s (200px radius telegraph 800ms, 50 damage)

**Rewards:**

- 3× Large XP gem
- 1× Wooden chest (guaranteed)
- Achievement progress: `mini_boss_slayer`

---

## Boss: Ash Revenant

**Spawn:** 10:00

| Stat | Value |
|------|-------|
| HP | 25,000 base (scaled) |
| Damage | 40 contact; patterns vary |
| Speed | 90 |

### Attack Table

| Attack ID | Phase | CD | Damage | Telegraph |
|-----------|-------|-----|--------|-----------|
| `radial_burst` | 1+ | 3s | 15×8 bullets | 500ms glow |
| `summon_slimes` | 1+ | 8s | — | 1s chant |
| `beam_sweep` | 2+ | 4s | 25/tick | 1s line |
| `shadow_dash` | 2+ | 6s | 45 | 600ms trail |
| `arena_burn` | 3 | 10s | 10/s DoT zone | 2s floor red |

### Evolution Trial Hook

During Revenant fight, kills count toward evolution trial quest (+1 per kill, need 50 during fight for bonus evolution offer).

**Rewards:**

- 50× small XP burst
- 1× Gold chest
- `glory` bonus +100
- Spawn rate ×1.5 for 30s post-death

---

## Boss: Cinder Hydra

**Spawn:** 18:00

| Stat | Value |
|------|-------|
| HP | 45,000 base |
| Damage | 35 |
| Speed | 60 |

### Mechanics

- **Multi-head visual:** 3 heads rotate attacks
- **Add spawn:** Phase 2 spawns hydra heads (max 4 active)
- **Weak point (future):** v1 unified HP

| Attack | Phase | Notes |
|--------|-------|-------|
| `tri_spit` | 1+ | 3 poison projectiles |
| `head_spawn` | 2+ | Adds |
| `cone_breath` | 3 | Rotating 90° cone, 20 DPS |

**Rewards:**

- 80× XP gem mix
- 1× Gold chest + 30% Legendary roll
- Glory +200

---

## Boss UI

| Element | Spec |
|---------|------|
| Name plate | Top center, below timer |
| HP bar width | 600px |
| Phase markers | Dividers at 60%, 30% |
| Enrage | Bar pulse red phase 3 |

---

## Spawn Integration

See `SPAWNING_SYSTEMS.md`:

```
onBossSpawn:
  spawnBudgetMultiplier = 0.2
  despawn fodder distance < 400px from boss (optional clarity)
onBossDeath:
  spawnBudgetMultiplier = 1.5 for 30s
  restore normal phase budget
```

---

## Edge Cases

| Case | Resolution |
|------|------------|
| Boss spawn while level-up UI open | Delay boss 2s |
| Player dies same frame as boss | Boss death rewards still if boss HP ≤0 first |
| Two bosses (future) | v1 never overlap |
| Boss kited infinitely | Soft enrage +5% speed per 30s |
| Damage numbers overflow | Cap display 999,999 |

---

## Balancing Philosophy

- Boss TTK target: 45–90 seconds Normal with mid build
- Player should expend 20–40% HP during fight if skilled
- Patterns prioritize readable telegraphs over difficulty

---

## Future Expansion

- Multi-phase arena transformations
- Boss weak points / hit zones
- Co-op: HP ×1.8, split aggro
- Weekly rotating boss mutators
- Arena Titan final boss at 20:00 optional continue

---

## Implementation Notes

```typescript
class BossController {
  tickPattern(dt: number) {
    this.patternTimeline.advance(dt);
    const due = this.patternTimeline.popDue();
    for (const p of due) PatternExecutor.run(p, this.boss);
  }
  
  onPhaseTransition(phase: number) {
    this.boss.iFrames = 1500;
    this.eventBus.emit('BOSS_PHASE', { phase });
  }
}
```

```json
// config/bosses/ash_revenant.json
{
  "id": "b_ash_revenant",
  "baseHp": 25000,
  "phases": [
    { "threshold": 1.0, "patterns": ["radial_burst", "summon_slimes"] },
    { "threshold": 0.6, "patterns": ["radial_burst", "beam_sweep", "shadow_dash"] },
    { "threshold": 0.3, "patterns": ["beam_sweep", "shadow_dash", "arena_burn"] }
  ]
}
```

---

*End of Boss Systems*
