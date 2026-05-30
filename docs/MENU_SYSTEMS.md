# Survivor Arena — Menu Systems

**Version:** 1.0.0

---

## Purpose

Define all non-gameplay screens: main menu, pause, settings, results, glory forge, character select (future).

---

## Player Experience Goals

- Main menu evokes arena atmosphere quickly
- Settings accessible without leaving run (pause)
- Results screen celebrates run and drives replay
- Glory Forge makes meta tangible

---

## Implementation Goals

- Next.js pages or React components overlaying Phaser
- Route-based or state-based menu machine
- Save settings on change debounced 500ms

---

## Main Menu

### Elements

| Element | Action |
|---------|--------|
| Logo | Survivor Arena animated embers |
| **PLAY** | → Difficulty select → Run |
| **GLORY FORGE** | Meta upgrades |
| **STATISTICS** | Lifetime stats |
| **ACHIEVEMENTS** | Achievement list |
| **SETTINGS** | Settings modal |
| **CREDITS** | Credits scroll |

### Background

- Subtle particle ash
- Silhouette arena crowd parallax (optional static art)

### Play Flow

```
PLAY → Difficulty (Easy/Normal/Hard/N nightmare locked until win) → START
```

Show loadout summary: meta bonuses list.

---

## Pause Menu

| Button | Action |
|--------|--------|
| Resume | ESC / click |
| Settings | Sub-panel |
| Quit Run | Confirm → 50% glory |

Run timers frozen. Phaser `scene.pause()` + overlay.

---

## Settings Menu

| Setting | Type | Default |
|---------|------|---------|
| Master volume | Slider 0-100 | 80 |
| Music volume | Slider | 70 |
| SFX volume | Slider | 100 |
| Screen shake | Off/Reduced/Full | Full |
| Particles | Off/Low/Full | Full |
| Damage numbers | On/Off | On |
| Pause on blur | Toggle | On |
| FPS display | Toggle | Off |
| Colorblind mode | Toggle | Off |
| Language | Select | EN |

Stored in `SaveSystem` settings key.

---

## Results Screen

### Layout

```
┌─────────────────────────────────┐
│         VICTORY / DEFEATED       │
│         Survived 14:32           │
├─────────────────────────────────┤
│ Kills: 2,145    Level: 34       │
│ Damage: 1.2M    Gold: 340       │
├─────────────────────────────────┤
│ Glory Earned: +1,336             │
│ [animated counter]               │
│ ► Breakdown expand              │
├─────────────────────────────────┤
│ [PLAY AGAIN]  [MAIN MENU]        │
└─────────────────────────────────┘
```

### Animations

- Glory counts up over 1.5s
- New unlock banner if applicable
- Personal best badge if exceeded

---

## Glory Forge

Tabs:

1. **Upgrades** — tier list with purchase buttons
2. **Unlocks** — weapons/passives grid locked/unlocked
3. **Preview** — stat totals for next run

Show Glory balance top-right always.

---

## Character Select (v1.1 Placeholder)

- Single character Wanderer selectable
- Locked silhouettes for future

---

## Menu State Machine

```typescript
enum MenuState {
  NONE = 'none',
  MAIN = 'main',
  PAUSE = 'pause',
  SETTINGS = 'settings',
  LEVEL_UP = 'level_up',
  RESULTS = 'results',
  GLORY_FORGE = 'glory_forge',
}
```

Only one modal menu at a time except settings sub-panel.

---

## Edge Cases

| Case | Resolution |
|------|------------|
| Back button browser mid-run | Confirm leave |
| Settings during level-up | Blocked |
| Results + achievement popup | Queue achievement after count |

---

## Future Expansion

- Daily challenge menu tile
- Leaderboard browser
- Friends list co-op

---

## Implementation Notes

```typescript
// components/menu/MainMenu.tsx
export function MainMenu({ onPlay }: { onPlay: (d: Difficulty) => void }) {
  // React + shadcn Button
}
```

Phaser emits `requestMenu` events to React root via custom event or Zustand `uiStore.menuState`.

---

*End of Menu Systems*
