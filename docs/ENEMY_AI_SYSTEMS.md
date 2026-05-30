# Survivor Arena — Enemy AI Systems

**Version:** 1.0.0

---

## Purpose

Define enemy decision-making, movement behaviors, attack patterns, and performance-optimized AI tiers for 500+ agents.

---

## Player Experience Goals

- Enemies feel aggressive but fair
- Telegraphed dangerous attacks readable at chaos density
- No "unfair off-screen" sniping without warning
- Boss AI creates memorable patterns not bullet sponges

---

## Implementation Goals

- Behavior tree / FSM hybrid per `behaviorId`
- LOD: distant enemies use simplified seek-only AI
- No pathfinding v1 (open arena)
- Deterministic boss patterns for learnability

---

## AI Architecture

```typescript
interface BehaviorContext {
  enemy: Enemy;
  player: Player;
  deltaSec: number;
  runMinute: number;
}

interface BehaviorNode {
  tick(ctx: BehaviorContext): void;
}
```

Behaviors registered in `BehaviorRegistry`:

| behaviorId | Used By |
|------------|---------|
| `seek` | Slime, Rat, most fodder |
| `seek_fast` | Bat, Spider |
| `seek_ranged` | Archer, Mage |
| `tank_push` | Brute, Golem |
| `elite_charge` | Ash Knight |
| `elite_teleport` | Mini Revenant |
| `boss_revenant` | Ash Revenant |
| `boss_hydra` | Cinder Hydra |

---

## Core: Seek Behavior

```
dir = normalize(player.pos - enemy.pos)
enemy.velocity = dir × enemy.speed
```

Applied every frame for enemies within 800px LOD full tier.

---

## Ranged AI (`seek_ranged`)

State machine:

```
APPROACH (distance > 280px) → seek toward player
KITE (distance < 180px) → seek away from player  
ATTACK (cooldown ready AND distance 180-400px) → fire projectile
```

| Parameter | Archer | Mage |
|-----------|--------|------|
| preferredRange | 250 px | 320 px |
| attackCooldown | 2000 ms | 2800 ms |
| projectileSpeed | 280 px/s | 220 px/s |
| telegraph | 500 ms red line | 800 ms ground circle |

### Telegraph Rules

- All ranged attacks telegraph before damage
- Telegraph visible above enemy sprite (z+10)

---

## Elite Charge (`elite_charge`)

```
States: IDLE → WINDUP (600ms) → CHARGE (400ms, 400px/s) → RECOVER (800ms)
Trigger: player within 350px, cooldown 6s
Charge direction locked at windup start
Damage ×1.5 on charge hit
```

Visual: Red trail during charge.

---

## Elite Teleport (`elite_teleport`)

```
Every 8s: fade out 300ms → reposition 120-200px from player (not overlapping) → fade in 300ms → attack burst
```

---

## Tank Push (`tank_push`)

```
seek at 70% speed
if distance < 50px: apply extra contact damage tick ×1.5
collision push priority high (see MOVEMENT_SYSTEMS.md)
```

---

## Boss: Ash Revenant (`boss_revenant`)

Phases at 60% and 30% HP.

| Phase | Pattern | Interval |
|-------|---------|----------|
| 1 | Radial bullet ring (8) | 3s |
| 1 | Summon 5 slimes | 8s |
| 2 | + Rotating beam sweep | 4s |
| 2 | Dash to player | 6s |
| 3 | Enrage: all intervals ×0.7 | — |
| 3 | Arena edge fire zones | 10s |

Boss immune to knockback. Hitbox radius: 48px.

---

## Boss: Cinder Hydra (`boss_hydra`)

Three heads (visual); unified HP pool v1.

| Phase | Behavior |
|-------|----------|
| 1 | Three-direction poison spit |
| 2 | Spawn `hydra_head` adds (max 4) |
| 3 | Continuous rotating cone breath |

On head add death: boss takes 50 bonus damage (reward clearing adds).

---

## AI LOD Tiers

| Tier | Distance | Update | Behavior |
|------|----------|--------|----------|
| 0 | 0-400px | Every frame | Full FSM |
| 1 | 400-800px | Every 2 frames | Seek only |
| 2 | 800-1200px | Every 4 frames | Seek only |
| 3 | >1200px | Despawn candidate | — |

---

## Spatial Awareness

Enemies do NOT coordinate flocking beyond separation (see `MOVEMENT_SYSTEMS.md`).

Future: elite "pack leader" buff aura.

---

## Target Selection

All enemies target player position. Future co-op: nearest player.

---

## Edge Cases

| Case | Resolution |
|------|------------|
| Player invuln | AI still seeks; no damage |
| Boss intro pause | Boss AI frozen |
| Enemy spawned inside player | Push enemy outward 40px |
| Charge off arena | Clamp boss/elite to arena |
| 500 seek calculations | LOD + stagger updates |

---

## Formulas

### Seek Direction Smoothing (Optional)

```
desired = normalize(toPlayer)
velocity = lerp(velocity, desired × speed, 0.15)
```

Disabled v1 for crisp movement; enable for ghost enemies future.

### Ranged Lead Targeting

```
predictPos = player.pos + player.velocity × (distance / projectileSpeed)
aimDirection = normalize(predictPos - enemy.pos)
```

Archer uses 50% lead; Mage aims at current position (easier dodge).

---

## Future Expansion

- Behavior trees with decorators
- Enrage on timer independent of HP
- Friendly enemy AI (confusion charm)
- Flying enemies ignoring separation

---

## Implementation Notes

```typescript
class EnemyAISystem {
  private frameCounter = 0;
  
  update(dt: number) {
    this.frameCounter++;
    for (const enemy of activeEnemies) {
      const tier = this.getLOD(enemy);
      if (!this.shouldTick(enemy, tier)) continue;
      const behavior = BehaviorRegistry.get(enemy.behaviorId);
      behavior.tick({ enemy, player, deltaSec: dt, runMinute });
    }
  }
}
```

---

## Performance Budget

| Metric | Target |
|--------|--------|
| AI system CPU | ≤1.2 ms/frame @ 500 enemies |
| Full FSM count | ≤80 simultaneous |
| Boss pattern eval | ≤0.1 ms/frame |

---

*End of Enemy AI Systems*
