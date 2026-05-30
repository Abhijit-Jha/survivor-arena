# Survivor Arena — Run Progression

**Version:** 1.0.0

---

## Purpose

Define intra-run progression arc: timing, milestones, systems unlocked during run, and state persistence boundaries.

---

## Player Experience Goals

- Clear sense of "getting stronger" every 2-3 minutes
- Milestones align with memorable events (boss, evolution)
- Run feels complete at 20 min victory or meaningful death
- Continue mode optional for risk/reward

---

## Implementation Goals

- `RunState` tracks all run-scoped data
- Cleared on new run except seeded RNG choice
- Serializable for pause/resume (future)

---

## Run State Schema

```typescript
interface RunState {
  seed: number;
  startTime: number;
  runTimeSec: number;
  phase: RunPhase;
  difficulty: DifficultyTier;
  player: PlayerRunState;
  weapons: WeaponInstance[];
  passives: PassiveInstance[];
  level: number;
  currentXp: number;
  kills: number;
  damageDealt: number;
  damageTaken: number;
  gold: number;
  bossesDefeated: string[];
  chestsOpened: number;
  upgradesTaken: string[];
  evolutionsUnlocked: string[];
  flags: RunFlags;
}
```

---

## Progression Milestones

| Time | Milestone | Systems |
|------|-----------|---------|
| 0:00 | Run start | Starter weapon, i-frames |
| 0:15 | First level | Upgrade UI tutorial highlight |
| 3:00 | Phase 2 | New enemy types |
| 6:00 | Mini-boss | Chest drop |
| 8:00 | Evolution eligible | Trial tracking |
| 10:00 | Main boss | Gold chest, glory bonus |
| 12:00 | Second evolution window | — |
| 15:00 | Overdrive | Elite density |
| 18:00 | Second boss | Legendary roll |
| 20:00 | Victory | Meta rewards |
| 20:00+ | Sudden death optional | Leaderboard |

---

## Weapon Slot Progression

Expected weapon count by minute:

| Minute | Weapons | Passives |
|--------|---------|----------|
| 2 | 1-2 | 0-1 |
| 5 | 3 | 2 |
| 10 | 4-5 | 3-4 |
| 15 | 5-6 | 5-6 |
| 20 | 6 | 6 |

---

## Evolution Progression

| Window | Expected Evolutions |
|--------|---------------------|
| 10-12 min | 0-1 |
| 15 min | 1-2 |
| 20 min | 2-3 (optimized build) |

---

## Run Flags

```typescript
interface RunFlags {
  miniBossDefeated: boolean;
  mainBossDefeated: boolean;
  hydraDefeated: boolean;
  victoryAchieved: boolean;
  suddenDeathActive: boolean;
  evolutionTrialsComplete: Record<string, boolean>;
}
```

---

## Difficulty Within Run

Run difficulty selected at start — no mid-run change v1.

Dynamic difficulty adjustment (DDA) **disabled** v1:

```
// FUTURE: if deaths > 3 in 2 min, reduce spawn 10%
```

---

## Continue After Victory

At 20:00 victory prompt:

- **End Run:** Full glory + victory bonus
- **Continue:** Enter SUDDEN_DEATH, glory multiplier decays 5%/min, leaderboard eligible

---

## Run End States

| State | Trigger | Rewards |
|-------|---------|---------|
| DEATH | HP ≤ 0 | Partial glory |
| VICTORY | 20:00 alive | Full glory + 500 bonus |
| QUIT | User quit | 50% glory |
| TIMEOUT | 25:00 cap | Auto victory if alive |

---

## Edge Cases

| Case | Resolution |
|------|------------|
| Refresh mid-run | Run lost v1 (no mid-run save) |
| Pause 30 min | Allowed; timers paused |
| Duplicate milestone | Flags prevent double boss loot |

---

## Scaling Logic

Progression power from:

- Levels (40 max)
- Weapon levels (8 + evo)
- Passive levels (5 max)
- Not from minute-based player buffs

Enemy scaling handles tension — see `GAME_DIFFICULTY_CURVE.md`.

---

## Future Expansion

- Mid-run save checkpoints
- Run modifiers selected at start
- Ascension tiers (+1 difficulty loop)

---

## Implementation Notes

```typescript
// stores/runStore.ts (Zustand)
const useRunStore = create<RunState & RunActions>((set, get) => ({
  reset: (seed, difficulty) => set(initialRunState(seed, difficulty)),
  tick: (dt) => set(s => ({ runTimeSec: s.runTimeSec + dt })),
}));
```

---

*End of Run Progression*
