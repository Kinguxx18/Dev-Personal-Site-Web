// Celestial bodies. In black holes a negative tilt puts the arch on top. `wide` is [x, y, radius] on a wide screen
export const BODIES = [
  {
    id: 'ton-618', name: 'TON 618', kind: 'Quasar and ultramassive black hole', short: 'Quasar',
    text: 'One of the most massive black holes ever measured. The gas falling into it shines about 140 trillion times brighter than the Sun.',
    facts: [['Mass', 'about 40 billion Suns'], ['Its light left', 'about 10.8 billion years ago'], ['Found in', 'Canes Venatici']],
    scale: 'Its event horizon would reach about 27 times farther than Neptune. An older estimate of its mass, 66 billion Suns, is still widely quoted.',
    sound: 'Sound: imagined, a huge low roar with a shock wave, because it is the most massive.',
    type: 'hole', wide: [.125, .34, .27], tilt: -.30, roll: -.35,
    hot: [.86, .93, 1], cold: [.27, .22, .85], inner: 2.2, outer: 10, doppler: .75, jet: .5, haze: .3, gain: 2.3, spin: 1.1
  },
  {
    id: 'gargantua', name: 'Gargantua', kind: 'Fictional black hole from Interstellar', short: 'Fictional',
    text: 'It only exists in the 2014 film, but physicist Kip Thorne supplied the equations that bent its light. The arch above the shadow is the far side of the disk.',
    facts: [['Mass in the story', '100 million Suns'], ['Spin', 'nearly the maximum'], ['Real?', 'No, it is science fiction']],
    scale: 'The film left out the Doppler effect, so both sides of its disk shine evenly. This version does the same.',
    sound: 'Sound: an original piano and organ piece, inspired by the mood of space films, over the deep rumble of the black hole.',
    type: 'hole', wide: [.385, .34, .33], tilt: -.17, roll: .06,
    hot: [1, .93, .80], cold: [.82, .38, .12], inner: 2.5, outer: 10.2, doppler: .12, jet: 0, haze: .1, gain: 2.3, spin: 1
  },
  {
    id: 'sagittarius-a', name: 'Sagittarius A*', kind: 'Supermassive black hole', short: 'Center of our galaxy',
    text: 'The black hole at the center of the Milky Way. Its gas completes an orbit in minutes, so its picture changed while telescopes were taking it.',
    facts: [['Mass', 'about 4 million Suns'], ['Distance', '27,000 light-years'], ['First image', '2022']],
    scale: 'Its event horizon would fit inside the orbit of Mercury. From Earth it looks as small as a doughnut on the Moon.',
    sound: 'Sound: imagined, hot gas racing around it with the Doppler effect, and sudden flares.',
    type: 'hole', wide: [.89, .33, .22], tilt: -.8, roll: .3,
    hot: [1, .80, .36], cold: [.78, .25, .03], inner: 2, outer: 7, doppler: .5, jet: 0, haze: 1.1, gain: 1.35, spin: 1.7
  },
  {
    id: 'm87', name: 'M87*', kind: 'Supermassive black hole', short: 'First one ever imaged',
    text: 'The first black hole ever photographed. It fires a jet of particles thousands of light-years long, at close to the speed of light.',
    facts: [['Mass', 'about 6.5 billion Suns'], ['Distance', '55 million light-years'], ['First image', '2019']],
    scale: 'It has over a thousand times the mass of Sagittarius A*, and its event horizon would reach about 4 times farther than Neptune.',
    sound: 'Sound: imagined, a deep howl like the NASA sonifications, and its jet charging and firing.',
    type: 'hole', wide: [.11, .77, .21], tilt: -.5, roll: -.7,
    hot: [1, .58, .22], cold: [.72, .10, .03], inner: 2.1, outer: 7.5, doppler: .7, jet: 1.1, haze: .5, gain: 1.7, spin: .8
  },
  {
    id: 'crab-pulsar', name: 'Crab Pulsar', kind: 'Neutron star', short: 'Neutron star',
    text: 'What was left after a star exploded in the year 1054. It packs about the mass of the Sun into a ball the size of a city.',
    facts: [['Spin', '30 turns per second'], ['Distance', '6,500 light-years'], ['Seen exploding', '1054, from China']],
    scale: 'Its beams sweep space like a lighthouse. Here the spin is slowed about 85 times so you can follow it.',
    sound: 'Sound: its real rhythm, about 30 beats per second, like an engine, with occasional giant pulses.',
    type: 'pulsar', wide: [.715, .76, .22], tilt: .42, roll: .3,
    hot: [.75, .88, 1], cold: [.33, .36, 1]
  },
  {
    id: 'sgr-1806-20', name: 'SGR 1806-20', kind: 'Magnetar', short: 'Magnetar',
    text: 'A neutron star with one of the strongest magnetic fields known. On December 27, 2004 its crust cracked, and in a fraction of a second it released more energy than the Sun does in 150,000 years.',
    facts: [['Magnetic field', 'about 1,000 trillion gauss'], ['Distance', 'up to 50,000 light-years'], ['Width', 'about 24 km']],
    scale: 'Its field is about 2,000 trillion times stronger than the one that moves a compass on Earth. The flash bounced off the Moon and disturbed our upper atmosphere.',
    sound: 'Sound: follows its real 7.56 second spin and its measured 92.5, 30 and 18 Hz vibrations, with the crust cracking.',
    type: 'magnetar', wide: [.895, .75, .23], tilt: .35, roll: -.35,
    hot: [.75, 1, .94], cold: [.08, .75, .62]
  },
  {
    id: 'orion-nebula', name: 'Orion Nebula', kind: 'Stellar nursery', short: 'Stellar nursery',
    text: 'A cloud of gas and dust where stars are being born right now. Four young, very hot stars at its heart, the Trapezium, light up the whole cloud.',
    facts: [['Mass', 'about 2,000 Suns'], ['Distance', 'about 1,300 light-years'], ['Width', 'about 25 light-years']],
    scale: 'You can see it without a telescope: it is the blurry middle point in the sword of Orion.',
    sound: 'Sound: an original piece with soft chords and small bells, like stars being born.',
    type: 'nebula', wide: [.295, .77, .25], tilt: .2, roll: .4,
    hot: [1, .85, .9], cold: [.75, .3, .5]
  },
  {
    id: 'andromeda', name: 'Andromeda', kind: 'Spiral galaxy, M31', short: 'Spiral galaxy',
    text: 'The nearest large galaxy to our own. Its blue arms hold young stars, its golden center holds old ones, and the two small smudges beside it, M32 and M110, are galaxies too.',
    facts: [['Stars', 'about 1 trillion'], ['Distance', '2.5 million light-years'], ['Width', 'about 152,000 light-years']],
    scale: 'It looks six times wider than the full Moon in our sky. There is about a 50% chance that it collides with the Milky Way within 10 billion years.',
    sound: 'Sound: an original piece with warm strings and notes that keep circling, like its arms.',
    type: 'galaxy', wide: [.505, .765, .27], tilt: .40, roll: .42,
    hot: [.72, .83, 1], cold: [.4, .5, .95]
  },
  {
    id: 'milky-way', name: 'Milky Way', kind: 'Barred spiral galaxy', short: 'Our home',
    text: 'Our own galaxy. The marker follows the Solar System, which sits in a small branch between two large arms. Sagittarius A* is right in the center.',
    facts: [['Stars', 'at least 100 billion'], ['Width', 'about 100,000 light-years'], ['To the center', '27,000 light-years']],
    scale: 'The Sun takes about 250 million years to go around once. One lap ago, the first dinosaurs had not appeared yet.',
    sound: 'Sound: an original piano and organ piece, calm, like coming back home.',
    type: 'galaxy', wide: [.655, .33, .29], tilt: .95, roll: -.3, bar: 1, sun: [.5, 2.2],
    hot: [.75, .84, 1], cold: [.45, .5, .9]
  }
];

