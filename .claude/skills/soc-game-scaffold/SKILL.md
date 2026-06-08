---
name: soc-game-scaffold
description: Levanta el esqueleto de proyecto para un juego React educativo con estetica de consola SOC (como CENTINELA), usando pnpm + Vite + React + TypeScript estricto. Usa esta skill cuando el usuario quiera "levantar el juego", "armar el proyecto", "scaffold", "estructura de carpetas", "como corro el juego", "configurar el proyecto del juego de seguridad", o cuando vaya a empezar a desarrollar el juego desde cero y necesite la base instalable y ejecutable. Tambien aplica si pide la configuracion inicial (package.json, tsconfig, comandos de pnpm) de un prototipo de juego React.
---

# Scaffold del juego (levantar y correr)

Crea una base de proyecto minima, rapida y ejecutable para desarrollar el juego. Sin frameworks de juego pesados: React + CSS plano basta para un prototipo por turnos.

## Stack por defecto

- **pnpm** como package manager (versiones fijas, reproducible).
- **Vite** (arranque y HMR rapidos; preferido sobre CRA, que esta deprecado).
- **React 18 + TypeScript** en modo estricto.
- Sin librerias de estado externas al inicio: `useReducer` para el estado del juego.

## Crear el proyecto

```bash
pnpm create vite@latest centinela -- --template react-ts
cd centinela
pnpm install
pnpm dev      # arranca en http://localhost:5173
```

Fija versiones exactas al instalar dependencias nuevas (sin `^`). Si el usuario tiene la skill `pnpm-safe-install`, sigue ese proceso para auditar e instalar.

## Estructura de carpetas

Separa estado, datos, logica y presentacion para que el juego sea extensible (cada subsistema vive en su propia skill):

```
src/
├── main.tsx
├── App.tsx                 # monta el juego
├── game/
│   ├── state.ts            # tipos del estado + reducer (sprint, presupuesto, confianza, datos)
│   ├── resolveThreat.ts    # logica de dano AISLADA (ver centinela-mechanics)
│   └── economy.ts          # costos, ingresos por sprint, niveles de defensa
├── data/
│   ├── threats.ts          # array THREATS (ver centinela-mechanics)
│   └── defenses.ts         # array DEFENSES
├── components/
│   ├── Console.tsx         # shell SOC (HUD, presupuesto, sprint)
│   ├── DefensePanel.tsx    # comprar/subir controles
│   ├── ThreatCard.tsx      # ficha educativa (como funciona / vector / defensa)
│   ├── ThreatManual.tsx    # manual navegable (referencia fuera del juego)
│   └── AttackScene.tsx     # animacion declarativa (ver attack-scene-engine)
└── styles/
    └── soc.css             # paleta oscura, monoespaciado, acentos semanticos
```

## tsconfig estricto

Asegura en `tsconfig.json`: `"strict": true`, `"noUncheckedIndexedAccess": true`, `"noImplicitAny": true`. Esto fuerza tipado de THREATS/DEFENSES y evita estados invalidos en el reducer.

## Scripts utiles

```jsonc
// package.json
"scripts": {
  "dev": "vite",
  "build": "tsc -b && vite build",
  "preview": "vite preview",
  "typecheck": "tsc --noEmit"
}
```

## Variante de un solo archivo

Para un prototipo desechable o un artifact, todo puede vivir en un unico componente React. Conserva igual la **separacion logica interna**: define `THREATS`, `DEFENSES`, `resolveThreat()` y `AttackScene` como bloques claramente delimitados dentro del archivo, para poder extraerlos a la estructura de arriba cuando el prototipo crezca.

## Verificacion

Antes de continuar al desarrollo: `pnpm dev` arranca sin errores, la pantalla SOC monta, y `pnpm typecheck` pasa limpio.
