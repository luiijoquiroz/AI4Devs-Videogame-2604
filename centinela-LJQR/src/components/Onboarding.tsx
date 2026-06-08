import { useEffect, useState } from 'react';
import { AttackScene } from './AttackScene.tsx';
import { sceneFor } from '../data/scenes.ts';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion.ts';
import { STARTING_BUDGET, TOTAL_SPRINTS } from '../game/economy.ts';

interface Props {
  onFinish: () => void;
}

const STEPS = ['Contexto', 'Cómo se juega', 'La amenaza', 'Las reglas'] as const;

/** Pre-game onboarding: 3–5 short steps, skippable and replayable. Each concept
 *  is revealed with a purposeful micro-interaction (the animation clarifies,
 *  not decorates). Honors prefers-reduced-motion (CSS + JS guards). */
export function Onboarding({ onFinish }: Props) {
  const [step, setStep] = useState(0);
  const last = STEPS.length - 1;

  const next = () => setStep((s) => Math.min(last, s + 1));
  const back = () => setStep((s) => Math.max(0, s - 1));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFinish();
      else if (e.key === 'ArrowRight') setStep((s) => Math.min(last, s + 1));
      else if (e.key === 'ArrowLeft') setStep((s) => Math.max(0, s - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [last, onFinish]);

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="Introducción a CENTINELA">
      <div className="ob">
        <header className="ob__head">
          <div className="hud__brand">
            CENTINELA
            <small>BRIEFING — PASO {step + 1}/{STEPS.length}</small>
          </div>
          <button className="btn btn--ghost ob__skip" onClick={onFinish}>
            Saltar intro ✕
          </button>
        </header>

        <div className="ob__body" key={step}>
          {step === 0 && <ContextStep />}
          {step === 1 && <LoopStep />}
          {step === 2 && <ThreatStep />}
          {step === 3 && <RulesStep />}
        </div>

        <footer className="ob__foot">
          <div className="ob__dots" role="tablist" aria-label="Pasos">
            {STEPS.map((label, i) => (
              <button
                key={label}
                className={`ob__dot${i === step ? ' ob__dot--on' : ''}`}
                aria-label={`Paso ${i + 1}: ${label}`}
                aria-selected={i === step}
                role="tab"
                onClick={() => setStep(i)}
              />
            ))}
          </div>

          <div className="ob__nav">
            <button className="btn btn--ghost" onClick={back} disabled={step === 0}>
              ◂ Atrás
            </button>
            {step < last ? (
              <button className="btn" onClick={next}>
                Siguiente ▸
              </button>
            ) : (
              <button className="btn btn--amber" onClick={onFinish}>
                Iniciar primera partida ▸
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}

/* ----------------------------- Step 1: Context ---------------------------- */

function ContextStep() {
  const line = useTypewriter(
    'Eres el líder de seguridad de una startup en crecimiento.',
  );
  return (
    <section className="ob-step">
      <p className="ob-console">
        <span className="ob-console__prompt">soc@centinela:~$</span> {line}
        <span className="ob-caret" aria-hidden="true" />
      </p>
      <p className="ob-step__lead ob-rise">
        Cada decisión protege —o expone— dos cosas. Si cualquiera llega a cero, caes.
      </p>
      <div className="ob-stakes">
        <Stake label="Confianza" value={100} accent="var(--primary)" delay={0} />
        <Stake label="Datos" value={100} accent="var(--violet)" delay={120} />
      </div>
      <p className="muted tiny ob-rise" style={{ animationDelay: '320ms' }}>
        Pensar como defensor obliga a priorizar bajo incertidumbre. De eso trata el juego.
      </p>
    </section>
  );
}

function Stake({
  label,
  value,
  accent,
  delay,
}: {
  label: string;
  value: number;
  accent: string;
  delay: number;
}) {
  return (
    <div className="ob-stake ob-rise" style={{ animationDelay: `${delay}ms` }}>
      <div className="stat__label">{label}</div>
      <div className="stat__value" style={{ color: accent }}>
        {value}
      </div>
      <div className="meter">
        <div
          className="meter__fill ob-fill"
          style={{ width: `${value}%`, background: accent, animationDelay: `${delay}ms` }}
        />
      </div>
    </div>
  );
}

/* ----------------------------- Step 2: Loop ------------------------------- */

const PHASES = [
  { icon: '◧', label: 'Invierte', desc: 'Sube controles con tu presupuesto.' },
  { icon: '◉', label: 'Inteligencia', desc: 'Opcional: revela el vector entrante.' },
  { icon: '⚔', label: 'Enfrenta', desc: 'Resuelves la amenaza del sprint.' },
  { icon: '▤', label: 'Aprende', desc: 'Ficha: cómo / vector / defensa.' },
] as const;

function LoopStep() {
  return (
    <section className="ob-step">
      <h3 className="ob-step__title">El bucle por sprints ({TOTAL_SPRINTS} en total)</h3>
      <BudgetDemo />
      <ol className="ob-loop">
        {PHASES.map((p, i) => (
          <li
            className="ob-loop__item ob-rise"
            key={p.label}
            style={{ animationDelay: `${i * 110}ms` }}
          >
            <span className="ob-loop__icon" aria-hidden="true">
              {p.icon}
            </span>
            <span className="ob-loop__n">{i + 1}</span>
            <div>
              <div className="ob-loop__label">{p.label}</div>
              <div className="muted tiny">{p.desc}</div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Micro-interaction: investing a control ticks the budget down and lights a
 *  pip — the core "spend to defend" loop, shown not told. */
function BudgetDemo() {
  const reduced = usePrefersReducedMotion();
  const spend = 4;
  const end = STARTING_BUDGET - spend;
  const [budget, setBudget] = useState(reduced ? end : STARTING_BUDGET);
  const [pips, setPips] = useState(reduced ? 1 : 0);

  useEffect(() => {
    if (reduced) return;
    setBudget(STARTING_BUDGET);
    setPips(0);
    const t1 = window.setTimeout(() => setPips(1), 700);
    let v = STARTING_BUDGET;
    const iv = window.setInterval(() => {
      v -= 1;
      setBudget(v);
      if (v <= end) window.clearInterval(iv);
    }, 130);
    // loop the demo so the concept lands even if glanced at
    const loop = window.setInterval(() => {
      setBudget(STARTING_BUDGET);
      setPips(0);
      window.setTimeout(() => setPips(1), 700);
      let vv = STARTING_BUDGET;
      const iv2 = window.setInterval(() => {
        vv -= 1;
        setBudget(vv);
        if (vv <= end) window.clearInterval(iv2);
      }, 130);
    }, 3200);
    return () => {
      window.clearTimeout(t1);
      window.clearInterval(iv);
      window.clearInterval(loop);
    };
  }, [reduced, end]);

  return (
    <div className="ob-budget">
      <div className="ob-budget__row">
        <span className="stat__label">Presupuesto</span>
        <span className="stat__value" style={{ color: 'var(--cyan)' }}>
          ${budget}
        </span>
      </div>
      <div className="defense" style={{ margin: 0 }}>
        <div className="defense__main">
          <div className="defense__name">MFA</div>
          <div className="defense__levels">
            {[0, 1, 2].map((i) => (
              <span key={i} className={`pip${i < pips ? ' pip--on' : ''}`} />
            ))}
          </div>
        </div>
        <span className="btn cost" aria-hidden="true">
          −${spend}
        </span>
      </div>
      <p className="muted tiny">
        El presupuesto es escaso: no alcanza para todo. Ahí está el dilema.
      </p>
    </div>
  );
}

/* ----------------------------- Step 3: Threat ----------------------------- */

function ThreatStep() {
  const scene = sceneFor('npm-postinstall');
  return (
    <section className="ob-step">
      <h3 className="ob-step__title">Cada amenaza es una cadena</h3>
      <p className="muted tiny ob-rise">
        Un payload viaja entre nodos. <span style={{ color: 'var(--amber)' }}>ámbar</span> = carga,{' '}
        <span style={{ color: 'var(--violet)' }}>violeta</span> = control,{' '}
        <span style={{ color: 'var(--danger)' }}>rojo</span> = exfiltración. Los nodos que caen pulsan.
      </p>
      {scene ? (
        <AttackScene key="ob-npm" scene={scene} />
      ) : (
        <p className="muted">Escena no disponible.</p>
      )}
      <p className="ob-step__lead ob-rise">
        Al resolverla recibes su <strong>ficha educativa</strong>: cómo funciona, su vector y la defensa correcta.
      </p>
    </section>
  );
}

/* ----------------------------- Step 4: Rules ------------------------------ */

const OUTCOMES = [
  {
    key: 'mitigated',
    glyph: '✓',
    title: 'Mitigado',
    rule: 'Defensa relevante ≥ nivel requerido. Sin daño.',
    cls: 'verdict--mitigated',
  },
  {
    key: 'partial',
    glyph: '◑',
    title: 'Contención parcial',
    rule: 'Un nivel por debajo. Daño reducido: ganaste tiempo.',
    cls: 'verdict--partial',
  },
  {
    key: 'breach',
    glyph: '✕',
    title: 'Brecha',
    rule: 'Sin defensa. Pierdes confianza, presupuesto y datos.',
    cls: 'verdict--breach',
  },
] as const;

function RulesStep() {
  return (
    <section className="ob-step">
      <h3 className="ob-step__title">Tres desenlaces, dos formas de perder</h3>
      <div className="ob-rules">
        {OUTCOMES.map((o, i) => (
          <div
            className="ob-rule ob-rise"
            key={o.key}
            style={{ animationDelay: `${i * 120}ms` }}
          >
            <span className={`ob-rule__glyph ${o.cls}`} aria-hidden="true">
              {o.glyph}
            </span>
            <div>
              <div className={`ob-rule__title ${o.cls}`}>{o.title}</div>
              <div className="muted tiny">{o.rule}</div>
            </div>
          </div>
        ))}
      </div>
      <p className="ob-step__lead ob-rise" style={{ animationDelay: '380ms' }}>
        <span className="verdict--danger">▼ Derrota:</span> confianza o datos llegan a 0.{'  '}
        <span className="verdict--mitigated">▲ Victoria:</span> sobrevive los {TOTAL_SPRINTS} sprints.
      </p>
    </section>
  );
}

/* ------------------------------- helpers ---------------------------------- */

/** Typewriter that reveals text char by char, or instantly under reduced motion. */
function useTypewriter(text: string, speed = 28): string {
  const reduced = usePrefersReducedMotion();
  const [out, setOut] = useState(reduced ? text : '');
  useEffect(() => {
    if (reduced) {
      setOut(text);
      return;
    }
    setOut('');
    let i = 0;
    const iv = window.setInterval(() => {
      i += 1;
      setOut(text.slice(0, i));
      if (i >= text.length) window.clearInterval(iv);
    }, speed);
    return () => window.clearInterval(iv);
  }, [text, speed, reduced]);
  return out;
}
