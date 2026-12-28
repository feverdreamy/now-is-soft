// ---------- a small seeded town ----------
let _s=20261229; const R=()=>{ _s=(_s+0x6D2B79F5)|0; let t=Math.imul(_s^_s>>>15,1|_s); t=t+Math.imul(t^t>>>7,61|t)^t; return((t^t>>>14)>>>0)/4294967296; };
const rr=(a,b)=>a+(b-a)*R(), pick=a=>a[(R()*a.length)|0], clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), mixn=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,x)=>{ const t=clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); };
const hex=h=>[1,3,5].map(i=>Math.pow(parseInt(h.substr(i,2),16)/255,2.2));
const hn=(x,y)=>{ const s=Math.sin(x*127.1+y*311.7)*43758.5453; return s-Math.floor(s); };
const vn2=(x,y)=>{ const i=Math.floor(x),j=Math.floor(y); let f=x-i,g=y-j; f=f*f*(3-2*f); g=g*g*(3-2*g); return mixn(mixn(hn(i,j),hn(i+1,j),f),mixn(hn(i,j+1),hn(i+1,j+1),f),g); };
const D2R=Math.PI/180;
const bay=(phi,b)=>[.5+4.4*b*Math.cos(phi*D2R),5.2-3.5*b*Math.sin(phi*D2R)];
const QY=.475;
function ground(x,z,raw){
  const dx=(x-.5)/4.4,dz=(5.2-z)/3.5,b=Math.hypot(dx,dz),phi=Math.atan2(dz,dx)/D2R,s=ss(.12,.62,dz/Math.max(b,1e-4));
  const isl=1-Math.hypot(x/10,(z+.3)/8)+(vn2(x*.7+9,z*.7)-.5)*.13+(vn2(x*2.1,z*2.1+4)-.5)*.035;
  let lv=.46+ .56*ss(1.42,1.50,b)+.66*ss(1.86,1.94,b)+.72*ss(2.30,2.42,b); lv+=.5*ss(2.7,3.3,b)*vn2(x*.9,z*.9+3);
  const lf=ss(-2.8,-4.4,x)*ss(2.4,3.8,z);
  lv=.46+(lv-.46)*s*ss(.0,.22,isl); lv=mixn(lv,.24,lf*ss(1.24,1.5,b));
  const natural=ss(1.26,1.45,b); lv+=natural*(vn2(x*1.7,z*1.7)-.5)*.16*(1-s*.75);
  let h=mixn(-1.0,lv,ss(0,mixn(.06,.17,lf),isl));
  if(raw){ if(b<1.0) h=mixn(-1.1,h,ss(.985,1.0,b)); if(b<1.2&&phi>9&&phi<171) h=Math.min(h,mixn(-1.1,h,ss(1.07,1.15,b))); return h; }
  if(b<1.0) h=mixn(-1.1,h,ss(.985,1.0,b));
  if(b>=.985&&b<=1.26&&phi>3&&phi<177) return QY;
  return h;
}
class Mesh{
  constructor(){ this.a=[]; }
  v(p,n,c,m,e){ this.a.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],m,e); }
  tri(a,b,c,col,m=0,e=0){ const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]]; let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]]; const l=Math.hypot(...n)||1; n=n.map(x=>x/l); this.v(a,n,col,m,e); this.v(b,n,col,m,e); this.v(c,n,col,m,e); }
  quad(a,b,c,d,col,m=0,e=0){ this.tri(a,b,c,col,m,e); this.tri(a,c,d,col,m,e); }
  // f maps local (u along the front, v up, w toward the front) to the world
  boxf(f,x0,y0,z0,x1,y1,z1,col,m=0,e=0,bottom=false){ const P=(x,y,z)=>f(x,y,z);
    this.quad(P(x0,y0,z1),P(x1,y0,z1),P(x1,y1,z1),P(x0,y1,z1),col,m,e); this.quad(P(x0,y0,z0),P(x1,y0,z0),P(x1,y1,z0),P(x0,y1,z0),col,m,e);
    this.quad(P(x0,y0,z0),P(x0,y0,z1),P(x0,y1,z1),P(x0,y1,z0),col,m,e); this.quad(P(x1,y0,z0),P(x1,y0,z1),P(x1,y1,z1),P(x1,y1,z0),col,m,e);
    this.quad(P(x0,y1,z0),P(x1,y1,z0),P(x1,y1,z1),P(x0,y1,z1),col,m,e); if(bottom) this.quad(P(x0,y0,z0),P(x1,y0,z0),P(x1,y0,z1),P(x0,y0,z1),col,m,e); }
  // lathe: rings of [radius,y]
  lathe(f,prof,seg,col,m=0,e=0,sq=1){ for(let i=0;i<prof.length-1;i++){ const [r0,y0]=prof[i],[r1,y1]=prof[i+1]; const ny=r0-r1,nr=y1-y0,l=Math.hypot(ny,nr)||1;
      for(let k=0;k<seg;k++){ const a=k/seg*6.28318,b=(k+1)/seg*6.28318; const p=(r,y,t)=>f(Math.cos(t)*r,y,Math.sin(t)*r*sq); const o=f(0,0,0); const n=t=>{ const q=f(Math.cos(t)*nr/l,ny/l,Math.sin(t)*nr/l); return[q[0]-o[0],q[1]-o[1],q[2]-o[2]]; };
        const A=p(r0,y0,a),B=p(r0,y0,b),C=p(r1,y1,b),E=p(r1,y1,a),na=n(a),nb=n(b); this.v(A,na,col,m,e);this.v(B,nb,col,m,e);this.v(C,nb,col,m,e);this.v(A,na,col,m,e);this.v(C,nb,col,m,e);this.v(E,na,col,m,e); } } }
  ball(f,x,y,z,rx,ry,rz,col,m=0,e=0,seg=8){ const o=f(0,0,0),P=(i,j)=>{ const t=i/seg*Math.PI,a=j/(seg*1.5|0)*6.28318; const n=[Math.sin(t)*Math.cos(a),Math.cos(t),Math.sin(t)*Math.sin(a)]; const q=f(n[0],n[1],n[2]); return[f(x+n[0]*rx,y+n[1]*ry,z+n[2]*rz),[q[0]-o[0],q[1]-o[1],q[2]-o[2]]]; };
    const J=seg*1.5|0; for(let i=0;i<seg;i++)for(let j=0;j<J;j++){ const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1); for(const q of[a,b,c,a,c,d]) this.v(q[0],q[1],col,m,e); } }
  get n(){ return this.a.length/11; }
}
const frame=(x,y,z,fx,fz)=>{ const l=Math.hypot(fx,fz)||1; fx/=l; fz/=l; return(u,v,w)=>[x+u*fz+w*fx,y+v,z-u*fx+w*fz]; };
const id=(u,v,w)=>[u,v,w];

