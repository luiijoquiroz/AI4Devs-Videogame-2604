import type { Threat } from '../game/types.ts';

/** The MVP threat deck, biased to serverless / Node.js / AWS.
 *  Every threat carries the three mandatory educational fields — all CONCEPTUAL:
 *  they describe the mechanism and the mitigation, never how to run the attack. */
export const THREATS: readonly Threat[] = [
  {
    id: 'npm-postinstall',
    name: 'Malicious npm postinstall',
    target: 'dependencias',
    defense: 'pinning',
    req: 2,
    severity: 4,
    how: 'Un paquete del que ya dependes publica una version nueva con codigo anadido que corre durante la instalacion y exfiltra variables de entorno con credenciales de la nube.',
    vector: 'Una dependencia legitima es comprometida (cuenta del mantenedor secuestrada) y actualizas a ciegas a la version envenenada.',
    fix: 'Pinning + verificacion de integridad: fijar versiones y validar checksums congela la cadena, de modo que una version inesperada no entra sola. Actualizar a ciegas es el vector.',
  },
  {
    id: 'typosquat',
    name: 'Dependency typosquatting',
    target: 'dependencias',
    defense: 'sbom',
    req: 1,
    severity: 3,
    how: 'Se publica un paquete con un nombre casi identico a uno popular; al instalarlo por error arrastra codigo no confiable a tu arbol de dependencias.',
    vector: 'Un error tipografico en el nombre, o una sugerencia de IA, te hace instalar el impostor en vez del paquete real.',
    fix: 'SBOM y escaneo de dependencias: inventariar y comparar lo que realmente se instala detecta el nombre sospechoso antes de que llegue a produccion.',
  },
  {
    id: 'ci-token-theft',
    name: 'CI/CD token theft',
    target: 'pipeline',
    defense: 'cicd',
    req: 2,
    severity: 4,
    how: 'Un job de build con permisos amplios expone un token de larga vida; quien lo captura lo reutiliza para desplegar o leer recursos en la nube.',
    vector: 'Llaves estaticas guardadas como secretos del pipeline, visibles a cualquier paso o accion de terceros que corra en el job.',
    fix: 'CI/CD endurecido: credenciales efimeras via OIDC y minimo privilegio hacen que un token robado caduque casi de inmediato y no sirva fuera de su contexto.',
  },
  {
    id: 'dev-phishing',
    name: 'Developer phishing',
    target: 'identidad',
    defense: 'mfa',
    req: 1,
    severity: 3,
    how: 'Un correo dirigido lleva a un desarrollador con acceso elevado a una pagina que captura su contrasena y la reutiliza contra los paneles internos.',
    vector: 'Confianza en una sola contrasena: basta capturarla una vez para suplantar a la persona.',
    fix: 'MFA resistente a phishing: un segundo factor ligado al dispositivo hace que la contrasena robada, por si sola, no abra nada.',
  },
  {
    id: 'ransomware',
    name: 'Double-extortion ransomware',
    target: 'datos',
    defense: 'backups',
    req: 2,
    severity: 5,
    how: 'El atacante cifra los datos y ademas amenaza con publicarlos, presionando con dos palancas a la vez para forzar el pago.',
    vector: 'Acceso previo (credencial filtrada o equipo comprometido) que permite alcanzar los almacenes de datos y sus copias.',
    fix: 'Backups inmutables y aislados: si puedes restaurar desde copias que el atacante no puede alterar, la palanca del cifrado se cae y recuperas sin pagar.',
  },
] as const;
