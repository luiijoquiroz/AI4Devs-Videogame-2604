---
name: centinela-game
description: Genera CENTINELA, un juego de estrategia por turnos de defensa de ciberseguridad en React con estetica de consola SOC y fichas educativas conceptuales por amenaza. Usa esta skill siempre que el usuario quiera "construir/crear un juego de seguridad", "un juego para aprender hacking/seguridad", "un tower-defense de ciberseguridad", "CENTINELA", "un juego que ensene supply chain / npm / AWS", o pegue una idea de juego educativo de seguridad para desarrolladores. Tambien aplica si el usuario pide un prototipo jugable React que ensene a pensar como defensor, aunque no use la palabra "CENTINELA". Esta skill orquesta las demas — para levantar el proyecto invoca soc-game-scaffold, para la mecanica invoca centinela-mechanics, para las animaciones invoca attack-scene-engine.
---

# CENTINELA — Generador del juego

Construye un prototipo jugable y completo de un juego de estrategia defensiva de ciberseguridad que ensena seguridad haciendo al jugador pensar como defensor: priorizar bajo incertidumbre y entender *por que* funciona cada ataque.

## Principio rector

El valor pedagogico viene de la defensa, no del ataque. Todo el contenido es **conceptual y orientado a prevencion**: como funciona el ataque, cual es el vector, cual es la defensa correcta. Nunca incluyas payloads reales, comandos ejecutables, ni pasos operativos para llevar a cabo un ataque. Si una idea deriva hacia lo ofensivo-operativo, reorientala hacia el modelo defensivo.

## Prompt maestro (usar tal cual o como base)

```
# Rol
Eres un ingeniero de software senior especializado en desarrollo de videojuegos, con
experiencia solida en seguridad ofensiva y defensiva (AppSec, supply chain, blue team).
Disenas experiencias interactivas que ensenan seguridad a desarrolladores haciendolos
pensar como defensores.

# Objetivo
Construir CENTINELA: un prototipo jugable y completo, en React, de un juego de estrategia
por turnos de defensa de ciberseguridad con estetica de consola SOC. Cada amenaza
enfrentada entrega una ficha educativa conceptual (como funciona, su vector, la defensa).

# Contexto
- Audiencia: desarrolladores con sesgo a stack serverless / Node.js / AWS.
- Rol del jugador: lider de seguridad de una startup en crecimiento.
- Premisa: pensar como defensor obliga a priorizar bajo incertidumbre.

# Instrucciones
1. Entrega un prototipo jugable de inmediato como base concreta para iterar.
2. Bucle por sprints con presupuesto limitado que fuerza la priorizacion.
3. 8 controles defensivos invertibles (ver centinela-mechanics).
4. Inteligencia opcional para ver el vector entrante antes de resolver.
5. Mazo de amenazas sesgado a serverless/Node (ver centinela-mechanics).
6. Cada amenaza con 3 campos educativos: como funciona, vector, defensa correcta.
7. Logica de dano aislada en resolveThreat() con niveles mitigado / parcial / brecha.
8. Matices didacticos: SIEM reduce impacto pero no previene (deteccion != prevencion);
   pinning + integridad es lo unico que frena la dependencia legitima comprometida.
9. "Manual de amenazas" navegable que sirva como referencia fuera del juego.
10. Componente declarativo AttackScene para visualizar cada ataque (ver attack-scene-engine).
11. Datos extensibles: arrays THREATS y DEFENSES sin tocar la logica de animacion.
12. Cierra explicando la mecanica, los puntos de extension e ideas de v2.

# Restricciones
- No tutorial ofensivo: nada de payloads reales ni comandos ejecutables.
- No mezcles logica de dano con logica de animacion.
- Estetica de consola SOC, no generica.
- Prototipo completo y jugable, no fragmentos sueltos.
- Senala cualquier decision de alcance mayor y ofrece reorientar.

# Formato de salida
1. Prototipo React completo y jugable.
2. Explicacion breve de la mecanica y por que ensena.
3. Mapa de puntos de extension: THREATS, DEFENSES, resolveThreat(), AttackScene.
4. Ideas de v2 priorizadas.
5. Pregunta final ofreciendo direcciones alternativas (red team / tiempo real / disectalo tu).
```

## Flujo de trabajo (orquestacion)

1. **Levantar el proyecto** → sigue `soc-game-scaffold` (pnpm + Vite + React + TS, estructura de carpetas).
2. **Implementar la mecanica** → sigue `centinela-mechanics` (economia, resolveThreat, data model de THREATS/DEFENSES).
3. **Construir las animaciones** → sigue `attack-scene-engine` (contrato nodes/steps, semantica de color, controles).
4. **Estetica SOC**: paleta oscura tipo terminal, monoespaciado para datos tecnicos, acentos en ambar/violeta/rojo segun el estado, ritmo sobrio. Reusa la skill `frontend-design` del entorno si esta disponible.

## Decision de alcance por defecto

Por defecto el juego es **defensa pura** (el jugador defiende). Antes de cerrar, ofrece variantes: modo **red team** (analizar una cadena de ataque para entenderla), **tower-defense en tiempo real**, o **"disectalo tu"** (ordenar los pasos del ataque antes de revelar la animacion). No cambies de modo sin confirmar con el usuario.
