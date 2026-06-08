import type { Defense } from '../game/types.ts';

/** The MVP defensive controls (5 of the eventual 8).
 *  Add a control by appending here — resolveThreat() reads `id`/`level` only. */
export const DEFENSES: readonly Defense[] = [
  {
    id: 'sbom',
    name: 'SBOM / Dependency Scanning',
    level: 0,
    maxLevel: 3,
    baseCost: 3,
    blurb: 'Inventario de dependencias y alertas de paquetes sospechosos o typosquatting.',
  },
  {
    id: 'pinning',
    name: 'Pinning + Integrity Verification',
    level: 0,
    maxLevel: 3,
    baseCost: 4,
    blurb: 'Versiones fijas + checksums: lo unico que frena una dependencia legitima comprometida.',
  },
  {
    id: 'mfa',
    name: 'Multi-Factor Authentication',
    level: 0,
    maxLevel: 3,
    baseCost: 3,
    blurb: 'Segundo factor resistente a phishing en cuentas con acceso elevado.',
  },
  {
    id: 'cicd',
    name: 'Hardened CI/CD',
    level: 0,
    maxLevel: 3,
    baseCost: 4,
    blurb: 'Credenciales efimeras OIDC en vez de llaves estaticas; pipeline de minimo privilegio.',
  },
  {
    id: 'backups',
    name: 'Immutable Backups',
    level: 0,
    maxLevel: 3,
    baseCost: 4,
    blurb: 'Copias inmutables y aisladas: recuperacion sin pagar rescate.',
  },
] as const;
