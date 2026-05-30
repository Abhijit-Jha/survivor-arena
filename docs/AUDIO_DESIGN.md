# Survivor Arena — Audio Design

**Version:** 1.0.0

---

## Purpose

Define music layers, SFX catalog, mixing priorities, adaptive intensity, and implementation via Web Audio.

---

## Player Experience Goals

- Immediate audio feedback on kills and pickups
- Music intensity matches on-screen chaos
- Level-up and boss stingers always audible
- Not fatiguing over 20 minutes

---

## Implementation Goals

- Phaser sound manager + Web Audio API
- Sprite sheets for SFX where possible
- Channel limits per category
- Mute/persist via settings save

---

## Audio Channels

| Channel | Max Concurrent | Priority |
|---------|----------------|----------|
| Music | 1 (layered stems) | Low duck |
| UI | 2 | High |
| Player | 3 | High |
| Combat | 12 | Medium |
| Ambient | 4 | Low |

---

## Music System

### Adaptive Layers (Stems)

| Layer | ThreatTier Trigger | Content |
|-------|-------------------|---------|
| Base | Always | Low pulse drums |
| Mid | ≥3 | Bass + rhythm |
| High | ≥6 | Full percussion |
| Chaos | ≥8 | Distortion + choir hit |

Crossfade 2s between layer additions.

### Boss Music

- Swap to boss track on boss spawn
- Return to layered music 5s post-death crossfade

### Tracks (Launch)

| ID | Use | BPM |
|----|-----|-----|
| `music_menu` | Main menu | 90 |
| `music_run_base` | Run layers 0-2 | 120 |
| `music_run_intense` | Layer 3+ | 140 |
| `music_boss` | Boss fights | 150 |
| `music_victory` | Victory screen | 100 |
| `music_death` | Death screen | 80 |

---

## SFX Catalog

### Combat

| ID | Trigger | Pitch Var | Volume |
|----|---------|-----------|--------|
| `sfx_hit_light` | Fodder hit | ±5% | 0.3 |
| `sfx_hit_heavy` | Tank hit | ±3% | 0.5 |
| `sfx_crit` | Crit | +2 semitones | 0.6 |
| `sfx_kill` | Enemy death | ±8% | 0.35 |
| `sfx_kill_streak` | 10 kills/2s | rising pitch | 0.5 |

### Player

| ID | Trigger | Volume |
|----|---------|--------|
| `sfx_player_hurt` | Take damage | 0.7 |
| `sfx_player_hurt_low` | HP <25% | 0.8 |
| `sfx_player_death` | Death | 1.0 |

### Pickups & Progression

| ID | Trigger | Volume |
|----|---------|--------|
| `sfx_xp_small` | Small gem | 0.2 |
| `sfx_xp_large` | Large+ gem | 0.4 |
| `sfx_level_up` | Level up | 0.9 |
| `sfx_upgrade_pick` | Upgrade chosen | 0.7 |
| `sfx_evolution` | Evolution | 1.0 |
| `sfx_chest` | Chest open | 0.6 |

### Boss

| ID | Trigger |
|----|---------|
| `sfx_boss_spawn` | Warning |
| `sfx_boss_phase` | Phase change |
| `sfx_boss_death` | Kill |

---

## Kill Pitch Scaling

```
pitch = basePitch × (1 + min(0.3, killStreak × 0.01))
reset streak after 2s no kill
```

Creates dopamine ramp during dense kills.

---

## Mix Ducking

When `sfx_level_up` or `sfx_boss_spawn` plays:

```
musicVolume × 0.6 for duration + 500ms recovery
```

---

## Volume Defaults

| Category | Default |
|----------|---------|
| Master | 80% |
| Music | 70% |
| SFX | 100% |
| UI | 90% |

---

## Performance

- Preload all SFX at run start (~2MB budget)
- Stream music (~5MB total)
- Pool 20 AudioBufferSource nodes

---

## Edge Cases

| Case | Resolution |
|------|------------|
| Browser autoplay block | Unlock on first click in menu |
| Tab mute | Optional pause music |
| Same SFX spam | Max 12 combat; drop oldest |
| Missing asset | Silent fail + console warn |

---

## Future Expansion

- Positional audio for off-screen threats
- Voice barks for characters
- User music mute per stem

---

## Implementation Notes

```typescript
class AudioDirector {
  setThreatTier(tier: number) {
    if (tier >= 8 && !this.chaosLayer) this.addLayer('chaos');
    else if (tier >= 6 && !this.highLayer) this.addLayer('high');
    // ...
  }
  
  playSfx(id: string, config?: { pitch?: number; volume?: number }) {
    if (this.combatChannel.count >= 12) this.dropOldestCombat();
    this.sound.play(id, config);
  }
}
```

---

*End of Audio Design*
