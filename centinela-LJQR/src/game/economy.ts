import type { Defense } from './types.ts';

/** Economy tuning. Costs scale with level so you can never buy everything
 *  in one sprint — that scarcity is what forces prioritisation. */

export const STARTING_BUDGET = 10;
export const SPRINT_INCOME = 8; // top-up granted at the start of each sprint
export const TOTAL_SPRINTS = 5;
export const INTEL_COST = 2; // reveal the incoming vector before resolving

export const STARTING_CONFIDENCE = 100;
export const STARTING_DATA = 100;

/** Cost to raise a defense from its current level to the next one.
 *  Linear-with-level growth: baseCost * (level + 1). */
export function upgradeCost(defense: Defense): number {
  return defense.baseCost * (defense.level + 1);
}

export function canUpgrade(defense: Defense): boolean {
  return defense.level < defense.maxLevel;
}
