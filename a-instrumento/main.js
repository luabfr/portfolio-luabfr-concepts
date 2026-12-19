// Concepto A · El sitio es un instrumento.
// Qué se prueba: tipografía que responde al puntero ("fader"), transición de escenas con cortina de celdas,
// pistas que se expanden en el lugar, sonido opcional y un boceto interactivo.
import { ensureGsap, initMotionToggle, motion, whenFontsReady, announce, esc, markReady, clamp, lerp } from '../shared/core.js';
import { hire, play, learn } from '../shared/content.js';

if (ensureGsap(['SplitText'])) start();

async function start() {
  initMotionToggle();
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const main = $('#main');
  const curtain = $('.curtain');
  const pads = $$('.pad');
  const NOTES = [261.63, 329.63, 392.0, 523.25]; // do, mi, sol, do (pentatónica simple)

  // ---------- Sonido (apagado por defecto; se crea el contexto recién al activarlo) ----------
  const sound = {
    enabled: false,
    ctx: null,
    button: $('#sound-toggle'),
    async toggle() {
      if (this.enabled) return this.set(false);
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) {
        this.button.disabled = true;
        this.button.querySelector('b').textContent = 'no disponible';
        return;
      }
      try {
        this.ctx ??= new Ctor();
        await this.ctx.resume();
        this.set(true);
        this.note(NOTES[0], 0.18);
      } catch (error) {
        console.warn('[sonido] no se pudo iniciar el audio', error);
        this.set(false);
      }
    },
    set(value) {
      this.enabled = value;
      this.button.setAttribute('aria-pressed', String(value));
      this.button.querySelector('b').textContent = value ? 'on' : 'off';
    },
    note(freq, duration = 0.22, type = 'triangle', volume = 0.11) {
      if (!this.enabled || !this.ctx) return;
      try {
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(volume, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
        osc.connect(gain).connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + duration + 0.05);
      } catch (error) {
        console.warn('[sonido] error al reproducir', error);
      }
    },
  };
  sound.button.addEventListener('click', () => sound.toggle());

  // ---------- Escenas ----------
  const scenes = [
    { id: 'inicio', label: 'Inicio', el: $('#inicio') },
    { id: 'contratame', label: 'Contratame', title: 'Contratame', lead: 'Frontend, UX/UI y design systems. Abrí una pista para ver el detalle.', items: hire },
    { id: 'juga', label: 'Jugá', title: 'Jugá', lead: 'Obras interactivas y de hardware. La primera tiene un boceto que podés tocar.', items: play },
    { id: 'aprende', label: 'Aprendé', title: 'Aprendé', lead: 'Docencia: electrónica, código y diseño.', items: learn, soon: 'Próximamente: notas y material de clase.' },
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
      <h2 class="scene-title" id="h-${scene.id}" tabindex="-1" style="--chars:${scene.title.length}">${esc(scene.title)}</h2>
      <p class="scene-lead">${esc(scene.lead)}</p>
      <div class="tracks">${scene.items.map((item, index) => trackHTML(item, index)).join('')}</div>
      ${scene.soon ? `<p class="soon">${esc(scene.soon)}</p>` : ''}`;
    return section;
  }

  function trackHTML(item, index) {
    const n = String(index + 1).padStart(2, '0');
    const tags = item.tags.map((tag) => `<li>${esc(tag)}</li>`).join('');
    const link = item.link
      ? `<a class="track-link" href="${esc(item.link.href)}" target="_blank" rel="noopener noreferrer">${esc(item.link.label)} ↗</a>`
      : '';
    const aside = item.sketch
      ? `<div class="track-aside"><canvas class="sketch" role="img" aria-label="Boceto interactivo: al mover el puntero se dibuja con partículas de colores"></canvas><p class="sketch-cap">Boceto del efecto, no es Pigmento. Mové el puntero o el dedo.</p></div>`
      : '';
    return `
      <article class="track" data-id="${esc(item.id)}">
        <h3>
          <button type="button" class="track-btn" id="b-${esc(item.id)}" aria-expanded="false" aria-controls="p-${esc(item.id)}">
            <span class="track-n" aria-hidden="true">${n}</span>
            <span class="track-title">${esc(item.title)}</span>
            <span class="track-sum">${esc(item.summary)}</span>
            <span class="meter" aria-hidden="true">${'<i></i>'.repeat(8)}</span>
            <span class="track-plus" aria-hidden="true"></span>
          </button>
        </h3>
        <div class="track-panel" id="p-${esc(item.id)}" role="region" aria-labelledby="b-${esc(item.id)}">
          <div class="track-inner">
            <div class="track-body">
              <p class="kicker">${esc(item.kicker)}</p>
              <p>${esc(item.details)}</p>
              <ul class="tags">${tags}</ul>
              ${link}
            </div>
            ${aside}
          </div>
        </div>
      </article>`;
  }

  // ---------- Pistas expandibles (una abierta por lista) ----------
  const sketches = new WeakMap();

  main.addEventListener('click', (event) => {
    const button = event.target.closest('.track-btn');
    if (!button) return;
    const track = button.closest('.track');
    const open = !track.classList.contains('is-open');
    if (open) {
      $$('.track.is-open', track.parentElement).forEach((other) => setTrack(other, false));
    }
    setTrack(track, open);
    if (open) sound.note(880, 0.06, 'square', 0.035);
  });

  function setTrack(track, open) {
    if (track.classList.contains('is-open') === open) return;
    const button = $('.track-btn', track);
    const panel = $('.track-panel', track);
    const parts = $$('.track-body > *, .track-aside', panel);
    track.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
    gsap.killTweensOf([panel, ...parts]);

    if (open) {
      panel.style.visibility = 'visible';
      if (motion.reduced) {
        panel.style.height = 'auto';
      } else {
        gsap.to(panel, { height: 'auto', duration: 0.7, ease: 'expo.out' });
        gsap.fromTo(parts, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, delay: 0.1, stagger: 0.07, ease: 'power3.out', clearProps: 'transform,opacity' });
      }
      const canvas = $('.sketch', panel);
      if (canvas) {
        let sketch = sketches.get(canvas);
        if (!sketch) sketches.set(canvas, (sketch = createSketch(canvas)));
        sketch?.start();
      }
    } else {
      const hide = () => {
        panel.style.visibility = 'hidden';
      };
      const canvas = $('.sketch', panel);
      if (canvas) sketches.get(canvas)?.stop();
      if (motion.reduced) {
        panel.style.height = '0px';
        hide();
      } else {
        gsap.to(panel, { height: 0, duration: 0.45, ease: 'power3.inOut', onComplete: hide });
      }
    }
  }

  // ---------- Boceto de partículas (no es Pigmento: solo muestra la sensación) ----------
  function createSketch(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null; // sin canvas 2D: el panel sigue funcionando sin el boceto
    const palette = ['#ffb020', '#5df2c0', '#ff6a4d', '#f2ede4'];
    const particles = [];
    let width = 1;
    let height = 1;
    let frame = 0;
    let pointer = null;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#0e0d0c';
      ctx.fillRect(0, 0, width, height);
    };

    const spawn = (x, y, count) => {
      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 1.6 + 0.2;
        particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, color: palette[(Math.random() * palette.length) | 0], radius: Math.random() * 2 + 0.8 });
      }
      if (particles.length > 700) particles.splice(0, particles.length - 700);
    };

    const draw = (time) => {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(14, 13, 12, 0.14)';
      ctx.fillRect(0, 0, width, height);
      const idle = !pointer || time - pointer.time > 1500;
      if (idle && !motion.reduced) {
        spawn(width / 2 + Math.sin(time / 900) * width * 0.32, height / 2 + Math.sin(time / 620 + 1) * height * 0.28, 2);
      }
      ctx.globalCompositeOperation = 'lighter';
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.985;
        p.vy *= 0.985;
        p.life -= 0.012;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      frame = requestAnimationFrame(draw);
    };

    canvas.addEventListener('pointermove', (event) => {
      const rect = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top, time: performance.now() };
      spawn(pointer.x, pointer.y, 4);
    });

    return {
      start() {
        resize();
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(draw);
      },
      stop() {
        cancelAnimationFrame(frame);
      },
    };
  }

  // ---------- Portada: nombre como "fader" ----------
  await whenFontsReady();
  const nameLines = $$('.name-line');
  const nameSplit = nameLines.map((line) => SplitText.create(line, { type: 'chars', charsClass: 'char', aria: 'none' }));
  const chars = nameSplit.flatMap((split) => split.chars);
  const taglineSplit = SplitText.create('.tagline', { type: 'lines', mask: 'lines', autoSplit: true });

  const fader = (() => {
    const state = chars.map(() => 0);
    const pointer = { x: 0, y: 0, last: -1e9, inside: false };
    let active = false;
    let radius = 160;
    const smooth = (x) => x * x * (3 - 2 * x);

    const tick = (time) => {
      const now = performance.now();
      const live = pointer.inside && now - pointer.last < 1400;
      const mobile = window.innerWidth < 720;
      const baseStretch = mobile ? 85 : 70;
      const maxStretch = mobile ? 115 : 140;
      const rects = chars.map((el) => el.getBoundingClientRect()); // todas las lecturas juntas
      const values = chars.map((_, i) => {
        const rect = rects[i];
        let target = 0;
        if (live) {
          const dx = pointer.x - (rect.left + rect.width / 2);
          const dy = (pointer.y - (rect.top + rect.height / 2)) * 0.55;
          target = smooth(clamp(1 - Math.hypot(dx, dy) / radius, 0, 1));
        } else {
          target = (0.5 + 0.5 * Math.sin(time * 1.5 - i * 0.6)) * 0.5;
        }
        state[i] = lerp(state[i], target, 0.14);
        return state[i];
      });
      chars.forEach((el, i) => {
        el.style.fontWeight = String(Math.round(300 + 600 * values[i]));
        el.style.fontStretch = `${(baseStretch + (maxStretch - baseStretch) * values[i]).toFixed(1)}%`;
      });
    };

    const hero = scenes[0].el;
    hero.addEventListener('pointermove', (event) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.last = performance.now();
      pointer.inside = true;
    });
    hero.addEventListener('pointerleave', () => {
      pointer.inside = false;
    });

    const refresh = () => {
      const shouldRun = active && !motion.reduced;
      gsap.ticker.remove(tick);
      if (shouldRun) {
        radius = Math.max(140, window.innerWidth * 0.16);
        gsap.ticker.add(tick);
      } else {
        // Sin animación continua: se limpian los estilos en línea y manda el CSS (peso fijo).
        chars.forEach((el) => {
          el.style.fontWeight = '';
          el.style.fontStretch = '';
        });
      }
    };
    window.addEventListener('resize', refresh);
    return {
      setActive(value) {
        active = value;
        refresh();
      },
      refresh,
    };
  })();

  function playHero() {
    if (motion.reduced) return;
    gsap
      .timeline({ defaults: { ease: 'expo.out' } })
      .from(chars, { yPercent: 118, duration: 1.1, stagger: { each: 0.035, from: 'center' } })
      .from(taglineSplit.lines, { yPercent: 110, duration: 0.9, stagger: 0.1 }, '-=0.7')
      .from($$('.roles li'), { y: 14, opacity: 0, duration: 0.6, stagger: 0.06, clearProps: 'transform,opacity' }, '-=0.6')
      .from('.hint', { opacity: 0, duration: 0.8, clearProps: 'opacity' }, '-=0.4');
  }

  // ---------- Cambio de escena con cortina de celdas ----------
  let current = 0;
  let busy = false;
  const CELL_COLORS = ['#ffb020', '#ffb020', '#ffb020', '#ff6a4d', '#5df2c0', '#f2ede4'];

  function buildCurtain() {
    const size = window.innerWidth < 720 ? 84 : 120;
    const cols = Math.max(4, Math.round(window.innerWidth / size));
    const rows = Math.max(4, Math.round(window.innerHeight / size));
    curtain.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    curtain.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
    curtain.style.gap = '3px';
    curtain.style.padding = '3px';
    const cells = Array.from({ length: cols * rows }, () => {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.style.background = CELL_COLORS[(Math.random() * CELL_COLORS.length) | 0];
      return cell;
    });
    curtain.replaceChildren(...cells);
    return { cols, rows, cells };
  }

  function originIndex(element, cols, rows) {
    if (!element) return Math.floor((cols * rows) / 2);
    const rect = element.getBoundingClientRect();
    const col = clamp(Math.floor(((rect.left + rect.width / 2) / window.innerWidth) * cols), 0, cols - 1);
    const row = clamp(Math.floor(((rect.top + rect.height / 2) / window.innerHeight) * rows), 0, rows - 1);
    return row * cols + col;
  }

  function updatePads() {
    pads.forEach((pad, index) => {
      if (index === current) pad.setAttribute('aria-current', 'page');
      else pad.removeAttribute('aria-current');
    });
  }

  function leaveScene(index) {
    const scene = scenes[index];
    scene.el.hidden = true;
    scene.timeline?.kill();
    scene.split?.revert();
    scene.split = null;
    gsap.set($$('.scene-lead, .track', scene.el), { clearProps: 'all' });
  }

  function enterScene(index, { push = true, focus = true } = {}) {
    current = index;
    const scene = scenes[index];
    scene.el.hidden = false;
    window.scrollTo(0, 0);
    updatePads();
    fader.setActive(index === 0);
    if (push) history.pushState({ index }, '', `#${scene.id}`);
    announce(`Escena: ${scene.label}`);
    const heading = $('.scene-title, .name', scene.el);
    if (focus && heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }
    if (motion.reduced) return;
    if (index === 0) {
      playHero();
      return;
    }
    const title = $('.scene-title', scene.el);
    scene.split = SplitText.create(title, { type: 'chars', mask: 'chars' });
    scene.timeline = gsap
      .timeline({ defaults: { ease: 'expo.out' } })
      .from(scene.split.chars, { yPercent: 110, duration: 0.9, stagger: 0.03 })
      .from($('.scene-lead', scene.el), { y: 16, opacity: 0, duration: 0.6 }, '-=0.6')
      .from($$('.track', scene.el), { y: 30, opacity: 0, duration: 0.6, stagger: 0.08, clearProps: 'transform,opacity' }, '-=0.5');
  }

  function go(next, { origin = null, push = true } = {}) {
    if (busy || next === current || !scenes[next]) return;
    busy = true;
    sound.note(NOTES[next], 0.28);
    const pad = pads[next];
    pad.classList.add('is-hit');
    setTimeout(() => pad.classList.remove('is-hit'), 220);

    const finish = () => {
      busy = false;
      curtain.style.display = 'none';
      curtain.replaceChildren();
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
    const { cols, rows, cells } = buildCurtain();
    const stagger = { amount: 0.5, grid: [rows, cols], from: originIndex(origin, cols, rows) };
    curtain.style.display = 'grid';
    const timeline = gsap
      .timeline({ onComplete: finish })
      .fromTo(cells, { scale: 0 }, { scale: 1.04, duration: 0.4, ease: 'power3.in', stagger })
      .add(swap)
      .to(cells, { scale: 0, duration: 0.45, ease: 'power3.out', stagger }, '+=0.05');
    // Seguro: si por algún motivo la animación no termina, se libera la interfaz.
    setTimeout(() => {
      if (busy) timeline.progress(1);
    }, 3200);
  }

  pads.forEach((pad) => pad.addEventListener('click', () => go(Number(pad.dataset.go), { origin: pad })));

  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    if (event.target.closest?.('input, textarea, select, [contenteditable]')) return;
    const number = Number(event.key);
    if (number >= 1 && number <= scenes.length) {
      event.preventDefault();
      go(number - 1, { origin: pads[number - 1] });
    }
  });

  const indexFromHash = () => {
    const index = scenes.findIndex((scene) => `#${scene.id}` === window.location.hash);
    return index === -1 ? 0 : index;
  };
  window.addEventListener('popstate', () => go(indexFromHash(), { push: false }));

  motion.subscribe((reduced) => {
    fader.refresh();
    if (reduced) $$('.sketch').forEach((canvas) => sketches.get(canvas)?.stop());
  });

  // ---------- Arranque ----------
  const initial = indexFromHash();
  if (initial !== 0) {
    scenes[0].el.hidden = true;
    enterScene(initial, { push: false, focus: false });
  } else {
    fader.setActive(true);
    playHero();
    if (!motion.reduced) {
      gsap.from('.pads', { yPercent: 140, duration: 0.9, ease: 'back.out(1.3)', delay: 0.3, clearProps: 'transform' });
      gsap.fromTo('.pad-led', { opacity: 0.15 }, { opacity: 1, duration: 0.12, stagger: 0.08, repeat: 1, yoyo: true, delay: 0.7, clearProps: 'opacity' });
    }
  }
  markReady();
}
