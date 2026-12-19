// Utilidades compartidas por los tres prototipos: movimiento, GSAP y accesibilidad.

const STORAGE_KEY = 'concepts:motion';
const query = window.matchMedia('(prefers-reduced-motion: reduce)');
const listeners = new Set();

let manual = null; // 'full' | 'reduced' | null (null = sigue la preferencia del sistema)
try {
  manual = localStorage.getItem(STORAGE_KEY);
  if (manual !== 'full' && manual !== 'reduced') manual = null;
} catch {
  // El almacenamiento puede estar bloqueado (modo privado, políticas): se usa solo la preferencia del sistema.
}

export const motion = {
  /** true si hay que reducir el movimiento (preferencia del sistema o botón manual). */
  get reduced() {
    return manual ? manual === 'reduced' : query.matches;
  },
  toggle() {
    manual = motion.reduced ? 'full' : 'reduced';
    try {
      localStorage.setItem(STORAGE_KEY, manual);
    } catch {
      /* sin persistencia: el cambio vale solo para esta visita */
    }
    apply();
  },
  /** Suscribe un callback que recibe `reduced` cada vez que cambia el modo. Devuelve la función para desuscribirse. */
  subscribe(callback) {
    listeners.add(callback);
    return () => listeners.delete(callback);
  },
};

function apply() {
  const reduced = motion.reduced;
  document.documentElement.dataset.motion = reduced ? 'reduced' : 'full';
  document.querySelectorAll('[data-motion-toggle]').forEach((button) => {
    button.setAttribute('aria-pressed', String(reduced));
    const state = button.querySelector('b');
    if (state) state.textContent = reduced ? 'reducido' : 'completo';
  });
  listeners.forEach((callback) => callback(reduced));
}

query.addEventListener('change', apply);

/** Conecta el botón "Movimiento" y fija el atributo data-motion inicial. */
export function initMotionToggle() {
  document.querySelectorAll('[data-motion-toggle]').forEach((button) => {
    button.addEventListener('click', () => motion.toggle());
  });
  apply();
}

/** Verifica que GSAP y los plugins estén cargados; si no, avisa en pantalla en lugar de dejar la página vacía. */
export function ensureGsap(pluginNames = []) {
  const missing = [];
  if (!window.gsap) missing.push('gsap');
  pluginNames.forEach((name) => {
    if (!window[name]) missing.push(name);
  });
  if (missing.length) {
    fail(`No se pudo cargar: ${missing.join(', ')}. Revisá que el servidor esté activo y que exista node_modules.`);
    return false;
  }
  window.gsap.registerPlugin(...pluginNames.map((name) => window[name]));
  // Solo para pruebas automáticas: con pocos cuadros por segundo GSAP "suaviza" los saltos y la animación se arrastra.
  // `?nolag` la hace avanzar por reloj. No afecta el uso normal.
  if (new URLSearchParams(window.location.search).has('nolag')) window.gsap.ticker.lagSmoothing(0);
  return true;
}

export function fail(message) {
  document.documentElement.classList.remove('js-loading');
  const note = document.createElement('p');
  note.setAttribute('role', 'alert');
  note.style.cssText =
    'position:fixed;left:1rem;right:1rem;bottom:1rem;z-index:9999;margin:0;padding:1rem;background:#3a0d0d;color:#fff;font:14px/1.4 system-ui,sans-serif;border-radius:8px';
  note.textContent = message;
  document.body.append(note);
}

/** Espera a que carguen las fuentes (con tope de tiempo) para medir y dividir el texto con las métricas finales. */
export function whenFontsReady(timeoutMs = 2500) {
  const ready = document.fonts?.ready ?? Promise.resolve();
  return Promise.race([ready, new Promise((resolve) => setTimeout(resolve, timeoutMs))]);
}

/** Anuncia un texto a lectores de pantalla mediante una región aria-live. */
export function announce(text) {
  let region = document.getElementById('live-region');
  if (!region) {
    region = document.createElement('p');
    region.id = 'live-region';
    region.className = 'sr-only';
    region.setAttribute('aria-live', 'polite');
    document.body.append(region);
  }
  region.textContent = '';
  // El salto de tarea hace que el lector detecte el cambio incluso si el texto se repite.
  setTimeout(() => {
    region.textContent = text;
  }, 50);
}

export function esc(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const lerp = (from, to, amount) => from + (to - from) * amount;

/** Marca la página como lista: retira la clase que oculta el texto hasta que las fuentes y la división estén listas. */
export function markReady() {
  document.documentElement.classList.remove('js-loading');
}
