// What happens when: T = how many steps you have slid (one step = 80% of a screen).
'use strict';
{
const $=q=>document.querySelector(q), cv=$('#gl'), sc=$('#scroll'); let Z=null, booted=false;
let W=1,H=1,tall=true,ratio=1; const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// slide -> story. The list in pace.js gives each moment the slide it needs; a soft curve runs through its points
let END=30; const pacing=()=>PACE[tall?'tall':'wide'];
const warp=r=>{ const [h,P]=pacing(), n=P.length-1, x=clamp(r/h,0,n-1e-6), i=Math.floor(x), t=x-i, a=P[i], b=P[i+1], m0=i?(b-P[i-1])/2:b-a, m1=i<n-1?(P[i+2]-a)/2:b-a, t2=t*t, t3=t2*t; return (2*t3-3*t2+1)*a+(t3-2*t2+t)*m0+(3*t2-2*t3)*b+(t3-t2)*m1; };
const slideAt=T=>{ const [h,P]=pacing(); let a=0,b=P.length-1; while(b-a>1){ const m=(a+b)>>1; P[m]<=T?a=m:b=m; } return h*(a+clamp((T-P[a])/((P[b]-P[a])||1))); };
const touch={x:0,y:0,v:0,tx:0,ty:0,want:0};
function cams(){ tall=W<H*.95;
  const zc=tall?W/268:W/640, zf=Math.min((W-(tall?26:80))/CV.W,(H-(tall?90:64))/CV.H), zs=tall?W/522:Math.min(W*.62/CV.W,H*1.02/CV.H);
  return {close:[tall?30+W/zc/2:CV.W/2, H/zc/2+14, zc], fit:[CV.W/2,CV.H/2,zf], cut:[CV.W/2,CV.H/2,zs]}; }
let C=null;
const mixCam=(a,b,t)=>{ const z=a[2]*Math.pow(b[2]/a[2],t), w=Math.abs(a[2]-b[2])<1e-6?t:(1/z-1/a[2])/(1/b[2]-1/a[2]); return [lerp(a[0],b[0],w),lerp(a[1],b[1],w),z]; };
function state(T){
  let cam=mixCam(C.close,C.fit,smooth(T,.12,.95)); cam=mixCam(cam,C.cut,smooth(T,1.05,1.7));
  const top=y=>(y-cam[1])*cam[2]+H/2, k=clamp((T-1.18)/(3.72-1.18)), ease=k+Math.sin(k*Math.PI*2)*-.045, from=-14, to=Math.max(H+260*cam[2]*.5+40,top(CV.H+345));
  const lineY=T<1.18?-200:lerp(from,to,ease), cut=(lineY-H/2)/cam[2]+cam[1];
  return {cam,lineY,cut:cut+(T>3.72?smooth(T,3.72,4.2)*400:0),thick:lerp(3,tall?10:12,smooth(lineY,-10,top(20))),grey:smooth(T,.02,.7),lens:smooth(T,3.35,4.05)};
}
// everything after the CV, as numbers for the light. Views are measured from the eye: x right, y up, z away
// the cutting line: the blue of his name on the CV (#17365d), and a softer light of the same blue
const INK={core:[23/255,54/255,93/255],light:[.16,.36,.66]};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], nor=a=>{ const l=Math.hypot(...a)||1; return a.map(v=>v/l); }, crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], mix3=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
const look=(e,to,roll=0)=>{ const f=nor(sub(to,e)), r0=nor(crs([0,1,0],f)), u0=crs(f,r0), c=Math.cos(roll),s=Math.sin(roll), r=r0.map((v,i)=>v*c+u0[i]*s), u=u0.map((v,i)=>v*c-r0[i]*s); return [r[0],u[0],f[0],r[1],u[1],f[1],r[2],u[2],f[2]]; };
const ENDP=[0,0,16.9];
function flow(T){ const F=H*(tall?.9:.95), sc=tall?.58:1, hx=W/2/F, hy=H/2/F, vib=smooth(T,4.36,4.80), rise=1-Math.pow(1-clamp((T-5.10)/1.3),2.2), under=smooth(T,6.8,7.5);
  let A=0,B=0,m=0,sp=0; if(T>=5.44){ A=B=1; } if(T>=6.85){ A=1;B=2; m=clamp((T-6.85)/.75); sp=.35; } if(T>=7.6){ A=B=2; m=0; } if(T>=10.45){ A=2;B=3; m=clamp((T-10.45)/.85); sp=1.1; } if(T>=11.3){ A=B=3; m=0; } if(T>=12.72){ A=3;B=4; m=clamp((T-12.72)/.95); sp=1.3; } if(T>=13.67){ A=B=4; m=0; }
  // eye: outside the pipe, into it, through it, out to the report
  const dist=tall?1/(.80*2*hx):1.34/(.74*2*hy), last=[tall?0:-hx*dist*.40,tall?-hy*dist*.27:0,ENDP[2]-dist], go=smooth(T,11.9,12.5), u=lerp(.17,.93,Math.pow(clamp((T-11.9)/1.2),1.15)), out0=tall?[.15,5.4,-2.9]:[-1.55,4.5,-2.7], to0=tall?[.05,0,4.75]:[-1.45,0,3.9], o1=mix3(out0,[out0[0]*.8,out0[1]*.86,out0[2]+.5],smooth(T,10.45,11.95));
  const ax=axis(u), ah=axis(u+.055), stop=smooth(T,12.75,13.35); let eye=mix3(mix3(o1,ax,go),last,stop), to=mix3(mix3(to0,ah,go),[last[0],last[1],ENDP[2]],stop), near=.3, wide=.012, dim=1;
  if(T>14.4){ const k=smooth(T,14.45,15.35), g=smooth(T,14.45,15.05), d=dist*Math.pow(.016/dist,k), bx=.1527, by=-.165; eye=[bx+(last[0]-bx)*d/dist*(1-g),by+(last[1]-by)*d/dist*(1-g),ENDP[2]-d]; to=[eye[0],eye[1],ENDP[2]+1]; near=lerp(.3,.004,smooth(T,14.4,14.8)); wide=lerp(.012,.7,k); dim=lerp(1,.42,k)*(1-smooth(T,15.16,15.56)); }   // into the one bar that matters
  const rot=look(eye,to);
  return {uF:F,uHalf:[hx,hy],uLens:A===0?lerp(1,1.25,vib):smooth(T,8.8,9.4), uVib:vib, uBlow:1.55*Math.pow(clamp((T-4.88)/.56),1.7), uMore:smooth(T,4.40,4.92)*.8,
    uH:sc*lerp(.80,.34,rise)-sc*under*.9, uAmp:lerp(.5,tall?.98:.86,rise)+smooth(T,6.3,6.95)*.22+under*.3, uPit:lerp(-hy*1.5,tall?hy*.02:0,rise)+under*.35, uSc:sc,
    uTidy:smooth(T,9.35,10.3), uFall:clamp((T-9.2)/1.15), uDol:lerp(-1.1,.12,smooth(T,6.9,9.2)), uFoc:T<6.85?2.2*sc:T<10.45?lerp(lerp(2.2*sc,3.2,smooth(T,6.85,7.3)),1.02,smooth(T,7.45,8.6)):lerp(1.05,tall?6:5,smooth(T,10.45,11.1)), uAp:T<5.3?0:lerp(lerp(.006*smooth(T,5.3,5.8),tall?.022:.026,smooth(T,6.85,7.4)),lerp(.012,.0045,smooth(T,9.3,10.3)),smooth(T,8.6,9.4))*(1-smooth(T,13.1,13.7)),
    uCalm:T>=5.44?1:0, uYaw:-2.9*(1-smooth(T,6.8,10.25))*(1-.15*smooth(T,6.8,10.25))+(T-8.5)*-.10*(1-smooth(T,9.6,10.25)), uRoll:.75*(1-smooth(T,6.9,10.1))-.22*Math.sin((T-7)*1.5)*(1-smooth(T,9.2,10.1)), uVol:[tall?1.25:2.15,tall?1.30:1.30,tall?1.45:2.0,0], uWide:wide, uNear:near, uDim3:dim, uPop:smooth(T,7.2,8.2)*(1-smooth(T,9.6,10.3)), uPR:tall?.40:.44, uMouth:.12, uRS:1, uEnd:ENDP, uEye:eye, uRot:rot, uMx:[A,B,m,sp],
    uInk:1-smooth(T,10.6,11.2), uPulse:smooth(T,10.9,11.4)*(1-.93*smooth(T,13.2,13.9)), vib, A, B, kept:T>=10.45};
}
// ---- part 3: small matrices, columns are where the thing's own x, y, z point (x right, y up, z away) ----
const mm=(a,b)=>{ const o=[]; for(let c=0;c<3;c++) for(let r=0;r<3;r++) o.push(a[r]*b[c*3]+a[3+r]*b[c*3+1]+a[6+r]*b[c*3+2]); return o; }, mv=(m,v)=>[0,1,2].map(r=>m[r]*v[0]+m[3+r]*v[1]+m[6+r]*v[2]), ms=(m,k)=>m.map(v=>v*k);
const RX=a=>{ const c=Math.cos(a),s=Math.sin(a); return [1,0,0,0,c,s,0,-s,c]; }, RY=a=>{ const c=Math.cos(a),s=Math.sin(a); return [c,0,-s,0,1,0,s,0,c]; }, RZ=a=>{ const c=Math.cos(a),s=Math.sin(a); return [c,s,0,-s,c,0,0,0,1]; };
// keys: [T, values...]. The view glides through them in one curve: it never stops at a key, and never swings past one
const key=(T,K)=>{ const n=K.length; T=clamp(T,K[0][0],K[n-1][0]); let i=0; while(i<n-2&&T>K[i+1][0]) i++; const a=K[i],b=K[i+1],h=b[0]-a[0],t=(T-a[0])/h,t2=t*t,t3=t2*t;
  const lean=(q,j)=>{ if(q<1||q>n-2) return 0; const h0=K[q][0]-K[q-1][0],h1=K[q+1][0]-K[q][0],d0=(K[q][j]-K[q-1][j])/h0,d1=(K[q+1][j]-K[q][j])/h1; if(d0*d1<=0) return 0; const w1=2*h1+h0,w2=h1+2*h0; return (w1+w2)/(w1/d0+w2/d1); };
  return a.slice(1).map((v,k)=>{ const j=k+1; return (2*t3-3*t2+1)*a[j]+(t3-2*t2+t)*h*lean(i,j)+(3*t2-2*t3)*b[j]+(t3-t2)*h*lean(i+1,j); }); };
