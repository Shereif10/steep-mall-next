/* The living background and all the motion of the page: one WebGL scene that the scroll travels through.
   It works on the finished page (the ids and classes in components/), and runs once per page load. */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { POINTS, PLACES } from './places';
import { BASE } from "./base";

let started = false;
export function startExperience() {
if (started) return; started = true;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TOUCH = matchMedia('(pointer: coarse)').matches;
/* how many pixels the screen really needs: the 4K render on large or sharp screens, and always for the ridge, where the camera zooms in */
const NEED = Math.max(innerWidth, innerHeight) * Math.min(devicePixelRatio || 1, 2);
const BIG = NEED > 900, HUGE = NEED > 1700, K4 = new Set(['hill-sunset', 'hero-sun', 'ent-sun', 'hill-night', 'ent-night', 'map']);

/* the pictures behind the clouds, in scroll order.
   z: zoom from to, c: centre of the frame in the picture (0..1), m: the same for a phone.
   sky: 1 the picture is a cut-out floating in the sky, 2 a framed picture floating in the sky (f: where its centre sits on screen, mf: on a phone).
   h: the hour when the chapter starts. desat, haze (extra drifting mist), bank (sea of cloud from below), v: how much mist sits over the picture,
   pair: a second picture of the same view that takes over inside the chapter (pm 1: colour spreads through a drawing, pm 2: day turns to night), pt: when,
   dap: sunlight moving through trees,
   shade (darkening behind the text, at x = sx), motes (dust in the light), night (city lights flicker), fog: placeholder colour. */
const S = [
  {id:'hero',     h:17.6,    img:'hero-sun', p:'hero-sun-p', pt:'hero-sun-pt', sky:1, z:[1.02,.99], c:[[.5,.45],[.5,.43]], m:[[.46,.5],[.46,.47]], desat:.05, haze:0, bank:[0,.7], shade:0, sx:.5, motes:0, night:0, fog:[.93,.9,.83], ink:1, v:0, label:'Steep'},
  {id:'location', h:20.8,   img:'map',                            z:[1.2,1.7], c:[[.5,.43],[.5,.36]],  m:[[.52,.45],[.43,.4]], desat:0, haze:.02, bank:[0,0], shade:.42, sx:.12, motes:0, night:0,  fog:[.16,.22,.29], ink:0, v:.18, label:'Location'},
  {id:'ridge',    h:31.6,   img:'hill-sunset', mask:1, p:'hill-sunset-p', z:[1.0,1.06], c:[[.5,.5],[.5,.5]],    m:[[.36,.5],[.36,.5]],  desat:0, haze:.04, bank:[0,0], shade:0,   sx:.15, motes:0, night:0,  fog:[.94,.8,.68], ink:0, v:.18, label:'From above'},
  {id:'spaces',   h:21.5, img:'hill-night', mask:1,  p:'hill-night-p',  z:[1.1,1.13], c:[[.6,.5],[.6,.5]],    m:[[.36,.5],[.36,.5]],  desat:0, haze:.02, bank:[0,0], shade:.74, sx:.95, motes:0, night:.6, fog:[.1,.11,.18],  ink:0, v:.18, label:'Levels'},
  {id:'contact',  h:22,   img:'ent-night', mask:1,   p:'ent-night-p',   z:[1.0,1.08], c:[[.5,.5],[.5,.48]],   m:[[.44,.5],[.44,.5]],  desat:0, haze:.05, bank:[.12,.4], shade:.8,  sx:.4,  motes:0, night:.4, fog:[.1,.11,.18],  ink:0, v:.22, label:'Contact'}];
/* in Arabic the words sit on the right, so the shade behind them does too */
if (document.documentElement.dir === 'rtl') S.forEach(s => { if (s.id === 'location' || s.id === 'contact') s.sx = 1 - s.sx; });
const NS = S.length, RI = S.findIndex(s => s.id === 'ridge');

/* ---------- one day, from the top of the page to the bottom ----------
   h: hour (past 24 is the next morning), top/hor: sky at the top and at the horizon, lit/shd: lit and shaded side of the clouds,
   tint/exp: colour and exposure of the pictures behind, den: how much cloud (0 light, 1 heavy), sun: x, y, strength of the sun or moon,
   sunc: its light, nk: how far into the night (city lights). */
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const DAWN = {top:'#4f5d8c', hor:'#f0b6a0', lit:'#f7d6c8', shd:'#8c87a6', tint:[1.04,.93,.95], exp:1.03, den:.38, sun:[.18,.78,.55], sunc:'#ffb59a', nk:.3};
const DAY = [
  {h:5.5,  ...DAWN},
  {h:7,    top:'#8fbbe3', hor:'#f4ecdd', lit:'#ffffff', shd:'#b4c3d4', tint:[.97,1,1.05],   exp:1.03, den:.26, sun:[.22,.5,.7],  sunc:'#fff1d6', nk:0},
  {h:10,   top:'#76abdc', hor:'#e9eef0', lit:'#fffdf7', shd:'#b2c0cd', tint:[.98,1,1.03],   exp:1.04, den:.36, sun:[.36,.24,.8], sunc:'#fff6e0', nk:0},
  {h:12.5, top:'#72a8db', hor:'#eaf0f2', lit:'#ffffff', shd:'#b0bfcd', tint:[.98,1,1.03],   exp:1.04, den:.34, sun:[.4,.22,.75], sunc:'#fff6e4', nk:0},
  {h:15.5, top:'#5f8fc6', hor:'#dde6ee', lit:'#f6f8fb', shd:'#9fb0c4', tint:[.97,1,1.04],   exp:1.02, den:.36, sun:[.6,.3,.65],  sunc:'#fff1de', nk:0},
  {h:18,   top:'#3c5688', hor:'#a9b8d2', lit:'#c9d3e4', shd:'#5d6a88', tint:[.94,.96,1.06], exp:.98,  den:.46, sun:[.78,.5,.45], sunc:'#d6def4', nk:.25},
  {h:19.6, top:'#1f2a4c', hor:'#56668e', lit:'#9aa6c2', shd:'#2c3450', tint:[.9,.93,1.08],  exp:.98,  den:.52, sun:[.82,.3,.35], sunc:'#c4d2f6', nk:.7},
  {h:22,   top:'#0b1226', hor:'#28324f', lit:'#76829f', shd:'#1a2033', tint:[.86,.92,1.1],  exp:1,    den:.56, sun:[.8,.16,.35], sunc:'#bcd0ff', nk:1},
  {h:26,   top:'#0a1022', hor:'#242c48', lit:'#6c7896', shd:'#171c2e', tint:[.85,.9,1.1],   exp:1,    den:.42, sun:[.5,.12,.3],  sunc:'#bcd0ff', nk:1},
  {h:29.5, ...DAWN}];
['top', 'hor', 'lit', 'shd', 'sunc'].forEach(k => DAY.forEach(d => { if (typeof d[k] === 'string') d[k] = hex(d[k]); }));
const mixA = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function pal(h) {
  while (h < DAY[0].h) h += 24; while (h >= DAY[DAY.length - 1].h) h -= 24;
  let k = 0; while (k < DAY.length - 2 && h >= DAY[k + 1].h) k++;
  const a = DAY[k], b = DAY[k + 1]; let t = (h - a.h) / (b.h - a.h); t = t * t * (3 - 2 * t);
  const o = {};
  ['top', 'hor', 'lit', 'shd', 'tint', 'sun', 'sunc'].forEach(n => o[n] = mixA(a[n], b[n], t));
  ['exp', 'den', 'nk'].forEach(n => o[n] = a[n] + (b[n] - a[n]) * t);
  return o; }


const veils = $$('.veil');


/* ---------- scroll geometry ---------- */
const SMC = document.getElementById('smooth-content');
let vh = innerHeight, vw = innerWidth, B = [], R = [], W = 0, HA = [];
const docTop = el => { let y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; };
let MAXY = 1, RG = 0, LG = 0;
const TOUR0 = 2.0, SEG = 1.42, MV = .82;
const maxY = () => Math.max(1, (SMC && document.documentElement.classList.contains('sm') ? SMC.offsetHeight : document.documentElement.scrollHeight) - vh);
function measure() {
  vh = innerHeight; vw = innerWidth; W = vh * .48;   /* no more than half a screen, so the first picture starts clear */ MAXY = maxY();
  /* each picture turns into the next while the bank of cloud between them fills the screen */
  B = veils.map(v => docTop(v) + v.offsetHeight / 2 - vh / 2);
  R = S.map((s, i) => {
    const a = i === 0 ? 0 : B[i - 1] - W;
    const b = i === NS - 1 ? MAXY : B[i] + W;
    return [a, Math.max(b, a + 1)]; });
  /* the hour at each chapter: morning at the top, noon over the court and the terraces, sunset at the evening, night at the contact, dawn at the end */
  const end = MAXY;
  /* each place keeps its own hour (past 24 is the next day); the hours in between go by inside the cloud */
  HA = []; S.forEach((s, i) => HA.push([i ? B[i - 1] + W * .5 : 0, s.h], [i < NS - 1 ? B[i] - W * .5 : end, s.h]));
  for (let i = 1; i < HA.length; i++) HA[i][0] = Math.max(HA[i][0], HA[i - 1][0] + 1);
  RG = docTop($('#ridge')); LG = docTop($('#location'));
}
/* the ridge: the whole picture stays still; a click on a point opens a picture of that place beside it */
const look = {k:-1, y:0};
const ptOf = P => TALL[RI] ? {x:(P.tx || P.x) / .7, y:.24 + (P.ty || P.y) * .3738} : P;
function ridgeCam(y) {
  const [a, b] = R[RI], t = Math.min(1, Math.max(0, (y - a) / (b - a))), tall = TALL[RI];
  return {z:1 + (tall ? .03 : .05) * t, x:tall ? .5 : narrow() ? .36 : .5, y:tall ? tallY() : .5, t}; }
/* the map: the whole city first, then its words, then the camera comes down to the mall, which ends in the middle of the screen */
const HOME = PLACES[0];
/* one long glide instead of a short burst: a slow drift from the start, and the way down to the mall over more than a screen of scroll.
   mapG follows the scroll with a little weight (see the frame loop), so the steps of a mouse wheel do not show */
const swell = (p, a, b) => { const t = Math.min(1, Math.max(0, (p - a) / (b - a))); return .5 - .5 * Math.cos(Math.PI * t); };
const mapAt = y => { const p = (y - LG) / vh; return [swell(p, -.3, 1.6), swell(p, 1.05, 2.25)]; };
let mapG = null;
function mapCam(y) {
  const [d, f] = mapG || mapAt(y), g = .16 * d + .84 * f, nar = narrow();
  const a = nar ? {z:1, x:HOME.x, y:.45} : {z:1.2, x:.3, y:.46}, b = nar ? {z:1.3, x:HOME.x, y:HOME.y + .05} : {z:1.7, x:HOME.x, y:HOME.y + .03};
  return {z:lerp(a.z, b.z, g), x:lerp(a.x, b.x, g), y:lerp(a.y, b.y, g), t:g, p:(y - LG) / vh, f}; }
function hourAt(y) {
  if (y <= HA[0][0]) return HA[0][1];
  for (let i = 1; i < HA.length; i++) if (y < HA[i][0]) { const [y0, h0] = HA[i - 1], [y1, h1] = HA[i]; return h0 + (h1 - h0) * (y - y0) / (y1 - y0); }
  return HA[HA.length - 1][1]; }
const ease = t => t * t * t * (t * (6 * t - 15) + 10);   /* starts and stops with no jolt */
const lerp = (a, b, t) => a + (b - a) * t;
const narrow = () => vw / vh < .9;
/* phones held upright get pictures made for a tall screen (p), so they fill it without cropping a wide one */
const upright = () => innerWidth / innerHeight < .9, TALL = S.map(() => false);
/* a wide picture on a tall screen: instead of filling the height and showing a thin slice, show at least this much of its width */
const fit = (ia, part) => Math.min(1, vw / vh / ia / part);
/* the building ends a little above the middle of the screen whatever its shape, and the words get the rest */
const tallY = () => .585 - .06 * Math.min(1, vw / vh / (1300 / 2817));
function cam(i, y) {
  if (S[i].id === 'ridge') return ridgeCam(y);
  if (S[i].id === 'location') return mapCam(y);
  const s = S[i], [a, b] = R[i], t = ease(Math.min(1, Math.max(0, (y - a) / (b - a))));
  if (TALL[i] && s.sky) { /* the tall hero photo sits on the bottom of the screen; any extra height comes off its sky */
    const z = 1 + .03 * t, ia = AR[i], asp = vw / vh, hy = (asp > ia ? ia / asp : 1) / z / 2; return {z, x:.5, y:1 - hy, t}; }
  if (TALL[i]) return {z:1 + .03 * t, x:.5, y:tallY(), t};
  const nar = narrow(), h0 = fit(AR[i], .93), Z = nar && s.sky ? [1.0, .97] : s.z, z = lerp(Z[0], Z[1], t);
  if (s.f) { /* a framed picture: put its centre where f says on screen */
    const F = nar && s.mf ? s.mf : s.f, ia = AR[i], asp = vw / vh;
    const spx = (asp > ia ? 1 : asp / ia) / z, spy = (asp > ia ? ia / asp : 1) / z;
    return {z, x: .5 - (F[0] - .5) * spx, y: .5 - (F[1] - .5) * spy + (t - .5) * .02, t}; }
  const C = nar && s.m ? s.m : s.c, up = nar && s.sky ? Math.max(0, .64 - (vh - 300) / vh) / z : 0;
  let x = lerp(C[0][0], C[1][0], t), yy = lerp(C[0][1], C[1][1], t) + up;
  if (s.sky) { /* the whole photo: never show past its edges */
    const ia = AR[i], asp = vw / vh, hx = (asp > ia ? 1 : asp / ia) / z / 2, hy = (asp > ia ? ia / asp : 1) / z / 2;
    x = Math.min(1 - hx, Math.max(hx, x)); yy = Math.min(1 - hy, Math.max(hy, yy)); }
  return {z, x, y: yy, t};
}
/* how far the second picture of a pair has taken over */
function pairAt(i, y) { const s = S[i]; if (!s.pair || !loaded2[i]) return 0;
  const [a, b] = R[i], p = (y - a) / (b - a), t = Math.min(1, Math.max(0, (p - s.pt[0]) / (s.pt[1] - s.pt[0]))); return t * t * (3 - 2 * t); }
/* where the scroll is: two pictures, how far one has turned into the other, and how much extra cloud is in the way */
function state(y) {
  let k = 0; while (k < B.length && y >= B[k]) k++;
  let A = k, Bi = k, mix = 0, type = 0;
  if (k > 0 && y < B[k - 1] + W) { A = k - 1; Bi = k; mix = (y - (B[k - 1] - W)) / (2 * W); }
  else if (k < B.length && y > B[k] - W) { A = k; Bi = k + 1; mix = (y - (B[k] - W)) / (2 * W); }
  mix = Math.min(1, Math.max(0, mix));
  const fog = A === Bi || type ? 0 : Math.pow(Math.sin(Math.PI * mix), .6);
  return {A, B: Bi, mix, type, fog, dom: mix < .5 ? A : Bi};
}

/* ---------- the living background (WebGL) ---------- */
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const NOISE = `float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 r=mat2(.8,-.6,.6,.8);for(int i=0;i<5;i++){v+=a*noise(p);p=r*p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
`;
/* the cloud noise, drawn small: cloud is soft, so a small buffer looks the same and leaves the full resolution to the pictures */
const CS = `precision highp float;
uniform vec2 uRes;uniform float uT,uScr,uPass,uAsp;
${NOISE}float clouds(vec2 uv,float asp,float s,float sp){vec2 p=vec2(uv.x*asp,uv.y)*s;p+=vec2(uT*.02*sp,uScr*sp);
 vec2 w=vec2(fbm(p+vec2(0.,uT*.025)),fbm(p+vec2(5.2,1.3)-uT*.018));return fbm(p+1.5*w);}
void main(){vec2 uv=vec2(gl_FragCoord.x/uRes.x,1.-gl_FragCoord.y/uRes.y);float asp=uAsp;
 if(uPass<.5)gl_FragColor=vec4(clouds(uv,asp,1.4,1.),fbm(vec2(uv.x*asp,uv.y)*2.9+vec2(uT*.03,uScr*1.6)+vec2(3.1,7.7)),0.,1.);
 else gl_FragColor=vec4(fbm(uv*vec2(asp,1.)*2.2+uT*.04),fbm(vec2(uv.x*asp,uv.y)*1.15+vec2(uT*.045,uScr*1.1)+vec2(2.3,5.1)),fbm(vec2(uv.x*asp*.9,uv.y*3.)*1.5+vec2(uT*.06,uScr*2.6)+vec2(8.3,2.1)),1.);}`;
const FS = `precision highp float;
uniform sampler2D tA,tB,tA2,tB2,tC1,tC2;uniform vec2 uRes,uMouse;uniform vec2 uHide;uniform float uT,uMix,uFog,uType,uDen,uExp,uNk,uTop,uVl,uSea;
uniform vec4 cA,cB,pA,pB,qA,qB,rA,rB;uniform vec3 uSkyT,uSkyH,uLit,uShd,uTint,uSun,uSunC;
${NOISE}vec3 sky(vec2 uv){vec3 c=mix(uSkyT,uSkyH,smoothstep(0.,.85,uv.y));
 c+=uSunC*exp(-4.*length((uv-uSun.xy)*vec2(1.4,1.)))*uSun.z*.5;return c;}
vec3 grade(vec3 c){return c*mix(vec3(1.),uTint,.7)*uExp;}
float gSh=0.;
vec4 layer(sampler2D t,sampler2D t2,vec4 c,vec4 p,vec4 r,vec2 uv,float asp,out float sk){sk=0.;
 float ia=c.w;vec2 span=asp>ia?vec2(1.,ia/asp):vec2(asp/ia,1.);
 float z=c.x*(1.+.014*sin(uT*.19));span/=z;
 vec2 ce=c.yz+uMouse*.012/z+vec2(.004*sin(uT*.13),.003*cos(uT*.11));
 if(p.x<.5)ce=vec2(span.x<1.?clamp(ce.x,span.x*.5,1.-span.x*.5):.5,span.y<1.?clamp(ce.y,span.y*.5,1.-span.y*.5):.5);
 vec2 iuv=ce+(uv-.5)*span;vec4 col=texture2D(t,iuv,-.5);
 /* the sky of this picture, where the cloud is free to gather */
 if(r.w>.5)sk=texture2D(t2,clamp(iuv,0.,1.)).r;
 /* a light sharpen at the size of a screen pixel, held back where the edge is already strong */
 vec2 px=span/uRes;vec3 s1=texture2D(t,iuv+vec2(px.x,0.),-.5).rgb,s2=texture2D(t,iuv-vec2(px.x,0.),-.5).rgb,s3=texture2D(t,iuv+vec2(0.,px.y),-.5).rgb,s4=texture2D(t,iuv-vec2(0.,px.y),-.5).rgb;
 vec3 hi=max(max(s1,s2),max(s3,s4)),lw=min(min(s1,s2),min(s3,s4));
 col.rgb=clamp(col.rgb+(col.rgb-(s1+s2+s3+s4)*.25)*.55,min(lw,col.rgb),max(hi,col.rgb));
 if(p.x>.5){float ins=step(0.,iuv.x)*step(iuv.x,1.)*step(0.,iuv.y)*step(iuv.y,1.);
  float a;if(p.x>1.5){
   /* a small picture seen through a hole in the cloud: ragged, drifting edges */
   vec2 q=(iuv-.5)*vec2(1.,.82);float e=length(q)*2.;
   float nz=fbm(iuv*vec2(3.2,2.4)+vec2(uT*.05,-uT*.03));
   a=ins*(1.-smoothstep(.5,.92,e+(nz-.5)*.62));}
  else a=col.a*ins;
  vec3 base=col.rgb;
  /* the building stands out from the sky: a soft shadow behind it, away from the sun, and a little more contrast */
  vec2 so=vec2(-.017,-.03);float ss=0.;for(int k=0;k<12;k++){float g=float(k)*2.39996,rr=.006+.0042*float(k);ss+=texture2D(t,iuv+so+vec2(cos(g),sin(g)*1.777)*rr,3.2).a;}
  gSh=smoothstep(.02,.95,ss/12.)*(1.-smoothstep(.62,.86,iuv.y))*smoothstep(.02,.1,iuv.x)*(1.-smoothstep(.9,.97,iuv.x));
  base=clamp((base-.5)*1.1+.5,0.,1.);float l=dot(base,vec3(.299,.587,.114));
  base=mix(base,mix(vec3(l),uSkyH,.3),p.y);
  if(p.w>0.){float h=hash(floor(iuv*vec2(520.,300.)));float tw=.5+.5*sin(uT*(1.2+2.6*h)+h*50.);
   base*=1.+p.w*uNk*.5*(tw-.35)*smoothstep(.45,.85,l)*step(.55,h);}
  return vec4(mix(sky(uv),grade(base),a),a);}
 /* the same view in another state takes over in patches, the way the cloud moves */
 if(r.y>.5){vec4 c2=texture2D(t2,iuv);
  float nb=fbm(iuv*vec2(4.2,2.6)+vec2(uT*.025,-uT*.018));float sf=r.y>1.5?.2:.05;
  float mk=smoothstep(nb-sf,nb+sf,r.z*1.32-.16);
  if(r.y<1.5)col.rgb+=vec3(.16,.1,.02)*smoothstep(.0,.05,mk)*(1.-smoothstep(.05,.3,mk))*(1.-r.z);
  col=mix(col,c2,mk);}
 float l=dot(col.rgb,vec3(.299,.587,.114));
 vec3 o=mix(col.rgb,vec3(l),p.y);
 /* sunlight through the leaves, moving with the wind */
 if(r.x>0.){vec2 q=iuv*vec2(8.,4.6);
  float lf=fbm(q+vec2(sin(uT*.5)*.3,cos(uT*.37)*.22)+vec2(uT*.03,0.));
  float lf2=noise(q*2.6+vec2(uT*.4,sin(uT*.6)));
  float dp=smoothstep(.5,.64,lf*.72+lf2*.38);
  o*=1.+r.x*(.34*dp-.1)*smoothstep(.15,.6,l);}
 if(p.w>0.){float h=hash(floor(iuv*vec2(520.,300.)));float tw=.5+.5*sin(uT*(1.2+2.6*h)+h*50.);
  o*=1.+p.w*uNk*.55*(tw-.35)*smoothstep(.45,.85,l)*step(.55,h);}
 /* on a tall screen the picture is shorter than the screen: cloud closes over its top and bottom */
 float ed=1.;if(span.y>1.02&&p.x<.5){float ey=iuv.y+(texture2D(tC1,vec2(uv.x,1.-uv.y)).r-.5)*.22;
  ed=mix(1.,smoothstep(.0,.15,ey)*(1.-smoothstep(.85,1.,ey)),smoothstep(1.02,1.12,span.y));}
 return vec4(grade(o),ed);}
void main(){vec2 uv=vec2(gl_FragCoord.x/uRes.x,1.-gl_FragCoord.y/uRes.y);float asp=uRes.x/uRes.y;
 float skA,skB;vec4 la=layer(tA,tA2,cA,pA,rA,uv,asp,skA);vec4 lb=la;skB=skA;if(uMix>0.)lb=layer(tB,tB2,cB,pB,rB,uv,asp,skB);
 vec2 cuv=vec2(uv.x,1.-uv.y);vec4 c1=texture2D(tC1,cuv),c2=texture2D(tC2,cuv);
 float n=c2.r;
 float skm=0.;
 float m=uType>.5?smoothstep(0.,1.,uMix):smoothstep(.3,.7,uMix+(n-.5)*.5);
 vec3 col=mix(la.rgb,lb.rgb,m);skm=mix(skA,skB,m);float pres=mix(la.a,lb.a,m);
 float fr=step(1.5,pA.x)*(1.-m)+step(1.5,pB.x)*m;
 float isSky=min(1.,mix(pA.x,pB.x,m));
 /* the hour shows in the top of the frame and in the light of the sun or moon, even over a picture */
 col=mix(col,sky(uv),(1.-smoothstep(0.,.6,uv.y))*.24*(1.-isSky));
 float sg=exp(-3.2*length((uv-uSun.xy)*vec2(asp,1.)))*uSun.z;
 col+=uSunC*sg*.18*(1.-isSky);
 /* the shadows of the clouds slide over the ground */
 float cs=smoothstep(.42,.72,c2.g);
 col*=1.-.22*cs*pres*(1.-.6*uNk);
 /* the clouds, always there: a slow, deep layer and a closer one, thicker at the top and the edges */
 float d1=c1.r;
 float d2=c1.g;
 float d=mix(d1,d2,.35);
 float bias=.22*(1.-smoothstep(0.,.55,uv.y))+.12*pow(abs(uv.x-.5)*2.,2.);
 float lo=.68-uDen*.44-.2*skm;
 float cov=smoothstep(lo,lo+.24,d+bias);
 /* once a chapter's words have passed, the picture is meant to be seen: thin the cloud over it */
 float clr=(1.-isSky)*(1.-clamp(uFog*1.6,0.,1.))*(1.-mix(uHide.x,uHide.y,m));
 float al=cov*(.46+.46*uDen)*(1.-.6*clr*(1.-skm))*mix(1.,1.25,skm);
 al=max(al,(1.-pres)*(1.-isSky));
 /* around a hole the cloud is thick */
 al=max(al,fr*(1.-pres)*(.55+.35*smoothstep(.3,.7,d)));
 vec3 cc=mix(uShd,uLit,clamp(.25+smoothstep(.35,.8,d2)*.6+sg*.5,0.,1.));
 cc=mix(cc,uSunC,clamp(sg*cov*(1.-cov)*3.,0.,.7));
 /* low wisps that pass closer and faster */
 float w=c2.b;
 float wa=smoothstep(.52,.8,w)*(.18+.3*uDen)*(1.-.55*clr*(1.-skm));
 /* the sea of cloud under the first picture, and the thick cloud between pictures */
 float bank=max(mix(qA.x,qB.x,m),uSea);float sea=0.;
 if(bank>0.){float e=1.-bank;float yy=uv.y+(d-.5)*.26+.03*sin(uv.x*6.+uT*.3);sea=smoothstep(e-.06,e+.12,yy);}
 float fog=clamp(uFog*(.55+1.1*d),0.,1.);
 float haze=mix(pA.z,pB.z,m)*smoothstep(.38,.85,d)*1.8;
 /* the mist every picture sits in, thick in places and thin in others, never fully clear */
 float mist=uVl*smoothstep(.2,.78,d*.8+d2*.35)*(1.-.4*pres*fr)*(1.-.5*clr);
 float hide=mix(uHide.x,uHide.y,m);
 /* until its words have passed, a chapter's picture stays fully under the cloud */
 /* cloud stays in the sky and at the foot of the building, off its face */
 float face=isSky*pres;float on=face*(1.-smoothstep(.84,1.,uv.y));al*=1.-.94*on;haze*=1.-on;mist*=1.-on;wa*=1.-.94*face;float hc=isSky;al*=1.-hc;wa*=1.-hc;mist*=1.-hc;haze*=1.-hc;
 float amt=clamp(max(max(max(sea,fog),hide),max(max(haze,al),mist)),0.,1.);
 col=mix(col,cc,amt);
 col=mix(col,mix(cc,uLit,.5),wa*(1.-amt*.5));
 col=mix(col,col*vec3(.42,.5,.62),gSh*(1.-pres)*isSky*(1.-m)*(1.-clamp(uFog*1.6,0.,1.))*.8);
 /* darker behind the text and the header, so the cream type stays readable */
 float sh=mix(qA.y,qB.y,m),sx=mix(qA.z,qB.z,m);
 float g=1.-smoothstep(0.,.7,abs(uv.x-sx));
 if(sh<0.)col=mix(col,mix(uLit,vec3(1.,.98,.94),.6),-sh*g*(1.-fog));
 else col*=1.-sh*(.4+.6*g)*(1.-fog*.6);
 col*=1.-uTop*.3*(1.-smoothstep(0.,.17,uv.y));
 float mo=mix(qA.w,qB.w,m)*(1.-amt);
 if(mo>0.){for(int k=0;k<2;k++){float fk=float(k);float sc=11.+fk*9.;
  vec2 gp=vec2(uv.x*asp,uv.y)*sc+vec2(sin(uT*.2+fk)*.6,uT*(-.18-.1*fk));
  vec2 id=floor(gp),f=fract(gp);float r=hash(id+fk*7.1);vec2 pp=vec2(hash(id+3.1),hash(id+8.7))*.8+.1;
  float dd=length(f-pp);col+=vec3(1.,.86,.62)*mo*.55*step(.86,r)*smoothstep(.07,0.,dd)*(.45+.55*sin(uT*1.7+r*40.));}}
 col*=1.-.18*pow(length(uv-.5)*1.25,2.5);
 col+=(hash(gl_FragCoord.xy*.013+fract(uT))-.5)/255.;
 gl_FragColor=vec4(col,1.);}`;

const bg = $('#bg'), cvs = document.createElement('canvas'); bg.appendChild(cvs);
/* the shade at the foot of the first two pictures, where their words sit; it stays still while the page moves */
const shade = document.createElement('div'); shade.id = 'shade'; bg.after(shade); shade.style.cssText = 'position:fixed;z-index:1;pointer-events:none';
let gl = null, U = {}, TX = [], TX2 = [], AR = S.map(() => 16 / 9);
try { gl = cvs.getContext('webgl2', {antialias:false, alpha:false, powerPreference:'high-performance'}) || cvs.getContext('webgl', {antialias:false, alpha:false}); } catch (e) { gl = null; }
const GL2 = gl && typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
const program = fs => { const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
  gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); return pr; };
