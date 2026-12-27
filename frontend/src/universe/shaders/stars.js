import { GLSL_COMMON } from './space.js'

// Pulsar: lighthouse beams, magnetic field and rings of the particle wind
export const FRAG_PULSAR = GLSL_COMMON + `
uniform vec2 uC; uniform float uR, uAlpha; uniform mat3 uM;
void main(){
  vec2 p=(gl_FragCoord.xy-uC)/uR; float d=length(p);
  if(d>1.) discard;
  float fade=smoothstep(1.,.65,d), spin=uT*2.2;
  vec3 ro=uM*vec3(p,-3.), rd=uM*vec3(0.,0.,1.);
  vec3 m=normalize(vec3(.62*cos(spin),1.,.62*sin(spin)));
  vec3 col=vec3(0);
  // Beams: shortest distance between the view ray and the magnetic axis
  float b=dot(rd,m), den=max(1.-b*b,.04), e=dot(m,ro), f=dot(rd,ro);
  float s=(e-b*f)/den, t=(b*e-f)/den;
  float dist=length(ro+rd*t-m*s), as=abs(s), wid=.012+.075*as;
  float beam=exp(-dist*dist/(wid*wid))*exp(-as*1.9)/sqrt(den);
  col+=vec3(.42,.72,1.)*beam*(.75+.35*n3(vec3(as*14.-uT*7.,spin,2.)));
  col+=vec3(1.)*exp(-dist*dist/(wid*wid*.09))*exp(-as*3.)*.7;
  // Dipole magnetic field lines
  vec3 u=normalize(cross(m,vec3(0.,0.,1.))), v=cross(m,u);
  float jit=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5), field=0.;
  for(int i=0;i<30;i++){
    vec3 x=ro+rd*(2.3+(float(i)+jit)/30.*1.4);
    float r=length(x), c=dot(x,m)/r, shell=r/max(1.-c*c,.02);
    float phi=atan(dot(x,v),dot(x,u));
    float band=exp(-pow((shell-.26)/.02,2.))+.8*exp(-pow((shell-.42)/.025,2.))+.55*exp(-pow((shell-.62)/.03,2.));
    field+=band*pow(.5+.5*cos(phi*7.),10.);
  }
  col+=vec3(.42,.38,1.)*field*.13;
  // Expanding rings on the equatorial plane
  float k=-ro.y/(abs(rd.y)<.05?.05:rd.y); vec3 x=ro+rd*k; float rho=length(x.xz), an=atan(x.z,x.x);
  float g=fbm(vec3(cos(an)*2.,sin(an)*2.,rho*7.-uT*.6));
  float wave=pow(.5+.5*sin(rho*34.-uT*2.4+g*5.),3.);
  col+=vec3(.36,.42,1.)*(wave*.5+g*.4)*g*smoothstep(.14,.32,rho)*exp(-rho*2.6)*1.5;
  // Nebula filaments
  float neb=fbm(vec3(p*2.6,uT*.03)), fil=1.-abs(2.*fbm(vec3(p*4.+neb*2.,4.))-1.);
  col+=(vec3(.55,.18,.24)*pow(fil,9.)*.55+vec3(.08,.13,.32)*neb*.7)*smoothstep(.15,.7,d);
  // The star
  float core=smoothstep(.062,.054,d);
  col+=vec3(.55,.75,1.)*(.012/(d*d+.012))*.55;
  col=mix(col,vec3(.9,.96,1.)*(2.6-.35*d/.06*fbm((uM*vec3(p*16.,-.5))*3.)),core);
  col=(1.-exp(-col*1.5))*fade;
  o=vec4(col,max(core,max(col.r,col.b)*.5*fade))*uAlpha;
}`;

