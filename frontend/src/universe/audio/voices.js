import { Acoustics } from './acoustics.js'
import { Songs } from './songs.js'

// How each body sounds: functions that write the samples of a loop.
// There is no air in space to carry sound; here the measured rhythms and tones become audible.
// `echo` is how much room is added and `sway` how much it moves between the ears
export const Voices = (() => {
  const { TAU, sin, bell, since, noise, resonator, howl, shock, warm } = Acoustics;

  // Rumble under the song of Gargantua
  function abyss(rate) {
    const voice = howl(rate, [[1, 1], [2, .7], [3, .35]], 5), gas = noise(rate, 260, 60);
    return t => warm(voice(49 + 3 * sin(1 / 24, t)) * 1.3, 1.6) + gas() * (.25 + .2 * sin(1 / 12, t));
  }

  return {
    // TON 618: a huge roar; every eight seconds a shock wave shakes everything
    'ton-618': {
      length: 16, echo: .6, sway: .25,
      make(rate) {
        const choir = howl(rate, [[1, 1], [1.5, .8], [2, .9], [3, .55], [4.02, .35], [6.1, .16]], 4);
        const roar = noise(rate, 420, 60), rubble = noise(rate, 1500, 250);
        return t => {
          const s = since(t, 1, 8), swell = .5 - .5 * Math.cos(TAU * t / 16);
          const hit = shock(s, 120, 29, .75), debris = Math.exp(-s * 1.4) * Math.min(s * 25, 1);
          const growl = .65 + .35 * sin(5.5, t) * sin(.31, t), pull = bell(8 - s, 1.1);      // it swallows the air before the hit
          const ground = warm(sin(36.7, t) + .5 * sin(55.2, t), 2.2) * growl;
          return ground * .75 + choir(55 - 7 * swell) * (.8 + .5 * swell) + roar() * (.35 + debris * 1.6 + pull * .7) * growl
            + warm(hit * 1.6, 2) * 2.4 + rubble() * (.12 + debris * 1.3 + pull * .8);
        };
      }
    },

    // These four have their own song (songs.js)
    'gargantua': { ...Songs.gargantua, bed: abyss },
    'orion-nebula': Songs.nebula,
    'andromeda': Songs.andromeda,
    'milky-way': Songs.milkyway,

    // Sagittarius A*: hot gas buzzing past at different rhythms, and flares
    'sagittarius-a': {
      length: 12, echo: .4, sway: .85,
      make(rate) {
        const wind = [0, 1, 2].map(() => [noise(rate, 5000, 300), resonator(rate, 90), resonator(rate, 160)]);
        const orbits = [[2, .4, 330, 1], [3, 1.3, 240, .9], [1.5, .9, 520, .5]];
        const hole = howl(rate, [[1, 1], [2, .6], [3, .4]], 6), spark = noise(rate, 8000, 2200), fire = noise(rate, 900, 200);
        let crack = 0;
        return t => {
          let sum = hole(73 + 4 * sin(1 / 6, t)) * .8;
          orbits.forEach(([period, at, hz, level], i) => {
            const x = since(t, at, period) / period - .5, close = 1 / (1 + (x * 9) ** 2);
            const [air, low, high] = wind[i], tone = hz * (1 - .36 * Math.tanh(x * 8)), n = air();   // Doppler
            sum += (low(n, tone) * 1.1 + high(n, tone * 2.7) * .6 + n * .22) * close * level * 1.5;
          });
          const f = since(t, 7.5, 12), flare = Math.min(f * 5, 1) * Math.exp(-f * 1.1);
          if (Math.random() < (1 + flare * 90) / rate) crack = 1;
          crack *= 1 - 90 / rate;
          return sum + fire() * flare * 1.5 + spark() * crack * 1.2 + warm(shock(f, 160, 45, 1.6), 2) * 1.2;
        };
      }
    },

    // M87*: a deep howl like the NASA sonifications; the jet charges and fires
    'm87': {
      length: 14, echo: .65, sway: .35,
      make(rate) {
        const deep = howl(rate, [[1, 1], [2, .95], [3, .7], [4, .5], [5, .3], [7, .3], [10, .18]], 3.5);
        const jet = noise(rate, 6000, 500), low = resonator(rate, 120), high = resonator(rate, 260);
        return t => {
          const s = since(t, 5, 14), charge = s > 9 ? ((s - 9) / 5) ** 2 : 0, fire = Math.min(s * 14, 1) * Math.exp(-s * .55);
          const moan = 58 * 2 ** ((2 * sin(1 / 14, t) + sin(2 / 14, t + 1)) / 12), n = jet();
          const pitch = s > 9 ? 240 + 1500 * charge : 420 + 1300 * Math.exp(-s * .9);
          return deep(moan) * 1.35 + (low(n, pitch) * 1.2 + high(n, pitch * 1.9) * .6) * (charge * .8 + fire)
            + n * fire * .45 + warm(shock(s, 150, 38, 1), 2) * fire * 1.7;
        };
      }
    },

    // Crab Pulsar: its real rhythm, one turn every 0.033 s; each pulse hits the magnetosphere and makes it ring
    'crab-pulsar': {
      length: .033045 * 480, echo: .3, sway: .3, exact: true,
      make(rate) {
        const P = .033045, hiss = noise(rate, 9000, 900), snap = noise(rate, 5000, 700);
        const body = [[88, 24, .8], [272, 34, .9], [845, 60, .8], [2100, 140, .5]].map(([hz, w, v]) => [hz, v, resonator(rate, w)]);
        const power = Array.from({ length: 480 }, () => .6 + Math.random() * .5);
        for (const i of [96, 211, 330, 437]) power[i] = 3.4;            // giant pulses
        let boom = 9;
        return t => {
          const turn = t / P, i = Math.floor(turn) % 480, s = turn % 1;
          const pulse = (bell(s - .2, .02) + bell(s - .6, .03) * .4) * power[i];
          boom = power[i] > 2 && s < .25 && boom > 1 ? 0 : boom + 1 / rate;
          // The signal twinkles as it crosses the gas between the stars
          const drift = .72 + .2 * sin(3 / (480 * P), t) + .12 * sin(7 / (480 * P), t);
          const kick = pulse * (.7 + snap() * .9);
          let sum = kick * .5;
          for (const [hz, v, ring] of body) sum += ring(kick, hz) * v * 5;
          return sum * drift + hiss() * .05 + warm(shock(boom, 210, 48, 3), 2) * 1.1;
        };
      }
    },

    // Magnetar: one turn every 7.56 s; electric arcs and the crust breaking. It vibrates at 92.5, 30 and 18 Hz
    'sgr-1806-20': {
      length: 15.12, echo: .45, sway: .5,
      make(rate) {
        const arc = noise(rate, 7000, 1500), rock = noise(rate, 600, 60), groan = howl(rate, [[1, 1], [2.32, .7], [3.87, .45], [6.4, .22]], 7);
        let zap = 0, power = 1, level = 0;
        return t => {
          const spin = since(t, 0, 7.56) / 7.56, face = bell(spin - .5, .2);
          const s = since(t, 3.2, 7.56), big = since(t, 3.2, 15.12) < 7.56 ? 1 : .55;          // one strong tremor and one weaker
          const quake = Math.min(s * 40, 1) * Math.exp(-s * 1.2) * big;
          if (Math.random() < (3 + face * 14 + quake * 120) / rate) { zap = 1; power = .4 + Math.random(); }
          zap *= 1 - 32 / rate;
          level += (zap - level) * .02;
          // High voltage hum: a sawtooth at 92.5 Hz
          const saw = (t * 92.5 % 1) * 2 - 1, buzz = warm(saw + .6 * sin(185, t), 1.8) * (.12 + .28 * face + level * .7);
          const shake = 1 + quake * (.5 * sin(18, t) + .5 * sin(30, t));
          return (buzz + sin(92.5, t) * .3 + groan(61 + 9 * face) * (.35 + quake * 1.5)) * shake
            + arc() * zap * power * (.5 + .5 * Math.sign(sin(92.5, t))) * 1.4
            + rock() * quake * 2.4 + warm(shock(s, 190, 34, 1.3), 2.5) * big * 2;
        };
      }
    }
  };
})();
