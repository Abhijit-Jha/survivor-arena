# Survivor Arena — Chest Systems

**Version:** 1.0.0

---

## Purpose

Define chest drops, types, open animation, loot tables, and spawn triggers.

---

## Player Experience Goals

- Chest drops feel like jackpot moments amid chaos
- Opening is quick but satisfying (anticipation + reveal)
- Loot always useful (no "dead" chests)
- Boss chests feel bigger than random drops

---

## Implementation Goals

- Chest entities pooled (max 20 on ground)
- Loot table roller integrated with `RewardSystems`
- Auto-pickup open when player within 48px after 300ms delay OR walk over

---

## Chest Types

| Type ID | Visual | Drop Source | Open Time |
|---------|--------|-------------|-------------|
| `chest_wooden` | Brown small | Elite kills, mini-boss | 400ms |
| `chest_gold` | Gold medium | Main boss, 10 min milestone | 600ms |
| `chest_legendary` | Purple large | Hydra, achievement | 900ms |

---

## Spawn Triggers

| Trigger | Chest Type | Chance |
|---------|------------|--------|
| Elite kill | Wooden | 15% |
| Mini-boss (6:00) | Wooden | 100% guaranteed |
| Main boss | Gold | 100% |
| Second boss | Gold + Legendary roll 30% | — |
| Random drop | Wooden | 0.05% per fodder kill |
| Minute 12 milestone | Wooden | 100% once |

Max chests on ground: 5 — oldest auto-opens if exceeded.

---

## Spawn Position

```
offset from kill position 40-80px away from player direction
validate not inside enemy cluster
```

---

## Open Sequence

```
1. Player enters radius 48px OR manual overlap
2. Chest bounce animation 2×
3. Lid pop particle burst
4. Roll loot table
5. Spawn rewards (gems, gold burst VFX)
6. Play tier SFX
7. Recycle chest entity
```

During open: player can move; chest opens in place.

---

## Loot Tables

### Wooden (`loot_wooden`)

| Reward | Weight | Amount |
|--------|--------|--------|
| Gold | 100 | 10-30 |
| XP bonus | 80 | 15-40 XP decomposed gems |
| Health orb (future) | 20 | heal 20% |
| Stat orb (future) | 10 | random stat boost |

### Gold (`loot_gold`)

| Reward | Weight | Amount |
|--------|--------|--------|
| Gold | 100 | 50-100 |
| XP bonus | 100 | 50-100 XP |
| Upgrade reroll token (future) | 30 | 1 |

### Legendary (`loot_legendary`)

| Reward | Weight | Amount |
|--------|--------|--------|
| Gold | 100 | 150-300 |
| XP bonus | 100 | 100-200 XP |
| Guaranteed rare stat upgrade | 50 | instant apply next level |
| Evolution boost (future) | 10 | -1 evolution requirement |

---

## Drop Rate Philosophy

- ~2-4 wooden chests per normal run from elites
- 2 guaranteed gold from bosses
- Legendary 0-1 per run average

---

## Edge Cases

| Case | Resolution |
|------|------------|
| Open during level-up | Queue chest open after pick |
| Player dies near chest | Chest despawns at run end |
| Full inventory (future) | Gold/XP still apply |
| Simultaneous chests | Open closest first |

---

## Future Expansion

- Cursed chests (risk/reward)
- Key items for locked chests
- Co-op: shared loot split

---

## Implementation Notes

```typescript
class ChestSystem {
  open(chest: Chest) {
    const loot = LootRoller.roll(chest.lootTableId, runSeed + chest.id);
    RewardSystem.grant(loot);
    this.vfx.playChestOpen(chest.type);
  }
}
```

---

*End of Chest Systems*
