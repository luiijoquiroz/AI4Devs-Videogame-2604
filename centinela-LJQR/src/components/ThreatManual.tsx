import { useState } from 'react';
import { THREATS } from '../data/threats.ts';
import { DEFENSES } from '../data/defenses.ts';
import { sceneFor } from '../data/scenes.ts';
import { EducationFields } from './ThreatCard.tsx';
import { AttackScene } from './AttackScene.tsx';

const defenseName = (id: string): string =>
  DEFENSES.find((d) => d.id === id)?.name ?? id;

const toggle = (set: ReadonlySet<string>, id: string): Set<string> => {
  const next = new Set(set);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
};

/** Navigable reference of every threat — usable outside an active game.
 *  Pure data view; add a threat to THREATS and it shows up here automatically.
 *  Cards open independently (keyed by id), so expanding one never resizes its
 *  row neighbour. Only one attack scene animates at a time (perf). */
export function ThreatManual() {
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(
    () => new Set(THREATS[0] ? [THREATS[0].id] : []),
  );
  const [sceneId, setSceneId] = useState<string | null>(null);

  return (
    <section className="panel">
      <h2 className="panel__title">Manual de amenazas</h2>
      <div className="manual-list">
        {THREATS.map((t) => {
          const open = openIds.has(t.id);
          const scene = sceneFor(t.id);
          const showScene = open && sceneId === t.id;
          return (
            <div className="card" key={t.id}>
              <button
                className="btn btn--ghost btn--block"
                aria-expanded={open}
                onClick={() => {
                  setOpenIds((s) => toggle(s, t.id));
                  if (showScene) setSceneId(null);
                }}
              >
                {open ? '▾' : '▸'} {t.name}
              </button>
              <div className="incoming__target" style={{ marginTop: 6 }}>
                Objetivo: {t.target} · Defensa: {defenseName(t.defense)}
              </div>
              {open && (
                <div style={{ marginTop: 10 }}>
                  <EducationFields threat={t} />
                  {scene && (
                    <button
                      className="btn btn--ghost btn--block"
                      aria-expanded={showScene}
                      onClick={() => setSceneId(showScene ? null : t.id)}
                    >
                      {showScene ? '▾ Ocultar escena' : '▶ Ver escena de ataque'}
                    </button>
                  )}
                  {showScene && scene && <AttackScene key={t.id} scene={scene} />}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
