# Survivor Arena — Movement Systems

**Version:** 1.0.0

---

## Purpose

Define player and enemy movement physics, collision response, arena boundaries, and performance constraints for 500+ moving entities.

---

## Player Experience Goals

- **Instant response:** Zero input lag perception
- **Predictable velocity:** No unintended drift or sticky walls
- **Readable speed:** Player always knows if they're kiting or trapped
- **Fair collisions:** Enemies block but don't pin player indefinitely

---

## Implementation Goals

- Arcade physics via Phaser Arcade (not Matter for v1)
- Fixed timestep movement: `position += velocity × dt`
- Spatial hash for enemy separation (not full physics stack)
- 60 FPS with 500 enemies using simplified enemy movement

---

## Player Movement

### Input Vector

```typescript
inputX = (right ? 1 : 0) - (left ? 1 : 0);
inputY = (down ? 1 : 0) - (up ? 1 : 0);
inputVec = normalize(inputX, inputY); // if magnitude > 0
```

Diagonal normalization prevents √2 speed boost.

### Velocity Application

```
player.velocity = inputVec × moveSpeed × slowMult × statusMult
player.x += velocity.x × deltaSec
player.y += velocity.y × deltaSec
```

| Modifier | Typical Value |
|----------|---------------|
| `slowMult` | 0.5–1.0 (future slow zones) |
| `statusMult` | 1.0 default |

### Move Speed Sources

| Source | Typical Range |
|--------|---------------|
| Base | 180 px/s |
| Upgrade | +5% to +15% per pick |
| Passive | +10% flat |
| Meta | +0% to +10% |
| Soft cap | 320 px/s effective |

---

## Arena Boundaries

### Arena Rect

```
x: [0, ARENA_WIDTH]   // 2400
y: [0, ARENA_HEIGHT]  // 2400
```

### Clamp with Bounce (Player)

```typescript
if (player.x < margin) {
  player.x = margin;
  player.velocity.x *= -0.3;
}
// margin = player.hitboxRadius + 8
```

| Parameter | Value |
|-----------|-------|
| margin | hitboxRadius + 8 = 22 |
| bounce elasticity | 0.3 |
| bounce min speed | 20 px/s (kill micro-bounce) |

### Enemy Boundary Behavior

- Enemies **do not bounce** — clamp velocity toward arena center
- If outside arena by 100px (spawn lane), path toward player

---

## Camera Follow

| Property | Value |
|----------|-------|
| Follow target | Player sprite |
| Lerp | 0.08 (smooth) |
| Dead zone | 80×80 px center |
| Bounds | Arena + 100px padding |
| Zoom | 1.0 default; boss intro 0.95 for 2s |

```typescript
camera.scrollX = lerp(camera.scrollX, player.x - viewWidth/2, 0.08);
```

---

## Enemy Movement (Summary)

Detailed AI in `ENEMY_AI_SYSTEMS.md`.

### Fodder Movement

```
direction = normalize(player.pos - enemy.pos)
velocity = direction × enemy.speed
enemy.pos += velocity × deltaSec
```

### Separation (Anti-Stack)

```
separationForce = Σ awayFrom(neighbor) × 0.3
finalVelocity = (seek + separationForce).normalized × speed
```

- Separation radius: 20 px
- Max neighbors checked: 6 (spatial hash)
- Runs every 3rd frame for distant enemies (>600px from player)

---

## Collision: Player ↔ Enemy

| Type | Behavior |
|------|----------|
| Fodder | Soft overlap allowed; contact damage only |
| Tank | Harder collision; 70% velocity pass-through |
| Boss | Full block; player slides along hitbox |

### Slide Along Collision

```typescript
// Approximate circle-circle resolution
overlap = r1 + r2 - distance;
if (overlap > 0) {
  pushDir = normalize(player - enemy);
  player.pos += pushDir × overlap × 0.6; // player gets 60% push
}
```

---

## Knockback (Enemies)

When enemy takes knockback damage:

```
enemy.velocity += knockbackDir × force
enemy.knockbackDecay = 0.85 per frame
```

| Weapon Type | Knockback Force |
|-------------|-----------------|
| Melee orbit | 40 |
| Explosion | 120 |
| Bullet | 15 |
| Boss immune | 0 |

---

## Movement Performance Budget

| System | Max CPU ms/frame |
|--------|------------------|
| Player movement | 0.05 |
| Enemy movement (500) | 1.5 |
| Separation | 0.8 |
| Boundary checks | 0.2 |

### LOD Movement Tiers

| Distance from Player | Update Rate |
|---------------------|-------------|
| 0–400 px | Every frame |
| 400–800 px | Every 2 frames |
| 800+ px | Every 4 frames |

---

## Edge Cases

| Case | Resolution |
|------|------------|
| Player pinned in corner | Bounce + 200ms i-frames if 3+ hits in 1s |
| Zero input | Velocity = 0 instantly (no friction slide) |
| Tab pause | Velocity zeroed |
| Enemy stack on player | Separation + damage cooldown prevents instant death |
| Diagonal wall corner | Normalize push vector sum |

---

## Formulas

### Effective Move Speed

```
effectiveSpeed = softCap(baseSpeed × Π speedMults, 320, 0.4)
```

### Time to Cross Arena

```
crossTime = ARENA_WIDTH / moveSpeed
At 180 px/s: 2400/180 = 13.3 seconds diagonal: ~18.8s
```

Design intent: Full arena traversal ~10–15s — arena feels large but not empty.

---

## Future Expansion

- **Dash:** 300px burst, 3s cooldown, i-frames 200ms
- **Ice arena:** velocity lerp 0.7
- **Magnet zones:** pull player toward center
- **Moving platforms:** v2 arenas
- **Networked co-op:** client prediction + server reconcile

---

## Implementation Notes

```typescript
// game/systems/MovementSystem.ts
export class MovementSystem {
  update(deltaSec: number) {
    this.updatePlayer(deltaSec);
    this.updateEnemiesLOD(deltaSec);
    this.resolvePlayerEnemyOverlap();
    this.clampToArena(this.player);
  }
}
```

### Config (`config/movement.json`)

```json
{
  "player": {
    "baseSpeed": 180,
    "diagonalNormalize": true,
    "boundaryBounce": 0.3
  },
  "enemy": {
    "separationRadius": 20,
    "separationWeight": 0.3,
    "lodDistances": [400, 800]
  }
}
```

---

*End of Movement Systems*
