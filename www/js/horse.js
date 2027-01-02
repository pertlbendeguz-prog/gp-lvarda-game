// A ló: csontvázas test, szőr, és a járásmódok. A lábak végét a talajhoz számoljuk (inverz kinematika),
// ezért a pata a támaszkodás alatt egy helyben marad. Ütemek és lépéshosszak: Clayton 1994, Clayton és Hobbs 2019, FEI bírói kézikönyv.
import * as T from '../vendor/three.module.min.js';
import DAT from './horse-data.js';
import * as Z from './szerszam.js';
import { doze } from './latoter.js';
const { sin, cos, atan2, hypot, PI, max, min, abs } = Math, P2 = PI * 2, ss = T.MathUtils.smoothstep, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, frac = v => v - Math.floor(v), V = (x, y, z) => new T.Vector3(x, y, z), C = h => new T.Color(h);
const un = (b, K) => { const s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < a.length; i++) a[i] = s.charCodeAt(i); return new K(a.buffer); };
const J = DAT.J, HD = DAT.head;
function geo(L) { const g = new T.BufferGeometry(), a = (n, k, s, z) => g.setAttribute(n, new T.BufferAttribute(k, s, z)); a('position', Float32Array.from(un(L.p, Int16Array), v => v / 14000), 3); a('normal', un(L.n, Int8Array), 3, true); if (L.b) { a('skinIndex', un(L.b, Uint8Array), 4); a('skinWeight', un(L.w, Uint8Array), 4, true); } if (L.a) { a('aAO', un(L.a, Uint8Array), 1, true); a('aPart', un(L.k, Uint8Array), 1); } if (L.uv) a('uv', Float32Array.from(un(L.uv, Int16Array), v => v / 2000), 2); g.setIndex(new T.BufferAttribute(un(L.i, Uint16Array), 1)); g.boundingSphere = new T.Sphere(V(0, 1.1, .1), 1.9); return g; }
let GE = null; const lazy = () => { if (!GE) { GE = { lod: DAT.lod.map(geo), mane: geo(DAT.mane), braid: geo(DAT.braid), tail: tailGeo() }; GE.B = Z.measure(GE.lod[0], DAT.bones, HD); } return GE; };

/* ---------- csontváz ---------- */
const B = DAT.bones, TAIL = [[0, 1.45, -.855], [0, 1.33, -.965], [0, 1.09, -1.02], [0, .83, -1.02]];
const PAR = { root: null, chest: 'root', loin: 'root', pelvis: 'loin', n1: 'chest', n2: 'n1', n3: 'n2', head: 'n3', ear0: 'head', ear1: 'head', t1: 'pelvis', t2: 't1', t3: 't2', t4: 't3', scap: 'chest', hum: 'scap', fore: 'hum', can: 'fore', pas: 'can', hoof: 'pas', fem: 'pelvis', tib: 'fem', hcan: 'tib', hpas: 'hcan', hhoof: 'hpas' };
const hp = (s, n, x = 0) => [x, HD.H0[1] + HD.HAX[0] * s + HD.HNO[0] * n, HD.H0[2] + HD.HAX[1] * s + HD.HNO[1] * n];
const PIV = { root: [0, 1.36, -.1], chest: [0, 1.36, 0], loin: [0, 1.42, -.12], pelvis: [0, 1.43, -.42], n1: [0, 1.38, .5], n2: J.n2, n3: J.n3, head: [0, 1.95, 1.02], ear0: hp(-.012, .062, .042), ear1: hp(-.012, .062, -.042), t1: TAIL[0], t2: TAIL[1], t3: TAIL[2], t4: TAIL[3], scap: J.scap, hum: J.shoulder, fore: J.elbow, can: J.knee, pas: J.ffet, hoof: J.fcor, fem: J.hip, tib: J.stifle, hcan: J.hock, hpas: J.hfet, hhoof: J.hcor };
const base = n => PIV[n] || PIV[n.slice(0, -1)], piv = n => { if (PIV[n]) return PIV[n]; const p = base(n); return n.endsWith('1') ? [-p[0], p[1], p[2]] : p; }, par = n => { if (n in PAR) return PAR[n]; const b = n.slice(0, -1), s = n.slice(-1), q = PAR[b]; return q === 'chest' || q === 'pelvis' ? q : q + s; };
const INV = B.map(n => { const p = piv(n); return new T.Matrix4().makeTranslation(-p[0], -p[1], -p[2]); });
function skeleton() { const m = {}, bones = B.map(n => { const b = new T.Bone(); b.name = n; m[n] = b; return b; }); for (const n of B) { const p = piv(n), q = par(n); if (q) { const o = piv(q); m[n].position.set(p[0] - o[0], p[1] - o[1], p[2] - o[2]); m[q].add(m[n]); } else m[n].position.set(...p); m[n].userData.p = m[n].position.clone(); } return { m, sk: new T.Skeleton(bones, INV.map(i => i.clone())) }; }
function tailGeo() { // tömör mag és laza külső szálak
  const P = [], N = [], U = [], I = [], SI = [], SW = [], bi = ['pelvis', 't1', 't2', 't3', 't4'].map(n => B.indexOf(n)); const cur = new T.CatmullRomCurve3([V(0, 1.462, -.8), V(0, 1.45, -.88), V(0, 1.35, -.965), V(0, 1.13, -1.015), V(0, .8, -1.02), V(0, .36, -.99)]);
  const tube = (rx, k, uo, rag) => { const n = 12, m = 10, o = P.length / 3; for (let i = 0; i <= n; i++) { const t = i / n, c = cur.getPoint(t), r = rx * (t < .16 ? .42 + t * 2.4 : t < .55 ? .8 + (t - .16) * .5 : 1 - (t - .55) * (rag ? .5 : 1.1)); for (let j = 0; j <= m; j++) { const a = j / m * P2, x = sin(a), z = cos(a); P.push(c.x + x * r, c.y, c.z + z * r * .8); N.push(x, .15, z); U.push(uo + j / m * k, t); const w = max(0, t * 5.2 - .35), i0 = min(3, Math.floor(w)), f = min(1, w - i0); SI.push(bi[i0], bi[i0 + 1], 0, 0); SW.push(1 - f, f, 0, 0); } } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = o + i * (m + 1) + j, b = a + 1, c = a + m + 1; I.push(a, b, c, b, c + 1, c); } };
  tube(.074, 9, 0, 0); tube(.1, 13, 3.3, 1); tube(.116, 11, 21.7, 1); const g = new T.BufferGeometry(); for (const [n, a, s] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['skinIndex', SI, 4], ['skinWeight', SW, 4]]) g.setAttribute(n, n === 'skinIndex' ? new T.Uint8BufferAttribute(a, s) : new T.Float32BufferAttribute(a, s)); g.setIndex(I); g.boundingSphere = new T.Sphere(V(0, 1.1, 0), 1.9); return g;
}

/* ---------- szőr ---------- */
const NOISE = `float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float wor(vec3 p){vec3 i=floor(p),f=fract(p);float d=1.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z),o=vec3(h31(i+g),h31(i+g+7.1),h31(i+g+3.7));d=min(d,length(g+o-f));}return d;}`;
const f1 = v => v.map(x => x.toFixed(4)).join(','), hl = hypot(...HD.HAX), hn = hypot(...HD.HNO), EYE = hp(HD.ES, HD.EN, .09 * HD.HW);
// tarka minta: 1 tobiano (a fehér átér a háton, a láb fehér), 2 overo (oldalról jön, a hát és a láb színes); a sörény is ebből számol. t: fajta, mag, határ
const TARKA = `float tarka(vec3 p,vec4 t){float sd=t.y;if(t.x<1.5){float a=vn(p*vec3(1.35,1.5,1.9)+sd)*.74+vn(p*vec3(3.6,3.2,4.)+sd*1.7)*.26;return a+smoothstep(1.25,1.6,p.y)*.1+smoothstep(.78,.4,p.y)*.6-smoothstep(.98,1.14,p.z)*smoothstep(1.5,1.62,p.y)*.5-t.z;}
 float m=vn(p*vec3(1.5,1.9,2.3)+sd),a=m*.62+vn(p*vec3(4.4,5.2,4.6)+sd*1.3)*.38;return a+.09-smoothstep(1.24,1.6,p.y+(vn(p.yzx*3.1+sd)-.5)*.3)*.34-smoothstep(.96,.6,p.y+(m-.5)*.3)*.42-smoothstep(.98,1.12,p.z)*.16-t.z;}`;
