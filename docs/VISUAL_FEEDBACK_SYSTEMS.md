# Survivor Arena — Visual Feedback Systems

**Version:** 1.0.0

---

## Purpose

Define hit feedback, kill confirmation, level-up spectacle, damage telegraphing, and UI-adjacent game feel visuals.

---

## Player Experience Goals

- Every significant action has multi-channel feedback
- Readable at 500 enemies — prioritize clarity over spectacle
- Power growth visible in VFX intensity
- Near-death tension via vignette + heartbeat

---

## Implementation Goals

- Central `JuiceController` coordinating particles, shake, flash, numbers
- Priority system prevents feedback overload
- Configurable intensity in settings (100%, 75%, 50%, Off)

---

## Feedback Channels

| Channel | System Doc |
|---------|------------|
| Particles | `PARTICLE_SYSTEMS.md` |
| Screen shake | `SCREEN_SHAKE_SYSTEMS.md` |
| Damage numbers | `COMBAT_SYSTEMS.md` |
| Sprite flash/tint | This doc |
| Audio | `AUDIO_DESIGN.md` |
| UI pulse | `HUD_DESIGN.md` |

---

## Hit Feedback (Enemy)

| Event | Visual | Duration |
|-------|--------|----------|
| Normal hit | White flash sprite tint 80ms | 80ms |
| Crit hit | Yellow flash + scale punch 1.15× | 120ms |
| Kill | Death sprite fade + burst 8 particles | 200ms |
| Overkill | Larger burst 16 particles | 250ms |

```typescript
enemy.setTint(0xffffff);
scene.time.delayedCall(80, () => enemy.clearTint());
```

---

## Hit Feedback (Player)

| Event | Visual |
|-------|--------|
| Take damage | Red tint + edge vignette pulse |
| i-frames | Opacity blink 10Hz |
| Low HP (<25%) | Persistent red vignette + pulse 1Hz |
| Heal | Green + particles upward |

---

## Level-Up Spectacle

| Element | Spec |
|---------|------|
| Radial rays | 12 rays, 400ms expand |
| Player glow | Additive circle scale 0→2× fade |
| Text | "LEVEL UP!" scale bounce |
| Time | slow-mo 0.15 → 0 |

---

## Boss Feedback

| Event | Visual |
|-------|--------|
| Spawn warning | Skull icon + red screen edge pulse 3s |
| Phase change | Full screen flash 10% white + shake 0.5 |
| Boss hit | Subtle — no white flash (read HP bar) |
| Boss death | Large explosion 48 particles + shockwave ring |

---

## Telegraph Visual Language

| Danger Level | Color | Pattern |
|--------------|-------|---------|
| Minor | Orange outline | Static |
| Major | Red filled telegraph | Pulsing 2Hz |
| Lethal | Red + black stripes | Fast pulse 4Hz |

Telegraphs render on **floor layer** below entities.

---

## Combo / Kill Streak (Optional v1.1)

```
kills in 2s window > 10 → "RAMPAGE" text + pitch shift
```

Disabled v1 — architecture hook only.

---

## Intensity Scaling

Late game throttle:

```
if activeParticles > 400: skip non-crit hit flashes
if activeDamageNumbers > 25: merge small numbers
if killsPerSecond > 20: reduce death particles to 4
```

Settings multiplier applies globally.

---

## Edge Cases

| Case | Resolution |
|------|------------|
| Epilepsy safety | Settings reduce flash to 0 |
| Boss + mass kills | Boss VFX priority highest |
| Off-screen kills | Minimal particles |

---

## Future Expansion

- Chromatic aberration on crit
- Slow-mo on boss final blow
- Build-specific kill VFX skins

---

## Implementation Notes

```typescript
class JuiceController {
  onEnemyHit(enemy: Enemy, crit: boolean) {
    if (this.shouldThrottle()) return;
    enemy.flash(crit ? 0xffff00 : 0xffffff);
    this.particles.hitBurst(enemy.x, enemy.y, crit ? 8 : 4);
    if (crit) this.shake.add(0.15, 80);
  }
}
```

---

*End of Visual Feedback Systems*
