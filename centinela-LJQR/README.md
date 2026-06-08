# CENTINELA — SOC Defense Strategy

Juego de **estrategia defensiva** de ciberseguridad por turnos. Eres el líder de
seguridad de una startup: cada sprint recibes presupuesto limitado, inviertes en
controles, opcionalmente compras inteligencia para ver el vector entrante, y enfrentas
una amenaza. Sobrevive 5 sprints sin que la confianza o los datos lleguen a cero.

El valor pedagógico está en **pensar como defensor**: priorizar bajo incertidumbre y
entender *por qué* funciona cada defensa. Todo el contenido es **conceptual** — cómo
funciona el ataque, su vector y la defensa correcta; nunca payloads ni comandos.

## Correr el juego

```bash
cd centinela-LJQR
pnpm install
pnpm dev        # http://localhost:5173
```

Otros comandos:

```bash
pnpm build      # genera dist/ (producción)
pnpm preview    # sirve el build
pnpm typecheck  # tsc --noEmit (estricto)
pnpm test       # vitest (resolveThreat)
```

> El enlace de este juego en el `index.html` de la raíz apunta a `dist/index.html`, así
> que ejecuta `pnpm build` una vez para abrirlo desde el índice. Para desarrollo usa
> `pnpm dev`.

## Por qué enseña

La escasez de presupuesto fuerza a elegir qué proteger primero. La inteligencia opcional
modela el dilema recon-vs-acción. La ficha educativa tras cada resolución conecta el
desenlace que viviste con el mecanismo real y su mitigación, reforzando matices como
*"actualizar a ciegas es el vector"* (de ahí pinning + integridad).

## Arquitectura y puntos de extensión

La lógica de juego está **aislada de la presentación** para poder crecer sin tocar el render:

| Punto | Archivo | Cómo extender |
|-------|---------|---------------|
| **THREATS** | [src/data/threats.ts](src/data/threats.ts) | Añade un objeto `Threat` con `target`, `defense`, `req`, `severity` y los 3 campos educativos (`how` / `vector` / `fix`). |
| **DEFENSES** | [src/data/defenses.ts](src/data/defenses.ts) | Añade un `Defense` con `baseCost`/`maxLevel`. (Faltan 3 para llegar a las 8: EDR, filtrado de correo, SIEM.) |
| **resolveThreat()** | [src/game/resolveThreat.ts](src/game/resolveThreat.ts) | Función **pura** que decide mitigado/parcial/brecha. No la toques salvo que un desenlace necesite una regla nueva. |
| **Economía** | [src/game/economy.ts](src/game/economy.ts) | Presupuesto inicial, ingreso por sprint, costo de intel, escala de costos. |
| **Estado** | [src/game/state.ts](src/game/state.ts) | Reducer del bucle por sprints. |
| **Escenas (AttackScene)** | [src/data/scenes.ts](src/data/scenes.ts) | Define `nodes`/`steps` por `threatId` — **solo datos**. El componente los interpreta. |
| **AttackScene** | [src/components/AttackScene.tsx](src/components/AttackScene.tsx) | Animador declarativo. Ajusta el ritmo global con las constantes `TRAVEL`/`PAUSE`; no toques su lógica para añadir ataques. |

Para añadir una amenaza nueva: edita `THREATS`; si introduce un vector nuevo, añade su
`Defense`; y define su escena en `SCENES` (`scenes.ts`). La lógica de daño y la de
animación no cambian.

### Semántica de color del payload (no decorativa)

- **ámbar** = carga útil entregada · **violeta** = control / C2 · **rojo** = exfiltración o cifrado.
- Los nodos que caen (`step.falls`) se pintan en rojo y pulsan.

## Estado actual

- **MVP completo (Fases 0–4):** scaffold, modelo de datos, bucle jugable, capa educativa,
  victoria/derrota y estética SOC. `resolveThreat` con tests.
- **Fase 5 — AttackScene:** animación declarativa de las 5 amenazas con controles
  play/pausa/paso/repetir. Se dispara en el debrief tras enfrentar la amenaza y desde el
  manual con "▶ Ver escena de ataque".

## Ideas de v2 (priorizadas)

1. **Completar a 8 controles** y ampliar el mazo (EDR, filtrado de correo, SIEM; este
   último enseña que *detección ≠ prevención*: reduce impacto pero no evita la brecha).
2. **Amenazas encadenadas** — un phishing exitoso habilita el ransomware del sprint
   siguiente (modela movimiento lateral).
3. **Modo "disétalo tú" / red team** — ordenar los pasos de la cadena y elegir qué
   control la habría cortado, antes de revelar la escena.
4. **La defensa comprada intercepta el payload** — un escudo verde que lo detiene en el
   nodo correcto, conectando visualmente inversión y mitigación.
5. **Eventos de deuda técnica** — defensas que se degradan sin mantenimiento; falsos
   positivos que cuestan presupuesto.
