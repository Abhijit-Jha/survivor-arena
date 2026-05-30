# Survivor Arena — Folder Structure

**Version:** 1.0.0

---

## Purpose

Define repository layout for Next.js + Phaser project so AI agents and engineers place files consistently.

---

## Root Structure

```
survivor-arena/
├── app/                      # Next.js App Router
├── components/               # React UI components
├── config/                   # Game balance JSON (data-driven)
├── docs/                     # Design documentation (this folder)
├── lib/                      # Shared utilities, save, bridge
├── public/                   # Static assets
├── game/                     # Phaser game code
├── stores/                   # Zustand stores
├── types/                    # Shared TypeScript types
├── tests/                    # Unit + integration tests
├── scripts/                  # Balance sim, tools
├── package.json
├── tsconfig.json
├── next.config.ts
├── tailwind.config.ts
└── CLAUDE.md                 # AI agent instructions (root symlink or copy)
```

---

## `/app`

```
app/
├── layout.tsx               # Root layout, fonts
├── page.tsx                 # Landing → redirect menu
├── menu/
│   └── page.tsx             # Main menu
├── play/
│   └── page.tsx             # Phaser canvas mount
├── glory/
│   └── page.tsx             # Meta progression
├── stats/
│   └── page.tsx             # Statistics
├── achievements/
│   └── page.tsx             # Achievements
└── settings/
    └── page.tsx             # Settings
```

---

## `/game`

```
game/
├── main.ts                  # Phaser game factory
├── scenes/
│   ├── BootScene.ts
│   ├── PreloadScene.ts
│   └── GameScene.ts
├── entities/
│   ├── Player.ts
│   ├── Enemy.ts
│   ├── Projectile.ts
│   ├── XPGem.ts
│   ├── Chest.ts
│   └── Boss.ts
├── systems/
│   ├── InputSystem.ts
│   ├── MovementSystem.ts
│   ├── SpawnSystem.ts
│   ├── EnemyAISystem.ts
│   ├── WeaponSystem.ts
│   ├── ProjectileSystem.ts
│   ├── CombatSystem.ts
│   ├── PickupSystem.ts
│   ├── LevelSystem.ts
│   ├── ParticleSystem.ts
│   ├── JuiceController.ts
│   ├── RunLoopSystem.ts
│   └── HUDSyncSystem.ts
├── weapons/
│   ├── WeaponController.ts
│   └── behaviors/
│       ├── OrbitBehavior.ts
│       ├── ProjectileBehavior.ts
│       ├── AuraBehavior.ts
│       └── ...
├── ai/
│   └── behaviors/
│       ├── SeekBehavior.ts
│       └── ...
├── pools/
│   ├── EnemyPool.ts
│   ├── ProjectilePool.ts
│   ├── ParticlePool.ts
│   └── XPGemPool.ts
├── utils/
│   ├── SpatialHash.ts
│   ├── math.ts
│   └── rng.ts
└── registries/
    ├── WeaponRegistry.ts
    ├── EnemyRegistry.ts
    └── UpgradeRegistry.ts
```

---

## `/config`

```
config/
├── gameConstants.ts         # Canonical constants (also in GDD)
├── balance/
│   ├── difficultyTiers.json
│   ├── softCaps.json
│   └── gloryFormula.json
├── weapons/
│   └── *.json
├── enemies/
│   └── *.json
├── bosses/
│   └── *.json
├── upgrades/
│   ├── stats.json
│   └── passives.json
├── spawn/
│   └── phases.json
├── xp/
│   ├── xpCurve.json
│   └── gems.json
├── loot/
│   └── chestTables.json
└── achievements.json
```

---

## `/components`

```
components/
├── ui/                      # shadcn components
├── menu/
│   ├── MainMenu.tsx
│   ├── PauseMenu.tsx
│   └── ResultsScreen.tsx
├── game/
│   ├── LevelUpModal.tsx
│   ├── UpgradeCard.tsx
│   └── GameUIOverlay.tsx
└── glory/
    └── GloryForge.tsx
```

---

## `/stores`

```
stores/
├── runStore.ts
├── playerStore.ts
├── metaStore.ts
├── settingsStore.ts
└── uiStore.ts
```

---

## `/lib`

```
lib/
├── save/
│   └── SaveManager.ts
├── gameBridge.ts
├── audio/
│   └── AudioDirector.ts
└── utils/
    └── format.ts
```

---

## `/public`

```
public/
└── assets/
    ├── atlases/
    ├── audio/
    │   ├── sfx/
    │   └── music/
    └── fonts/
```

---

## `/types`

```
types/
├── game.ts                  # Entity, Vector2, etc.
├── config.ts                # Config schema types
├── save.ts                  # Save schemas
└── events.ts                # GameEvents
```

---

## `/tests`

```
tests/
├── unit/
│   ├── combat.test.ts
│   ├── leveling.test.ts
│   ├── upgradeRoller.test.ts
│   └── spawnBudget.test.ts
├── integration/
│   └── runLoop.test.ts
└── sim/
    └── balanceSim.ts
```

---

## Naming Conventions

| Item | Convention |
|------|------------|
| Files | PascalCase classes, camelCase utilities |
| Config IDs | snake_case `w_blade_orbit` |
| Scenes | PascalCase + Scene suffix |
| Tests | `*.test.ts` colocated or in tests/ |

---

## Import Aliases

```json
// tsconfig paths
{
  "@/*": ["./*"],
  "@game/*": ["game/*"],
  "@config/*": ["config/*"]
}
```

---

## Future Expansion

```
server/                      # Leaderboard API
packages/shared/             # Monorepo co-op shared types
```

---

*End of Folder Structure*
