# Survivor Arena — Core Game Loop

**Version:** 1.0.0  
**Depends On:** `GAME_VISION.md`, `GAME_DESIGN_DOCUMENT.md`

---

## Purpose

Define the **micro**, **meso**, and **macro** loops with precise timing, player emotional targets, and system triggers so engineers can wire state machines and designers can validate pacing.

---

## Player Experience Goals

| Goal | Mechanism |
|------|-----------|
| Immediate agency | Movement responsive within 1 frame |
| First reward ≤15s | Guaranteed level-up |
| Decision every ~60s | Level + upgrade choice |
| Pacing spikes | Mini-boss 6:00, Boss 10:00, Boss 18:00 |
| Closure | Victory at 20:00 or dramatic death |
| Re-engagement | Results screen → meta spend ≤30s → replay |

---

## Implementation Goals

- Single `RunStateMachine` enum drives phase transitions
- All timed events emit `RunEvent` bus messages
- Loops must be pausable without desyncing timers (accumulator pattern)
- AI agents implement loops before content polish

---

## Loop Hierarchy

```
MACRO (Sessions):     Menu → Run → Results → Meta → Menu
MESO (Run):           Phase transitions over 20 minutes
MICRO (Seconds):      Move → Kill → Pickup → Feedback
MICRO-MICRO (Frames): Input → Physics → Collision → Render
```

---

## Micro Loop (Second-to-Second)

### Cycle Duration Target: 0.5–3 seconds per "beat"

```
┌─────────────────────────────────────────────────────────┐
│  1. POSITION    Player moves to avoid contact damage    │
│  2. AUTO-ATTACK Weapons fire per cooldown schedules     │
│  3. KILL        Enemy HP → 0                            │
│  4. FEEDBACK    Particles + SFX + micro shake + number  │
│  5. DROP        XP gem spawns at enemy death position   │
│  6. COLLECT     Gem magnetized into pickup radius       │
│  7. FILL        XP bar increments                       │
└─────────────────────────────────────────────────────────┘
```

### Timing Budget (Micro)

| Step | Target Time |
|------|-------------|
| Death → VFX spawn | 0 ms (same frame) |
| VFX peak | 150 ms |
| XP gem spawn delay | 0–50 ms (random jitter) |
| Pickup flight to player | 200–400 ms (speed scales with distance) |
| XP bar fill animation | 100 ms |

### Kill Rate Targets

| Run Minute | Kills/Min | Cumulative Kills |
|------------|-----------|------------------|
| 1 | 30 | 30 |
| 5 | 80 | 280 |
| 10 | 150 | 900 |
| 15 | 250 | 2,400 |
| 20 | 400+ | 5,000+ |

---

## Meso Loop (Minute-to-Minute)

### Phase State Machine

```typescript
enum RunPhase {
  COUNTDOWN = 'countdown',      // 3-2-1
  WARMUP = 'warmup',            // 0:00-3:00
  ESCALATION = 'escalation',    // 3:00-6:00
  POWER_SPIKE = 'power_spike',  // 6:00-10:00
  BOSS_WINDOW = 'boss_window',  // 10:00-15:00
  OVERDRIVE = 'overdrive',      // 15:00-20:00
  SUDDEN_DEATH = 'sudden_death', // 20:00-25:00
  VICTORY = 'victory',
  DEFEAT = 'defeat',
}
```

### Phase Transition Table

| Trigger Time | Phase | Systems Activated | Player Emotion |
|--------------|-------|-------------------|----------------|
| 0:00 | WARMUP | Spawner tier 1, starter weapon | Anxiety → curiosity |
| 3:00 | ESCALATION | Fast enemies, spawn ×1.4 | Flow state |
| 6:00 | POWER_SPIKE | Tank spawn, Mini-boss | Confidence test |
| 10:00 | BOSS_WINDOW | Main boss, evolution eligible | Peak excitement |
| 15:00 | OVERDRIVE | Elite density ×2 | Power fantasy |
| 18:00 | OVERDRIVE | Second boss spawn | Renewed tension |
| 20:00 | SUDDEN_DEATH or VICTORY | Victory if alive | Catharsis |
| 20:00+ | SUDDEN_DEATH | Optional arena shrink | Chaos / leaderboard |

### Minute-by-Minute Script

#### Minute 0

| Second | Event |
|--------|-------|
| 0 | Countdown 3-2-1-GO |
| 1 | First enemy spawn (Slime ×3) |
| 8–15 | **Level 2** — first upgrade choice |
| 30 | ~30 kills, Level 3–4 |

**Spawn config:** 0.4 enemies/sec, max concurrent 40

#### Minute 3

- Phase → ESCALATION
- Introduce `Bat` (fast fodder)
- Player expected: Level 6–7, 2 weapons
- **Mini-event:** "Blood Moon Flicker" — 5s increased spawn (visual only tier +0.5)

#### Minute 6

- Phase → POWER_SPIKE
- **Mini-boss:** `Coliseum Brute` (HP 3,000 × ThreatMult)
- Drop: Guaranteed Large XP ×3 + Chest

#### Minute 10

- Phase → BOSS_WINDOW
- **Main Boss:** `Ash Revenant` (HP 25,000 × ThreatMult)
- Evolution trials available (see `WEAPON_SYSTEMS.md`)
- Expected player level: 18–22

#### Minute 15

- Phase → OVERDRIVE
- Elite spawn weight ×2
- XP gem quality +10% (more medium/large)

#### Minute 18

- **Second Boss:** `Cinder Hydra` (HP 45,000 × ThreatMult)
- Split mechanics on phase transitions

#### Minute 20

- **Victory** if player alive
- Bonus: 500 Glory + achievement progress
- Optional: continue in SUDDEN_DEATH for leaderboard

