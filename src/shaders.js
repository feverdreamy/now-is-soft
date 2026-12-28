// Every pixel looks up its own hour of the day. That is the whole trick.
const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
#define PI 3.14159265
`;
const TIME = `
uniform sampler2D uSheet; uniform float uBase;
float sheet(vec2 xz){
  vec2 u=(xz/25.6+.5)*128.-.5; vec2 i=floor(u),f=u-i;
  vec2 w0=(1.-f)*(1.-f)*(1.-f)/6., w1=(4.-6.*f*f+3.*f*f*f)/6., w3=f*f*f/6., w2=1.-w0-w1-w3;
  vec2 g0=w0+w1,g1=w2+w3,h0=(i-.5+w1/g0)/128.,h1=(i+1.5+w3/g1)/128.;
  return g0.y*(g0.x*textureLod(uSheet,vec2(h0.x,h0.y)+0.,0.).r+g1.x*textureLod(uSheet,vec2(h1.x,h0.y),0.).r)
        +g1.y*(g0.x*textureLod(uSheet,vec2(h0.x,h1.y),0.).r+g1.x*textureLod(uSheet,vec2(h1.x,h1.y),0.).r);
}
float hour(vec2 xz){ return mod(uBase+sheet(xz)+48.,24.); }
float tide(float T){ return .13*sin((T-3.)*PI/6.); }
`;
const NOISE = `
float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+17.1; a*=.5; } return s; }
`;
const VS_STATIC = COMMON + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aC; layout(location=3) in vec2 aM;
uniform mat4 uVP; out vec3 vP,vN,vC; flat out vec2 vM;
void main(){ vP=aP; vN=aN; vC=aC; vM=aM; gl_Position=uVP*vec4(aP,1.); }`;

