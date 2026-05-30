# Survivor Arena — Upgrade Systems

**Version:** 1.0.0

---

## Purpose

Define level-up upgrade choices: weapons, passives, stat boosts, rarity, weighting, bans, and synergy rules.

---

## Player Experience Goals

- Every choice feels meaningful (no "trap" picks early)
- Synergies reward game knowledge without wiki requirement
- Full build at 6 weapons + 6 passives feels cohesive
- Occasional "god roll" triple synergy offer excitement

---

## Implementation Goals

- `UpgradeRoller` service with seed support
- JSON-defined upgrade catalog
- Weight modifiers from luck, missing slots, build tags
- UI presents exactly 3 options per level

---

## Upgrade Categories

| Category | Max Slots | On Duplicate |
|----------|-----------|--------------|
| New Weapon | 6 weapons | Upgrade existing weapon level |
| Passive Item | 6 passives | Upgrade passive level (max 5) |
| Stat Boost | Unlimited | Stacks with soft caps |
| Evolution | Replaces weapon | One-time per weapon |
| Reroll (future shrine) | — | Spend gold |

---

## Level-Up Offer Flow

```
Player levels up
  → Pause/slow-mo
  → Roll 3 options from UpgradeRoller.roll(level, buildState)
  → Present UI cards
  → Player picks 1
  → Apply immediately
  → Resume + fodder pack
```

Roll uses run seed + level index for reproducibility:

```
rng = seededRandom(runSeed + level × 7919)
```

---

## Upgrade Pool Structure

```typescript
interface UpgradeDefinition {
  id: string;
  name: string;
  description: string;
  category: 'weapon' | 'passive' | 'stat' | 'evolution';
  weaponId?: string;
  passiveId?: string;
  statModifiers?: StatModifier[];
  rarity: 'common' | 'uncommon' | 'rare' | 'legendary';
  baseWeight: number;
  tags: string[];
  requirements?: UpgradeRequirement;
  maxLevel?: number;
}
```

---

## Rarity Weights (Base)

| Rarity | Weight | Color |
|--------|--------|-------|
| Common | 700 | White |
| Uncommon | 220 | Green |
| Rare | 65 | Blue |
| Legendary | 15 | Gold |

Luck modifier:

```
effectiveWeight = baseWeight × (1 + luck × 0.01) for rare+
```

---

## Stat Upgrade Catalog (Launch)

| ID | Name | Effect | Rarity | Max Stack |
|----|------|--------|--------|-----------|
| `u_might` | Might | +8% damage | common | ∞ |
| `u_armor` | Armor | +3 armor | common | ∞ |
| `u_haste` | Haste | +5% CDR | uncommon | 10 |
| `u_vitality` | Vitality | +15 max HP + heal 15 | common | ∞ |
| `u_magnet` | Magnet | +12% pickup radius | common | 8 |
| `u_swift` | Swiftness | +7% move speed | uncommon | 6 |
| `u_crit` | Precision | +5% crit chance | rare | 5 |
| `u_critdmg` | Brutality | +15% crit damage | rare | 5 |
| `u_area` | Amplify | +10% area | uncommon | 8 |
| `u_amount` | Multishot | +1 projectile (global) | legendary | 3 |
| `u_revive` | Second Wind | +1 revive | legendary | 1 |
| `u_chain` | Conductivity | +1 chain jump (lightning weapons) | rare | 3 |

---

## Passive Item Catalog (Launch — 12)

| ID | Name | Effect | Max Lv |
|----|------|--------|--------|
| `p_spinach` | Spinach | +10% damage per lv | 5 |
| `p_wings` | Wings | +8% move per lv | 5 |
| `p_armor_plate` | Plate | +5 armor per lv | 5 |
| `p_empty_tome` | Empty Tome | +8% CDR per lv | 5 |
| `p_candelabra` | Candelabra | +10% area per lv | 5 |
| `p_bracer` | Bracer | +1 projectile every 2 lv | 5 |
| `p_mask` | Mask | +5% crit per lv | 5 |
| `p_blade_master` | Blade Master | Orbit speed +20%, +1 blade lv3 | 5 |
| `p_conductive` | Conductive | Lightning chain +1 | 3 |
| `p_toxic` | Toxic Vial | Poison DPS +20% | 5 |
| `p_holy` | Holy Relic | Holy damage +15% | 5 |
| `p_luck` | Clover | +8 luck per lv | 5 |

Passive level scaling:

```
effect = baseEffect × level × 0.85^(level-1) // mild diminishing
```

---

## Weight Modifiers

| Condition | Modifier |
|-----------|----------|
| Empty weapon slot | ×2.5 for new weapons |
| Weapon not maxed | ×1.8 for that weapon upgrade |
| 6 weapons full | ×0 for new weapons |
| Evolution eligible | Force 1 slot 25% chance |
| Tag synergy active | ×1.4 for matching tag upgrades |
| Already 3 copies same stat | ×0.5 for that stat |

---

## Ban Rules

Never offer:

- 6th duplicate weapon if all 6 slots filled with unique Lv8
- Evolution without requirements
- `u_revive` if already have revive
- Locked content (meta)

---

## Upgrade Card UI Data

Each card shows:

- Name, rarity border, icon
- Description with computed values (`+8% → currently +24%`)
- Tags (fire, lightning) as chips
- NEW / LEVEL UP / EVO badges

---

## Edge Cases

| Case | Resolution |
|------|------------|
| Roll yields <3 valid | Fill with stat upgrades |
| All weights zero | Fallback `u_might` ×3 |
| Pick during disconnect | N/A web |
| Same upgrade 3 times | Allowed if valid |
| Evolution declined | Blacklist 3 levels |

---

## Synergy Examples

| Build | Key Pick Order |
|-------|----------------|
| Fire build | Ember Aura → Amplify → Candelabra → Inferno evo |
| Lightning | Arc Bolt → Conductive → Chain upgrades → evo |
| Tank | Plate → Vitality → Armor stat → Revive |

Documented in `config/buildArchetypes.json` for QA reference.

---

## Future Expansion

- Banish system (remove from pool)
- Reroll gold cost shrines
- Curse upgrades (power + downside)
- Multiplayer: shared vote on upgrade

---

## Implementation Notes

```typescript
class UpgradeRoller {
  roll(ctx: RollContext): UpgradeDefinition[] {
    const pool = this.buildWeightedPool(ctx);
    const picks: UpgradeDefinition[] = [];
    for (let i = 0; i < 3; i++) {
      const pick = weightedRandom(pool, ctx.rng);
      picks.push(pick);
      pool.remove(pick); // no duplicate options same screen
    }
    return picks;
  }
}
```

---

*End of Upgrade Systems*
