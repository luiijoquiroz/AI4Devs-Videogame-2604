import { useCallback, useEffect, useRef, useState } from 'react';
import type { AttackScene as Scene, PayloadKind, SceneNode } from '../game/types.ts';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion.ts';

/** Pacing — tweak the whole animation rhythm by changing only these two. */
const TRAVEL = 1100; // ms a payload takes to travel between two nodes
const PAUSE = 650; // ms held at the destination before the next step

/** Payload color by kind (semantic, not decorative). */
const KIND_COLOR: Record<PayloadKind, string> = {
  payload: '#ffb347', // amber — delivered load
  control: '#b388ff', // violet — C2 / remote control
  exfil: '#ff4444', // red — exfiltration / encryption
};

const KIND_LABEL: Record<PayloadKind, string> = {
  payload: 'CARGA',
  control: 'CONTROL',
  exfil: 'EXFILTRACION',
};

/** Icon glyphs keyed by SceneNode.icon. */
const ICONS: Record<string, string> = {
  skull: '💀',
  package: '📦',
  users: '👥',
  gear: '⚙️',
  server: '🖥️',
  database: '🗄️',
  cloud: '☁️',
  key: '🔑',
  mail: '✉️',
  lock: '🔒',
};

const VIEW_W = 100;
const VIEW_H = 64; // % space is mapped onto this aspect

interface Props {
  scene: Scene;
}

/** Declarative attack animator. Interprets a scene (nodes + steps); knows
 *  nothing about game rules. A glowing payload travels along the active edge
 *  while its narration shows; nodes flagged by `step.falls` turn red + shake. */