const VS_INST = COMMON + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aC; layout(location=3) in vec2 aM;
layout(location=4) in vec4 i0; layout(location=5) in vec4 i1; layout(location=6) in vec4 i2; layout(location=7) in vec4 i3;
uniform mat4 uVP; out vec3 vP,vN,vC; flat out vec2 vM;
// aM.y: body part. 1,2 legs  3 head  4,5 arms  6 hat or hair  0 coat  7 plain
void rot(inout vec3 p, inout vec3 n, float y, float a){ float c=cos(a),s=sin(a); p.y-=y; p.yz=vec2(c*p.y-s*p.z,s*p.y+c*p.z); p.y+=y; n.yz=vec2(c*n.y-s*n.z,s*n.y+c*n.z); }
void main(){
  vec3 p=aP,n=aN; int part=int(aM.y+.5); float pose=i2.w; vec3 c=aC;
  if(part<7){
    float walk=pose<.5?1.:0., sit=(pose>.5&&pose<1.5)?1.:0., wave=(pose>2.5&&pose<3.5)?1.:0.;
    float sw=sin(i3.x*22.)*.62*walk;
    if(part==1) rot(p,n,.4, sw-sit*1.25);
    if(part==2) rot(p,n,.4,-sw-sit*1.25);
    if(part==4) rot(p,n,.76,-sw*.8-sit*.55);
    if(part==5) rot(p,n,.76, sw*.8-sit*.55-wave*(2.6+.35*sin(i3.x*9.)));
    p.y-=sit*.37; p.y+=abs(sin(i3.x*22.))*.025*walk;
    if(part==0||part==4||part==5) c=i2.rgb;
    if(part==6) c=mix(vec3(.16,.09,.06),mix(vec3(.75,.6,.42),i2.brg,.45),step(.5,fract(i3.z*7.)));
    if(part==1||part==2) c=mix(vec3(.1,.11,.17),i2.rgb*.35,.4);
    if(part==3) c=mix(vec3(.86,.62,.47),vec3(.42,.25,.17),fract(i3.z*13.));
  } else c=aC*i2.rgb;
  p*=i3.y;
  float ch=cos(i0.w),sh=sin(i0.w);
  p=vec3(ch*p.x+sh*p.z,p.y,-sh*p.x+ch*p.z); n=vec3(ch*n.x+sh*n.z,n.y,-sh*n.x+ch*n.z);
  // the shear that a slope in time puts on anything that moves
  p.xz+=vec2(i1.x*p.x+i1.y*p.z, i1.z*p.x+i1.w*p.z);
  if(part>=7) p.y+=p.x*i2.w;
  p+=i0.xyz; vP=p; vN=normalize(n); vC=c; vM=vec2(aM.x,i3.z); gl_Position=uVP*vec4(p,1.);
}`;

const TERRAIN = NOISE + `
vec3 terrainCol(vec3 p, vec3 n){
  float dx=(p.x-.5)/4.4,dz=(5.2-p.z)/3.5,b=length(vec2(dx,dz)),s=dz/max(b,1e-3),phi=degrees(atan(dz,dx));
  float nz=fbm(p.xz*2.2),fine=fbm(p.xz*17.);
  vec3 grass=mix(vec3(.12,.21,.05),vec3(.36,.34,.10),smoothstep(.3,.7,nz)); grass*=.72+.55*fine;
  vec2 rq=vec2(p.x+p.z*.7,p.y*1.9)*4.; rq.x+=.5*mod(floor(rq.y),2.); vec2 rf=abs(fract(rq)-.5); vec3 rock=mix(vec3(.27,.21,.16),vec3(.55,.45,.35),fbm(p.xz*4.+p.y*7.)*.6+.4*h1(floor(rq)))*(.62+.38*smoothstep(.5,.40,max(rf.x,rf.y)));
  vec3 sand=vec3(.86,.70,.48)*(.9+.2*fine);
  vec3 c=mix(rock,grass,smoothstep(.66,.84,n.y));
  float beach=smoothstep(.36,.22,p.y)*smoothstep(-2.6,-3.8,p.x)*smoothstep(2.6,3.6,p.z);
  c=mix(c,sand,max(beach,smoothstep(.1,-.1,p.y)));
  float st=0.;
  st=max(st,smoothstep(.095,.08,abs(b-1.55))*step(22.,phi)*step(phi,158.));
  st=max(st,smoothstep(.08,.068,abs(b-1.98))*step(32.,phi)*step(phi,148.));
  float ds=min(min(abs(phi-58.),abs(phi-96.)),abs(phi-128.));
  float stair=smoothstep(2.1,1.7,ds)*step(1.2,b)*step(b,2.02); st=max(st,stair);
  st=max(st,smoothstep(.62,.55,length(p.xz-vec2(.5,-3.05))));
  vec2 q=p.xz*vec2(9.,9.); q.x+=.5*mod(floor(q.y),2.); vec2 fq=abs(fract(q)-.5);
  float joint=smoothstep(.5,.42,max(fq.x,fq.y));
  vec3 pave=mix(vec3(.40,.32,.25),vec3(.62,.52,.41),h1(floor(q)))*(.72+.28*joint);
  if(stair>.5) pave*=.74+.36*step(.4,fract(b*42.));
  return mix(c,pave,st);
}`;
const FS_G = COMMON + TERRAIN + `
in vec3 vP,vN,vC; flat in vec2 vM; uniform vec3 uEye;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2;
void main(){
  vec3 n=normalize(vN); if(dot(n,uEye-vP)<0.) n=-n; vec3 c=vC; float m=vM.x;
  if(m>4.5&&m<5.5) c=terrainCol(vP,n);
  else if(m>3.5&&m<4.5){ float k=fbm(vP.xz*13.+vP.y*9.); c*=.55+.95*k; n=normalize(n+.55*(vec3(vn(vP.xz*21.+vP.y*13.),vn(vP.zy*21.),vn(vP.yx*21.))-.5)); }
  else if(m<.5) c*=.93+.14*fbm(vP.xy*7.+vP.z*5.);
  else if(m>7.5&&m<8.5){ // stone
    vec2 q=vec2(vP.x+vP.z*.6,vP.y*2.1)*4.5; q.x+=.5*mod(floor(q.y),2.); vec2 f=abs(fract(q)-.5);
    if(n.y>.6){ q=vP.xz*5.; q.x+=.5*mod(floor(q.y),2.); f=abs(fract(q)-.5); }
    c*=(.8+.3*h1(floor(q)))*(.74+.26*smoothstep(.5,.43,max(f.x,f.y)));
    c=mix(c,vec3(.10,.15,.10),.6*smoothstep(.2,-.12,vP.y)); }
  o0=vec4(sqrt(clamp(c,0.,1.)),m/16.); o1=vec4(n,vM.y); o2=vec4(vP,1.);
}`;
const FS_TOP = COMMON + TERRAIN + `
in vec3 vP,vN,vC; flat in vec2 vM; layout(location=0) out vec4 o;
void main(){ vec3 c=vC; if(vM.x>4.5&&vM.x<5.5) c=terrainCol(vP,vec3(0,1,0)); o=vec4(c,vP.y); }`;

const VS_SEA = COMMON + TIME + `
layout(location=0) in vec2 aP; uniform mat4 uVP; out vec3 vP;
void main(){ vec3 p=vec3(aP.x,0.,aP.y); float f=smoothstep(12.8,10.,max(abs(p.x),abs(p.z)));
  p.y=tide(mod(uBase+sheet(clamp(p.xz,-12.6,12.6))*f+48.,24.)); vP=p; gl_Position=uVP*vec4(p,1.); }`;
const FS_SEA = COMMON + `
in vec3 vP; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2;
void main(){ o0=vec4(0,0,0,3./16.); o1=vec4(0,1,0,0); o2=vec4(vP,1.); }`;

const VS_FULL = `#version 300 es
out vec2 uv; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); uv=p; gl_Position=vec4(p*2.-1.,0,1); }`;

const FS_LIGHT = COMMON + TIME + NOISE + `
in vec2 uv; out vec4 o;
uniform sampler2D g0,g1,g2,uTop,uPal,uLamp;
uniform vec3 uEye; uniform mat4 uIVP; uniform float uClock,uHold,uFrame; uniform vec2 uRes;
uniform vec4 uFl[4]; uniform vec3 uFlC[4]; uniform vec3 uBeam;
vec3 pal(int r,float T){ return textureLod(uPal,vec2(T/24.,(float(r)+.5)/5.),0.).rgb; }
vec3 ldir(float T){
  if(T>5.&&T<20.){ float f=(T-5.)/15.*PI; return normalize(vec3(-cos(f),sin(f)*.95+.07,.46)); }
  float m=T<12.?T+24.:T, f=(m-20.)/9.*PI; return normalize(vec3(-cos(f)*.75,.42+.5*sin(f),-.42)); }
