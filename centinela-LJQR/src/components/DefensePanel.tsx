import type { Defense, DefenseId } from '../game/types.ts';
import { canUpgrade, upgradeCost } from '../game/economy.ts';

interface Props {
  defenses: readonly Defense[];
  budget: number;
  disabled: boolean;
  onBuy: (id: DefenseId) => void;
}

/** Buy / upgrade defensive controls. Cost rises with level, so you can't
 *  max everything in one sprint — the scarcity forces prioritisation. */
export function DefensePanel({ defenses, budget, disabled, onBuy }: Props) {
  return (
    <section className="panel">
      <h2 className="panel__title">Controles defensivos</h2>
      {defenses.map((d) => {
        const cost = upgradeCost(d);
        const maxed = !canUpgrade(d);
        const affordable = budget >= cost;
        return (
          <div className="defense" key={d.id}>
            <div className="defense__main">
              <div className="defense__name">{d.name}</div>
              <div className="defense__blurb">{d.blurb}</div>
              <div className="defense__levels" aria-label={`nivel ${d.level} de ${d.maxLevel}`}>
                {Array.from({ length: d.maxLevel }, (_, i) => (
                  <span
                    key={i}
                    className={`pip${i < d.level ? ' pip--on' : ''}`}
                  />
                ))}
              </div>
            </div>
            <button
              className="btn"
              disabled={disabled || maxed || !affordable}
              onClick={() => onBuy(d.id)}
            >
              {maxed ? 'MAX' : <>Subir <span className="cost">${cost}</span></>}
            </button>
          </div>
        );
      })}
    </section>
  );
}
