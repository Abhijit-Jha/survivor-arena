# Survivor Arena — Combat Systems

**Version:** 1.0.0

---

## Purpose

Define damage dealing, damage receiving, hit detection, crits, on-hit effects, damage numbers, and combat event pipeline.

---

## Player Experience Goals

- Every hit feels impactful via feedback channels
- Player understands damage sources (color-coded numbers)
- Crits feel exciting but not RNG-frustrating early
- Overwhelming late-game DPS readable via throttled VFX

---

## Implementation Goals

- Unified `CombatEvent` bus for all damage
- Spatial hash collision for scalability
- Object pooling for damage numbers
- Deterministic damage calculation given seed

---

## Combat Pipeline

```mermaid
sequenceDiagram
    participant W as Weapon
    participant C as CombatSystem
    participant E as Enemy
    participant V as VFX
    participant X as XP System
    
    W->>C: proposeHit(target, damageSpec)
    C->>C: roll crit, calc final damage
    C->>E: applyDamage(finalDamage)
    E->>C: onDeath?
    C->>V: spawnHitFeedback
    C->>X: spawnXpGems
```

---

## Damage Types

| Type | Color | Interacts With |
|------|-------|----------------|
| `physical` | White | Armor |
| `fire` | Orange | Fire resist |
| `lightning` | Cyan | Lightning resist |
| `poison` | Green | Poison resist (DoT bypass 50% armor) |
| `holy` | Gold | Undead bonus ×1.25 |

v1.0: Most enemies 0 resist; elites/bosses may have 15–30% specific resist.

---

## Outgoing Damage Formula (Player → Enemy)

```
base = weapon.damage × weapon.levelScaling(level)
scaled = base × player.damageMult × areaMultApplicable
critRoll = random() < player.critChance
critMult = critRoll ? player.critDamage : 1.0
typeMod = 1 - enemy.resist[damageType]
mitigated = scaled × critMult × typeMod
final = floor(mitigated × (100 / (100 + enemy.armor)))
minimum = 1
```

### Weapon Level Scaling

```
levelScaling(level) = 1 + (level - 1) × 0.12
```

| Weapon Lv | Mult |
|-----------|------|
| 1 | 1.00 |
| 4 | 1.36 |
| 8 | 1.84 |

---

## Incoming Damage Formula (Enemy → Player)

See `PLAYER_SYSTEMS.md`:

```
final = max(1, floor(raw × (100/(100+armor))))
```

---

## Hit Detection Methods

| Method | Used By | Performance |
|--------|---------|-------------|
| Circle overlap | Orbit weapons, player hit | O(n) with spatial hash |
| Arc sector | Slash Wave | O(k) enemies in arc |
| Line raycast | Projectiles | O(1) per projectile |
| Ground zone | AoE pools | Zone registry |

### Spatial Hash

```
cellSize = 64
hash(x,y) = (floor(x/cellSize), floor(y/cellSize))
```

Rebuild enemy hash every frame before weapon tick.

---

## Hit Cooldown (Same Target)

Prevent machine-gun ticks from aura weapons:

```
weaponHitCooldown[targetId] = now + weapon.hitInterval
Default hitInterval: 200ms (auras), 0ms (projectiles per hit)
```

---

## Critical Hits

| Parameter | Base | Cap |
|-----------|------|-----|
| critChance | 5% | 75% soft |
| critDamage | 150% | 400% soft |

### Crit Feedback

- 150% scale pop on damage number
- Extra particle burst (4 particles)
- Pitch +2 semitones on hit SFX

### Pseudo-Random Distribution (Optional)

```
if crits below expected over last 20 hits: +2% crit temporarily
```

Disabled v1.0; enable if playtests show droughts.

---

## On-Hit Effects

| Effect | Trigger Chance | Duration |
|--------|----------------|----------|
| Burn | 15% on fire damage | 3s, 5 DPS |
| Poison | 20% on poison | 4s, 3 DPS stack max 3 |
| Slow | 10% on ice (future) | 2s, -30% speed |
| Stun | Boss immune | 0.5s |