const WALL=['#f7ead2','#f3d3b3','#f2b8a0','#e98f77','#f6d58a','#e9b65f','#dfe6dc','#f4e4e0','#cfdcd8','#efc6b8','#fff4e2','#e7a28c','#bcd0cf'].map(hex);
const ROOF=['#c4573a','#b84a34','#d06b45','#a8402f','#c9643c'].map(hex), SHUT=['#2f7f7a','#2b5f86','#4f8a5b','#8a3f3a','#e8dcc0','#35506b'].map(hex);
const STONE=hex('#cbb79b'), WOOD=hex('#7a5238'), WHITE=hex('#fbf4e6');
const W=new Mesh(), lamps=[], doors=[[],[],[]], chimneys=[], flowersAt=[], umbrellas=[], bells=[];

function house(phi,b,w,d,h,row){
  const [x,z]=bay(phi,b),[qx,qz]=bay(phi,b-.1); const fx=qx-x,fz=qz-z; const y=row<0?Math.max(ground(x,z),.2):Math.min(ground(x,z),ground(...bay(phi,b-.05)));
  const f=frame(x,y,z,fx,fz), col=pick(WALL), roof=pick(ROOF), sh=pick(SHUT); const hw=w/2,hd=d/2, trim=col.map(c=>Math.min(1,c*1.12+.05));
  W.boxf(f,-hw,-1.1,-hd,hw,h,hd,col); W.boxf(f,-hw-.012,-1.1,-hd-.012,hw+.012,.05,hd+.012,STONE,8); W.boxf(f,-hw-.018,h-.03,-hd-.018,hw+.018,h,hd+.018,trim,0,0,true);
  const type=R(), o=.055;
  if(type<.62){ const rh=rr(.17,.27), A=[-hw-o,h,hd+o],B=[hw+o,h,hd+o],C=[hw+o,h,-hd-o],D=[-hw-o,h,-hd-o],E=[-hw-o,h+rh,0],F=[hw+o,h+rh,0]; const g=p=>f(...p);
    for(const [a,b2,c,e] of[[A,B,F,E],[D,C,F,E]]){ // tiled in courses
      const N=6; for(let i=0;i<N;i++){ const L=(p,q,t)=>p.map((v,k)=>v+(q[k]-v)*t); const t0=i/N,t1=(i+1)/N+.02,lift=.014; const p0=L(a,e,t0),p1=L(b2,c,t0),p2=L(b2,c,t1),p3=L(a,e,t1); p0[1]+=lift;p1[1]+=lift; const s=rr(.86,1.12); W.quad(g(p0),g(p1),g(p2),g(p3),roof.map(v=>v*s)); W.quad(g(p0),g(p1),g([p1[0],p1[1]-lift*1.6,p1[2]]),g([p0[0],p0[1]-lift*1.6,p0[2]]),roof.map(v=>v*.55)); } }
    W.tri(g([-hw,h,hd]),g([-hw,h,-hd]),g([-hw,h+rh*.93,0]),col); W.tri(g([hw,h,hd]),g([hw,h,-hd]),g([hw,h+rh*.93,0]),col);
  } else if(type<.84){ const rh=rr(.16,.24),g=p=>f(...p),k=Math.min(hw,hd)*.92; const A=[-hw-o,h,hd+o],B=[hw+o,h,hd+o],C=[hw+o,h,-hd-o],D=[-hw-o,h,-hd-o],E=[-hw+k,h+rh,0],F=[hw-k,h+rh,0]; W.quad(g(A),g(B),g(F),g(E),roof); W.quad(g(D),g(C),g(F),g(E),roof); W.tri(g(A),g(D),g(E),roof); W.tri(g(B),g(C),g(F),roof);
  } else { W.boxf(f,-hw,h,-hd,hw,h+.09,-hd+.03,col); W.boxf(f,-hw,h,hd-.03,hw,h+.09,hd,col); W.boxf(f,-hw,h,-hd,-hw+.03,h+.09,hd,col); W.boxf(f,hw-.03,h,-hd,hw,h+.09,hd,col); W.quad(f(-hw,h+.01,-hd),f(hw,h+.01,-hd),f(hw,h+.01,hd),f(-hw,h+.01,hd),hex('#c98f6a'));
    // laundry on the flat roofs
    const y0=h+.27; W.boxf(f,-hw+.05,h,-.01,-hw+.065,y0,.005,WOOD); W.boxf(f,hw-.065,h,-.01,hw-.05,y0,.005,WOOD); let u=-hw+.09; while(u<hw-.15){ const ww=rr(.06,.11),ll=rr(.09,.16); W.boxf(f,u,y0-ll,-.004,u+ww,y0,.004,pick([WHITE,hex('#d9534a'),hex('#f1c34b'),hex('#3f7fae'),WHITE,hex('#e79aa9')])); u+=ww+.025; } }
  if(type<.84&&R()<.7){ const cx=rr(-hw*.6,hw*.6),cz=-hd*.35; W.boxf(f,cx-.035,h,cz-.035,cx+.035,h+.34,cz+.035,trim); W.boxf(f,cx-.045,h+.34,cz-.045,cx+.045,h+.365,cz+.045,roof,0,0,true); chimneys.push(f(cx,h+.38,cz)); }
  const fl=Math.max(1,Math.round((h-.06)/.36)), fh=(h-.04)/fl, nc=Math.max(1,Math.round(w/.235)), dc=(R()*nc)|0, rows=R()<.75;
  const win=(P,u,v,ww,wh,sx)=>{ const e=R(); W.boxf(P,u-ww/2-.014,v-.014,0,u+ww/2+.014,v+wh+.014,.010,trim); W.quad(P(u-ww/2,v,.0125),P(u+ww/2,v,.0125),P(u+ww/2,v+wh,.0125),P(u-ww/2,v+wh,.0125),[.1,.1,.1],1,e);
    W.boxf(P,u-.004,v,.0125,u+.004,v+wh,.018,trim); W.boxf(P,u-ww/2,v+wh*.58,.0125,u+ww/2,v+wh*.58+.007,.018,trim); W.boxf(P,u-ww/2-.022,v-.026,0,u+ww/2+.022,v-.013,.03,trim,0,0,true);
    if(sx){ W.boxf(P,u-ww/2-.055,v-.008,0,u-ww/2-.014,v+wh+.008,.018,sh); W.boxf(P,u+ww/2+.014,v-.008,0,u+ww/2+.055,v+wh+.008,.018,sh); } if(R()<.28){ W.boxf(P,u-ww/2,v-.045,.03,u+ww/2,v-.018,.058,hex('#a5553a')); for(let i=0;i<5;i++) W.ball(P,u+rr(-ww/2,ww/2),v-.012,.045,.013,.013,.013,pick([hex('#e23b4e'),hex('#f06a8a'),hex('#ffd23e'),hex('#5c8a3c')]),0,0,4); } };
  const front=(u,v,q)=>f(u,v,hd+q);
  for(let i=0;i<fl;i++)for(let c=0;c<nc;c++){ const u=-hw+(c+.5)*w/nc,v=i*fh+.12;
    if(i===0&&c===dc){ W.boxf(front,u-.066,.0,0,u+.066,.265,.012,trim); W.boxf(front,u-.05,.0,.012,u+.05,.25,.018,sh); W.boxf(front,u-.075,-.2,0,u+.075,.012,.07,STONE,8);
      if(row===0&&R()<.7){ const ac=pick([hex('#d9453a'),hex('#2f8a86'),hex('#e9a431')]); const n=8; for(let k=0;k<n;k++){ const a=u-.16+k*.04,b2=a+.04; W.quad(front(a,.345,.0),front(b2,.345,.0),front(b2,.285,.17),front(a,.285,.17),k%2?WHITE:ac); W.quad(front(a,.285,.17),front(b2,.285,.17),front(b2,.262,.17),front(a,.262,.17),k%2?WHITE:ac); } } }
    else if(rows||R()<.8){ win(front,u,v,.088,fh*.43,w/nc>.2);
      if(i>0&&R()<.13){ W.boxf(front,u-.1,v-.05,0,u+.1,v-.035,.11,trim,0,0,true); for(let k=0;k<9;k++) W.boxf(front,u-.1+k*.0235,v-.035,.1,u-.092+k*.0235,v+.055,.107,[.05,.06,.07]); W.boxf(front,u-.102,v+.055,.096,u+.102,v+.064,.111,[.05,.06,.07]); } } }
  for(const sgn of[-1,1]){ const side=(u,v,q)=>f(sgn*(hw+q),v,u); for(let i=0;i<fl;i++) if(R()<.6) win(side,rr(-.06,.06),i*fh+.12,.08,fh*.42,false); }
  if(row>=0) doors[row].push({phi,b,x,z});
  if(row<0) lamps.push({x:f(0,0,hd+.12)[0],z:f(0,0,hd+.12)[2],y,g:.6});
}
function tree(x,z,kind,s=1){ const y=ground(x,z)-.03; const f=(u,v,w)=>[x+u*s,y+v*s,z+w*s];
  if(kind==='cyp'){ const c=[rr(.045,.07),rr(.13,.17),rr(.05,.07)]; const h=rr(.75,1.25),r=rr(.085,.12); W.lathe(f,[[.02,0],[.02,.08]],5,WOOD); W.lathe(f,[[.02,.05],[r*.8,.14*h],[r,.34*h],[r*.86,.58*h],[r*.5,.83*h],[.0,h]],9,c,4); }
  else if(kind==='pine'){ const h=rr(.55,.8),lean=rr(-.08,.08); const g=(u,v,w)=>f(u+lean*v*1.6,v,w); W.lathe(g,[[.035,0],[.022,h]],6,hex('#8a5a41')); for(let i=0;i<5;i++) W.ball(g,rr(-.17,.17),h+rr(-.02,.07),rr(-.14,.14),rr(.14,.22),rr(.06,.09),rr(.13,.2),[rr(.08,.13),rr(.21,.28),.07],4,0,7); }
  else { const h=rr(.13,.22); W.lathe(f,[[.022,0],[.014,h]],5,WOOD); const c=kind==='lemon'?[.17,.30,.06]:[rr(.24,.32),rr(.31,.37),rr(.16,.2)]; for(let i=0;i<4;i++) W.ball(f,rr(-.07,.07),h+rr(.03,.13),rr(-.07,.07),rr(.08,.12),rr(.07,.1),rr(.08,.12),c,4,0,6); if(kind==='lemon') for(let i=0;i<11;i++){ const a=rr(0,6.28),q=rr(.12,.165); W.ball(f,Math.cos(a)*q,h+rr(.02,.17),Math.sin(a)*q,.016,.02,.016,hex('#ffd21f'),0,0,4); } }
}
function lamp(x,z,y=ground(x,z)){ const f=(u,v,w)=>[x+u,y+v,z+w]; W.lathe(f,[[.022,0],[.012,.04],[.009,.42]],5,[.04,.06,.07]); W.lathe(f,[[.012,.42],[.03,.435],[.034,.49],[.0,.52]],6,[.9,.8,.6],2); W.lathe(f,[[.042,.49],[.0,.535]],6,[.04,.06,.07]); lamps.push({x,z,y,g:1}); }

