# Survivor Arena — Statistics Systems

**Version:** 1.0.0

---

## Purpose

Define lifetime and per-run stat tracking, aggregation, display, and telemetry hooks.

---

## Player Experience Goals

- Players see improvement over time
- Run comparison motivates replay
- Weapon damage breakdown enables build optimization

---

## Implementation Goals

- `StatisticsService` updates on events
- Persisted in save file
- Run stats snapshot on end merged to lifetime

---

## Stat Categories

### Lifetime Stats

| Stat ID | Description |
|---------|-------------|
| `totalRuns` | Run count |
| `totalKills` | All kills |
| `totalTimeSec` | Time in runs |
| `totalDeaths` | Deaths |
| `totalVictories` | 20 min wins |
| `totalGloryEarned` | Glory sum |
| `bestTimeSec` | Longest survival |
| `bestKillsRun` | Most kills one run |
| `bestLevelRun` | Highest level |
| `bestDamageRun` | Most damage one run |
| `bossKills` | Per boss ID |
| `weaponDamage` | Per weapon ID total |
| `weaponKills` | Per weapon ID |
| `favoriteWeapon` | Derived highest damage |

### Per-Run Stats (Results Screen)

| Stat | Source |
|------|--------|
| Time survived | runTimeSec |
| Kills | kill counter |
| Level | level |
| Damage dealt | combat tracker |
| Damage taken | combat tracker |
| Crits | crit counter |
| Gold | run gold |
| Chests opened | chest counter |
| Evolutions | list |
| Upgrades taken | list count |
| DPS avg | damage / time |

---

## Aggregation Formulas

```
avgRunLength = totalTimeSec / totalRuns
killsPerMinute = totalKills / (totalTimeSec / 60)
winRate = totalVictories / totalRuns
```

---

## Personal Bests

Update when:

```
if run.timeSec > bestTimeSec: bestTimeSec = run.timeSec
if run.kills > bestKillsRun: bestKillsRun = run.kills
// etc.
```

Store date achieved optional for display.

---

## Statistics UI

**Statistics Screen** sections:

1. Overview cards (runs, kills, time, win rate)
2. Records (best time, kills, damage)
3. Weapon chart (horizontal bar top 8 weapons by damage)
4. Boss tally
5. Recent runs table (last 10, session only memory — optional not persisted v1)

---

## Event Hooks

```typescript
eventBus.on('KILL', (e) => stats.incrementKills(e.enemyType));
eventBus.on('DAMAGE_DEALT', (e) => stats.addWeaponDamage(e.weaponId, e.amount));
eventBus.on('RUN_END', (e) => stats.mergeRun(e.snapshot));
```

---

## Edge Cases

| Case | Resolution |
|------|------------|
| Quit early | Still counts run, partial stats |
| Cheat engine | Client-side only — no competitive integrity v1 |
| Overflow | Use BigInt or cap display 999M |

---

## Telemetry (Optional Analytics)

If enabled via consent:

- Anonymous session ID
- FPS percentiles
- Average run length
- Death minute histogram

No PII. Off by default.

---

## Future Expansion

- Leaderboards (server validated)
- Run history replay list
- Export CSV

---

## Implementation Notes

```typescript
interface RunStatsSnapshot {
  timeSec: number;
  kills: number;
  level: number;
  damageDealt: number;
  damageTaken: number;
  gold: number;
  weaponDamage: Record<string, number>;
  bossesDefeated: string[];
  victory: boolean;
}

class StatisticsService {
  mergeRun(snapshot: RunStatsSnapshot) {
    this.lifetime.totalRuns++;
    this.lifetime.totalKills += snapshot.kills;
    // ...
    this.save();
  }
}
```

---

*End of Statistics Systems*
