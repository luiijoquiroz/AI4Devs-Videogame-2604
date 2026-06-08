import type { Defense, DefenseId, Resolution, Threat } from './types.ts';
import { DEFENSES } from '../data/defenses.ts';
import { THREATS } from '../data/threats.ts';
import { resolveThreat } from './resolveThreat.ts';
import {
  INTEL_COST,
  SPRINT_INCOME,
  STARTING_BUDGET,
  STARTING_CONFIDENCE,
  STARTING_DATA,
  TOTAL_SPRINTS,
  canUpgrade,
  upgradeCost,
} from './economy.ts';

/** Phase of a single sprint, plus the two terminal states. */
export type Phase = 'invest' | 'outcome' | 'won' | 'lost';

export interface GameState {
  sprint: number; // 1..TOTAL_SPRINTS
  budget: number;
  confidence: number; // reputation; reaching 0 loses
  data: number; // what you protect; reaching 0 loses
  defenses: Defense[];
  deck: string[]; // ordered threat ids, one consumed per sprint
  currentThreatId: string;
  intelRevealed: boolean;
  phase: Phase;
  lastResolution: Resolution | null;
  log: string[];
}

export type Action =
  | { type: 'BUY_DEFENSE'; id: DefenseId }
  | { type: 'BUY_INTEL' }
  | { type: 'RESOLVE' }
  | { type: 'NEXT_SPRINT' }
  | { type: 'RESTART' };

function shuffledDeck(): string[] {
  const ids = THREATS.map((t) => t.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = ids[i]!;
    const b = ids[j]!;
    ids[i] = b;
    ids[j] = a;
  }
  return ids;
}

export function findThreat(id: string): Threat {
  const t = THREATS.find((x) => x.id === id);
  if (!t) throw new Error(`CENTINELA: unknown threat "${id}"`);
  return t;
}

export function createInitialState(): GameState {
  const deck = shuffledDeck();
  return {
    sprint: 1,
    budget: STARTING_BUDGET,
    confidence: STARTING_CONFIDENCE,
    data: STARTING_DATA,
    defenses: DEFENSES.map((d) => ({ ...d })),
    deck,
    currentThreatId: deck[0]!,
    intelRevealed: false,
    phase: 'invest',
    lastResolution: null,
    log: [`Sprint 1 iniciado. Presupuesto: $${STARTING_BUDGET}.`],
  };
}

const clampPct = (n: number): number => Math.max(0, Math.min(100, n));

export function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'BUY_DEFENSE': {
      if (state.phase !== 'invest') return state;
      const idx = state.defenses.findIndex((d) => d.id === action.id);
      if (idx === -1) return state;
      const def = state.defenses[idx]!;
      if (!canUpgrade(def)) return state;
      const cost = upgradeCost(def);
      if (state.budget < cost) return state;

      const defenses = state.defenses.slice();
      defenses[idx] = { ...def, level: def.level + 1 };
      return {
        ...state,
        budget: state.budget - cost,
        defenses,
        log: [
          ...state.log,
          `${def.name} → nivel ${def.level + 1} (−$${cost}).`,
        ],
      };
    }

    case 'BUY_INTEL': {
      if (state.phase !== 'invest' || state.intelRevealed) return state;
      if (state.budget < INTEL_COST) return state;
      return {
        ...state,
        budget: state.budget - INTEL_COST,
        intelRevealed: true,
        log: [...state.log, `Inteligencia adquirida (−$${INTEL_COST}).`],
      };
    }

    case 'RESOLVE': {
      if (state.phase !== 'invest') return state;
      const threat = findThreat(state.currentThreatId);
      const res = resolveThreat(threat, state.defenses);

      const budget = Math.max(0, state.budget + res.budgetDelta);
      const confidence = clampPct(state.confidence + res.confidenceDelta);
      const data = clampPct(state.data + res.dataDelta);

      const verdict =
        res.outcome === 'mitigated'
          ? 'MITIGADO'
          : res.outcome === 'partial'
            ? 'CONTENCION PARCIAL'
            : 'BRECHA';

      const dead = confidence <= 0 || data <= 0;

      return {
        ...state,
        budget,
        confidence,
        data,
        lastResolution: res,
        phase: dead ? 'lost' : 'outcome',
        log: [
          ...state.log,
          `${threat.name}: ${verdict}.`,
          ...(dead ? ['Operacion comprometida. Fin de la partida.'] : []),
        ],
      };
    }

    case 'NEXT_SPRINT': {
      if (state.phase !== 'outcome') return state;
      if (state.sprint >= TOTAL_SPRINTS) {
        return {
          ...state,
          phase: 'won',
          log: [...state.log, 'Has sobrevivido los 5 sprints. CENTINELA en pie.'],
        };
      }
      const nextSprint = state.sprint + 1;
      const nextThreatId = state.deck[nextSprint - 1]!;
      return {
        ...state,
        sprint: nextSprint,
        budget: state.budget + SPRINT_INCOME,
        currentThreatId: nextThreatId,
        intelRevealed: false,
        lastResolution: null,
        phase: 'invest',
        log: [
          ...state.log,
          `Sprint ${nextSprint} iniciado. +$${SPRINT_INCOME} de presupuesto.`,
        ],
      };
    }

    case 'RESTART':
      return createInitialState();

    default:
      return state;
  }
}
