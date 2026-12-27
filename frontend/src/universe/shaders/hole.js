import { GLSL_COMMON } from './space.js'

// Black hole: each pixel follows a light ray bent by gravity.
// Length unit: the Schwarzschild radius (rs = 1).
export const FRAG_HOLE = GLSL_COMMON + `
uniform vec2 uC; uniform float uR, uAlpha;
uniform mat3 uM;
uniform vec3 uHot, uCold;
uniform float uIn, uOut, uDoppler, uJet, uHaze, uGain, uSpin, uDetail;
const float D=30., W=12., CYCLE=9.;

float gas(float a, float r, float seed){
  vec3 q=vec3(cos(a)*2.6,sin(a)*2.6,r*3.4+seed);
  float v=n3(q)*.45+n3(q*vec3(2.1,2.1,2.6))*.3+n3(q*vec3(4.3,4.3,6.))*.25;
  return smoothstep(.22,.8,v);
}
// Inner gas turns faster; two crossed phases keep the pattern from winding up
float swirl(float a, float r){
  float w=uSpin*2.6*pow(r,-1.5), d=0.;
  for(int k=0;k<2;k++){
    float ph=fract(uT/CYCLE+float(k)*.5);
    d+=(1.-abs(2.*ph-1.))*gas(a-w*(ph-.5)*CYCLE-w*float(k)*3.,r,float(k)*17.);
  }
  return d;
}
// Spiral arms and hot clumps: they make the spin of the disk visible
float arms(float a, float r){
  float wave=.5+.5*cos(2.*a+5.*log(r)-uT*uSpin*1.5), hot=0.;
  for(int k=0;k<3;k++){
    float rk=uIn+.7+float(k)*1.5, w=uSpin*3.4*pow(rk,-1.5);
    float lag=fract((w*uT+float(k)*2.4-a)/6.28319);      // 0 at the head, grows towards the tail
    hot+=exp(-pow((r-rk)/.42,2.))*exp(-lag*7.)*smoothstep(0.,.03,lag);
  }
  return .42+.7*wave*wave+hot*2.;
}
vec4 disk(vec3 q, vec3 v){
  float r=length(q.xz);
  if(r<uIn||r>uOut) return vec4(0);
  float a=atan(q.z,q.x), d=swirl(a,r), arm=arms(a,r);
  float edge=smoothstep(uIn,uIn+.35,r)*smoothstep(uOut,uOut*.62,r);
  float heat=pow(uIn/r,.9);
  // Doppler effect: the approaching side is brighter and bluer
  float beta=min(sqrt(.5/max(r-1.,.3)),.62);
  float mu=dot(vec3(-sin(a),0.,cos(a)),-normalize(v));
  float g=mix(1.,sqrt(1.-beta*beta)/(1.-beta*mu),uDoppler);
  vec3 c=mix(uCold,uHot,clamp(heat*g*1.05-.12,0.,1.));
  c=mix(c,c*vec3(.8,.95,1.35),clamp((g-1.)*.9,0.,.6));
  float lum=uGain*pow(heat,1.7)*pow(g,3.)*(.18+1.25*d)*arm;
  return vec4(c*lum,1.)*edge*mix(.35,1.,d);
}
// Halo: the warped sky and a veil of gas, both dragged around by the hole.
// The spin is zero at the edge, so it blends with the still sky outside
vec3 halo(vec2 q, float pr){
  float w=uSpin*.8*smoothstep(.98,.3,pr), a=atan(q.y,q.x), around=atan(gl_FragCoord.y-uC.y,gl_FragCoord.x-uC.x);
  vec3 c=vec3(0);
  for(int k=0;k<2;k++){
    float ph=fract(uT/CYCLE+float(k)*.5), mixing=1.-abs(2.*ph-1.), ang=w*(ph-.5)*CYCLE;
    vec2 s=length(q)*vec2(cos(a-ang),sin(a-ang));
    c+=mixing*sky((uC+s*uR)/uRes);
    float b=around-ang;
    float veil=n3(vec3(cos(b)*2.2,sin(b)*2.2,pr*7.+float(k)*9.))*.6+n3(vec3(cos(b)*5.,sin(b)*5.,pr*15.+float(k)*5.))*.4;
    c+=mixing*pow(smoothstep(.38,.9,veil),1.5)*smoothstep(.97,.62,pr)*mix(vec3(.10,.11,.26),uCold,.2)*1.05*uMask;
  }
  return c;
}
void main(){
  vec2 p=(gl_FragCoord.xy-uC)/uR;
  float pr=length(p);
  if(pr>1.) discard;
  vec3 pos=uM*vec3(0.,0.,-D), vel=uM*normalize(vec3(p*W/D,1.));
  pos+=vel*(D-13.);
  vec3 L=cross(pos,vel); float h2=dot(L,L);
  vec3 col=vec3(0); float acc=0., order=1., near=99.; bool caught=false;
  float jitter=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5);
  int steps=int(uDetail);
  float k=uDetail>90.?.095:.15;
  for(int i=0;i<steps;i++){
    float r=length(pos); near=min(near,r);
    if(r<1.02){ caught=true; break; }
    if((r>14.&&dot(pos,vel)>0.)||acc>.98) break;
    float dt=clamp(r*k,.04,1.1); if(i==0) dt*=jitter;
    vec3 old=pos;
    vel+=-1.5*h2*pos/pow(r,5.)*dt;
    pos+=vel*dt;
    if(old.y*pos.y<0.){
      vec4 s=disk(mix(old,pos,old.y/(old.y-pos.y)),vel);
      // Repeated images next to the shadow are extremely thin: dim them so they do not flicker
      s*=order; if(near<1.75) order=smoothstep(1.5,1.75,near)*.5;
      col+=(1.-acc)*s.rgb; acc+=(1.-acc)*s.a*.92;
    }
    float rho=length(pos.xz), y=abs(pos.y);
    // Dust haze around the disk
    float fog=exp(-y*3.2/(.35+uHaze))*smoothstep(uOut*1.25,uIn,rho)*smoothstep(1.2,2.6,r);
    col+=(1.-acc)*mix(uCold,uHot,.35)*fog*dt*(.02+uHaze*.11);
    if(uJet>0.&&y>.8){
      float w=.16+y*.07, j=exp(-rho*rho/(w*w))*smoothstep(12.,5.,y)*smoothstep(.8,1.8,y)*2.2*exp(-y*.24);
      float side=pos.y>0.?1.:.22;
      float knots=.45+1.1*n3(vec3(pos.xz*2.,y*1.3-uT*2.4));
      col+=(1.-acc)*vec3(.45,.62,1.)*j*side*knots*dt*uJet;
    }
  }
  vec2 base=gl_FragCoord.xy/uRes;
  vec3 back=vec3(0);
  if(!caught){
    // Final direction of the ray: this is what warps the background stars
    vec3 d=transpose(uM)*vel;
    vec2 q=d.z>.12?d.xy/d.z*(D/W):d.xy*9.;
    back=halo(mix(p,q,.65*smoothstep(1.,.5,pr)),pr)*(1.-acc)*smoothstep(1.5,1.9,near);
  }
  float edge=smoothstep(1.,.86,pr);
  vec3 light=(1.-exp(-col*1.5))*edge;
  float a=max(caught?1.:acc,smoothstep(.98,.7,pr))*edge;
  o=vec4(light+back*a,a)*uAlpha;
}`;