export const SOURCES = [
  ['Gravitational lensing by spinning black holes in astrophysics, and in the movie Interstellar (James, von Tunzelmann, Franklin, Thorne)', 'https://arxiv.org/abs/1502.03808'],
  ['Event Horizon Telescope and ESO: Sagittarius A* and M87*', 'https://www.eso.org/public/news/eso2208/'],
  ['NASA: Cosmic explosion among the brightest in recorded history (SGR 1806-20)', 'https://www.nasa.gov/vision/universe/watchtheskies/swift_nsu_0205.html'],
  ['NASA Hubble: The beating heart of the Crab Nebula', 'https://science.nasa.gov/missions/hubble/hubble-captures-the-beating-heart-of-the-crab-nebula'],
  ['Jodrell Bank: The sounds of pulsars (Crab pulsar timing)', 'https://www.jb.man.ac.uk/pulsar/Education/Sounds/sounds.html'],
  ['Rapid X-ray oscillations in the tail of the SGR 1806-20 hyperflare (magnetar vibrations)', 'https://arxiv.org/abs/astro-ph/0505255'],
  ['NASA Chandra: Black hole sonifications (inspiration for the low wails)', 'https://www.nasa.gov/missions/chandra/new-nasa-black-hole-sonifications-with-a-remix/'],
  ['Wikipedia: TON 618 (mass from Ge et al., 2019)', 'https://en.wikipedia.org/wiki/TON_618'],
  ['NASA Hubble: Messier 31, the Andromeda Galaxy', 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-31/'],
  ['ESA: Hubble and Gaia revisit fate of our galaxy', 'https://www.esa.int/Science_Exploration/Space_Science/Hubble_and_Gaia_revisit_fate_of_our_galaxy'],
  ['Wikipedia: Andromeda Galaxy', 'https://en.wikipedia.org/wiki/Andromeda_Galaxy'],
  ['NASA: The Milky Way Galaxy', 'https://imagine.gsfc.nasa.gov/science/objects/milkyway1.html'],
  ['Wikipedia: Orion Nebula', 'https://en.wikipedia.org/wiki/Orion_Nebula']
];