DoT formula:

```
dotDamagePerSec = baseDot × player.damageMult × 0.5
tickInterval = 500ms
```

---

## Damage Numbers

| Property | Value |
|----------|-------|
| Pool size | 80 |
| Lifetime | 600 ms |
| Float speed | 40 px/s upward |
| Merge threshold | Same frame + same target + <5 damage diff → merge |

### Display Rules

- Normal: white, 14px
- Crit: yellow, 18px, "!"
- Overkill: gray if damage > 2× remaining HP
- Player damage taken: red, screen edge flash

Throttle: Max 30 damage numbers on screen; excess skipped (damage still applies).

---

## Kill Confirmation

```
if enemy.hp <= 0:
  emit CombatEvent.KILL
  increment killCounter
  spawn death VFX
  spawn XP gems
  roll chest (see CHEST_SYSTEMS.md)
  weapon.onKill hooks (e.g., explosion passives)
```

---

## Combat Statistics (Run)

Tracked per run:

- `damageDealt` by weapon ID
- `damageTaken` by enemy type
- `kills` by enemy type
- `critCount`, `critDamageTotal`
- `overkillDamage`

---

## Edge Cases

| Case | Resolution |
|------|------------|
| Enemy dies mid multi-hit | Overkill damage still counts for stats |
| Player dies same frame as enemy | Enemy death processed first if player HP hits 0 after |
| Friendly fire | N/A v1 |
| Zero damage weapon | Minimum 1 if hit connects |
| Invuln enemy | Hit registers VFX but 0 damage |
| Simultaneous AoE on 500 enemies | Batch process max 100 deaths/frame; queue rest |

### Death Batch Processing

```typescript
const MAX_DEATHS_PER_FRAME = 100;
deathQueue.processUpTo(MAX_DEATHS_PER_FRAME);
```

Prevents frame spike when screen-clear proc triggers.

---

## Scaling Logic

### Enemy HP vs Minute

```
enemyHp = baseHp × (1 + 0.08 × runMinute) × threatMult × difficultyMult
```

### Player DPS vs Minute

Expected via weapons — see `ECONOMY_AND_BALANCING.md`.

Combat system does not auto-scale player damage.

---

## Boss Combat Modifiers

| Mechanic | Value |
|----------|-------|
| Boss damage reduction phases | Phase 2: +10% armor |
| Weak point | N/A v1 |
| Enrage | <30% HP: attack speed ×1.3 |

---

## Future Expansion

- Damage combos (multi-type bonus)
- Reflect damage passives
- Shields on enemies
- Break/stagger meter
- Damage logging for replay

---

## Implementation Notes

```typescript
interface DamageSpec {
  baseDamage: number;
  type: DamageType;
  sourceWeaponId: string;
  knockback?: number;
  canCrit: boolean;
  onHitEffects?: OnHitEffect[];
}

interface CombatEvent {
  type: 'HIT' | 'KILL' | 'CRIT' | 'DOT_TICK';
  source: EntityRef;
  target: EntityRef;
  amount: number;
  timestamp: number;
}
```

```typescript
// game/systems/CombatSystem.ts
applyDamage(target: Enemy, spec: DamageSpec): CombatResult {
  const final = this.calculateDamage(target, spec);
  target.hp -= final;
  this.eventBus.emit({ type: 'HIT', amount: final, ... });
  if (target.hp <= 0) this.handleKill(target, spec);
  return { damage: final, killed: target.hp <= 0 };
}
```

---

## Balancing Table: Time-to-Kill (Normal Difficulty)

| Enemy | Base HP | TTK @ Min 1 | TTK @ Min 10 | TTK @ Min 20 |
|-------|---------|-------------|--------------|--------------|
| Slime | 15 | 0.5s | 0.02s | 0.005s |
| Bat | 25 | 0.8s | 0.03s | 0.008s |
| Brute | 200 | 8s | 0.4s | 0.05s |
| Elite Knight | 800 | 30s | 2s | 0.2s |

---

*End of Combat Systems*
