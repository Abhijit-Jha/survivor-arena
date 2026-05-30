# Survivor Arena — Save Systems

**Version:** 1.0.0

---

## Purpose

Define persistent data storage, schema versioning, migration, and offline reliability.

---

## Player Experience Goals

- Progress never lost silently
- Settings remembered
- Fast load (<500ms meta read)

---

## Implementation Goals

- IndexedDB primary via `idb` or `localforage`
- JSON schema version field
- Export/import save (future)
- Optional cloud sync hook (future)

---

## Storage Keys

| Key | Content |
|-----|---------|
| `survivor_arena_meta_v1` | Meta progression |
| `survivor_arena_settings_v1` | Settings |
| `survivor_arena_stats_v1` | Lifetime statistics |
| `survivor_arena_achievements_v1` | Achievement flags |

No mid-run save v1.

---

## Meta Save Schema

```typescript
interface MetaSaveV1 {
  version: 1;
  glory: number;
  totalGloryEarned: number;
  upgrades: Record<string, number>; // tier 0-5
  unlocks: string[];
  lastPlayedAt: string; // ISO
  checksum?: number;
}
```

---

## Settings Save Schema

```typescript
interface SettingsSaveV1 {
  version: 1;
  audio: { master: number; music: number; sfx: number };
  accessibility: { shake: 'off' | 'reduced' | 'full'; particles: 'off' | 'low' | 'full'; colorblind: boolean };
  gameplay: { pauseOnBlur: boolean; showFps: boolean; showDamageNumbers: boolean };
}
```

---

## Statistics Save Schema

```typescript
interface StatsSaveV1 {
  version: 1;
  totalRuns: number;
  totalKills: number;
  totalTimeSec: number;
  bestTimeSec: number;
  bestKills: number;
  bossesDefeated: Record<string, number>;
  weaponStats: Record<string, { damage: number; kills: number }>;
  deaths: number;
  victories: number;
}
```

---

## Save Flow

### On Run End

```
1. Calculate rewards
2. Merge into meta (transaction)
3. Update statistics
4. Check achievements
5. Write IndexedDB async
6. Show results only after write success OR show warning
```

### On Settings Change

Debounced 500ms write.

---

## Version Migration

```typescript
function migrateSave(raw: unknown): MetaSaveV1 {
  const data = raw as { version?: number };
  if (!data.version || data.version < 1) return createDefaultMeta();
  // future: if version === 1 migrate to 2
  return data as MetaSaveV1;
}
```

---

## Corruption Handling

```
try parse → fail checksum → offer reset with backup export
keep lastKnownGood copy on each successful write
```

---

## Edge Cases

| Case | Resolution |
|------|------------|
| Private browsing quota | Warn; session-only meta |
| Concurrent tabs | Last write wins + storage event sync |
| User clears site data | Expected loss; optional export reminder |

---

## Future Expansion

- Cloud save via account
- Run replay ghosts
- Save encryption (low priority)

---

## Implementation Notes

```typescript
// lib/save/SaveManager.ts
export class SaveManager {
  async loadMeta(): Promise<MetaSaveV1> {
    const raw = await localforage.getItem<string>(KEY_META);
    if (!raw) return createDefaultMeta();
    return migrateSave(JSON.parse(raw));
  }
  
  async saveMeta(meta: MetaSaveV1): Promise<void> {
    meta.checksum = simpleChecksum(meta);
    await localforage.setItem(KEY_META, JSON.stringify(meta));
  }
}
```

---

*End of Save Systems*