(function build(){
  // land
  const nx=290,nz=235,x0=-11.4,z0=-9.4,s=.08; const H=[]; for(let j=0;j<=nz;j++){ H[j]=[]; for(let i=0;i<=nx;i++) H[j][i]=ground(x0+i*s,z0+j*s,true)-.014; }
  const P=(i,j)=>[x0+i*s,H[j][i],z0+j*s], N=(i,j)=>{ const a=H[j][Math.max(i-1,0)],b=H[j][Math.min(i+1,nx)],c=H[Math.max(j-1,0)][i],d=H[Math.min(j+1,nz)][i]; const l=Math.hypot(a-b,2*s,c-d); return[(a-b)/l,2*s/l,(c-d)/l]; };
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){ if(Math.max(H[j][i],H[j+1][i],H[j][i+1],H[j+1][i+1])<-.9) continue; for(const [a,b] of[[i,j],[i,j+1],[i+1,j+1],[i,j],[i+1,j+1],[i+1,j]]) W.v(P(a,b),N(a,b),[.4,.4,.2],5,0); }
  // the quay
  for(let p=5;p<175;p++){ const a=bay(p,.982),b=bay(p+1,.982),c=bay(p+1,1.255),d=bay(p,1.255); const y=QY; const q=(k,h)=>[k[0],h,k[1]]; W.quad(q(a,y),q(b,y),q(c,y),q(d,y),hex('#d8c6a8'),8); W.quad(q(a,-1.2),q(b,-1.2),q(b,y),q(a,y),hex('#bda586'),8);
    const e=bay(p,1.0),g=bay(p+1,1.0); W.quad(q(a,y+.022),q(b,y+.022),q(g,y+.022),q(e,y+.022),hex('#efe2c8')); W.quad(q(a,y-.03),q(b,y-.03),q(b,y+.022),q(a,y+.022),hex('#dccbae')); W.quad(q(e,y),q(g,y),q(g,y+.022),q(e,y+.022),hex('#cbb898'));
    if(p%2) for(const t of[1.16,1.182]){ const i0=bay(p,t),i1=bay(p,t+.0032),j0=bay(p+2,t),j1=bay(p+2,t+.0032); if(p>14&&p<166) W.quad(q(i0,y+.007),q(j0,y+.007),q(j1,y+.007),q(i1,y+.007),[.09,.08,.09]); } }
  const free=p=>[58,96,128].every(k=>Math.abs(p-k)>5.0);
  const rowsDef=[[26,155,1.335,.52,[.72,1.36]],[33,147,1.765,.5,[.66,1.18]],[45,135,2.19,.48,[.55,.98]]];
  rowsDef.forEach(([a,b,bb,d,hh],row)=>{ let p=a; while(p<b){ const w=rr(.5,.86); const q0=bay(p,bb),q1=bay(p+1,bb); const per=Math.hypot(q0[0]-q1[0],q0[1]-q1[1]); const half=w/2/per; const c=p+half; if(free(c)&&free(c-half*.62)&&free(c+half*.62)) { house(c,bb,w,d*rr(.86,1.08),rr(...hh),row); p+=2*half+.35; } else p+=1.2; } });
  house(168,1.62,.62,.46,.5,-1); house(14,1.5,.6,.45,.45,-1); house(28,2.0,.6,.45,.5,-1); house(156,2.12,.6,.45,.5,-1); house(74,3.05,.55,.45,.46,-1);
  // church and bell tower
  { const f=frame(.5,ground(.5,-3.9),-3.95,0,1),c=hex('#fbf1dd'),t=hex('#e8d2ac'),rf=hex('#bf5638'); W.boxf(f,-.42,-1,-.72,.42,.82,.5,c); W.quad(f(-.47,.80,.53),f(-.47,.80,-.75),f(0,1.2,-.75),f(0,1.2,.53),rf); W.quad(f(.47,.80,.53),f(.47,.80,-.75),f(0,1.2,-.75),f(0,1.2,.53),rf); W.tri(f(-.42,.82,.5),f(.42,.82,.5),f(0,1.17,.5),c);
    W.lathe((u,v,w)=>f(u,v+.70,.512+w*.02),[[.0,0.001],[.13,0],[.13,.02],[.0,.021]],16,t); W.lathe((u,v,w)=>{ const q=f(u,.76+w,.515+v); return q; },[[.11,0],[.10,.008],[.0,.009]],18,[.1,.1,.1],1,.3); W.boxf(f,-.1,0,.5,.1,.36,.52,hex('#6b3f2b')); W.boxf(f,-.13,0,.5,.13,.39,.512,t);
    const g=(u,v,w)=>f(u-.66,v,w-.05); W.boxf(g,-.19,-1,-.19,.19,1.75,.19,c); for(const h of[.6,1.18,1.72,2.18]) W.boxf(g,-.215,h,-.215,.215,h+.045,.215,t,0,0,true); for(const [a,b] of[[-1,-1],[1,-1],[-1,1],[1,1]]) W.boxf(g,a*.155-.035,1.76,b*.155-.035,a*.155+.035,2.18,b*.155+.035,c); W.lathe(g,[[.085,1.86],[.075,1.93],[.05,2.02],[.0,2.05]],10,hex('#b98a3a')); W.lathe(g,[[.20,2.22],[.17,2.33],[.10,2.43],[.02,2.5],[.012,2.72],[0,2.73]],12,hex('#3f8f86')); W.quad(g(-.05,.8,.192),g(.05,.8,.192),g(.05,1.02,.192),g(-.05,1.02,.192),[.1,.1,.1],1,.41); bells.push(g(0,2,0)); }
  // the mole and the lighthouse
  { const A=[5.75,5.0],B=[4.35,7.75],dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz); const f=frame(A[0],0,A[1],dx/L,dz/L); W.boxf(f,-.3,-1.2,-.3,.3,.5,L,hex('#cdb797'),8); W.boxf(f,.22,.5,-.1,.3,.62,L,hex('#e0cfb0'),8); W.lathe((u,v,w)=>[B[0]+u,v,B[1]+w],[[.62,-1.2],[.62,.52],[0,.53]],22,hex('#cdb797'),8);
    const g=(u,v,w)=>[B[0]+u,.52+v,B[1]+w]; const red=hex('#d8402f'); const y=[0,.32,.64,.96,1.28,1.6],r=k=>.25-.075*k/1.6; W.lathe(g,[[.31,0],[.31,.06],[.25,.07]],20,STONE,8); for(let i=0;i<5;i++) W.lathe(g,[[r(y[i]),y[i]],[r(y[i+1]),y[i+1]]],20,i%2?red:WHITE); W.lathe(g,[[.175,1.6],[.25,1.63],[.25,1.66],[0,1.665]],18,WHITE); for(let k=0;k<14;k++){ const a=k/14*6.283; W.boxf(g,Math.cos(a)*.235-.005,1.66,Math.sin(a)*.235-.005,Math.cos(a)*.235+.005,1.76,Math.sin(a)*.235+.005,[.06,.06,.07]); } W.lathe(g,[[.24,1.755],[.24,1.768],[.228,1.768]],18,[.06,.06,.07]); W.lathe(g,[[.10,1.66],[.105,1.90]],12,[1,.86,.55],2); W.lathe(g,[[.15,1.9],[.10,1.99],[.02,2.05],[.008,2.18],[0,2.18]],14,red); W.boxf(g,-.05,0,.20,.05,.2,.262,hex('#2f7f7a')); W.quad(g(-.03,.72,.226),g(.03,.72,.226),g(.03,.84,.222),g(-.03,.84,.222),[.1,.1,.1],1,.63); bells.push(g(0,1,0)); lamps.push({x:B[0],z:B[1]+.35,y:.5,g:.8}); }
  // small wooden jetties
  for(const p of[52,143]){ const a=bay(p,.985),b=bay(p,.70); const f=frame(a[0],0,a[1],b[0]-a[0],b[1]-a[1]),L=Math.hypot(a[0]-b[0],a[1]-b[1]); for(let q=0;q<L;q+=.075) W.boxf(f,-.12,.335,q,.12,.355,q+.066,WOOD.map(v=>v*rr(1.1,1.8)),0,0,true); for(let q=.1;q<L;q+=.38) for(const s of[-.12,.12]) W.boxf(f,s-.018,-1,q,s+.018,.46,q+.036,WOOD); }
  // lamps along the streets
  for(let p=22;p<=160;p+=11.5) lamp(...bay(p,1.235),QY); for(let p=38;p<=144;p+=15) if(free(p)) lamp(...bay(p,1.485)); for(let p=48;p<=134;p+=15) if(free(p)) lamp(...bay(p,1.925)); lamp(.95,-3.1); lamp(.0,-3.1);
  // trees
  for(let i=0,k=0;i<2600&&k<250;i++){ const x=rr(-9.5,9.8),z=rr(-8,7.4),h=ground(x,z),dx=(x-.5)/4.4,dz=(5.2-z)/3.5,b=Math.hypot(dx,dz); if(h<.33||b<1.32) continue; const town=dz/b>.36&&b<2.42; const phi=Math.atan2(dz,dx)/D2R;
    if(town&&(Math.abs(b-1.335)<.16||Math.abs(b-1.55)<.12||Math.abs(b-1.765)<.16||Math.abs(b-1.98)<.1||Math.abs(b-2.19)<.15)&&phi>24&&phi<157) continue; if([58,96,128].some(q=>Math.abs(phi-q)<4)&&b<2.1) continue; if(Math.abs(x-.4)<1.25&&z<-2.6&&z>-5.0) continue; if(z>3.5&&x>2&&vn2(x*2,z*2)<.5) continue; if(Math.hypot(x-5.75,z-5)<.9) continue;
    const q=vn2(x*.6+4,z*.6); tree(x,z,q>.56?'cyp':q>.38?'pine':(z>-4&&x>3)?'lemon':'olive',rr(.8,1.2)); k++; }
  for(const [p,b] of[[96,1.5],[60.5,1.5],[126,1.5],[98.4,1.93]]) tree(...bay(p,b),'lemon',.95);
  for(const x of[-.35,1.4]) tree(x,-3.35,'cyp',1.15);
  // flowers on the right hill and among the rocks, umbrellas on the quay and the beach
  for(let i=0,k=0;i<9000&&k<760;i++){ const x=rr(-9,9.5),z=rr(-7.4,7),h=ground(x,z),b=Math.hypot((x-.5)/4.4,(5.2-z)/3.5); if(h<.34||b<1.4||vn2(x*1.1+40,z*1.1)<.60) continue; const dz=(5.2-z)/3.5; if(dz/b>.36&&b<2.4) continue; flowersAt.push([x,h-.01,z,rr(.7,1.25),pick([[1,.16,.20],[1,.42,.10],[1,.80,.16],[.86,.40,1],[1,.55,.72],[1,1,.95]])]); k++; }
  for(let p=70;p<=122;p+=6.5) if(Math.abs(p-96)>3) umbrellas.push([...bay(p,1.222),QY,pick([[.85,.13,.1],[.95,.62,.12],[.10,.45,.44],[.92,.86,.74]]),.9]);
  for(let i=0,k=0;i<400&&k<9;i++){ const x=rr(-8,-4.2),z=rr(3.9,6.4),h=ground(x,z); if(h<.15||h>.27||umbrellas.some(u=>Math.hypot(u[0]-x,u[1]-z)<.62)) continue; umbrellas.push([x,z,h,pick([[.9,.2,.16],[.98,.72,.16],[.16,.5,.62],[.95,.9,.8],[.93,.45,.5]]),1.05]); k++; }
  for(const p of[24,42,64,80,104,118,138,154]) bells.push([...bay(p,1.3).slice(0,1),1.4,bay(p,1.3)[1]]); for(const p of[50,84,112]) bells.push([bay(p,1.9)[0],2,bay(p,1.9)[1]]); bells.push([-5.6,.4,4.6]);
})();

