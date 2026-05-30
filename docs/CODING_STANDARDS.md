# Survivor Arena — Coding Standards

**Version:** 1.0.0

---

## Purpose

Define TypeScript, Phaser, React, and project conventions for consistent AI-generated and human-written code.

---

## TypeScript

### Strict Mode

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true
  }
}
```

### Types Over Interfaces

Prefer `interface` for entity shapes; `type` for unions.

```typescript
interface EnemyDefinition {
  id: string;
  baseHp: number;
}

type DamageType = 'physical' | 'fire' | 'lightning' | 'poison' | 'holy';
```

### No `any`

Use `unknown` + narrowing. Exception: Phaser internals with eslint-disable comment.

---

## File Organization

- One primary export per file for classes
- Colocate small helpers
- Max file length ~400 lines — split systems

---

## Naming

| Element | Style | Example |
|---------|-------|---------|
| Classes | PascalCase | `CombatSystem` |
| Functions | camelCase | `calculateDamage` |
| Constants | UPPER_SNAKE | `MAX_ENEMIES` |
| Config IDs | snake_case | `w_magic_bolt` |
| Private fields | prefix optional `_` or `private` TS | `private pool` |

---

## Phaser Conventions

### Scene Methods

```typescript
export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  create(): void { /* init systems */ }
  update(time: number, delta: number): void {
    const dt = delta / 1000;
    this.systems.forEach(s => s.update(dt));
  }
}
```

### Delta Time

Always convert to seconds: `delta / 1000`. Never assume 60 FPS.

### Object Creation

Use pools — `new Enemy()` only inside pool acquire.

---

## Zustand Conventions

```typescript
export const useRunStore = create<RunStore>((set, get) => ({
  runTimeSec: 0,
  tick: (dt) => set(s => ({ runTimeSec: s.runTimeSec + dt })),
}));
```

- Separate actions from state
- Phaser writes via `runStore.getState().actions.sync()` — avoid subscribe in hot loop

---

## Config Loading

```typescript
import arcBolt from '@config/weapons/w_magic_bolt.json';
import type { WeaponDefinition } from '@types/config';

export const WeaponRegistry = new Map<string, WeaponDefinition>([
  [arcBolt.id, arcBolt as WeaponDefinition],
]);
```

Validate configs at boot with Zod (recommended).

---

## Error Handling

```typescript
function loadConfig<T>(path: string, schema: ZodSchema<T>): T {
  const raw = require(path);
  return schema.parse(raw);
}
```

Gameplay: fail soft (skip spawn), log error. Boot: fail hard.

---

## Comments

- Document **why**, not what
- No commented-out code in main branch
- TODO format: `// TODO(v1.1): dash ability`

---

## Git Commit Messages

```
feat(weapons): add chakram boomerang behavior
fix(combat): contact damage cooldown same enemy
balance(spawn): reduce warmup tokens 0.6→0.5
docs(xp): clarify gem decomposition
```

---

## ESLint + Prettier

- eslint-config-next
- Prettier single quotes, trailing comma es5, 100 print width

---

## Performance Code Rules

1. No allocations in `update()` hot path — reuse objects
2. No `Array.filter` on 500 enemies every frame — use spatial hash
3. Cache `getState()` outside loops
4. Use `Phaser.GameObjects.Container` batching where possible

---

## Testing Requirements

- All formulas have unit tests
- Upgrade roller seed tests
- Snapshot tests for config validation

---

## AI Agent Instructions

When implementing:

1. Read relevant `docs/*.md` first
2. Place files per `FOLDER_STRUCTURE.md`
3. Use constants from `gameConstants.ts`
4. Wire events through `EventBus`
5. Add config JSON, not hardcoded magic numbers
6. Write unit test for new formulas

---

## Future Expansion

- Husky pre-commit lint
- Changesets for versioning
- API boundary types for multiplayer

---

*End of Coding Standards*
