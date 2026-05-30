# Survivor Arena — Game Vision

**Version:** 1.0.0  
**Status:** Pre-Production Design Lock  
**Last Updated:** 2026-05-30

---

## Executive Summary

**Survivor Arena** is a browser-based 2D top-down arena survival roguelite where a lone survivor fights endless hordes, levels up in real time, and assembles broken-overpowered builds within 10–20 minute runs. The game optimizes for **instant fun** (first 30 seconds), **constant dopamine** (kills, level-ups, upgrades), and **"just one more run"** retention.

---

## Vision Statement

> *"You start as prey. You end as a walking apocalypse."*

The player enters a compact arena, receives a starter weapon, and immediately faces weak enemies. Within seconds they collect XP gems, hear satisfying kill feedback, and level up to choose their first upgrade. By minute 6 they feel powerful. By minute 15 they are screen-clearing. By minute 20 the game becomes deliberate chaos—a reward for surviving, not punishment.

---

## Design Pillars

| Pillar | Description | Success Metric |
|--------|-------------|----------------|
| **Instant Hook** | Fun within 30 seconds | 80%+ of playtesters reach Level 2 before 45s |
| **Power Fantasy Arc** | Weak → broken over 20 min | Player reports feeling "OP" by minute 10 |
| **Constant Feedback** | Every action has juice | ≥3 sensory channels per significant event |
| **Build Discovery** | Synergies feel discoverable | ≥12 viable end-run archetypes at launch |
| **Readable Chaos** | 500+ entities, still readable | Player can identify threats at glance |
| **Respect Time** | 10–20 min sessions | Median run length 14 min |

---

## Emotional Journey (Power Curve)

```
Power
  ▲
  │                                    ╱──── Chaos Tier
  │                               ╱───╱
  │                          ╱───╱
  │                     ╱───╱  Very Powerful
  │                ╱───╱
  │           ╱───╱  Comfortable
  │      ╱───╱
  │ ╱───╱  Vulnerable
  └──────────────────────────────────────► Time
    0    3    6    10   15   20 min
```

| Minute | Player State | Design Intent |
|--------|--------------|---------------|
| 0 | Weak, vulnerable, learning movement | Low enemy density, forgiving hitboxes |
| 3 | First build identity forming | Level 4–6, 2–3 weapons/upgrades |
| 6 | Comfortable, clearing packs | AoE online, pickup magnet feeling good |
| 10 | Very powerful | Evolution unlocked, boss defeated |
| 15 | Completely broken | Screen-wide damage, enemy HP scaling catches up |
| 20 | Absolute chaos | Swarm density max, survival = skill + build |

---

## Target Audience

### Primary: Casual–Mid-Core Hybrid

- **Age:** 16–40
- **Platform behavior:** Plays in browser during breaks; may return same day
- **Genre familiarity:** Knows Vampire Survivors or mobile survivors
- **Motivation:** Short sessions, build experimentation, score chasing

### Player Personas

**"The Break Player" (Casual)**  
Plays 1–2 runs per session. Wants immediate action, minimal menu friction, clear upgrade choices.

**"The Optimizer" (Mid-Core)**  
Tracks stats, chases achievements, experiments with synergies, engages meta progression.

**"The Score Hunter" (Mid-Core+)**  
Pushes difficulty tiers, speedruns bosses, compares leaderboard ranks.

---

## Core Fantasy

The player is an **Arena Survivor**—a gladiator dropped into a cursed coliseum where death is temporary but glory persists. Each run is a story of escalation: from scrambling away from slimes to standing still while hundreds dissolve in aura fire.

**Fantasy keywords:** Escalation, overload, spectacle, mastery, discovery.

---

## Competitive Positioning

