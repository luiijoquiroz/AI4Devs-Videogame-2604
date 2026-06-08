---
name: centinela-mechanics
description: Implementa y balancea la mecanica del juego CENTINELA — bucle por sprints, economia de presupuesto, los 8 controles defensivos, la funcion resolveThreat() con sus niveles de dano, y el data model de THREATS y DEFENSES con los tres campos educativos. Usa esta skill cuando el usuario quiera "agregar una amenaza", "el mazo de cartas", "la logica de dano", "resolveThreat", "balancear el juego", "los controles de defensa", "la economia/presupuesto del juego", o cuando defina o edite el comportamiento de ataques y defensas en el juego de seguridad. Tambien aplica para anadir fichas educativas o ajustar dificultad.
---

# Mecanica de CENTINELA (economia, resolucion y data model)

Define como se juega y como cada amenaza ensena. Manten esta logica **aislada de la animacion** (eso vive en `attack-scene-engine`).

## Bucle por sprints

Cada sprint el jugador: (1) recibe presupuesto, (2) invierte en controles defensivos, (3) opcionalmente compra inteligencia para ver el vector entrante, (4) enfrenta una amenaza del mazo, (5) lee la ficha educativa al resolver. El presupuesto limitado fuerza priorizar bajo incertidumbre — ese es el corazon pedagogico.

Recursos del estado: `budget`, `confidence` (reputacion), `data` (lo que proteges), `sprint`.

## Los 8 controles defensivos (DEFENSES)

SBOM/escaneo de dependencias, pinning + verificacion de integridad, EDR, filtrado de correo, MFA, backups inmutables, CI/CD endurecido, SIEM. Cada uno se sube por niveles con costo creciente.

```ts
interface Defense {
  id: string;          // 'pinning', 'edr', 'siem', ...
  name: string;
  level: number;       // 0..N, sube con inversion
  costPerLevel: number;
  blurb: string;       // que hace, en una linea
}
```

Matices didacticos que debes modelar de forma fiel:
- **SIEM** no previene la brecha: reduce su impacto y otorga alertas tempranas gratis. Refuerza que *deteccion != prevencion*.
- **Pinning + verificacion de integridad** es lo unico que frena la "dependencia legitima comprometida" (estilo xz / event-stream). Ensena que actualizar a ciegas es el vector.

## El mazo de amenazas (THREATS)

Sesgado a serverless/Node/AWS. Mazo base: paquete npm malicioso con postinstall que roba tokens AWS, typosquatting, CI/CD comprometido, troyano/RAT, ransomware de doble extorsion, phishing, credential stuffing, fuga de secretos, zero-day.

```ts
interface Threat {
  id: string;
  name: string;
  target: string;          // que ataca (deps, identidad, datos, pipeline...)
  defense: string;         // id de la Defense relevante
  req: number;             // nivel de defensa requerido para mitigar
  severity: number;        // impacto si hay brecha
  // --- tres campos educativos (obligatorios) ---
  how: string;             // como funciona el ataque (conceptual)
  vector: string;          // cual es el vector de entrada
  fix: string;             // cual es la defensa correcta y por que
}
```

Regla de oro de contenido: los tres campos educativos son **conceptuales**. Describen el mecanismo y la mitigacion, nunca instrucciones para ejecutar el ataque.

## resolveThreat() — logica de dano aislada

Una sola funcion pura decide el desenlace comparando el nivel de la defensa relevante contra `req`:

```ts
type Outcome = 'mitigated' | 'partial' | 'breach';

function resolveThreat(threat: Threat, defenses: Defense[]): {
  outcome: Outcome;
  budgetDelta: number;
  confidenceDelta: number;
  dataDelta: number;
} {
  const d = defenses.find(x => x.id === threat.defense);
  const lvl = d?.level ?? 0;

  if (lvl >= threat.req) return zeroDamage('mitigated');           // mitigado
  if (lvl === threat.req - 1) return reducedDamage('partial', threat); // contencion parcial
  // sin defensa relevante -> brecha (pierde confianza, presupuesto y datos)
  const hasSiem = defenses.find(x => x.id === 'siem')?.level ?? 0;
  return fullDamage('breach', threat, hasSiem);  // SIEM reduce el impacto, no lo evita
}
```

Niveles:
- **Mitigado**: defensa relevante >= `req`. Sin dano.
- **Contencion parcial**: un nivel por debajo. Dano reducido.
- **Brecha**: sin defensa relevante. Pierde confianza, presupuesto y datos; el SIEM solo amortigua.

Mantener `resolveThreat()` pura y sin efectos de UI facilita testearla y balancear sin tocar render ni animacion.

## Anadir una amenaza nueva

1. Agrega un objeto al array `THREATS` con `target`, `defense`, `req`, `severity` y los 3 campos educativos.
2. Si introduce un vector nuevo, anade su `Defense` a `DEFENSES`.
3. No toques `resolveThreat()` salvo que el desenlace necesite una regla nueva.
4. Para visualizarla, define su escena en `attack-scene-engine` (datos, no logica).

## Balance e ideas de v2

- Escala el costo de los controles para que nunca se puedan comprar todos en un sprint.
- v2: amenazas encadenadas (un phishing exitoso habilita el ransomware del sprint siguiente → modela movimiento lateral); eventos de deuda tecnica que degradan defensas sin mantenimiento; modo de falsos positivos que cuestan presupuesto.
