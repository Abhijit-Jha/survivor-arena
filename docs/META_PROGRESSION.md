# Survivor Arena — Meta Progression

**Version:** 1.0.0

---

## Purpose

Define persistent progression between runs: Glory currency, permanent upgrades, unlocks, and anti-pay-to-win constraints.

---

## Player Experience Goals

- Every run contributes something even on death at 2 minutes
- Meta power increase noticeable but not run-autowin
- Unlocks expand variety not raw power ceiling
- "Just one more run" to afford next unlock

---

## Implementation Goals

- Save to IndexedDB via `SaveSystem`
- Separate `MetaStore` from `RunStore`
- All bonuses applied at run start only
- Server sync optional future

---

## Meta Currencies

| Currency | Earned From | Spent On |
|----------|-------------|----------|
| **Glory** | Run performance | Permanent stats, unlocks |
| **Shards** (future) | Achievements | Cosmetics |

v1: Glory only.

---

## Glory Earning

```
baseGlory = floor(timeSec / 6) + floor(kills × 0.5) + level × 3
bossGlory = 100 per boss
victoryBonus = 500 if survived 20:00
total = (baseGlory + bossGlory + victoryBonus) × difficultyGloryMult
quitPenalty = ×0.5 if quit mid-run
```

| Difficulty | Glory Mult |
|------------|------------|
| Easy | 0.8 |
| Normal | 1.0 |
| Hard | 1.2 |
| Nightmare | 1.5 |

### Minimum Glory

Any run ≥30 seconds earns minimum 10 Glory.

---

## Permanent Upgrades (Glory Shop)

Each upgrade has **5 tiers**. Cost escalates.

| Upgrade ID | Effect per Tier | Max Total |
|------------|-----------------|-----------|
| `meta_might` | +2% damage | +10% |
| `meta_vitality` | +3% max HP | +15% |
| `meta_swift` | +2% move speed | +10% |
| `meta_magnet` | +3% pickup radius | +15% |
| `meta_luck` | +2 luck | +10 |
| `meta_armor` | +2 armor | +10 |
| `meta_reroll` (future) | +1 reroll/run | +1 |

### Cost Table

```
cost(tier) = floor(100 × 1.55^tier)
```

| Tier | Cost | Cumulative |
|------|------|------------|
| 1 | 100 | 100 |
| 2 | 155 | 255 |
| 3 | 240 | 495 |
| 4 | 372 | 867 |
| 5 | 576 | 1,443 |

Full meta completion ~15,000 Glory (~12-20 runs).

---

## Content Unlocks

Purchased with Glory **or** achievement gate.

| Unlock | Cost | Requirement |
|--------|------|-------------|
| Weapon: Chakram | 500 | Win once OR 500 kills total |
| Weapon: Miasma | 500 | Survive 15 min |
| Passive: Toxic Vial | 400 | 10 runs |
| Character: Berserker (future) | 2000 | 5 victories |

Default unlocked: Wanderer, 4 starter weapons, 6 passives.

---

## Unlock Pool Expansion

When weapon unlocked → added to level-up pool weight table.

Locked weapons **never appear** in run.

---

## Anti-Degeneracy Rules

1. Meta damage total capped +10%
2. No meta CDR / extra weapons
3. No pay-to-win (no IAP power v1)
4. Nightmare gives more glory — skill rewarded

---

## Meta UI Flow

Main Menu → **Glory Forge**:

- Tabs: Upgrades | Unlocks | Statistics
- Preview stat totals before run
- "Next goal" widget: cheapest meaningful purchase

---

## Edge Cases

| Case | Resolution |
|------|------------|
| Purchase with exact Glory | Allow |
| Refund | Not allowed v1 |
| Save corrupt | Reset meta with backup prompt |
| Unlock weapon mid-run | Next run only |

---

## Progression Pacing Targets

| Runs Completed | Expected Meta State |
|----------------|---------------------|
| 1 | ~800 Glory, 1 tier purchased |
| 5 | 2-3 weapons unlocked, several tier 2s |
| 10 | Near full tier 3 on favorites |
| 20 | Most content unlocked |

---

## Future Expansion

- Prestige: reset meta for cosmetic badge + shard
- Season pass cosmetics only
- Account cloud sync
- Leaderboard segregation by meta tier (optional)

---

## Implementation Notes

```typescript
interface MetaSave {
  glory: number;
  totalGloryEarned: number;
  upgrades: Record<string, number>; // tier 0-5
  unlocks: string[];
  statistics: LifetimeStats;
  achievements: Record<string, boolean>;
  version: number;
}

function applyMetaToPlayer(player: Player, meta: MetaSave): StatBlock {
  // Apply tier bonuses at run start
}
```

---

*End of Meta Progression*