let moonAt=[0,0,1]; const you_={x:0,y:0,v:0};    // where the visitor's finger or mouse is, seen from the moon
function late(T,time){ const F=H*(tall?.9:.95), hx=W/2/F, hy=H/2/F, L=[], base={uF:F,uHalf:[hx,hy],uWide:.012,uNear:.3,uDim3:1,uCalm:0,uPop:0,uInk:0,uGrow:1,uGap:0,uPulse:0,uFlow:time*.25+T*.6,uFoc:1.6,uAp:.004,uSc:1};
  const B=tall?[0,-1,0, 1,0,0, 0,0,-1]:[1,0,0, 0,1,0, 0,0,-1], fly=Math.sin(time*.4)*.02, foot=(u,v)=>T>17?[u,v,0]:[u,v,0];
  // the board. Keys: look-at on the board u,v / distance / tip, turn, roll / how large
  const spanU=tall?hy*2:hx*2, full=tall?62/(spanU*.60):62/(spanU*.62), k=.05;                                    // whole board in view at distance full*k
  // a real board, seen by the signals running through it; its lines lift off as light, gather into the player's circuit, and become real again
  const lampAt=t=>{ const kf=(R/75)*4/F, big=smooth(t,21.55,22.2), kk=lerp(kf*(tall?2.35:2.0),kf,big), y=lerp(tall?C[1]+H*.05:H*.47,C[1]+R*lerp(tall?1.80:1.58,.36,smooth(t,22.25,23.0)),big), x=lerp(W*.5,C[0],big); return {M:ms(mm(RY(lerp(-.62,.02,smooth(t,20.9,22.1))+fly*(1-big)),mm(RX(lerp(-.34,0,big)),[1,0,0, 0,1,0, 0,0,-1])),kk),o:[(x-W/2)/F*4,-(y-H/2)/F*4,4]}; };
  const R=tall?W*.365:H*.31, C=tall?[W*.5,H*.375]:[W*.68,H*.43]; moonAt=[...C,R];
  if(T>16.2&&T<24.1){ const D=full*k, P=tall?6.6:3.85;   // [T, look-at u,v / distance / tip, turn, roll]
    const c=key(T,tall?[[16.2,-40,6,2.05,-.98,-.34,-.12],[17.6,-8,-2,1.75,-.86,.10,.04],[18.7,2,0,2.05,-.74,.30,.10],[19.6,0,0,2.30,-.66,.14,.14],[20.6,1,0,2.45,-.50,-.18,.20],[21.7,30.5,0,P,-.18,-.38,.42],[23.0,30.5,0,P*.97,-.06,.36,.36],[24.1,30.5,0,P*1.02,-.02,.42,.30]]
      :[[16.2,-40,6,1.85,-.98,-.34,-.06],[17.6,-8,-2,1.55,-.86,.10,.02],[18.7,2,0,1.70,-.76,.28,.04],[19.6,0,0,1.45,-.72,.16,.05],[20.6,0,0,1.52,-.58,-.14,.03],[21.7,30.5,0,P,-.26,.26,.02],[23.0,30.5,0,P*.97,-.20,-.32,-.02],[24.1,30.5,0,P*1.02,-.16,-.38,-.02]]);
    const up=smooth(T,20.8,21.7), M=ms(mm(RZ(c[5]+fly*.5),mm(RY(c[4]+fly),mm(RX(c[3]),B))),k), at=[0,hy*c[2]*(tall?.17:.22)*up,c[2]], o=sub(at,mv(M,[c[0],c[1],0])), foc=c[2]*1.0;
    const mk=smooth(T,18.75,19.75), tb=smooth(T,20.7,21.5), xr=smooth(T,22.85,23.25), mz=smooth(T,23.05,24.0), LA=lampAt(20.7);
    const realA=(T<18.75?1:0)*(1-smooth(T,18.4,18.75)), realB=smooth(T,19.6,20.05)*(1-xr), real=T<18.75?realA:realB, lamp=T<18.75?1.25*smooth(T,16.6,17.4)*lerp(.35,1,realA):1.35*realB;
    const ap=lerp(.0045,.0,real), U={...base,uM:M,uMo:o,uM2:M,uMo2:o,uFoc:foc,uAp:ap,uNear:.22,uWide:.03,uReal:real,uHide:1-smooth(real,.02,.22),uLamp:lamp,uFar:T<18.75?7.5:60}, Q={uF:F,uM:M,uMo:o,uGap:0,uFoc:foc,uAp:ap,uCol:[1,.50,.15],uReal:real,uLamp:lamp,uFar:T<18.75?7.5:60}, SU={uF:F,uM:M,uMo:o,uTime:time,uLamp:lamp};
    if(T<18.75){ L.push({t:'solid',set:'field',u:{...SU,uFade:realA,uFar:7.5}}); L.push({t:'beam',solid:1,A:5,B:6,pics:['field','board'],u:{...U,uMx:[5,6,0,.7],uGrow:1,uPulse:lerp(1.5,.8,smooth(T,16.8,17.6))*lerp(.4,1,realA),uDim3:lerp(.62,.85,realA)}},{t:'pads',solid:T<18.45,set:'field',u:{...Q,uShow:1.2,uWide2:90,uPadI:0}}); }
    else if(T<19.75) L.push({t:'beam',solid:1,A:5,B:6,pics:['field','board'],u:{...U,uReal:0,uHide:1,uMx:[5,6,mk,.7],uLift:1,uGrow:1,uPulse:.55,uDim3:.62}});
    if(T>=19.6&&T<23.3){ L.push({t:'solid',set:'main',u:{...SU,uFade:realB,uBuild:clamp((T-19.75)/1.0)}}); if(T>20.7) L.push({t:'solid',set:'player',u:{...SU,uFade:realB,uSlideP:clamp((T-20.75)/1.15),uBuild:clamp((T-20.75)/.9),uOn:smooth(T,21.6,21.9),uGlassF:1}}); }
    if(T>=19.75&&T<23.05) L.push({t:'beam',solid:1,A:5,B:6,pics:['board','player'],u:{...U,uMx:[5,6,tb,.6],uPulse:lerp(.7,.35,tb),uDim3:lerp(.85,.95,tb),uShellI:lerp(1,.07,smooth(T,21.3,21.9))+xr*.55,uDiscI:smooth(T,21.5,21.8)}});
    if(T>=23.05) L.push({t:'beam',A:5,B:6,pics:['player','lamp'],u:{...U,uReal:0,uHide:1,uM2:LA.M,uMo2:LA.o,uMx:[5,6,mz,.8],uPulse:.35,uFoc:4,uAp:0,uShellI:.62,uDim3:lerp(.95,.55,mz)}});
    if(T>19.0&&T<23.35) L.push({t:'pads',solid:real>.5||T>19.9,set:'copper',u:{...Q,uShow:clamp((T-19.2)/.7),uPadI:.40*(1-smooth(T,23.0,23.35)),uTube:smooth(T,21.6,21.8)}}); }
  { const TT=T; T-=LS;
  const you=[you_.x,you_.y,you_.v*smooth(T,23.6,24.1)*(1-smooth(T,24.8,25.2))];
  if(T>=20.75&&T<24){ const {M,o}=lampAt(T), out=1-smooth(T,22.7,23.05), real=smooth(T,20.78,21.08), SU={uF:F,uM:M,uMo:o,uTime:time,uLamp:real*lerp(1,.85,smooth(T,21.7,22.4)),uFar:60};
    L.push({t:'solid',set:'lamp',u:{...SU,uFade:real*out,uBuild:clamp((T-20.8)/.85)}}); L.push({t:'beam',solid:1,A:5,B:5,pics:['lamp'],u:{...base,uM:M,uMo:o,uFoc:4,uAp:0,uMx:[5,5,0,0],uDim3:.55*(1-smooth(T,20.80,21.02)),uPulse:.35}}); L.push({t:'pads',solid:1,set:'holes',u:{uF:F,uM:M,uMo:o,uGap:.5,uFoc:4,uAp:0,uShow:1.4,uPadI:.42*(1-real),uCol:[.95,.70,.36],uReal:real*out,uLamp:SU.uLamp,uTube:-1}}); }
  if(T>21.5&&T<26.3){ const k=lerp(-1.12,.985,Math.pow(clamp((T-24.75)/1.0),1.0)); L.push({t:'moon',u:{uDisc:[...C,R],uShell:smooth(T,21.6,22.2)*(1-smooth(T,25.3,25.9)),uWake:clamp((T-22.95)/1.15)*1.04,uPhase:k,uLit:1-smooth(T,25.55,25.8),uYou:you}}); }
  if(T>25.35){ const u=smooth(T,25.8,26.6); L.push({t:'beam',A:7,B:7,n:GOOD,u:{...base,uFoc:1,uAp:0,uMx:[7,7,0,0],uArc:[C[0],C[1],R*.992,u],uArc2:[R*.075,3.2,H*(tall?.485:.50),lerp(.34,.075,Math.pow(u,.7))*smooth(T,25.4,25.75)],uDim3:1}}); }
  T=TT; }
  return L; }
