# Survivor Arena — Projectile Systems

**Version:** 1.0.0

---

## Purpose

Define projectile entities: spawning, movement, collision, piercing, lifetime, pooling, and performance at 800+ concurrent projectiles.

---

## Player Experience Goals

- Projectiles visually readable against enemy swarms
- Satisfying pierce/chain moments without visual noise overload
- Player can infer weapon power from projectile size/count

---

## Implementation Goals

- Object pool: 800 pre-allocated projectile sprites
- No physics engine for projectiles — manual position update
- Broad-phase via spatial hash against enemies
- Batch render using Phaser particle container or sprite batch

---

## Projectile Types

| Type | Examples | Movement |
|------|----------|----------|
| `linear` | Arc Bolt, Bone Shard | Constant velocity |
| `boomerang` | Chakram | Out-and-back state machine |
| `homing` | Future homing orb | Steer toward target 5°/frame |
| `chain` | Chain Lightning | Teleport between targets |
| `stationary` | Ground pool marker | No move — spawns zone |

---

## Projectile Definition Schema

```typescript
interface ProjectileSpec {
  id: string;
  speed: number;           // px/s
  lifetimeMs: number;      // auto-despawn
  radius: number;          // hitbox
  damage: number;
  damageType: DamageType;
  pierce: number;          // enemies to pass through (999 = infinite)
  chain?: { count: number; range: number; falloff: number };
  knockback: number;
  visual: { sprite: string; scale: number; trail?: boolean };
}
```

---

## Spawn Rules

```
projectile.position = origin + offset
projectile.velocity = direction × speed × player.projectileSpeedMult
projectile.pierceRemaining = spec.pierce
projectile.sourceWeaponId = weapon.id
```

### Spread Pattern (Bone Shards)

```typescript
for (let i = 0; i < count; i++) {
  const angle = baseAngle - spread/2 + (spread / (count-1)) × i;
  spawnProjectile(angle);
}
```

### Amount Bonus

```
totalProjectiles = baseCount + player.projectileCount
```

Cap visual spawn at 12 per volley; excess becomes damage bonus +5% per skipped visual (hidden compensation).

---

## Movement Update

```typescript
projectile.x += projectile.vx × dt;
projectile.y += projectile.vy × dt;
projectile.ageMs += deltaMs;
if (projectile.ageMs >= lifetimeMs) recycle(projectile);
```

### Boomerang State Machine

```
OUTBOUND → maxDistance reached → RETURN → player overlap → recycle
maxDistance = 200-320 px by level
Return speed = outbound × 1.2
```

---

## Collision Detection

Per projectile per frame:

1. Query spatial hash cells overlapping projectile position
2. For each enemy candidate:
   ```
   if distance² < (r_proj + r_enemy)² AND not in hitSet:
     apply damage
     add to hitSet
     pierceRemaining--
     if pierceRemaining < 0: recycle and break
   ```

### Hit Set

Same enemy cannot be hit twice by same projectile unless `allowRehit: true` (boomerang return).

---

## Chain Lightning Implementation

```
currentTarget = initialHit
for i in 0..chainCount:
  damage = baseDamage × falloff^i
  applyDamage(currentTarget, damage)
  currentTarget = findNearestEnemy(currentTarget, chainRange, excludeSet)
  spawnChainVFX(prev, current)
  if !currentTarget: break
```

| Parameter | Value |
|-----------|-------|
| chainCount | 4 (evo) |
| chainRange | 150 px |
| falloff | 0.70 |

---

## Lifetime & Bounds

| Rule | Value |
|------|-------|
| Max lifetime | 5000 ms default |
| Off arena cull | Recycle if >100px outside arena |
| Stuck check | If speed < 1 for 500ms, recycle |

---

## Object Pool

```typescript
class ProjectilePool {
  pool: Projectile[] = [];
  active: Set<Projectile> = new Set();
  readonly MAX = 800;
  
  acquire(spec: ProjectileSpec): Projectile | null {
    if (active.size >= MAX) return null; // drop spawn — log metric
    const p = pool.pop() ?? new Projectile();
    active.add(p);
    return p.init(spec);
  }
  
  recycle(p: Projectile) {
    active.delete(p);
    p.reset();
    pool.push(p);
  }
}
```

### Pool Exhaustion Behavior

- Log warning telemetry
- Skip lowest-DPS weapon projectile spawn that frame
- Never crash

---

## Visual Layer

| Property | Spec |
|----------|------|
| Z-order | Above enemies, below UI |
| Trail particles | Emit every 50ms for evo chakram |
| Color by type | fire=orange, lightning=cyan, etc. |
| Max visible | 400 (cull distant projectiles visually but keep logic) |

### LOD

| Distance from player | Render |
|---------------------|--------|
| <600px | Full sprite + trail |
| 600-1000px | Sprite only |
| >1000px | No render; logic continues |

---

## Damage Application

Uses `CombatSystem.applyDamage` — see `COMBAT_SYSTEMS.md`.

Projectile passes `DamageSpec` with `canCrit: true` default.

---

## Edge Cases

| Case | Resolution |
|------|------------|
| Enemy dies during pierce | Continue pierce through corpse position |
| 800 projectiles active | Drop new spawns per priority queue |
| Zero direction vector | Default angle random 0-360 |
| Boss hitbox multi-part | Single unified hitbox v1 |
| Projectile vs pickup | No interaction |
| Frame spike dt > 100ms | Clamp sub-steps max 3 |

---

## Formulas

### Travel Time

```
timeToMaxRange = maxRange / speed
Example: 200px / 450px/s = 0.44s
```

### Effective DPS (Linear Projectile)

```
dps = (damage × hitCount) / cooldown
hitCount = 1 + pierce (approx for pack)
```

---

## Scaling Logic

- `projectileSpeedMult` from player stats
- Weapon level increases speed 5% per level
- Evolution may add pierce/chain

---

## Future Expansion

- Curved projectile paths
- Orbit projectiles (satellites separate from melee orbit)
- Player-aimed mouse mode
- Explosive on-hit sub-projectiles
- Network sync: seed-based spawn for co-op

---

## Implementation Notes

```typescript
// game/systems/ProjectileSystem.ts
export class ProjectileSystem {
  constructor(
    private pool: ProjectilePool,
    private spatialHash: SpatialHash,
    private combat: CombatSystem,
  ) {}
  
  update(dt: number) {
    for (const p of this.pool.active) {
      this.move(p, dt);
      this.checkCollisions(p);
      this.checkLifetime(p, dt);
    }
  }
}
```

---

## Performance Budget

| Metric | Target |
|--------|--------|
| Active projectiles | ≤800 |
| Collision checks/proj | ≤8 avg |
| System CPU | ≤1.0 ms/frame |

---

*End of Projectile Systems*
