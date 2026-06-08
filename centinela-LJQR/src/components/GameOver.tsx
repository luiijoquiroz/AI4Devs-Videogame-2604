import type { GameState } from '../game/state.ts';

interface Props {
  state: GameState;
  onRestart: () => void;
}

/** Terminal overlay for win ('won') and loss ('lost'). */
export function GameOver({ state, onRestart }: Props) {
  const won = state.phase === 'won';
  return (
    <div className="overlay">
      <div className="overlay__box">
        <h1 className={`overlay__title overlay__title--${won ? 'win' : 'lose'}`}>
          {won ? 'OPERACION SEGURA' : 'BRECHA TOTAL'}
        </h1>
        <p className="overlay__summary">
          {won
            ? `Sobreviviste los ${state.sprint} sprints. Confianza ${state.confidence}, datos ${state.data}.`
            : `La operacion cayo en el sprint ${state.sprint}. Confianza ${state.confidence}, datos ${state.data}.`}
        </p>
        <button className={`btn ${won ? '' : 'btn--danger'}`} onClick={onRestart}>
          Nueva partida ▸
        </button>
      </div>
    </div>
  );
}