/* compiling takes a second or two on some machines: let the browser do it in the background and only then ask how it went */
async function compiled(list) {
  const PAR = gl.getExtension('KHR_parallel_shader_compile');
  if (PAR) while (!list.every(pr => gl.getProgramParameter(pr, PAR.COMPLETION_STATUS_KHR))) { if (gl.isContextLost()) throw new Error('context lost'); await new Promise(r => setTimeout(r, 30)); }
  list.forEach(pr => { if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr) || 'link'); }); }
let PM, PC, UC = {}, CT = [], CW = 1, CH = 1, HF = null;
if (gl) try {
  PC = program(CS); PM = program(FS);
  /* half-float keeps the cloud free of banding; plain 8 bit where the device cannot draw to it */
  if (GL2 && (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) HF = [gl.RGBA16F, gl.HALF_FLOAT];
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  CT = [0, 1].map(() => ({t:gl.createTexture(), f:gl.createFramebuffer()}));
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  S.forEach((s, i) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    const fc = s.fog.map(v => Math.round(v * 255)); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([...fc, s.sky ? 0 : 255]));
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(w => gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    TX[i] = t;
    if (s.pair || s.mask) { const t2 = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t2);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([...fc, 255]));
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(w => gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      TX2[i] = t2; } else TX2[i] = t; });
} catch (e) { console.warn('background falls back to still pictures', e); gl = null; }

