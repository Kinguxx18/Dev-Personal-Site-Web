// On the portfolio pages (uMask = 0) the stars only cover one horizontal half of the
// content. uArea = [sharp edge, fading edge, length of the fade]
export const GLSL_MASK = `float half_mask(vec2 uv){
  float dir=sign(uArea.x-uArea.y);
  float area=step(0.,(uArea.x-uv.y)*dir)*smoothstep(0.,uArea.z,(uv.y-uArea.y)*dir);
  return mix(area,1.,uMask);
}`;

// Shared functions: noise and sky
export const GLSL_COMMON = `#version 300 es
precision highp float;
uniform sampler2D uNoise, uSky;
uniform vec2 uRes;
uniform float uT, uMask;
uniform vec3 uArea;
out vec4 o;
float n3(vec3 x){
  vec3 p=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  vec2 uv=p.xy+vec2(37.,239.)*p.z+f.xy;
  vec2 rg=textureLod(uNoise,(uv+.5)/256.,0.).yx;
  return mix(rg.x,rg.y,f.z);
}
float fbm(vec3 p){ return n3(p)*.5+n3(p*2.03+7.1)*.27+n3(p*4.1+3.7)*.15+n3(p*8.3+1.3)*.08; }
${GLSL_MASK}
vec3 sky(vec2 uv){
  return mix(vec3(.043,.071,.125), texture(uSky,uv).rgb, half_mask(uv));
}`;

// Sky: drawn only once, into a texture
export const FRAG_SKY = GLSL_COMMON + `
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
vec3 stars(vec2 px, float cell, float prob, float size){
  vec2 id=floor(px/cell), f=px-(id+.5)*cell;
  float a=h(id), b=h(id+7.7), c=h(id+3.1);
  if(a>prob) return vec3(0);
  f-=(vec2(b,c)-.5)*cell*.7;
  float d=length(f), m=pow(h(id+9.3),5.);
  float s=size*(.6+m);
  vec3 tint=mix(vec3(1.,.72,.5),vec3(.62,.75,1.),smoothstep(.15,.7,c));
  return mix(vec3(1),tint,.65)*(.22+m*1.5)*(exp(-d*d/(s*s))+.07*m*exp(-d/(s*2.6)));
}
void main(){
  vec2 px=gl_FragCoord.xy, q=(px-.5*uRes)/min(uRes.x,uRes.y);
  float k=max(1.,min(uRes.x,uRes.y)/900.);
  float ax=q.x*.42+q.y*.9, warp=fbm(vec3(q*2.,3.))-.5;
  float band=exp(-pow(ax+warp*.45-.05,2.)*7.);
  float cloud=fbm(vec3(q*2.6+warp,9.)), dust=fbm(vec3(q*5.+warp*2.,21.));
  vec3 c=vec3(.006,.008,.018);
  c+=band*pow(cloud,2.)*vec3(.30,.24,.42)*1.1;
  c+=pow(max(fbm(vec3(q*1.7+4.,30.))-.42,0.),1.3)*vec3(.10,.20,.42);
  c+=band*pow(max(dust-.4,0.),1.4)*vec3(.55,.28,.30);
  c*=1.-band*.75*smoothstep(.48,.66,dust);
  c+=stars(px,9.*k,.10+band*.3,.55*k)*.45;
  c+=stars(px+31.,26.*k,.28,.75*k);
  c+=stars(px+77.,110.*k,.32,1.25*k)*1.4;
  o=vec4(c,1.);
}`;

export const FRAG_BG = GLSL_COMMON + `void main(){ o=vec4(sky(gl_FragCoord.xy/uRes),1.); }`;

