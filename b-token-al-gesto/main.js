// Concepto B · Del token al gesto.
// Qué se prueba: tipografía variable que cambia con el scroll (rigor → juego), una historia fijada con scrub
// que transforma un token en un servo, secciones que se cubren entre sí y tarjetas que crecen a pantalla completa (Flip).
import { ensureGsap, initMotionToggle, motion, whenFontsReady, markReady, clamp, esc } from '../shared/core.js';
import { hire, play } from '../shared/content.js';
import { GLYPHS } from '../shared/glyphs.js';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const STEPS = [
  { n: '01 · Token', title: 'Una decisión con nombre.', text: 'En un sistema de diseño, un color, un radio o un espacio son decisiones. Les pongo nombre, las documento y las versiono con el estándar W3C (DTCG), Tokens Studio y Style Dictionary.' },
  { n: '02 · Componente', title: 'La decisión se vuelve pieza.', text: 'El token pasa a ser un botón con estados, accesibilidad y documentación en Storybook, listo para que lo reutilicen varios equipos.' },
  { n: '03 · Pantalla', title: 'La pieza se vuelve interfaz.', text: 'Los componentes se combinan en flujos reales con React. Diseño y código comparten la misma fuente de verdad.' },
  { n: '04 · Gesto', title: 'La interfaz se vuelve movimiento.', text: 'Una interfaz también puede mover algo físico: un servo, un brazo robótico, un instrumento. Es lo que enseño y lo que construyo con Arduino, MQTT y Web Serial.' },
];

const CASES = [
  { item: hire[0], tone: '#6f62ff', on: '#ffffff' },
  { item: play[0], tone: '#121110', on: '#efece4' },
  { item: play[1], tone: '#ffd23f', on: '#121110' },
  { item: play[2], tone: '#ff6a4d', on: '#121110' },
];

let ctx = null;
const splits = [];
const cleanups = [];

async function start() {
  initMotionToggle();
  renderSteps();
  renderCases();
  bindCards();
  await whenFontsReady();
  build();
  markReady();
  motion.subscribe(() => {
    destroy();
    build();
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  });
}

// ---------- Contenido ----------
function renderSteps() {
  $('.caps').innerHTML = STEPS.map(
    (step) => `<article class="cap"><p class="cap-n">${esc(step.n)}</p><h3>${esc(step.title)}</h3><p>${esc(step.text)}</p></article>`,
  ).join('');
  // Versión estática para movimiento reducido (misma información, sin fijado).
  $('.steps-static').innerHTML = `<h2 class="story-h">De un token a un servo</h2><ol>${STEPS.map(
    (step) => `<li><p class="cap-n">${esc(step.n)}</p><h3>${esc(step.title)}</h3><p>${esc(step.text)}</p></li>`,
  ).join('')}</ol>`;
}

function renderCases() {
  $('.grid').innerHTML = CASES.map(({ item, tone, on }, index) => {
    const tags = item.tags.map((tag) => `<li>${esc(tag)}</li>`).join('');
    const link = item.link
      ? `<a class="card-link" href="${esc(item.link.href)}" target="_blank" rel="noopener noreferrer">${esc(item.link.label)} ↗</a>`
      : '';
    return `
      <article class="card" data-index="${index}" style="--tone:${tone};--on:${on}">
        <div class="card-glyph">${GLYPHS[item.id]?.() ?? ''}</div>
        <div class="card-head">
          <p class="card-kicker">${esc(item.kicker)}</p>
          <h3 class="card-title"><button type="button" class="card-open" id="t-${esc(item.id)}" aria-expanded="false" aria-haspopup="dialog">${esc(item.title)}</button></h3>
          <p class="card-sum">${esc(item.summary)}</p>
          <span class="card-plus" aria-hidden="true">+</span>
        </div>
        <div class="card-more" hidden>
          <p>${esc(item.details)}</p>
          <ul class="tags">${tags}</ul>
          ${link}
        </div>
        <button type="button" class="card-close" hidden>Cerrar</button>
      </article>`;
  }).join('');
}

// ---------- Movimiento: construir y deshacer ----------
function build() {
  if (motion.reduced) return; // en modo reducido manda el CSS: sin fijado, sin sticky, sin animaciones
  ctx = gsap.context(() => {
    hero();
    story();
    reveals();
  });
}

function destroy() {
  cleanups.splice(0).forEach((fn) => fn());
  ctx?.revert();
  ctx = null;
  splits.splice(0).forEach((split) => split.revert());
}

