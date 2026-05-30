# Survivor Arena — Screen Shake Systems

**Version:** 1.0.0

---

## Purpose

Define camera shake intensity, duration, stacking, and accessibility settings.

---

## Player Experience Goals

- Shake sells big moments without inducing nausea
- Crits and boss events feel heavy; fodder kills subtle or none
- Player can reduce/disable shake

---

## Implementation Goals

- `ShakeController` applies offset to camera each frame
- Decay envelope (linear or exponential)
- Stack limit prevents runaway

---

## Shake Parameters

```typescript
interface ShakeRequest {
  intensity: number;  // 0-1 pixels peak offset
  durationMs: number;
  frequency?: number; // default 25 Hz
  decay?: 'linear' | 'exp';
}
```

---

## Shake Catalog

| Event | Intensity | Duration |
|-------|-----------|----------|
| Normal hit | 0 | 0 |
| Crit | 0.15 | 80ms |
| Player hit | 0.25 | 100ms |
| Player hit heavy | 0.45 | 150ms |
| Enemy death (elite) | 0.12 | 60ms |
| Level up | 0.20 | 200ms |
| Chest legendary | 0.30 | 250ms |
| Boss phase | 0.50 | 400ms |
| Boss death | 0.80 | 600ms |
| Near death heartbeat | 0.08 | 50ms repeating |

---

## Application

```typescript
offsetX = (random() - 0.5) × 2 × currentIntensity
offsetY = (random() - 0.5) × 2 × currentIntensity
camera.setScroll(baseX + offsetX, baseY + offsetY)
```

### Decay

```
linear: intensity = peak × (1 - elapsed/duration)
exp: intensity = peak × e^(-3 × elapsed/duration)
```

Default: exp decay.

---

## Stacking

```
maxConcurrentShakes = 3
combinedIntensity = min(1.0, sqrt(sum(intensity²)))
```

Prevents intensity >1.0 pixels peak (cap 12px offset).

---

## Accessibility

| Setting | Effect |
|---------|--------|
| Full | 100% |
| Reduced | 50% intensity |
| Off | 0 |

Separate from particle settings.

---

## Edge Cases

| Case | Resolution |
|------|------------|
| Pause | Freeze shake decay timer |
| Boss intro cinematic | Allow shake |
| Reduced motion OS pref | Auto Reduced if `prefers-reduced-motion` |

---

## Future Expansion

- Directional shake (from damage angle)
- Rumble API gamepad sync

---

## Implementation Notes

```typescript
class ShakeController {
  private shakes: ActiveShake[] = [];
  
  add(intensity: number, durationMs: number) {
    this.shakes.push({ intensity, durationMs, elapsed: 0 });
    if (this.shakes.length > 3) this.shakes.shift();
  }
  
  update(dt: number): { x: number; y: number } {
    // compute combined offset
  }
}
```

---

## Performance

≤0.05 ms/frame.

---

*End of Screen Shake Systems*