let W0=null, word=[0,0,1,1], word4=[0,0,1,1], word1=[0,0,1,1], pace=0;
function draw(T,time,camOver,greyOver){
  const s=state(T); if(camOver) s.cam=camOver; if(greyOver!=null) s.grey=greyOver; const f=T>=4.28&&T<15.65?flow(T):null, V={vib:f?f.vib:0,T};
  if(f){ const z=1.55*f.uSc; f.uPh=swell(T,time); V.sea=x=>{ const zz=z, wx=(x-W/2)/f.uF*zz/f.uSc, y=(wave(wx,zz/f.uSc,f.uPh,f.uAmp))*f.uSc-f.uH+f.uPit*zz; return H/2-y/zz*f.uF; }; f.uFlow=time*.33+T*.9; }
  const layers=T<4.28?null:[]; if(f) layers.push({t:'beam',A:f.A,B:f.B,n:f.kept?GOOD:NF,u:f}); { const t=touch.v>.05?1:0, L1=Math.max(1,Math.hypot(touch.x-moonAt[0],touch.y-moonAt[1])/(moonAt[2]*1.15)), gx=t?(touch.x-moonAt[0])/(moonAt[2]*1.15)/L1:Math.sin(time*.55)*.75, gy=t?-(touch.y-moonAt[1])/(moonAt[2]*1.15)/L1:Math.sin(time*.41+1)*.55, q=window.__stop?1:.07; you_.x+=(gx-you_.x)*q; you_.y+=(gy-you_.y)*q; you_.v=1; }
  if(T>15.5) layers.push(...late(T,time));
  const g=smooth(T,4.34,4.7), w1=word.map((v,i)=>lerp(v,word1[i],g)); V.moon=moonAt; const w=W0.draw(T,time,W,H,V);
  if(Z) Z.draw({...s,layers,hot:INK,spk:clamp(.55+pace*1.3),dim:w.dim,dk:w.dk,word:T>8?word4:w1,touch:[touch.x,touch.y,Math.min(W,H)*.24,touch.v],time});
  const e=smooth(T,26.55+LS,27.05+LS); fin.style.opacity=e; fin.style.visibility=e>.01?'visible':'hidden';
  hint.style.opacity=camOver?0:1-smooth(T,.03,.2);
}
const again=$('#again'), fin=$('#fin'), hint=$('#hint'), kick=matchMedia('(hover:hover) and (pointer:fine)').matches; hint.textContent=kick?'Scroll':'Slide up'; W0=makeWords($('#words'));
// on a slow phone the glow gives way first; the CV text is the last thing to lose sharpness
const EASE=[[1,1],[1,.7],[1,.5],[.8,.5],[.66,.5]]; let lv=0; const U=()=>H*.74; let sm=0,s1=0,prev=0,tm=0,last=0,slow=0,cnt=0,was=0,fixed=false,keep=null,keepT=0,on=false;
function size(quiet){ W=innerWidth; H=innerHeight; C=cams(); END=pacing()[0]*(pacing()[1].length-1); const dp=Math.min(devicePixelRatio||1,tall?2.5:2); ratio=dp*EASE[lv][0]; if(Z){ Z.page(Math.round(clamp(C.close[2]*CV.W*dp,1400,tall?2048:2600))); Z.size(W,H,ratio,EASE[lv][1]*(tall?.8:1)); }
  $('#track').style.height=END*U()+'px'; W0.size(W,H); { const b=W0.all[0].b, c=W0.all[4].b; word=[b.x,b.y,Math.max(150,b.w*.72),b.h*.5+(tall?34:44)]; word4=[c.x,c.y,Math.max(170,c.w*.8),c.h*.5+(tall?30:40)]; const j=W0.all[1].b; word1=[j.x,j.y,Math.max(150,j.w*.80),j.h*.5+(tall?30:44)]; } if(on&&!quiet) sc.scrollTop=sm*U(); }