// ---------- things that move ----------
const person=new Mesh(), boat=new Mesh(), tram=new Mesh(), brolly=new Mesh(), flower=new Mesh(), ferry=new Mesh();
(function(){ const w=[1,1,1],m=person; 
  m.lathe(id,[[.0,.30],[.185,.31],[.165,.50],[.125,.68],[.13,.78],[.05,.845],[.045,.88]],9,w,7,0,.78);
  m.boxf(id,-.105,0,-.05,-.02,.42,.045,w,7,1); m.boxf(id,-.108,0,-.05,-.016,.05,.10,w,7,1); m.boxf(id,.02,0,-.05,.105,.42,.045,w,7,2); m.boxf(id,.016,0,-.05,.108,.05,.10,w,7,2);
  m.ball(id,0,.955,.01,.088,.105,.092,w,7,3,7); m.ball(id,0,.985,-.018,.099,.098,.096,w,7,6,7); m.lathe(id,[[.105,1.03],[.098,1.045],[.07,1.10],[0,1.115]],9,w,7,6);
  for(const [s,p] of[[-1,4],[1,5]]) m.boxf(id,s*.15-.035,.44,-.035,s*.15+.035,.78,.04,w,7,p); 
  // fishing boat, bow toward +z
  const hull=(M,L,B,D,col,rim)=>{ const n=10; const sec=t=>{ const k=t<.0?0:t; const wd=B*Math.pow(Math.sin(Math.min(1,(1-k)*1.25+.12)*Math.PI/2),.9); return[wd,k]; }; for(let i=0;i<n;i++){ const a=sec(i/n),b=sec((i+1)/n); if(i===n-1) b[0]=.004; const za=(a[1]-.45)*L,zb=(b[1]-.45)*L,ya=D*(1+.5*a[1]*a[1]),yb=D*(1+.5*b[1]*b[1]); for(const s of[-1,1]){ M.quad([s*a[0]*.55,-.08,za],[s*b[0]*.5,-.08,zb],[s*b[0],yb,zb],[s*a[0],ya,za],col,0,7); M.quad([s*a[0]*1.03,ya-.028,za],[s*b[0]*1.03,yb-.028,zb],[s*b[0]*1.03,yb,zb],[s*a[0]*1.03,ya,za],rim,0,7); } M.quad([-a[0],ya-.05,za],[a[0],ya-.05,za],[b[0],yb-.05,zb],[-b[0],yb-.05,zb],WOOD.map(v=>v*1.7),0,7); } M.quad([-B*.55,-.08,-.45*L],[B*.55,-.08,-.45*L],[B*1.0,D,-.45*L],[-B*1.0,D,-.45*L],col,0,7); };
  hull(boat,.92,.17,.13,[1,1,1],hex('#fff2d8')); boat.boxf(id,-.09,.1,-.22,.09,.3,.02,WHITE,0,7); boat.boxf(id,-.11,.3,-.25,.11,.325,.06,[1,1,1],0,7,true); boat.quad([-.07,.19,.0215],[.07,.19,.0215],[.07,.27,.0215],[-.07,.27,.0215],[.05,.09,.12],0,7); boat.boxf(id,-.008,.1,.18,.008,.62,.196,WOOD,0,7); boat.boxf(id,-.02,.62,.17,.02,.67,.205,[1,.8,.5],6,7);
  hull(ferry,2.3,.42,.30,hex('#f6efe0'),hex('#27566b')); ferry.boxf(id,-.32,.26,-.85,.32,.5,.42,WHITE,0,7); ferry.boxf(id,-.26,.5,-.7,.26,.7,.25,WHITE,0,7); ferry.boxf(id,-.29,.7,-.74,.29,.725,.3,hex('#27566b'),0,7,true); for(let i=0;i<7;i++) for(const s of[-1,1]){ ferry.quad([s*.324,.34,-.76+i*.165],[s*.324,.34,-.66+i*.165],[s*.324,.43,-.66+i*.165],[s*.324,.43,-.76+i*.165],[.05,.1,.13],6,7); } ferry.lathe((u,v,w)=>[u,v+.72,w-.35],[[.09,0],[.085,.3],[0,.3]],12,hex('#d8492f'),0,7);
  // tram, length along z
  const g=hex('#e9e0c6'); tram.boxf(id,-.13,.05,-.40,.13,.17,.40,[1,1,1],0,7,true); tram.boxf(id,-.13,.17,-.40,.13,.40,.40,g,0,7); tram.boxf(id,-.145,.40,-.43,.145,.43,.43,[1,1,1],0,7,true); tram.boxf(id,-.08,.43,-.3,.08,.455,.3,g,0,7); for(let i=0;i<5;i++) for(const s of[-1,1]) tram.quad([s*.133,.21,-.37+i*.152],[s*.133,.21,-.245+i*.152],[s*.133,.36,-.245+i*.152],[s*.133,.36,-.37+i*.152],[.06,.11,.14],6,7); for(const s of[-1,1]) tram.quad([-.1,.21,s*.403],[.1,.21,s*.403],[.1,.36,s*.403],[-.1,.36,s*.403],[.06,.11,.14],6,7); for(const z of[-.25,.25]) tram.boxf(id,-.11,0,z-.06,.11,.06,z+.06,[.05,.05,.05],0,7); tram.boxf(id,-.005,.45,-.005,.005,.62,.005,[.05,.05,.05],0,7);
  brolly.lathe(id,[[.009,0],[.008,.40]],5,WOOD,0,7); for(let k=0;k<10;k++){ const a=k/10*6.2832,b=(k+1)/10*6.2832,c=k%2?[1,1,1]:[1,.96,.9].map((v,i)=>v); const q=(t,r,y)=>[Math.cos(t)*r,y,Math.sin(t)*r]; brolly.tri(q(a,.215,.335),q(b,.215,.335),[0,.43,0],k%2?[1,1,1]:[.78,.78,.78],0,7); }
  flower.boxf(id,-.004,0,-.004,.004,.095,.004,[.10,.22,.05],0,7); for(let k=0;k<5;k++){ const a=k/5*6.2832,b=a+1.05; flower.tri([0,.092,0],[Math.cos(a)*.036,.108,Math.sin(a)*.036],[Math.cos(b)*.036,.108,Math.sin(b)*.036],[1,1,1],0,7); }
})();