/* load the pictures: the first one first, the rest in scroll order */
const loaded = S.map(() => false), loaded2 = S.map(() => false);
const MAXT = gl ? gl.getParameter(gl.MAX_TEXTURE_SIZE) : 4096;
const src = (n, file) => { if (file) return `${BASE}/img/${file}`;
  const w = K4.has(n) && MAXT >= 4096 && HUGE ? 4096 : BIG ? 2560 : 1280;
  return `${BASE}/img/${n}-${w}.webp`; };
const ANI = gl && gl.getExtension('EXT_texture_filter_anisotropic');
const nextFrame = () => new Promise(r => { const k = setTimeout(r, 120); requestAnimationFrame(() => { clearTimeout(k); r(); }); });
const free = im => im.close && im.close();
/* a picture goes to the graphics card in thin strips, one per frame, so a 4K upload never holds up the scroll */
async function put(i, set, im) {
  const w = im.width, h = im.height, STRIP = opened === Infinity ? 768 : 192;   /* bigger strips while the opening screen is up */
  const tex = GL2 && im.close ? gl.createTexture() : set[i];
  gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, tex);
  if (tex === set[i]) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); if (GL2) finish(); return; }
  gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(w, h))) + 1, gl.RGBA8, w, h);
  for (let y = 0; y < h; y += STRIP) {
    const sh = Math.min(STRIP, h - y), part = await createImageBitmap(im, 0, y, w, sh, BMP);
    await nextFrame();
    gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, gl.RGBA, gl.UNSIGNED_BYTE, part); part.close(); }
  await nextFrame(); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, tex);
  [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
  finish(); const old = set[i]; set[i] = tex; if (set === TX && TX2[i] === old) TX2[i] = tex; gl.deleteTexture(old);
  function finish() { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (ANI) gl.texParameteri(gl.TEXTURE_2D, ANI.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
}
const BMP = {premultiplyAlpha:'none', colorSpaceConversion:'none'};
const tag = url => new Promise(res => { const im = new Image(); im.decoding = 'async'; im.alt = '';
  im.onload = () => res(im); im.onerror = () => res(null); im.src = url; });
/* unpack off the main thread where the browser can */
async function img(url) {
  if (gl && GL2 && typeof createImageBitmap === 'function') try {
    const q = await fetch(url); if (q.ok) return await createImageBitmap(await q.blob(), BMP); } catch (e) { /* fall through to a plain image */ }
  return tag(url); }
async function load(i, light) {
  const tall = !!S[i].p && upright(); if (tall && loaded[i] && TALL[i]) return;
  const url = tall ? `${BASE}/img/${S[i].pt && innerWidth / innerHeight > .62 ? S[i].pt : S[i].p}.webp` : light ? `${BASE}/img/${S[i].img}-1280.webp` : src(S[i].img, S[i].file); let im = await img(url); await shaders; if (!gl && im && im.close) im = await tag(url);
  if (im) { const ar = (im.naturalWidth || im.width) / (im.naturalHeight || im.height);
    if (gl) { await put(i, TX, im); free(im); } else fb[i].appendChild(im);
    AR[i] = ar; TALL[i] = tall; loaded[i] = true; }
  if (S[i].mask && gl) { const im2 = await img(`${BASE}/img/${tall ? S[i].p : S[i].img}-m.webp`); if (im2) { await put(i, TX2, im2); free(im2); loaded2[i] = true; } } }
let fb = [], tintEl = null, ready = false;
function still() { gl = null; ready = true; fb = S.map(() => { const d = document.createElement('div'); d.className = 'fb'; bg.appendChild(d); return d; }); cvs.remove(); bg.style.background = '#EDE7D1'; tintEl = document.createElement('div'); tintEl.className = 'tint'; bg.appendChild(tintEl); }
const shaders = !gl ? Promise.resolve(still()) : compiled([PC, PM]).then(() => {
  'uRes uT uScr uPass uAsp'.split(' ').forEach(n => UC[n] = gl.getUniformLocation(PC, n));
  gl.useProgram(PM);
  'uHide tA tB tA2 tB2 tC1 tC2 uRes uMouse uT uMix uFog uType uDen uExp uNk uTop uVl uSea cA cB pA pB qA qB rA rB uSkyT uSkyH uLit uShd uTint uSun uSunC'.split(' ').forEach(n => U[n] = gl.getUniformLocation(PM, n));
  gl.uniform1i(U.tA, 0); gl.uniform1i(U.tB, 1); gl.uniform1i(U.tA2, 2); gl.uniform1i(U.tB2, 3); gl.uniform1i(U.tC1, 4); gl.uniform1i(U.tC2, 5);
  ready = true; }).catch(e => { console.warn('background falls back to still pictures', e); still(); });
const first = load(0);
/* the page opens once every picture is here: first a light copy of each, so a slow connection has something to open with,
   then the full ones, three at a time in scroll order */
const LIGHT = gl && BIG, OPEN = {n:0, of:1 + (LIGHT ? NS - 1 : 0) + 3 * (NS - 1), light:false};
const step = (p, w = 1) => p.catch(e => console.warn('picture skipped', e)).then(() => { OPEN.n += w; });
async function three(job, w) { const q = S.map((_, i) => i).slice(1); await Promise.all([0, 1, 2].map(async () => { while (q.length) await step(job(q.shift()), w); })); }
const pictures = Promise.all([step(first), LIGHT && three(i => load(i, true), 1)]).then(async () => { OPEN.light = true; await three(i => load(i), 3); });

let Q = 1, bw = innerWidth, bh = innerHeight;
function size() { const dpr = Math.min(devicePixelRatio || 1, TOUCH ? 2 : 2) * Q;
  bw = bg.clientWidth; bh = bg.clientHeight;
  cvs.width = Math.round(bw * dpr); cvs.height = Math.round(bh * dpr); if (!gl) return;
  const k = Math.min(1, 480 / Math.min(cvs.width, cvs.height)), w = Math.round(cvs.width * k), h = Math.round(cvs.height * k);
  if (w === CW && h === CH) return; CW = w; CH = h;
  CT.forEach((c, i) => { gl.activeTexture(gl.TEXTURE4 + i); gl.bindTexture(gl.TEXTURE_2D, c.t);
    gl.texImage2D(gl.TEXTURE_2D, 0, HF ? HF[0] : gl.RGBA, w, h, 0, gl.RGBA, HF ? HF[1] : gl.UNSIGNED_BYTE, null);
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(n => gl.texParameteri(gl.TEXTURE_2D, n, gl.CLAMP_TO_EDGE));
    [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(n => gl.texParameteri(gl.TEXTURE_2D, n, gl.LINEAR));
    gl.bindFramebuffer(gl.FRAMEBUFFER, c.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c.t, 0); });
  if (HF && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { HF = null; CW = 0; size(); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); }

/* ---------- points of light on the ridge ---------- */
const PTS = POINTS;
const dotEls = $$('#dots .dot');
function toScreen(c, ia, mouse, t, px, py) {
  const asp = bw / bh; let sx = asp > ia ? 1 : asp / ia, sy = asp > ia ? ia / asp : 1;
  const z = c.z * (1 + .014 * Math.sin(t * .19)); sx /= z; sy /= z;
  let cx = c.x + mouse[0] * .012 / z + .004 * Math.sin(t * .13), cy = c.y + mouse[1] * .012 / z + .003 * Math.cos(t * .11);
  cx = sx < 1 ? Math.min(Math.max(cx, sx / 2), 1 - sx / 2) : .5; cy = sy < 1 ? Math.min(Math.max(cy, sy / 2), 1 - sy / 2) : .5;
  return [((px - cx) / sx + .5) * bw, ((py - cy) / sy + .5) * bh]; }

/* ---------- places on the map ---------- */
const MI = S.findIndex(s => s.id === 'location');
const PINS = PLACES;
const pinEls = $$('#pins .dot');
let pinsOn = true;
function pins(c, show, t) {
  if (show <= .01) { if (pinsOn) { pinsOn = false; pinEls.forEach(el => { el.style.opacity = '0.001'; el.classList.remove('on'); }); } return; }
  pinsOn = true;
  pinEls.forEach((el, k) => { const P = PINS[k], [x, y] = toScreen(c, AR[MI], mouse, t, P.x, P.y);
    const inside = x > 16 && x < vw - 16 && y > 76 && y < vh - 16;
    el.classList.toggle('flip', x > Math.min(vw * .72, vw - 170));
    /* the names come in once the words have moved on */
    const late = Math.min(1, Math.max(0, (c.f - .25) / .4)); const before = 1 - Math.min(1, Math.max(0, ((sy - LG) / vh - .08) / .14)); /* the mall shows on the bare map first, steps back for the words, then comes back with the names */
    el.style.opacity = inside ? show * (P.home ? (vw < 1300 || vh < 500 ? Math.max(late, before) : 1) : .85 * Math.max(late, before)) : 0;
    el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`; }); }

/* ---------- the loop ---------- */
let smoother = null, mouse = [0, 0], mt = [0, 0], intro = RM ? 0 : 1, t0 = performance.now(), lastDom = -1, topK = 1, lastClock = '', lastVeil = '', opened = Infinity;
const root = document.documentElement;
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mt = [(e.clientX / vw - .5), (e.clientY / vh - .5)]; }, {passive:true});
const header = $('#top'), bar = $('#bar');
const css = c => `rgb(${c.map(v => Math.round(v * 255)).join(',')})`;
/* phones scroll natively: the header closes to a solid bar only while words are passing behind it */
const under = $$('main h2, main h3, .lede, .facts, .go, .list li, .logos, .ct .big, .ct p, form, #brochure .cover, #opening .mono, #hero .sub'); let barTick = 0;
function headerBar() { if (smoother || ++barTick % 5) return; const hb = header.offsetHeight;
  header.classList.toggle('over', under.some(e => { const b = e.getBoundingClientRect(); return b.height && b.top < hb && b.bottom > 6 && +getComputedStyle(e.closest('.in') || e.closest('.blk, .pg, .blk-in, .sub') || e).opacity > .05; })); }
let ema = 16, lastNow = 0, coolQ = 0, sy = -1;
/* how dark a picture goes behind its words */
/* the map comes in clear, darkens while its words are up, then clears again as the camera comes down to the mall */
const mapW = () => { const p = (sy - LG) / vh; return swell(p, .15, .7) * (1 - swell(p, 1.1, 1.65)); };
const mapDim = () => lerp(.3, narrow() ? .86 : .8, mapW());
const dim = i => S[i].id === 'location' ? mapDim() : TALL[i] && S[i].id !== 'contact' ? 0 : S[i].shade;
function frame(now) {
  const t = RM ? 4 : (now - t0) / 1000;
  /* keep it smooth on slower machines: draw the background at a lower resolution while frames run long */
  if (lastNow) { ema += (Math.min(now - lastNow, 60) - ema) * .05; }
  const dt = lastNow ? Math.min(now - lastNow, 60) / 1000 : .016, chase = tau => RM ? 1 : 1 - Math.exp(-dt / tau);
  lastNow = now;
  if (now - opened > 2500 && --coolQ < 0) {
    if (ema > 22 && Q > .6) { Q = Math.max(.6, Q - .1); size(); coolQ = 90; }
    else if (ema < 12 && Q < 1) { Q = Math.min(1, Q + .1); size(); coolQ = 600; } }
  const km = chase(.32); mouse[0] += (mt[0] - mouse[0]) * km; mouse[1] += (mt[1] - mouse[1]) * km;
  /* the camera has a little weight of its own: it trails the page slightly and settles after it, also on phones where the page scrolls natively */
  const py = smoother ? smoother.scrollTop() : scrollY; sy = sy < 0 ? py : sy + (py - sy) * chase(smoother ? .09 : .16); if (Math.abs(py - sy) < .05) sy = py;
  const mg = mapAt(sy), seen = mapG && Math.abs(mg[1] - mapG[1]) < .7 && Math.abs(mg[0] - mapG[0]) < .7, kg = seen ? chase(.22) : 1;
  mapG = mapG ? mapG.map((v, i) => v + (mg[i] - v) * kg) : mg;
  const y = sy, st = state(y), ca = cam(st.A, y), cb = cam(st.B, y);
  /* every change of place is a dive forward through the cloud: the old view rushes closer, the new one settles back */
  if (st.A !== st.B && !RM) { const k = st.mix; ca.z *= 1 + .5 * k * k; cb.z *= 1 + .32 * (1 - k) * (1 - k); }
  /* the hour of the day at this point of the page */
  const hr = hourAt(y), P = pal(hr);
  /* the cloud breathes between light and heavy as you scroll, on top of the hour's own amount */
  const onHero = st.A === 0 ? 1 - (st.B !== 0 ? st.mix : 0) : 0;
  const den = Math.min(.95, Math.max(.12, P.den + .2 - .16 * onHero + .1 * Math.sin(y / vh * 1.15)));
  const fog = Math.max(st.fog, intro);
  const sa = S[st.A], sb = S[st.B];
  const bt = i => { const [a, b] = R[i]; const l = Math.min(1, Math.max(0, (y - a) / (b - a)) / .62); return l * l * (3 - 2 * l); };
  const bankA = sa.bank[0] + (sa.bank[1] - sa.bank[0]) * bt(st.A), bankB = sb.bank[0] + (sb.bank[1] - sb.bank[0]) * bt(st.B);
  topK += ((S[st.dom].ink ? 0 : 1) - topK) * chase(.26);
  /* after the first screen, every picture stays under mist, with a low sea of cloud along the bottom */
  const vv = st.A === st.B ? sa.v : lerp(sa.v, sb.v, st.mix), vl = vv * (.9 + .35 * den) * (1 - intro), sea = Math.min(.3, vv * .62);
  if (!ready) { /* shaders still compiling */ }
  else if (gl) {
    gl.useProgram(PC); gl.viewport(0, 0, CW, CH); gl.uniform2f(UC.uRes, CW, CH);
    gl.uniform1f(UC.uT, t); gl.uniform1f(UC.uScr, y / vh * .32); gl.uniform1f(UC.uAsp, cvs.width / cvs.height);
    gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, null);
    CT.forEach((c, i) => { gl.bindFramebuffer(gl.FRAMEBUFFER, c.f); gl.uniform1f(UC.uPass, i); gl.drawArrays(gl.TRIANGLES, 0, 3); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(PM); gl.viewport(0, 0, cvs.width, cvs.height);
    CT.forEach((c, i) => { gl.activeTexture(gl.TEXTURE4 + i); gl.bindTexture(gl.TEXTURE_2D, c.t); });
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX[st.A]);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, TX[st.B]);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, TX2[st.A]);
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, TX2[st.B]);
    gl.uniform2f(U.uRes, cvs.width, cvs.height); gl.uniform2f(U.uMouse, mouse[0], mouse[1]);
    gl.uniform1f(U.uT, t); gl.uniform1f(U.uMix, st.B === st.A ? 0 : st.mix); gl.uniform1f(U.uFog, fog);
    gl.uniform1f(U.uType, st.type);
    gl.uniform1f(U.uDen, den); gl.uniform1f(U.uExp, P.exp); gl.uniform1f(U.uNk, P.nk); gl.uniform1f(U.uTop, topK);
    gl.uniform1f(U.uVl, vl); gl.uniform1f(U.uSea, sea);
    gl.uniform2f(U.uHide, 0, 0);
    gl.uniform3fv(U.uSkyT, P.top); gl.uniform3fv(U.uSkyH, P.hor); gl.uniform3fv(U.uLit, P.lit); gl.uniform3fv(U.uShd, P.shd);
    gl.uniform3fv(U.uTint, P.tint); gl.uniform3fv(U.uSun, P.sun); gl.uniform3fv(U.uSunC, P.sunc);
    gl.uniform4f(U.cA, ca.z, ca.x, ca.y, AR[st.A]); gl.uniform4f(U.cB, cb.z, cb.x, cb.y, AR[st.B]);
    gl.uniform4f(U.pA, sa.sky || 0, sa.desat * (1 - ca.t * .55), sa.haze, sa.night);
    gl.uniform4f(U.pB, sb.sky || 0, sb.desat * (1 - cb.t * .55), sb.haze, sb.night);
    gl.uniform4f(U.rA, RM ? 0 : sa.dap || 0, sa.pair ? sa.pm : 0, pairAt(st.A, y), loaded2[st.A] ? 1 : 0);
    gl.uniform4f(U.rB, RM ? 0 : sb.dap || 0, sb.pair ? sb.pm : 0, pairAt(st.B, y), loaded2[st.B] ? 1 : 0);
    gl.uniform4f(U.qA, bankA, dim(st.A), sa.sx, RM ? 0 : sa.motes); gl.uniform4f(U.qB, bankB, dim(st.B), sb.sx, RM ? 0 : sb.motes);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  } else {
    fb.forEach((d, i) => { const on = i === st.A ? 1 - (st.A === st.B ? 0 : st.mix) : i === st.B ? st.mix : 0; d.style.opacity = on;
      if (on) { const c = i === st.A ? ca : cb; d.style.transform = `scale(${Math.max(1, c.z)})`; d.firstChild && (d.firstChild.style.objectPosition = `${c.x * 100}% ${c.y * 100}%`); } });
    tintEl.style.background = 'rgb(14,11,9)'; tintEl.style.opacity = dim(st.A) * (1 - st.mix) + dim(st.B) * st.mix;
  }
  /* points of light follow the ridge picture */
  const c1 = st.A === RI ? ca : st.B === RI ? cb : null, vis = st.A === RI ? 1 - (st.B !== RI ? st.mix : 0) : st.B === RI ? st.mix : 0;
  const dv = c1 ? Math.max(0, (vis - .75) * 4) * (1 - intro) : 0, open = look.k;
  if (open >= 0 && (Math.abs(py - look.y) > vh * .22 || dv < .3)) lookAt(-1);
  dotEls.forEach((el, k) => { if (dv <= .01) { if (el.style.visibility !== 'hidden') el.style.visibility = 'hidden'; return; }
    const P = ptOf(PTS[k]), [x, yy] = toScreen(c1, AR[RI], mouse, t, P.x, P.y), inside = x > 10 && x < vw - 10 && yy > 70 && yy < vh - 10, on = open === k;
    const cd = el.querySelector('i'), cw = cd.offsetWidth, hh = cd.offsetHeight / 2;
    /* each point keeps its label on one side: points on the right half of the picture always show it on their left; the others move it
       only when the card would not fit, and with a margin, so a label never jumps back and forth as the picture drifts */
    const was = el.classList.contains('flip'), m = was ? -40 : 0;
    el.classList.toggle('flip', vw <= 900 || vh <= 500 ? PTS[k].ps === 'L' : vw <= 900 ? x > vw * .62 + m : PTS[k].x > .6 || x + 46 + cw > vw + m);
    /* the card never leaves the screen: beside the point on wide screens, under it on narrow ones */
    if (vw > 900) el.style.setProperty('--dy', `${(Math.min(vh - hh - 20, Math.max(hh + 84, yy)) - yy).toFixed(1)}px`);
    else el.style.setProperty('--dy', `${Math.min(0, vh - 12 - yy - 34 - hh * 2).toFixed(1)}px`);
    el.classList.toggle('up', vw > 900 && yy > vh * .56);
    if (vw <= 900) { const half = cw / 2 + 12; el.style.setProperty('--dx', `${(Math.min(vw - half, Math.max(half, x)) - x).toFixed(1)}px`); }
    el.style.visibility = inside ? 'visible' : 'hidden'; el.style.opacity = dv * (open >= 0 && !on ? .45 : 1);
    el.style.transform = `translate3d(${x.toFixed(2)}px,${yy.toFixed(2)}px,0)`; });
  const foot = i => i === RI || (i === 3 && narrow()) ? 1 : 0; shade.style.opacity = (foot(st.A) * (1 - (st.A === st.B ? 0 : st.mix)) + (st.A === st.B ? 0 : foot(st.B) * st.mix)) * (1 - intro);
  const mv = st.A === MI ? 1 - (st.B !== MI ? st.mix : 0) : st.B === MI ? st.mix : 0;
  pins(st.A === MI ? ca : cb, mv * (1 - Math.min(1, fog * 1.4)), t);
  /* header and bar follow the scene */
  if (st.dom + (TALL[st.dom] ? .5 : 0) !== lastDom) { lastDom = st.dom + (TALL[st.dom] ? .5 : 0); const ink = !!S[st.dom].ink && !(S[st.dom].sky && TALL[st.dom]);  /* the tall hero has a dusk sky at the top: cream header */
    header.classList.toggle('ink', ink);
    document.querySelector('meta[name=theme-color]').content = ink ? '#EDE7D1' : '#1d1917'; }
  headerBar();
  bar.style.transform = `scaleX(${Math.min(1, py / MAXY)})`;
}

/* a point opens its card on click; the same point, the cross, Escape, a click outside or scrolling on closes it */
function lookAt(k) {
  if (k === look.k) return;
  look.k = k; look.y = smoother ? smoother.scrollTop() : scrollY; root.classList.toggle('looking', k >= 0);
  dotEls.forEach((el, i) => { el.classList.toggle('on', i === k); el.querySelector('.hs').setAttribute('aria-expanded', i === k); }); }
dotEls.forEach((el, k) => { const b = el.querySelector('.hs');
  b.addEventListener('click', () => lookAt(look.k === k ? -1 : k));
  el.querySelector('.x').addEventListener('click', () => { lookAt(-1); b.focus({preventScroll:true}); }); });
addEventListener('keydown', e => { if (e.key === 'Escape' && look.k >= 0) { const b = dotEls[look.k].querySelector('.hs'); lookAt(-1); b.focus({preventScroll:true}); } });
document.addEventListener('click', e => { if (look.k >= 0 && !e.target.closest('#dots .dot')) lookAt(-1); });

/* ---------- scrolling ---------- */
gsap.registerPlugin(ScrollTrigger, ScrollSmoother);
ScrollTrigger.config({ignoreMobileResize:true});
/* GSAP ScrollSmoother eases the whole page, and the background reads the same eased position, so text and clouds move as one.
   Phones keep their own native scroll, which is already smooth there. */
if (!RM && ScrollTrigger.isTouch !== 1) {
  document.documentElement.classList.add('sm');
  smoother = ScrollSmoother.create({wrapper:'#smooth-wrapper', content:'#smooth-content', smooth:1.6, ease:'expo.out', effects:false, smoothTouch:false});
  /* what position:sticky did before: each block of text waits on screen while its chapter passes */
  const pin = (el, sec, top) => ScrollTrigger.create({trigger:el, pin:el, pinSpacing:false, start:`top ${top * 100}%`,
    endTrigger:sec, end:() => `bottom ${Math.round(top * vh + el.offsetHeight)}px`, invalidateOnRefresh:true});
  const hold = (el, top, sec) => ScrollTrigger.create({trigger:el, pin:el, pinSpacing:false, start:`top ${top * 100}%`,
    endTrigger:sec, end:() => `top+=${Math.round(innerHeight * (sec.id === 'location' ? 1.6 : .8))} top`, invalidateOnRefresh:true});
  if (innerWidth > 700) $$('.ch > .blk').forEach(b => { const w = document.createElement('div'); w.className = 'pw'; b.before(w); w.appendChild(b); hold(w, b.closest('#ridge') ? 0 : .2, b.closest('section')); });
  /* the pin goes on a wrapper: the block inside is free to fade and rise without fighting the pin */
  { const s = $('#spaces .in'), w = document.createElement('div'); w.className = 'pw'; s.before(w); w.appendChild(s); hold(w, 0, $('#spaces')); }
}
/* a glide to a section gives way as soon as the visitor scrolls */
let glide = null;
['wheel', 'touchstart', 'keydown'].forEach(n => addEventListener(n, () => { if (glide) { glide.kill(); glide = null; } }, {passive:true}));
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const id = a.getAttribute('href'), el = id.length > 1 && $(id); if (!el) return;
  if (a.dataset.k) $('#ftype').value = a.dataset.k;
  e.preventDefault(); const top = id === '#hero' ? 0 : Math.min(MAXY, docTop(el) + (id === '#contact' ? vh * .06 : 0));
  if (smoother) { const far = Math.abs(top - smoother.scrollTop()) / vh;
    glide = gsap.to(smoother, {scrollTop:top, duration:Math.min(3.4, 1.4 + far * .12), ease:'power3.inOut', overwrite:true}); }
  else scrollTo({top, behavior: RM ? 'auto' : 'smooth'});
  history.replaceState(null, '', id); });

/* words rise out of a mask, the rest follows, pictures rise out of the cloud; everything sinks back as the chapter leaves */
function words(el) {
  const walk = n => [...n.childNodes].forEach(c => {
    if (c.nodeType === 3) { const frag = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) { frag.append(' '); return; }
        const o = document.createElement('span'); o.className = 'w'; const i = document.createElement('span'); i.textContent = t; o.append(i); frag.append(o); });
      c.replaceWith(frag); }
    else if (c.nodeType === 1 && !c.classList.contains('sr')) walk(c); });
  walk(el); return [...el.querySelectorAll('.w>span')]; }
function textMotion() {
  if (RM) return;
  /* with ScrollSmoother the page is already eased, so the text follows it directly instead of lagging a second time */
  const SC = smoother ? true : .8;
  /* how far down the words wait: the Arabic masks are taller, to leave room for the tails of the letters */
  const DOWN = document.documentElement.dir === 'rtl' ? 175 : 115;
  $$('h2').forEach(h => { h.setAttribute('aria-label', h.textContent.trim().replace(/\s+/g, ' ')); words(h); });
  $$('.ch, #spaces').forEach(sec => {
    const blk = sec.querySelector('.blk'), W2 = [...blk.querySelectorAll('h2 .w>span')];
    const rest = [...blk.querySelectorAll('.k, .lede, .facts li, .go')], out = sec.id === 'spaces' ? sec.querySelector('.in') : blk;
    /* start hidden: inside a scrubbed timeline only the first of a stagger is drawn before its start */
    gsap.set(W2, {yPercent:DOWN, rotate:3}); if (rest.length) gsap.set(rest, {y:34, autoAlpha:0});
    const tl = gsap.timeline({scrollTrigger:{trigger:sec, start:sec.id === 'location' ? () => `top+=${Math.round(innerHeight * .26)} top` : 'top 85%', end:sec.id === 'location' ? () => `top+=${Math.round(innerHeight * .74)} top` : 'top 25%', invalidateOnRefresh:true, scrub:SC}})
      .fromTo(W2, {yPercent:DOWN, rotate:3}, {yPercent:0, rotate:0, stagger:.03, duration:.5, ease:'power3.out'}, 0);
    if (rest.length) tl.fromTo(rest, {y:34, autoAlpha:0}, {y:0, autoAlpha:1, stagger:.05, duration:.4, ease:'power2.out'}, .2);
    /* the thin line above the facts comes in with them, not before */
    blk.querySelectorAll('.facts').forEach(f => { const c = getComputedStyle(f).borderTopColor; gsap.set(f, {borderTopColor:'rgba(237,231,209,0)'});
      tl.to(f, {borderTopColor:c, duration:.4, ease:'power2.out'}, .25); });
    gsap.fromTo(out, {autoAlpha:1, y:0}, {autoAlpha:0, y:smoother ? -90 : -36, ease:'sine.in', immediateRender:false,
      scrollTrigger:{trigger:sec, start:() => `top+=${Math.round(innerHeight * (sec.id === 'location' ? 1.12 : .45))} top`, end:() => `top+=${Math.round(innerHeight * (sec.id === 'location' ? 1.55 : .78))} top`, scrub:SC, invalidateOnRefresh:true}}); });
  $$('.list li').forEach((li, i) => gsap.from(li, {x:80, autoAlpha:0, ease:'power3.out', scrollTrigger:{trigger:'#spaces', start:`top+=${vh * (.15 + i * .08)} bottom`, end:`top+=${vh * (.5 + i * .08)} bottom`, scrub:SC}}));
  gsap.from('#brochure .bro > *', {y:60, autoAlpha:0, stagger:.12, ease:'power3.out', scrollTrigger:{trigger:'#brochure .bro', start:'top 88%', end:'top 40%', scrub:SC}});
  gsap.from('#opening > *', {y:50, autoAlpha:0, stagger:.12, ease:'power3.out', scrollTrigger:{trigger:'#opening h2', start:'top 92%', end:'top 58%', scrub:SC}});
  gsap.from('#partners .pg', {y:60, autoAlpha:0, stagger:.06, ease:'power2.out', scrollTrigger:{trigger:'#partners', start:'top 85%', end:'top 45%', scrub:SC}});
  gsap.from('#contact .blk-in', {y:80, autoAlpha:0, stagger:.15, ease:'power3.out', scrollTrigger:{trigger:'#contact .ct', start:'top 95%', end:'top 45%', scrub:SC}});
  gsap.to('#hero .sub', {y:-60, autoAlpha:0, ease:'none', scrollTrigger:{trigger:'#hero', start:'4% top', end:'26% top', scrub:SC}});
}

/* ---------- start: the clouds part to show the mall in the morning sky ---------- */
measure(); size();
let lw = innerWidth;
/* the address bar of a phone sliding away is not a resize */
addEventListener('resize', () => { if (TOUCH && innerWidth === lw) return; lw = innerWidth; size();
  /* turned on its side or back: fetch the pictures made for that way round */
  S.forEach((s, i) => { if (s.p && loaded[i] && TALL[i] !== upright()) load(i); }); });
ScrollTrigger.addEventListener('refresh', measure);
if (document.readyState === 'complete') requestAnimationFrame(() => ScrollTrigger.refresh()); else addEventListener('load', () => ScrollTrigger.refresh());
textMotion();
gsap.ticker.add(() => frame(performance.now()));
const go = () => {
  opened = performance.now(); ema = 16; $('#climb').classList.add('out');
  document.documentElement.classList.remove('js');
  if (RM) { intro = 0; return; }
  const o = {v:1}; gsap.to(o, {v:0, duration:3.2, ease:'power2.inOut', onUpdate:() => intro = o.v});
  gsap.from('header', {y:-16, autoAlpha:0, duration:1.1, ease:'power2.out', delay:2});
  gsap.from('#hero .sub > *', {y:40, autoAlpha:0, filter:'blur(10px)', duration:1.4, ease:'power3.out', stagger:.16, delay:1.6});
};

/* ---------- opening screen ---------- */
(async () => {
  const el = $('#climb'), hill = $('#climb .hill'), done = $('#climb .done'), pt = $('#climb .pt'), num = $('#climb .pt b');
  /* the ridge line: a slow start, a shoulder half way, then the top, where the point arrives at 100 */
  const TOP = .84, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const rise = x => .8 - .2 * sm(0, .42, x) - .34 * sm(.38, TOP, x) + .1 * sm(TOP, 1.1, x) + .008 * Math.sin(x * 31);
  const d = 'M' + Array.from({length:161}, (_, i) => `${(i * 6.25).toFixed(1)} ${(rise(i / 160) * 1000).toFixed(1)}`).join('L');
  $$('#climb path').forEach(p => p.setAttribute('d', d));
  /* nothing scrolls until the page is open */
  const stop = e => { if (e.type !== 'keydown' || [' ', 'ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'].includes(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); } };
  const EV = ['wheel', 'touchmove', 'keydown']; EV.forEach(n => addEventListener(n, stop, {passive:false, capture:true}));
  if (smoother) smoother.paused(true);
  const t1 = performance.now(), cards = $$('#dots img, #pins img, #partners img, #brochure img'); let all = false, shown = 0, last = t1; OPEN.of += cards.length + 1;
  cards.forEach(im => step(im.decode()));
  if (document.fonts) step(document.fonts.ready); else OPEN.n++;
  shaders.then(() => gl && setTimeout(() => el.classList.add('sky'), 300));
  pictures.then(() => all = true);
  await new Promise(res => (function tick() {
    const now = performance.now(), dt = Math.min(.1, (now - last) / 1000); last = now;
    /* on a very slow connection: after 12 seconds the light copies are enough, and the full ones finish behind the open page */
    const ok = (all && OPEN.n >= OPEN.of) || (now > 12000 && OPEN.light) || now > 45000, to = ok ? 1 : Math.min(.97, Math.max(OPEN.n / OPEN.of, OPEN.light ? now / 12400 : 0));
    shown = Math.max(shown, Math.min(to, shown + Math.min(.75 * dt, (to - shown) * (1 - Math.exp(-dt / .3)) + .02 * dt)));
    const x = (.1 + .9 * shown) * TOP, p = Math.round(shown * 100);
    done.style.clipPath = `inset(-20px ${(100 - x * 100).toFixed(2)}% -20px 0)`;
    pt.style.transform = `translate(${x * hill.clientWidth}px,${rise(x) * hill.clientHeight}px)`;
    if (num.textContent !== '' + p) { num.textContent = p; el.setAttribute('aria-valuenow', p); }
    if (shown >= .9995) res(); else requestAnimationFrame(tick); })());
  await new Promise(r => setTimeout(r, 350));
  EV.forEach(n => removeEventListener(n, stop, {capture:true})); if (smoother) smoother.paused(false);
  go();
})();
}
