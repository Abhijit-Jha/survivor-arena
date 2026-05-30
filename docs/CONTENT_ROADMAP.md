# Survivor Arena — Content Roadmap

**Version:** 1.0.0

---

## Purpose

Define release phases, content delivery schedule, MVP scope, and post-launch expansion priorities.

---

## Release Phases

### Phase 0 — Foundation (Weeks 1-4)

**Goal:** Vertical slice playable

| Deliverable | Status Target |
|-------------|---------------|
| Player movement + arena | ✓ |
| 1 weapon (Arc Bolt) | ✓ |
| 2 enemies (Slime, Bat) | ✓ |
| XP + leveling + 5 stat upgrades | ✓ |
| Basic HUD | ✓ |
| 60 FPS @ 100 enemies | ✓ |

### Phase 1 — MVP (Weeks 5-10)

**Goal:** Shippable web game

| Content | Count |
|---------|-------|
| Weapons | 8 |
| Passives | 12 |
| Enemies | 18 |
| Bosses | 3 |
| Evolutions | 8 |
| Achievements | 30 |
| Meta upgrades | 6 tracks × 5 tiers |
| Difficulty tiers | 4 |

Systems complete per docs folder.

### Phase 2 — Polish (Weeks 11-14)

- Audio full implementation
- Particle polish pass
- Balance sim + tuning
- Accessibility pass
- Performance 500 enemy target
- Bug bash

### Phase 3 — Launch (Week 15)

- itch.io / web deploy
- Trailer
- Press kit

### Phase 4 — Post-Launch (Month 2-6)

| Month | Content Drop |
|-------|--------------|
| M2 | Character #2 Berserker, 2 weapons |
| M3 | Daily mutator system |
| M4 | Arena #2 Frost Pit |
| M5 | Endless mode + leaderboard |
| M6 | Co-op beta |

---

## MVP Scope Boundaries

### In Scope v1.0

- Single character
- Single arena
- Full meta loop
- 4 difficulties (Nightmare gated)
- Local save

### Out of Scope v1.0

- Multiplayer
- Mid-run save
- Shop gold spending
- Narrative campaign
- Mobile touch controls

---

## Content Addition Pipeline

```
Design doc update → JSON config → Art asset → SFX → Implement behavior → QA checklist → Balance sim
```

New weapon minimum deliverables:

- `WeaponDefinition` JSON
- Behavior class or config-driven pattern
- Icon 32×32
- SFX 1-2
- Evolution definition
- Pool tuning entry

---

## Balance Patch Cadence

- Week 1 post-launch: hotfix only
- Monthly: balance pass from telemetry
- Major: new content drops

---

## Risk Register

| Risk | Mitigation |
|------|------------|
| Performance at 500 enemies | Object pooling, LOD — see PERFORMANCE |
| Scope creep | Roadmap gates |
| Balance degeneracy | Sim + soft caps |
| Browser compatibility | Chrome/Firefox/Safari test matrix |

---

## Future Expansion Backlog (Prioritized)

1. **Endless leaderboard mode** — High engagement, moderate dev
2. **Second playable character** — Replayability
3. **Daily challenges** — Retention
4. **Co-op** — Major engineering
5. **Procedural arenas** — Content variety
6. **Weapon fusion** — Depth for veterans
7. **Seasonal events** — Live ops
8. **Steam wrapper** — Distribution

---

## Version Numbering

```
MAJOR.MINOR.PATCH
MAJOR: breaking save / large content
MINOR: new weapons/enemies
PATCH: balance/bugs
```

Launch: **1.0.0**

---

## Document Maintenance

When adding content, update:

- Relevant system doc
- `GAME_DESIGN_DOCUMENT.md` tables
- `config/*.json`
- This roadmap status

---

*End of Content Roadmap*