float night(float T){ return T<12.?1.-smoothstep(4.9,5.9,T):smoothstep(18.7,19.8,T); }
vec4 top(vec2 xz){ return textureLod(uTop,xz/24.+.5,0.); }
float inside(vec2 xz){ vec2 a=abs(xz); return step(max(a.x,a.y),11.9); }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float shadow(vec3 p,vec3 L,float j){
  float r=1.,t=.03+.05*j; 
  for(int i=0;i<52;i++){ vec3 q=p+L*t; if(q.y>5.6||inside(q.xz)<.5) break;
    float d=q.y-top(q.xz).a; r=min(r,.5+.5*d/(.008+.030*t)); if(r<=0.) return 0.; t+=clamp(d*.42,.022,.32)*(.8+.4*j); }
  r=clamp(r,0.,1.); return r*r*(3.-2.*r); }
float occl(vec3 p,vec3 n,float j){
  float s=0.; for(int i=0;i<10;i++){ float a=(float(i)+j)*2.399963,r=.05+.62*(float(i)+j)/10.; vec2 d=vec2(cos(a),sin(a))*r;
    float h=top(p.xz+n.xz*.085+d).a-p.y-n.y*.02; s+=clamp(h/r,0.,1.35)*(1.-.5*r); } return exp(-s*.23); }