export function AttackScene({ scene }: Props) {
  const { nodes, steps } = scene;
  const lastStep = steps.length - 1;

  const reducedMotion = usePrefersReducedMotion();

  const [step, setStep] = useState(0); // active step index
  const [arrived, setArrived] = useState(false); // payload reached destination
  const [progress, setProgress] = useState(0); // 0..1 along the active edge
  const [playing, setPlaying] = useState(true);
  const [showTrace, setShowTrace] = useState(false); // concrete snippet, off by default (light)

  const nodeById = useCallback(
    (id: string): SceneNode | undefined => nodes.find((n) => n.id === id),
    [nodes],
  );

  // Drive the travelling payload while playing and not yet arrived.
  const rafRef = useRef<number | null>(null);
  const pauseTimer = useRef<number | null>(null);
  const traceRef = useRef<HTMLOListElement | null>(null);

  // Keep the newest trace line in view. Instant (no smooth scroll) so it never
  // animates under reduced motion and never competes with the payload.
  useEffect(() => {
    const el = traceRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [step, arrived]);

  useEffect(() => {
    if (!playing || arrived) return;
    // Reduced motion: no travel interpolation — snap the payload to its
    // destination so the narration still steps through the chain.
    if (reducedMotion) {
      setProgress(1);
      setArrived(true);
      return;
    }
    let start: number | null = null;
    const tick = (ts: number) => {
      if (start === null) start = ts;
      const t = Math.min(1, (ts - start) / TRAVEL);
      setProgress(t);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setArrived(true);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [playing, arrived, step, reducedMotion]);

  // Once arrived, hold for PAUSE then advance (or stop at the end).
  useEffect(() => {
    if (!playing || !arrived) return;
    pauseTimer.current = window.setTimeout(() => {
      if (step < lastStep) {
        setStep((s) => s + 1);
        setArrived(false);
        setProgress(0);
      } else {
        setPlaying(false);
      }
    }, PAUSE);
    return () => {
      if (pauseTimer.current !== null) clearTimeout(pauseTimer.current);
    };
  }, [playing, arrived, step, lastStep]);

  const togglePlay = () => {
    if (step === lastStep && arrived && !playing) {
      replay();
    } else {
      setPlaying((p) => !p);
    }
  };

  const stepForward = () => {
    setPlaying(false);
    if (!arrived) {
      setArrived(true);
      setProgress(1);
    } else if (step < lastStep) {
      setStep(step + 1);
      setArrived(true);
      setProgress(1);
    }
  };

  const stepBack = () => {
    setPlaying(false);
    if (arrived && progress > 0) {
      setArrived(false);
      setProgress(0);
    } else if (step > 0) {
      setStep(step - 1);
      setArrived(true);
      setProgress(1);
    }
  };

  const replay = () => {
    setStep(0);
    setArrived(false);
    setProgress(0);
    setPlaying(true);
  };

  // Compromised nodes: any completed step's `falls`, plus the active one if arrived.
  const compromised = new Set<string>();
  for (let i = 0; i < step; i++) {
    const f = steps[i]?.falls;
    if (f) compromised.add(f);
  }
  if (arrived) {
    const f = steps[step]?.falls;
    if (f) compromised.add(f);
  }

  const active = steps[step]!;
  const from = nodeById(active.from);
  const to = nodeById(active.to);
  const px = from && to ? from.x + (to.x - from.x) * progress : 0;
  const py = from && to ? from.y + (to.y - from.y) * progress : 0;
  const toPct = (v: number, max: number) => (v / 100) * max;

  return (
    <div className="scene">
      <svg
        className="scene__svg"
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Visualizacion de la cadena de ataque"
      >
        {/* active edge */}
        {from && to && (
          <line
            x1={toPct(from.x, VIEW_W)}
            y1={toPct(from.y, VIEW_H)}
            x2={toPct(to.x, VIEW_W)}
            y2={toPct(to.y, VIEW_H)}
            stroke={KIND_COLOR[active.kind]}
            strokeWidth={0.4}
            strokeDasharray="1.2 1.2"
            opacity={0.5}
          />
        )}

        {/* travelling payload */}
        {from && to && (
          <circle
            cx={toPct(px, VIEW_W)}
            cy={toPct(py, VIEW_H)}
            r={1.8}
            fill={KIND_COLOR[active.kind]}
            style={{ filter: `drop-shadow(0 0 3px ${KIND_COLOR[active.kind]})` }}
          />
        )}

        {/* nodes */}
        {nodes.map((n) => {
          const hit = compromised.has(n.id);
          return (
            <g
              key={n.id}
              className={hit ? 'scene__node scene__node--hit' : 'scene__node'}
              transform={`translate(${toPct(n.x, VIEW_W)} ${toPct(n.y, VIEW_H)})`}
            >
              <circle r={3.4} fill={hit ? '#2a0e12' : '#131b30'} stroke={hit ? '#ff4444' : '#2b3d63'} strokeWidth={0.4} />
              <text textAnchor="middle" dominantBaseline="central" fontSize={3}>
                {ICONS[n.icon] ?? '⬡'}
              </text>
              <text
                textAnchor="middle"
                y={6}
                fontSize={2.1}
                fill={hit ? '#ff7777' : '#7c89a8'}
              >
                {n.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="scene__narration">
        <span
          className="scene__kind"
          style={{ color: KIND_COLOR[active.kind] }}
        >
          {KIND_LABEL[active.kind]}
        </span>
        <span>{active.narration}</span>
      </div>

      {/* Lightweight per-hop trace: one mono line per step reached so far. */}
      <ol className="scene__trace" ref={traceRef} role="log" aria-live="polite">
        {steps.slice(0, step + 1).map((s, i) => {
          const current = i === step;
          return (
            <li
              className={`scene__trace-line${current ? ' scene__trace-line--cur' : ''}`}
              key={i}
            >
              <span className="scene__trace-n">{String(i + 1).padStart(2, '0')}</span>
              <span className="scene__trace-hop">
                {s.from} → {s.to}
              </span>
              <span className="scene__trace-tag" style={{ color: KIND_COLOR[s.kind] }}>
                [{KIND_LABEL[s.kind]}]
              </span>
              <span className="scene__trace-note">{s.note ?? s.narration}</span>
              {current && <span className="scene__trace-cur" aria-hidden="true">◀ actual</span>}
            </li>
          );
        })}
      </ol>

      {/* Concrete per-step snippet: a defanged command or sanitised lure.
          Off by default so it never competes with the scene; updates with step. */}
      {active.trace && (
        <div className="scene__snippet-wrap">
          <button
            className="btn btn--ghost scene__snippet-toggle"
            aria-expanded={showTrace}
            onClick={() => setShowTrace((v) => !v)}
          >
            {showTrace ? '︿ Ocultar trace del paso' : '⌄ Ver trace del paso'}
          </button>
          {showTrace && (
            <figure
              className="scene__snippet"
              style={{ borderLeftColor: KIND_COLOR[active.kind] }}
            >
              <figcaption
                className="scene__snippet-cap"
                style={{ color: KIND_COLOR[active.kind] }}
              >
                <span className="scene__snippet-tag">{KIND_LABEL[active.kind]}</span>
                {active.trace.label}
              </figcaption>
              <pre className="scene__snippet-body">{active.trace.lines.join('\n')}</pre>
            </figure>
          )}
        </div>
      )}

      <div className="scene__controls">
        <button className="btn btn--ghost" onClick={stepBack} aria-label="Paso atras">
          ⏮
        </button>
        <button className="btn" onClick={togglePlay}>
          {playing ? '⏸ Pausa' : step === lastStep && arrived ? '↻ Repetir' : '▶ Reproducir'}
        </button>
        <button className="btn btn--ghost" onClick={stepForward} aria-label="Paso adelante">
          ⏭
        </button>
        <span className="scene__counter">
          {step + 1}/{steps.length}
        </span>
      </div>
    </div>
  );
}
