import { BODIES } from './bodies.js'
import './bodyPrograms.js'
import { Scene } from './scene.js'

// Animations between the portfolio pages and Universe

// What the black hole pulls: the pieces of the page that is open
const PIECES = '.navbar__logo, .navbar__link:not(.navbar__link--universe), .footer__copyright, .layout__main .page-header, .layout__main .card, .layout__main .status-message, .profile-actions > *, .about > section > .section-heading';

// Runs `step` with t from 0 to 1. A new animation cancels the previous one (resolves false)
let turn = 0;
function play(ms, step) {
  const mine = ++turn;
  return new Promise(done => {
    const start = performance.now();
    const tick = now => {
      if (mine !== turn) return done(false);
      const t = Math.max(0, Math.min((now - start) / ms, 1));
      step(t);
      if (t < 1) requestAnimationFrame(tick);
      else done(true);
    };
    requestAnimationFrame(tick);
  });
}
const lerp = (a, b, t) => a + (b - a) * t;

const smooth = t => { t = Math.max(0, Math.min(t, 1)); return t * t * (3 - 2 * t); };

// Saves where each piece is before the hole pulls it
function gather(x, y) {
  return [...document.querySelectorAll(PIECES)].map((el, i, all) => {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    return { el, cx, cy, size: Math.max(r.width, r.height), angle: Math.atan2(cy - y, cx - x), far: Math.hypot(cx - x, cy - y), lane: i % 4, spread: (i / all.length - .5) * 5.4, delay: (i * .37 % 1) * .12 };
  });
}

// Each piece goes into orbit, turns faster and faster and falls to the center
function orbit(pulled, t, hole) {
  const m = Math.min(innerWidth, innerHeight);
  for (const p of pulled) {
    const s = Math.max(0, Math.min((t - .13 - p.delay) / .72, 1));
    const enter = smooth(s / .38), fall = Math.max(0, (s - .38) / .62) ** 1.7;
    const angle = p.angle + p.spread * enter - s * 1.6 - s ** 2.6 * 9;   // same direction as the disk
    const radius = lerp(p.far, m * (.34 + p.lane * .045), enter) * (1 - fall);
    const px = hole.x + Math.cos(angle) * radius;
    const py = hole.y + Math.sin(angle) * radius * lerp(1, .55, enter);
    const near = 1 + Math.sin(angle) * .28 * enter;      // larger while passing in front
    const size = lerp(1, Math.min(1, m * .27 / p.size), enter) * near * (1 - fall);
    p.el.style.transform = `translate(${px - p.cx}px, ${py - p.cy}px) rotate(${(angle - p.angle - p.spread * enter) * .5 * enter}rad) scale(${size * (1 + fall * .8)}, ${size * (1 - fall * .6)})`;
    p.el.style.opacity = s >= 1 ? 0 : lerp(1, Math.min(1, near), enter);
  }
}

// First part (t from 0 to 1): the hole appears in the center and catches everything
function swallow(pulled, t) {
  const w = innerWidth, h = innerHeight, m = Math.min(w, h), d = Scene.diver;
  const squeeze = smooth((t - .9) / .1);
  d.x = w / 2; d.y = h / 2;
  d.r = m * lerp(.46, .6, smooth(t / .4)) * (1 + .1 * smooth((t - .45) / .45)) * (1 - .8 * squeeze);
  d.alpha = smooth(t / .24);
  Scene.center = { x: d.x, y: d.y };
  Scene.mask = smooth(t * 2.5);
  Scene.warp = .12 * smooth((t - .5) / .4);
  orbit(pulled, t, d);
}

// Plays before leaving the portfolio pages
export async function capture() {
  if (!await Scene.ready || Scene.still.matches) return;
  document.body.classList.add('is-leaving');
  Scene.diver = { cfg: BODIES.find(b => b.id === 'gargantua'), x: 0, y: 0, r: 0, alpha: 0, roll: 0, tilt: 0, yaw: 0, phase: 0 };
  const pulled = gather(innerWidth / 2, innerHeight / 2);
  await play(3200, t => swallow(pulled, t));
  Scene.arriving = true;
}

// Second part, once Universe is on screen: the explosion lets the bodies out
export async function open() {
  turn++;
  document.body.classList.remove('is-leaving');
  Object.assign(Scene, { diver: null, mask: 1, warp: 0, dark: 0 });
  if (Scene.arriving) {
    const finished = await play(1700, t => { Scene.boom = Math.max(t, .02); Scene.warp = (1 - t) ** 4 * .5; });
    if (!finished) return;
  }
  Object.assign(Scene, { arriving: false, boom: 0, warp: 0, center: null });
}

// Plays before leaving Universe
export async function leave() {
  if (!Scene.ok || Scene.still.matches) return;
  await play(650, t => { Scene.warp = t * t; Scene.dark = t ** 3; });
}

// Brings the portfolio pages back
export async function close() {
  Object.assign(Scene, { boom: 0, center: null });
  await play(Scene.still.matches ? 0 : 600, t => { Scene.warp = (1 - t) ** 2; Scene.dark = Scene.mask = 1 - t; });
}
