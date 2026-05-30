# Survivor Arena — XP Systems

**Version:** 1.0.0

---

## Purpose

Define experience gems, values, pickup behavior, magnetism, spawn on death, and late-game scaling.

---

## Player Experience Goals

- Gems satisfying to collect (sound + motion)
- Magnet radius growth feels like quality-of-life power spike
- XP bursts from packs/bosses create loot explosion moments
- Never miss gems off-screen unfairly (magnet + culling rules)

---

## Implementation Goals

- Pooled gem entities (max 400 active)
- Magnet simulation efficient (distance check LOD)
- Data-driven gem types and drop tables
- Batch spawn on mass kills

---

## XP Gem Types

| Type ID | Color | XP Value | Sprite Size | Pool Weight (drop) |
|---------|-------|----------|-------------|-------------------|
| `xp_small` | Blue | 1 | 8px | 700 |
| `xp_medium` | Green | 5 | 12px | 250 |
| `xp_large` | Gold | 25 | 16px | 45 |
| `xp_epic` | Purple | 100 | 20px | 5 |

---

## Drop on Enemy Death

```
totalXp = enemy.xpValue (may include elite ×2)
decompose into gems via greedy algorithm:
  while totalXp >= 100: spawn epic, totalXp -= 100
  while totalXp >= 25: spawn large, totalXp -= 25
  while totalXp >= 5: spawn medium, totalXp -= 5
  while totalXp >= 1: spawn small, totalXp -= 1
```

### Example

Elite knight xpValue=25 ×2 elite = 50:

→ 2× large OR 1× large + 5× medium (variant: use largest first → 2 large)

**Standard:** prefer fewer larger gems for performance.

---

## Gem Spawn Position

```
spawn at enemy death position + random offset (-12..12, -12..12)
velocity initial = 0
spawn delay jitter 0-50ms per gem in batch
```

Mass death (>20 same frame): stagger spawn 3 frames.

---

## Pickup Radius & Magnetism

### States

```
IDLE → MAGNETIZED → COLLECTED
```

| State | Condition |
|-------|-----------|
| IDLE | distance > pickupRadius |
| MAGNETIZED | distance ≤ pickupRadius |
| COLLECTED | distance < 16px |

### Pickup Radius Formula

```
pickupRadius = player.stat.pickupRadius × (1 + metaBonus)
softCap at 180, excess ×0.3
```

Base: 64px → upgrades to 120-180 typical end run.

### Magnet Acceleration

```
speed = baseMagnetSpeed + distance × magnetAccel
baseMagnetSpeed = 400 px/s
magnetAccel = 2.0
maxMagnetSpeed = 1200 px/s

gem.velocity = normalize(player.pos - gem.pos) × speed
gem.pos += gem.velocity × dt
```

---

## Collection Feedback

| Event | Feedback |
|-------|----------|
| Small gem | Tiny ping SFX, +1 XP float (optional) |
| Medium | Slightly louder ping |
| Large | Sparkle + pitch up |
| Epic | Mini burst particles + chord |

XP bar fills smoothly 100ms lerp per collect.

---

## XP Sources

| Source | Amount |
|--------|--------|
| Enemy drops | per enemy table |
| Destructible (future) | 5-20 |
| Boss death burst | 50-80 small equivalents |
| Chest | 0-50 XP bonus |
| Minute bonus (future) | +10 XP × minute |

---

## Late Game Scaling

### Gem Value Inflation (Minute 15+)

```
gemValueMult = 1 + 0.01 × max(0, minute - 15)
applied to enemy.xpValue before decomposition
```

Keeps leveling relevant when kill rate explodes.

### XP Gem Cap

Max 400 gems on ground; oldest despawn if exceeded (never despawn magnetized).

---

## Off-Screen Policy

| Distance | Behavior |
|----------|----------|
| >1000px from player | Despawn after 30s idle |
| >1200px | Despawn after 10s |
| Boss XP bomb | Always spawn within 400px ring |

---

## Edge Cases

| Case | Resolution |
|------|------------|
| Player dies with gems on ground | Lost |
| Level-up freeze | Gems pause mid-air |
| 500 gems spawned | Cap + merge small gems (future) |
| Pickup during i-frames | Allowed |
| Zero XP enemy | No gem (summon minions) |

---

## Formulas

### XP per Second Target

| Minute | Target XP/s | Primary Source |
|--------|-------------|----------------|
| 1 | 8-15 | Slimes |
| 5 | 40-70 | Mixed fodder |
| 10 | 120-200 | Swarms + elites |
| 15 | 250-400 | Overdrive density |
| 20 | 400-700 | Chaos |

### Time to Level from XP/s

```
time = xpToNext / xpPerSecond
```

---

## Future Expansion

- XP vacuum ultimate (collect all on screen)
- Cursed gems (XP + damage taken)
- Combo multiplier for sequential pickups <200ms (+5% XP)

---

## Implementation Notes

```typescript
class XPGemPool {
  MAX = 400;
  
  spawnGems(x: number, y: number, totalXp: number) {
    const gems = decomposeXp(totalXp);
    for (const g of gems) this.acquire(g.type, x, y);
  }
}

class PickupSystem {
  update(dt: number) {
    for (const gem of activeGems) {
      const dist = distance(gem, player);
      if (dist <= player.pickupRadius) this.magnetize(gem, dt);
      if (dist < 16) this.collect(gem);
    }
  }
}
```

---

## Config Reference

```json
// config/xpGems.json
{
  "types": {
    "xp_small": { "value": 1, "color": "#4488ff" },
    "xp_medium": { "value": 5, "color": "#44ff88" },
    "xp_large": { "value": 25, "color": "#ffcc00" },
    "xp_epic": { "value": 100, "color": "#cc44ff" }
  },
  "magnet": {
    "baseSpeed": 400,
    "accel": 2.0,
    "maxSpeed": 1200,
    "collectDistance": 16
  }
}
```

---

*End of XP Systems*
