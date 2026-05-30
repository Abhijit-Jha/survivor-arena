# Survivor Arena — Reward Systems

**Version:** 1.0.0

---

## Purpose

Unified reward granting: in-run (gold, XP, items) and post-run (Glory, unlocks), orchestration layer above chests/kills/bosses.

---

## Player Experience Goals

- Rewards feel generous at milestone moments
- Post-run breakdown transparent ("where did my Glory come from?")
- No reward feels like bug (always labeled + VFX)

---

## Implementation Goals

- `RewardService.grant(RewardBundle)`
- Idempotent grant IDs for replay/debug
- Event bus: `REWARD_GRANTED`

---

## Reward Types

```typescript
type RewardType = 'xp' | 'gold' | 'glory' | 'unlock' | 'achievement' | 'stat_boost' | 'heal';

interface Reward {
  type: RewardType;
  amount?: number;
  itemId?: string;
  source: RewardSource;
}

interface RewardBundle {
  rewards: Reward[];
  source: RewardSource;
  displayPriority: number;
}
```

---

## In-Run Grants

| Source | Typical Bundle |
|--------|----------------|
| Kill | XP gems (via XP system) |
| Chest | Gold + XP |
| Boss | XP bomb + Glory tracked for end |
| Level-up | Upgrade (not via RewardService) |
| Milestone | Wooden chest spawn |

### Gold Grant

```
player.gold += amount
emit floating +N gold text (yellow)
```

---

## Post-Run Grant Flow

```
Run ends → Calculate bundle → Animate sequentially → Persist meta
```

### Glory Breakdown UI

```
Time survived:     +140  (840s / 6)
Kills:             +1000 (2000 × 0.5)
Level reached:   +96   (32 × 3)
Bosses defeated: +100
Victory bonus:     +500
Difficulty (×1.0): ×1.0
─────────────────
Total Glory:       1836
```

---

## Unlock Grants

When achievement or glory purchase unlocks:

```
Reward { type: 'unlock', itemId: 'w_chakram' }
→ MetaStore.addUnlock
→ Show unlock modal with weapon preview
```

---

## Reward Priority Queue

When multiple rewards same frame:

1. Evolution
2. Level-up
3. Boss death
4. Chest
5. Achievement

Prevents UI collision.

---

## Edge Cases

| Case | Resolution |
|------|------------|
| Duplicate unlock grant | Ignore second |
| Glory overflow | Cap at 999,999,999 |
| Negative gold | Floor at 0 |
| Reward during death anim | Queue for results screen |

---

## Formulas

See `META_PROGRESSION.md` for Glory.

In-run gold value score:

```
runGoldScore = goldCollected (statistics only v1)
```

---

## Future Expansion

- Daily login rewards
- Battle pass tiers (cosmetic)
- Friend referral (cosmetic)

---

## Implementation Notes

```typescript
class RewardService {
  grant(bundle: RewardBundle) {
    for (const r of bundle.rewards) {
      switch (r.type) {
        case 'glory': this.meta.addGlory(r.amount!); break;
        case 'gold': this.run.addGold(r.amount!); break;
        // ...
      }
    }
    this.eventBus.emit('REWARD_GRANTED', bundle);
  }
}
```

---

*End of Reward Systems*