| Game | What We Take | What We Do Differently |
|------|--------------|------------------------|
| Vampire Survivors | Passive weapons, XP gems, evolutions | Faster early hook, clearer telegraphs, arena boundaries |
| Brotato | Stat shop, build variety | No wave shop mid-run; upgrades via level-up only during run |
| Halls of Torment | Dark tone, ability synergies | Brighter VFX readability, shorter sessions |
| Soulstone Survivors | Skills + ultimates | Simpler input (move only), deeper weapon evolutions |

**Unique hook:** *Arena Shrinking Events* + *Evolution Trials* (mini-objectives during boss windows) create pacing spikes beyond pure horde scaling.

---

## Session Design

| Parameter | Value |
|-----------|-------|
| Target session | 10–20 minutes |
| Hard run cap | 25 minutes (Sudden Death phase) |
| Runs per session (target) | 2–4 |
| Time to first level-up | 8–15 seconds |
| Time to first upgrade choice | 10–20 seconds |
| Time to first evolution (if built) | 8–12 minutes |

---

## Monetization Philosophy (Future)

Launch: **Premium-free Web MVP** (no monetization). Architecture supports:

- Cosmetic skins (player silhouette, weapon VFX palettes)
- Arena themes
- Character unlock packs
- Supporter badge

**Never sell power** in meta progression. See `META_PROGRESSION.md`.

---

## Art Direction (High Level)

- **Camera:** Top-down, slight perspective fake via elliptical shadows
- **Palette:** High contrast enemies vs muted arena floor; VFX saturated
- **Silhouette readability:** Player = cool tones; enemies = warm/aggressive tones
- **Style:** Stylized 2D, chunky shapes, no pixel art constraint—vector-friendly sprites
- **Reference mood:** Arcade clarity + dark arena atmosphere

---

## Audio Direction (High Level)

- Layered music intensity tied to `ThreatTier` (see `AUDIO_DESIGN.md`)
- Kill sounds pitch-shift with combo streak
- Level-up stinger always cuts through mix
- See full spec in `AUDIO_DESIGN.md`

---

## Success Criteria (Launch)

| KPI | Target |
|-----|--------|
| First-run completion (survive 10 min) | ≥40% |
| D7 return (if tracked) | ≥25% |
| Average runs per session | ≥2.5 |
| Median FPS @ 300 enemies | ≥58 FPS |
| Crash-free sessions | ≥99.5% |
| Upgrade choice time (UX) | ≤5s median |

---

## Non-Goals (v1.0)

- Multiplayer (architecture prepared, not shipped)
- Mobile native ports
- Narrative campaign
- Crafting systems
- Real-money shop
- Procedural arena generation

---

## Team Handoff Notes

This vision doc is the **north star**. When systems conflict, prioritize:

1. Fun in first 30 seconds
2. Readable chaos at scale
3. Build diversity
4. Performance budget
5. Realism / lore

---

## Future Expansion (Vision Horizon)

- **Co-op (2-player):** Shared XP pool, revive mechanic
- **Daily mutators:** "Double projectiles, half HP"
- **Seasonal arenas:** Ice arena (slip), lava arena (DoT zones)
- **Character roster:** 6+ starters with unique passives
- **Endless mode:** Post-20 min leaderboard tier
- **Boss rush:** Meta unlock

---

## Document Map

| Doc | Purpose |
|-----|---------|
| `GAME_DESIGN_DOCUMENT.md` | Master GDD |
| `CORE_GAME_LOOP.md` | Minute-to-minute loop |
| `TECHNICAL_ARCHITECTURE.md` | Engineering blueprint |
| All other `docs/*.md` | System-specific specs |

---

## Glossary

| Term | Definition |
|------|------------|
| **Run** | Single arena attempt from start to death or victory |
| **Meta** | Persistent progression between runs |
| **Evolution** | Max-tier weapon transformation requiring build conditions |
| **ThreatTier** | Internal difficulty intensity scalar (1–10) |
| **Soft cap** | Diminishing returns applied after threshold |
| **Juice** | Combined VFX, SFX, shake, haptics (future) feedback |

---

*End of Game Vision*
