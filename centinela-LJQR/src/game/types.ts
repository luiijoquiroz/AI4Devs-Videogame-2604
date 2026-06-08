/** Shared domain types for CENTINELA.
 *  Kept free of UI/animation concerns so data and logic stay portable. */

export type DefenseId =
  | 'sbom'
  | 'pinning'
  | 'mfa'
  | 'cicd'
  | 'backups';

export interface Defense {
  id: DefenseId;
  name: string;
  level: number; // 0..maxLevel, raised by investment
  maxLevel: number;
  baseCost: number; // cost of level 1; scales with current level
  blurb: string; // one line: what it does
}

export interface Threat {
  id: string;
  name: string;
  target: string; // what it attacks (deps, identity, data, pipeline...)
  defense: DefenseId; // id of the relevant Defense
  req: number; // defense level required to fully mitigate
  severity: number; // impact magnitude on a breach
  // --- three educational fields (mandatory, conceptual only) ---
  how: string; // how the attack works (conceptual)
  vector: string; // the entry vector
  fix: string; // the correct defense and why
}

export type Outcome = 'mitigated' | 'partial' | 'breach';

export interface Resolution {
  outcome: Outcome;
  budgetDelta: number;
  confidenceDelta: number;
  dataDelta: number;
}

// ---------------------------------------------------------------------------
// AttackScene — declarative animation contract.
// Scenes are DATA. The AttackScene component only interprets them; it knows
// nothing about game rules, economy, or resolveThreat().
// ---------------------------------------------------------------------------

/** Color semantics of a travelling payload (not decorative):
 *  payload = delivered malicious load (amber)
 *  control = C2 communication / remote control (violet)
 *  exfil   = exfiltration or encryption — damage on data (red) */
export type PayloadKind = 'payload' | 'control' | 'exfil';

export interface SceneNode {
  id: string; // 'attacker', 'team', 'npm', 'c2', 'data'...
  x: number; // position in % (0..100)
  y: number; // position in % (0..100)
  icon: string; // icon key, see AttackScene ICONS map
  label: string;
}

/** A concrete, DEFANGED illustration of what a step looks like: a benign real
 *  command, a defanged representation (placeholder `*.example` domains), or a
 *  sanitised social-engineering lure showing its red flags. 1–3 lines, for
 *  recognition — never a functional payload, exploit, or deployable lure. */
export interface StepTrace {
  label: string; // short caption, e.g. 'postinstall', 'email — señuelo'
  lines: string[]; // 1–3 conceptual, defanged lines
}

export interface SceneStep {
  from: string; // source node id
  to: string; // destination node id
  kind: PayloadKind;
  narration: string; // explains this stage
  note?: string; // terse telemetry line for the trace log (falls back to narration)
  trace?: StepTrace; // optional concrete defanged snippet for this step
  falls?: string; // node id that becomes compromised after this step
}

export interface AttackScene {
  nodes: SceneNode[];
  steps: SceneStep[];
}
