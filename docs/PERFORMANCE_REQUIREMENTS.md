# Survivor Arena — Performance Requirements

**Version:** 1.0.0

---

## Purpose

Define FPS targets, entity budgets, memory limits, profiling methodology, and optimization strategies for 500+ enemies.

---

## Targets

| Metric | Target | Minimum Acceptable |
|--------|--------|-------------------|
| FPS | 60 | 55 |
| Frame time | 16.67 ms | 18 ms |
| Load to menu | <3s | 5s |
| Load to run | <2s | 4s |
| Memory | <300 MB | <500 MB |
| Active enemies | 500 typical, 600 max | — |
| Active projectiles | 400 typical, 800 max | — |
| Draw calls | <80 | <120 |

---

## Hardware Baseline

**Target device:** Mid-range laptop 2020+

- Chrome 120+
- Integrated GPU
- 8 GB RAM
- 1920×1080 display

Also test: Firefox, Safari macOS.

---

## Frame Budget Allocation

| System | Budget ms |
|--------|-----------|
| Input + run loop | 0.3 |
| Spawning | 0.2 |
| Enemy AI | 1.2 |
| Movement + separation | 1.5 |
| Weapons + projectiles | 1.5 |
| Combat + death | 1.0 |
| Pickups | 0.3 |
| Particles + juice | 0.8 |
| Render (Phaser) | 8.0 |
| HUD sync | 0.2 |
| Headroom | 1.5 |
| **Total** | **~16.5** |

---

## Object Pooling (Mandatory)

| Pool | Initial Size | Max |
|------|--------------|-----|
| Enemy | 50/type × 18 types lazy | 600 active |
| Projectile | 200 | 800 |
| XP Gem | 100 | 400 |
| Particle | 200 | 500 |
| DamageNumber | 40 | 80 |
| Chest | 5 | 20 |

Never `new Enemy()` in update loop except pool growth at load.

---

## Spatial Hash

- Cell size 64px
- Rebuild enemy hash once per frame before combat
- Query radius limited per system

---

## LOD Summary

| System | LOD |
|--------|-----|
| Enemy AI | 3 tiers by distance |
| Enemy render | Culled >1000px off camera |
| Projectiles | No render >1000px |
| Particles | Throttle tiers |

See subsystem docs.

---

## Rendering Optimizations

1. **Texture atlas** — single atlas per category
2. **Skip invisible** — `setVisible(false)` off-camera enemies optional if CPU bound
3. **Particle cap** — strict 500
4. **Damage number throttle** — max 30 visible
5. **Avoid text objects** — use bitmap fonts for damage numbers
6. **Camera cull** — Phaser `setCullPadding(100)`

---

## JavaScript Optimizations

```typescript
// GOOD: reuse array
const nearby = spatialHash.query(x, y, r, scratchArray);
for (let i = 0; i < nearby.length; i++) { /* ... */ }

// BAD: allocate every frame
const nearby = enemies.filter(e => dist(e) < r);
```

- Object pooling for Vector2 scratch: `const _v = { x: 0, y: 0 }`
- Batch death processing max 100/frame

---

## Memory

- Unload unused scenes
- Audio sprite sheets vs individual files
- Texture max 2048×2048 atlases
- Monitor with `performance.memory` dev overlay

---

## Profiling Workflow

1. Chrome Performance tab record 60s mid-run minute 15
2. Identify frames >18ms
3. Phaser debug: `game.loop.actualFps`
4. Custom markers: `performance.mark('combat')`

### Debug Overlay

```
FPS: 58
Enemies: 487
Projectiles: 234
Particles: 412
Frame ms: 17.2
```

Toggle in settings.

---

## Load Performance

- Preload only Menu + Game assets in PreloadScene
- Lazy load music stems
- Next.js code split play page

---

## Stress Test Scenarios

| Scenario | Pass Criteria |
|----------|---------------|
| 600 slimes seek player | ≥55 FPS |
| 400 projectiles + 300 enemies | ≥55 FPS |
| Boss + 300 fodder | ≥58 FPS |
| Level-up + 200 deaths same frame | No frame >50ms |

Automated headless stress optional.

---

## Edge Cases

| Case | Handling |
|------|----------|
| Tab background | Pause; no catch-up spiral |
| 4K monitor scale | CSS scale not render resolution |
| Thermal throttle | FPS may drop — acceptable 50 on mobile future |

---

## Future Expansion

- WebWorker collision
- WASM spatial hash
- Instanced rendering WebGL2

---

## Acceptance Checklist

- [ ] 58+ FPS average minute 10 Normal build
- [ ] 55+ FPS minute 18 Overdrive
- [ ] No GC pauses >5ms in 5 min profile
- [ ] Pool exhaustion never crashes

---

*End of Performance Requirements*
