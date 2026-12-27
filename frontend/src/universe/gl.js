// Minimal WebGL2 helpers
export const VERT_FULL = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position = vec4(p*2.-1.,0.,1.); }`;

export function createGL(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return null;

  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };

  const program = (vert, frag) => {
    const id = gl.createProgram();
    gl.attachShader(id, compile(gl.VERTEX_SHADER, vert));
    gl.attachShader(id, compile(gl.FRAGMENT_SHADER, frag));
    gl.linkProgram(id);
    if (!gl.getProgramParameter(id, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(id));
    const locs = {};
    const n = gl.getProgramParameter(id, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const u = gl.getActiveUniform(id, i);
      locs[u.name] = [gl.getUniformLocation(id, u.name), u.type];
    }
    return { id, locs };
  };

  // Activates a program and sends the uniforms it uses; ignores the rest
  const use = (prog, values) => {
    gl.useProgram(prog.id);
    for (const name in values) {
      if (!prog.locs[name]) continue;
      const [loc, type] = prog.locs[name], v = values[name];
      if (type === gl.FLOAT) gl.uniform1f(loc, v);
      else if (type === gl.FLOAT_VEC2) gl.uniform2fv(loc, v);
      else if (type === gl.FLOAT_VEC3) gl.uniform3fv(loc, v);
      else if (type === gl.FLOAT_MAT3) gl.uniformMatrix3fv(loc, false, v);
      else gl.uniform1i(loc, v);
    }
  };

  const texture = (w, h, data, wrap) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    return t;
  };

  const target = (w, h) => {
    w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h));
    const tex = texture(w, h, null, gl.MIRRORED_REPEAT);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { fbo, tex, w, h };
  };

  const free = t => { if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo); } };

  // Noise texture: channel R is a shifted G, so 3D noise takes a single lookup
  const noise = () => {
    const N = 256, g = new Uint8Array(N * N), out = new Uint8Array(N * N * 4);
    let seed = 7;
    for (let i = 0; i < g.length; i++) { seed = (seed * 16807) % 2147483647; g[i] = seed >> 8; }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = (y * N + x) * 4;
      out[i] = g[((y + 239) % N) * N + (x + 37) % N];
      out[i + 1] = g[y * N + x];
      out[i + 3] = 255;
    }
    return texture(N, N, out, gl.REPEAT);
  };

  return { gl, program, use, target, free, noise };
}