vec3 stars(vec3 d){ vec2 q=vec2(atan(d.x,-d.z)*34.,asin(clamp(d.y,-1.,1.))*44.); vec2 i=floor(q); float h=h1(i+3.7);
  vec2 c=vec2(h1(i+9.1),h1(i+5.3))*.7+.15; float r=length(fract(q)-c); float tw=.7+.3*sin(uClock*(1.+3.*h)+h*40.);
  return mix(vec3(1.,.82,.66),vec3(.7,.84,1.),h1(i+1.3))*step(.62,h)*smoothstep(.062,.0,r)*tw*1.6*(.25+2.6*pow(h1(i+2.2),5.)); }
vec3 sky(vec3 d,float T,float disc){
  float y=max(d.y,0.); vec3 z=pal(0,T),h=pal(1,T); vec3 c=mix(h,z,1.-exp(-y*15.)); vec3 L=ldir(T),lc=pal(2,T);
  float g=max(dot(d,L),0.); float n=night(T);
  c+=lc*(.10*pow(g,7.)+.20*pow(g,60.))*(1.-.6*n);
  if(disc>0.){
    float cl=fbm(vec2(atan(d.x,-d.z)*3.+uClock*.004,y*15.))*1.; cl=smoothstep(.40,.74,cl)*smoothstep(.0,.05,y)*smoothstep(.55,.12,y);
    c=mix(c,mix(h,lc*.36+z*.35,.55)*1.12,cl*.62);
    c+=stars(d)*n*n*(1.-cl); c+=lc*smoothstep(.99955,.99975,g)*mix(9.,26.,n)*disc; }
  return c; }
vec3 lampLight(vec3 p,float T,vec3 n){ vec2 l=textureLod(uLamp,p.xz/24.+.5,0.).rg; float on=T<12.?1.-smoothstep(5.1,5.4,T):smoothstep(18.9,19.3,T);
  return vec3(1.,.54,.21)*l.r*on*exp(-max(p.y-l.g,0.)*1.05)*(.62+.38*abs(n.y)); }
vec3 flashes(vec3 p,vec3 n){ vec3 c=vec3(0); for(int i=0;i<4;i++){ vec3 d=uFl[i].xyz-p; float r=dot(d,d); c+=uFlC[i]*uFl[i].w*max(dot(n,d)/sqrt(r)*.6+.4,0.)/(1.+r*.35);} return c; }
float winOn(float e,float T){ float a=18.1+2.2*fract(e*17.3), b=21.3+3.4*fract(e*5.7), t=T<12.?T+24.:T;
  float v=smoothstep(a,a+.12,t)*(1.-smoothstep(b,b+.12,t)); float m=5.1+1.1*fract(e*31.); v=max(v,step(.55,fract(e*11.))*smoothstep(m,m+.1,T)*(1.-smoothstep(m+.9,m+1.,T)));
  return v*step(.12,fract(e*71.)); }
