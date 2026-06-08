import type { Threat } from '../game/types.ts';
import { INTEL_COST } from '../game/economy.ts';

interface Props {
  threat: Threat;
  intelRevealed: boolean;
  budget: number;
  onBuyIntel: () => void;
  onResolve: () => void;
}

/** The sprint's incoming attack. Name + target are always visible; the entry
 *  vector stays masked until you spend on intelligence (optional recon). */
export function IncomingThreat({
  threat,
  intelRevealed,
  budget,
  onBuyIntel,
  onResolve,
}: Props) {
  return (
    <section className="panel incoming">
      <h2 className="panel__title">Amenaza entrante</h2>
      <div className="incoming__name">{threat.name}</div>
      <div className="incoming__target">Objetivo: {threat.target}</div>

      {intelRevealed ? (
        <div className="incoming__intel">
          <strong>Vector:</strong> {threat.vector}
        </div>
      ) : (
        <p className="incoming__masked">
          Vector sin identificar. Compra inteligencia para verlo antes de resolver.
        </p>
      )}

      <div className="incoming__actions">
        <button
          className="btn btn--ghost"
          disabled={intelRevealed || budget < INTEL_COST}
          onClick={onBuyIntel}
        >
          {intelRevealed ? 'Inteligencia ✓' : <>Inteligencia <span className="cost">${INTEL_COST}</span></>}
        </button>
        <button className="btn btn--amber" onClick={onResolve}>
          Enfrentar amenaza ▸
        </button>
      </div>
    </section>
  );
}
