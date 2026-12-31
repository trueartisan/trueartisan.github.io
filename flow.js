// Part 2: the 55 strips of the CV become a flood of 440 threads, and only the first 110 of them are kept.
// Every thread is one long thin ribbon. A scene is only a rule for where a thread lies; between scenes each thread travels from one rule to the next.
'use strict';
const KC=8, NF=NS*KC, SF=144, GOOD=NS*2;
// the sea, written once here and used by both the light and the letters that float on it: direction x,z / how tight / height / speed
const WAVES=[[.92,.38,1.15,.46,.95],[-.62,.78,2.05,.27,1.35],[.34,-.94,3.3,.15,1.8],[.99,.14,5.6,.07,2.5]];
const wave=(x,z,ph,am)=>{ let y=0; WAVES.forEach(([a,b,k,h],j)=>y+=h*Math.sin((x*a+z*b)*k+ph[j])); return y*am; };
// the two big waves are moved by his slide and only sway with time, so the great wave always stands where it should; the small ones run free
const swell=(T,t)=>[6.45+(T-6.5)*.55+.30*Math.sin(t*.5), 9.1+(T-6.5)*.8+.35*Math.sin(t*.7+1), t*1.8, t*2.5];
const f1=n=>{ const s=String(+n.toFixed(5)); return /[.e]/.test(s)?s:s+'.'; };

// the pipeline's path through the dark. It ends level and straight, facing the report
const axis=u=>{ const q=1-smooth(u,.62,.96); return [q*(1.05*Math.sin(u*7.2+.75)), q*(-.95+2.1*u+.55*Math.sin(u*5.1+2.2))+(1-q)*.0, -1.6+17*u]; };
const AX=`vec3 axis(float u){ float q=1.-sm(.62,.96,u); return vec3(q*1.05*sin(u*7.2+.75), q*(-.95+2.1*u+.55*sin(u*5.1+2.2)), -1.6+17.*u); }`;

