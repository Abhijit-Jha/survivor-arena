# Survivor Arena — Particle Systems

**Version:** 1.0.0

---

## Purpose

Define particle effects, pooling, budgets, emitter types, and performance LOD.

---

## Player Experience Goals

- Particles sell impacts without obscuring gameplay
- Color language consistent (fire orange, poison green)
- Late game still runs 60 FPS via aggressive LOD

---

## Implementation Goals

- Pool 500 particle emitters / sprites
- Phaser particle emitter or custom lightweight pool
- Batch by blend mode
- Disable trails when over budget

---

## Particle Budget

| Metric | Max |
|--------|-----|
| Active particles | 500 |
| New particles/frame | 80 |
| Emitters | 50 |
| GPU overdraw target | <40% screen |

---

## Particle Catalog

| ID | Use | Count | Lifetime | Color |
|----|-----|-------|----------|-------|
| `p_hit_small` | Normal hit | 4 | 200ms | White |
| `p_hit_crit` | Crit | 8 | 300ms | Yellow |
| `p_death` | Enemy death | 8 | 400ms | Enemy tint |
| `p_death_mass` | Throttled death | 4 | 300ms | — |
| `p_xp_collect` | Gem pickup | 3 | 150ms | Gem color |
| `p_level_up` | Level | 24 | 600ms | Gold |
| `p_chest_open` | Chest | 16 | 500ms | Chest tier |
| `p_boss_death` | Boss | 48 | 800ms | Red/gold |
| `p_burn` | DoT tick | 2 | 150ms | Orange |
| `p_trail_chakram` | Evo chakram | 1/50ms | 300ms | Cyan |

---

## Emitter Patterns

### Burst

```
spawn count at (x,y) with velocity random radial, speed 50-150
gravity 0 (top-down)
alpha 1 → 0 linear
scale 1 → 0.2
```

### Ring

```
N particles evenly on circle radius R expanding outward
Used: level-up, boss phase
```

### Trail

```
Attach to projectile; emit every 50ms
LOD: disable if projectile off-screen or >400 active particles
```

---

## Pool Implementation

```typescript
class ParticlePool {
  private pool: Particle[] = [];
  activeCount = 0;
  
  emit(spec: ParticleSpec): void {
    if (this.activeCount >= MAX) return;
    const p = this.acquire();
    p.init(spec);
    this.activeCount++;
  }
  
  update(dt: number) {
    for (const p of active) {
      p.age += dt;
      if (p.age >= p.lifetime) this.recycle(p);
    }
  }
}
```

---

## LOD Rules

| Condition | Action |
|-----------|--------|
| activeParticles > 400 | Skip `p_hit_small` |
| activeParticles > 450 | Death uses `p_death_mass` only |
| activeParticles > 480 | Only crits + boss particles |
| Settings Low | All counts ×0.5 |
| Settings Off | Particles disabled |

---

## Blend Modes

| Type | Blend |
|------|-------|
| Sparks | ADD |
| Smoke (future) | NORMAL |
| Debris | NORMAL |

---

## Edge Cases

| Case | Resolution |
|------|------------|
| Particle at NaN position | Skip emit |
| Tab background | Pause particle update |
| Pool exhausted | Drop silently |

---

## Future Expansion

- GPU particle shader
- Weather particles (arena ash fall ambient)
- Reactive music particles (beat sync)

---

## Performance Budget

≤0.8 ms/frame for particle update @ 500 active.

---

*End of Particle Systems*
