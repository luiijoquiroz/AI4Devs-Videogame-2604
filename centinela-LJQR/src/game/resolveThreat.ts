import type { Defense, Threat, Resolution } from './types.ts';

/**
 * resolveThreat — the ISOLATED damage logic. Pure function, no UI, no animation.
 *
 * Compares the level of the threat's relevant defense against its requirement:
 *   - level >= req      -> mitigated   (no damage)
 *   - level === req - 1 -> partial     (reduced damage; you bought time)
 *   - otherwise         -> breach      (full damage scaled by severity)
 *
 * Keeping this pure makes the game balance testable without touching render.
 */
export function resolveThreat(
  threat: Threat,
  defenses: readonly Defense[],
): Resolution {
  const relevant = defenses.find((d) => d.id === threat.defense);
  const level = relevant?.level ?? 0;

  if (level >= threat.req) {
    return { outcome: 'mitigated', budgetDelta: 0, confidenceDelta: 0, dataDelta: 0 };
  }

  if (level === threat.req - 1) {
    // Contained: the control was close enough to blunt the blow.
    const dmg = threat.severity;
    return {
      outcome: 'partial',
      budgetDelta: -dmg,
      confidenceDelta: -dmg * 2,
      dataDelta: -dmg,
    };
  }

  // Breach: no meaningful defense in place. Full impact across all resources.
  const dmg = threat.severity;
  return {
    outcome: 'breach',
    budgetDelta: -dmg * 2,
    confidenceDelta: -dmg * 5,
    dataDelta: -dmg * 4,
  };
}