// Magnetar: cracked crust and twisted magnetic field arcs
export const FRAG_MAGNETAR = GLSL_COMMON + `
uniform vec2 uC; uniform float uR, uAlpha, uDetail; uniform mat3 uM;
void main(){
  vec2 p=(gl_FragCoord.xy-uC)/uR; float d=length(p);
  if(d>1.) discard;
  const float R=.16;
  float fade=smoothstep(1.,.7,d), spin=uT*.5;
  float quake=pow(.5+.5*sin(uT*.8),6.);            // slow tremor of the crust
  vec3 ro=uM*vec3(p,-3.), rd=uM*vec3(0.,0.,1.);
  vec3 col=vec3(0); float core=smoothstep(R,R-.006,d);
  float jit=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5), field=0., haze=0.;
  float stop=d<R?3.-sqrt(R*R-d*d):4.;
  float n=uDetail>90.?64.:36., dt=2./n;
  for(float i=0.;i<n;i++){
    float t=2.+(i+jit)*dt; if(t>stop) break;
    vec3 x=ro+rd*t;
    float r=length(x), c=x.y/r, shell=r/max(1.-c*c,.02);
    float phi=atan(x.z,x.x)+spin+c*1.1;             // the field is twisted
    float wob=n3(x*5.+uT*.3)*.05;
    float s1=(shell-.36-wob)/.022, s2=(shell-.54-wob)/.028, s3=(shell-.76-wob)/.036;
    float tube=pow(.5+.5*cos(phi*7.),18.);
    float flow=.55+.9*n3(vec3(c*7.-uT*1.6,shell*9.,phi));
    field+=(exp(-s1*s1)*1.3+exp(-s2*s2)+.7*exp(-s3*s3))*tube*flow*dt;
    haze+=exp(-r*4.6)*dt;
  }
  col+=mix(vec3(.10,.95,.72),vec3(.55,1.,.95),min(field*4.,1.))*field*(3.6+quake*2.);
  col+=vec3(.06,.55,.50)*haze*.8;
  if(d<R){
    float z=sqrt(1.-d*d/(R*R)); vec3 q=uM*vec3(p/R,-z);
    float cs=cos(spin), sn=sin(spin); q=vec3(cs*q.x-sn*q.z,q.y,sn*q.x+cs*q.z);
    float w=fbm(q*3.), crack=1.-abs(2.*fbm(q*4.+w*2.)-1.), fine=1.-abs(2.*fbm(q*9.+w)-1.);
    vec3 s=mix(vec3(.05,.16,.19),vec3(.22,.50,.52),fbm(q*7.))*(.35+.75*z);
    s+=vec3(.35,1.,.85)*(pow(crack,14.)*(1.3+quake*2.)+pow(fine,18.)*.7);
    s+=vec3(.5,1.,.92)*smoothstep(.72,1.,abs(q.y))*1.5+vec3(.2,.9,.8)*pow(1.-z,2.5)*1.2;
    col=mix(col,s+col,core);
  }
  col+=vec3(.25,1.,.85)*exp(-max(d-R,0.)*26.)*(.3+quake*.4)*(1.-core);
  col=(1.-exp(-col*1.4))*fade;
  o=vec4(col,max(core,max(col.g,col.b)*.5*fade))*uAlpha;
}`;

// Nebula: a cloud of gas with volume, lit by four young stars
export const FRAG_NEBULA = GLSL_COMMON + `
uniform vec2 uC; uniform float uR, uAlpha, uDetail; uniform mat3 uM;
float cloud(vec3 x){
  vec3 q=x*2.1+vec3(0.,uT*.012,0.);
  float w=n3(q*1.3+5.);
  float f=fbm(q+w*1.3); return f+(1.-abs(2.*n3(q*3.4+w*3.)-1.)-.5)*.16;
}
void main(){
  vec2 p=(gl_FragCoord.xy-uC)/uR; float d=length(p);
  if(d>1.) discard;
  vec3 ro=uM*vec3(p,-1.), rd=uM*vec3(0.,0.,1.), col=vec3(0);
  float n=uDetail>90.?34.:18., dt=2./n, light=1.;
  float jit=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5);
  for(float i=0.;i<n;i++){
    vec3 x=ro+rd*(i+jit)*dt; float r=length(x*vec3(.95,1.15,1.));
    if(r>1.) continue;
    float c=cloud(x);
    float hole=smoothstep(.02,.42,length(x-vec3(.06,.05,-.25)))*smoothstep(.0,.34,r);
    float den=smoothstep(.31+r*.2,.70,c)*smoothstep(1.,.45,r)*(.25+hole);
    float lit=1./(.26+r*r*2.4);
    vec3 e=mix(vec3(.24,.62,.72),vec3(.95,.27,.38),smoothstep(.08,.46,r));
    e=mix(e,vec3(.42,.20,.62),smoothstep(.45,.9,r));
    e+=vec3(1.,.62,.35)*pow(max(1.-abs(2.*c-1.15),0.),8.)*.28;
    col+=light*e*den*lit*dt*1.9;
    light*=exp(-den*dt*(3.2+5.*smoothstep(.62,.8,c)));
  }
  col+=vec3(.30,.42,.60)*exp(-d*d*16.)*.4;
  // The Trapezium: four stars that light the whole cloud
  mat3 inv=transpose(uM);
  for(int i=0;i<4;i++){
    vec3 s=vec3(i==0?-.045:i==1?.05:i==2?.012:-.01, i==0?.012:i==1?.03:i==2?-.045:.06, i<2?.02:-.03);
    vec2 q=p-(inv*s).xy; float m=i==2?1.5:.8, l=length(q);
    col+=vec3(.78,.87,1.)*m*(.00005/(l*l+.00006)+exp(-l*34.)*.12);
    col+=vec3(.7,.82,1.)*m*.5*(exp(-abs(q.x)*420.-abs(q.y)*22.)+exp(-abs(q.y)*420.-abs(q.x)*22.));
  }
  float fade=smoothstep(1.,.6,d), top=max(col.r,max(col.g,col.b))+1e-4;
  col=mix(1.-exp(-col*1.25),col/top*(1.-exp(-top*1.25)),.6)*fade;   // keeps the color in the brightest areas
  o=vec4(col,(1.-light)*fade)*uAlpha;
}`;