function tick(now){
  if(window.__stop||!on) return; requestAnimationFrame(tick); if(document.hidden){ prev=0; return; } if(!prev){ prev=now; return; }
  const raw=now-prev; if(now-last>12000&&raw<30&&Math.abs(clamp(sc.scrollTop/U(),0,END)-sm)<.004) return; prev=now; const dt=Math.min(.05,raw/1000), TT=warp(sm); if(!calm) tm+=dt*(1-smooth(TT,3.8,4.1)*(1-smooth(TT,4.3,4.7)))*(1-.5*smooth(TT,7.2,7.8)*(1-smooth(TT,10.4,10.9)));
  if(soft_&&(pace<.02||now>soft_)){ soft_=0; size(true); } if(raw<120&&!Z.jobs.length&&!soft_){ slow+=raw; if(++cnt>=45){ const avg=slow/cnt; cnt=slow=0; if(avg>23&&!fixed){ if(was&&avg>was*.92){ lv=Math.max(0,lv-1); fixed=true; soft_=now+2500; } else if(lv<EASE.length-1){ was=avg; lv=Math.min(EASE.length-1,lv+(avg>38?2:1)); soft_=now+(avg>38?500:2500); } } } }
  const go=keep!==null?keep:clamp(sc.scrollTop/U(),0,END); { const k=1-Math.exp(-dt*(calm?60:15)), a=sm; s1+=(go-s1)*k; const far=Math.abs(s1-sm), most=calm?1e9:Math.max(2.9,far*1.5)*dt; sm+=clamp((s1-sm)*k,-most,most); pace+=(Math.min(1.5,Math.abs(sm-a)/Math.max(dt,.001))-pace)*(1-Math.exp(-dt*6)); }   // two soft steps: no jerk at the start or the stop of a slide; and after a hard flick the story runs, it does not jump
  touch.v+=(touch.want-touch.v)*(1-Math.exp(-dt*(touch.want?9:3.2))); touch.x+=(touch.tx-touch.x)*(1-Math.exp(-dt*14)); touch.y+=(touch.ty-touch.y)*(1-Math.exp(-dt*14));
  draw(warp(sm),tm); if(Z.jobs.length&&pace<.03&&n0++%3===0) try{ Z.idle(); }catch(e){ console.warn(e); }
}
let n0=0, soft_=0; const feel=(x,y,v)=>{ if(touch.v<.02){ touch.x=x; touch.y=y; } touch.tx=x; touch.ty=y; touch.want=v; last=performance.now(); };
for(const e of ['touchstart','touchmove']) sc.addEventListener(e,ev=>feel(ev.touches[0].clientX,ev.touches[0].clientY,1),{passive:true}); for(const e of ['touchend','touchcancel']) sc.addEventListener(e,()=>touch.want=0,{passive:true});
sc.addEventListener('pointermove',e=>{ if(e.pointerType==='mouse') feel(e.clientX,e.clientY,.8); },{passive:true}); sc.addEventListener('scroll',()=>last=performance.now(),{passive:true});
let rt; addEventListener('resize',()=>{ if(gone) return; clearTimeout(rt); if(keep===null){ keep=sm; keepT=warp(sm); } rt=setTimeout(()=>{ keep=null; W=innerWidth; H=innerHeight; tall=W<H*.95; sm=s1=slideAt(keepT); size(); if(on) draw(warp(sm),tm); else window.FRONT.size(); },120); });
// if the 3D stops, show the CV as a plain sharp page: never a reload, never a blank screen
function plain(){ Z=null; on=false; front.style.display='none'; window.FRONT.clear(); const c=$('#plain'); if(c.width<500){ c.width=1190; c.height=1684; drawCV(c.getContext('2d'),2); } document.body.classList.add('flat','cv'); }
cv.addEventListener('webglcontextlost',e=>{ e.preventDefault(); if(gone) return; if(on||opening) plain(); else{ Z=null; booted=false; } });
let gone=false, ext=null; window.GONE_CV=()=>{ gone=true; on=false; Z=null; const x=booted&&cv.getContext('webgl2'); ext=x&&x.getExtension('WEBGL_lose_context'); if(ext) ext.loseContext(); };
window.BACK_CV=()=>{ gone=false; opening=false; const go=()=>{ ext=null; booted=false; ready(); }; if(ext){ booted=true; window.CVBUSY=true; cv.addEventListener('webglcontextrestored',go,{once:true}); ext.restoreContext(); } else go(); };
let opening=false; function boot(){ if(booted||gone) return; booted=true; try{ Z=makeCut(cv); size(); if(Z){ draw(0,0,C.close,0); } }catch(e){ console.warn(e); Z=null; } }
// order of work: shapes first, while only the question is on screen; then the fingerprint opens; then the chip's part, a little at a time.
// Nothing may be left for the moment he scrolls: that is what made the first half jerk
const nap=ms=>new Promise(r=>setTimeout(r,ms)); let turn_=0;
async function ready(){ const me=++turn_, off=()=>gone||me!==turn_||!Z||window.__stop; window.CVBUSY=true; await nap(20); if(!gone&&me===turn_) boot(); try{ while(!off()&&!opening&&Z.ahead()) await nap(0); }catch(e){ console.warn(e); } window.CVBUSY=false; if(gone||me!==turn_) return; window.FRONT.start(); await nap(2500); await Promise.race([window.FILMSOON,nap(3000)]); try{ while(!off()&&!opening&&!on&&!hurry&&Z.idle()) await nap(70); }catch(e){ console.warn(e); } }
// he has picked: finish what is left while the lines are still running level
let hurry=false; window.CVREADY=async most=>{ hurry=true; const t0=performance.now(); try{ while(performance.now()-t0<most&&(!Z||Z.jobs.length)){ if(Z){ if(!Z.ahead()) Z.idle(); } else if(!window.CVBUSY&&booted&&!ext) break; await new Promise(r=>requestAnimationFrame(r)); } }catch(e){ console.warn(e); } hurry=false; };

