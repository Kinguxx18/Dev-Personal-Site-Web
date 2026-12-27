// Original music generated live: low choir, strings and distant drums.
// It only plays when the visitor turns it on
export const Music = (() => {
  const VOLUME = .006, BEAT = .92;
  // Choir phrases in D dorian: [MIDI note, beats]
  const PHRASES = [
    [[57, 2], [60, 1], [57, 1], [55, 3.5]],
    [[50, 1.5], [55, 1.5], [53, 1], [52, 1], [50, 4]],
    [[62, 2], [60, 1], [57, 1.5], [59, 1], [57, 3.5]],
    [[55, 1], [53, 1], [57, 2], [52, 1.5], [50, 4.5]]
  ];
  const STRINGS = [38, 45, 38, 41, 45, 43];          // low strings pattern
  let ctx, out, tone, choir, hiss, timer, next = 0, index = 0, on = false, quiet = 1;

  const hz = note => 440 * 2 ** ((note - 69) / 12);
  const gainNode = value => { const g = ctx.createGain(); g.gain.value = value; return g; };
  function filterNode(type, freq, q = .7) {
    const f = ctx.createBiquadFilter();
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    return f;
  }

  function build() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    out = gainNode(0);
    tone = filterNode('lowpass', 3200);
    // Cathedral echo
    const echo = ctx.createConvolver(), n = ctx.sampleRate * 6, buffer = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buffer.getChannelData(c);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.5;
    }
    echo.buffer = buffer;
    tone.connect(gainNode(.4)).connect(out);
    tone.connect(echo).connect(gainNode(.8)).connect(out);
    out.connect(ctx.destination);
    // Formants: they turn simple waves into an "oh" vowel
    choir = gainNode(1);
    for (const [freq, q, level] of [[430, 5, 1], [820, 7, .7], [2500, 9, .16], [3100, 10, .09]]) {
      choir.connect(filterNode('bandpass', freq, q)).connect(gainNode(level)).connect(tone);
    }
    choir.connect(filterNode('lowpass', 260)).connect(gainNode(.35)).connect(tone);
    hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    hiss.getChannelData(0).forEach((_, i, d) => { d[i] = Math.random() * 2 - 1; });
  }

  // Several singers on the same note, each with their own detune and vibrato
  function sing(note, at, length, level) {
    const g = gainNode(0), end = at + length + .5;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(level, at + .3);
    g.gain.setValueAtTime(level * .9, at + Math.max(.35, length - .15));
    g.gain.linearRampToValueAtTime(0, end);
    g.connect(choir);
    for (const cents of [-13, -4, 5, 12]) {
      const osc = ctx.createOscillator(), sway = ctx.createOscillator(), depth = gainNode(9);
      osc.type = 'sawtooth'; osc.frequency.value = hz(note);
      osc.detune.setValueAtTime(cents - 45, at);         // starts slightly flat and rises
      osc.detune.linearRampToValueAtTime(cents, at + .22);
      sway.frequency.value = 4.4 + Math.random();
      sway.connect(depth).connect(osc.detune);
      osc.connect(g);
      for (const o of [osc, sway]) { o.start(at); o.stop(end); }
    }
  }

  function hold(note, at, length, level, type) {
    const g = gainNode(0), osc = ctx.createOscillator(), end = at + length;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(level, at + Math.min(1.5, length * .15));
    g.gain.linearRampToValueAtTime(0, end);
    osc.type = type; osc.frequency.value = hz(note);
    osc.connect(filterNode('lowpass', type === 'sawtooth' ? 520 : 900)).connect(g).connect(tone);
    osc.start(at); osc.stop(end);
  }

  function drum(at, level) {
    const osc = ctx.createOscillator(), g = gainNode(0);
    osc.frequency.setValueAtTime(105, at);
    osc.frequency.exponentialRampToValueAtTime(46, at + .18);
    g.gain.setValueAtTime(level, at);
    g.gain.exponentialRampToValueAtTime(.001, at + 1.1);
    osc.connect(g).connect(tone);
    osc.start(at); osc.stop(at + 1.2);
    const skin = ctx.createBufferSource(), s = gainNode(0);
    skin.buffer = hiss;
    s.gain.setValueAtTime(level * .25, at);
    s.gain.exponentialRampToValueAtTime(.001, at + .09);
    skin.connect(filterNode('lowpass', 700)).connect(s).connect(tone);
    skin.start(at); skin.stop(at + .1);
  }

  // One phrase: the choir alone at first; strings and drums join later
  function phrase(at) {
    const notes = PHRASES[index % PHRASES.length], part = index % 10;
    const beats = notes.reduce((sum, n) => sum + n[1], 0) + 1.5;
    let t = at;
    for (const [note, length] of notes) {
      sing(note, t, length * BEAT, .34);
      sing(note - 12, t, length * BEAT, .26);
      if (part > 5) sing(note + 7, t, length * BEAT, .10);   // parallel fifth, like an ancient chant
      t += length * BEAT;
    }
    hold(38, at, beats * BEAT + 2, .06, 'triangle');
    hold(26, at, beats * BEAT + 2, .07, 'sine');
    if (part > 1) for (let b = 0; b < beats; b += .5) {
      const when = at + b * BEAT, i = Math.round(b * 2);
      hold(STRINGS[i % STRINGS.length], when, BEAT * .48, i % 3 ? .07 : .11, 'sawtooth');
      if (i % 6 === 0) drum(when, .6);
      if (i % 6 === 4) drum(when, .3);
    }
    return beats * BEAT;
  }

  function schedule() {
    while (next < ctx.currentTime + 3) {
      next += phrase(next);
      index++;
    }
  }

  function set(value) {
    if (value === on) return;
    on = value;
    if (on) {
      if (!ctx) build();
      ctx.resume();
      next = Math.max(next, ctx.currentTime + .1);
      schedule();
      timer = setInterval(schedule, 1000);
    } else {
      clearInterval(timer);
      setTimeout(() => { if (!on) ctx.suspend(); }, 1200);
    }
    out.gain.cancelScheduledValues(ctx.currentTime);
    out.gain.setTargetAtTime(on ? VOLUME * quiet : 0, ctx.currentTime, on ? .8 : .25);
  }

  document.addEventListener('visibilitychange', () => {
    if (on) void (document.hidden ? ctx.suspend() : ctx.resume());
  });
  return {
    set,
    // Drops almost to silence while the song of a body plays
    duck(value) {
      quiet = value ? .12 : 1;
      if (on) out.gain.setTargetAtTime(VOLUME * quiet, ctx.currentTime, .6);
    },
    // Close to a body the sound gets deeper
    near: close => { if (ctx) tone.frequency.setTargetAtTime(close ? 1100 : 3200, ctx.currentTime, .8); }
  };
})();
