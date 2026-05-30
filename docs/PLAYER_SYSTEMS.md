# Survivor Arena — Player Systems

**Version:** 1.0.0

---

## Purpose

Define the player entity: stats, modifiers, damage intake, death, invulnerability frames, and stat aggregation from upgrades/passives/meta.

---

## Player Experience Goals

- Feel responsive and always in control of movement
- Clearly understand when taking damage and why
- Experience visible power growth via stat changes and HUD
- Near-death moments create tension without feeling unfair

---

## Implementation Goals

- Single `PlayerEntity` class in Phaser with Zustand mirror for UI
- All stats computed from `StatBlock` with additive/multiplicative layers
- Damage pipeline deterministic for replay/debug
- Support stat snapshots for run statistics

---

## Base Character: The Wanderer

| Stat ID | Display Name | Base | Min | Max (Soft/Hard) |
|---------|--------------|------|-----|-----------------|
| `maxHp` | Max HP | 100 | 20 | 500 / 999 |
| `hpRegen` | HP Regen/s | 0 | 0 | 20 / 50 |
| `moveSpeed` | Move Speed | 180 | 50 | 350 / 450 |
| `armor` | Armor | 0 | 0 | 75 / 100 |
| `pickupRadius` | Pickup Range | 64 | 32 | 200 / 256 |
| `luck` | Luck | 0 | 0 | 50 / 100 |
| `critChance` | Crit Chance | 0.05 | 0 | 0.75 / 1.0 |
| `critDamage` | Crit Damage | 1.50 | 1.0 | 4.0 / 6.0 |
| `damageMult` | Might | 1.0 | 0.5 | 3.0 / 5.0 |
| `cooldownReduction` | Cooldown Red. | 0 | 0 | 0.50 / 0.80 |
| `projectileSpeedMult` | Proj Speed | 1.0 | 0.5 | 2.5 / 3.0 |
| `areaMult` | Area | 1.0 | 0.5 | 2.5 / 3.0 |
| `durationMult` | Duration | 1.0 | 0.5 | 2.5 / 3.0 |
| `projectileCount` | Amount | 0 | 0 | 8 / 12 |
| `knockbackResist` | Knockback Res. | 0 | 0 | 1.0 | 
| `revive` | Revives | 0 | 0 | 1 / 1 |

---

## Stat Aggregation Formula

Stats use **layered modifiers**:

```
finalStat = ((base + Σ flatAdd) × (1 + Σ percentAdd)) × Π multipliers
```

Then apply soft cap:

```
softCap(stat, cap, excessFactor) = min(stat, cap + (stat - cap) × excessFactor)
```

| Stat | Soft Cap | Excess Factor |
|------|----------|---------------|
| `cooldownReduction` | 0.50 | 0.25 |
| `critChance` | 0.60 | 0.20 |
| `pickupRadius` | 180 | 0.30 |
| `moveSpeed` | 320 | 0.40 |

### Example: Damage Mult

```
Base damageMult = 1.0
Upgrade +15% → percentAdd += 0.15
Passive "Berserker" ×1.1 → multipliers *= 1.1
Meta +3% → percentAdd += 0.03

final = (1.0 × (1 + 0.15 + 0.03)) × 1.1 = 1.2838
```

---

## HP & Damage Intake

### Incoming Damage Formula

```
rawDamage = enemy.contactDamage × difficultyMult × enrageMult
mitigated = rawDamage × (100 / (100 + armor))
finalDamage = max(1, floor(mitigated - flatBlock))
```

- `flatBlock`: from shields (future), default 0
- Minimum 1 damage per hit (prevents immunity)

### Contact Damage Cooldown

Same enemy cannot damage player more than once per **500ms** (unless enemy is Elite/Boss — 350ms).

```typescript
interface ContactCooldownEntry {
  enemyId: string;
  lastHitMs: number;
}
```

### i-Frames (Invulnerability)

| Trigger | Duration |
|---------|----------|
| After taking hit | 800 ms |
| After level-up | 500 ms |
| After boss phase change | 1000 ms |
| On run start | 2000 ms |

During i-frames: player sprite flashes 50% opacity at 10Hz.

---

## HP Regeneration

```
healPerTick = hpRegen × deltaSec
hp = min(maxHp, hp + healPerTick)
```

Regen ticks every frame; UI updates at 10Hz to reduce flicker.

---

## Death System

### Death Trigger

