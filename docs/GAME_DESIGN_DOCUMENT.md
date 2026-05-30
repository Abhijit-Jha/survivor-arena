# Survivor Arena — Game Design Document (GDD)

**Version:** 1.0.0  
**Genre:** 2D Top-Down Arena Survival Roguelite  
**Platform:** Web Browser  
**Engine Stack:** Next.js + TypeScript + Phaser 3 + Zustand  

---

## Table of Contents

1. [Overview](#overview)
2. [Core Gameplay](#core-gameplay)
3. [Controls](#controls)
4. [Run Structure](#run-structure)
5. [Player Character](#player-character)
6. [Weapons & Evolutions](#weapons--evolutions)
7. [Enemies & Bosses](#enemies--bosses)
8. [Progression Systems](#progression-systems)
9. [Arena & Environment](#arena--environment)
10. [UI Flow](#ui-flow)
11. [Difficulty Model](#difficulty-model)
12. [Content Tables](#content-tables)
13. [Balancing Philosophy](#balancing-philosophy)
14. [Edge Cases](#edge-cases)
15. [Future Expansion](#future-expansion)

---

## Overview

### Purpose

Master design reference consolidating all gameplay systems into one navigable document. Individual systems have dedicated deep-dive files; this GDD provides **integration context** and **cross-system dependencies**.

### Player Experience Goal

Deliver a complete run arc: vulnerability → mastery → chaos, with meaningful choices every 60–90 seconds.

### Implementation Goal

Engineers use this doc for cross-system wiring; detailed formulas live in subsystem docs but **canonical constants** are duplicated here.

---

## Core Gameplay

### Loop Summary

```
Move → Kill → Collect XP → Level Up → Choose Upgrade → Power Spike → Harder Spawns → Repeat → Boss → Meta Reward
```

See `CORE_GAME_LOOP.md` for timed breakdown.

### Input Model

| Input | Action |
|-------|--------|
| WASD / Arrow Keys | Move |
| (Future) Mouse | Optional aim override for directional weapons |
| ESC | Pause |
| Space | Confirm UI / Skip level-up animation (after 0.5s) |
| 1 / 2 / 3 | Select upgrade choice |

**Design rule:** Zero attack buttons. All weapons fire automatically.

---

## Controls

### Movement

- 8-directional velocity-based movement
- No acceleration curve in v1 (instant max speed) for responsiveness
- Arena bounds clamp player position

See `MOVEMENT_SYSTEMS.md`.

---

## Run Structure

### Phases

| Phase | Time | Name | Key Events |
|-------|------|------|------------|
| 1 | 0:00–3:00 | **Warmup** | Low density, basic enemies, levels 1–6 |
| 2 | 3:00–6:00 | **Escalation** | Fast enemies introduced, levels 7–12 |
| 3 | 6:00–10:00 | **Power Spike** | Tank enemies, first mini-boss, levels 13–20 |
| 4 | 10:00–15:00 | **Boss Window** | Main boss at 10:00, evolution online, levels 21–30 |
| 5 | 15:00–20:00 | **Overdrive** | Elite swarms, second boss at 18:00, levels 31–38 |
| 6 | 20:00–25:00 | **Sudden Death** | Arena shrink optional mutator; levels 39–40 cap |

### Victory Condition (v1)

Survive **20:00** → "Victory" screen with bonus meta currency.

### Defeat Condition

Player HP ≤ 0 → Death screen → Meta rewards based on progress.

---

## Player Character

### Launch Character: **The Wanderer**

| Stat | Base Value |
|------|------------|
| Max HP | 100 |
| HP Regen | 0 / sec |
| Move Speed | 180 px/s |
| Armor | 0 |
| Pickup Radius | 64 px |
| Luck | 0% |
| Crit Chance | 5% |
| Crit Damage | 150% |
| Damage Multiplier | 1.0× |
| Cooldown Reduction | 0% |
| Projectile Speed Mult | 1.0× |
| Area Mult | 1.0× |
| Duration Mult | 1.0× |

### Damage Formula

```
finalDamage = baseWeaponDamage × damageMult × critMult × (1 - enemyArmorReduction)
critMult = critDamage if roll < critChance else 1.0
enemyArmorReduction = enemy.armor / (enemy.armor + 100)
```

See `PLAYER_SYSTEMS.md`, `COMBAT_SYSTEMS.md`.

---

## Weapons & Evolutions

### Weapon Slots

- **Max weapons per run:** 6
- **Max passive items:** 6
- **Weapon levels:** 1–8 (level 8 = evolution trigger if conditions met)

### Launch Weapon Roster (8)

| ID | Name | Archetype | Evolution |
|----|------|-----------|-----------|
| `w_blade_orbit` | Circling Blades | Orbit melee | Storm Guillotine |
| `w_magic_bolt` | Arc Bolt | Directional projectile | Chain Lightning |
| `w_fire_ring` | Ember Aura | Aura DoT | Inferno Halo |
| `w_slash_wave` | Slash Wave | Cone melee | Blood Crescent |
| `w_bone_shard` | Bone Shards | Scatter projectile | Grave Burst |
| `w_holy_water` | Sanctified Pool | Ground AoE | Consecrated Sea |
| `w_chakram` | Returning Disk | Boomerang | Void Slicer |
| `w_poison_cloud` | Miasma | Cloud DoT | Plague Fog |

### Evolution Requirements (Example: Arc Bolt → Chain Lightning)

- Weapon level ≥ 8
- Passive: `p_conductive` OR upgrade `u_chain_count` ×3
- During run: player must have ≥ 150 total kills

See `WEAPON_SYSTEMS.md`.

---

## Enemies & Bosses

### Enemy Categories

| Category | Role | Count at 300 enemies |
|----------|------|----------------------|
| Fodder | XP piñatas | 70% |
| Swarm | Pressure | 20% |
| Tank | HP sponge | 5% |
| Ranged | Zone control | 4% |
| Elite | Spike threat | 1% |

### Launch Enemy Count: 18 types + 4 bosses

See `ENEMY_SYSTEMS.md`, `BOSS_SYSTEMS.md`.

---

## Progression Systems

### In-Run (Vertical)

- XP → Levels → Upgrade choices (weapon/passive/stat)
- Chest drops → Gold → Mid-run reroll shrine (future)

### Meta (Horizontal)

- **Glory** currency → Permanent small stat boosts (capped)
- **Unlocks** → New weapons/passives in pool
- **Achievements** → Cosmetics, titles

See `LEVELING_SYSTEMS.md`, `META_PROGRESSION.md`, `UPGRADE_SYSTEMS.md`.

---

## Arena & Environment

### Default Arena: **Coliseum of Ash**

| Property | Value |
|----------|-------|
| Size | 2400 × 2400 px |
| Camera view | 1280 × 720 (letterboxed on smaller screens) |
| Obstacles | None v1 (open arena) |
| Hazards | None v1 |

### Arena Edge Behavior

- Player cannot exit; soft bounce (elasticity 0.3)
- Enemies can spawn outside visible bounds and enter

---

## UI Flow

```
Boot → Main Menu → [Play] → Character Select (v1: skip) → Countdown 3-2-1 → Run
                                              ↓
                                    Pause → Resume / Quit
                                              ↓
                                    Death/Victory → Results → Meta Spend → Main Menu
```

See `UI_UX_DESIGN.md`, `MENU_SYSTEMS.md`, `HUD_DESIGN.md`.

---

## Difficulty Model

### ThreatTier Formula

```
ThreatTier = clamp(1, 10, floor(runMinutes / 2) + DifficultyOffset + EventBonus)
```

| Difficulty | Offset | Enemy HP Mult | Enemy DMG Mult | Spawn Mult |
|------------|--------|---------------|----------------|------------|
| Easy | 0 | 0.85× | 0.85× | 0.90× |
| Normal | 0 | 1.0× | 1.0× | 1.0× |
| Hard | 1 | 1.15× | 1.20× | 1.10× |
| Nightmare | 2 | 1.35× | 1.40× | 1.20× |

See `GAME_DIFFICULTY_CURVE.md`, `SPAWNING_SYSTEMS.md`.

---

## Content Tables

### XP Gem Values

| Type | Color | XP | Drop Weight |
|------|-------|-----|-------------|
| Small | Blue | 1 | 700 |
| Medium | Green | 5 | 250 |
| Large | Gold | 25 | 45 |
| Epic | Purple | 100 | 5 |

### Level XP Requirements

```
xpRequired(level) = floor(10 × level^1.35)
cumulativeXp(L) = Σ xpRequired(i) for i=1..L
```

| Level | XP to Next | Cumulative |
|-------|------------|------------|
| 1 | 10 | 10 |
| 5 | 38 | 118 |
| 10 | 89 | 487 |
| 20 | 234 | 2,847 |
| 30 | 401 | 7,892 |
| 40 | 602 | 15,234 |

See `XP_SYSTEMS.md`, `LEVELING_SYSTEMS.md`.

---

## Balancing Philosophy

1. **Early generosity:** First 5 levels fast; hook players
2. **Mid challenge:** Enemy HP scales faster than player DPS after minute 8
3. **Late spectacle:** Player DPS spikes via evolutions; enemy count spikes via spawns
4. **Choice tension:** No obviously wrong picks early; synergies reward knowledge
5. **Soft caps:** Pickup radius, CDR capped to prevent degenerate builds
6. **Data-driven:** All tuning via JSON config, not hardcoded

### DPS Target Curve (Player Effective DPS vs Minute)

| Minute | Target DPS | Notes |
|--------|------------|-------|
| 1 | 15 | Single weapon L1 |
| 5 | 80 | 2 weapons L3 |
| 10 | 350 | Evolution + passives |
| 15 | 1,200 | Full build |
| 20 | 4,000+ | Screen clear |

---

## Edge Cases

| Scenario | Resolution |
|----------|------------|
| Level-up during boss intro cinematic | Queue level-up after 2s invuln |
| Player picks 6th weapon at full slots | Force weapon upgrade choice only |
| Two upgrades same frame | Queue; process sequentially |
| Death on same frame as level-up | Death takes priority |
| 0 FPS spike | Cap delta; max 3 level-ups queued |
| Tab backgrounded | Pause run (configurable in settings) |

---

## Cross-System Dependency Diagram

```mermaid
graph TD
    A[Spawning] --> B[Enemies]
    B --> C[Combat]
    C --> D[XP Gems]
    D --> E[Leveling]
    E --> F[Upgrades]
    F --> G[Weapons]
    G --> C
    C --> H[VFX/SFX]
    E --> I[UI/HUD]
    B --> J[Boss System]
    J --> K[Rewards]
    K --> L[Meta Progression]
```

---

## Future Expansion

- Additional characters with unique starting weapons
- Mutators (daily/weekly)
- Endless mode post-20:00
- Co-op architecture (see `TECHNICAL_ARCHITECTURE.md`)
- Procedural arena hazards

---

## Canonical Constants Registry

All subsystem docs MUST reference these values or document explicit overrides.

```typescript
// config/gameConstants.ts (reference)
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

*End of GDD — See subsystem docs for implementation depth*
