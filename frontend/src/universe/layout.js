import { BODIES } from './bodies.js'

// Where each body goes: free composition on wide screens; two per row on tablets
// and one per row on phones, scrolling down
export function createLayout(root) {
  const scroller = root.querySelector('.universe__scroller'), spacer = root.querySelector('.universe__spacer');
  const TOP = 70, BOTTOM = 56;
  let last = 0;

  function grid() {
    const w = innerWidth, h = innerHeight;
    const cols = w <= 600 ? 1 : w <= 760 || (w <= 1000 && h > w) ? 2 : 0;
    return { w, h, cols, row: Math.min(w / (cols || 1), h * .74) };
  }

  // Position and radius of body i, without the scroll
  function place(cfg, i) {
    const { w, h, cols, row } = grid(), [x, y, r] = cfg.wide;
    if (!cols) return { x: x * w, y: y * h, r: r * Math.min(h, w * .72) };
    const alone = i === BODIES.length - 1 && i % cols === 0;
    return {
      x: alone ? w / 2 : (i % cols + .5) * w / cols,
      y: TOP + (Math.floor(i / cols) + .5) * row,
      r: row * (.33 + r * .42)
    };
  }

  function measure() {
    const { cols, row } = grid();
    root.classList.toggle('universe--scrolls', cols > 0);
    spacer.style.height = cols ? TOP + Math.ceil(BODIES.length / cols) * row + BOTTOM + 'px' : '0';
  }

  return {
    place,
    offset: () => scroller.scrollTop,
    // How far the scroll moved since the last frame
    moved() {
      const now = scroller.scrollTop, change = now - last;
      last = now;
      root.classList.toggle('universe--scrolled', now > 40);
      return change;
    },
    // Brings into view a body reached with the keyboard
    reveal(cfg, i) {
      const { h, cols } = grid(), { y, r } = place(cfg, i), at = y - scroller.scrollTop;
      if (cols && (at - r < TOP * .5 || at + r > h)) scroller.scrollTop = y - h / 2;
    },
    open() { measure(); scroller.scrollTop = last = 0; },
    measure
  };
}
