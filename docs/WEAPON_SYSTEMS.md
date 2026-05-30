# Survivor Arena — Weapon Systems

**Version:** 1.0.0

---

## Purpose

Define all player weapons: behavior, cooldowns, leveling, evolutions, targeting, and synergy hooks.

---

## Player Experience Goals

- Weapons fire automatically — player focuses on movement
- Each weapon has distinct visual identity and rhythm
- Leveling weapons feels like meaningful power spikes
- Evolutions are build-defining "jackpot" moments

---

## Implementation Goals

- Data-driven weapon definitions in JSON
- `WeaponController` manages cooldowns per weapon instance
- Modular `WeaponBehavior` strategy pattern
- Max 6 weapons; evolutions replace base weapon entry

---

## Weapon Architecture

```typescript
interface WeaponDefinition {
  id: string;
  name: string;
  description: string;
  category: 'orbit' | 'projectile' | 'aura' | 'ground' | 'melee' | 'boomerang';
  baseDamage: number;
  baseCooldownMs: number;
  hitIntervalMs?: number;
  projectileCount: number;
  area: number; // radius or cone degrees depending on type
  durationMs?: number;
  evolution?: EvolutionDefinition;
  levelBonuses: LevelBonus[]; // per level 2-8
  tags: string[]; // 'fire', 'physical', 'chain'
}

interface WeaponInstance {
  defId: string;
  level: number;
  cooldownTimer: number;
  evolved: boolean;
}
```

---

## Global Weapon Rules

| Rule | Value |
|------|-------|
| Max weapons | 6 |
| Max level pre-evolution | 8 |
| Evolution level requirement | 8 |
| Duplicate weapon pick | Upgrades existing if level < 8 |
| Full slots + new weapon offered | Reroll pool to upgrades only |
| Cooldown reduction applies | Yes, per weapon individually |
| CDR formula | `effectiveCd = baseCd × (1 - cdr)` |

---

## Launch Weapon Roster

### 1. Circling Blades (`w_blade_orbit`)

| Stat | Lv1 | Lv8 |
|------|-----|-----|
| Damage | 12 | 22 |
| Cooldown | N/A (always active) | — |
| Blades | 1 | 4 |
| Orbit radius | 48 px | 72 px |
| Orbit speed | 180°/s | 240°/s |
| Hit interval | 250 ms | 200 ms |

**Behavior:** Blades orbit player; circle hitbox r=12 each.

**Evolution — Storm Guillotine:** 6 blades, r=96, pull enemies inward slightly (20 px/s).

**Evolution req:** Lv8 + passive `p_blade_master` + 200 kills.

---

### 2. Arc Bolt (`w_magic_bolt`)

| Stat | Lv1 | Lv8 |
|------|-----|-----|
| Damage | 18 | 35 |
| Cooldown | 1200 ms | 800 ms |
| Projectiles | 1 | 3 |
| Speed | 450 px/s | 550 px/s |
| Targeting | Nearest enemy | Nearest |

**Behavior:** Fires toward nearest enemy in 600px range; if none, fires last move direction.

**Evolution — Chain Lightning:** On hit, chains to 4 enemies within 150px, 70% damage per jump.

**Evolution req:** Lv8 + upgrade `u_chain` ×2 OR passive `p_conductive`.

---

### 3. Ember Aura (`w_fire_ring`)

| Stat | Lv1 | Lv8 |
|------|-----|-----|
| DPS | 8 | 28 |
| Radius | 40 px | 85 px |
| Tick rate | 500 ms | 400 ms |
| Type | fire | fire |

**Behavior:** Constant aura; damage via hit interval.

**Evolution — Inferno Halo:** Radius 120, applies burn 10 DPS, orange ring VFX pulsing.

---

### 4. Slash Wave (`w_slash_wave`)

| Stat | Lv1 | Lv8 |
|------|-----|-----|
| Damage | 25 | 55 |
| Cooldown | 1500 ms | 900 ms |
| Cone angle | 90° | 120° |
| Range | 120 px | 200 px |

**Behavior:** Melee cone in facing direction (move direction).

**Evolution — Blood Crescent:** Full 360° ring, 80% damage.

---

### 5. Bone Shards (`w_bone_shard`)

| Stat | Lv1 | Lv8 |
|------|-----|-----|
| Damage | 10 | 22 |
| Cooldown | 900 ms | 600 ms |
| Shards | 3 | 8 |
| Spread | 30° | 60° |

**Behavior:** Scatter projectiles; pierce 1.

**Evolution — Grave Burst:** Shards explode on hit (40 px, 50% damage).

---

### 6. Sanctified Pool (`w_holy_water`)

| Stat | Lv1 | Lv8 |
|------|-----|-----|
| Damage/tick | 6 | 18 |
| Cooldown | 2000 ms | 1200 ms |
| Pool radius | 50 px | 90 px |
| Duration | 3000 ms | 5000 ms |
| Max pools | 2 | 4 |