// Nearby stars in 3D: points at rest, lines while traveling
export const VERT_TRAVEL = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uTravel, uWarp, uT;
out float vA;
float h(float n){ return fract(sin(n*12.9898)*43758.5453); }
void main(){
  float id=float(gl_VertexID/2), tail=float(gl_VertexID&1);
  float z=fract(h(id)-uTravel);
  float z2=max(z+tail*(.0015+uWarp*.13),.02);
  vec2 p=(vec2(h(id+500.),h(id+900.))*2.-1.)*.55/max(z2,.02);
  p.x*=min(uRes.y/uRes.x,1.)*1.6;
  float tw=.65+.35*sin(uT*(1.+h(id+3.)*2.)+id);
  vA=smoothstep(1.,.6,z)*smoothstep(.02,.12,z)*(tail>0.?1.-uWarp*.9:1.)*mix(.6*tw,1.,uWarp);
  gl_Position=vec4(p,0.,1.);
}`;
export const FRAG_TRAVEL = `#version 300 es
precision highp float; in float vA; out vec4 o;
uniform vec2 uRes; uniform vec3 uArea; uniform float uMask;
${GLSL_MASK}
void main(){ o=vec4(vec3(.82,.86,1.)*vA*half_mask(gl_FragCoord.xy/uRes),0.); }`;

export const FRAG_BLUR = `#version 300 es
precision highp float; uniform sampler2D uTex; uniform vec2 uRes, uDir; uniform float uCut; out vec4 o;
vec3 s(vec2 uv){ vec3 c=texture(uTex,uv).rgb; return c*smoothstep(uCut,uCut+.35,max(c.r,max(c.g,c.b))+.001); }
void main(){
  vec2 uv=gl_FragCoord.xy/uRes, d=uDir/uRes;
  vec3 c=s(uv)*.227;
  c+=(s(uv+d*1.385)+s(uv-d*1.385))*.316;
  c+=(s(uv+d*3.231)+s(uv-d*3.231))*.0703;
  o=vec4(c,1.);
}`;

// Final image: glow, travel trail, vignette and grain
export const FRAG_FINAL = `#version 300 es
precision highp float;
uniform sampler2D uTex, uGlow, uWide; uniform vec2 uRes, uC; uniform float uWarp, uDark, uT, uMask, uBoom; out vec4 o;
float h(float n){ return fract(sin(n*78.233)*43758.5453); }
// Golden explosion: central flash, wave and sparks flying out
vec3 boom(vec2 q, float t){
  float d=length(q), a=atan(q.y,q.x), fade=pow(1.-t,2.), rise=smoothstep(0.,.07,t);
  float wave=pow(t,.6)*1.25;
  vec3 c=vec3(1.,.72,.26)*exp(-d*d/(.012+.22*t))*fade;
  c+=vec3(1.,.9,.6)*exp(-d*d/(.004+.03*t))*fade*.8;
  c+=vec3(1.,.62,.18)*exp(-pow((d-wave)/(.02+.09*t),2.))*fade*.5;
  for(float k=0.;k<3.;k++){
    float n=46.+k*24., s=(a/6.28319+.5)*n+k*.37, id=floor(s)+k*200.;
    float far=(.35+h(id)*1.1)*pow(t,.55), across=(fract(s)-.5-(h(id+.5)-.5)*.6)*6.28319/n*d;
    float along=(far-d)/(.03+.12*(1.-t));
    float line=exp(-pow(across/.0022,2.))*step(0.,along)*exp(-along*2.5);
    c+=vec3(1.,.82,.45)*line*pow(1.-t,1.4)*h(id+.9)*step(.4,h(id+.2));
  }
  return c*rise;
}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes, c=uC/uRes;
  vec2 q=(gl_FragCoord.xy-uC)/min(uRes.x,uRes.y);
  if(uBoom>0.){
    // The wave pushes the image a little as it passes
    float d=length(q), w=pow(uBoom,.6)*1.25;
    uv-=q/max(d,.001)*exp(-pow((d-w)/.09,2.))*.03*(1.-uBoom);
  }
  vec3 col=texture(uTex,uv).rgb;
  if(uWarp>.01){
    vec3 sum=col;
    float j=fract(sin(dot(gl_FragCoord.xy,vec2(39.3,11.1)))*24634.6);
    for(int i=1;i<12;i++) sum+=texture(uTex,mix(uv,c,(float(i)-j)/12.*uWarp*.3)).rgb;
    col=mix(col,sum/12.*1.25,min(uWarp*2.,1.));
  }
  col+=texture(uGlow,uv).rgb*.45+texture(uWide,uv).rgb*.6;
  vec2 v=uv-.5;
  col*=1.-dot(v,v)*.7*uMask;
  col*=1.-uDark;
  if(uBoom>0.) col+=boom(q,uBoom)*(1.-col*.6);
  col+=(fract(sin(dot(gl_FragCoord.xy+fract(uT)*61.,vec2(12.9898,78.233)))*43758.5453)-.5)/160.;
  o=vec4(col,1.);
}`;