// Each scene, and each change between two scenes, gets its own small program holding only what it needs: a big one makes laptops stop for a moment
const FV=(A,B)=>{ const has=k=>A===k||B===k, T=has(5)||has(6); return `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
layout(location=0) in vec2 aV; layout(location=1) in vec4 aS; layout(location=2) in vec4 aC; layout(location=3) in vec4 aG;   // along,side / row, chance x3 / colour, width / kept place or -1, order of falling, copy, shuffled place
uniform sampler2D uRep; uniform vec2 uScr,uHalf; uniform float uF,uTime,uPx,uLens,uVib,uBlow,uMore,uH,uAmp,uPit,uSc,uTidy,uFall,uDol,uFoc,uAp,uCalm,uPop,uPR,uRS,uMouth,uWide,uYaw,uRoll,uGrow,uGap,uDim3,uNear,uLift;
uniform vec4 uWord,uMx,uTouch,uPh,uVol,uArc,uArc2; uniform vec3 uEye,uEnd,uMo,uMo2; uniform mat3 uRot,uM,uM2;
out vec3 vC; out vec4 vQ; out vec4 vK; ${T?'out vec3 vPp,vNm,vSd; out float vR; uniform float uReal,uHide,uShellI,uDiscI;':''} vec3 gC; float gF;
float sm(float a,float b,float x){ x=clamp((x-a)/(b-a),0.,1.); return x*x*(3.-2.*x); }
${AX}
const float PI=3.14159265;
float gW,gI,gHi;
vec3 lens(vec2 s,float amt,float side){ vec2 w=(s-uWord.xy)/uWord.zw; float g=uWord.w*amt*exp(-w.x*w.x), dy=s.y-uWord.y; s.y+=side*(sqrt(dy*dy+g*g)-abs(dy)); return vec3(s,0.); }
vec3 px3(vec2 s){ return vec3((s.x-uScr.x*.5)/uF,-(s.y-uScr.y*.5)/uF,1.); }
${has(0)?`// 0: the level beams, exactly where the CV left them. They hold still, then ring like struck strings, then are thrown off the screen
vec3 S0(float a){
  float r=aS.y, d=mod(float(gl_InstanceID%${NS}),2.)<.5?-1.:1., side=aS.x<.5?-1.:1.;
  vec2 s=vec2(uScr.x*.5+(a-.5)*2.*uScr.x*(.62+.2*r)+d*uScr.x*.04,uScr.y*(.07+.86*aS.x));
  s.y+=sin(a*(3.+2.*r)+uTime*(.5+.4*r)+r*17.)*(1.4+2.6*r);
  s.y+=uMore*(aS.z-.5)*uScr.y*.05*aG.z*.4;
  float n=1.2+3.4*aS.w, x=s.x/uScr.x;
  s.y+=uVib*uScr.y*((.012+.040*aS.z)*sin(x*PI*n-d*uTime*(2.4+2.*aS.w)+r*30.+aG.z)+.010*sin(x*PI*n*2.3+d*uTime*3.1+r*50.));
  s=lens(s,uLens,side).xy;
  float b=uBlow, cx=(s.x-uWord.x)/(uScr.x*.5);
  s.y+=side*b*uScr.y*((.35+.9*aS.z)*b+.55*exp(-cx*cx*2.2)*sin(min(b*2.2,1.)*PI*.5));
  gW=aC.w/uF; gI=(aG.z<.5?1.:uMore)*(1.+uVib*.3)*mix(1.,.62,uMore)*(1.-.6*min(b,1.)); return px3(s);
}
`:''}
${has(1)?`// 1: the flood
vec3 S1(float a){
  float v=aG.w, z=uSc*.60/mix(1.,.075,pow(v,.95)), hw=uHalf.x*z*1.3+.70*uSc, en=smoothstep(0.,.05,a)*smoothstep(1.,.95,a);
  vec2 q=vec2((a-.5)*2.*hw,z)/uSc; float y=0.; vec2 o=vec2(0.);
  ${WAVES.map(([a,b,k,h],j)=>`{ float p=dot(q,vec2(${f1(a)},${f1(b)}))*${f1(k)}+uPh[${j}]+(aS.z-.5)*.9; y+=${f1(h)}*sin(p); o+=vec2(${f1(a)},${f1(b)})*${f1(h*1.05)}*cos(p); }`).join('\n  ')}
  float c=pow(aS.w,4.)*.24*smoothstep(-.3,.6,y), an=a*(9.+15.*aS.z)+uTime*(1.2+aS.y)+aS.y*40.;                    // loose ends curl where the water breaks
  vec3 p=vec3(q+o*uAmp,y*uAmp).xzy; p.xy+=c*uAmp*2.*vec2(cos(an),sin(an)); p*=uSc; p.y-=uH; p.y+=uPit*p.z;
  float cr=smoothstep(-.30,.85,y); gW=.0050*uSc*(1.+.7*cr); gI=(.15+1.6*cr*cr)*1.1/(1.+.30*z/uSc)*smoothstep(8.5*uSc,3.5*uSc,z)*(aG.x<0.?1.:1.5)*en; return p;
}
`:''}
${has(2)?`// 2: under the surface, close up. Kept threads settle into level lines, the rest go limp and drop out
vec3 turn(vec3 q){ float c=cos(uYaw),n=sin(uYaw); q=vec3(q.x*c+q.z*n,q.y,q.z*c-q.x*n); c=cos(uRoll); n=sin(uRoll); q.xy=vec2(q.x*c-q.y*n,q.x*n+q.y*c); q.z+=uVol.z; return q; }   // uVol: radius, half height, distance
vec3 S2(float a){
  vec3 p; float keep=step(0.,aG.x), r=aS.y, ph=aS.w*2.*PI, rd=sqrt(fract(aS.z*5.17+r*3.3))*uVol.x, th=aG.w*2.*PI; vec3 o=vec3(cos(ph)*rd,(fract(aS.z*7.3+aS.w*3.1)*2.-1.)*uVol.y,sin(ph)*rd), d=vec3(cos(th),0.,sin(th));
  if(keep>.5){ float z=1.+.16*aG.z, hw=uHalf.x*1.4*z+.25*uSc;
    vec3 q=o+d*(a-.5)*2.*uVol.x*1.5; q.y+=uSc*((a-.5)*(r-.5)*1.7+.13*sin(a*5.+r*20.+uTime*.35)+.05*sin(a*12.+aS.z*30.-uTime*.5))*1.4; vec3 v=turn(q);
    vec3 f=vec3((a-.5)*2.*hw,(.5-aS.x)*2.*uHalf.y*1.62*z+.0022*sin(a*(5.+2.*r)+uTime*(.6+.4*r)+r*17.),z);
    if(uTidy>.01){ vec2 s=vec2(f.x,-f.y)/z*uF+uScr*.5; s=lens(s,uLens*uTidy,aS.x<.5?-1.:1.).xy; f.xy=vec2(s.x-uScr.x*.5,uScr.y*.5-s.y)/uF*z; }
    p=mix(v,f,uTidy); gW=mix(.0042*uSc,.0034,uTidy); gI=mix(.80,1.15,uTidy); gHi=0.;
  } else {
    float ft=clamp(uFall*1.55-aG.y*.55,0.,1.), L=uVol.x*(.35+.60*aS.z), fr=8.+30.*r, c=uSc*(.03+.17*aS.z*aS.z), an=a*fr+aS.w*50.+uTime*(.25+.3*r);
    float l=(a-.5)*2.*L*(1.-.35*ft)+c*cos(an), h=c*1.35*sin(an)+uSc*.20*sin(a*6.+r*30.+uTime*.3)-ft*uSc*.6*sin(a*PI), sl=(r-.5)*1.5; vec3 v=turn(o+d*l+vec3(0.,h+l*sl,0.));
    p=v; float dz=max(p.z,.4); p.y+=.07*uHalf.y*dz*sin(min(ft*5.,1.)*PI)-ft*ft*(uHalf.y*2.6*dz+uVol.y); gW=.0046*uSc; gI=1.05*(1.-sm(.9,1.,ft))+.5*sin(min(ft*4.,1.)*PI);
  }
  gI*=smoothstep(0.,.03,a)*smoothstep(1.,.97,a); p.z-=uDol; return p;
}
`:''}
${has(3)?`// 3: the pipeline
vec3 S3(float a){
  if(aG.x<0.){ gW=.001; gI=0.; return vec3(0.,-9.,3.); }
  float u=a; vec3 c=axis(u), t=normalize(axis(u+.004)-axis(u-.004)), n=normalize(cross(vec3(0.,1.,0.),t)), b=cross(t,n); float an=(aG.z<.5?1.:-1.)*(.5-aS.x)*PI+(aG.z<.5?0.:PI)+u*2.4, R=uPR*(1.+uMouth*7.*exp(-u*14.));
  vec3 out_=n*cos(an)+b*sin(an), w=c+out_*R, v=uRot*(w-uEye);
  float face=dot(out_,normalize(uEye-w)), ins=smoothstep(uPR*1.1,uPR*.7,length(uEye.xy-axis((uEye.z+1.6)/17.).xy));
  gW=.0046; gI=mix(.13+1.15*smoothstep(-.1,.9,face),.75,ins)*mix(smoothstep(12.,7.5,v.z),1.,ins); return v;
}
`:''}
${has(4)?`// 4: the report
vec3 S4(float a){
  if(aG.x<0.){ gW=.001; gI=0.; return vec3(0.,-9.,3.); }
  float x=a*${SF}.; int j=int(x), g=int(aG.x*${GOOD}.+.5); vec4 q=mix(texelFetch(uRep,ivec2(j,g),0),texelFetch(uRep,ivec2(min(j+1,${SF}),g),0),x-float(j));
  gW=q.z*uRS; gI=abs(q.w); gHi=step(q.w,-.001); return uRot*(uEnd+vec3(q.xy*uRS,0.)-uEye);
}
`:''}
${T?`// 5, 6: anything drawn beforehand: the board, the player, the lamp's board. Each has its own place in the room
uniform sampler2D uT1,uA1,uT2,uA2;
vec4 rd(sampler2D t,float a){ float x=a*${SF}.; int j=int(x); return mix(texelFetch(t,ivec2(j,gl_InstanceID),0),texelFetch(t,ivec2(min(j+1,${SF}),gl_InstanceID),0),x-float(j)); }
vec3 S5(float a){ vec4 k0=texelFetch(uA1,ivec2(0,gl_InstanceID),0), k1=texelFetch(uA1,ivec2(1,gl_InstanceID),0); float g=clamp(uGrow*1.8-k1.y*.8,0.,1.); g=g*g*(3.-2.*g); vec4 q=rd(uT1,clamp(a,0.,1.)*g); q.z+=k1.x*uGap; gW=k0.w*length(uM[0]); gI=q.w*k1.z*smoothstep(0.,.03,g)*(1.+3.*smoothstep(.93,1.,a)*step(g,.995)); gC=k0.rgb; gF=k1.w; gI*=k1.w>2.5?uDiscI:k1.w>1.5?uShellI:k1.w>.5?uHide:1.; return uM*q.xyz+uMo; }
vec3 S6(float a){ vec4 k0=texelFetch(uA2,ivec2(0,gl_InstanceID),0), k1=texelFetch(uA2,ivec2(1,gl_InstanceID),0); vec4 q=rd(uT2,a); gW=k0.w*length(uM2[0]); gI=q.w*k1.z; gC=k0.rgb; gF=k1.w; gI*=k1.w>2.5?uDiscI:k1.w>1.5?uShellI:k1.w>.5?uHide:1.; return uM2*q.xyz+uMo2; }`:''}
${has(7)?`// 7: the last sliver of the moon, which unrolls into one level line
vec3 S7(float a){ float u=uArc.w, l=a*2.-1., R=uArc.z, K=(1.-u)/R, L=mix(R*1.36,uScr.x*.62,u), x=l*L, k=clamp(K,1e-5,1.); vec2 c=vec2(sin(k*x)/k,(1.-cos(k*x))/k); float an=(1.-u)*PI*.5, cs=cos(an), sn=sin(an);
  float th=(aG.x-.5)*uArc2.x*pow(max(0.,1.-l*l),1.1)*(1.-u)*1.0+(aG.x-.5)*uArc2.y*u; c.y+=th+uArc2.x*.5*(1.-u)*pow(max(0.,1.-l*l),1.1);
  vec2 o=mix(vec2(uArc.x+R,uArc.y),vec2(uScr.x*.5,uArc2.z),u); vec2 s=o+vec2(c.x*cs-c.y*sn,c.x*sn+c.y*cs);
  s.y+=u*(1.-abs(l))*sin(a*7.+uTime*.8+aG.x*1.5)*2.2; gW=1.5/uF; gI=uArc2.w; gC=mix(vec3(1.,.72,.38),vec3(1.,.95,.88),u); return px3(s); }`:''}
vec3 path(float a,float t,out vec3 k){ gHi=0.; vec3 p=S${A}(a); k=vec3(gW,gI,gHi); ${A===B?'':`vec3 c0=gC; if(t>0.){ gHi=0.; vec3 q=S${B}(a); vec3 k1=vec3(gW,gI,gHi); ${B===6?'if(k1.y<.0005){ k.y*=max(0.,1.-t*2.4); gC=c0; return p; } if(k.y<.0005){ k=k1; k.y*=smoothstep(a-.15,a+.05,t*1.15); return q; }':''} p=mix(p,q,t); gC=mix(c0,gC,t); ${B===6?'p.z-=sin(t*PI)*.16*uLift; ':''} ${B===4?'k.x=mix(k.x,k1.x,t*t*t*t); k.yz=mix(k.yz,k1.yz,t*t); k.y*=mix(1.,smoothstep(.25,1.3,p.z),smoothstep(0.,.15,uMx.z));':'k=mix(k,k1,t);'} ${B===6?'k.x*=1.-.62*smoothstep(0.,.25,t)*(1.-smoothstep(.75,1.,t))*uLift;':''} }`} return p; }
float when(float a){ ${A===B?'return 0.;':`float d=${B===3?'mix(1.-a,aS.z,.12)':B===4?'mix(1.-a,aS.z,.30)':'aS.z'}; float t=clamp(uMx.z*(1.+uMx.w)-d*uMx.w,0.,1.); return t*t*(3.-2.*t);`} }
void main(){
  float a=aV.x, e=(a>.995?-.5:.5)/${SF}.; ${has(5)?'{ float g=clamp(uGrow*1.8-texelFetch(uA1,ivec2(1,gl_InstanceID),0).y*.8,0.,1.); e/=max(g*g*(3.-2.*g),.12); e=abs(e); if(a+e>1.) e=-e; }':''} vec3 k,k2; gC=vec3(1.); vec3 p2=path(a+e,when(a+e),k2), p=path(a,when(a),k);
  float z=max(p.z,.002), z2=max(p2.z,.002); vec2 s=p.xy/z*uF, s2=p2.xy/z2*uF;
  vec2 S=vec2(s.x,-s.y)+uScr*.5-uTouch.xy; float tf=exp(-dot(S,S)/(uTouch.z*uTouch.z))*uTouch.w; vec2 push=S/(length(S)+12.)*tf*uTouch.z*.5; s+=vec2(push.x,-push.y); s2+=vec2(push.x,-push.y);
  vec2 d=(s2-s)*sign(e); d=length(d)>1e-4?normalize(d):vec2(1.,0.); vec2 nn=vec2(-d.y,d.x);
  float hw=k.x*uF/z*.5*uPx, thin=min(1.,hw/.42); hw=max(hw,.42); hw=min(hw,uScr.y*uWide*uPx);
  float df=1./z-1./uFoc, coc=min(uAp*uF*uPx*abs(df),uScr.y*.045*uPx), hf=hw+coc+1.2;
  vec2 P=p.xy*uF+(vec2(push.x,-push.y)+nn*aV.y*hf/uPx)*p.z; gl_Position=vec4(P/uScr*2.,${T?'p.z-.1':'0.'},p.z);   // left to the graphics card to cut where a thread passes the eye
  float good=step(0.,aG.x); vec3 calm=mix(vec3(.10,.24,1.),mix(vec3(.62,.80,1.),vec3(1.),aS.z*.5),smoothstep(.05,.8,fract(aS.x*7.+aG.z*.37)));
  vC=mix(aC.rgb,calm,uCalm*good); vC=mix(vC,vec3(1.,.42,.07),k.z); ${A>4?'vC=gC;':''}
  vQ=vec4(aV.y*hf,hw,coc,a); k.y*=mix(1.,2.3/(1.+coc/uPx*.55),uPop); ${T?'vPp=p; vNm=normalize(uM[2]); vSd=normalize(cross(vNm,(p2-p)*sign(e)+vec3(1e-7,0.,0.))); vR=gF>1.5&&gF<2.5?0.:uReal;':''} vK=vec4(k.y*thin*hw/(hw+coc)*smoothstep(uNear*.17,uNear,p.z)*(1.+tf*.8)*uDim3,aS.x,mod(float(gl_InstanceID%${NS}),2.)<.5?-1.:1.,aS.y);
}`; };
const FF=T=>`#version 300 es
precision highp float; in vec3 vC; in vec4 vQ; in vec4 vK; uniform sampler2D uTex; uniform float uTime,uGain,uInk,uPulse,uFlow,uPre; out vec4 o; ${T?`in vec3 vPp,vNm,vSd; in float vR; uniform float uFar; ${LAMPS}`:''}
void main(){
  if(uPre>.5){ if(vQ.z>5.||vK.x<.05||abs(vQ.x)>vQ.y*1.35+.8) discard; o=vec4(0.); return; }      // first pass: only what stands in front of what
  float d=abs(vQ.x), c=vQ.z, e=clamp((vQ.y+c+.55-d)/(1.1+2.*c),0.,1.); e=mix(e,e*e*(3.-2.*e),min(c,1.));
  float u=fract(vQ.w*.92+.04-vK.z*uTime*(.012+.014*vK.w)); float ink=1.-textureLod(uTex,vec2(u,vK.y),4.2).g; ink=smoothstep(.05,.42,ink)/(1.+c*.12);
  vec3 col=mix(vC,vec3(1.),ink*.38); float f=mix(1.,.42+1.25*ink,uInk);
  float s=fract(uFlow-vQ.w*2.6+vK.w*9.7+vK.y*5.), p=(exp(-s*16.)*smoothstep(0.,.012,s))*uPulse; col=mix(col,vec3(1.),min(p,.85)); f+=p*3.2;
  vec3 g=col*e*vK.x*f*uGain; o=vec4(g,0.);
  ${T?`if(vR>0.){ float x=clamp(vQ.x/max(vQ.y,.01),-1.,1.), sl=sign(x)*smoothstep(.35,1.,abs(x)); vec3 m=lit(normalize(vNm+vSd*sl*.85),normalize(vPp),vec3(.030,.058,.088),.36,0.)*1.15; m=(m+vC*(.05+p*2.2))*smoothstep(uFar,uFar*.35,vPp.z); float a=e*min(vK.x*1.6,1.); o=vec4(mix(g,m*a,vR),a*vR); }`:''}
}`;

