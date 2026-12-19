// Contenido de muestra compartido por los tres prototipos.
// Fuente: CV del 8/11/2026 y repositorios públicos de GitHub. Texto provisorio, solo para evaluar diseño y movimiento.
// Política ADR-006: no se nombran clientes ni productos de clientes.

export const SAMPLE_NOTE = 'Prototipo · contenido de muestra';

export const person = {
  name: 'Luciano Fritschy',
  firstName: 'Luciano',
  lastName: 'Fritschy',
  availability: 'Abierto a propuestas',
  roles: ['Frontend', 'UX/UI', 'Design systems', 'Arduino · IoT', 'Docencia'],
};

const repo = (name) => `https://github.com/luabfr/${name}`;

export const hire = [
  {
    id: 'sistema-de-diseno',
    title: 'Sistema de diseño para banca digital',
    kicker: 'Frontend · Design systems',
    summary: 'Una librería de componentes React reutilizada en el home banking de cuatro bancos.',
    details:
      'La usan unos 1,5 millones de personas. Redujo un 23 % el tiempo de desarrollo de componentes nuevos.',
    tags: ['React', 'Storybook', 'Design tokens'],
  },
  {
    id: 'handoff',
    title: 'Del diseño al código, sin fricción',
    kicker: 'UX/UI · Design systems',
    summary: 'Tokens, componentes y documentación para que diseño y desarrollo hablen el mismo idioma.',
    details:
      'Tokens con el estándar W3C (DTCG), Tokens Studio y Style Dictionary. El handoff entre diseño y desarrollo se acortó entre un 10 y un 30 %.',
    tags: ['Figma', 'Tokens Studio', 'Style Dictionary'],
  },
  {
    id: 'flujo-ia',
    title: 'Figma y VS Code en un mismo ciclo',
    kicker: 'Design engineering',
    summary: 'Diseño y código conectados con MCP y asistentes de IA.',
    details:
      'El contexto de diseño viaja de Figma al editor y vuelve, con las especificaciones como fuente de verdad. Trabajo con Claude Code, Cursor y MCP.',
    tags: ['MCP', 'Claude Code', 'Cursor'],
  },
];

export const play = [
  {
    id: 'pigmento',
    title: 'Pigmento',
    kicker: 'Arte interactivo · Web',
    summary: 'Pintura de luz con las manos.',
    details:
      'Enjambres de partículas y crayón que se controlan con la mano frente a la cámara. Es una sola página que funciona sin internet y está pensada para proyectarse. Tiene siete paletas y ajusta su rendimiento al dispositivo.',
    tags: ['MediaPipe', 'WebGL2', 'PWA'],
    link: { href: repo('CopArt'), label: 'Código en GitHub' },
    sketch: true,
  },
  {
    id: 'brazo',
    title: 'Brazo robótico por gestos',
    kicker: 'Visión + hardware',
    summary: 'Movés la mano frente a la cámara y el brazo te sigue.',
    details:
      'Combina MediaPipe, MQTT y Web Serial para controlar un brazo robótico con gestos. Es el proyecto final de mi curso de Arduino.',
    tags: ['MediaPipe', 'MQTT', 'Web Serial', 'Arduino'],
    link: { href: repo('brazo-robot-por-gestos'), label: 'Código en GitHub' },
  },
  {
    id: 'sattvot',
    title: 'Sattvot',
    kicker: 'Robótica musical',
    summary: 'Un robot que hace música.',
    details: 'Robot musical construido con Arduino y un servo.',
    tags: ['Arduino', 'Servo'],
    link: { href: repo('sattvot'), label: 'Código en GitHub' },
  },
  {
    id: 'midi-ui-trx',
    title: 'MIDI-UI-TRX',
    kicker: 'IoT · Móvil',
    summary: 'Una app que habla MIDI con un ESP32.',
    details: 'App móvil que envía y recibe MIDI por Bluetooth con un ESP32.',
    tags: ['ESP32', 'Bluetooth', 'MIDI'],
    link: { href: repo('MIDI-UI-TRX'), label: 'Código en GitHub' },
  },
];

export const learn = [
  {
    id: 'arduino-virtual',
    title: 'Curso virtual de Arduino',
    kicker: 'Docencia',
    summary: 'Electrónica y programación para alumnos de 13 a 44 años en Argentina, Ecuador y Colombia.',
    details:
      'Incluye sketches de Arduino asistidos con IA y un proyecto final de control por gestos de un brazo robótico. Más del 90 % de las valoraciones fueron positivas.',
    tags: ['Arduino', 'IA', 'Gestos'],
  },
];
