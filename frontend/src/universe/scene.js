import { createGL, VERT_FULL } from './gl.js'
import { FRAG_BG, FRAG_BLUR, FRAG_FINAL, FRAG_SKY, FRAG_TRAVEL, VERT_TRAVEL } from './shaders/space.js'

// Draws the space behind the whole site: sky, bodies, dust and final effects.
// This file only brings the sky; bodyPrograms.js adds the bodies when Universe opens
export const Scene = (() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const S = {
    ok: false, still,
    mask: 0, warp: 0, dark: 0, boom: 0, center: null, area: [1, .5, .1],      // transition state
    arriving: false, diver: null, marker: null, bodies: [], focus: null, burst: 0, update: null
  };
  // Resolves with false when the browser has no WebGL2
  let markReady;
  S.ready = new Promise(resolve => { markReady = resolve; });

  const sources = {
    sky: [VERT_FULL, FRAG_SKY], bg: [VERT_FULL, FRAG_BG], travel: [VERT_TRAVEL, FRAG_TRAVEL],
    blur: [VERT_FULL, FRAG_BLUR], final: [VERT_FULL, FRAG_FINAL]
  };
  let canvas, G, gl, use, noise, P = {};
  const KIND = { hole: 0, pulsar: 2, magnetar: 3, nebula: 4, galaxy: 5 };
  let W, H, sky, main, glow, wide, time = 40, travel = 0, last = 0, slow = 0, frames = 0, request = 0;
  const quality = { near: 1, far: 1 };            // drops by itself on slower devices

  const bind = (unit, tex) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); };
  const into = t => { gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.fbo : null); gl.viewport(0, 0, t ? t.w : W, t ? t.h : H); };
  const fill = () => gl.drawArrays(gl.TRIANGLES, 0, 3);

  function buffers() {
    [main, ...(glow || []), ...(wide || [])].forEach(G.free);
    const q = S.focus ? quality.near : quality.far;
    main = G.target(W * q, H * q);
    glow = [0, 1].map(() => G.target(W / 4, H / 4));
    wide = [0, 1].map(() => G.target(W / 16, H / 16));
  }

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = canvas.width = Math.max(2, Math.round(canvas.clientWidth * dpr));
    H = canvas.height = Math.max(2, Math.round(canvas.clientHeight * dpr));
    G.free(sky);
    sky = G.target(W, H);
    buffers();
    bind(0, noise);
    into(sky); gl.disable(gl.BLEND);
    use(P.sky, { uNoise: 0, uSky: 1, uRes: [W, H] }); fill();
  }

  // Camera matrix: roll in Z, tilt in X and rotation in Y
  function matrix(roll, tilt, yaw) {
    const [cr, sr, ct, st, cy, sy] = [Math.cos(roll), Math.sin(roll), Math.cos(tilt), Math.sin(tilt), Math.cos(yaw), Math.sin(yaw)];
    const col = (x, y, z) => {
      const x1 = cr * x - sr * y, y1 = sr * x + cr * y;
      const y2 = ct * y1 - st * z, z2 = st * y1 + ct * z;
      return [cy * x1 + sy * z2, y2, -sy * x1 + cy * z2];
    };
    return [...col(1, 0, 0), ...col(0, 1, 0), ...col(0, 0, 1)];
  }

  function drawBody(b, k, near) {
    const c = b.cfg, r = b.r * k;
    if (r < 2 || b.alpha <= 0) return;
    const x = b.x * k, y = main.h - b.y * k;
    if (y + r < 0 || y - r > main.h) return;       // scrolled out of view
    // Up close the body sways more, to show its volume
    const sway = Math.min(near ? .15 : .05, Math.abs(c.tilt) * .28), lean = near ? Math.sin(time * .31 + b.phase) * .09 : 0;
    const u = {
      uNoise: 0, uSky: 1, uRes: [main.w, main.h], uT: time, uMask: S.mask, uArea: S.area, uC: [x, y], uR: r, uAlpha: b.alpha,
      uM: matrix(c.roll + b.roll + lean, -(c.tilt + b.tilt + Math.sin(time * .42 + b.phase) * sway), b.yaw + time * (c.type === 'galaxy' ? -.05 : .05)),
      uHot: c.hot, uCold: c.cold, uIn: c.inner || 0, uOut: c.outer || 0, uDoppler: c.doppler || 0,
      uJet: c.jet || 0, uHaze: c.haze || 0, uGain: c.gain || 1, uSpin: c.spin || 1,
      uDetail: near ? 170 : 85, uKind: KIND[c.type], uBurst: near ? S.burst : 0, uPx: k, uBar: c.bar || 0
    };
    if (near && c.sun) {
      // Where the Solar System appears, turning along with the arms
      const a = c.sun[1] - time * .035, sx = Math.cos(a) * c.sun[0], sz = Math.sin(a) * c.sun[0], m = u.uM;
      S.marker = { x: b.x + b.r * (m[0] * sx + m[2] * sz), y: b.y - b.r * (m[3] * sx + m[5] * sz) };
    }
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(Math.floor(x - r), Math.floor(y - r), Math.ceil(r * 2) + 1, Math.ceil(r * 2) + 1);
    use(P[c.type], u); fill();
    gl.disable(gl.SCISSOR_TEST);
    use(P.dust, u);
    gl.drawArrays(gl.POINTS, 0, c.type === 'nebula' ? (near ? 700 : 60) : near ? Math.round(4200 * Math.min(1, b.r / 480)) : 200);
  }

  function blur(from, pair, cut) {
    const [a, b] = pair;
    const pass = (src, dst, dir, c) => {
      into(dst); bind(2, src.tex);
      use(P.blur, { uTex: 2, uRes: [dst.w, dst.h], uDir: dir, uCut: c }); fill();
    };
    pass(from, a, [1, 0], cut); pass(a, b, [0, 1], -1);
    pass(b, a, [1.8, 0], -1); pass(a, b, [0, 1.8], -1);
  }

  // Half of the content with stars: 'top' or 'bottom'
  const HALF = 'top';
  // Finds where the navbar ends and the footer starts, also while scrolling
  function measure() {
    const menu = document.querySelector('.navbar'), footer = document.querySelector('.footer');
    if (!menu || !footer) return;
    const h = canvas.clientHeight;
    const top = 1 - menu.getBoundingClientRect().bottom / h, end = 1 - footer.getBoundingClientRect().top / h;
    S.area = [HALF === 'top' ? top : end, (top + end) / 2, (top - end) * .12];
  }

  function draw(dt) {
    if (!still.matches) { time += dt; travel += dt * (.006 + S.warp * .9); }
    if (S.mask < 1) measure();
    if (S.update) S.update(dt);
    const k = main.w / canvas.clientWidth;
    into(main);
    bind(0, noise); bind(1, sky.tex);
    gl.disable(gl.BLEND);
    use(P.bg, { uSky: 1, uRes: [main.w, main.h], uMask: S.mask, uArea: S.area }); fill();
    gl.enable(gl.BLEND);
    use(P.travel, { uRes: [main.w, main.h], uTravel: travel, uWarp: S.warp, uT: time, uMask: S.mask, uArea: S.area });
    gl.drawArrays(gl.LINES, 0, 900);
    if (S.focus) drawBody(S.focus, k, true);
    for (const b of S.bodies) if (b !== S.focus) drawBody(b, k, false);
    if (S.diver) drawBody(S.diver, k, false);
    gl.disable(gl.BLEND);
    blur(main, glow, .62); blur(glow[1], wide, -1);
    into(null);
    bind(2, main.tex); bind(3, glow[1].tex); bind(4, wide[1].tex);
    const c = S.center || { x: canvas.clientWidth / 2, y: canvas.clientHeight / 2 }, z = W / canvas.clientWidth;
    use(P.final, { uTex: 2, uGlow: 3, uWide: 4, uRes: [W, H], uC: [c.x * z, H - c.y * z], uWarp: S.warp, uDark: S.dark, uBoom: S.boom, uT: time, uMask: S.mask });
    fill();
  }

  function watch(ms) {
    if (ms > 200) return;
    slow += ms;
    if (++frames < 30) return;
    const mode = S.focus ? 'near' : 'far';
    if (slow / frames > 25 && quality[mode] > .4) { quality[mode] *= .8; buffers(); }
    slow = frames = 0;
  }

  function loop(now) {
    request = requestAnimationFrame(loop);
    const ms = now - last;
    last = now;
    watch(ms);
    draw(Math.min(ms / 1000, .05));
  }

  function compile() {
    for (const name in sources) P[name] ??= G.program(...sources[name]);
  }

  S.extend = extra => {
    Object.assign(sources, extra);
    if (S.ok) compile();
  };

  // Starts drawing on a canvas and returns a function that stops it
  S.attach = target => {
    canvas = target;
    G = createGL(canvas);
    if (!G) { markReady(false); return () => {}; }
    ({ gl, use } = G);
    P = {};
    try {
      compile();
    } catch (error) {
      console.error('Space background disabled:', error);
      markReady(false);
      return () => {};
    }
    [sky, main, glow, wide] = [];
    noise = G.noise();
    gl.bindVertexArray(gl.createVertexArray());
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    resize();
    addEventListener('resize', resize);
    request = requestAnimationFrame(loop);
    S.ok = true;
    markReady(true);
    return () => {
      S.ok = false;
      cancelAnimationFrame(request);
      removeEventListener('resize', resize);
    };
  };

  S.setFocus = b => {
    S.focus = b;
    S.burst = b && !still.matches ? 1 : 0;
    slow = frames = 0;
    if (S.ok) buffers();
  };
  return S;
})();
