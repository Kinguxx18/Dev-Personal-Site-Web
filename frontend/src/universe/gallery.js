import { BODIES } from './bodies.js'
import './bodyPrograms.js'
import { createLayout } from './layout.js'
import { Scene } from './scene.js'
import { Music } from './audio/music.js'
import { Sounds } from './audio/sounds.js'

// Universe page engine: moves the bodies and handles clicks, dragging and zoom.
// React draws the page; onSelect tells it which body is open (null for none)
export function createGallery(root, onSelect) {
  const here = root.querySelector('.universe__marker');
  const labels = [...root.querySelectorAll('.universe__body')];
  const layout = createLayout(root);
  const still = Scene.still;
  const listeners = new AbortController(), { signal } = listeners;
  let zoom = 1, clock = 0;

  const bodies = BODIES.map((cfg, i) => ({
    cfg, el: labels[i], x: innerWidth / 2, y: innerHeight / 2, r: 0, alpha: 0, roll: 0, tilt: 0, yaw: 0, phase: i * 1.9
  }));

  const screen = () => {
    const w = innerWidth, h = innerHeight;
    return { w, h, phone: w <= 760 };
  };

  function slot(b) {
    const to = layout.place(b.cfg, bodies.indexOf(b)), float = still.matches ? 0 : 1;
    to.x += Math.sin(clock * .31 + b.phase) * 9 * float;
    to.y += Math.sin(clock * .47 + b.phase * 2) * 11 * float - layout.offset();
    return to;
  }

  function closeUp() {
    const { w, h, phone } = screen();
    const move = still.matches ? 0 : Math.min(w, h) * .022;
    const dx = Math.sin(clock * .53) * move, dy = Math.sin(clock * .81 + 1) * move, breathe = 1 + Math.sin(clock * .37) * .03 * (move && 1);
    return phone
      ? { x: w / 2 + dx, y: h * .3 + dy, r: Math.min(w * .72, h * .4) * zoom * breathe }
      : { x: w * .63 + dx, y: h * .5 + dy, r: Math.min(h * .74, w * .44) * zoom * breathe };
  }

  // Each frame moves the bodies towards their place; the others spiral into the selected one
  function update(dt) {
    clock += dt;
    const ease = still.matches ? 1 : 1 - Math.exp(-dt * 2.8);
    Scene.burst *= Math.exp(-dt * 1.1);
    const center = closeUp(), scrolled = layout.moved();
    if (!Scene.focus) for (const b of bodies) b.y -= scrolled;      // they follow the finger with no delay
    if (Scene.focus?.cfg.sun && Scene.marker) here.style.transform = `translate(${Scene.marker.x}px, ${Scene.marker.y}px)`;
    for (const b of bodies) {
      if (Scene.focus && b !== Scene.focus) {
        if (still.matches) { b.alpha = 0; continue; }
        const dx = b.x - Scene.focus.x, dy = b.y - Scene.focus.y;
        const d = Math.hypot(dx, dy) * Math.exp(-dt * 2.4), a = Math.atan2(dy, dx) + dt * 1.9;
        b.x = Scene.focus.x + Math.cos(a) * d;
        b.y = Scene.focus.y + Math.sin(a) * d;
        b.r *= Math.exp(-dt * 3);
        b.alpha = Math.max(0, b.alpha - dt * .8);
        continue;
      }
      const to = b === Scene.focus ? center : slot(b);
      b.x += (to.x - b.x) * ease;
      b.y += (to.y - b.y) * ease;
      b.r += (to.r - b.r) * ease;
      b.alpha = still.matches ? 1 : Math.min(1, b.alpha + dt * 1.5);
      if (b !== Scene.focus) {
        const s = b.r * 1.3;
        b.el.style.width = b.el.style.height = s + 'px';
        b.el.style.transform = `translate(${b.x - s / 2}px, ${b.y - s / 2}px)`;
      }
    }
  }

  // The zoom also changes the volume of the body
  const FAR = .6, NEAR = 1.7;
  function setZoom(value) {
    zoom = Math.max(FAR, Math.min(NEAR, value));
    Sounds.distance((zoom - FAR) / (NEAR - FAR));
  }

  function focus(b) {
    const c = b.cfg;
    setZoom(1);
    Object.assign(b, { roll: 0, tilt: 0, yaw: 0 });
    Scene.setFocus(b);
    Scene.marker = null;
    here.hidden = !c.sun;
    Music.near(true);
    Sounds.play(c.id);
    root.classList.add('universe--focused');
    onSelect(bodies.indexOf(b));
  }

  function release() {
    const b = Scene.focus;
    if (!b) return;
    Object.assign(b, { roll: 0, tilt: 0, yaw: 0 });
    Scene.setFocus(null);
    here.hidden = true;
    Music.near(false);
    Sounds.stop();
    root.classList.remove('universe--focused');
    onSelect(null);
    b.el.focus({ preventScroll: true });
  }

  function step(n) {
    const i = bodies.indexOf(Scene.focus);
    focus(bodies[(i + n + bodies.length) % bodies.length]);
  }

  // Dragging turns the body; the wheel or two fingers bring it closer
  let drag = null, spread = 0;
  const fingers = new Map();
  const gap = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  root.addEventListener('pointerdown', e => {
    if (!Scene.focus || e.target.closest('.universe-panel, button')) return;
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (fingers.size === 2) spread = gap();
    drag = [e.clientX, e.clientY];
    root.setPointerCapture(e.pointerId);
    root.classList.add('universe--dragging');
  }, { signal });
  root.addEventListener('pointermove', e => {
    if (!drag || !Scene.focus) return;
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (fingers.size > 1) {
      const now = gap();
      setZoom(zoom * now / Math.max(spread, 1));
      spread = now;
      return;
    }
    const b = Scene.focus, dx = e.clientX - drag[0], dy = e.clientY - drag[1];
    if (b.cfg.type === 'hole') b.roll += dx * .003; else b.yaw += dx * .008;
    b.tilt = Math.max(-1.5 - b.cfg.tilt, Math.min(1.5 - b.cfg.tilt, b.tilt + dy * .006));
    drag = [e.clientX, e.clientY];
  }, { signal });
  const drop = e => {
    fingers.delete(e.pointerId);
    drag = [...fingers.values()][0] || null;
    if (drag) return;
    root.classList.remove('universe--dragging');
  };
  root.addEventListener('pointerup', drop, { signal });
  root.addEventListener('pointercancel', drop, { signal });
  root.addEventListener('wheel', e => {
    if (Scene.focus && !e.target.closest('.universe-panel')) setZoom(zoom * Math.exp(-e.deltaY * .001));
  }, { passive: true, signal });

  addEventListener('keydown', e => {
    if (!Scene.focus || document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape') release();
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  }, { signal });
  addEventListener('resize', layout.measure, { signal });

  layout.open();
  Scene.bodies = bodies;
  Scene.update = update;

  return {
    select: i => focus(bodies[i]),
    reveal: i => layout.reveal(BODIES[i], i),
    release, step,
    destroy() {
      listeners.abort();
      Scene.setFocus(null);
      Scene.bodies = [];
      Scene.update = null;
      root.classList.remove('universe--focused', 'universe--dragging');
      Music.near(false);
      Music.set(false);
      Sounds.stop();
    }
  };
}
