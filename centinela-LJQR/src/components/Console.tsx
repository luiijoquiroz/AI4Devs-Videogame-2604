import type { GameState } from '../game/state.ts';
import { TOTAL_SPRINTS } from '../game/economy.ts';

interface Props {
  state: GameState;
}

/** SOC shell HUD: brand + live resource readouts. */
export function Console({ state }: Props) {
  return (
    <header className="hud">
      <div className="hud__brand">
        CENTINELA
        <small>SOC DEFENSE STRATEGY</small>
      </div>

      <div className="hud__stats">
        <div className="stat stat--sprint">
          <span className="stat__label">Sprint</span>
          <span className="stat__value">
            {state.sprint}/{TOTAL_SPRINTS}
          </span>
        </div>

        <div className="stat stat--budget">
          <span className="stat__label">Presupuesto</span>
          <span className="stat__value">${state.budget}</span>
        </div>

        <div className="stat stat--confidence">
          <span className="stat__label">Confianza</span>
          <span className="stat__value">{state.confidence}</span>
          <div
            className={`meter meter--confidence${state.confidence <= 30 ? ' meter--low' : ''}`}
          >
            <div className="meter__fill" style={{ width: `${state.confidence}%` }} />
          </div>
        </div>

        <div className="stat stat--data">
          <span className="stat__label">Datos</span>
          <span className="stat__value">{state.data}</span>
          <div
            className={`meter meter--data${state.data <= 30 ? ' meter--low' : ''}`}
          >
            <div className="meter__fill" style={{ width: `${state.data}%` }} />
          </div>
        </div>
      </div>
    </header>
  );
}