// ---------- everybody's day, written down as a line through time ----------
const K=1440, wrap24=t=>((t%24)+24)%24;
const STAIRS=[58,96,128], LV=[1.075,1.55,1.98];
const arc=(l,p0,p1,off)=>{ const o=[],n=Math.max(1,Math.ceil(Math.abs(p1-p0)/3)); for(let i=0;i<=n;i++) o.push(bay(p0+(p1-p0)*i/n,LV[l]+off)); return o; };
function route(a,b){ let {l,p}=a,out=[],off=b.off??0; if(a.x!==undefined) out.push([a.x,a.z]); while(l!==b.l){ const s=STAIRS.slice().sort((u,v)=>Math.abs(u-p)+Math.abs(u-b.p)*.6-Math.abs(v-p)-Math.abs(v-b.p)*.6)[0]; const nl=l+Math.sign(b.l-l); out.push(...arc(l,p,s,off)); l=nl; p=s; } out.push(...arc(l,p,b.p,off)); if(b.x!==undefined) out.push([b.x,b.z]); return out; }
function makeLine(plan,speed,yf=ground){ // plan: [{t, pts, pose, head, hid, speed}], sorted by t
  const L={x:new Float32Array(K),y:new Float32Array(K),z:new Float32Array(K),h:new Float32Array(K),d:new Float32Array(K),pose:new Uint8Array(K),hid:new Uint8Array(K)};
  const ev=plan.map(e=>{ const seg=[0]; for(let i=1;i<e.pts.length;i++) seg.push(seg[i-1]+Math.hypot(e.pts[i][0]-e.pts[i-1][0],e.pts[i][1]-e.pts[i-1][1])); return{...e,seg,len:seg[seg.length-1]}; });
  for(let k=0;k<K;k++){ const t=k*24/K; let e=ev[ev.length-1],dt=t+24-e.t; for(const q of ev) if(q.t<=t){ e=q; dt=t-q.t; } const s=dt*(e.speed||speed); let x,z,h=0;
    if(s>=e.len||e.pts.length<2){ const q=e.pts[e.pts.length-1]; [x,z]=q; L.pose[k]=e.pose||2; L.hid[k]=e.hid?1:0; if(e.head!==undefined) h=e.head; else if(e.pts.length>1){ const r=e.pts[e.pts.length-2]; h=Math.atan2(q[0]-r[0],q[1]-r[1]); } }
    else { let i=1; while(e.seg[i]<s) i++; const f=(s-e.seg[i-1])/Math.max(e.seg[i]-e.seg[i-1],1e-6),a=e.pts[i-1],b=e.pts[i]; x=mixn(a[0],b[0],f); z=mixn(a[1],b[1],f); h=Math.atan2(b[0]-a[0],b[1]-a[1]); L.pose[k]=0; }
    L.x[k]=x; L.z[k]=z; L.h[k]=h; L.d[k]=Math.min(s,e.len); L.y[k]=yf(x,z); }
  return L; }
