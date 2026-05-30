# Survivor Arena — Leveling Systems

**Version:** 1.0.0

---

## Purpose

Define player level progression within a run: XP thresholds, level cap, level-up events, and pacing alignment with run phases.

---

## Player Experience Goals

- Frequent early levels hook engagement
- Level-ups slow gradually creating anticipation
- Level 20+ feels earned
- Level-up moment = brief celebration

---

## Implementation Goals

- `LevelSystem` tracks cumulative XP and current level
- Emit events: `LEVEL_UP`, `XP_GAIN`
- Queue multiple level-ups if XP burst exceeds threshold
- Integrate with `UpgradeRoller`

---

## Level Cap

| Parameter | Value |
|-----------|-------|
| Max level per run | 40 |
| XP beyond max | Converted to gold at 10:1 (future) or discarded v1 |

---

## XP Requirement Formula

```
xpToNextLevel(L) = floor(10 × L^1.35)
```

Where `L` = current level (1-indexed toward next).

### Cumulative XP Table

| Level | XP to Next | Cumulative XP |
|-------|------------|---------------|
| 1 | 10 | 10 |
| 2 | 23 | 33 |
| 3 | 38 | 71 |
| 4 | 54 | 125 |
| 5 | 71 | 196 |
| 6 | 89 | 285 |
| 7 | 108 | 393 |
| 8 | 128 | 521 |
| 9 | 149 | 670 |
| 10 | 171 | 841 |
| 15 | 289 | 2,158 |
| 20 | 423 | 4,287 |
| 25 | 574 | 7,412 |
| 30 | 741 | 11,653 |
| 35 | 923 | 16,891 |
| 40 | — (cap) | 15,234 to 39→40: 602 |

Full table in `config/xpCurve.json`.

---

## Level-Up Event

```typescript
interface LevelUpEvent {
  newLevel: number;
  previousLevel: number;
  upgradeChoices: UpgradeDefinition[];
}
```

Sequence:

1. `currentXp -= xpRequired` (carry overflow)
2. `level++`
3. If level ≤ 40: trigger upgrade UI
4. If multiple overflows: queue (max 3 instant)

---

## Pacing Targets (Normal)

| Run Minute | Expected Level | Levels in Minute |
|------------|----------------|------------------|
| 1 | 3-4 | 3-4 |
| 3 | 8-10 | ~2.5 |
| 6 | 15-17 | ~2 |
| 10 | 22-26 | ~1.5 |
| 15 | 30-33 | ~1.2 |
| 20 | 37-40 | ~0.8 |

---

## Level-Up Presentation

| Element | Duration |
|---------|----------|
| Slow-mo | timeScale 0.15 for 300ms → 0 |
| Flash | White overlay 15% 200ms |
| SFX | `level_up_stinger.wav` |
| UI slide | Cards from bottom 400ms |
| Invuln after pick | 500ms |

Skip animation: Space after 500ms → show cards immediately.

---

## XP Overflow Queue

```
while currentXp >= xpToNext AND level < 40:
  levelUp()
  if queuedLevelUps >= 3:
    break // process rest next frame
```

Prevents 10-minute freeze on mega XP bomb.

---

## Integration with Phases

| Phase | Bonus |
|-------|-------|
| BOSS_WINDOW post-kill | XP gem quality +10% |
| OVERDRIVE | +5% XP from all sources |
| SUDDEN_DEATH | No bonus (difficulty tradeoff) |

---

## Edge Cases

| Case | Resolution |
|------|------------|
| Level 40 + XP | Discard or convert to 10 gold/gem |
| Level-up during pause | Queue until unpause |
| Death with queued level-ups | Lost — no posthumous levels |
| Boss intro + level | Allowed with slow-mo |

---

## Formulas

### Average Time Between Levels

```
avgTime(L) ≈ xpToNext(L) / xpPerSecond(L)
xpPerSecond grows with kills/minute — see XP_SYSTEMS.md
```

### Expected Total Levels by Minute M

```
E[level](M) ≈ floor(2 + 3.5M - 0.08M²)
```

---

## Future Expansion

- Prestige levels post-40 (endless)
- Level rewards without upgrade (auto stat)
- Shared party level co-op

---

## Implementation Notes

```typescript
class LevelSystem {
  level = 1;
  currentXp = 0;
  
  addXp(amount: number) {
    this.currentXp += amount;
    this.checkLevelUp();
  }
  
  private checkLevelUp() {
    while (this.level < 40 && this.currentXp >= this.xpRequired()) {
      this.currentXp -= this.xpRequired();
      this.level++;
      this.eventBus.emit('LEVEL_UP', { level: this.level });
    }
  }
  
  xpRequired(): number {
    return Math.floor(10 * Math.pow(this.level, 1.35));
  }
}
```

---

*End of Leveling Systems*