// the front page calls this: dive through the hole in the letter D, where the CV is waiting
const front=$('#front');
function dive(box,done){ // box: the white inside of the D, on screen
  const h0=Math.min(box.h*.70,box.w*.70*CV.H/CV.W), s1=C.close[2]*CV.H/h0, c0=[box.x,box.y], cf=[(CV.W/2-C.close[0])*C.close[2]+W/2,(CV.H/2-C.close[1])*C.close[2]+H/2];
  const at=e=>{ const s=Math.pow(s1,e), w=smooth((1-1/s)/(1-1/s1)), v=(s-1)/(s1-1), x=lerp(lerp(c0[0],W/2,w),cf[0],v), y=lerp(lerp(c0[1],H*.5,w),cf[1],v); { const need=1.9*Math.max(W/box.w,H/box.h); window.FRONT.zoom(s*Math.pow(Math.max(1,need/Math.pow(s1,.88)),smooth(e,.46,.84)),c0,x,y); }
    const z=h0*s/CV.H; draw(0,0,[CV.W/2-(x-W/2)/z,CV.H/2-(y-H/2)/z,z],0); };
  dive.at=at; if(window.__stop) return; if(calm){ at(1); return done(); } const t0=performance.now(); (function f(n){ const k=clamp((n-t0)/1750), e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2; at(e); k<1?requestAnimationFrame(f):done(); })(t0);
}
window.openCV=box=>{ if(on||opening) return; boot(); if(!Z) return plain(); try{ window.FRONT.capture(); opening=true; $('#stage').style.visibility='visible'; last=performance.now();
  dive(box,()=>{ opening=false; window.FRONT.clear(); document.body.classList.add('cv'); on=true; sc.scrollTop=0; sm=s1=0; prev=0; sc.focus({preventScroll:true}); requestAnimationFrame(tick); }); front.style.visibility='hidden'; }catch(e){ console.warn(e); opening=false; plain(); } };
again.onclick=()=>{ on=false; sc.scrollTop=0; sm=s1=0; document.body.classList.remove('cv'); front.style.cssText=''; $('#stage').style.visibility='hidden'; try{ draw(0,0,C.close,0); }catch(e){} fin.style.opacity=0; fin.style.visibility='hidden'; window.FRONT.reset(); };
window.__warp=r=>warp(r); window.__sm=()=>[sm,END,warp(sm)]; window.__cut=(T,time=2)=>{ boot(); window.__stop=true; front.style.display='none'; window.FRONT.clear(); $('#stage').style.visibility='visible'; draw(T,time); };
window.__dive=(box,e)=>{ boot(); window.__stop=true; window.FRONT.capture(); front.style.visibility='hidden'; $('#stage').style.visibility='visible'; dive(box,()=>{}); dive.at(e); };
size(); (document.fonts?document.fonts.load('600 40px Anybody'):Promise.resolve()).catch(()=>{}).then(()=>{ size(); window.READY=true; });
if(!gone) ready();
}