const COATS=['#d8402f','#f0b429','#2f6f8f','#f4e9d8','#7b3f61','#3f8f6a','#e8785a','#26364f','#c98a3d','#e9a7b4','#5a7fb0','#b8412f','#f2d16b'].map(hex);
const seat=x=>[x,5.2-3.5*.992*Math.sqrt(1-((x-.5)/4.4/.992)**2)], SEAT_A=seat(-1.2), SEAT_B=seat(2.2), MID=[seat(.38),seat(.62)];
const people=[];
(function(){
  const home=(l)=>{ const q=pick(doors[l]); const [x,z]=bay(q.phi,q.b-.12); return{l,p:q.phi,x,z}; };
  for(let i=0;i<92;i++){ const h=home(i%5<2?0:i%5<4?1:2), off=rr(-.03,.03), plan=[]; let cur=h,t=rr(5.6,9.2); const n=2+(R()*4|0);
    for(let k=0;k<n&&t<20.8;k++){ let to; const w=R(); if(w<.45) to={l:0,p:rr(30,152),off:rr(-.02,.04)}; else if(w<.7) to={l:1,p:rr(38,142),off}; else if(w<.84) to={l:2,p:rr(48,132),off}; else { const q=[rr(.1,.9),rr(-3.2,-2.9)]; to={l:2,p:96,off,x:q[0],z:q[1]}; } const pts=route(cur,to); plan.push({t,pts,pose:2,head:rr(0,6.28)}); cur=to; const end=pts[pts.length-1]; cur={...to,x:end[0],z:end[1]}; t+=pts.length*.055+rr(.5,3.4); }
    t=Math.max(t,rr(17.5,23)); plan.push({t:Math.min(t,23.3),pts:route(cur,h),hid:true}); const c=pick(COATS); people.push({line:makeLine(plan,rr(3.6,5.4)),col:c,scale:R()<.17?rr(.20,.24):rr(.30,.345),seed:R()}); }
  // pairs strolling in the evening
  for(let i=0;i<11;i++){ const h=home(0),a=rr(17.6,21.4),d=pick([-1,1]),p1=clamp(h.p+d*rr(35,80),22,158),sp=rr(2.6,3.2); for(const o of[0,.028]){ const to={l:0,p:p1,off:o},b={l:0,p:h.p,off:o}; const p=route(h,to),q=route({l:0,p:p1},{l:0,p:h.p,off:o,x:h.x,z:h.z}); people.push({line:makeLine([{t:a,pts:p,pose:2},{t:Math.min(a+2.2,23.6),pts:q,hid:true}],sp),col:pick(COATS),scale:rr(.27,.31),seed:R()}); } }
  // swimmers and sunbathers on the beach
  for(let i=0;i<14;i++){ let x,z,g; do{ x=rr(-8.2,-4.2); z=rr(3.6,6.6); g=ground(x,z); }while(g<.13||g>.27); const a=rr(9,12.5),b=rr(15,19); const st=bay(168,1.1); people.push({line:makeLine([{t:a,pts:[bay(158,1.1),st,[x,z]],pose:R()<.6?1:2,head:rr(-.9,.6)},{t:b,pts:[[x,z],st,bay(158,1.1)],hid:true}],4),col:pick(COATS),scale:rr(.24,.3),seed:R()}); }
})();
// the two
const BAKER={col:hex('#ffc21a'),scale:.37,seed:.09}, KEEPER={col:hex('#e2331f'),scale:.37,seed:.62};
function writeTwo(met){ const door=doors[0].slice().sort((a,b)=>Math.abs(a.phi-116)-Math.abs(b.phi-116))[0],[dx,dz]=bay(door.phi,door.b-.12), LH=[[4.45,7.3],[5.65,5.0],bay(5,1.05),...arc(0,8,72,0)]; const A=met?MID[0]:SEAT_A,B=met?MID[1]:SEAT_B; const toA=[[dx,dz],...arc(0,door.phi,100,0),A],toB=[...LH,B], yf=(x,z)=>Math.hypot(x-A[0],z-A[1])<.05||Math.hypot(x-B[0],z-B[1])<.05?QY+.03:Math.max(ground(x,z),x>4.2&&z>4.9?.5:0);
  const plan=(to,early)=>{ const back=to.slice().reverse(); const len=to.reduce((s,p,i)=>i?s+Math.hypot(p[0]-to[i-1][0],p[1]-to[i-1][1]):0,0), sp=6.5, w=len/sp; const v=[]; for(const s of(met?[5,17]:[early?5:17])){ v.push({t:s-w,pts:to,pose:1,head:0,speed:sp},{t:s+3,pts:back,hid:true,speed:sp}); } return makeLine(v,sp,yf); };
  BAKER.line=plan(toA,true); KEEPER.line=plan(toB,false); }
