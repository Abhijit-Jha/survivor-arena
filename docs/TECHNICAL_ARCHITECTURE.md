# Survivor Arena — Technical Architecture

**Version:** 1.0.0

---

## Purpose

Define software architecture, tech stack integration, data flow, and multiplayer-ready foundations.

---

## Stack Overview

| Layer | Technology |
|-------|------------|
| Framework | Next.js 15+ App Router |
| Language | TypeScript 5.x strict |
| Game Engine | Phaser 3.80+ |
| State | Zustand 5.x |
| Styling | Tailwind CSS + shadcn/ui |
| Persistence | localforage → IndexedDB |
| Build | Turbopack (Next dev) |
| Deploy | Vercel static/SSR hybrid |

---

## High-Level Architecture

```mermaid
graph TB
    subgraph NextJS [Next.js App]
        Pages[Pages / Layout]
        ReactUI[React Menu UI]
        Zustand[Zustand Stores]
    end
    
    subgraph Phaser [Phaser Game]
        GameScene[GameScene]
        Systems[ECS-like Systems]
        Pools[Object Pools]
    end
    
    subgraph Data [Data Layer]
        Config[JSON Configs]
        Save[SaveManager]
    end
    
    Pages --> GameScene
    ReactUI <--> Zustand
    GameScene --> Zustand
    Systems --> Config
    Zustand --> Save
```

---

## Scene Structure

| Scene | Role |
|-------|------|
| `BootScene` | Load configs, init pools |
| `PreloadScene` | Assets progress bar |
| `MenuScene` | Optional Phaser menu bg |
| `GameScene` | Main run |
| `HUDScene` | Overlay HUD (or UI layer in GameScene) |
| `PauseScene` | Pause overlay optional |

**Decision:** Primary menus in React; Phaser handles GameScene + HUD.

---

## Game Loop Integration

```typescript
// app/play/page.tsx
'use client';
export default function PlayPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const game = new Phaser.Game({
      type: Phaser.WEBGL,
      parent: containerRef.current!,
      width: 1280,
      height: 720,
      scene: [BootScene, PreloadScene, GameScene],
      physics: { default: 'arcade', arcade: { debug: false } },
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    });
    return () => game.destroy(true);
  }, []);
  
  return (
    <>
      <div ref={containerRef} />
      <GameUIOverlay /> {/* React: level-up, pause, results */}
    </>
  );
}
```

---

## System Update Order (Fixed)

```
1. InputSystem
2. RunLoopSystem (timers, phases)
3. SpawnSystem
4. EnemyAISystem
5. MovementSystem
6. WeaponSystem
7. ProjectileSystem
8. CombatSystem
9. PickupSystem (XP)
10. ParticleSystem
11. JuiceController (shake, flash)
12. HUDSyncSystem → Zustand
13. Cleanup / despawn
```

Order documented — do not reorder without profiling.

---

## Event Bus

```typescript
type GameEvents = {
  KILL: { enemyId: string; position: Vector2 };
  LEVEL_UP: { level: number };
  BOSS_SPAWN: { bossId: string };
  RUN_END: { victory: boolean; snapshot: RunStatsSnapshot };
  DAMAGE_DEALT: { weaponId: string; amount: number; crit: boolean };
};

class EventBus {
  emit<K extends keyof GameEvents>(event: K, payload: GameEvents[K]): void;
  on<K extends keyof GameEvents>(event: K, handler: (p: GameEvents[K]) => void): void;
}
```

Decouples systems for testability.

---

## Zustand Stores

| Store | Scope |
|-------|-------|
| `useRunStore` | Active run state mirror |
| `usePlayerStore` | HP, stats (synced from Phaser) |
| `useUIStore` | menuState, modals |
| `useMetaStore` | Glory, unlocks |
| `useSettingsStore` | Settings |

Phaser → Zustand sync throttled 30Hz for HUD; immediate on level-up.

---

## Data-Driven Config

All gameplay tuning in `/config`:

```
config/
  weapons/
  enemies/
  bosses/
  upgrades/
  spawn/
  balance/
```

Loaded at boot; hot reload dev via fetch.

---

## Multiplayer-Ready Design (Future)

Prepare without implementing:

| System | Single Player | Multiplayer Hook |
|--------|---------------|------------------|
| RNG | Run seed | Host authoritative seed |
| Damage | Local | Host validates |
| Entities | Local IDs | Network entity IDs |
| Player | 1 | `players[]` array |
| EventBus | Local | Network bridge |

Use `EntityRef { id: string; type: EntityType }` everywhere.

---

## Phaser + React Bridge

```typescript
// lib/gameBridge.ts
export const gameBridge = {
  scene: null as GameScene | null,
  pause: () => gameBridge.scene?.scene.pause(),
  resume: () => gameBridge.scene?.scene.resume(),
  getRunSnapshot: () => gameBridge.scene?.getSnapshot(),
};
```

React level-up UI calls `gameBridge.scene.applyUpgrade(id)`.

---

## Asset Pipeline

| Type | Format | Tool |
|------|--------|------|
| Sprites | PNG atlas | TexturePacker → JSON |
| Audio | OGG + MP3 fallback | Audacity export |
| Fonts | WOFF2 | next/font |
| Config | JSON | Hand-authored |

---

## Error Handling

- Global error boundary in Next.js
- Phaser scene try/catch in update with graceful degrade
- Save write retry ×3

---

## Security

- Client-side only — no anti-cheat v1
- Sanitize no user HTML in menus
- CSP headers on deploy

---

## Deployment (Vercel)

```
next build → static chunks + Phaser assets in public/
```

`public/assets/` for game binaries.

Environment variables: none required v1.

---

## Future Expansion

- WebWorker for spatial hash off main thread
- WebGPU renderer when Phaser supports
- Edge leaderboard API routes

---

*End of Technical Architecture*