// The report, drawn with exactly the 110 threads that were kept. Sheet is 1 wide; each row: x, y, thickness, brightness (minus = the one that matters)
function reportSheet(H){ const M=SF+1, D=new Float32Array(M*GOOD*4), L=[]; const T=H/2;
  const seg=(x0,y0,x1,y1,w,b)=>L.push(a=>[lerp(x0,x1,a),lerp(y0,y1,a),w,b]);
  // frame
  const m=.5; for(let k=0;k<2;k++){ const e=k*.006; seg(-m-e,T+e,m+e,T+e,.0022,.42-.2*k); seg(m+e,T+e,m+e,-T-e,.0022,.42-.2*k); seg(m+e,-T-e,-m-e,-T-e,.0022,.42-.2*k); seg(-m-e,-T-e,-m-e,T+e,.0022,.42-.2*k); }
  // heading: one thick line, one thin
  for(let k=0;k<4;k++) seg(-.42,T-.085-k*.0085,-.02,T-.085-k*.0085,.0088,.95); for(let k=0;k<2;k++) seg(-.42,T-.15-k*.005,-.17,T-.15-k*.005,.005,.38);
  // the ring
  const cx=.27,cy=T-.225,R=.125; const parts=[[0,.46,.95],[.485,.74,.5],[.765,.975,.26]]; for(const [p,q,b] of parts) for(let k=0;k<5;k++) L.push(a=>{ const t=Math.PI*(.5-2*lerp(p,q,a)); const r=R-k*.0092; return [cx+Math.cos(t)*r,cy+Math.sin(t)*r,.0094,b]; });
  // the curve, with its shadow of thin lines under it
  const f=x=>.018+.115*x+.045*Math.sin(x*7.5+.4)*(1-.35*x)+.05*x*x, y0=T-.425; for(let k=0;k<13;k++){ const s=1-k/13; L.push(a=>[lerp(-.42,.06,a),y0+f(a)*s+(1-s)*0,k?.0016:.0085,k?.30*s+.05:1.25]); }
  // the bars: 11 bars, 4 threads each, one of them is the point of it all
  const hs=[.30,.42,.36,.55,.48,.63,.52,.96,.68,.60,.74], bw=.84/11, base=-T+.255; hs.forEach((h,i)=>{ const x=-.42+bw*(i+.5), n=4, w=bw*.62/n; for(let k=0;k<n;k++) seg(x+(k-1.5)*w,base,x+(k-1.5)*w,base+h*.50*(H/1.34),w*1.12,i===7?-1.5:.50); });
  for(let k=0;k<2;k++) seg(-.44,base-.008-k*.003,.44,base-.008-k*.003,.003,.45);
  // the lines of words under it
  for(let i=0;L.length<GOOD;i++){ const row=i%6, y=base-.055-row*.028; if(i<6) seg(-.42,y,[.30,.38,.12,.34,.40,-.05][row],y,.0072,.34); else { const j=L.length; const b=L[j%60]; L.push(b); } }
  for(let i=0;i<GOOD;i++) for(let j=0;j<M;j++) D.set(L[i](j/SF),(i*M+j)*4); return {D,M}; }