writeTwo(false); people.push(BAKER,KEEPER);

const movers=[];
(function(){ const sea=()=>0;
  const berth=[[bay(52,.80),-1],[bay(52,.80),1],[bay(143,.80),-1],[bay(143,.80),1],[bay(74,.93),0],[bay(112,.93),0],[bay(30,.92),0]]; const cols=['#2f7fa6','#e4553a','#f2c23a','#2e8f7c','#f0ece0','#b53f52','#3e6ea8'].map(hex);
  berth.forEach(([b,s],i)=>{ const bx=b[0]+s*.27,bz=b[1]; const out=[[bx,bz],[bx*.6+.3,bz+1.1],[1.4+rr(-.8,.8),6.6],[.6+rr(-.8,.6),8.6],[rr(-9,9),rr(9.5,12)]]; const fish=i%7!==4; const a=rr(3.4,5.2),r=rr(8.6,12); const line=fish?makeLine([{t:a,pts:out},{t:r,pts:out.slice().reverse(),head:rr(-.6,.6)}],rr(5,7),sea):makeLine([{t:0,pts:[[bx,bz]],head:rr(1,2)}],1,sea); movers.push({mesh:'boat',line,col:cols[i],scale:rr(.85,1.05),seed:R(),float:true}); });
  const fp=[[15,14],[7.5,10.5],[2.6,8.6],[1.2,6.2],[.9,3.7]]; const fl=[]; for(const t of[7.2,12.6,18]){ fl.push({t,pts:fp,head:3.0},{t:t+3.1,pts:[[.9,3.7],[-.4,4.9],[-.2,7],[-5,11],[-14,16]],hid:true}); } movers.push({mesh:'ferry',line:makeLine(fl,8.5,sea),col:[1,1,1],scale:.95,seed:.3,float:true});
  for(const o of[0,1]){ const pl=[]; const go=[],bk=[]; for(let p=18;p<=162;p+=3){ go.push(bay(p,1.172)); } bk.push(...go.slice().reverse()); let k=o; for(let t=5.2+o*1.3;t<23.6;t+=2.6,k++) pl.push({t,pts:k%2?go:bk}); movers.push({mesh:'tram',line:makeLine(pl,8.5,()=>QY),col:[hex('#d43d2a'),hex('#1f7f7c')][o],scale:1,seed:o*.4+.1}); }
})();