vec3 water(vec3 p,vec3 V,float T,float j,float dist){
  float hol=top(p.xz).a, dep=clamp(p.y-hol,0.,1.05); if(hol>p.y) dep=1.; dep=mix(dep,mix(.75,3.,smoothstep(.72,1.75,length(p.xz/vec2(11.,10.))+.12*(vn(p.xz*.35)-.5))),smoothstep(.35,1.,dep)); float t=uClock; vec2 q=p.xz;
  float fade=1./(1.+dist*.018), e=.03+.0012*dist;
  #define W(q) (vn((q)*1.35+vec2(t*.32,t*.21))*.045+vn((q)*3.3-vec2(t*.5,-t*.38))*.036+vn((q)*8.3+vec2(-t*.9,t*.7))*.0105)
  float w0=W(q); vec3 n=normalize(vec3((w0-W(q+vec2(e,0)))/e*fade,1.,(w0-W(q+vec2(0,e)))/e*fade));
  vec3 L=ldir(T),lc=pal(2,T),amb=pal(3,T); vec3 r=reflect(-V,n); r+=(vec3(j,fract(j*7.31+.2),fract(j*3.77+.6))-.5)*vec3(.05,.17,.05); r.y=abs(r.y)+.01; r=normalize(r);
  float F=.025+.975*pow(1.-max(dot(n,V),0.),5.); F=min(F,.72);
  vec3 refl=sky(r,T,.0); refl+=stars(normalize(vec3(r.x,r.y,r.z)))*night(T)*.7;
  if(inside(p.xz)>.5){ float s=.05+.1*j; for(int i=0;i<30;i++){ vec3 a=p+r*s; if(a.y>5.||inside(a.xz)<.5) break; vec4 h=top(a.xz);
      if(h.a>a.y){ float TT=hour(a.xz); vec3 k=h.rgb*(pal(3,TT)*.75+pal(2,TT)*.22)+lampLight(a,TT,vec3(0,0,1))*1.5*(h.rgb+.25);
        float wn=step(.72,h1(floor(vec2(a.x*7.,a.y*5.))+3.))*smoothstep(.55,.7,a.y)*winOn(h1(floor(a.xz*6.)),TT); refl=k+vec3(1.,.55,.2)*wn*1.8; break; } s+=max(.05,s*.13); } }
  float sun=max(dot(r,L),0.);
  float sh=dep<2.9||p.z>-2.?shadow(p+vec3(0,.02,0),L,j):1.;
  vec3 deep=vec3(.010,.105,.150), shal=vec3(.10,.60,.56); vec3 wc=mix(shal,deep,1.-exp(-dep*1.35));
  vec3 bed=vec3(.62,.52,.34); wc=mix(bed*vec3(.62,.95,.9),wc,1.-exp(-dep*4.6));
  vec3 lit=amb*.95+lc*(.20+.30*sh)*max(L.y,.05)*1.25; vec3 c=wc*lit*1.15;
  c+=wc*lampLight(p,T,vec3(0,1,0))*1.1;
  c=mix(c,refl,F); c+=lc*sh*(pow(sun,mix(260.,420.,night(T)))*5.*(1.-.72*night(T))+pow(sun,38.)*.16*(1.-.8*night(T)));
  float fo=smoothstep(.13,.0,dep+.055*sin(t*.9+vn(q*1.7)*7.)+.06*(vn(q*9.+t*.2)-.5))*step(.0005,dep); c=mix(c,vec3(.95)*(amb+lc*.45*sh+lampLight(p,T,vec3(0,1,0))),fo*.5);
  for(int i=0;i<4;i++){ vec3 d=normalize(uFl[i].xyz-p); c+=uFlC[i]*uFl[i].w*(pow(max(dot(r,d),0.),22.)*.9+.05*wc); }
  return c; }