const COAT = `uniform vec3 uBody,uPt,uHi;uniform vec4 uSock,uF,uM,uN,uG,uL,uT;uniform vec3 uK;varying vec3 vR,vRN;varying float vPart,vAO;${NOISE}${TARKA}
vec3 coat(vec3 p,vec3 n,out float ro){float sd=uK.x,ax=abs(p.x),px=length(fwidth(p));ro=.5;vec3 c=uBody;float lo=vn(p*4.+sd),me=vn(p*vec3(2.1,1.7,1.9)+sd*2.);
 vec3 q=p-vec3(${f1(HD.H0)});float s=dot(q,vec3(${f1([0, HD.HAX[0] / hl / hl, HD.HAX[1] / hl / hl])})),u=dot(q,vec3(${f1([0, HD.HNO[0] / hn / hn, HD.HNO[1] / hn / hn])}));float hd=smoothstep(.96,1.02,p.z)*smoothstep(-.1,-.04,s);
 float he=smoothstep(.0,.2,s)*smoothstep(.9,1.05,p.z),mz=smoothstep(.4,.54,s)*hd,ey=length(vec3(ax,p.yz)-vec3(${f1(EYE)}));float hr=vn(vec3(p.x*150.,p.y*70.,p.z*170.));
 // világosabb has, könyök, lágyék és orr; sötétebb hát
 float has=smoothstep(1.16,.92,p.y+(me-.5)*.16)*smoothstep(.66,.84,p.y)*(1.-he);c=mix(c,uHi,uG.y*max(has,max(mz*.9,smoothstep(.055,.03,ey)*.7)));c*=.92+.16*lo;
 c=mix(c,c*.42,uG.x*smoothstep(1.05,1.55,p.y+(me-.5)*.5)*(1.-he*.6));c=mix(c,c*1.1,smoothstep(1.35,1.6,p.y)*.4*(1.-uG.x));
 // fekete láb: a pejnél a csánk és a lábtő fölé fut, a széle egyenetlen
 float leg=smoothstep(.88,.56,p.y+(me-.5)*.14);c=mix(c,uPt,leg*mix(.22,.97,uF.x));c=mix(c,uPt*.8,mz*mix(.3,.85,uF.x)*(1.-uG.y*.9));
 c=mix(c,uPt*.45,smoothstep(.045,.02,ey)*.35);
 // almázás: szürkéken erős, fényes pejeken és sárgákon alig látszik
 if(uF.y>0.||uF.y<0.&&px<.009){float am=uF.y>0.?uF.y:-uF.y*smoothstep(.009,.005,px),d=wor(p*vec3(15.,13.5,13.5)+vn(p*6.)*1.2+sd);float m=am*smoothstep(.62,1.,p.y)*(1.-he*.85)*(.4+.6*smoothstep(.3,.65,vn(p*2.6+sd*2.)));if(uF.y>0.){c=mix(c,c*.66,smoothstep(.38,.72,d)*m);c=mix(c,mix(c*1.25,vec3(.7,.71,.73),.5),smoothstep(.5,.2,d)*.75*m);}else{c=mix(c,c*1.3,smoothstep(.52,.2,d)*m);c=mix(c,c*.86,smoothstep(.5,.8,d)*m);}}
 // szürke: fehér szálak a sötét alapban, a fej előbb világosodik
 if(uN.z>0.){float g=uN.z;c=mix(c,vec3(.72,.72,.73),g*(.22+.5*smoothstep(.35,.7,hr))*(1.-leg*.55));c=mix(c,vec3(.7,.7,.7),g*he*.3*(1.-mz));}
 if(uG.w>0.&&px<.03){float d=wor(p*vec3(46.,40.,42.)+sd*3.);c=mix(c,vec3(.17,.075,.035),smoothstep(.27,.13,d+(hr-.5)*.08)*uG.w*(.35+.65*smoothstep(.3,.6,lo))*smoothstep(.3,.6,p.y));}
 // deres: finom fehér szálak a törzsön, sötét fej és láb, benne apró sötét foltok
 if(uF.z>0.){float m=(.2+.2*smoothstep(.25,.75,hr)+.12*(me-.5))*(1.-he*.96)*(1.-leg*.95);if(px<.012)m*=1.-.75*smoothstep(.16,.07,wor(p*vec3(9.,8.,8.)+sd*4.1))*smoothstep(.012,.007,px);c=mix(c,vec3(.46,.45,.46),m);}
 // vadas: hátszíj, vállkereszt, zebracsíkos láb, sötétebb fej
 if(uG.z>0.){vec3 dk=uPt*.9+uBody*.08;float b=smoothstep(.03,.017,ax+(hr-.5)*.006)*smoothstep(1.28,1.36,p.y)*smoothstep(.62,.5,p.z);b=max(b,smoothstep(.035,.012,abs(p.z-.36+(lo-.5)*.05))*smoothstep(1.18,1.4,p.y)*.55);
  float z=smoothstep(.15,.75,sin((p.y+(lo-.5)*.03)*78.))*smoothstep(.46,.54,p.y)*smoothstep(.84,.7,p.y)*.6;c=mix(c,dk,max(b,z)*uG.z);c=mix(c,c*.72,he*.45);}
 float wh=0.;
 if(uT.x>0.){float t=tarka(p,uT);wh=smoothstep(-.008,.01,t+(hr-.5)*.022);c=mix(c,c*.78,smoothstep(-.05,-.005,t)*.5);}
 // párducfolt: 1 takarós far, 2 egészen foltos, 3 hópelyhes, 4 alig foltos
 if(uL.x>0.){float b=vn(p*3.1+sd*1.3)*.2-.1,ex=uL.z;float m=uL.x<1.5?smoothstep(.03,-.03,p.z-ex+b*2.6+(vn(p*vec3(8.,9.,8.)+sd*1.9)-.5)*.3+(1.2-p.y)*sin(sd)*.5+(hr-.5)*.09)*smoothstep(.66,.86,p.y+b*1.6):uL.x<2.5||uL.x>3.5?smoothstep(.46,.72,p.y+b)*(1.-he*.5):0.;
  float vs=vn(p*2.3+sd),d=wor(p*vec3(10.5,10.,8.6)*(.86+.3*vs)+sd*2.3+vn(p*8.)*.5),d2=wor(p*vec3(21.,19.,18.)+sd*5.1+vn(p*12.)*.3),sz=.22+.2*vn(p*3.7+sd*2.);if(uL.x>3.5)sz-=.16;
  float e1=smoothstep(sz+.03,sz-.03,d+(hr-.5)*.06),e2=smoothstep(.2,.13,d2+(hr-.5)*.05)*(uL.x>3.5?.4:.9),sp=max(e1,e2),ha=smoothstep(sz+.11,sz+.02,d)*(1.-sp);
  vec3 w=vec3(.8,.78,.74)*(.93+.14*lo);w=mix(w,c,.06+.22*smoothstep(.45,.8,vn(p*5.+sd))*(1.-uL.w));vec3 dk=mix(uBody,uPt,.35)*.9;c=mix(c,mix(mix(w,mix(w,dk,.35),ha),dk,sp),m);
  float f=smoothstep(.2,.1,d2+(hr-.5)*.06)*smoothstep(.3,.6,vn(p*3.3+sd*1.1)+(uL.x>2.5&&uL.x<3.5?.22:-.05))*(1.-m)*smoothstep(.72,.95,p.y)*(1.-he*.9);c=mix(c,w,f*.85);c=mix(c,mix(vec3(.5,.34,.3),c,smoothstep(.35,.6,vn(p*48.))),mz*.5);}
 // lábjegyek: lábanként más magasság, ferde és csipkézett szél, hermelinfolt a pártán
 if(p.y<.72){bool fr=p.z>0.;float k=fr?(p.x>0.?uSock.x:uSock.y):(p.x>0.?uSock.z:uSock.w),id=(fr?1.:3.)+(p.x>0.?0.:1.);if(k>0.){float sl=(p.z-(fr?.51:-.69))*sin(sd+id*2.3)*.85*smoothstep(.1,.3,k),v=smoothstep(k+.007,k-.007,p.y+sl+(hr-.5)*.022+(vn(vec3(p.xz*26.,sd+id))-.5)*mix(.02,.11,smoothstep(.1,.45,k)));
  if(uN.w>0.&&px<.012&&p.y>.09&&sin(sd*3.+id*5.)>-.1)v*=1.-smoothstep(.27,.18,wor(vec3(p.x*30.,p.y*17.,p.z*30.)+sd+id))*smoothstep(.16,.12,p.y);wh=max(wh,v);}}
 // fejjegyek: csillag, csík vagy hóka, orrfolt; a középvonaltól kicsit elcsúszva
 if(hd>.5){float fr=smoothstep(.0,.03,u),x=p.x+uN.x*((vn(vec3(s*6.+sd,1.5,2.5))-.5)*.05+.006),y=(s-.205)*${hl.toFixed(3)},wb=vn(vec3(x*50.,s*38.,sd))-.5;
  if(uM.x>0.){float sh=fract(sd*1.37),r=mix(length(vec2(x,y*.85)),abs(x)*1.1+abs(y)*.72,smoothstep(.3,.6,sh));r+=(sh>.8?max(0.,-y)*.55:0.)+wb*uM.x*.5;float v=smoothstep(.0025,-.0025,r-uM.x+(hr-.5)*.006);wh=max(wh,v*fr*(uN.y>7.5?smoothstep(1.1,.2,r/uM.x)*(.22+.5*smoothstep(.45,.7,vn(vec3(p.x*520.,p.y*170.,p.z*170.)))):1.));}
  if(uM.y>0.){float ld=smoothstep(.045,.06,uM.y),e=min(s-mix(.15,.02,ld),uM.z-s),w=uM.y*(.82+.5*vn(vec3(s*8.+sd,3.,1.)))*(1.+.3*smoothstep(.34,.16,s)+.35*smoothstep(.42,.56,s)*step(.5,uM.z))*mix(.3,1.,smoothstep(0.,.07,e));
   float v=smoothstep(.003,-.003,abs(x)-w+(hr-.5)*.005+wb*.009)*smoothstep(-.006,.008,e+wb*.02);wh=max(wh,v*mix(fr,smoothstep(-.045,-.02,u+wb*.02),ld));}
  if(uM.w>0.){float r=length(vec2(x*1.1,(s-.535)*${hl.toFixed(3)}))+wb*.014;wh=max(wh,smoothstep(.003,-.003,r-uM.w+(hr-.5)*.005)*fr);}}
 wh*=uG.w>0.||uN.z>.6?.9:1.;vec3 W=vec3(.83,.81,.77);c=mix(c,W*(.93+.1*lo),wh);if(wh>.5)c=mix(c,vec3(.66,.42,.38),mz*.55);
 {float dt=1.-smoothstep(.22,.72,uK.z);if(dt>.01){float q=vn(p*4.1+sd*1.7)*.5+vn(p*11.+sd)*.3+vn(p*31.)*.2+smoothstep(1.5,.7,p.y)*.2;float m=smoothstep(.42,.98,q)*(1.-he*.8)*(.35+.65*vn(p*vec3(70.,38.,70.)));c=mix(c,mix(vec3(.33,.25,.165),c*.55,.35),m*.85*dt);c=mix(c,vec3(dot(c,vec3(.34))),.12*dt);}}
 float bu=0.;if(uK.y>1.5){float e=min(min(smoothstep(.98,1.,p.y+.02*sin(p.z*9.)),1.-he),1.-smoothstep(.0,.012,min(.235-abs(p.z+.06),p.y-1.38-.25*abs(p.z+.06))));vec3 k=mix(c,vec3(dot(c,vec3(.33))),.42);c=mix(c,k*1.12+vec3(.035),e*.85);bu=(1.-e)*.5;}else if(uK.y>0.)bu=uK.y;
 if(bu>0.){float f=vn(p*vec3(150.,34.,150.))*.6+vn(p*vec3(60.,15.,60.)+sd)*.4;c*=mix(1.,.72+.56*f,bu*.75);c=mix(c,c*1.1+vec3(.02,.014,.006),bu*.5);}
 c*=.9+.2*hr;ro=.6+(hr-.5)*.08+bu*.16;if(uL.y>0.){ro-=.2;c*=1.08+.1*(lo-.5);}
 if(hd>.5&&s>.38){vec2 nq=vec2((s-.5)*${hl.toFixed(3)},(u-.016)*${hn.toFixed(3)});nq=mat2(.94,.34,-.34,.94)*nq;float nl=length(nq/vec2(.0125,.0265));c=mix(c,vec3(.012,.007,.006),smoothstep(1.05,.62,nl)*smoothstep(.022,.034,ax));c=mix(c,c*1.18,smoothstep(1.55,1.2,nl)*smoothstep(1.02,1.2,nl)*step(.026,ax)*.5);
  float mt=clamp((s-.44)/.11,0.,1.),ml=abs(u-mix(-.056,-.043,mt))*${hn.toFixed(3)};c=mix(c,vec3(.02,.012,.01),smoothstep(.0045,.0012,ml)*smoothstep(.432,.446,s)*.85);}
 if(ey<.06){vec3 dq=vec3(0.,p.yz-vec2(${f1(EYE.slice(1))}));vec2 e=vec2(dot(dq,vec3(${f1([0, HD.HAX[0] / hl, HD.HAX[1] / hl])})),dot(dq,vec3(${f1([0, HD.HNO[0] / hn, HD.HNO[1] / hn])})));e=mat2(.961,-.276,.276,.961)*e;e/=1.14;float w=1.-pow(abs(e.x)/.0225,2.2);float d=e.y>0.?e.y-.0150*w:-e.y-.0105*w;c=mix(c,c*1.16,smoothstep(.013,.009,d)*smoothstep(.003,.006,d));c=mix(c,c*.5,smoothstep(.0035,.0,abs(d-.0125))*step(0.,e.y)*.8);c=mix(c,mix(uPt*.3,vec3(.02),.5),smoothstep(.0045,.0025,d));if(d<.0006){float r=length(e*vec2(.8,1.));float bl=mod(uN.y,8.);bool kek=p.x>0.?mod(bl,4.)>1.5:bl>3.5;c=kek?mix(vec3(.012,.012,.016),vec3(.13,.21,.28),smoothstep(.0045,.0085,length(e*vec2(.72,1.1)))):mix(vec3(.012,.007,.005),vec3(.075,.034,.014),smoothstep(.002,.014,r)*.8);c+=vec3(.16,.2,.25)*smoothstep(.004,-.006,abs(e.y-.007)-.002)*.35;c=mix(c,vec3(1.),smoothstep(.0034,.0022,length(e-vec2(-.0045,.0062))));ro=.07;}}
 if(p.y<.088){float st=vn(vec3(p.x*16.,p.y*240.,p.z*16.));c=mix(vec3(.085,.07,.058),vec3(.42,.34,.25),wh*.85)*(.8+.35*st);ro=.42;}else if(p.y<.105)c*=mix(.62,.84,wh);
 return c;}`;
