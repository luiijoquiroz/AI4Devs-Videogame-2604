import { useReducer, useState } from 'react';
import { createInitialState, findThreat, reducer } from './game/state.ts';
import { Console } from './components/Console.tsx';
import { DefensePanel } from './components/DefensePanel.tsx';
import { IncomingThreat } from './components/IncomingThreat.tsx';
import { ThreatCard } from './components/ThreatCard.tsx';
import { ThreatManual } from './components/ThreatManual.tsx';
import { GameOver } from './components/GameOver.tsx';
import { Onboarding } from './components/Onboarding.tsx';

type Tab = 'ops' | 'manual';

const ONBOARDED_KEY = 'centinela.onboarded.v1';

function wasOnboarded(): boolean {
  try {
    return localStorage.getItem(ONBOARDED_KEY) === '1';
  } catch {
    return false;
  }
}

export function App() {
  const [state, dispatch] = useReducer(reducer, undefined, createInitialState);
  const [tab, setTab] = useState<Tab>('ops');
  const [showIntro, setShowIntro] = useState(() => !wasOnboarded());

  const finishIntro = () => {
    try {
      localStorage.setItem(ONBOARDED_KEY, '1');
    } catch {
      /* storage unavailable — intro just shows again next load */
    }
    setShowIntro(false);
  };

  const threat = findThreat(state.currentThreatId);
  const investing = state.phase === 'invest';
  const ended = state.phase === 'won' || state.phase === 'lost';

  return (
    <div className="soc-app">
      <Console state={state} />

      <nav className="tabs">
        <button
          className={`tab${tab === 'ops' ? ' tab--active' : ''}`}
          onClick={() => setTab('ops')}
        >
          Operaciones
        </button>
        <button
          className={`tab${tab === 'manual' ? ' tab--active' : ''}`}
          onClick={() => setTab('manual')}
        >
          Manual
        </button>
        <button
          className="btn btn--ghost intro-btn"
          onClick={() => setShowIntro(true)}
        >
          ? Intro
        </button>
      </nav>

      {tab === 'manual' ? (
        <ThreatManual />
      ) : (
        <div className="grid">
          <DefensePanel
            defenses={state.defenses}
            budget={state.budget}
            disabled={!investing}
            onBuy={(id) => dispatch({ type: 'BUY_DEFENSE', id })}
          />

          {investing ? (
            <IncomingThreat
              threat={threat}
              intelRevealed={state.intelRevealed}
              budget={state.budget}
              onBuyIntel={() => dispatch({ type: 'BUY_INTEL' })}
              onResolve={() => dispatch({ type: 'RESOLVE' })}
            />
          ) : state.lastResolution ? (
            <ThreatCard
              threat={threat}
              resolution={state.lastResolution}
              onNext={() => dispatch({ type: 'NEXT_SPRINT' })}
            />
          ) : null}
        </div>
      )}

      <section className="panel">
        <h2 className="panel__title">Registro</h2>
        <div className="log">
          {state.log.slice(-8).map((line, i) => (
            <div className="log__line" key={i}>
              {line}
            </div>
          ))}
        </div>
      </section>

      {ended && (
        <GameOver state={state} onRestart={() => dispatch({ type: 'RESTART' })} />
      )}

      {showIntro && <Onboarding onFinish={finishIntro} />}
    </div>
  );
}
