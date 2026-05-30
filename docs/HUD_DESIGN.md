# Survivor Arena — HUD Design

**Version:** 1.0.0

---

## Purpose

Define in-run heads-up display: layout, elements, update frequency, and Phaser implementation.

---

## Player Experience Goals

- Critical info visible in peripheral vision
- Boss HP impossible to miss
- XP bar progress creates anticipation
- Minimal distraction from gameplay center

---

## Implementation Goals

- Phaser container fixed to camera (scrollFactor 0)
- Z-index above game world, below modals
- Update throttling for text elements

---

## HUD Layout (1280×720)

```
┌────────────────────────────────────────────────────────────┐
│ [Timer 12:34]              [Boss Bar────────]    [Kills] │
│                                                            │
│                                                            │
│                    (GAMEPLAY AREA)                         │
│                                                            │
│                                                            │
│ [HP ████████░░]  Lv.27                                     │
│ [XP ██████░░░░░░░░░░░░░░░░░░░░░░░░░░]                      │
│ [Weapon icons ×6]              [Passive icons ×6 mini]     │
└────────────────────────────────────────────────────────────┘
```

---

## HUD Elements

### Timer (Top Center-Left)

| Property | Value |
|----------|-------|
| Position | (24, 16) |
| Format | `MM:SS` |
| Color | White; gold at ≥18:00 |
| Flash | Red last 10s Sudden Death |

### Kill Counter (Top Right)

| Property | Value |
|----------|-------|
| Position | (1200, 16) anchor right |
| Format | `☠ 1,234` |
| Update | On kill event |

### HP Bar (Bottom Left)

| Property | Value |
|----------|-------|
| Size | 220×16 px |
| Color | Green >50%, Yellow 25-50%, Red <25% |
| Animation | Lerp width 100ms |
| Text overlay | `85/100` optional setting |

### XP Bar (Bottom, wide)

| Property | Value |
|----------|-------|
| Size | 600×12 centered bottom 24px |
| Fill | Cyan `#4CC9F0` |
| Preview ghost | Shows post-pickup fill lerp |
| Level text | `Lv. N` left of bar |

### Weapon Strip (Bottom Left above HP)

- 6 slots 32×32 icons
- Level pips (1-8 dots or number)
- Evolution: gold border
- Empty slot: dashed outline

### Passive Strip (Mini icons bottom right)

- 6 slots 24×24
- Level number overlay

### Boss HP Bar (Top Center, conditional)

| Property | Value |
|----------|-------|
| Width | 600×20 |
| Show when | Boss alive |
| Name | Above bar 18px
| Phase markers | 60%, 30% ticks |

### Damage Vignette (Full screen)

- Red radial gradient alpha 0-0.4 when damaged
- Low HP persistent pulse

---

## Hidden / Debug HUD

- FPS counter (settings toggle)
- ThreatTier (debug)
- Entity count (debug)

---

## Level-Up Overlay

Replaces/interrupts — not part of base HUD:

- Dim 50% gameplay
- 3 upgrade cards center
- XP bar visible behind

---

## Update Frequency

| Element | Rate |
|---------|------|
| Timer | Every frame |
| HP/XP bar | Every frame (lerp) |
| Kill count | Event-driven |
| Weapon icons | Event-driven |

---

## Edge Cases

| Case | Resolution |
|------|------------|
| Ultra-wide monitor | HUD anchors to canvas not window |
| Boss + long name | Truncate ellipsis |
| Level 40 | XP bar full gold "MAX" |

---

## Future Expansion

- Minimap (large arenas)
- Buff/debuff icons row
- Co-op ally HP bars

---

## Implementation Notes

```typescript
class HUDScene extends Phaser.Scene {
  private hpBar: Phaser.GameObjects.Graphics;
  
  updateFromStore(state: RunStore) {
    this.hpBar.setScale(state.player.hp / state.player.maxHp);
    this.timerText.setText(formatTime(state.runTimeSec));
  }
}
```

Subscribe Zustand `useRunStore` in React bridge or direct callback.

---

*End of HUD Design*
