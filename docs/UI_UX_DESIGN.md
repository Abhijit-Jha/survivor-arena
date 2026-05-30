# Survivor Arena — UI/UX Design

**Version:** 1.0.0

---

## Purpose

Define interface design language, screen flows, interaction patterns, accessibility, and responsive layout for web.

---

## Player Experience Goals

- Zero friction from landing to gameplay (<3 clicks)
- Upgrade choices readable in <2 seconds
- HUD informative but not cluttered
- Works 1280×720 to 1920×1080 and mobile landscape (future)

---

## Implementation Goals

- React (Next.js) overlay for menus + Phaser canvas for HUD minimal
- OR Phaser DOM hybrid — **decision:** React menus, Phaser HUD (see TECHNICAL_ARCHITECTURE)
- Design tokens in CSS variables
- Keyboard + mouse parity

---

## Design Language

| Token | Value |
|-------|-------|
| Primary | `#E63946` (arena red) |
| Secondary | `#F4A261` (gold accent) |
| Background | `#1D1D2B` (dark blue-gray) |
| Surface | `#2A2A3C` |
| Text primary | `#F1FAEE` |
| Text muted | `#A8A8B8` |
| Success | `#2ECC71` |
| Rarity common | `#CCCCCC` |
| Rarity legendary | `#FFD700` |

### Typography

| Use | Font | Size |
|-----|------|------|
| Headings | `Cinzel`, serif | 32-48px |
| Body | `Inter`, sans | 14-16px |
| Damage numbers | `JetBrains Mono` | 14-18px |
| Timer | `Inter` bold | 24px |

Load via `next/font`.

---

## Screen Map

```mermaid
graph TD
    A[Splash] --> B[Main Menu]
    B --> C[Play Setup]
    C --> D[Countdown]
    D --> E[Run HUD]
    E --> F[Pause]
    E --> G[Level Up Modal]
    E --> H[Death/Victory]
    H --> I[Results]
    I --> B
    B --> J[Glory Forge]
    B --> K[Settings]
    B --> L[Statistics]
    B --> M[Achievements]
```

---

## Interaction Patterns

### Upgrade Selection

- Cards horizontal center
- Hover: scale 1.05 + border glow
- Keys 1/2/3 + click
- Selected: pulse confirm 200ms → apply

### Pause

- ESC toggle
- Dim overlay 60%
- Options: Resume, Settings, Quit Run

### Confirm Destructive

Quit run → confirm dialog.

---

## Accessibility

| Feature | Implementation |
|---------|----------------|
| Colorblind mode | Alternative palette (blue/orange enemies) |
| Reduced motion | Disable shake, reduce particles |
| Reduced flashes | No full white flash |
| Font scale | 100% / 125% / 150% |
| Keyboard nav | All menus tabbable |

---

## Responsive Layout

| Breakpoint | Layout |
|------------|--------|
| ≥1280px | Canvas 1280×720 centered |
| 1024-1279 | Scale canvas 0.85 |
| <1024 | Letterbox + warning "best at 1280×720" |

Canvas scale CSS `transform: scale()` preserving input mapping.

---

## UX Timing Targets

| Action | Target |
|--------|--------|
| Click Play → in run | <2s |
| Death → Results | <1.5s |
| Results → Replay | <1s load |
| Level-up decision | Player-driven; UI visible <300ms |

---

## Error States

| Error | UX |
|-------|-----|
| WebGL fail | Show message + WebGL2 retry |
| Save fail | Toast "Progress not saved" |
| Asset load fail | Retry button |

---

## Future Expansion

- Touch virtual joystick
- Localization (i18n keys)
- Streamer mode (hide personal stats)

---

## Implementation Notes

Use shadcn/ui for React menus where applicable.

Phaser HUD for in-run minimal latency elements (XP bar, timer).

---

*End of UI/UX Design*
