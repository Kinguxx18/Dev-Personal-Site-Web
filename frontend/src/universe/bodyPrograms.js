import { VERT_FULL } from './gl.js'
import { Scene } from './scene.js'
import { FRAG_DUST, VERT_DUST } from './shaders/dust.js'
import { FRAG_GALAXY } from './shaders/galaxy.js'
import { FRAG_HOLE } from './shaders/hole.js'
import { FRAG_MAGNETAR, FRAG_NEBULA, FRAG_PULSAR } from './shaders/stars.js'

// Kept apart from scene.js so the other pages do not download the bodies
Scene.extend({
  dust: [VERT_DUST, FRAG_DUST],
  hole: [VERT_FULL, FRAG_HOLE],
  pulsar: [VERT_FULL, FRAG_PULSAR],
  magnetar: [VERT_FULL, FRAG_MAGNETAR],
  nebula: [VERT_FULL, FRAG_NEBULA],
  galaxy: [VERT_FULL, FRAG_GALAXY]
});