const mats = new Set();
function coatMat(K) {
  const m = new T.MeshStandardMaterial({ roughness: .52, metalness: 0, envMapIntensity: .55 }), Q = a => ({ value: new T.Vector4(...a) }), U = m.userData.U = { uBody: { value: K.body }, uPt: { value: K.pt }, uHi: { value: K.hi }, uSock: Q(K.socks), uF: Q([K.pts, K.dap, K.roan, 0]), uK: { value: V(K.s, 0, K.shine) }, uL: Q(K.leo), uM: Q(K.face), uN: Q(K.misc), uG: Q(K.ext), uT: Q(K.tob) };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aPart,aAO;varying vec3 vR,vRN;varying float vPart,vAO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=position;vRN=normal;vPart=aPart;vAO=aAO;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + COAT).replace('#include <color_fragment>', `float cRo;vec3 cc=coat(vR,normalize(vRN),cRo);if(vPart>1.5)cc=mix(uPt*.35,vec3(.32,.2,.17),.35);cc*=vPart>.5&&vPart<1.5?1.:mix(.32,1.,vAO*vAO);diffuseColor.rgb=cc;`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(cRo,cRo*.8,uK.z);').replace('#include <opaque_fragment>', `{float rim=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);outgoingLight+=cc*rim*.35*(vPart>.5?0.:1.);}\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'szor9'; return m;
}
const HAIR = `float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`;
function hairMat(col, len = 1, tp = .35, full = 0, tob = [0, 0, 0, 0]) {
  const m = new T.MeshStandardMaterial({ roughness: .58, side: T.DoubleSide, envMapIntensity: .5, alphaTest: .5 }), U = m.userData.U = { uC: { value: col }, uL: { value: len }, uT: { value: tp }, uFl: { value: full }, uW: { value: new T.Vector4(...tob) } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vH;varying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvH=uv;vP=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uC;uniform float uL,uT,uFl;uniform vec4 uW;varying vec2 vH;varying vec3 vP;' + NOISE + TARKA + HAIR).replace('#include <color_fragment>', `float hv=vH.y/uL;float a1=hh(vec2(floor(vH.x*26.),1.)),a2=hh(vec2(floor(vH.x*61.),3.));float near=smoothstep(.02,.004,fwidth(vH.x));float id=floor(vH.x+.5),lk=hh(vec2(id,7.)),ex=abs(fract(vH.x+.5)-.5);float cut=mix(.7+.3*lk,.84+.16*lk,uFl);if(hv>cut||ex>.5*(1.05-smoothstep(cut*uT,cut,hv)*mix(.75,1.,lk))||(near>.4&&hv>uT-.1&&a2<(hv-uT+.1)*mix(.5,1.5,uFl)))discard;float md=smoothstep(.16,.05,fwidth(vH.x)),sx=vH.x*9.,s0=hh(vec2(floor(sx),5.)),s1=hh(vec2(floor(sx)+1.,5.)),sm=mix(s0,s1,smoothstep(.2,.8,fract(sx)));vec3 hC=uC;if(uW.x>0.){vec3 hp=vec3(0.,vP.y+(uFl<.5?.05:0.),vP.z);hC=mix(hC,vec3(.7,.67,.6),smoothstep(-.03,.03,tarka(hp,uW)+(lk-.5)*.05));}diffuseColor.rgb=hC*(.42+.26*lk+.62*sm*md+.31*(1.-md)+.22*a1*near+.16*a2*near)*(.72+.5*smoothstep(0.,.7,hv))+vec3(.014)*sm;`).replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directSpecular*=.3;reflectedLight.indirectSpecular*=.3;'); };
  m.customProgramCacheKey = () => 'haj7'; return m;
}
const plain = {}; const mat = (c, r = .6, o = {}) => plain[c + '|' + r] ||= new T.MeshStandardMaterial({ color: c, roughness: r, envMapIntensity: .5, ...o });

/* ---------- nyereg, kengyel, alátét ---------- */
// bőrszínek: [bőr, érdesség, cérna]; a kantár és a szár a nyereg színét követi. q: 1 részletes, 0 távolra való modell
const LEA = { uni: [0x5b321c, .5, 0xd9c29a], poni: [0x7b4727, .5, 0xe6d2a8], ugro: [0x96542a, .5, 0xf0dcb4], dij: [0x1d1a1b, .4, 0xb9b4ac], terep: [0x4a3b2c, .68, 0xc9a56a], western: [0x8a4e24, .55, 0xf0d9a8] };
const leas = {}, leather = k => leas[k] ||= Z.leatherMat(...(LEA[k] || LEA.uni)), STL = new T.MeshStandardMaterial({ color: 0xc9ccd2, roughness: .24, metalness: .9, vertexColors: true, envMapIntensity: .8 }), steel = () => STL, shape = k => k === 'ugro' || k === 'dij' || k === 'western' ? k : 'uni', sadGeo = (k, q, up) => Z.saddle(lazy().B, LEA[k] ? k : 'uni', q, up), FAT = P => P.p > 6.6 && P.p < 7.5 ? 1 : 0;
const PADC = `uniform vec3 pA,pB,pT;uniform float pP;varying vec2 vQ;varying float vA;float pH=0.;float ph(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 padc(out float ro){float X=vQ.x,Y=vQ.y-.3,e=vA,w=max(fwidth(X),fwidth(Y));vec3 c=pA;ro=.88;float fz=ph(floor(vec2(X,Y)*420.));
 if(pP<.5){}else if(pP<1.5){c=mix(pA,pT,smoothstep(-w,w,abs(fract(X/.082)-.5)*.082-.0205));}
 else if(pP<2.5){float a=smoothstep(-w,w,abs(fract(X/.13)-.5)*.13-.034),b=smoothstep(-w,w,abs(fract(Y/.13)-.5)*.13-.034);c=mix(pA,pT,(a+b)*.5);float l=min(abs(fract(X/.13+.27)-.5),abs(fract(Y/.13+.27)-.5))*.13;c=mix(vec3(.9,.78,.36),c,smoothstep(.002,.002+w,l));}
 else if(pP<3.5){vec2 u=vec2(X/.11+Y/.15,X/.11-Y/.15);float k=mod(floor(u.x)+floor(u.y),2.);c=mix(pA,pT,k*.8);vec2 g=abs(fract(u+.5)-.5);c=mix(pB,c,smoothstep(.02,.02+w*9.,min(g.x,g.y)));}
 else if(pP<4.5){vec2 u=vec2(X,Y)/.075;u.x+=step(1.,mod(u.y,2.))*.5;vec2 g=fract(u)-.5;c=mix(pT,pA,smoothstep(.24,.24+w*14.,length(g)));}
 else if(pP<5.5){c=pB;c=mix(c,pA,step(.024,e)*step(e,.062));c=mix(c,pT,step(.1,e)*step(e,.138));}
 else if(pP<6.5){vec2 u=vec2(X/.15,Y/.17);u.y+=step(1.,mod(u.x,2.))*.5;vec2 id=floor(u),g=fract(u)-.5;float r=length(g),a=atan(g.y,g.x);float pt=.17+.15*pow(abs(cos(a*2.5+id.x*.7)),.55);vec3 fl=mix(pT*.7,pT*1.15,smoothstep(.09,.27,r));vec2 lg=abs(g);lg=mat2(.8,.6,-.6,.8)*(lg-vec2(.33,.3));float lf=1.-smoothstep(.75,.75+w*30.,length(lg/vec2(.17,.07)));c=mix(c,pP>6.2?pB:vec3(.10,.36,.14),lf);c=mix(c,fl,smoothstep(.0,w*9.,pt-r));c=mix(c,vec3(.95,.72,.2),smoothstep(.0,w*9.,.09-r));}
 else if(pP<7.5){float n=ph(floor(vec2(X,Y)*150.))*.5+ph(floor(vec2(X,Y)*70.))*.5;c=mix(pA*.72,pT,n);vec2 q=vec2(X,Y)*85.,i=floor(q),f=fract(q);f=f*f*(3.-2.*f);pH=.006*mix(mix(ph(i),ph(i+vec2(1,0)),f.x),mix(ph(i+vec2(0,1)),ph(i+vec2(1,1)),f.x),f.y);return c;}
 if(pP>8.5&&pP<9.5){/* préri: lépcsős rombusz, alul csíkok és fogazás */float s=.014,b=.452-abs(X);vec2 u=vec2(abs(abs(X)-.21),abs(Y-.05));u=(floor(u/s)+.5)*s;float d=u.x+u.y*.72;c=mix(c,pT,step(d,.125));c=mix(c,pB,step(d,.1));c=mix(c,pA*1.1,step(d,.072));c=mix(c,pT,step(d,.03));float z=(floor(abs(fract(Y/.072)-.5)*.144/.0085)+.5)*.0085;c=mix(c,pB,step(b,.1)*step(.02,b));c=mix(c,pT,step(.03,b)*step(b,.03+z));c=mix(c,pA,step(.03,b)*step(b,.022+z*.5));c=mix(c,pT,step(.1,b)*step(b,.112));float f=min(Y+.3,.402-Y);c=mix(c,pB,step(f,.03)*step(.012,f)*step(.112,b));}
 else if(pP>9.5&&pP<10.5){/* szerape: sokszínű csíkok */float y=Y/.034,i=floor(y),f=fract(y);float k=mod(i,8.);vec3 a=k<1.?pA:k<2.?pT:k<3.?vec3(.72,.12,.08):k<4.?pB:k<5.?vec3(.86,.36,.05):k<6.?pA*.6:k<7.?vec3(.9,.86,.76):pB;c=a*mix(.86,1.06,step(.5,fract(y*3.)));c*=.93+.12*ph(floor(vec2(X,Y)*vec2(90.,330.)));}
 else if(pP>10.5){/* tehénfolt */vec2 q=vec2(X,Y)*8.5,i=floor(q),f=fract(q);f=f*f*(3.-2.*f);float n=mix(mix(ph(i),ph(i+vec2(1,0)),f.x),mix(ph(i+vec2(0,1)),ph(i+vec2(1,1)),f.x),f.y);q*=2.3;i=floor(q);f=fract(q);f=f*f*(3.-2.*f);n=n*.72+.28*mix(mix(ph(i),ph(i+vec2(1,0)),f.x),mix(ph(i+vec2(0,1)),ph(i+vec2(1,1)),f.x),f.y);c=mix(pA,pB,smoothstep(.53,.53+w*6.+.012,n));c*=.9+.16*ph(floor(vec2(X*260.,Y*60.)));return c;}
 if(pP>8.5&&pP<10.5){c*=.9+.14*ph(floor(vec2(X,Y)*210.));c=mix(c*.8,c,smoothstep(.0,.012,e));return c;}
 if(pP<.5||pP>7.5){vec2 u=vec2(X/.058+Y/.058,X/.058-Y/.058);vec2 g=abs(fract(u)-.5);float q=min(.5-g.x,.5-g.y);c*=mix(.74,1.05,smoothstep(.0,.16,q));pH=.0042*sqrt(clamp(q*2.6,0.,1.))*smoothstep(.019,.026,e);}
 float bd=smoothstep(.019+w,.019,e);pH+=.003*sqrt(clamp(1.-pow(abs(e-.0095)/.0105,2.),0.,1.));c=mix(c,pB,bd);c=mix(c,pB*.55,smoothstep(w,0.,abs(e-.021)-.001)*.6);c*=.93+.1*fz;return c;}`;
const padMats = {}; export function padMat(P) { const k = [P.a, P.b, P.t, P.p].join(); if (padMats[k]) return padMats[k]; const m = padMats[k] = new T.MeshStandardMaterial({ roughness: .88, side: T.DoubleSide, envMapIntensity: .45 }), U = { pA: { value: C(P.a) }, pB: { value: C(P.b) }, pT: { value: C(P.t) }, pP: { value: P.p } }; m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ;attribute float aE;varying float vA;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=uv;vA=aE;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + PADC).replace('#include <color_fragment>', 'float pRo;diffuseColor.rgb=padc(pRo);').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=pRo;').replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
 {float h=pH*smoothstep(.006,.0015,max(fwidth(vQ.x),fwidth(vQ.y)));vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(h)*r1+dFdy(h)*r2));}`); }; m.customProgramCacheKey = () => 'alatet5'; return m; }
const PLAIN = c => ({ a: c, b: 0xf4f1ea, t: c, p: 8 });
// nyereg és alátét önmagában: a nyergeskamrához és a boltképekhez. A kengyel ilyenkor fel van húzva
export function saddleMesh(k, q = 1) { const G = new T.Group(), m = new T.Mesh(sadGeo(k, q, true), [leather(k), steel()]); m.castShadow = m.receiveShadow = true; m.position.y = -1.42; G.add(m); if (k === 'poni') G.scale.setScalar(.8); return G; }
export function padMesh(P, k = 'uni') { const m = new T.Mesh(Z.pad(lazy().B, k, FAT(P)), padMat(P)); m.castShadow = m.receiveShadow = true; m.position.y = -1.42; const G = new T.Group(); G.add(m); return G; }
// kantár önmagában, a hámfalra; a tarkószíj a (0, 0, 0) pontban
export function bridleMesh(k = 'uni', q = 1) { const G = new T.Group(), g = lazy(), H = new T.Group(); H.add(new T.Mesh(Z.bridle(g.B, q, k === 'western' ? 1 : 0), [leather(k), steel()])); for (const p of DAT.bits) H.add(new T.Mesh(bitGeo(p), steel())); for (const m of H.children) m.castShadow = m.receiveShadow = true; const t = g.B.head(-.05, 0); H.position.set(-t[0], -t[1], -t[2]); G.add(H); return G; }
const bitg = {}, bitGeo = p => bitg[p[0] > 0] ||= Z.bit(p, [1, 0, 0]);

/* ---------- téli takaró: a test hálójának törzsre eső része, kicsit a szőr fölött; a pontos szélét a festék vágja ki ---------- */
const RUGR = `float rugE(vec3 p){float lo=1.0+.05*smoothstep(-.5,.5,p.z)-.05*cos(p.z*3.4);float a=p.y-lo;float b=.56-(p.z+(p.y-1.2)*.62);float c=p.z+.93-.12*smoothstep(1.35,1.1,p.y);return min(a,min(b,c));}`;
const rugG = []; function rugGeo(q) { if (rugG[q]) return rugG[q]; const src = lazy().lod[q], P = src.attributes.position, N = src.attributes.normal, I = src.index, ix = [], in1 = i => { const y = P.getY(i), z = P.getZ(i); return y > .86 && z > -1.02 && z + (y - 1.2) * .62 < .7 && !(y < 1.02 && abs(P.getX(i)) < .06 && z < -.35); }; for (let i = 0; i < I.count; i += 3) { const a = I.getX(i), b = I.getX(i + 1), c = I.getX(i + 2); if (in1(a) && in1(b) && in1(c)) ix.push(a, b, c); } const g = new T.BufferGeometry(), p = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const k = .032 - .012 * ss(P.getY(i), 1, 1.3); p[i * 3] = P.getX(i) + N.getX(i) * k; p[i * 3 + 1] = P.getY(i) + N.getY(i) * k; p[i * 3 + 2] = P.getZ(i) + N.getZ(i) * k; } g.setAttribute('position', new T.BufferAttribute(p, 3)); for (const k of ['normal', 'skinIndex', 'skinWeight']) g.setAttribute(k, src.attributes[k]); g.setIndex(ix); g.userData.sh = 1; return rugG[q] = g; }
const rugM = {}; function rugMat(a, b) { const k = a + '|' + b; if (rugM[k]) return rugM[k]; const m = rugM[k] = new T.MeshStandardMaterial({ roughness: .9, side: T.DoubleSide, envMapIntensity: .4 }); m.onBeforeCompile = s => { s.uniforms.rA = { value: C(a) }; s.uniforms.rB = { value: C(b) }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 rA,rB;varying vec3 vG;' + RUGR).replace('#include <color_fragment>', `float rE=rugE(vG);if(rE<0.)discard;vec2 u=vec2(vG.z,vG.y)/.11;vec2 g=abs(fract(u+.5)-.5);float q=min(.5-g.x,.5-g.y);vec3 rc=rA*mix(.8,1.06,smoothstep(0.,.12,.5-max(g.x,g.y)));float st=step(abs(vG.y-1.3),.012)+step(abs(vG.y-1.25),.004);rc=mix(rc,rB,min(1.,st)*.9);rc=mix(rc,rB,1.-smoothstep(.028,.032,rE));rc*=.9+.12*fract(sin(dot(floor(vG.zy*320.),vec2(12.98,78.23)))*43758.5);diffuseColor.rgb=rc;`); }; m.customProgramCacheKey = () => 'takaro1'; return m; }

/* ---------- összeállítás ---------- */
// K: szín és jegyek; o: { s, w, hair, hs, baby, pad, braid }
const reins = {}, reinMat = k => reins[LEA[k] ? k : 'uni'] ||= new T.MeshStandardMaterial({ color: (LEA[k] || LEA.uni)[0], roughness: .55, envMapIntensity: .5, side: T.DoubleSide });
export function buildHorse(K, o) {
  const g = lazy(), G = new T.Group(), rig = new T.Group(), { m, sk } = skeleton(), R = { K, b: m, sk, rig, s: o.s, ph: Math.random(), graze: 0, mode: '', w: 0, lead: 1, ear: Math.random() * 9 }; G.add(rig); rig.add(m.root);
  const cm = coatMat(K), hm = hairMat(K.mane, o.hair > 1 ? 1 : o.hair < 1 ? .42 : .72, .35, 0, K.tob); R.mats = [cm, hm]; const skin = (ge, mt, sh = true) => { const q = new T.SkinnedMesh(ge, mt); q.bind(sk, new T.Matrix4()); q.castShadow = sh; q.receiveShadow = sh; q.boundingSphere = new T.Sphere(V(0, 1.2, .1), 2.3); ge.userData.sh = 1; rig.add(q); return q; };
  R.hi = skin(g.lod[0], cm); R.lo = skin(g.lod[1], cm); R.hi.visible = false; R.mane = skin(g.mane, hm); const tm = hairMat(K.tail || K.mane, o.baby > .3 ? .6 : 1, .8, 1, K.tob); R.mats.push(tm); R.tailM = skin(g.tail, tm, false); R.tailM.castShadow = true; R.plait = skin(g.braid, mat(K.mane.getHex(), .55), false); R.plait.visible = false;
  const tack = R.tack = new T.Group(); tack.visible = false; const cp = PIV.chest; tack.position.set(-cp[0], -cp[1], -cp[2]); m.chest.add(tack); const put = (ge, mt, p, sh) => { const q = new T.Mesh(ge, mt); ge.userData.sh = 1; q.castShadow = !!sh; q.receiveShadow = true; p.add(q); return q; };
  R.pad = skin(Z.pad(g.B), padMat(PLAIN(0x5a2a6b)), false); R.pad.receiveShadow = true; tack.add(R.pad); R.gir = put(Z.girth(g.B), [leather('uni'), steel()], tack); R.sad = put(sadGeo('uni', 1), [leather('uni'), steel()], tack, true);
  // kengyelek és szíjak: a lovas talpa alá kerülnek (ankle: a boka helye a lovas helyzetéből), lovas nélkül egyenesen lógnak
  const N = 6, W = .0125, sg = new T.BufferGeometry(), F = n => new T.BufferAttribute(new Float32Array(N * 8 * n), n); { const ix = [], nr = F(3), uv = F(2), cl = F(3); for (let e = 0; e < 2; e++) for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { const a = (e * N + i) * 4 + j; nr.setXYZ(a, e ? -1 : 1, 0, [-.7, -.2, .2, .7][j]); uv.setXY(a, 9, i * .05); cl.setXYZ(a, .85, .85, .85); if (i < N - 1 && j < 3) e ? ix.push(a, a + 1, a + 4, a + 1, a + 5, a + 4) : ix.push(a, a + 4, a + 1, a + 1, a + 4, a + 5); } sg.setAttribute('position', F(3)); sg.setAttribute('normal', nr); sg.setAttribute('uv', uv); sg.setAttribute('color', cl); sg.setIndex(ix); }
  R.lea = put(sg, leather('uni'), tack, true); sg.userData.sh = 0; R.lea.frustumCulled = false; R.irn = [0, 1].map(() => put(Z.stirrup(g.B), steel(), tack, true)); let last = ''; const foot = new T.Vector3(), eye = new T.Vector3();
  R.stirrup = (x, y, z, rx = 0, ry = 0) => { const key = (x * 400 | 0) + ',' + (y * 400 | 0) + ',' + (z * 400 | 0) + ',' + (rx * 60 | 0); if (key === last) return; last = key; const P = sg.attributes.position; for (let e = 0; e < 2; e++) { const s = e ? -1 : 1, q = R.irn[e]; q.rotation.set(rx, s * ry, 0, 'YXZ'); foot.set(0, -.071, .098).applyEuler(q.rotation); if (!ry) foot.set(0, 0, 0); q.position.set(s * x + foot.x, y + foot.y, z + foot.z); eye.set(0, .134, 0).applyEuler(q.rotation).add(q.position); for (let i = 0; i < N; i++) { const t = i / (N - 1), Y = lerp(R.ly || 1.5, eye.y, t), Zz = lerp(.05, eye.z, t), X = max(lerp(.2, abs(eye.x), t * t * t), Z.flapX(g.B, Zz, Y)); for (let j = 0; j < 4; j++) P.setXYZ((e * N + i) * 4 + j, s * (X + (j % 3 ? .005 : 0)), Y, Zz + [-1, -.8, .8, 1][j] * W); } } P.needsUpdate = true; };
  const br = R.bridle = new T.Group(); br.visible = false; const q = PIV.head; br.position.set(-q[0], -q[1], -q[2]); m.head.add(br); R.brd = put(Z.bridle(g.B), [leather('uni'), steel()], br); for (const p of DAT.bits) put(bitGeo(p), steel(), br);
  // nyereg fajtája és alátét (szám: egyszínű, objektum: minta); távolról egyszerűbb modell
  const fit = R.fit = () => { const k = LEA[R.sadK] ? R.sadK : 'uni', P = R.padP || PLAIN(0x5a2a6b), q = R.near === false ? 0 : 1, l = leather(k); R.pad.geometry = Z.pad(g.B, shape(k), FAT(P)); R.pad.material = padMat(P); R.sad.geometry = sadGeo(k, q); R.gir.geometry = Z.girth(g.B, shape(k), q); R.brd.geometry = Z.bridle(g.B, q, k === 'western' ? 1 : 0); const ly = k === 'western' ? 1.15 : 1.5; if (R.ly !== ly) { R.ly = ly; last = ''; } R.sad.material[0] = R.gir.material[0] = R.brd.material[0] = R.lea.material = l; for (const m of R.irn) { m.geometry = Z.stirrup(g.B, q, Z.WIDE(k)); m.material = k === 'western' ? l : steel(); } if (!R.rider) R.stirrup(.325, 1.0, .05); if (R.rein) R.rein.material = reinMat(k); };
  R.setTack = (k, pad) => { if (pad != null) R.padP = typeof pad === 'number' ? PLAIN(pad) : pad; R.sadK = k; fit(); };
  // zabla és kéz közti szár: két lágyan lógó szíj, minden képkockán a helyére számolva
  R.rein = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(3 * 9 * 2 * 3), 3)), reinMat('uni')); { const ix = []; for (let s = 0; s < 3; s++) for (let i = 0; i < 8; i++) { const a = s * 18 + i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } R.rein.geometry.setIndex(ix); R.rein.geometry.setAttribute('normal', new T.BufferAttribute(new Float32Array(162).map((_, i) => i % 3 === 0 ? 1 : 0), 3)); } R.rein.frustumCulled = false; R.rein.visible = false; rig.add(R.rein);
  R.setTack(o.sad || 'uni', o.pad); G.scale.set(o.s * o.w, o.s, o.s); R.hs = (o.hs || 1); if (o.baby) { const y = o.baby; rig.scale.set(1 - y * .16, 1, 1 - y * .2); R.leg = 1 + y * .1; R.hs *= 1 + y * .06; R.nk = 1 - y * .16; R.mane.visible = y < .85; } m.head.scale.setScalar(R.hs); G.userData = R; R.detail = v => { R.hi.visible = v; R.lo.visible = !v; if (R.near !== v) { R.near = v; fit(); if (R.rugs) R.rugs.geometry = rugGeo(v ? 0 : 1); } }; R.braid = v => { R.plait.visible = v; R.mane.visible = !v; }; R.clean = v => { cm.userData.U.uK.value.z = v; }; R.coat = v => { cm.userData.U.uK.value.y = v; }; R.rug = (on, a = 0x2f4f7a, b = 0xf4f1ea) => { if (!on) { if (R.rugs) R.rugs.visible = false; return; } if (!R.rugs) { R.rugs = skin(rugGeo(1), rugMat(a, b)); doze(R.rugs); } R.rugs.visible = true; R.rugs.material = rugMat(a, b); R.rugs.geometry = rugGeo(R.near === false ? 1 : 0); }; for (const q of [G, rig, R.hi, R.lo, R.mane, R.plait, tack, R.rein]) doze(q); return G;
}
export function freeHorse(G) { const R = G.userData; if (R?.mats) { R.mats.forEach(m => m.dispose()); R.sk.dispose(); R.rein.geometry.dispose(); R.lea.geometry.dispose(); } }

/* ---------- lábak ---------- */
const dir = a => [-cos(a), -sin(a)], ang = (y, z) => atan2(-z, -y), rot = (y, z, a) => [y * cos(a) - z * sin(a), y * sin(a) + z * cos(a)], vec = (a, b) => [b[1] - a[1], b[2] - a[2]], len = v => hypot(v[0], v[1]);
const F0 = { sh: vec(J.scap, J.shoulder), hu: vec(J.shoulder, J.elbow), fo: vec(J.elbow, J.knee), ca: vec(J.knee, J.ffet), pa: vec(J.ffet, J.fcor), ho: vec(J.fcor, J.ftoe) }, Q0 = { fe: vec(J.hip, J.stifle), ti: vec(J.stifle, J.hock), ca: vec(J.hock, J.hfet), pa: vec(J.hfet, J.hcor), ho: vec(J.hcor, J.htoe) };
const Fl = {}, Fa = {}, Ql = {}, Qa = {}; for (const k in F0) { Fl[k] = len(F0[k]); Fa[k] = ang(...F0[k]); } for (const k in Q0) { Ql[k] = len(Q0[k]); Qa[k] = ang(...Q0[k]); }
// hátsó láb: a térd és a csánk együtt hajlik (kölcsönös szalagrendszer), ezért egy szám adja a hosszát
const bs0 = Qa.ti - Qa.fe, bh0 = Qa.ti - Qa.ca, LUT = []; { for (let i = 0; i <= 80; i++) { const f = -.62 + i / 80 * 1.95, a = bs0 + f, b = a - (bh0 + f * 1.02), d1 = dir(0), d2 = dir(a), d3 = dir(b), y = d1[0] * Ql.fe + d2[0] * Ql.ti + d3[0] * Ql.ca, z = d1[1] * Ql.fe + d2[1] * Ql.ti + d3[1] * Ql.ca; LUT.push([hypot(y, z), f, ang(y, z)]); } }
const hindBend = d => { if (d >= LUT[0][0]) return LUT[0]; let a = 0, b = 80; while (b - a > 1) { const m = a + b >> 1; LUT[m][0] > d ? a = m : b = m; } const k = (LUT[a][0] - d) / (LUT[a][0] - LUT[b][0] || 1); return [d, lerp(LUT[a][1], LUT[b][1], k), lerp(LUT[a][2], LUT[b][2], k)]; };
const REST = [[J.ffet[1], J.ffet[2]], [J.ffet[1], J.ffet[2]], [J.hfet[1], J.hfet[2]], [J.hfet[1], J.hfet[2]]];

/* ---------- járásmódok ----------
 len: teljes ütem alatt megtett út (m), d: támaszkodási arány [elöl, hátul], c: földet érés ideje [BE, JE, BH, JH], lift: a csüd emelkedése lendítésben, over: a láb előrenyúlása letevés előtt */
export const GAITS = {
  walk:     { len: 1.75, d: [.62, .62], c: [.25, .75, 0, .5], lift: [.062, .06], over: [.03, .02], bob: .012, bobAt: .3, two: 1, cp: .012, nod: .055, neck: [.1, .02, 0], head: -.02, tail: .06 },
  trot:     { len: 2.7, d: [.4, .4], c: [.01, .51, .49, -.01], lift: [.17, .13], over: [.09, .03], bob: .034, bobAt: .2, two: 1, neck: [.02, .02, .03], head: .08, tail: .2 },
  collect:  { len: 2.35, d: [.43, .42], c: [.015, .515, .485, -.015], lift: [.21, .16], over: [.05, .03], bob: .038, bobAt: .21, two: 1, neck: [-.2, .1, .28], vert: -.13, tail: .16, sit: .3 },
  extend:   { len: 3.55, d: [.36, .36], c: [.01, .51, .49, -.01], lift: [.17, .14], over: [.2, .05], bob: .045, bobAt: .18, two: 1, neck: [-.1, .08, .2], vert: -.26, tail: .24, sit: .1 },
  passage:  { len: 1.75, d: [.47, .5], c: [.03, .53, .47, -.03], lift: [.3, .2], over: [.02, .03], hold: 1, bob: .055, bobAt: .24, two: 1, neck: [-.26, .1, .32], vert: -.09, tail: .22, sit: .6 },
  piaffe:   { len: .1, d: [.57, .55], c: [0, .5, .51, .01], lift: [.27, .17], over: [0, 0], hold: 1, bob: .022, bobAt: .25, two: 1, neck: [-.28, .1, .34], vert: -.08, tail: .2, sit: 1 },
  canter:   { len: 3.7, d: [.3, .3], can: 1, lift: [.16, .12], over: [.1, .06], bob: .045, bobAt: .4, pitch: .07, neck: [.05, .02, 0], nod: .09, head: .04, tail: .42 },
  ccanter:  { len: 2.3, d: [.38, .4], can: 1, lift: [.2, .13], over: [.04, .03], bob: .042, bobAt: .42, pitch: .085, neck: [-.2, .1, .3], nod: .045, vert: -.13, tail: .26, sit: .45 },
  gallop:   { len: 5.2, d: [.24, .24], can: 2, lift: [.17, .16], over: [.16, .1], bob: .04, bobAt: .42, pitch: .06, neck: [.26, .08, -.02], nod: .12, head: -.08, tail: .6 },
};
export const STRIDE = { walk: 1.75, trot: 2.7, canter: 3.7, collect: 2.35, extend: 3.55, passage: 1.75, piaffe: .1, ccanter: 2.3, gallop: 5.2 };
// vágta: 3 ütem, utána lebegés. Bal kézre: jobb hátsó, bal hátsó + jobb első, végül a bal első.
const CAN = [null, [.5, .28, .26, 0], [.46, .3, .13, 0]];
const seat = (q, a = .55) => sin(PI * min(1, q)) ** a;
function step(O, i, u, g, o) { // egy láb célja: O = [y, z, csüdszög, pataszög, oldalirány]
  const fr = i < 2, R0 = REST[i], S = g.len * (o.amp ?? 1) * (fr ? g.d[0] : g.d[1]), d = fr ? g.d[0] : g.d[1], P = fr ? F0 : Q0, cor = fr ? J.fcor : J.hcor, toe = fr ? J.ftoe : J.htoe, mid = (fr ? .0 : .03) + (o.under || 0) * (fr ? 0 : .08), side = (o.side || 0) * d;
  const st = q => { // támaszkodás: a pata síkban áll, a csüd megül, a végén átbillen
    const bz = cor[2] + mid + S * (.5 - q), ld = sin(PI * clamp(q * 1.08, 0, 1)) * (g.len > 2.5 ? 1 : .7), br = ss(q, .74, 1), ho = br * br * .62, pa = -.32 * ld * (1 - br) + br * .5; const t0 = toe[2] - cor[2], ty = cor[1], c = rot(ty, -t0, ho), cy = c[0], cz = bz + t0 + c[1], f = rot(...P.pa, pa); return [cy - f[0], cz - f[1], pa, ho]; };
  if (u < d) { const q = u / d, s = st(q); O[0] = s[0]; O[1] = s[1]; O[2] = s[2]; O[3] = s[3]; O[4] = side * (.5 - q); O[5] = 0; return; }
  const q = (u - d) / (1 - d), a = st(1), b = st(0), H = (fr ? g.lift[0] : g.lift[1]) * (o.lift ?? 1), ov = (fr ? g.over[0] : g.over[1]) * (o.amp ?? 1);
  // lendítés: gyors emelés, előrevitel, a letevés előtt visszahúzás; „hold” esetén a láb a csúcson megáll (passzázs, piaffe)
  const e = g.hold ? ss(q, .08, .82) : ss(q, .02, .86), z = lerp(a[1], b[1], e) + ov * sin(PI * clamp((q - .42) / .58, 0, 1)), h = g.hold ? ss(q, 0, .34) * (1 - ss(q, .6, 1)) : fr ? ss(q, 0, .36) * (1 - ss(q, .42, 1)) * 1.02 : ss(q, 0, .4) * (1 - ss(q, .4, 1)) * 1.02;
  O[0] = lerp(a[0], b[0], ss(q, 0, .7)) + H * h; O[1] = z; O[5] = h; const fl = sin(PI * clamp(q * 1.12, 0, 1)); O[2] = lerp(a[2], b[2], q) + fl * (fr ? .75 : .62); O[3] = lerp(a[3], b[3], q) + fl * (fr ? 1.0 : .8); O[4] = side * (q - .5) * (1 + .3 * fl); if (fr) O[2] = O[2]; O[6] = fl;
}
const leg = () => [0, 0, 0, 0, 0, 0, 0], NEW = () => ({ L: [leg(), leg(), leg(), leg()], y: 0, z: 0, pit: 0, cp: 0, lp: 0, pp: 0, n: [0, 0, 0], h: 0, tail: 0, bend: 0, roll: 0 });
const FX = ['y', 'z', 'pit', 'cp', 'lp', 'pp', 'h', 'tail', 'bend', 'roll'], cp5 = (a, b, k) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) a.L[i][j] = lerp(b.L[i][j], a.L[i][j], k); for (const f of FX) a[f] = lerp(b[f], a[f], k); for (let j = 0; j < 3; j++) a.n[j] = lerp(b.n[j], a.n[j], k); };
const key = (K, k) => { let i = 0; while (i < K.length - 2 && K[i + 1][0] < k) i++; const a = K[i], b = K[i + 1], t = ss(k, a[0], b[0]); return [lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)]; };
const JF = [[0, -.5, .3, .9], [.1, -.3, .34, 1.6], [.24, -.17, .25, 2.0], [.55, -.18, .22, 2.0], [.72, -.4, .4, .9], [.86, -.68, .44, .1], [1, -.69, .12, 0]], JH = [[0, -1.0, .2, .1], [.15, -1.02, -.56, .6], [.3, -.8, -.66, 1.0], [.5, -.62, -.52, 1.1], [.7, -.55, -.34, 1.0], [.86, -.74, -.06, .6], [1, -.95, .22, 0]];
const HEAD0 = ang(HD.HAX[0], HD.HAX[1]);

// a csípő helye a test szögeiből, és a síkban álló hátsó pata csüdje (bz: a párta helye, pa: a csüd süllyedése)
const hipAt = (A, lp, pp) => { const a = rot(PIV.loin[1] - PIV.root[1], PIV.loin[2] - PIV.root[2], A), b = rot(PIV.pelvis[1] - PIV.loin[1], PIV.pelvis[2] - PIV.loin[2], A + lp), c = rot(J.hip[1] - PIV.pelvis[1], J.hip[2] - PIV.pelvis[2], A + lp + pp); return [PIV.root[1] + a[0] + b[0] + c[0], PIV.root[2] + a[1] + b[1] + c[1]]; };
const plant = (L, bz, pa, up = 0) => { const f = rot(...Q0.pa, pa); L[0] = J.hcor[1] - f[0] + up; L[1] = bz - f[1]; L[2] = pa; L[3] = L[4] = L[5] = L[6] = 0; };
// helyben végzett mozdulat: a hátsó paták a földön maradnak, a test fölöttük mozdul. k: 0–1 az elejétől a végéig, m: mekkora
function rear(X, k, t, m) { // ágaskodás: összeszedi magát, a fara leül, az eleje felemelkedik, elöl kapál, majd puhán visszaér
  const on = ss(k, .07, .3), off = ss(k, .74, .93), u = on * (1 - off) * m, g = ss(k, 0, .07) * (1 - ss(k, .1, .24)), ld = ss(k, .86, .93) * (1 - ss(k, .93, 1)), hold = on * (1 - off), sw = sin(t * 4.3) * .022 * hold;
  X.pit = -.88 * u - .05 * g + .02 * ld + sw; X.lp = -.05 * u - .03 * g; X.pp = -.1 * u - .12 * g; X.cp = -.05 * u; const h = hipAt(X.pit, X.lp, X.pp); X.y = 1.27 - .15 * u - .06 * g - .012 * ld - h[0]; X.z = -.6 - .05 * u - .04 * g - h[1];
  for (const i of [2, 3]) { const q = ss(k, .01 + (i - 2) * .05, .1 + (i - 2) * .05); plant(X.L[i], J.hcor[2] + (i === 2 ? .17 : .09) * q * (1 - ss(k, .95, 1)), -.3 * u, .07 * sin(PI * q)); }
  const e = rot(J.elbow[1] - PIV.root[1], J.elbow[2] - PIV.root[2], X.pit + X.cp), ey = PIV.root[1] + X.y + e[0], ez = PIV.root[2] + X.z + e[1];
  for (const i of [0, 1]) { const L = X.L[i], w = off > 0 ? 1 - ss(off, .3, .96) : ss(on, .04 + i * .05, .5 + i * .06), p = .5 + .5 * sin(t * 7.4 + (i ? PI : 0)), a = .15 + .7 * p * hold; L[0] = lerp(REST[i][0], ey + lerp(-.27, .0, a), w); L[1] = lerp(REST[i][1], ez + lerp(.2, .6, a), w); L[2] = L[3] = -.3 * w; L[4] = 0; L[5] = w * lerp(.95, .55, a); L[6] = w > 0 ? 1 : 0; }
  X.n = [.28 * u - .16 * g, .12 * u, .2 * u + .1 * g]; X.h = lerp(.06, -.34 - .1 * g - HEAD0 - (X.pit + X.cp + X.n[0] + X.n[1] + X.n[2]), max(hold, g)) + .07 * sin(t * 3.1) * hold; X.tail = .05 + .2 * u + .1 * g;
}
function bow(X, k, t) { // meghajlás: az egyik mellső láb előre nyúlik, a másikra letérdel
  const u = ss(k, .04, .34) * (1 - ss(k, .74, .98)); X.pit = .42 * u; X.pp = .04 * u; X.cp = .03 * u; const h = hipAt(X.pit, 0, X.pp); X.y = 1.27 - .025 * u - h[0]; X.z = -.6 - .15 * u - h[1]; for (const i of [2, 3]) plant(X.L[i], J.hcor[2] + (i === 2 ? .05 : -.05) * u, -.12 * u);
  const e = rot(J.elbow[1] - PIV.root[1], J.elbow[2] - PIV.root[2], X.pit + X.cp), ey = PIV.root[1] + X.y + e[0], ez = PIV.root[2] + X.z + e[1], A = X.L[0], B = X.L[1], q = ss(k, .02, .2) * (1 - ss(k, .84, 1)), s = sin(PI * ss(k, .02, .2)) + sin(PI * ss(k, .84, 1));
  A[0] = REST[0][0] - .07 * u + .07 * s; A[1] = REST[0][1] + .27 * q; A[2] = -.5 * u; A[3] = -.3 * u; A[4] = 0; A[5] = A[6] = 0; B[0] = lerp(REST[1][0], min(REST[1][0], ey - .36), u) + .05 * sin(PI * u); B[1] = lerp(REST[1][1], ez - .2, u); B[2] = 1.25 * u; B[3] = 1.5 * u; B[4] = 0; B[5] = B[6] = 0;
  X.n = [.56 * u, .37 * u, .3 * u]; X.h = lerp(.06, .12 - HEAD0 - (X.pit + X.cp + X.n[0] + X.n[1] + X.n[2]), u) + .03 * sin(t * 3) * u; X.tail = .05 + .1 * u;
}

// mód: idle, graze, walk, trot, collect, extend, passage, piaffe, canter, ccanter, gallop, jump, rear, bow. ph: fázis 0..1, t: idő (mp)
export function poseHorse(G, mode, ph, t = 0, o = {}) {
  const R = G.userData; if (!R.rig.visible) { const q = R.due, d = q ? t - q[2] : 0; R.dw = d > 0 && q[0] === mode ? (ph - q[1]) / d : d ? 0 : R.dw || 0; R.due = [mode, ph, t, o]; return; } /* a képen kívül csak megjegyzi, mit csinálna */ if (o.frame) mode = { trot: 'collect', canter: 'ccanter' }[mode] || mode; const X = R.X ||= NEW(), S = R.S ||= NEW(); if (R.mode !== mode) { if (R.mode && R.lt !== undefined) { S.L.forEach((l, i) => l.splice(0, 7, ...X.L[i])); for (const f of FX) S[f] = X[f]; S.n = [...X.n]; R.fade = mode === 'jump' ? .1 : R.mode === 'jump' ? .16 : .3; R.fT = R.fade; } R.mode = mode; } const dt = clamp(t - (R.lt ?? t), 0, R.gap ? 60 : .1); R.lt = t; if (R.fT > 0) R.fT = dt ? max(0, R.fT - dt) : 0;
  X.cp = X.lp = X.pp = X.pit = X.y = X.z = X.roll = 0; X.bend = o.bend || 0; const r = R.ph * 7;
  if (mode === 'idle' || mode === 'graze') {
    R.graze += ((mode === 'graze' ? 1 : 0) - R.graze) * (dt ? 1 - Math.exp(-dt * 2.2) : .06); const z = R.graze, bt = sin(t * 1.15 + r); X.y = .003 * bt - .022 * z; X.pit = .05 * z; const rs = z < .3 ? ss(sin(t * .11 + r * 3), .35, .6) - ss(-sin(t * .11 + r * 3), .35, .6) : 0; // pihentetett hátsó láb
    for (let i = 0; i < 4; i++) { const L = X.L[i], R0 = REST[i], w = i === 2 ? max(0, rs) : i === 3 ? max(0, -rs) : 0; L[0] = R0[0] + w * .055; L[1] = R0[1] + (i === 0 ? .32 * z : i === 1 ? -.2 * z : i === 2 ? -.095 : -.05) + w * .1; L[2] = w * .5; L[3] = w * .72; L[4] = i < 2 ? (i ? -1 : 1) * .05 * z : 0; L[5] = w; L[6] = 0; } X.roll = rs * .028; X.pp = 0;
    const lk = .06 * sin(t * .31 + r) + .035 * sin(t * .83 + r * 2); X.n[0] = z * 1.2 + .015 * bt + lk * (1 - z); X.n[1] = z * .66 + lk * .5 * (1 - z); X.n[2] = z * .26; X.h = lerp(.06 + .05 * sin(t * .47 + r), -1.44 + .06 * sin(t * 2.6 + r), z); X.tail = .04 + .03 * sin(t * .9 + r); X.bend = .16 * sin(t * .19 + r * 4) * (1 - z * .4); R.nod = 0; R.vert = null;
  } else if (mode === 'rear' || mode === 'bow') { R.graze = 0; (mode === 'rear' ? rear : bow)(X, clamp(ph, 0, 1), t, o.h ?? 1); R.vert = null;
  } else if (mode === 'jump') {
    R.graze = 0; const k = clamp(ph, 0, 1), up = sin(PI * k), Y = o.y || 0, sp = o.span || 4; X.pit = lerp(-.37, .34, ss(k, .08, .94)) * (o.h ? clamp(.55 + o.h * .45, .6, 1.15) : 1) * (1 - .5 * ss(k, .94, 1)); X.lp = .16 * up; X.pp = -.2 * up + .1 * ss(k, .55, .8); X.cp = -.06 * up; X.n = [.18 * up + .16, .1 * up, .08 * up]; X.h = .1 + .12 * up; X.tail = .5 + .25 * up; X.y = 0;
    for (let i = 0; i < 4; i++) { const fr = i < 2, kk = clamp(k + (i % 2 ? .025 : -.02) * (fr ? 1 : .6), 0, 1), a = key(fr ? JF : JH, kk), b = fr ? J.elbow : J.hip, p = PIV.root, A = X.pit, v = rot(b[1] + a[0] - p[1], b[2] + a[1] - p[2], A), L = X.L[i]; L[0] = p[1] + v[0]; L[1] = p[2] + v[1]; L[2] = a[2] * .8 + A * .4; L[3] = a[2] + A * .4; L[4] = fr ? (i ? 1 : -1) * .02 : 0; L[5] = fr ? up : up * .7; L[6] = 1;
      const gr = REST[i][0] - Y; if (!fr && k < .17) { const w = 1 - ss(k, .1, .17); L[0] = lerp(L[0], gr + .06 * ss(k, .04, .15), w); L[1] = lerp(L[1], J.hfet[1 + 1] + .5 - k * sp + (i === 3 ? .1 : 0), w); L[2] = lerp(L[2], ss(k, .03, .15) * .6, w); L[3] = lerp(L[3], ss(k, .03, .15) * .7, w); } if (L[0] < gr) L[0] = gr; }
  } else {
    const g = GAITS[mode] || GAITS.walk, am = o.amp ?? 1; R.graze *= R.gap ? 0 : .85; const p = frac(ph); let c = g.c;
    if (g.can) { const w = o.lead ?? 1; if (w !== R.lead && (p > .84 || p < .05 || !R.lt)) R.lead = w; c = CAN[g.can]; if (R.lead < 0) c = [c[1], c[0], c[3], c[2]]; R.cs ||= [...c]; for (let i = 0; i < 4; i++) { let d = c[i] - R.cs[i]; R.cs[i] += abs(d) < .002 || !dt ? d : d * (1 - Math.exp(-dt * 16)); } c = R.cs; }
    for (let i = 0; i < 4; i++) step(X.L[i], i, frac(ph - c[i] + 2), g, o);
    const w2 = cos((g.two ? 2 : 1) * P2 * (ph - g.bobAt)); X.y = -g.bob * w2 * (.4 + .6 * am) - (g.sit || 0) * .022 - (g.len > 3 ? .02 : 0) * am; X.pit = -(g.pitch || 0) * cos(P2 * (ph - .06)) - (g.sit || 0) * .035; X.pp = (g.sit || 0) * -.16 + (g.can ? -.09 * cos(P2 * (ph - .95)) : 0); X.lp = g.can ? -.05 * cos(P2 * (ph - .95)) : 0; X.cp = -(X.pit) * .25 + (g.cp || 0) * sin(P2 * 2 * ph);
    const nd = (g.nod || 0) * (g.can ? sin(P2 * (ph - .28)) : sin(P2 * 2 * (ph - .12))); X.n[0] = g.neck[0] + nd * .6; X.n[1] = g.neck[1] + nd * .3; X.n[2] = g.neck[2]; X.h = g.vert != null ? null : (g.head || 0) - nd * .45; X.tail = g.tail; R.vert = g.vert; X.roll = mode === 'walk' ? .018 * sin(P2 * ph) : (o.side ? .02 : 0) * sin(P2 * ph);
    if (g.vert != null) { X.h = 0; const tot = X.pit + X.cp + X.n[0] + X.n[1] + X.n[2]; X.h = (g.vert - HEAD0) - tot + nd * .2; }
  }
  if (o.stretch) { X.n[0] += .35 * o.stretch; X.n[1] += .2 * o.stretch; }
  if (o.swim) { const q = o.swim; X.n[0] -= .2 * q; X.n[1] -= .1 * q; if (X.h != null) X.h += .2 * q; X.pit -= .1 * q + .025 * sin(P2 * ph * 2) * q; X.tail += .25 * q; } // úszás: magasra tartott fej, a mar a víz fölött
  if (o.pat) X.n[0] += .05 * sin(t * 9) * o.pat;
  if (R.fT > 0) { const k = 1 - R.fT / R.fade; cp5(X, S, k * k * (3 - 2 * k)); }
  swing(R, X, t, dt); if (!R.pre) apply(R, X, t, dt, o);
}
// a fülek és a farok lendülete: ezek a korábbi mozdulatokra is emlékeznek
const lift = (R, X) => R.mode === 'rear' || R.mode === 'bow' ? 0 : X.y * 2.2;
function swing(R, X, t, dt) { for (const q of [0, 1]) { const f = sin(t * .7 + R.ear + q * 1.9), a = R.pin ?? (f > .82 ? .7 : 0); R['e' + q] = lerp(R['e' + q] ?? 0, a, dt ? 1 - Math.exp(-dt * 12) : 1); } const bo = lift(R, X); R.tv ??= bo; R.tv = lerp(R.tv, bo, dt ? 1 - Math.exp(-dt * 7) : 1); }
// a képre visszatérő ló az utolsó lépéseit csontok nélkül végigszámolja, így a farka és a füle is ott tart, ahol amúgy lenne
export function wakeHorse(G, [mode, ph, t, o]) { const R = G.userData; R.pre = R.gap = 1; for (let i = 24; i; i--) { poseHorse(G, mode, ph - R.dw * i / 60, t - i / 60, o); } R.pre = R.gap = 0; poseHorse(G, mode, ph, t, o); }
function apply(R, X, t, dt, o) {
  const b = R.b, A0 = X.pit, rp = PIV.root, k = R.leg || 1, by = X.y + (k - 1) * .72; b.root.position.y = rp[1] + by; b.root.position.z = rp[2] + X.z; // a csikó hosszabb lábú: a törzs magasabban van
  b.root.rotation.set(A0, 0, X.roll); b.chest.rotation.set(X.cp, X.bend * .12, 0); b.loin.rotation.set(X.lp, -X.bend * .14, 0); b.pelvis.rotation.set(X.pp, -X.bend * .14, 0);
  const at = (n, q, Ab, pr) => { const v = rot(q[1] - pr[1], q[2] - pr[2], Ab); return v; }, Ac = A0 + X.cp, Al = A0 + X.lp, Ap = Al + X.pp;
  const w = (p, a) => { const v = rot(p[1] - rp[1], p[2] - rp[2], a); return [rp[1] + by + v[0], rp[2] + X.z + v[1]]; };
  const ch = w(PIV.chest, A0), lo = w(PIV.loin, A0), pv = (() => { const v = rot(PIV.pelvis[1] - PIV.loin[1], PIV.pelvis[2] - PIV.loin[2], Al); return [lo[0] + v[0], lo[1] + v[1]]; })();
  for (let i = 0; i < 4; i++) {
    const L = X.L[i], s = i % 2 ? '1' : '0', sx = i % 2 ? -1 : 1; let ty = L[0], tz = L[1];
    if (i < 2) {
      const sc = (() => { const v = rot(J.scap[1] - PIV.chest[1], J.scap[2] - PIV.chest[2], Ac); return [ch[0] + v[0], ch[1] + v[1]]; })(); let p = clamp((tz - J.ffet[2]) / .62, -1.1, 1.1); const lf = L[5]; let ds = -.17 * p - .05 * lf, dh = -.36 * p - .34 * lf, drop = 0; let E, SH; const lm = (Fl.fo + Fl.ca) * .9995 * k;
      for (let q = 0; q < 2; q++) { const a = rot(...F0.sh, Ac + ds), h = rot(...F0.hu, Ac + dh); SH = [sc[0] - drop + a[0], sc[1] + a[1]]; E = [SH[0] + h[0], SH[1] + h[1]]; const D = hypot(ty - E[0], tz - E[1]); if (D > lm && !q) { drop = min(.05, (D - lm) * .9); dh += p > 0 ? -.12 : .1; } }
      let dy = ty - E[0], dz = tz - E[1], D = hypot(dy, dz); D = clamp(D, .16, lm); const l1 = Fl.fo * k, l2 = Fl.ca * k, al = Math.acos(clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1)), be = Math.acos(clamp((l1 * l1 + l2 * l2 - D * D) / (2 * l1 * l2), -1, 1)), an = ang(dy, dz), af = an - al, ac = af + (PI - be); const Rf = af - Fa.fo, Rc = ac - Fa.ca; let Pa = L[2], Ho = L[3]; if (L[6] > 0) { const fw = clamp(L[5] * 1.15, 0, 1); Pa = lerp(Pa, Rc + .62, fw * .9); Ho = lerp(Ho, Rc + .85, fw * .9); }
      b['scap' + s].position.y = b['scap' + s].userData.p.y - drop; b['scap' + s].rotation.set(ds, 0, 0); b['hum' + s].rotation.set(dh - ds, 0, atan2(L[4], .9)); b['fore' + s].rotation.x = Rf - Ac - dh; b['can' + s].rotation.x = Rc - Rf; b['pas' + s].rotation.x = Pa - Rc; b['hoof' + s].rotation.x = Ho - Pa;
    } else {
      const v = rot(J.hip[1] - PIV.pelvis[1], J.hip[2] - PIV.pelvis[2], Ap), H = [pv[0] + v[0], pv[1] + v[1]], dy = ty - H[0], dz = tz - H[1], q = hindBend(hypot(dy, dz) / k), ff = ang(dy, dz) - q[2], ft = ff + bs0 + q[1], fc = ft - (bh0 + q[1] * 1.02), Rf = ff - Qa.fe, Rt = ft - Qa.ti, Rc = fc - Qa.ca; let Pa = L[2], Ho = L[3]; if (L[6] > 0) { const fw = clamp(L[5] * 1.1, 0, 1); Pa = lerp(Pa, Rc + .55, fw * .85); Ho = lerp(Ho, Rc + .75, fw * .85); }
      b['fem' + s].rotation.set(Rf - Ap, 0, atan2(L[4], 1.05)); b['tib' + s].rotation.x = Rt - Rf; b['hcan' + s].rotation.x = Rc - Rt; b['hpas' + s].rotation.x = Pa - Rc; b['hhoof' + s].rotation.x = Ho - Pa;
    }
    if (k !== 1) { const a = i < 2 ? ['can', 'pas'] : ['hcan', 'hpas']; for (const n of a) { const q = b[n + s]; q.position.copy(q.userData.p).multiplyScalar(k); } if (i > 1) { const q = b['tib' + s]; q.position.copy(q.userData.p).multiplyScalar(k); } }
  }
  { const q = (R.nk || 1) * (1 + .2 * R.graze); for (const n of ['n2', 'n3', 'head']) b[n].position.copy(b[n].userData.p).multiplyScalar(q); } // legeléskor a nyak megnyúlik
  const y = X.bend; b.n1.rotation.set(X.n[0], y * .22, 0); b.n2.rotation.set(X.n[1], y * .24, 0); b.n3.rotation.set(X.n[2], y * .2, 0); b.head.rotation.set(X.h ?? 0, y * .22, 0);
  // fülek: külön-külön figyelnek
  const e = R.ear, run = R.mode === 'gallop' || R.mode === 'jump' ? 1 : 0; for (const q of [0, 1]) b['ear' + q].rotation.set(.1 - run * .12 + R['e' + q] * -.28, (q ? -1 : 1) * (.15 + R['e' + q] * 1.3), 0);
  // farok: késve követi a testet
  const sw = .1 * sin(t * 1.3 + e) + (sin(t * .37 + e * 2) > .9 ? .5 * sin(t * 7) : 0), lag = (lift(R, X) - R.tv) * 2.5; b.t1.rotation.set(X.tail * .75 - Ap, 0, sw * .3); b.t2.rotation.set(X.tail * .55 + lag, 0, sw * .4 - y * .2); b.t3.rotation.set(X.tail * .25 + lag * 1.6, 0, sw * .5 - y * .25); b.t4.rotation.set(-X.tail * .2 + lag * 2, 0, sw * .6);
}
// szár: a zabla karikáitól a lovas kezéig
const _a = V(), _b = V(), _m = new T.Matrix4();
export function setReins(G, hands) {
  const R = G.userData, P = R.rein.geometry.attributes.position; if (!R.rig.visible) { R.rd = [hands]; return; } if (!hands) { R.rein.visible = false; return; } R.rein.visible = true; G.updateMatrixWorld(true); _m.copy(R.rig.matrixWorld).invert(); const put = (k, x, y, z, w = .0072) => { P.setXYZ(k, x, y + w, z); P.setXYZ(k + 1, x, y - w, z); };
  for (let s = 0; s < 2; s++) { _a.set(...DAT.bits[s]).applyMatrix4(R.bridle.matrixWorld).applyMatrix4(_m); hands[s].getWorldPosition(_b).applyMatrix4(_m); for (let i = 0; i <= 8; i++) { const u = i / 8; put(s * 18 + i * 2, lerp(_a.x, _b.x, u) + (s ? -1 : 1) * .075 * sin(PI * u) ** .8 * G.scale.x, lerp(_a.y, _b.y, u) - sin(PI * u) * .035, lerp(_a.z, _b.z, u)); } }
  // a szár vége a két kéz között hurokban lóg a nyak jobb oldalán
  hands[0].getWorldPosition(_a).applyMatrix4(_m); const on = R.rider && _a.distanceTo(_b) < .32; for (let i = 0; i <= 8; i++) { const u = i / 8, q = on ? sin(PI * u) : 0; put(36 + i * 2, on ? lerp(_a.x, _b.x, u) - .1 * q : _b.x, on ? lerp(_a.y, _b.y, u) - .15 * q ** .8 : _b.y, on ? lerp(_a.z, _b.z, u) + .02 * q : _b.z, on ? .0068 : 0); } P.needsUpdate = true;
}
export const SEAT = DAT.seat;
// egy pont a ló testén (nyugalmi helyével megadva) a világban; n: a csont, amelyikhez tartozik. bitAt: a zabla karikája
export const spot = (G, n, x, y, z, out) => out.set(x - piv(n)[0], y - piv(n)[1], z - piv(n)[2]).applyMatrix4(G.userData.b[n].matrixWorld), bitAt = (G, s, out) => out.set(...DAT.bits[s]).applyMatrix4(G.userData.bridle.matrixWorld);
// a lovas bokája (a saját terében) a nyereghez mérve; k: a lovas mérete
function setFoot(G, T0, k, rx, ry) { const s = G.scale; G.userData.stirrup(abs(T0.x) * k / s.x, SEAT + T0.y * k / s.y, -.045 + T0.z * k / s.z, rx, ry); }
/* ---------- lovas a nyeregben ---------- */
export function mount(G, person, tack = true) { const R = G.userData, g = new T.Group(), p = PIV.chest; g.position.set(-p[0], SEAT - p[1], -.045 - p[2]); g.scale.set(1 / G.scale.x, 1 / G.scale.y, 1 / G.scale.z); g.add(person); R.b.chest.add(g); person.userData.horse = G; person.userData.sx = G.scale.x; R.rider = person; R.setFoot = (...a) => setFoot(G, ...a); if (tack) R.tack.visible = R.bridle.visible = true; return g; }
export function unmount(G, g) { const R = G.userData; R.b.chest.remove(g); if (R.rider) R.rider.userData.horse = null; R.rider = null; R.tack.visible = R.bridle.visible = R.rein.visible = false; }
