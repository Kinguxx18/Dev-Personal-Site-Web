import { Music } from './music.js'
import { Voices } from './voices.js'

// Plays the sound of the selected body, at half the volume of the music
export const Sounds = (() => {
  const VOLUME = .003;                   // maximum, at the closest zoom
  const RATE = 22050, BLEND = 1;
  const cache = {};
  let started = false;
  let ctx, playing = null, current = null, on = false, touched = false, closeness = .55;

  // Songs replace the background music, so up close they reach its level
  const level = () => VOLUME * closeness * (Voices[current]?.compose ? 2 : 1);

  // Writes a loop in parts; the end blends into the start so there is no cut
  function* samples(voice, make) {
    const n = Math.round(voice.length * RATE), extra = voice.exact ? 0 : BLEND * RATE;
    const next = make(RATE), raw = new Float32Array(n + extra);
    for (let i = 0; i < raw.length; i++) {
      raw[i] = next(i / RATE);
      if (i % 16384 === 0) yield;
    }
    for (let i = 0; i < extra; i++) {
      const k = i / extra;
      raw[i] = raw[i] * Math.sqrt(k) + raw[n + i] * Math.sqrt(1 - k);
    }
    return raw.subarray(0, n);
  }

  function* compose(voice) {
    if (!voice.compose) return yield* samples(voice, voice.make);
    const song = yield* voice.compose(RATE);
    if (!voice.bed) return song;
    const bed = yield* samples(voice, voice.bed), size = a => Math.sqrt(a.reduce((s, v) => s + v * v, 0) / a.length);
    const k = size(song) / size(bed) * .45;
    return song.map((v, i) => v + bed[i] * k);
  }

  // Sounds are prepared between frames so the animation never stalls; the selected one goes first
  const pending = new Map();
  function prepare() {
    if (started) return;
    started = true;
    for (const id in Voices) pending.set(id, compose(Voices[id]));
    (function step() {
      const id = pending.has(current) ? current : pending.keys().next().value;
      if (!id) return;
      const { done, value } = pending.get(id).next();
      if (done) {
        pending.delete(id);
        cache[id] = store(value, !!Voices[id].compose);
        if (current === id) refresh();
      }
      setTimeout(step, 20);
    })();
  }

  // Huge room: stereo noise that fades in four seconds
  let hallBuffer = null;
  function room() {
    if (hallBuffer) return hallBuffer;
    const n = ctx.sampleRate * 4, b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const data = b.getChannelData(c);
      let soft = 0;
      for (let i = 0; i < n; i++) {
        const s = i / n;
        soft += (.5 - .42 * s) * (Math.random() * 2 - 1 - soft);        // treble fades sooner
        data[i] = soft * Math.exp(-s * 6);
      }
    }
    return hallBuffer = b;
  }

  // Connects the loop: direct sound, room and a slow drift between the ears
  function route(source, gain, { echo = 0, sway = 0 }) {
    const pan = ctx.createStereoPanner(), wave = ctx.createOscillator(), depth = ctx.createGain();
    wave.frequency.value = .11; depth.gain.value = sway;
    wave.connect(depth).connect(pan.pan); wave.start();
    source.connect(pan);
    const dry = ctx.createGain(), wet = ctx.createGain(), hall = echo && ctx.createConvolver();
    dry.gain.value = 1 - echo * .5; wet.gain.value = echo * .7;
    pan.connect(dry).connect(gain);
    if (hall) { hall.buffer = room(); pan.connect(hall).connect(wet).connect(gain); }
    source.onended = () => { wave.stop(); gain.disconnect(); };
  }

  function store(raw, song) {
    const n = raw.length, loud = Math.sqrt(raw.reduce((s, v) => s + v * v, 0) / n) * 3.2;
    let low = 0;
    // Lifts the mids for small speakers and rounds off very loud hits
    if (!song) for (let i = 0; i < n; i++) {
      low += .06 * (raw[i] - low);
      raw[i] = loud * Math.tanh((raw[i] + (raw[i] - low) * 1.6) / loud);
    }
    // Evens out the perceived volume, since the ear notices bass less
    let base = 0, sum = 0, peak = 0;
    for (let i = 0; i < n; i++) { base += .05 * (raw[i] - base); sum += (raw[i] - base) ** 2; peak = Math.max(peak, Math.abs(raw[i])); }
    const level = Math.min(.1 / Math.sqrt(sum / n), .8 / peak);
    const b = ctx.createBuffer(1, n, RATE), data = b.getChannelData(0);
    for (let i = 0; i < n; i++) data[i] = raw[i] * level;
    return b;
  }

  function fade() {
    if (!playing) return;
    const { source, gain } = playing;
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.setTargetAtTime(0, ctx.currentTime, .3);
    source.stop(ctx.currentTime + 2);
    playing = null;
  }

  function refresh() {
    fade();
    // If the body has its own song, the background music steps aside
    Music.duck(on && !!Voices[current]?.compose && !!cache[current]);
    if (!on || !cache[current]) return;
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = cache[current];
    source.loop = true;
    gain.gain.value = 0;
    gain.gain.setTargetAtTime(level(), ctx.currentTime, .7);
    route(source, gain, Voices[current]);
    gain.connect(ctx.destination);
    source.start();
    playing = { source, gain };
  }

  function set(value) {
    on = value;
    if (on) {
      ctx ??= new (window.AudioContext || window.webkitAudioContext)();
      ctx.resume();
      prepare();
    }
    refresh();
  }

  document.addEventListener('visibilitychange', () => {
    if (ctx) void (document.hidden ? ctx.suspend() : ctx.resume());
  });
  return {
    isOn: () => on,
    toggle() { touched = true; set(!on); },
    play(id) { current = id; refresh(); },
    // near goes from 0 (farthest) to 1 (closest)
    distance(near) {
      closeness = .12 + .88 * near ** 1.1;
      if (playing) playing.gain.gain.setTargetAtTime(level(), ctx.currentTime, .12);
    },
    stop() { current = null; refresh(); },
    // Turning the music on also turns these on, unless the visitor already chose
    follow() { if (!touched) set(true); }
  };
})();
