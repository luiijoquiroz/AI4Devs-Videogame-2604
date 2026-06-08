---
name: attack-scene-engine
description: Construye y extiende AttackScene, el componente React declarativo que anima cada ataque del juego CENTINELA como una mini-red de nodos con un payload luminoso que viaja entre ellos. Usa esta skill cuando el usuario quiera "animar un ataque", "la escena de ataque", "AttackScene", "la visualizacion de la cadena de ataque", "los nodos y pasos de la animacion", "que se vea como viaja el payload", o cuando quiera anadir/editar la animacion de una amenaza, los controles de reproduccion, o el ritmo. Tambien aplica para la semantica de colores del payload y la disposicion de nodos.
---

# Motor de animacion AttackScene

Un unico componente declarativo dibuja y anima cualquier ataque. La regla central: **agregar o editar un ataque = editar datos, nunca la logica de animacion**.

## Contrato declarativo

`AttackScene` recibe una `scene` con `nodes` y `steps`:

```ts
interface SceneNode {
  id: string;       // 'attacker', 'team', 'npm', 'c2', 'data'
  x: number;        // posicion en % (0..100)
  y: number;        // posicion en % (0..100)
  icon: string;     // nombre de icono
  label: string;
}

type PayloadKind = 'payload' | 'control' | 'exfil';  // ver semantica de color

interface SceneStep {
  from: string;            // id de nodo origen
  to: string;              // id de nodo destino
  kind: PayloadKind;
  narration: string;       // explica esta etapa
  falls?: string;          // id del nodo que queda comprometido tras este paso
}

interface AttackScene { nodes: SceneNode[]; steps: SceneStep[]; }
```

La escena de cada amenaza se define como **dato** (junto al objeto Threat o en un mapa `id → scene`). `AttackScene` solo interpreta ese dato; no conoce reglas del juego.

## Semantica de color del payload

El color comunica el tipo de accion (no es decorativo):
- **ambar** = carga util / payload entregado.
- **violeta** = control / comunicacion con C2.
- **rojo** = exfiltracion o cifrado (dano sobre los datos).

Nodos comprometidos: se pintan en **rojo y vibran** cuando un `step.falls` los marca.

## Comportamiento

- Un payload luminoso viaja del nodo `from` al `to` mientras se muestra `narration`.
- Controles: play / pausa, paso adelante, paso atras, repetir. El usuario puede congelar cualquier momento.
- Ritmo: dos constantes arriba del componente, `TRAVEL` (duracion del viaje entre nodos) y `PAUSE` (espera entre pasos). Ajustar el ritmo = cambiar esas constantes, nada mas.

## Ejemplo: troyano / RAT (cadena conceptual)

```ts
const trojanScene: AttackScene = {
  nodes: [
    { id: 'attacker', x: 10, y: 50, icon: 'skull',  label: 'Atacante' },
    { id: 'npm',      x: 38, y: 20, icon: 'package', label: 'Registro npm' },
    { id: 'team',     x: 50, y: 70, icon: 'users',   label: 'Tu equipo' },
    { id: 'c2',       x: 82, y: 30, icon: 'server',  label: 'Servidor C2' },
    { id: 'data',     x: 82, y: 75, icon: 'database',label: 'Datos' },
  ],
  steps: [
    { from: 'attacker', to: 'npm',  kind: 'payload', narration: 'Publica una actualizacion falsa.' },
    { from: 'npm',      to: 'team',  kind: 'payload', narration: 'La descargas y ejecutas.', falls: 'team' },
    { from: 'team',     to: 'c2',    kind: 'control', narration: 'Abre una puerta trasera y llama al C2.' },
    { from: 'c2',       to: 'team',  kind: 'control', narration: 'El atacante envia comandos: control remoto.' },
    { from: 'team',     to: 'data',  kind: 'exfil',   narration: 'Exfiltra datos sensibles.', falls: 'data' },
  ],
};
```

Esto hace tangible por que el vector es "ejecutar binarios fuera de repos oficiales" y por que el EDR (deteccion por comportamiento) es la defensa. La escena ilustra el concepto; **no** contiene codigo malicioso real.

## Anadir una escena nueva

1. Define `nodes` y `steps` para la amenaza (solo datos).
2. Asocia la escena a su `Threat` por `id`.
3. No modifiques la logica de `AttackScene` ni `TRAVEL`/`PAUSE` salvo que cambies el ritmo global.

## Ideas de extension (encajan sobre la misma base)

- La defensa comprada aparece interceptando el payload (un escudo verde que lo detiene en el nodo correcto).
- Particulas de "datos" fluyendo durante la exfiltracion.
- Modo "disectalo tu": el jugador ordena los pasos del ataque antes de revelar la animacion.

## Restriccion

Nunca mezcles esta capa visual con `resolveThreat()` ni con la economia. La escena describe *como se ve* un ataque; el desenlace lo decide la mecanica.
