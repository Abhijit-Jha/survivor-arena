import { describe, expect, it } from 'vitest';
import { xpRequired, cumulativeXp, calculateIncomingDamage, gloryFromRun } from '@/lib/formulas';

describe('xpRequired', () => {
  it('level 1 requires 10 xp', () => {
    expect(xpRequired(1)).toBe(10);
  });

  it('cumulative xp to reach level 10 from formula', () => {
    expect(cumulativeXp(9)).toBe(839);
  });
});

describe('calculateIncomingDamage', () => {
  it('applies armor reduction', () => {
    expect(calculateIncomingDamage(100, 100)).toBe(50);
  });

  it('minimum 1 damage', () => {
    expect(calculateIncomingDamage(1, 9999)).toBe(1);
  });
});

describe('gloryFromRun', () => {
  it('awards victory bonus', () => {
    const g = gloryFromRun(1200, 100, 30, 1, true, 1, false);
    expect(g).toBeGreaterThan(500);
  });
});
