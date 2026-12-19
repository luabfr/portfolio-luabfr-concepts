// Concepto C · El taller abierto.
// Qué se prueba: letras que se "estampan", un circuito que se dibuja y enciende un LED, una hoja de papel que cruza en diagonal
// entre escenas, y fichas arrastrables (se agarran de la cinta) que se expanden y reacomodan el resto con Flip.
import { ensureGsap, initMotionToggle, motion, whenFontsReady, announce, esc, markReady, clamp } from '../shared/core.js';
import { hire, play, learn } from '../shared/content.js';
import { GLYPHS } from '../shared/glyphs.js';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const ROTATIONS = [-1.6, 1.1, -0.7, 1.5];
// Formas de la hoja de transición: llega, cubre y se va por el otro lado (los bordes quedan inclinados).
const SHEET_HIDDEN = 'polygon(-30% 0%, -30% 0%, -50% 100%, -50% 100%)';
const SHEET_COVER = 'polygon(-30% 0%, 130% 0%, 110% 100%, -50% 100%)';
const SHEET_GONE = 'polygon(130% 0%, 130% 0%, 110% 100%, 110% 100%)';

async function start() {
  initMotionToggle();
  const main = $('#main');
  const sheet = $('.sheet');
  const sheetLabel = $('.sheet-label');
  const tabs = $$('.tab');
  const wide = window.matchMedia('(min-width: 900px)');

  const scenes = [
    { id: 'inicio', label: 'Inicio', el: $('#inicio') },
    { id: 'contratame', label: 'Contratame', kicker: 'Cajón 02', lead: 'Frontend, UX/UI y design systems. Tocá una ficha para abrirla.', items: hire },
    { id: 'juga', label: 'Jugá', kicker: 'Cajón 03', lead: 'Obras interactivas y de hardware. Tocá una ficha para abrirla; en pantallas grandes se mueven agarrándolas de la cinta.', items: play },
    { id: 'aprende', label: 'Aprendé', kicker: 'Cajón 04', lead: 'Docencia: electrónica, código y diseño.', items: learn, soon: 'Próximamente: notas y material de clase.' },
  ];
  scenes.slice(1).forEach((scene) => {
    scene.el = buildScene(scene);
    main.append(scene.el);
  });

  function buildScene(scene) {
    const section = document.createElement('section');
    section.className = 'scene';
    section.id = scene.id;
    section.hidden = true;
    section.setAttribute('aria-labelledby', `h-${scene.id}`);
    section.innerHTML = `
      <p class="scene-kicker">${esc(scene.kicker)}</p>
      <h2 class="scene-title" id="h-${scene.id}" tabindex="-1" style="--chars:${scene.label.length}">${esc(scene.label)}</h2>
      <p class="scene-lead">${esc(scene.lead)}</p>
      <div class="desk">${scene.items.map((item, index) => noteHTML(item, index)).join('')}</div>
      ${scene.soon ? `<p class="soon">${esc(scene.soon)}</p>` : ''}`;
    return section;
  }

  function noteHTML(item, index) {
    const rotation = ROTATIONS[index % ROTATIONS.length];
    const tags = item.tags.map((tag) => `<li>${esc(tag)}</li>`).join('');
    const link = item.link
      ? `<a class="note-link" href="${esc(item.link.href)}" target="_blank" rel="noopener noreferrer">${esc(item.link.label)} ↗</a>`
      : '';
    const glyph = GLYPHS[item.id]?.() ?? '';
    return `
      <article class="note" data-r="${rotation}" style="--r:${rotation}deg">
        <span class="tape" aria-hidden="true"></span>
        <p class="note-n" aria-hidden="true">Ficha ${String(index + 1).padStart(2, '0')}</p>
        <p class="note-kicker">${esc(item.kicker)}</p>
        <h3 class="note-title"><button type="button" class="note-btn" id="n-${esc(item.id)}" aria-expanded="false" aria-controls="m-${esc(item.id)}">${esc(item.title)}</button></h3>
        <p class="note-sum">${esc(item.summary)}</p>
        <div class="note-more" id="m-${esc(item.id)}" hidden>
          <div class="note-text"><p>${esc(item.details)}</p><ul class="tags">${tags}</ul>${link}</div>
          <div class="note-glyph">${glyph}</div>
        </div>
      </article>`;
  }

  // ---------- Fichas: expandir y arrastrar ----------
  let zTop = 10;

  main.addEventListener('click', (event) => {
    const button = event.target.closest('.note-btn');
    if (button) toggleNote(button.closest('.note'));
  });

  function setNoteState(note, open) {
    note.classList.toggle('is-open', open);
    $('.note-more', note).hidden = !open;
    $('.note-btn', note).setAttribute('aria-expanded', String(open));
    const drag = note._drag;
    if (open) {
      drag?.disable();
      gsap.set(note, { x: 0, y: 0, rotation: 0 });
    } else {
      gsap.set(note, { rotation: Number(note.dataset.r) });
      drag?.enable();
    }
  }

  function toggleNote(note) {
    const desk = note.parentElement;
    const notes = $$('.note', desk);
    const open = !note.classList.contains('is-open');
    const previous = $('.note.is-open', desk);
    const state = Flip.getState(notes);
    if (previous && previous !== note) setNoteState(previous, false);
    setNoteState(note, open);

    const after = () => {
      if (!open) return;
      drawIn($('.note-glyph svg', note));
      note.scrollIntoView({ block: 'nearest', behavior: motion.reduced ? 'auto' : 'smooth' });
    };
    if (motion.reduced) {
      after();
      return;
    }
    // Flip anima el tamaño y la posición de todas las fichas: la abierta se estira y las demás se reacomodan.
    Flip.from(state, { duration: 0.8, ease: 'power3.inOut', scale: false, onComplete: after });
  }

  /** Dibuja el trazo de una ilustración: líneas con trazo se "escriben"; formas rellenas aparecen con un pop. */
  function drawIn(svg) {
    if (!svg || motion.reduced) return;
    $$('path, rect, ellipse, circle, line', svg).forEach((shape, index) => {
      const style = getComputedStyle(shape);
      const filled = style.fill !== 'none' && style.fill !== 'rgba(0, 0, 0, 0)';
      const dashed = shape.hasAttribute('stroke-dasharray');
      if (filled || dashed || typeof shape.getTotalLength !== 'function') {
        gsap.from(shape, { opacity: 0, scale: 0.4, transformOrigin: '50% 50%', duration: 0.45, delay: index * 0.012, ease: 'back.out(2)' });
        return;
      }
      const length = shape.getTotalLength();
      gsap.fromTo(shape, { strokeDasharray: length, strokeDashoffset: length }, { strokeDashoffset: 0, duration: 0.9, delay: index * 0.08, ease: 'power2.out', clearProps: 'strokeDasharray,strokeDashoffset' });
    });
  }

  function setupDrag(scene) {
    teardownDrag(scene);
    if (motion.reduced || !wide.matches) return; // en celular se deja el scroll libre
    const desk = $('.desk', scene.el);
    if (!desk) return;
    scene.drags = $$('.note', desk).map((note) => {
      const [drag] = Draggable.create(note, {
        type: 'x,y',
        trigger: $('.tape', note),
        bounds: desk,
        edgeResistance: 0.85,
        onPress() {
          this.applyBounds(desk); // el escritorio puede haber cambiado de alto al abrir otra ficha
          note.style.zIndex = String(++zTop);
          note.classList.add('is-dragging');
        },
        onRelease() {
          note.classList.remove('is-dragging');
        },
      });
      note._drag = drag;
      if (note.classList.contains('is-open')) drag.disable();
      return drag;
    });
  }

  function teardownDrag(scene) {
    scene.drags?.forEach((drag) => drag.kill());
    scene.drags = null;
    $$('.note', scene.el).forEach((note) => {
      note._drag = null;
    });
  }

  // ---------- Portada ----------
  await whenFontsReady();
  const nameSplits = $$('.n-line').map((line) => SplitText.create(line, { type: 'chars', charsClass: 'char', aria: 'none' }));
  const chars = nameSplits.flatMap((split) => split.chars);
  const hero = scenes[0].el;
  const trace = $('.trace-path');
  const marker = $('.marker path');

  chars.forEach((char) => {
    char.addEventListener('pointerenter', () => {
      if (motion.reduced) return;
      gsap.to(char, { rotation: gsap.utils.random(-9, 9), y: -10, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out', overwrite: 'auto' });
    });
  });

  const showStatic = () => {
    gsap.killTweensOf([...chars, trace, marker, ...tabs]);
    gsap.set([trace, marker], { clearProps: 'strokeDasharray,strokeDashoffset' });
    gsap.set(chars, { clearProps: 'all' });
    gsap.set(tabs, { clearProps: 'opacity,visibility,transform' });
    hero.classList.add('is-lit');
  };

  function playHero(first) {
    if (motion.reduced) {
      showStatic();
      return;
    }
    hero.classList.remove('is-lit');
    const traceLength = trace.getTotalLength();
    const markerLength = marker.getTotalLength();
    gsap.set(trace, { strokeDasharray: traceLength, strokeDashoffset: traceLength });
    gsap.set(marker, { strokeDasharray: markerLength, strokeDashoffset: markerLength });
    if (first) gsap.set(tabs, { autoAlpha: 0, y: -14 });

    gsap
      .timeline()
      .fromTo(
        chars,
        { y: -90, rotation: () => gsap.utils.random(-18, 18), scale: 1.3, autoAlpha: 0 },
        { y: 0, rotation: () => gsap.utils.random(-2.5, 2.5), scale: 1, autoAlpha: 1, duration: 0.7, ease: 'back.out(1.8)', stagger: 0.05 },
      )
      .to(marker, { strokeDashoffset: 0, duration: 0.7, ease: 'power2.out' }, '-=0.35')
      .from('.eyebrow, .tagline, .stickers li, .hint', { autoAlpha: 0, y: 18, duration: 0.6, stagger: 0.07, clearProps: 'transform,opacity,visibility' }, '-=0.5')
      .to(trace, { strokeDashoffset: 0, duration: 1.8, ease: 'power1.inOut' }, '-=0.2')
      .add(() => hero.classList.add('is-lit'), '>-0.05') // el LED se enciende al cerrar el circuito
      .to(tabs, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.07, ease: 'power3.out', clearProps: 'transform,visibility,opacity' }, '>');
  }

  // ---------- Cambio de escena con la hoja diagonal ----------
  let current = 0;
  let busy = false;

  function updateTabs() {
    tabs.forEach((tab, index) => {
      if (index === current) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    });
  }

  function leaveScene(index) {
    const scene = scenes[index];
    scene.el.hidden = true;
    scene.timeline?.kill();
    scene.split?.revert();
    scene.split = null;
    teardownDrag(scene);
    gsap.set($$('.scene-kicker, .scene-lead, .note', scene.el), { clearProps: 'opacity,visibility,transform' });
  }

  function enterScene(index, { push = true, focus = true } = {}) {
    current = index;
    const scene = scenes[index];
    scene.el.hidden = false;
    window.scrollTo(0, 0);
    updateTabs();
    if (push) history.pushState({ index }, '', `#${scene.id}`);
    announce(`Escena: ${scene.label}`);
    const heading = $('.scene-title, .name', scene.el);
    if (focus && heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }
    if (index === 0) {
      playHero(false);
      return;
    }
    setupDrag(scene);
    if (motion.reduced) return;
    const title = $('.scene-title', scene.el);
    scene.split = SplitText.create(title, { type: 'chars', charsClass: 'char', aria: 'auto' });
    scene.timeline = gsap
      .timeline()
      .fromTo($('.scene-kicker', scene.el), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.4 })
      .fromTo(
        scene.split.chars,
        { y: -70, rotation: () => gsap.utils.random(-14, 14), scale: 1.25, autoAlpha: 0 },
        { y: 0, rotation: () => gsap.utils.random(-2, 2), scale: 1, autoAlpha: 1, duration: 0.6, ease: 'back.out(1.8)', stagger: 0.045 },
        '-=0.2',
      )
      .fromTo($('.scene-lead', scene.el), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.5 }, '-=0.3')
      .from($$('.note', scene.el), { y: 70, rotation: () => gsap.utils.random(-10, 10), autoAlpha: 0, duration: 0.7, stagger: 0.1, ease: 'back.out(1.4)', clearProps: 'transform,opacity,visibility' }, '-=0.3');
  }

  function go(next, { push = true } = {}) {
    if (busy || next === current || !scenes[next]) return;
    busy = true;
    const finish = () => {
      busy = false;
      sheet.style.display = 'none';
    };
    const swap = () => {
      leaveScene(current);
      enterScene(next, { push });
    };
    if (motion.reduced) {
      swap();
      finish();
      return;
    }
    sheetLabel.textContent = scenes[next].label;
    sheet.style.display = 'grid';
    gsap.set(sheet, { clipPath: SHEET_HIDDEN });
    const timeline = gsap
      .timeline({ onComplete: finish })
      .to(sheet, { clipPath: SHEET_COVER, duration: 0.6, ease: 'power3.inOut' })
      .add(swap)
      .fromTo(sheetLabel, { scale: 1.35, rotation: 5, autoAlpha: 0 }, { scale: 1, rotation: -3, autoAlpha: 1, duration: 0.4, ease: 'back.out(2)' }, '<')
      .to(sheet, { clipPath: SHEET_GONE, duration: 0.6, ease: 'power3.inOut' }, '+=0.3');
    // Seguro: si por algún motivo la animación no termina, se libera la interfaz.
    setTimeout(() => {
      if (busy) timeline.progress(1);
    }, 3500);
  }

  tabs.forEach((tab) => tab.addEventListener('click', () => go(Number(tab.dataset.go))));
  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    if (event.target.closest?.('input, textarea, select, [contenteditable]')) return;
    const number = Number(event.key);
    if (number >= 1 && number <= scenes.length) go(number - 1);
  });

  const indexFromHash = () => {
    const index = scenes.findIndex((scene) => `#${scene.id}` === window.location.hash);
    return index === -1 ? 0 : index;
  };
  window.addEventListener('popstate', () => go(indexFromHash(), { push: false }));

  motion.subscribe((reduced) => {
    if (reduced) {
      showStatic();
      scenes.forEach(teardownDrag);
    } else {
      setupDrag(scenes[current]);
    }
  });
  wide.addEventListener('change', () => setupDrag(scenes[current]));

  // ---------- Arranque ----------
  const initial = indexFromHash();
  if (initial !== 0) {
    scenes[0].el.hidden = true;
    showStatic();
    enterScene(initial, { push: false, focus: false });
  } else {
    playHero(true);
  }
  markReady();
}

// Se arranca al final del archivo para que todas las constantes de arriba ya estén inicializadas.
if (ensureGsap(['SplitText', 'Flip', 'Draggable'])) start();
