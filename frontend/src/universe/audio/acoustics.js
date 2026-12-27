// Building blocks for the sounds of the bodies
export const Acoustics = (() => {
  const TAU = Math.PI * 2;
  const sin = (f, t) => Math.sin(TAU * f * t);
  const bell = (x, w) => Math.exp(-(x * x) / (w * w));
  // Seconds since the last event of a cycle; `at` and the result are in seconds
  const since = (t, at, cycle) => ((t - at) % cycle + cycle) % cycle;

  // Filtered noise: `low` cuts treble and `high` cuts bass (in Hz)
  function noise(rate, low, high) {
    const a = 1 - Math.exp(-TAU * low / rate), b = 1 - Math.exp(-TAU * high / rate);
    let x = 0, y = 0, z = 0;
    return () => { x += a * (Math.random() * 2 - 1 - x); y += a * (x - y); z += b * (y - z); return (y - z) * 6; };
  }

  // Resonator: turns noise or hits into a living tone, like wind in a cave. `width` is in Hz
  function resonator(rate, width) {
    const r = Math.exp(-Math.PI * width / rate);
    let a = 0, b = 0, turn = 0, gain = 0, count = 0;
    return (x, hz) => {
      if (count++ % 32 === 0) { turn = 2 * r * Math.cos(TAU * hz / rate); gain = Math.sqrt(1 - r * r) * 1.4; }
      const y = turn * a - r * r * b + x * gain;
      b = a; a = y;
      return y;
    };
  }

  // Howl: several resonators tuned to harmonics, moved by noise
  function howl(rate, harmonics, width) {
    const parts = harmonics.map(([h, level]) => [h, level, resonator(rate, width * Math.sqrt(h))]);
    return hz => {
      const x = Math.random() * 2 - 1;
      let sum = 0;
      for (const [h, level, ring] of parts) sum += ring(x, hz * h) * level;
      return sum;
    };
  }

  // Shock wave: a hit that falls in pitch and leaves a tail
  const shock = (s, from, to, fall) =>
    Math.sin(TAU * (to * s + (from - to) * (1 - Math.exp(-s * 5)) / 5)) * Math.exp(-s * fall) * Math.min(s * 60, 1);

  // Soft saturation: adds harmonics so small speakers can play the bass
  const warm = (x, drive) => Math.tanh(x * drive) / Math.tanh(drive);

  return { TAU, sin, bell, since, noise, resonator, howl, shock, warm };
})();
