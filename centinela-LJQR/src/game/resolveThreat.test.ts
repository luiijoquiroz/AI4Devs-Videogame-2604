import { describe, expect, it } from 'vitest';
import { resolveThreat } from './resolveThreat.ts';
import type { Defense, Threat } from './types.ts';

const threat: Threat = {
  id: 't',
  name: 'Test threat',
  target: 'deps',
  defense: 'pinning',
  req: 2,
  severity: 4,
  how: '',
  vector: '',
  fix: '',
};

const def = (level: number): Defense[] => [
  { id: 'pinning', name: 'Pinning', level, maxLevel: 3, baseCost: 4, blurb: '' },
];

describe('resolveThreat', () => {
  it('mitigates when defense level meets the requirement', () => {
    const r = resolveThreat(threat, def(2));
    expect(r.outcome).toBe('mitigated');
    expect(r.budgetDelta).toBe(0);
    expect(r.confidenceDelta).toBe(0);
    expect(r.dataDelta).toBe(0);
  });

  it('mitigates when defense exceeds the requirement', () => {
    expect(resolveThreat(threat, def(3)).outcome).toBe('mitigated');
  });

  it('partially contains when one level below requirement', () => {
    const r = resolveThreat(threat, def(1));
    expect(r.outcome).toBe('partial');
    expect(r.confidenceDelta).toBeLessThan(0);
    // partial damage is strictly lighter than a full breach
    const breach = resolveThreat(threat, def(0));
    expect(r.confidenceDelta).toBeGreaterThan(breach.confidenceDelta);
  });

  it('breaches when no relevant defense exists', () => {
    const r = resolveThreat(threat, def(0));
    expect(r.outcome).toBe('breach');
    expect(r.dataDelta).toBeLessThan(0);
  });

  it('breaches when the relevant defense is absent entirely', () => {
    expect(resolveThreat(threat, []).outcome).toBe('breach');
  });

  it('scales breach damage with severity', () => {
    const light = resolveThreat({ ...threat, severity: 1 }, def(0));
    const heavy = resolveThreat({ ...threat, severity: 5 }, def(0));
    expect(heavy.dataDelta).toBeLessThan(light.dataDelta);
  });
});
