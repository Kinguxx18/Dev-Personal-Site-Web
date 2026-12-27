import { Studio } from './studio.js'

// Original scores. They are generators: they yield after each bar so the animation never stalls
export const Songs = (() => {
  // Gargantua: soft piano and organ, in D minor and 6/8 time.
  // Each bar: [bass, arpeggio, melody as [note, starting eighth]]
  const GARGANTUA = [
    [38, [50, 57, 62, 65, 62, 57], [[74, 0], [77, 3]]],
    [40, [52, 55, 60, 64, 60, 55], [[76, 0], [72, 4]]],
    [41, [53, 57, 60, 65, 60, 57], [[69, 0], [72, 3], [74, 5]]],
    [43, [55, 58, 62, 67, 62, 58], [[70, 0]]],
    [34, [46, 53, 58, 62, 58, 53], [[77, 0], [74, 3]]],
    [33, [45, 53, 57, 60, 57, 53], [[72, 0], [69, 2]]],
    [31, [43, 50, 58, 62, 58, 50], [[70, 0], [74, 2], [69, 5]]],
    [33, [45, 52, 57, 62, 61, 57], [[76, 0], [73, 3]]]
  ];
  function* gargantua(rate) {
    const EIGHTH = .5, BAR = EIGHTH * 6;
    const { key, organ, finish } = Studio.open(48, rate);
    for (let i = 0; i < GARGANTUA.length * 2; i++) {
      const [bass, arp, tune] = GARGANTUA[i % GARGANTUA.length], full = i >= GARGANTUA.length, at = i * BAR;
      const swell = .75 + .25 * Math.sin(Math.PI * (i % 8) / 7);
      key(bass, at, .5 * swell);
      if (full) key(bass + 12, at, .25);
      arp.forEach((note, j) => key(note, at + j * EIGHTH, (j ? .2 : .27) * swell));
      if (full || i > 1) for (const [note, j] of tune) {
        key(note, at + j * EIGHTH, full ? .42 : .34);
        if (full) key(note - 12, at + j * EIGHTH, .16);
      }
      organ(bass + 12, at, full ? .11 : .045, BAR);
      organ(arp[1] + 12, at, full ? .06 : .02, BAR);
      organ(arp[3], at, full ? .06 : .02, BAR);
      yield;
    }
    return yield* finish(.16);
  }

  // Orion Nebula: long, bright chords with small bells, like stars being born.
  // Each bar: [chord, bells as [note, starting second]]
  const NEBULA = [
    [[38, 57, 61, 64], [[81, .4], [85, 2.6]]],
    [[40, 56, 59, 64], [[83, .9], [88, 3.1], [80, 4.2]]],
    [[35, 54, 57, 62], [[78, .5], [86, 2.2]]],
    [[31, 54, 59, 62], [[85, 1.1], [81, 2.9], [78, 4.1]]],
    [[42, 57, 62, 64], [[88, .3], [81, 1.9], [86, 3.6]]],
    [[33, 52, 59, 64], [[83, .8], [76, 2.7]]],
    [[35, 54, 61, 66], [[90, .5], [85, 1.7], [81, 3.3]]],
    [[31, 55, 59, 66], [[83, .9], [78, 2.4], [74, 3.9]]]
  ];
  function* nebula(rate) {
    const BAR = 5.5;
    const { key, pad, bell, finish } = Studio.open(44, rate);
    for (let i = 0; i < NEBULA.length; i++) {
      const [chord, bells] = NEBULA[i], at = i * BAR;
      chord.forEach((note, j) => pad(j ? note : note + 12, at, j ? .13 : .1, BAR));
      key(chord[0] + 12, at, .12);
      bells.forEach(([note, start], j) => {
        bell(note, at + start, .16 - j * .03);
        bell(note, at + start + .75, .04);              // echo of each bell
      });
      yield;
    }
    return yield* finish(.3);
  }

  // Andromeda: warm strings and an arpeggio that never stops turning, in F major and 4/4 time.
  // Each bar: [bass, arpeggio, melody as [note, starting beat]]
  const ANDROMEDA = [
    [41, [53, 60, 64, 67], [[72, 0], [76, 2]]],
    [40, [55, 60, 64, 67], [[79, 0]]],
    [38, [53, 57, 60, 64], [[77, 0], [76, 2], [72, 3]]],
    [46, [53, 58, 62, 65], [[74, 0]]],
    [43, [55, 58, 62, 65], [[70, 0], [74, 1], [77, 2]]],
    [45, [52, 57, 60, 64], [[76, 0], [72, 3]]],
    [46, [53, 58, 60, 65], [[74, 0], [81, 2]]],
    [36, [55, 58, 60, 65], [[79, 0], [76, 2]]]
  ];
  function* andromeda(rate) {
    const BEAT = 1.25, BAR = BEAT * 4;
    const { key, pad, bell, finish } = Studio.open(40, rate);
    for (let i = 0; i < ANDROMEDA.length; i++) {
      const [bass, arp, tune] = ANDROMEDA[i], at = i * BAR;
      key(bass, at, .14);
      [bass + 12, arp[1], arp[2], arp[3]].forEach((note, j) => pad(note, at, j ? .075 : .06, BAR));
      [0, 1, 2, 3, 2, 1, 3, 2].forEach((n, j) => key(arp[n], at + j * BEAT / 2, .1));
      for (const [note, start] of tune) {
        pad(note, at + start * BEAT, .1, BEAT * 2);
        bell(note + 12, at + start * BEAT, .03);
      }
      yield;
    }
    return yield* finish(.22);
  }

  // Milky Way: calm piano over organ, like coming home, in G major and 3/4 time.
  // Each bar: [bass, chord, melody as [note, starting beat]]
  const HOME = [
    [43, [59, 62, 67], [[74, 0], [71, 2]]],
    [42, [57, 62, 66], [[69, 0]]],
    [40, [55, 59, 64], [[71, 0], [74, 1], [79, 2]]],
    [36, [55, 60, 64], [[76, 0]]],
    [43, [59, 62, 67], [[74, 0], [79, 2]]],
    [47, [54, 62, 66], [[78, 0], [74, 2]]],
    [36, [55, 60, 62], [[76, 0], [74, 1], [72, 2]]],
    [38, [57, 60, 66], [[74, 0]]]
  ];
  function* milkyway(rate) {
    const BEAT = 1.5, BAR = BEAT * 3;
    const { key, organ, pad, finish } = Studio.open(36, rate);
    for (let i = 0; i < HOME.length; i++) {
      const [bass, chord, tune] = HOME[i], at = i * BAR;
      key(bass, at, .16);
      pad(bass + 12, at, .07, BAR);
      chord.forEach((note, j) => { organ(note, at, .035, BAR); key(note, at + (j ? BEAT * j : BEAT * .5), .08); });
      for (const [note, start] of tune) key(note, at + start * BEAT, .26);
      yield;
    }
    return yield* finish(.24);
  }

  return { gargantua: { length: 48, compose: gargantua }, nebula: { length: 44, compose: nebula }, andromeda: { length: 40, compose: andromeda }, milkyway: { length: 36, compose: milkyway } };
})();