function hero() {
  const lines = $$('.h1-line');
  const heroSplits = lines.map((line) => SplitText.create(line, { type: 'words,chars', charsClass: 'ch', aria: 'none' }));
  splits.push(...heroSplits);
  const chars = heroSplits.flatMap((split) => split.chars);

  // De "rigor" a "juego": el eje SOFT y el peso de Fraunces avanzan letra por letra al hacer scroll.
  const apply = (progress) => {
    chars.forEach((char, i) => {
      const t = clamp(progress * 1.7 - i * 0.045, 0, 1);
      char.style.fontVariationSettings = `'SOFT' ${Math.round(t * 100)}, 'WONK' ${t > 0.5 ? 1 : 0}`;
      char.style.fontWeight = String(Math.round(300 + 400 * t));
    });
  };
  apply(0);
  ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom top', onUpdate: (self) => apply(self.progress) });

  gsap.from(chars, { yPercent: 150, duration: 1.3, ease: 'expo.out', stagger: 0.04 });
  gsap.from(['.eyebrow', '.lead', '.cue'], { opacity: 0, y: 20, duration: 0.9, stagger: 0.12, delay: 0.5, clearProps: 'transform,opacity' });
  // La portada queda fija y se aleja mientras la historia la cubre.
  gsap.to('.hero-inner', { scale: 0.92, opacity: 0.3, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
}

function story() {
  const section = $('.story');
  const stage = $('.stage');
  const caps = $$('.cap');
  const ticks = $$('.rail i');
  const counter = $('.counter');
  const obj = $('.obj');
  const label = $('.obj-label');
  const tags = $$('.tt');
  const phone = $('.phone');
  const servo = $('.servo');
  const arm = $('.arm');
  const knob = $('.slider-knob');
  const fill = $('.slider-fill');
  const deg = $('.deg');
  // El brazo gira con el atributo SVG nativo rotate(ángulo cx cy): es determinista y no depende del "svgOrigin" de GSAP,
  // que se pierde cuando ScrollTrigger invalida la línea de tiempo al refrescar.
  const servoState = { angle: -70 };
  const drawServo = () => {
    arm.setAttribute('transform', `rotate(${servoState.angle.toFixed(2)} 100 150)`);
    deg.textContent = String(Math.round(servoState.angle + 70)); // 0° a 140°
  };
  drawServo();

  // Unidad de medida del escenario: todo se dimensiona en múltiplos de U (CSS y GSAP usan la misma).
  let U = 300;
  const layout = () => {
    U = Math.max(120, Math.min(stage.clientWidth / 1.35, stage.clientHeight));
    stage.style.setProperty('--u', `${U}px`);
  };
  layout();
  ScrollTrigger.addEventListener('refreshInit', layout);
  cleanups.push(() => ScrollTrigger.removeEventListener('refreshInit', layout));

  gsap.set([obj, phone, servo, knob, ...tags], { xPercent: -50, yPercent: -50 });
  gsap.set(phone, { scale: 0.75 });
  gsap.set(servo, { scale: 0.8 });

  let step = -1;
  const setStep = (index) => {
    if (index === step) return;
    step = index;
    counter.textContent = String(index + 1).padStart(2, '0');
    ticks.forEach((tick, k) => tick.classList.toggle('is-on', k <= index));
  };
  setStep(0);

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: () => `+=${window.innerHeight * 4}`,
      pin: true,
      scrub: 0.6,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => setStep(Math.min(STEPS.length - 1, Math.floor(self.progress * STEPS.length))),
    },
  });

  // Textos: cada paso entra mientras el anterior sale.
  caps.forEach((cap, i) => {
    if (i > 0) tl.fromTo(cap, { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out' }, i);
    if (i < caps.length - 1) tl.to(cap, { opacity: 0, y: -36, duration: 0.2, ease: 'power2.in' }, i + 1 - 0.2);
  });

  // 01 → 02: el token se convierte en botón.
  tl.to(tags, { opacity: 0, scale: 0.6, duration: 0.35, stagger: 0.05, ease: 'power2.in' }, 0.7)
    .to(obj, { width: () => U * 0.56, height: () => U * 0.15, borderRadius: 999, duration: 0.6, ease: 'power2.inOut' }, 0.8)
    .to(label, { opacity: 1, duration: 0.3 }, 1.15)
    // 02 → 03: el botón entra en una pantalla.
    .to(phone, { opacity: 1, scale: 1, duration: 0.6, ease: 'power2.out' }, 1.8)
    .to(obj, { y: () => U * 0.31, width: () => U * 0.36, height: () => U * 0.095, duration: 0.6, ease: 'power2.inOut' }, 1.8)
    // 03 → 04: la pantalla mueve un servo.
    .to([phone, obj], { x: () => -U * 0.36, duration: 0.7, ease: 'power2.inOut' }, 2.8)
    .to(servo, { opacity: 1, scale: 1, duration: 0.5, ease: 'power2.out' }, 3.0)
    .to(fill, { width: '100%', duration: 0.9, ease: 'power1.inOut' }, 3.0)
    .to(knob, { left: '100%', duration: 0.9, ease: 'power1.inOut' }, 3.0)
    .to(servoState, { angle: 70, duration: 0.9, ease: 'power1.inOut', onUpdate: drawServo }, 3.0)
    .to({}, { duration: 0.1 }, 3.9); // relleno: la línea de tiempo dura exactamente 4
}

function reveals() {
  const title = SplitText.create('.cases-title', { type: 'chars', charsClass: 'ch', aria: 'auto' });
  const contact = SplitText.create('.contact-title', { type: 'chars', charsClass: 'ch', aria: 'auto' });
  splits.push(title, contact);
  gsap.from(title.chars, { yPercent: 130, duration: 1, stagger: 0.04, ease: 'expo.out', scrollTrigger: { trigger: '.cases-title', start: 'top 88%' } });
  gsap.from('.card', { y: 70, opacity: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: '.grid', start: 'top 85%' } });
  gsap.from(contact.chars, { yPercent: 130, duration: 1.1, stagger: 0.05, ease: 'expo.out', scrollTrigger: { trigger: '.contact-title', start: 'top 90%' } });
  gsap.from('.contact-foot > *', { y: 24, opacity: 0, duration: 0.8, stagger: 0.12, clearProps: 'transform,opacity', scrollTrigger: { trigger: '.contact-foot', start: 'top 95%' } });
}

