import { GLSL_COMMON } from './space.js'

// Spiral galaxy: a disk with volume, arms, dark dust, young clusters and neighbor galaxies.
// uBar = 0 draws Andromeda; uBar = 1, the Milky Way with its central bar and four arms
export const FRAG_GALAXY = GLSL_COMMON + `
uniform vec2 uC; uniform float uR, uAlpha, uDetail, uBar; uniform mat3 uM;
const float THICK=.05;
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
vec2 turn(vec2 v, float a){ float c=cos(a), s=sin(a); return vec2(c*v.x-s*v.y,s*v.x+c*v.y); }

// Clumps that turn faster near the center: two layers take turns so they never tangle
float clumps(vec3 x, float r){
  float w=.05/(r+.16), a=fract(uT/24.), b=fract(uT/24.+.5);
  vec2 p=turn(x.xz,w*(a-.5)*24.), q=turn(x.xz,w*(b-.5)*24.);
  return mix(fbm(vec3(q*9.,x.y*9.+4.)),fbm(vec3(p*9.,x.y*9.)),1.-abs(a*2.-1.));
}

// Single stars of the disk, visible up close
float grains(vec2 p, float cell, float prob){
  vec2 id=floor(p/cell), f=p/cell-id-.5;
  float a=h2(id); if(a>prob) return 0.;
  f-=(vec2(h2(id+3.3),h2(id+8.1))-.5)*.6;
  return exp(-dot(f,f)*60.)*(.4+h2(id+5.7))*(.7+.3*sin(uT*(1.+a*20.)+a*90.));
}

// Satellite galaxy: an oval smudge of old stars
float satellite(vec2 q, float ang, vec2 size){ q=turn(q,ang)/size; return exp(-length(q)*2.6); }

void main(){
  vec2 p=(gl_FragCoord.xy-uC)/uR; float d=length(p);
  if(d>1.) discard;
  vec3 ro=uM*vec3(p,-1.), rd=uM*vec3(0.,0.,1.), col=vec3(0); float light=1.;
  // Part of the ray inside the disk
  float ry=abs(rd.y)<.02?.02*(rd.y<0.?-1.:1.):rd.y;
  float t0=(-THICK*2.-ro.y)/ry, t1=(THICK*2.-ro.y)/ry;
  float ta=max(min(t0,t1),0.), tb=min(max(t0,t1),2.);
  float n=uDetail>90.?26.:13., dt=max(tb-ta,0.)/n;
  float jit=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5);
  if(tb>ta) for(float i=0.;i<n;i++){
    vec3 x=ro+rd*(ta+(i+jit)*dt);
    float r=length(x.xz); if(r>.95) continue;
    float a=atan(x.z,x.x)+uT*.035;
    float warp=n3(vec3(x.xz*3.,8.))-.5, c=clumps(x,r);
    float ph=uBar>.5?4.*a-11.*log(r+.05)+warp*3.2:2.*a-9.*log(r+.05)+warp*2.6;
    float arm=pow(.5+.5*cos(ph),2.2), lane=pow(.5+.5*cos(ph-1.15),5.);
    float ring=exp(-pow((r-.52)/.09,2.))*(1.-uBar);
    vec2 g=turn(x.xz,uT*.035+.5);
    float bar=uBar*exp(-pow(length(g/vec2(.25,.085)),2.));
    float edge=smoothstep(.93,.55,r), slab=exp(-pow(x.y/THICK,2.)*2.2), thin=exp(-pow(x.y/THICK,2.)*9.);
    float old=exp(-r*6.5)*mix(1.25,.7,uBar), young=(arm*1.25+ring*.5)*smoothstep(.10,.34,r)*exp(-r*1.3);
    float knots=smoothstep(.50,.74,c);
    vec3 e=vec3(1.,.80,.56)*old*(.75+.5*c)+vec3(1.,.76,.50)*bar*(.35+.6*c)+vec3(.46,.62,1.)*young*(.25+1.9*knots+.6*c);
    e+=vec3(1.,.30,.46)*pow(knots,3.)*arm*smoothstep(.2,.45,r)*1.5;       // clouds where stars are born
    e+=vec3(.55,.52,.62)*exp(-r*3.2)*.16;
    float dusty=(lane*1.9+ring*.6)*smoothstep(.05,.18,r)*smoothstep(.34,.60,c+lane*.14);
    float k=dt/THICK*pow(abs(ry),.6);
    col+=light*e*slab*edge*k*.36;
    light*=exp(-dusty*thin*edge*k*1.5);
  }
  // Golden bulge and core; dust on the near side covers it a little
  mat3 inv=transpose(uM);
  vec3 up=inv*vec3(0.,1.,0.);
  vec2 ax=normalize(up.xy+vec2(1e-4)), b=vec2(dot(p,vec2(ax.y,-ax.x)),dot(p,ax)/mix(.62,1.,abs(up.z)));
  float br=length(b);
  col+=(vec3(1.,.82,.58)*exp(-br*mix(11.,15.,uBar))*mix(.75,.45,uBar)+vec3(1.,.93,.80)*.0005/(br*br+.0009))*mix(light,1.,.3);
  col+=vec3(.62,.55,.66)*exp(-br*4.2)*.07;
  // Single stars over the plane of the disk
  vec3 m=ro-rd*(ro.y/ry); float mr=length(m.xz);
  if(mr<.95&&uDetail>90.){
    vec2 g=turn(m.xz,uT*.035);
    float s=grains(g,.011,.34)*.55+grains(g+3.,.026,.22);
    col+=mix(vec3(1.,.86,.68),vec3(.72,.83,1.),smoothstep(.15,.5,mr))*s*smoothstep(.93,.4,mr)*(.35+.65*light)*.8;
  }
  // Its neighbors M32 and M110
  if(uBar<.5){
  vec2 s1=(inv*vec3(.30,.07,-.36)).xy, s2=(inv*vec3(-.46,-.16,.52)).xy;
  col+=vec3(1.,.86,.66)*(satellite(p-s1,.3,vec2(.052,.043))*1.1+satellite(p-s2,.9,vec2(.125,.066))*.6);
  }
  float fade=smoothstep(1.,.8,d);
  float top=max(col.r,max(col.g,col.b))+1e-4;
  col=mix(1.-exp(-col*1.3),col/top*(1.-exp(-top*1.3)),.6)*fade;   // keeps the color in the brightest areas
  o=vec4(col,clamp(max(1.-light,max(col.r,col.b)*.8),0.,1.)*fade)*uAlpha;
}`;
