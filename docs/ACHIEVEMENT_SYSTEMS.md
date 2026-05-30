# Survivor Arena — Achievement Systems

**Version:** 1.0.0

---

## Purpose

Define achievements, unlock conditions, rewards, tracking, and UI notifications.

---

## Player Experience Goals

- Achievements reward varied playstyles not just winning
- Pop-up satisfying but not blocking gameplay
- Long-term goals for optimizers

---

## Implementation Goals

- `AchievementRegistry` JSON-driven
- Evaluate on run end + key events
- Persist in save separate from meta

---

## Achievement Schema

```typescript
interface AchievementDefinition {
  id: string;
  name: string;
  description: string;
  icon: string;
  hidden?: boolean;
  condition: AchievementCondition;
  reward?: { glory?: number; unlockId?: string; title?: string };
  steamId?: string; // future
}
```

---

## Launch Achievement List (30)

| ID | Name | Condition | Reward |
|----|------|-----------|--------|
| `ach_first_blood` | First Blood | 1 kill | 50 Glory |
| `ach_survivor_5` | Still Standing | Survive 5 min | 100 Glory |
| `ach_survivor_10` | Arena Veteran | Survive 10 min | 200 Glory |
| `ach_survivor_20` | Legend | Win 20 min | 500 Glory + title |
| `ach_kills_1000` | Slayer | 1000 kills one run | 150 Glory |
| `ach_kills_5000` | Exterminator | 5000 kills one run | 300 Glory |
| `ach_level_20` | Power Surge | Reach Lv20 | 100 Glory |
| `ach_level_40` | Maxed Out | Reach Lv40 | 250 Glory |
| `ach_boss_revenant` | Ash to Ash | Defeat Ash Revenant | 200 Glory |
| `ach_boss_hydra` | Hydra Slayer | Defeat Cinder Hydra | 300 Glory |
| `ach_mini_boss` | Warm Up | Defeat mini-boss | 75 Glory |
| `ach_evolution` | Transcended | First evolution | 150 Glory |
| `ach_evolution_3` | Trinity | 3 evolutions one run | 400 Glory |
| `ach_weapons_6` | Arsenal | 6 weapons equipped | 100 Glory |
| `ach_passives_6` | Hoarder | 6 passives | 100 Glory |
| `ach_no_hit_5` | Untouchable? | 5 min no damage (hard) | 500 Glory |
| `ach_glass_cannon` | Glass Cannon | Win with <50 max HP build | 350 Glory |
| `ach_tank` | Walking Fortress | Win with 400+ HP | 200 Glory |
| `ach_runs_10` | Regular | 10 runs | Unlock Miasma |
| `ach_runs_50` | Addicted | 50 runs | Title "Dedicated" |
| `ach_glory_10k` | Glory Hound | Earn 10k total Glory | 0 |
| `ach_crit_100` | Critical Mass | 100 crits one run | 100 Glory |
| `ach_gold_500` | Rich Run | 500 gold one run | 75 Glory |
| `ach_nightmare_win` | Nightmare Cleared | Win Nightmare | 1000 Glory |
| `ach_speed_15` | Speedster | Win by exactly surviving 20:00 with >3500 kills | 400 Glory |
| `ach_weapon_master_blade` | Blade Master | 50k damage Circling Blades one run | 150 Glory |
| `ach_weapon_master_bolt` | Storm Caller | 50k Arc Bolt one run | 150 Glory |
| `ach_close_call` | Heartstopper | Win with <5 HP | 200 Glory |
| `ach_chest_10` | Treasure Hunter | 10 chests one run | 100 Glory |
| `ach_secret_001` | ??? | Die to boss in phase 3 | Hidden title |

---

## Evaluation Timing

| Type | When |
|------|------|
| Instant | During run (toast only, track flag) |
| Run end | Full evaluate + grant rewards |
| Meta cumulative | On glory earn, run count |

---

## Notification UX

```
Bottom-right toast: icon + name + 3s fade
If run-end unlock: show on results screen prominently
Hidden achievement: reveal name on unlock
```

Non-blocking queue max 3 visible.

---

## Edge Cases

| Case | Resolution |
|------|------------|
| Duplicate unlock | Idempotent |
| Achievements offline | Local only |
| Condition edge 999 kills | >= thresholds |

---

## Future Expansion

- Platform achievements (Steam)
- Daily achievements
- Achievement points leaderboard

---

## Implementation Notes

```typescript
class AchievementSystem {
  evaluateRun(run: RunState, stats: StatsSaveV1) {
    for (const ach of AchievementRegistry.all) {
      if (this.isUnlocked(ach.id)) continue;
      if (this.checkCondition(ach.condition, run, stats)) {
        this.unlock(ach);
      }
    }
  }
}
```

---

*End of Achievement Systems*
