# Survivor Arena

2D top-down arena survival roguelite for the web. Start weak, level up, stack weapons, survive 20 minutes.

## Stack

- **Next.js** (App Router) — menus, meta UI
- **Phaser 4** — realtime combat simulation
- **Zustand** — run/meta state bridge
- **localforage** — IndexedDB saves

Design specs live in [`docs/`](./docs/). Implementation follows `docs/CLAUDE.md`.

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run test` | Unit tests (formulas, balance) |

## Play

1. **Main menu** — pick difficulty, click **Enter Arena**
2. **Move** — WASD · **Fire** — left click (aim with mouse)
3. **Pause** — ESC
4. **Level up** — click a card or press 1/2/3
5. **Win** — survive 20:00 · **Glory** persists for meta upgrades

## Project layout

```
app/           Next.js routes (/, /play, /glory, /stats)
components/    React UI overlay + HUD
game/          Phaser scenes & systems
config/        Balance constants & content data
stores/        Zustand state
lib/           Formulas, save, game bridge
docs/          Full game design package
tests/         Vitest unit tests
```

## Implemented systems (MVP)

- Player movement, i-frames, armor, stat aggregation
- 8 weapon behaviors (projectile, orbit, aura, melee, ground, boomerang)
- 8 enemy types + 3 boss milestones (6 / 10 / 18 min)
- Token-based spawner with run phases
- XP gems, leveling, upgrade roller (weapons / passives / stats)
- Boss HP bar, screen shake, difficulty tiers
- Glory meta progression + statistics persistence
- Accessible UI patterns (focus rings, reduced motion CSS, ARIA dialogs)

## Docs

See [`docs/GAME_VISION.md`](./docs/GAME_VISION.md) for the north star and [`docs/TECHNICAL_ARCHITECTURE.md`](./docs/TECHNICAL_ARCHITECTURE.md) for engineering details.
