// Instruments for the songs. Everything is written into an array of fixed length;
// the tails of the notes wrap around so the loop has no cut
export const Studio = (() => {
  const hz = note => 440 * 2 ** ((note - 69) / 12);

  function open(length, rate) {
    const n = Math.round(length * rate), dry = new Float32Array(n);

    // Adds a fading wave; uses a recurrence, much faster than Math.sin
    function wave(at, freq, level, decay, attack, hold) {
      if (freq > rate * .45) return;
      const step = 2 * Math.PI * freq / rate, k = 2 * Math.cos(step), fall = Math.exp(-decay / rate);
      const start = Math.round(at * rate), rise = attack * rate;
      const size = Math.min(n, Math.round((hold ? hold + 2 : 6.5 / decay) * rate));
      let a = 0, b = -Math.sin(step), gain = level;
      for (let i = 0; i < size; i++) {
        let g = gain * Math.min(i / rise, 1);
        if (hold) g *= Math.min((size - i) / (rate * 2), 1);
        dry[(start + i) % n] += a * g;
        const c = k * a - b; b = a; a = c;
        gain *= fall;
      }
    }
    function key(note, at, force) {
      const f = hz(note), life = .45 + f / 700;
      const late = Math.random() * .014;                 // small differences, like a real hand
      for (let h = 1; h <= 7; h++) {
        const stretch = Math.sqrt(1 + .0004 * h * h);
        wave(at + late, f * h * stretch, force * h ** -1.7 * (1 + (h === 2) * .4), life * (1 + (h - 1) * .55), .006);
      }
      wave(at + late, f * 1.0012, force * .5, life * .8, .006);
      wave(at + late, 190, force * .18, 38, .002);       // soft hit of the hammer
    }
    function organ(note, at, level, time) {
      const f = hz(note);
      for (const [h, v] of [[1, 1], [2, .5], [3, .22], [4, .16]]) wave(at, f * h, level * v, .001, 1.6, time);
    }

    // String choir: several almost equal waves that beat slowly
    function pad(note, at, level, time) {
      const f = hz(note);
      for (const [h, v] of [[1, 1], [1.0035, .8], [2, .3], [2.006, .22], [3, .1]]) wave(at, f * h, level * v, .001, time * .4, time);
    }
    // Small glass bell
    function bell(note, at, force) {
      const f = hz(note);
      for (const [h, v, fall] of [[1, 1, .8], [2.76, .28, 1.9], [5.4, .1, 3.6]]) wave(at, f * h, force * v, fall, .004);
    }
    return { key, organ, pad, bell, finish: echo => room(dry, rate, echo) };
  }

  // Large hall echo; goes around more than once so the ending is heard at the start
  function* room(dry, rate, echo) {
    const n = dry.length, wet = new Float32Array(n), clean = new Float32Array(n);
    let bass = 0;
    // No bass in the echo, so the low notes do not boom
    for (let i = 0; i < n; i++) { bass += .06 * (dry[i] - bass); clean[i] = dry[i] - bass; }
    for (const [delay, back] of [[.0437, .86], [.0531, .845], [.0617, .83], [.0713, .815]]) {
      const size = Math.round(delay * rate), line = new Float32Array(size);
      const first = Math.round(n * .15);                  // warm-up: fills the echo before writing
      let low = 0;
      for (let i = 0; i < n + first; i++) {
        const p = i % size, out = line[p];
        low += .35 * (out - low);
        line[p] = clean[i % n] + low * back;
        if (i >= first) wet[i % n] += out;
      }
      yield;
    }
    for (let i = 0; i < n; i++) wet[i] = dry[i] + wet[i] * echo;
    return wet;
  }

  return { open };
})();
