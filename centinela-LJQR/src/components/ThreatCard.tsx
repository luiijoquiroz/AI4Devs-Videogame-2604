import type { Resolution, Threat } from '../game/types.ts';
import { sceneFor } from '../data/scenes.ts';
import { AttackScene } from './AttackScene.tsx';

/** The three conceptual educational fields, shared by the outcome card and
 *  the manual. Always describes mechanism + mitigation, never how to attack. */
export function EducationFields({ threat }: { threat: Threat }) {
  return (
    <>
      <div className="field">
        <div className="field__label field__label--how">Como funciona</div>
        <div className="field__value">{threat.how}</div>
      </div>
      <div className="field">
        <div className="field__label field__label--vector">Vector de entrada</div>
        <div className="field__value">{threat.vector}</div>
      </div>
      <div className="field">
        <div className="field__label field__label--fix">Defensa correcta</div>
        <div className="field__value">{threat.fix}</div>
      </div>
    </>
  );
}

const VERDICT_TEXT: Record<Resolution['outcome'], string> = {
  mitigated: 'MITIGADO',
  partial: 'CONTENCION PARCIAL',
  breach: 'BRECHA',
};

function Delta({ label, value }: { label: string; value: number }) {
  const cls = value < 0 ? 'delta--neg' : 'delta--zero';
  return (
    <span className={cls}>
      {label} {value === 0 ? '±0' : value}
    </span>
  );
}

interface Props {
  threat: Threat;
  resolution: Resolution;
  onNext: () => void;
}

/** Post-resolution debrief: the verdict, the resource impact, and the
 *  educational card for the threat you just faced. */
export function ThreatCard({ threat, resolution, onNext }: Props) {
  return (
    <section className="card">
      <div className={`card__verdict verdict--${resolution.outcome}`}>
        {VERDICT_TEXT[resolution.outcome]} — {threat.name}
      </div>

      <div className="deltas">
        <Delta label="Presupuesto" value={resolution.budgetDelta} />
        <Delta label="Confianza" value={resolution.confidenceDelta} />
        <Delta label="Datos" value={resolution.dataDelta} />
      </div>

      <EducationFields threat={threat} />

      {(() => {
        const scene = sceneFor(threat.id);
        return scene ? <AttackScene key={threat.id} scene={scene} /> : null;
      })()}

      <button className="btn btn--block" onClick={onNext} style={{ marginTop: 12 }}>
        Continuar ▸
      </button>
    </section>
  );
}
