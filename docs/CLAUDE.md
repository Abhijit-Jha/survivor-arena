# Survivor Arena — AI Agent Implementation Guide (CLAUDE.md)

**Version:** 1.0.0  
**Audience:** AI coding agents (Claude, Cursor, etc.)

---

## Mission

Implement **Survivor Arena** — a browser-based 2D top-down arena survival roguelite — using **only** the specifications in `/docs` and `/config`. Do not guess gameplay values; read the relevant doc first.

---

## Tech Stack (Non-Negotiable)

| Layer | Technology |
|-------|------------|
| Framework | Next.js App Router |
| Language | TypeScript strict |
| Game | Phaser 3 |
| State | Zustand |
| Styling | Tailwind + shadcn/ui |
| Save | IndexedDB via localforage |

---

## Before Writing Code

1. Read `GAME_VISION.md` for north star
2. Read `TECHNICAL_ARCHITECTURE.md` + `FOLDER_STRUCTURE.md`
3. Read the **specific system doc** for your task
4. Use constants from `GAME_DESIGN_DOCUMENT.md` canonical registry
5. Follow `CODING_STANDARDS.md`

---

## Documentation Index

| Doc | When to Read |
|-----|--------------|
| `GAME_VISION.md` | Pacing, pillars, power curve |
| `GAME_DESIGN_DOCUMENT.md` | Master reference, constants |
| `CORE_GAME_LOOP.md` | Phase timing, run structure |
| `PLAYER_SYSTEMS.md` | Stats, HP, i-frames |
| `MOVEMENT_SYSTEMS.md` | Movement, bounds, LOD |
| `COMBAT_SYSTEMS.md` | Damage formulas, crits |
| `WEAPON_SYSTEMS.md` | Weapons, evolutions |
| `PROJECTILE_SYSTEMS.md` | Projectiles, pooling |
| `ENEMY_SYSTEMS.md` | Enemy roster, stats |
| `ENEMY_AI_SYSTEMS.md` | Behaviors, bosses AI |
| `SPAWNING_SYSTEMS.md` | Token spawner |
| `BOSS_SYSTEMS.md` | Boss fights |
| `UPGRADE_SYSTEMS.md` | Level-up choices |
| `LEVELING_SYSTEMS.md` | XP thresholds |
| `XP_SYSTEMS.md` | Gems, magnetism |
| `ECONOMY_AND_BALANCING.md` | Tuning philosophy |
| `RUN_PROGRESSION.md` | Run state |
| `META_PROGRESSION.md` | Glory, unlocks |
| `CHEST_SYSTEMS.md` | Chest loot |
| `REWARD_SYSTEMS.md` | Reward grants |
| `GAME_DIFFICULTY_CURVE.md` | Threat tier |
| `VISUAL_FEEDBACK_SYSTEMS.md` | Juice |
| `PARTICLE_SYSTEMS.md` | Particles |
| `SCREEN_SHAKE_SYSTEMS.md` | Camera shake |
| `AUDIO_DESIGN.md` | SFX/music |
| `UI_UX_DESIGN.md` | Design tokens |
| `HUD_DESIGN.md` | In-run HUD |
| `MENU_SYSTEMS.md` | Menus flow |
| `SAVE_SYSTEMS.md` | Persistence |
| `ACHIEVEMENT_SYSTEMS.md` | Achievements |
| `STATISTICS_SYSTEMS.md` | Stats tracking |
| `CONTENT_ROADMAP.md` | MVP scope |
| `PERFORMANCE_REQUIREMENTS.md` | FPS budgets |
| `TESTING_STRATEGY.md` | Tests required |

---

## Implementation Order (Recommended)

### Sprint 1 — Vertical Slice

```
1. Next.js scaffold + Phaser mount (play page)
2. BootScene + PreloadScene + GameScene skeleton
3. Player movement + arena bounds
4. Single enemy (slime) + seek AI
5. SpawnSystem basic (warmup only)
6. Arc Bolt weapon
7. CombatSystem damage + death
8. XP gems + magnet + LevelSystem
9. UpgradeRoller (3 stat upgrades only)
10. Minimal HUD (HP, XP, timer)
```

### Sprint 2 — Core Loop

```
11. All 8 weapons + behaviors
12. Full upgrade/passive pool
13. All enemies + AI behaviors
14. Phase state machine (RunLoopSystem)
15. Boss mini + main + hydra
16. Chest + rewards
17. Level-up UI (React modal)
18. Pause + death + results screens
```

### Sprint 3 — Meta & Polish

```
19. SaveManager + meta store
20. Glory forge UI
21. Achievements
22. Statistics
23. Audio director
24. Particles + shake + juice
25. Settings + accessibility
26. Balance config pass
27. Performance optimization pass
28. Full test suite
```

---

## Critical Constants (Quick Reference)

