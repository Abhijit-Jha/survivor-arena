# Survivor Arena — Testing Strategy

**Version:** 1.0.0

---

## Purpose

Define unit, integration, simulation, manual QA, and performance testing approaches for Survivor Arena.

---

## Testing Pyramid

```
        ┌─────────────┐
        │  Manual QA  │  Playtests, checklists
        ├─────────────┤
        │ Integration │  Run loop, scene boot
        ├─────────────┤
        │   Unit      │  Formulas, rollers, configs
        └─────────────┘
        │  Sim/Headless│  Balance DPS sim
```

---

## Tools

| Tool | Use |
|------|-----|
| Vitest | Unit + integration |
| @testing-library/react | Menu components |
| Phaser headless (canvas mock) | System tests optional |
| Chrome DevTools | Performance |
| ESLint | Static analysis |

---

## Unit Tests (Required Coverage)

### Combat Formulas

```typescript
describe('calculateDamage', () => {
  it('applies armor reduction', () => {
    expect(calculateDamage(100, { armor: 100 })).toBe(50);
  });
  it('minimum 1 damage', () => {
    expect(calculateDamage(1, { armor: 9999 })).toBe(1);
  });
  it('crit multiplies damage', () => {
    expect(calculateDamage(100, {}, { crit: true, critDamage: 1.5 })).toBe(150);
  });
});
```

### XP / Leveling

```typescript
describe('xpRequired', () => {
  it('level 1 requires 10 xp', () => {
    expect(xpRequired(1)).toBe(10);
  });
  it('cumulative level 10 matches table', () => {
    expect(cumulativeXp(10)).toBe(841);
  });
});
```

### Upgrade Roller

```typescript
it('never offers 7th weapon when slots full', () => {
  const ctx = buildContext({ weapons: 6 });
  for (let i = 0; i < 100; i++) {
    const rolls = roller.roll(ctx, seededRng(i));
    expect(rolls.every(r => r.category !== 'weapon' || r.isUpgrade)).toBe(true);
  }
});
```

### Spawn Budget

```typescript
it('respects max concurrent', () => {
  const spawn = new SpawnSystem({ maxConcurrent: 80 });
  // simulate 10 seconds warmup
  expect(spawn.activeCount).toBeLessThanOrEqual(80);
});
```

### Soft Caps

```typescript
it('CDR soft caps at 50% base efficiency', () => {
  expect(applySoftCap(0.7, 0.5, 0.25)).toBeCloseTo(0.55);
});
```

---

## Config Validation Tests

```typescript
describe('config schemas', () => {
  it('all weapons valid', () => {
    for (const w of loadAllWeapons()) {
      expect(WeaponSchema.safeParse(w).success).toBe(true);
    }
  });
  it('enemy HP positive', () => {
    for (const e of loadAllEnemies()) {
      expect(e.baseHp).toBeGreaterThan(0);
    }
  });
});
```

---

## Integration Tests

### Run Loop Phase Transitions

```typescript
it('transitions to ESCALATION at 180s', () => {
  const run = new RunLoopController();
  run.update(180);
  expect(run.phase).toBe(RunPhase.ESCALATION);
});
```

### Save Round-Trip

```typescript
it('persists meta glory', async () => {
  const save = new SaveManager(memoryStorage);
  await save.saveMeta({ glory: 500, ... });
  const loaded = await save.loadMeta();
  expect(loaded.glory).toBe(500);
});
```

### Game Boot

```typescript
it('GameScene initializes without throw', async () => {
  const game = createTestGame();
  await waitForScene(game, 'GameScene');
  expect(game.scene.isActive('GameScene')).toBe(true);
  game.destroy(true);
});
```

---

## Balance Simulation (Headless)

```typescript
// scripts/balanceSim.ts
function simulateRun(build: Build, minutes: number, seed: number): SimResult {
  // Tick weapons vs scaled enemy HP without rendering
  // Return DPS curve, expected level, death minute
}

it('average player survives minute 12 on Normal', () => {
  const results = MonteCarlo(simulateRun, 1000);
  expect(results.medianDeathMinute).toBeGreaterThan(12);
});
```

Run in CI weekly or on balance config changes.

---

## Performance Tests

### Manual Protocol

1. Enable FPS overlay
2. Play Normal run to minute 15
3. Record min/avg FPS
4. Force stress: debug spawn 600 slimes
5. Pass if avg ≥55 FPS

### Automated (Optional)

```typescript
// Record frame times from Phaser loop in test harness
expect(avgFrameTime).toBeLessThan(18);
```

---

## Manual QA Checklists

### Smoke Test (Every Build)

- [ ] Menu loads
- [ ] Start run
- [ ] Move all directions
- [ ] Kill enemy + XP pickup
- [ ] Level up + pick upgrade
- [ ] Pause/resume
- [ ] Die → results → glory saved
- [ ] Replay works

### Full Run Test (Weekly)

- [ ] Mini-boss 6:00
- [ ] Boss 10:00 + loot
- [ ] Evolution triggers
- [ ] Second boss 18:00
- [ ] Victory 20:00
- [ ] All difficulties boot

### UX Test

- [ ] First level-up <20s
- [ ] Upgrade readable
- [ ] Boss telegraphs visible
- [ ] Audio not clipping
- [ ] Reduced motion respected

### Browser Matrix

| Browser | Version | Pass |
|---------|---------|------|
| Chrome | Latest | |
| Firefox | Latest | |
| Safari | Latest macOS | |
| Edge | Latest | |

---

## Regression Tracking

Maintain `tests/regression/` for fixed bugs:

```
issue-042-contact-damage-double-hit.test.ts
```

---

## CI Pipeline

```yaml
# .github/workflows/test.yml
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - run: npm ci
      - run: npm run lint
      - run: npm run test:unit
      - run: npm run test:config
```

---

## Edge Case Test Catalog

| ID | Scenario | Expected |
|----|----------|----------|
| EC-01 | Level-up during pause | Queued |
| EC-02 | 600 enemy cap | Queue spawns |
| EC-03 | Projectile pool full | Skip spawn no crash |
| EC-04 | Quit at 0:30 | 10 min glory minimum |
| EC-05 | Evolution decline | Blacklist 3 levels |
| EC-06 | Tab blur pause | Timers stop |

---

## Future Expansion

- Playwright E2E full run
- Visual regression screenshots
- Fuzz test upgrade roller
- Multiplayer soak tests

---

## Definition of Done (Feature)

1. Unit tests for formulas
2. Config JSON validated
3. Manual smoke pass
4. Document updated
5. No frame budget regression >10%

---

*End of Testing Strategy*