void main(){
  ivec2 ip=ivec2(gl_FragCoord.xy); vec4 G2=texelFetch(g2,ip,0); float j=fract(ign(gl_FragCoord.xy)+uFrame*.61803399);
  vec4 fp=uIVP*vec4(uv*2.-1.,1.,1.); vec3 rd=normalize(fp.xyz/fp.w-uEye); vec3 c; float dist=1e3; vec3 p=G2.xyz;
  if(G2.w<.5){ vec2 f=uEye.xz+rd.xz/max(length(rd.xz),1e-3)*34.; c=sky(normalize(vec3(rd.x,rd.y+.004,rd.z)),mod(uBase+48.,24.),1.); }
  else {
    vec4 G0=texelFetch(g0,ip,0),G1=texelFetch(g1,ip,0); vec3 al=G0.rgb*G0.rgb,n=normalize(G1.xyz); int m=int(G0.a*16.+.5);
    vec3 V=uEye-p; dist=length(V); V/=dist; float T=max(abs(p.x),abs(p.z))<12.7?hour(p.xz):mod(uBase+48.,24.);
    if(m==3) c=water(p,V,T,j,dist);
    else {
      vec3 L=ldir(T),lc=pal(2,T),amb=pal(3,T),gr=pal(4,T); float nl=dot(n,L); if(m==4) nl=nl*.72+.28; if(m==7) nl=nl*.8+.2; nl=max(nl,0.);
      float sh=nl>0.?shadow(p+n*mix(.085,.022,abs(n.y))+vec3(0,.006,0),L,j):0.; float ao=occl(p,n,j);
      vec3 lit=lc*nl*sh+mix(gr,amb,n.y*.5+.5)*ao; vec3 H=normalize(L+V);
      vec3 ll=lampLight(p+n*.05,T,n); lit+=ll*1.25*(.4+.6*ao)+flashes(p,n)*ao; c=al*lit;
      if(m==4) c+=al*vec3(1.,.95,.3)*lc*pow(max(dot(-V,L),0.),3.)*.35*sh;
      if(m==1){ float on=winOn(G1.w,T); vec3 r=reflect(-V,n); float F=.06+.6*pow(1.-max(dot(n,V),0.),4.);
        vec3 gl=vec3(.03,.05,.07)*amb*2.+sky(vec3(r.x,abs(r.y)+.05,r.z),T,0.)*(F+.10); c=mix(gl,mix(vec3(1.,.47,.13),vec3(1.,.68,.34),fract(G1.w*43.))*(1.7+1.5*fract(G1.w*91.)),on); }
      if(m==2||m==6){ float on=T<12.?1.-smoothstep(5.1,5.4,T):smoothstep(18.9,19.3,T); c=mix(c,vec3(1.,.60,.25)*7.,on); }
    }
    float fog=1.-exp(-max(dist-24.,0.)*.018); vec3 fh=mix(pal(1,T),sky(normalize(vec3(rd.x,.02,rd.z)),T,0.),.6); c=mix(c,fh,fog*fog*.52);
    // hour lines, only while the sheet is being pressed
    if(max(abs(p.x),abs(p.z))<12.5){ float s=sheet(p.xz),ee=.03; vec2 gd=vec2(sheet(p.xz+vec2(ee,0))-s,sheet(p.xz+vec2(0,ee))-s)/ee; float gl=length(gd);
      float TT=uBase+s; float d=abs(fract(TT+.5)-.5)/max(gl,1e-3); float px=dist*.00062; float ln=smoothstep(px*1.7,px*.5,d)*smoothstep(.5,2.,gl)*smoothstep(1./(px*7.),1./(px*16.),gl);
      c+=vec3(1.,.78,.42)*ln*uHold*.34*(.25+dot(c,vec3(.33))); }
  }
  // the lighthouse beam turns by the hour, so it curls wherever the hours do
  { float t=(uBeam.y-uEye.y)/rd.y; if(t>0.&&(G2.w<.5||t<dist)){ vec2 q=(uEye+rd*t).xz-uBeam.xz; float r=length(q); vec2 xz=q+uBeam.xz; if(max(abs(xz.x),abs(xz.y))<12.5){ float T=hour(xz);
      float a=atan(q.y,q.x)-T*PI*2./.9; float wv=abs(sin(a*.5)); float s=sheet(xz),g=length(vec2(sheet(xz+vec2(.05,0))-s,sheet(xz+vec2(0,.05))-s))/.05;
      float w=exp(-pow(wv/(.028+.016/max(r,.2)),2.)); c+=vec3(1.,.86,.60)*w*night(T)*.42*exp(-r*.13)*smoothstep(.1,.4,r)*(1./(1.+g*.35))*smoothstep(12.4,9.,max(abs(xz.x),abs(xz.y)))*min(1.,.25/abs(rd.y)); } } }
  o=vec4(min(c,vec3(60.)),1.);
}`;

const VS_PT = COMMON + `layout(location=0) in vec4 aP; layout(location=1) in vec4 aC; uniform mat4 uVP; uniform float uPx; out vec4 vC; out float vD; 
void main(){ gl_Position=uVP*vec4(aP.xyz,1.); vD=gl_Position.w; gl_PointSize=max(aP.w*uPx/gl_Position.w,1.5); vC=aC; }`;
const FS_PT = COMMON + `in vec4 vC; in float vD; uniform sampler2D g2; uniform vec3 uEye,uFwd; out vec4 o;
void main(){ vec4 g=texelFetch(g2,ivec2(gl_FragCoord.xy),0); if(g.w>.5&&dot(g.xyz-uEye,uFwd)<vD-.05) discard; vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); if(r>1.) discard; o=vec4(vC.rgb*vC.a*exp(-r*3.2)*(1.-r),0.); }`;

const FS_TAA = COMMON + `in vec2 uv; out vec4 o; uniform sampler2D uCur,uHis,g2; uniform mat4 uPrev,uIVP; uniform vec3 uEye; uniform float uReset;
vec3 t(vec3 c){ return c/(1.+max(c.r,max(c.g,c.b))); } vec3 it(vec3 c){ return c/max(1.-max(c.r,max(c.g,c.b)),1e-3); }
void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec3 c=t(texelFetch(uCur,p,0).rgb),m1=vec3(0),m2=vec3(0); ivec2 mx=textureSize(uCur,0)-1;
  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ vec3 s=t(texelFetch(uCur,clamp(p+ivec2(x,y),ivec2(0),mx),0).rgb); m1+=s; m2+=s*s; }
  m1/=9.; vec3 sd=sqrt(max(m2/9.-m1*m1,0.)); vec4 g=texelFetch(g2,p,0); vec3 w=g.xyz;
  if(g.w<.5){ vec4 f=uIVP*vec4(uv*2.-1.,1.,1.); w=uEye+normalize(f.xyz/f.w-uEye)*400.; }
  vec4 q=uPrev*vec4(w,1.); vec2 h=q.xy/q.w*.5+.5; vec3 his=t(textureLod(uHis,h,0.).rgb); his=clamp(his,m1-sd*1.35,m1+sd*1.35);
  float a=(uReset>.5||any(lessThan(h,vec2(0)))||any(greaterThan(h,vec2(1))))?1.:.09; o=vec4(it(mix(his,c,a)),1.); }`;
const FS_DOWN = COMMON + `in vec2 uv; out vec4 o; uniform sampler2D uT; uniform float uFirst; void main(){ vec2 e=.5/vec2(textureSize(uT,0)); vec3 c=vec3(0);
  c+=textureLod(uT,uv+e*vec2(-1.5,-1.5),0.).rgb+textureLod(uT,uv+e*vec2(1.5,-1.5),0.).rgb+textureLod(uT,uv+e*vec2(-1.5,1.5),0.).rgb+textureLod(uT,uv+e*vec2(1.5,1.5),0.).rgb; c*=.25;
  if(uFirst>.5){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(.75,2.2,l); c=min(c,vec3(14.)); } o=vec4(c,1.); }`;
const FS_UP = COMMON + `in vec2 uv; out vec4 o; uniform sampler2D uT; uniform float uK; void main(){ vec2 e=1./vec2(textureSize(uT,0)); vec3 c=textureLod(uT,uv,0.).rgb*4.;
  c+=2.*(textureLod(uT,uv+vec2(e.x,0),0.).rgb+textureLod(uT,uv-vec2(e.x,0),0.).rgb+textureLod(uT,uv+vec2(0,e.y),0.).rgb+textureLod(uT,uv-vec2(0,e.y),0.).rgb);
  c+=textureLod(uT,uv+e,0.).rgb+textureLod(uT,uv-e,0.).rgb+textureLod(uT,uv+vec2(e.x,-e.y),0.).rgb+textureLod(uT,uv+vec2(-e.x,e.y),0.).rgb; o=vec4(c/16.*uK,1.); }`;
const FS_POST = COMMON + NOISE + `in vec2 uv; out vec4 o; uniform sampler2D uT,uB; uniform float uFrame,uFade; uniform vec2 uOut;
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){ vec2 e=1./vec2(textureSize(uT,0)); vec3 c=textureLod(uT,uv,0.).rgb; vec3 b=(textureLod(uT,uv+vec2(e.x,0),0.).rgb+textureLod(uT,uv-vec2(e.x,0),0.).rgb+textureLod(uT,uv+vec2(0,e.y),0.).rgb+textureLod(uT,uv-vec2(0,e.y),0.).rgb)*.25;
  c=max(c+clamp((c-b)*.35,-.12,.12),0.); c+=textureLod(uB,uv,0.).rgb*.17; vec2 q=uv-.5; c*=1.-.5*dot(q,q);
  c=aces(c*.85); c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.10); c=pow(clamp(c,0.,1.),vec3(1./2.2)); c+=(h1(gl_FragCoord.xy+fract(uFrame*.37)*311.)-.5)*.014; o=vec4(c*uFade,1.); }`;