// ---------- Tarjetas que crecen a pantalla completa ----------
let opened = null; // { card, placeholder, trigger }

const inertTargets = () => [$('.bar'), $('.hero'), $('.story'), $('.contact'), $('.cases-title'), $('.cases-lead'), $('.proto-foot')].filter(Boolean);

function bindCards() {
  $('.grid').addEventListener('click', (event) => {
    const card = event.target.closest('.card');
    if (!card || opened) return;
    if (event.target.closest('.card-link, .card-close')) return;
    openCard(card);
  });
  $$('.card-close').forEach((button) => button.addEventListener('click', closeCard));
  document.addEventListener('keydown', (event) => {
    if (!opened) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeCard();
    } else if (event.key === 'Tab') {
      // Trampa de foco mínima: el diálogo solo tiene el título, el enlace y "Cerrar".
      const focusable = $$('a[href], button:not([hidden])', opened.card).filter((el) => el.getClientRects().length > 0);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}

function setBackgroundInert(value) {
  inertTargets().forEach((el) => (el.inert = value));
  $$('.card').forEach((card) => {
    if (card !== opened?.card) card.inert = value;
  });
}

function openCard(card) {
  const trigger = $('.card-open', card);
  const more = $('.card-more', card);
  const closeButton = $('.card-close', card);
  const placeholder = document.createElement('div');
  placeholder.className = 'card-ph';
  placeholder.style.height = `${card.offsetHeight}px`;
  card.after(placeholder);

  const state = Flip.getState(card);
  card.classList.add('is-open', 'is-animating');
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-modal', 'true');
  card.setAttribute('aria-labelledby', trigger.id);
  more.hidden = false;
  closeButton.hidden = false;
  trigger.setAttribute('aria-expanded', 'true');
  $('.cases').style.zIndex = '95';
  document.documentElement.classList.add('scroll-lock');
  opened = { card, placeholder, trigger };
  setBackgroundInert(true);

  const done = () => {
    card.classList.remove('is-animating');
    closeButton.focus({ preventScroll: true });
  };
  if (motion.reduced) {
    done();
    return;
  }
  Flip.from(state, { duration: 0.9, ease: 'expo.inOut', scale: false, onComplete: done });
  gsap.from($$('.card-more > *', card), { y: 30, opacity: 0, duration: 0.7, stagger: 0.08, delay: 0.5, ease: 'power3.out', clearProps: 'transform,opacity' });
}

function closeCard() {
  if (!opened) return;
  const { card, placeholder, trigger } = opened;
  const more = $('.card-more', card);
  const closeButton = $('.card-close', card);
  opened = null;

  const finish = () => {
    card.classList.remove('is-open', 'is-animating');
    gsap.set(card, { clearProps: 'all' });
    $('.cases').style.zIndex = '';
    document.documentElement.classList.remove('scroll-lock');
    setBackgroundInert(false);
    trigger.focus({ preventScroll: true });
  };

  card.removeAttribute('role');
  card.removeAttribute('aria-modal');
  card.removeAttribute('aria-labelledby');
  trigger.setAttribute('aria-expanded', 'false');
  more.hidden = true;
  closeButton.hidden = true;

  if (motion.reduced) {
    card.classList.remove('is-open');
    placeholder.remove();
    finish();
    return;
  }
  const state = Flip.getState(card);
  card.classList.remove('is-open');
  card.classList.add('is-animating');
  placeholder.remove();
  Flip.from(state, { duration: 0.75, ease: 'expo.inOut', scale: false, onComplete: finish });
}

// Se arranca al final del archivo para que todas las constantes de arriba ya estén inicializadas.
if (ensureGsap(['ScrollTrigger', 'SplitText', 'Flip'])) start();