```typescript
if (player.hp <= 0 && !player.isDying) {
  player.isDying = true;
  runStateMachine.transition(DEFEAT);
}
```

### Death Sequence

| Time | Action |
|------|--------|
| 0 ms | HP locked at 0, input disabled |
| 0 ms | Death particle burst (24 particles) |
| 0–500 ms | Slow-mo timeScale 0.3 → 0 |
| 500 ms | Screen fade 20% red |
| 1500 ms | Show death UI |

### Revive (Future / Rare Upgrade)

- `revive` stat = 1: on death, restore 50% HP, clear i-frame, 3s invuln, consume revive

---

## Collision Body

| Property | Value |
|----------|-------|
| Hitbox shape | Circle |
| Radius | 14 px |
| Display sprite | 32×32 px |
| Offset | Center |

**Design note:** Hitbox smaller than sprite for fairness.

---

## Player State Machine

```typescript
enum PlayerState {
  IDLE = 'idle',       // not used — always moving possible
  MOVING = 'moving',
  HURT = 'hurt',       // brief knockback optional
  LEVELING = 'leveling',
  DYING = 'dying',
  INVULN = 'invuln',
}
```

---

## Knockback (Optional v1.1)

When hit by Elite/Boss:

```
knockbackVelocity = directionAwayFromEnemy × knockbackForce
knockbackForce = enemy.knockback × (1 - knockbackResist)
Duration: 150ms, does not cancel player input (additive)
```

v1.0: **Disabled** — movement-only dodge meta.

---

## Pickup Interaction

Player collects via `pickupRadius`:

```
for each pickup in range:
  if distance(player, pickup) <= pickupRadius:
    magnetize(pickup, speed = 400 + distance × 2)
```

See `XP_SYSTEMS.md`.

---

## Visual Representation

| Element | Spec |
|---------|------|
| Body | Humanoid silhouette, blue cloak |
| Shadow | Ellipse 24×12, 40% black |
| Hit flash | White tint 100ms |
| Low HP | Pulse red vignette when HP < 25% |

---

## Meta Stat Application

At run start:

```
runStat = baseStat × (1 + metaBonusPercent)
```

Meta bonuses capped — see `META_PROGRESSION.md`:

| Stat | Max Meta Bonus |
|------|----------------|
| maxHp | +20% |
| damageMult | +15% |
| moveSpeed | +10% |
| pickupRadius | +15% |
| luck | +10 flat |

---

## Edge Cases

| Case | Resolution |
|------|------------|
| HP regen + maxHp upgrade mid-frame | Recalc max; if HP > max, clamp |
| Damage during level-up pause | Ignored (invuln) |
| Overflow negative HP | Clamp to 0, trigger death once |
| Multiple hits same frame | Process sequentially; i-frames after first |
| Armor reduction 100+ | Formula asymptotes; never 0 damage from armor alone if raw ≥1 |

---

## Scaling Logic (Per Run Minute)

Player power primarily from levels/weapons, not innate scaling.

Optional **desperation buff** (Hard+):

```
if hpPercent < 0.15: damageMult × 1.10 (hidden)
```

---

## Future Expansion

- Multiple characters with unique passives
- Shield bar (second resource)
- Dash ability (cooldown stat)
- Status effects on player (slow, poison)
- Co-op: revive ally channel 3s

---

## Implementation Notes

```typescript
// stores/playerStore.ts
interface PlayerStore {
  hp: number;
  maxHp: number;
  stats: StatBlock;
  statModifiers: Modifier[];
  state: PlayerState;
  iFrameUntilMs: number;
  
  recalculateStats: () => void;
  takeDamage: (amount: number, source: DamageSource) => void;
  heal: (amount: number) => void;
}
```

```typescript
// game/entities/Player.ts
class Player extends Phaser.Physics.Arcade.Sprite {
  statBlock: StatBlock;
  
  preUpdate(time: number, delta: number) {
    this.processRegen(delta);
    this.updateIFframes(time);
    this.handleMovement(delta);
  }
}
```

---

## Balancing Reference Table

| Minute | Expected Max HP | Expected Armor | Expected Move |
|--------|-----------------|----------------|---------------|
| 0 | 100 | 0 | 180 |
| 5 | 130–160 | 5–15 | 200–220 |
| 10 | 180–250 | 15–30 | 210–240 |
| 15 | 250–350 | 25–45 | 220–260 |
| 20 | 300–450 | 30–60 | 230–280 |

---

*End of Player Systems*