**Behavior:** Drops ground zone at random enemy within 400px.

**Evolution — Consecrated Sea:** Pools merge, slow enemies 20%.

---

### 7. Returning Disk (`w_chakram`)

| Stat | Lv1 | Lv8 |
|------|-----|-----|
| Damage | 20 | 42 |
| Cooldown | 1400 ms | 900 ms |
| Range | 200 px out/back | 320 px |
| Pierce | 999 | 999 |

**Behavior:** Travels out, returns; hits both directions.

**Evolution — Void Slicer:** Leaves damaging trail (30 DPS, 2s).

---

### 8. Miasma (`w_poison_cloud`)

| Stat | Lv1 | Lv8 |
|------|-----|-----|
| DPS | 5 | 20 |
| Cooldown | 1100 ms | 700 ms |
| Cloud size | 60 px | 110 px |
| Duration | 4000 ms | 6000 ms |

**Behavior:** Spawns cloud on nearest enemy death OR every cooldown at random enemy.

**Evolution — Plague Fog:** Clouds spread on enemy death within 80px.

---

## Level Bonus Pattern (Generic)

Per level beyond 1:

```
damage += baseDamage × 0.12
cooldown -= baseCooldown × 0.04 (min 60% of base)
area += baseArea × 0.08
projectileCount += 1 at levels 3, 5, 7 (if applicable)
```

---

## Targeting Priority

When weapon needs target:

1. Nearest enemy within range
2. If tie: highest HP
3. If no enemy: use `lastMoveDirection` or random

Bosses weighted: if boss within range, 70% chance preferred for single-target weapons.

---

## Evolution System

### Evolution Trigger Flow

```
Weapon reaches Lv8
  AND evolution requirements met
  AND evolution not yet offered:
    Next level-up includes "Evolve [Weapon]?" as option (replaces 1 slot)
  On pick:
    Replace weapon def with evolution def
    Set evolved = true
    Reset level display to "EVO" (internal level 8+)
    Play 2s evolution cinematic (slow-mo)
```

### Evolution Power Budget

Evolution ≈ **2.5×** effective DPS of Lv8 base weapon.

---

## Weapon Synergies (Tag-Based)

| Tag Combo | Bonus |
|-----------|-------|
| fire + fire | +10% burn duration |
| poison + physical | +5% damage to poisoned |
| lightning + chain | +1 chain jump |
| holy + undead enemy | +25% damage |

Synergies in `config/synergies.json`.

---

## Upgrade Pool Integration

New weapon appears in level-up pool if:

- Player has < 6 weapons
- Weapon unlocked in meta
- Weight: `baseWeight × (6 - currentWeapons)` — encourages filling slots early

---

## Edge Cases

| Case | Resolution |
|------|------------|
| All enemies out of range | Weapon fires in move direction |
| Evolution offered but declined | Won't re-offer for 3 levels |
| 6 weapons all Lv8 | Pool = stat upgrades + passives only |
| Weapon damage 0 bug | Floor 1 damage |
| Cooldown at 0 | Min 100ms |
| Player evolves during boss | Evolution VFX queued after boss intro |

---

## Scaling Logic

Weapon DPS scales with:

- Level (12%/level damage)
- Player `damageMult`, `areaMult`, `cdr`, `projectileCount`
- Evolution multiplier

Does NOT scale with run minute automatically.

---

## Future Expansion

- Weapon fusion (2 weapons → hybrid)
- Manual aim mode toggle
- Legendary weapons (single slot)
- Weapon skins via meta
- Active ability weapons (cooldown button) — breaks design unless optional

---

## Implementation Notes

```typescript
class WeaponSystem {
  weapons: WeaponInstance[] = [];
  
  update(dt: number) {
    for (const w of this.weapons) {
      w.cooldownTimer -= dt;
      if (w.cooldownTimer <= 0) {
        this.fire(w);
        w.cooldownTimer = this.getEffectiveCooldown(w);
      }
    }
  }
  
  fire(w: WeaponInstance) {
    const def = getDef(w.defId);
    const behavior = BehaviorRegistry.get(def.category);
    behavior.execute(this.context, w, def);
  }
}
```

---

## DPS Reference Table (Single Weapon, No Passives)

| Weapon | Lv1 DPS | Lv8 DPS | Evo DPS |
|--------|---------|---------|---------|
| Circling Blades | 24 | 88 | 220 |
| Arc Bolt | 15 | 98 | 245 |
| Ember Aura | 16 | 70 | 175 |
| Slash Wave | 17 | 61 | 152 |
| Bone Shards | 33 | 147 | 368 |
| Sanctified Pool | 12 | 45 | 112 |
| Chakram | 29 | 93 | 232 |
| Miasma | 5 | 29 | 72 |

---

*End of Weapon Systems*