---

## Macro Loop (Session-to-Session)

```
┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│ Main     │───►│ Run      │───►│ Results  │───►│ Meta     │
│ Menu     │    │ (10-20m) │    │ Screen   │    │ Upgrade  │
└──────────┘    └──────────┘    └──────────┘    └────┬─────┘
     ▲                                               │
     └───────────────────────────────────────────────┘
```

### Results Screen Flow (Target: 20–45 seconds)

1. Stats summary (time, kills, level, damage dealt)
2. Glory earned animation (+ breakdown)
3. Unlock notification (if any)
4. Buttons: **Play Again** (primary), **Main Menu**, **Stats**

### Meta Spend Loop

- Player spends Glory on permanent upgrades (small increments)
- New unlock notification increases next-run anticipation
- **Target:** Player starts second run within 90 seconds of first death

---

## Dopamine Event Schedule

Designed hit frequency (Normal difficulty):

| Event | Target Frequency |
|-------|------------------|
| Enemy kill feedback | 1–8/sec ramping |
| XP gem pickup | 0.5–5/sec |
| Level-up | Every 25–90 sec (slows over time) |
| Upgrade choice | Same as level-up |
| Chest open | 2–4 per run |
| Evolution | 0–2 per run |
| Boss phase transition | 2–4 per boss |
| Near-death (<20% HP) | 2–5 per run |

---

## Level-Up Loop (Critical Sub-Loop)

```
XP threshold reached
  → Pause combat (timeScale = 0) OR slow-mo (timeScale = 0.15) [config: slow-mo default]
  → Play level-up sting + flash
  → Roll 3 upgrade options (weighted)
  → Player selects (keys 1/2/3 or click)
  → Apply upgrade immediately
  → Resume combat
  → Spawn bonus fodder pack (5 slimes) for immediate payoff
```

### Upgrade Roll Timing

- Roll occurs at XP threshold, not during pause open (prevents reroll exploits)
- `bonusFodderPack` spawns 500ms after resume

---

## Boss Loop

```
Boss spawn warning (3s telegraph)
  → Clear fodder density in 400px radius
  → Boss enters + intro HP bar
  → Phase 1 (100%-60% HP)
  → Phase 2 (60%-30% HP) — new attack pattern
  → Phase 3 (30%-0% HP) — enrage
  → Death explosion + chest + XP bomb (50 small gems)
  → Resume horde spawning at ×1.5 for 30s
```

---

## Run End Loop

### On Death

```
HP <= 0
  → Death VFX + slow-mo 0.5s
  → Freeze gameplay
  → Show death stats
  → Calculate Glory
  → Save meta progress (async)
  → Offer replay
```

### On Victory (20:00)

```
Timer >= 1200s
  → Victory sting
  → Invulnerable 3s
  → Clear remaining enemies (optional spectacle)
  → Victory stats + bonus Glory
  → Unlock check
```

---

## Formulas

### Spawn Rate During Run

```
spawnRate(t) = baseSpawnRate × phaseMult × difficultyMult × (1 + 0.03 × floor(t/60))
```

| Phase | phaseMult |
|-------|-----------|
| WARMUP | 1.0 |
| ESCALATION | 1.4 |
| POWER_SPIKE | 1.8 |
| BOSS_WINDOW | 1.2 (during boss: 0.3) |
| OVERDRIVE | 2.2 |
| SUDDEN_DEATH | 2.8 |

### Expected Level at Minute M (Normal)

```
expectedLevel(M) ≈ floor(2 + 3.5 × M - 0.08 × M²)
```

| M | Expected Level |
|---|----------------|
| 3 | 9 |
| 6 | 17 |
| 10 | 26 |
| 15 | 33 |
| 20 | 38 |

---

## Edge Cases

| Case | Behavior |
|------|----------|
| Pause during level-up | Level-up UI remains; timers paused |
| Boss + level-up | Slow-mo level-up; boss AI paused |
| Quit during results | Still save meta rewards |
| AFK at spawn | Enemies accumulate; death likely — intentional |
| Tab away | Auto-pause if `settings.pauseOnBlur = true` |

---

## Scaling Logic (Difficulty Integration)

Each phase increases:

- `enemyHpMult` by +8% per phase transition
- `enemyDamageMult` by +5% per phase transition
- `spawnBudget` by phase table above

---

## Future Expansion

- **Mid-run events:** Meteor shower, friendly NPC
- **Player-chosen phase mutators** at minute 5
- **Challenge modes** altering loop timing (12-min rush)
- **Co-op:** Shared boss HP, revive window

---

## Implementation Notes

```typescript
// RunLoopController.ts — pseudocode
class RunLoopController {
  private phase: RunPhase = RunPhase.COUNTDOWN;
  private runTimeSec = 0;
  private eventBus: RunEventBus;

  update(dt: number) {
    if (this.isPaused) return;
    this.runTimeSec += dt;
    this.checkPhaseTransitions();
    this.emitTimedEvents();
  }

  private checkPhaseTransitions() {
    const t = this.runTimeSec;
    if (t >= 1200 && this.phase !== RunPhase.VICTORY) this.setPhase(RunPhase.SUDDEN_DEATH);
    if (t >= 1200 && this.playerAlive) this.triggerVictory();
    // ... phase thresholds at 180, 360, 600, 900, 1200
  }
}
```

---

## QA Validation Checklist

- [ ] First level-up occurs 8–20s in 10 playtests
- [ ] No phase transition without UI flash/log
- [ ] Boss spawns exactly at 10:00 ±0.5s
- [ ] Victory triggers at 20:00 ±0.1s
- [ ] Replay button starts new run <2s load

---

*End of Core Game Loop*
