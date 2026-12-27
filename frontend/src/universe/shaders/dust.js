// Stardust and sparks: positions come only from the particle number and the time
export const VERT_DUST = `#version 300 es
precision highp float;
uniform vec2 uRes, uC; uniform float uR, uT, uBurst, uAlpha, uIn, uHaze, uPx;
uniform mat3 uM; uniform int uKind; uniform vec3 uHot, uCold;
out vec4 vCol; out vec2 vDir; out float vLen;
const float D=30., W=12.;
float h(float n){ return fract(sin(n*78.233)*43758.5453); }
vec3 path(float L, float id, bool spark){
  float a=h(id+.1)*6.2832, b=h(id+.2), c=h(id+.3), r, y;
  if(uKind==0){
    if(spark){ r=uIn+.3+sin(L*3.1416)*(1.+c*5.5); a+=L*2.6; y=sin(L*3.1416)*(b-.5)*5.; }
    else { r=mix(11.8,1.35,pow(L,1.5)); a+=3.*L+8.*pow(L,4.); y=(b-.5)*r*(.22+uHaze*.5)*(1.-L*L); }
  } else if(uKind==2){
    if(spark){ r=.9+L*10.; a+=L*.7; y=(b-.5)*r*.5; }
    else { r=1.6+L*9.5; a+=L*2.5; y=(b-.5)*r*.16; }
  } else if(uKind==3){
    // Particles that follow the magnetic field lines
    float th=.35+L*2.44, shell=(spark?4.+floor(c*3.)*3.2:4.+c*7.5), s=sin(th);
    r=max(shell*s*s,1.9); y=cos(th)*r; r*=s; a+=cos(th)*1.1-uT*.5;
  } else if(uKind==5){
    // Orbiting stars: the inner ones go around sooner
    r=1.+pow(c,.7)*9.6; y=(b-.5)*(spark?1.6:.7)*(1.+2.*exp(-r*.6)); a-=(L-.5)*(spark?9.:5.)/(r*.35+.6);
  } else {
    float lat=asin(b*2.-1.); r=2.+c*8.5; a+=L*.5;
    return vec3(cos(a)*cos(lat),sin(lat)+(L-.5)*.12,sin(a)*cos(lat))*r;
  }
  return vec3(cos(a)*r,y,sin(a)*r);
}
vec3 project(vec3 w){
  vec3 v=transpose(uM)*w;
  vec2 q=v.xy;
  if(uKind==0&&v.z>0.){
    // Light from what passes behind goes around the shadow
    float b=max(length(q),.001), E=2.*v.z*D/(D+v.z);
    q*=.5*(b+sqrt(b*b+4.*E))/b;
  }
  return vec3(q/(D+v.z)*(D/W),v.z);
}
void main(){
  float id=float(gl_VertexID)+1.;
  bool spark=gl_VertexID%5==0;
  float speed=spark?.22+.4*h(id+.6):.035+.05*h(id+.6);
  float L=fract(h(id+.7)+uT*speed), size=h(id+.8);
  float push=1.+uBurst*size*1.6;
  vec3 q=project(path(L,id,spark)*push), q0=project(path(max(L-speed*(spark?.075:.05),0.),id,spark)*push);
  vec2 dir=(q.xy-q0.xy)*uR;
  float len=min(length(dir),42.*uPx), wide=(spark?1.1:.8+size*size*1.5)*uPx;
  vDir=len>.01?normalize(dir):vec2(1.,0.);
  gl_PointSize=len+wide*4.;
  vLen=len/gl_PointSize;
  float body=uKind==0?.225:uKind==2?.055:uKind==3?.16:0., rad=length(q.xy);
  float hide=q.z>0.?smoothstep(body*1.02,body*1.18+.001,rad):1.;
  float life=smoothstep(0.,.12,L)*smoothstep(1.,spark?.4:.93,L)*smoothstep(1.35,.75,rad);
  vec3 c=spark?mix(uHot,vec3(1.),.45)*1.15:mix(uCold,uHot,L*L*.8+size*.2)*(.35+.4*size);
  if(uKind==5) c=mix(vec3(1.,.84,.62),uHot,smoothstep(.1,.5,rad))*(.12+.55*size*size)*(spark?1.5:1.);
  if(uKind==4) c=mix(uCold,uHot,size)*(.25+.5*h(id+.2));
  if(uKind==0&&rad<body) c*=.3;
  vCol=vec4(c*life*hide*uAlpha*(1.+uBurst*.5),wide*2./gl_PointSize);
  gl_Position=vec4((uC+q.xy*uR)/uRes*2.-1.,0.,1.);
}`;
export const FRAG_DUST = `#version 300 es
precision highp float; in vec4 vCol; in vec2 vDir; in float vLen; out vec4 o;
void main(){
  vec2 p=gl_PointCoord-.5; p.y=-p.y;
  float x=dot(p,vDir), y=dot(p,vec2(-vDir.y,vDir.x));
  float dx=max(abs(x)-vLen*.5,0.), d2=(dx*dx+y*y)/(vCol.a*vCol.a*.35);
  float tail=mix(1.,smoothstep(-.5,.5,x),step(.2,vLen));
  o=vec4(vCol.rgb*exp(-d2)*tail,0.);
}`;
