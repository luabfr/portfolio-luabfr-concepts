// Ilustraciones simples y decorativas para cada caso. Se pintan con currentColor y son aria-hidden.
// Cada función devuelve el SVG como texto; el id coincide con el de shared/content.js.

const svg = (attrs, inner) => `<svg viewBox="0 0 220 130" ${attrs} aria-hidden="true">${inner}</svg>`;
const STROKE = 'fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';

export const GLYPHS = {
  'sistema-de-diseno': () =>
    svg(STROKE, '<rect x="10" y="30" width="62" height="62" rx="6"/><rect x="80" y="30" width="62" height="62" rx="31" fill="currentColor" stroke="none" opacity=".9"/><rect x="150" y="44" width="62" height="34" rx="17"/><path d="M10 112h202" stroke-dasharray="3 7"/>'),

  handoff: () =>
    svg(STROKE, '<rect x="12" y="32" width="70" height="66" rx="8"/><rect x="138" y="32" width="70" height="66" rx="8"/><path d="M92 65h38M118 53l12 12-12 12"/><path d="M26 52h40M26 66h28M26 80h34" opacity=".6"/>'),

  'flujo-ia': () =>
    svg(STROKE, '<rect x="14" y="20" width="118" height="82" rx="8"/><rect x="86" y="42" width="118" height="82" rx="8" fill="currentColor" fill-opacity=".12"/><path d="M104 70l12 10-12 10M146 90h28"/><circle cx="30" cy="34" r="3" fill="currentColor"/>'),

  pigmento: () => {
    let dots = '';
    for (let i = 0; i < 54; i += 1) {
      const angle = i * 2.399963; // ángulo áureo: reparte los puntos en espiral
      const radius = 9 * Math.sqrt(i);
      const x = (110 + radius * Math.cos(angle) * 1.25).toFixed(1);
      const y = (65 + radius * Math.sin(angle) * 0.72).toFixed(1);
      dots += `<circle cx="${x}" cy="${y}" r="${(1.2 + (i % 4) * 0.9).toFixed(1)}"/>`;
    }
    return svg('fill="currentColor"', dots);
  },

  brazo: () =>
    svg('fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"', '<path d="M40 112 L100 62 L164 84"/><circle cx="40" cy="112" r="9" fill="currentColor"/><circle cx="100" cy="62" r="9" fill="currentColor"/><path d="M164 84 L186 64 M164 84 L190 92" stroke-width="6"/>'),

  sattvot: () =>
    svg('fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"', '<ellipse cx="110" cy="84" rx="74" ry="22"/><path d="M36 84v22c0 12 33 22 74 22s74-10 74-22V84"/><path d="M150 14l-42 56" stroke-width="7"/><circle cx="152" cy="12" r="6" fill="currentColor"/>'),

  'midi-ui-trx': () =>
    svg(STROKE, '<circle cx="46" cy="64" r="28"/><circle cx="110" cy="64" r="28"/><circle cx="174" cy="64" r="28"/><path d="M46 64l12-16M110 64l-14-14M174 64l4-22"/><path d="M20 112h180" stroke-dasharray="3 7"/>'),

  'arduino-virtual': () =>
    svg(STROKE, '<rect x="62" y="30" width="96" height="70" rx="8"/><path d="M80 30V14M110 30V14M140 30V14M80 100v16M110 100v16M140 100v16M62 52H46M62 78H46M158 52h16M158 78h16"/><circle cx="110" cy="65" r="10"/>'),
};