```typescript
export const GAME_CONSTANTS = {
  ARENA_WIDTH: 2400,
  ARENA_HEIGHT: 2400,
  TARGET_FPS: 60,
  MAX_ENEMIES: 600,
  MAX_PROJECTILES: 800,
  MAX_PARTICLES: 500,
  MAX_PICKUPS: 400,
  RUN_VICTORY_TIME_SEC: 1200,
  RUN_HARD_CAP_SEC: 1500,
  MAX_WEAPON_SLOTS: 6,
  MAX_PASSIVE_SLOTS: 6,
  MAX_WEAPON_LEVEL: 8,
  MAX_PLAYER_LEVEL: 40,
  BASE_PLAYER_HP: 100,
  BASE_MOVE_SPEED: 180,
  BASE_PICKUP_RADIUS: 64,
} as const;
```

---

## System Update Order (Do Not Reorder)

```
Input → RunLoop → Spawn → AI → Movement → Weapons → Projectiles → Combat → Pickups → Particles → Juice → HUDSync → Cleanup
```

---

## Architecture Rules

1. **Data-driven:** Numbers in JSON config, not magic constants in code
2. **Object pools:** Enemies, projectiles, gems, particles
3. **Event bus:** Cross-system communication
4. **Zustand mirror:** UI state only; Phaser owns runtime entities
5. **Fixed dt logic:** Use delta seconds, never assume 60 FPS
6. **Spatial hash:** Before combat collision queries

---

## Phaser + React Split

| Concern | Owner |
|---------|-------|
| Gameplay simulation | Phaser GameScene |
| HUD (HP, XP, timer) | Phaser (performance) |
| Level-up modal | React |
| Pause, Results, Menus | React |
| Meta progression UI | React |

Bridge via `lib/gameBridge.ts` + Zustand.

---

## Config First Workflow

When adding a weapon:

1. Create `config/weapons/w_new_weapon.json`
2. Register in `WeaponRegistry`
3. Implement or reuse `WeaponBehavior`
4. Add to upgrade pool weights
5. Unit test DPS estimate
6. Update docs if design changed

---

## Performance Gates

Do not merge if:

- Average FPS <55 with 300 enemies stress test
- Frame time >18ms sustained minute 15 sim
- Pool exhaustion causes crash
- Memory >500 MB

See `PERFORMANCE_REQUIREMENTS.md`.

---

## Testing Requirements

Every PR:

- `npm run test:unit` pass
- Config schema validation pass
- Manual smoke checklist (TESTING_STRATEGY.md)

Formula changes require unit test updates.

---

## Common Pitfalls

| Pitfall | Fix |
|---------|-----|
| Allocating in update loop | Reuse scratch arrays |
| Filtering all enemies per projectile | Spatial hash |
| Hardcoding XP values | Use xpCurve.json |
| Syncing Zustand every frame all stats | Throttle 30Hz |
| Matter.js physics | Use Arcade + manual collision |
| Player attack buttons | Auto-fire only |
| Ignoring soft caps | Apply in stat recalc |

---

## Power Curve Validation

Playtest targets (Normal):

| Minute | Player Should Feel |
|--------|-------------------|
| 0 | Vulnerable |
| 3 | Comfortable |
| 6 | Powerful |
| 10 | Very powerful |
| 15 | Broken |
| 20 | Chaos |

First level-up: **8–20 seconds**.

---

## MVP Scope Guard

**Do NOT implement v1.0:**

- Multiplayer
- Mid-run save
- Procedural arenas
- Monetization
- Mobile touch controls

**DO implement v1.0:**

- Full docs specification for single-player web
- 8 weapons, 18 enemies, 3 bosses
- Meta glory progression
- 4 difficulties
- 30 achievements

---

## File Creation Checklist

When scaffolding project:

```
□ app/play/page.tsx
□ game/scenes/GameScene.ts
□ game/systems/* (all systems)
□ game/pools/*
□ stores/*
□ config/gameConstants.ts
□ config/**/*.json
□ lib/save/SaveManager.ts
□ lib/gameBridge.ts
□ components/game/LevelUpModal.tsx
□ tests/unit/*.test.ts
```

See `FOLDER_STRUCTURE.md` for complete tree.

---

## Questions Protocol

If documentation conflicts:

1. `GAME_VISION.md` wins on feel/pacing
2. `GAME_DESIGN_DOCUMENT.md` wins on constants
3. Subsystem doc wins on implementation detail
4. If still ambiguous, choose fun-first interpretation and document decision in code comment referencing doc gap

---

## Success Definition

The game is complete when:

- [ ] Survivable 20-minute victory on Normal
- [ ] All systems in docs implemented
- [ ] 500+ enemies at 55+ FPS
- [ ] Meta loop functional
- [ ] All unit tests pass
- [ ] Smoke + full QA checklists pass

---

## Contact / Maintenance

Update this file when architecture decisions change. Version bump alongside `GAME_DESIGN_DOCUMENT.md`.

---

*End of CLAUDE.md — Happy building.*
