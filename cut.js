// The cut: his CV as a sharp page, a thick hot line that follows the slide, and one strip per printed line that stretches into light.
'use strict';
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, smooth=(x,a=0,b=1)=>{ const t=clamp((x-a)/(b-a)); return t*t*(3-2*t); };
const NS=CV.E.length-1, SEG=56;

// draws the page into any 2D canvas at any size: outlines, not a picture, so it is always sharp
function drawCV(c,k){
  c.setTransform(k,0,0,k,0,0); c.fillStyle='#fff'; c.fillRect(0,0,CV.W,CV.H);
  const P=CV.G.map(d=>new Path2D(d));
  for(const [o,f,x,y,w,h] of CV.R) if(!o){ c.fillStyle=f; c.fillRect(x,y,w,h); }
  for(const [o,f,x,y,w,h] of CV.R) if(o){ c.strokeStyle=f; c.lineWidth=.75; c.strokeRect(x,y,w,h); }
  for(const [f,x,y,r] of CV.D){ c.fillStyle=f; c.beginPath(); c.arc(x,y,r,0,7); c.fill(); }
  for(const t of CV.T){ c.fillStyle=t[1]; for(let i=2;i<t.length;i+=2){ c.setTransform(k,0,0,k,t[i+1]*k,t[0]*k); c.fill(P[t[i]]); } }
}

const LIN=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2));
const STOPS=['#FF1F3D','#FF5416','#FFA41C','#FFE9C6','#78DEFF','#2A74FF','#4333FF'].map(LIN);
const pal=t=>{ t=clamp(t)*(STOPS.length-1); const i=Math.min(STOPS.length-2,Math.floor(t)),f=t-i; return STOPS[i].map((v,k)=>lerp(v,STOPS[i+1][k],f)); };

// one strip is a small sheet, SEG pieces long. q = how far the line has moved on since it cut this strip (in points)
const SV=`#version 300 es
precision highp float;
layout(location=0) in vec2 aV; layout(location=1) in vec4 aS; layout(location=2) in vec4 aC;   // along, across / top, bottom, place 0..1, chance / colour, width
uniform vec2 uScr; uniform vec3 uCam; uniform float uCut,uTime,uGlow,uLens,uWarp,uPx; uniform vec4 uWord; uniform vec4 uTouch;
out vec2 vUV; out vec4 vQ; out vec3 vC; out vec2 vE; out float vA;
float sm(float a,float b,float x){ x=clamp((x-a)/(b-a),0.,1.); return x*x*(3.-2.*x); }
void main(){
  float y0=aS.x,y1=min(aS.y,uCut), h=max(y1-y0,0.), q=max(uCut-aS.y,0.), r=aS.w, d=mod(float(gl_InstanceID),2.)<.5?-1.:1.;
  float go=sm(4.,190.,q), thin=sm(26.,150.,q), len=sm(18.,250.,q), lit=sm(40.,170.,q), tail=1.-sm(90.,260.,q);
  float a=aV.x;
  // on the page
  vec2 pg=vec2(a*${CV.W}, (y0+y1)*.5);
  vec2 s=(pg-uCam.xy)*uCam.z+uScr*.5;
  // where it ends up: a level beam across the whole screen
  float FY=uScr.y*(.07+.86*aS.z), HL=uScr.x*(.62+.2*r);
  vec2 f=vec2(uScr.x*.5+(a-.5)*2.*HL+d*uScr.x*.04, FY);
  s.x=mix(s.x+d*sm(0.,70.,q)*(10.+26.*r)*tail,f.x,len); s.y=mix(s.y,f.y,go);
  // paper behaviour: a small kick as it is cut free, a sag, a flutter
  float kick=exp(-q*.035)*sin(q*.16)*sm(0.,6.,q), loose=sm(0.,40.,q)*tail;
  s.y+=-kick*3.5*uCam.z+loose*((a-.5)*d*(5.+16.*r)+sin(3.14159*a)*(3.+7.*r)*(r<.5?1.:-1.)+sin(a*9.+r*20.+uTime*1.7)*1.6);
  // light behaviour: a slow breath, and the lines part around the words
  s.y+=lit*(sin(a*(3.+2.*r)+uTime*(.5+.4*r)+r*17.)*(1.4+2.6*r));
  vec2 w=(s-uWord.xy)/uWord.zw; float g=uWord.w*uLens*exp(-w.x*w.x), dy=s.y-uWord.y, sg=aS.z<.5?-1.:1.; s.y+=sg*(sqrt(dy*dy+g*g)-abs(dy));
  vec2 tp=s-uTouch.xy; float tf=exp(-dot(tp,tp)/(uTouch.z*uTouch.z))*uTouch.w*lit; s+=tp/(length(tp)+12.)*tf*uTouch.z*.5;
  float ht=mix(h*uCam.z,aC.w,thin), pad=mix(1./uPx,1.6/uPx,thin);
  float e=(aV.y-.5)*(ht+pad*2.); s.y+=e;
  gl_Position=h<=0.?vec4(3.,3.,3.,1.):vec4(s.x/uScr.x*2.-1.,1.-s.y/uScr.y*2.,0.,1.);
  vUV=vec2(a,(y0+(aV.y)*(y1-y0))/${CV.H}); vQ=vec4(q,lit,(y0+aS.y)*.5/${CV.H},r); vC=aC.rgb; vE=vec2(e*uPx,ht*.5*uPx); vA=d;
}`;
// the strip while it is still paper
const SP=`#version 300 es
precision highp float; in vec2 vUV; in vec4 vQ; in vec3 vC; in vec2 vE; in float vA; uniform sampler2D uTex; uniform float uBias; uniform vec3 uHot; out vec4 o;
void main(){
  float q=vQ.x, edge=clamp(vE.y-abs(vE.x)+.5,0.,1.), keep=1.-smoothstep(60.,165.,q);
  vec3 c=texture(uTex,vUV,uBias).rgb; float heat=exp(-q/26.);
  vec3 light=mix(vec3(.80,.80,.84)*mix(1.,.62,smoothstep(0.,130.,q)),mix(uHot,vec3(1.),.80),heat);
  c*=light; c+=uHot*uHot*heat*.16;
  o=vec4(c,1.)*edge*keep;
}`;
// the strip once it is light: the words of that line keep running along it as brighter dashes
const SL=`#version 300 es
precision highp float; in vec2 vUV; in vec4 vQ; in vec3 vC; in vec2 vE; in float vA; uniform sampler2D uTex; uniform float uTime,uGain; uniform vec3 uHot; out vec4 o;
void main(){
  float d=abs(vE.x), w=max(vE.y,.5), e=clamp((w-d)/1.1+.5,0.,1.);
  float u=fract(vUV.x*.92+.04-vA*uTime*(.012+.014*vQ.w)); float ink=1.-textureLod(uTex,vec2(u,vQ.z),4.2).g; ink=smoothstep(.05,.42,ink);
  float young=1.-smoothstep(120.,300.,vQ.x);
  vec3 c=mix(vC,mix(uHot,vec3(1.),.72),young*.75); c=mix(c,vec3(1.),ink*.38);
  o=vec4(c*e*vQ.y*(.42+1.25*ink)*uGain,1.);
}`;
const QV=`#version 300 es
layout(location=0) in vec2 aV; out vec2 u; void main(){ u=aV*.5+.5; gl_Position=vec4(aV,0.,1.); }`;
// the room: day below the line, night above it, and the uncut part of the page
const RM=`#version 300 es
precision highp float; in vec2 u; uniform sampler2D uTex; uniform vec2 uScr; uniform vec3 uCam; uniform float uCut,uPx,uGrey,uLineY,uBias; uniform vec3 uHot; out vec4 o;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec2 s=vec2(u.x,1.-u.y)*uScr, p=(s-uScr*.5)/uCam.z+uCam.xy, z=vec2(${CV.W},${CV.H});
  vec3 day=vec3(.115,.120,.132)*uGrey*exp(-dot((s-uScr*.5)/uScr.y,(s-uScr*.5)/uScr.y)*1.5);
  vec2 b=abs(p-z*.5)-z*.5; float d=(length(max(b,0.))+min(max(b.x,b.y),0.))*uCam.z;            // px outside the sheet
  vec2 b2=abs(p-z*.5-vec2(0.,9./uCam.z))-z*.5; float d2=(length(max(b2,0.))+min(max(b2.x,b2.y),0.))*uCam.z;
  day*=1.-uGrey*(.16*exp(-max(d,0.)/3.)+.17*exp(-max(d2,0.)/20.));
  vec3 pg=texture(uTex,p/z,uBias).rgb; day=mix(day,pg,clamp(.5-d*uPx,0.,1.));
  float below=s.y-uLineY; day*=mix(vec3(1.),mix(uHot,vec3(1.),.62),.85*exp(-max(below,0.)/34.)); 
  vec3 night=vec3(.020,.020,.028)+vec3(.010,.009,.014)*(1.-u.y);
  vec3 c=mix(night,day,clamp(below*uPx+.5,0.,1.)); c+=(h(gl_FragCoord.xy)-.5)/200.; o=vec4(c,1.);
}`;
const LN=`#version 300 es
precision highp float; in vec2 u; uniform vec2 uScr; uniform float uLineY,uThick,uPx,uMode,uTime; uniform vec3 uHot,uCore; out vec4 o;
void main(){ float d=abs((1.-u.y)*uScr.y-uLineY), t=uThick*.5, a=clamp((t-d)*uPx+.5,0.,1.);
  float x=u.x*uScr.x, n=.62+.22*sin(x*.021+uTime*1.3)+.16*sin(x*.057-uTime*2.1);
  if(uMode<.5){ float out_=max(d-t,0.), h=(1.-a)*(.34*exp(-out_/3.)+.30*exp(-out_/13.)); o=vec4(uCore*a+uHot*h,a+h); }
  else { float h=exp(-max(d-t,0.)/3.2); o=vec4(uHot*(a*2.6+h*1.6)*n,1.); } }`;
// small sparks thrown up where the line bites
const KV=`#version 300 es
precision highp float; layout(location=0) in vec2 aV; uniform vec2 uScr; uniform float uTime,uLineY,uThick,uSpk; out vec2 vP; out float vA;
float h(float n){ return fract(sin(n*12.9898)*43758.5453); }
void main(){ float i=float(gl_InstanceID)+1., per=.45+.5*h(i), t=uTime/per+h(i+7.)*9., n=floor(t), f=fract(t), s=f*per; vec2 v=vec2((h(i*3.1+n)-.5)*300.,-60.-230.*h(i*5.3+n)); vec2 p=vec2(h(i*1.7+n*3.3)*uScr.x,uLineY-uThick*.5)+v*s+vec2(0.,210.*s*s); v.y+=420.*s; v=normalize(v);
  float L=(4.+11.*h(i+n))*(1.-f); vec2 c=aV*.5+.5; vec2 q=clamp(aV,-1.,1.); p+=v*q.x*L+vec2(-v.y,v.x)*q.y*(1.2+1.2*h(i+3.*n)); vP=q; vA=(1.-f)*(1.-f)*uSpk*step(.25,h(i*9.+n)); gl_Position=vec4(p.x/uScr.x*2.-1.,1.-p.y/uScr.y*2.,0.,1.); }`;
const KF=`#version 300 es
precision highp float; in vec2 vP; in float vA; uniform vec3 uHot; out vec4 o; void main(){ float e=max(0.,1.-abs(vP.y))*(1.-abs(vP.x)); o=vec4(mix(uHot,vec3(.62,.80,1.),.5)*e*vA*4.5,1.); }`;
const DN=`#version 300 es
precision highp float; in vec2 u; uniform sampler2D s; uniform vec2 px; out vec4 o;
void main(){ vec3 c=texture(s,u).rgb*4.; c+=texture(s,u+px*vec2(-1.,-1.)).rgb+texture(s,u+px*vec2(1.,-1.)).rgb+texture(s,u+px*vec2(-1.,1.)).rgb+texture(s,u+px*vec2(1.,1.)).rgb; o=vec4(c/8.,1.); }`;
const UPS=`#version 300 es
precision highp float; in vec2 u; uniform sampler2D s; uniform vec2 px; out vec4 o;
void main(){ vec3 c=texture(s,u+px*vec2(-2.,0.)).rgb+texture(s,u+px*vec2(2.,0.)).rgb+texture(s,u+px*vec2(0.,-2.)).rgb+texture(s,u+px*vec2(0.,2.)).rgb;
 c+=2.*(texture(s,u+px*vec2(-1.,1.)).rgb+texture(s,u+px*vec2(1.,1.)).rgb+texture(s,u+px*vec2(-1.,-1.)).rgb+texture(s,u+px*vec2(1.,-1.)).rgb); o=vec4(c/12.*.88,1.); }`;
const GL=`#version 300 es
precision highp float; in vec2 u; uniform sampler2D s,b; uniform float uLineY,uDk; uniform vec4 uDim; uniform vec2 uScr; out vec4 o;
void main(){ vec3 c=texture(s,u).rgb+texture(b,u).rgb*.085; vec2 dq=(vec2(u.x,1.-u.y)*uScr-uDim.xy)/uDim.zw; float dd=dot(dq,dq); c*=1.-uDk*exp(-dd*dd*.8); float m=max(c.r,max(c.g,c.b))+1e-5,k=1.-exp(-m*1.7); c=mix(c/m*k,vec3(k),smoothstep(1.8,8.,m)*.8); c=pow(c,vec3(1./2.2));
 float below=(1.-u.y)*uScr.y-uLineY; c*=1.-.86*smoothstep(0.,3.,below); o=vec4(c,1.); }`;

function makeCut(canvas){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'}); if(!gl) return null;
  let hdr=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'); const an=gl.getExtension('EXT_texture_filter_anisotropic');
  const par=gl.getExtension('KHR_parallel_shader_compile'), begin=(v,f)=>{ const p=gl.createProgram(), S=[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].map(([t,src])=>{ const o=gl.createShader(t); gl.shaderSource(o,src); gl.compileShader(o); gl.attachShader(p,o); return o; }); gl.linkProgram(p); return {p,S,u:null}; };
  const done=q=>q.u||!par||gl.getProgramParameter(q.p,par.COMPLETION_STATUS_KHR), end=q=>{ if(q.u) return q; if(!gl.getProgramParameter(q.p,gl.LINK_STATUS)) throw new Error(q.S.map(o=>gl.getShaderInfoLog(o)).join(' ')+gl.getProgramInfoLog(q.p)); q.u={}; for(let i=0;i<gl.getProgramParameter(q.p,gl.ACTIVE_UNIFORMS);i++){ const n=gl.getActiveUniform(q.p,i).name; q.u[n]=gl.getUniformLocation(q.p,n); } return q; };
  const A={paper:begin(SV,SP),light:begin(SV,SL),room:begin(QV,RM),line:begin(QV,LN),dn:begin(QV,DN),up:begin(QV,UPS),glow:begin(QV,GL),spark:begin(KV,KF),moon:begin(QV,MOON),crust:begin(QV,CRUST),leds:begin(QV,LEDS),pads:begin(PADV,PADF),solid:begin(SOV,SOF)}; for(const k in A) if(!['spark','moon','crust','leds','pads','solid'].includes(k)) end(A[k]);
  const FP={}, fp=(a,b)=>FP[a+'_'+b]||(FP[a+'_'+b]=begin(FV(a,b),FF(a>4&&a<7)));
  const buf=d=>{ gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW); };
  const strip=new Float32Array((SEG+1)*4); for(let i=0;i<=SEG;i++) strip.set([i/SEG,0,i/SEG,1],i*4);
  const inst=new Float32Array(NS*8); let r=7; const rnd=()=>(r=(r*16807)%2147483647)/2147483647; for(let i=0;i<9;i++) rnd();
  for(let i=0;i<NS;i++) inst.set([CV.E[i],CV.E[i+1],i/(NS-1),rnd(),...pal(i/(NS-1)),0],i*8);
  const vs=gl.createVertexArray(); gl.bindVertexArray(vs); buf(strip); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const ib=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,ib); gl.bufferData(gl.ARRAY_BUFFER,inst,gl.DYNAMIC_DRAW); for(const l of [1,2]){ gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,(l-1)*16); gl.vertexAttribDivisor(l,1); }
  const vq=gl.createVertexArray(); gl.bindVertexArray(vq); buf(new Float32Array([-1,-1,3,-1,-1,3])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0); gl.bindVertexArray(null);
  // 440 threads: the first 110 are the lines of the CV and are kept, the rest is what gets cleared
  const fl=new Float32Array(NF*12), warm=['#7A2CFF','#C22CFF','#FF2E7E','#FF1F3D','#FF5416','#FFA41C','#FFD9A0','#FF7A2E'].map(LIN); { const sh=[...Array(NF).keys()]; for(let i=NF-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [sh[i],sh[j]]=[sh[j],sh[i]]; }
    for(let i=0;i<NF;i++){ const m=i%NS,k=i/NS|0, row=m/(NS-1); fl.set([row,k?rnd():inst[m*8+3],rnd(),rnd(), ...(k<2?pal(row):warm[Math.floor(((sh[i]+.5)/NF*2.1+rnd()*.3)*warm.length)%warm.length]),0, k<2?(m*2+k)/GOOD:-1,rnd(),k,(sh[i]+.5)/NF],i*12); } }
  const vf=gl.createVertexArray(); gl.bindVertexArray(vf); { const st=new Float32Array((SF+1)*4); for(let i=0;i<=SF;i++) st.set([i/SF,-1,i/SF,1],i*4); buf(st); } gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const fb=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,fb); gl.bufferData(gl.ARRAY_BUFFER,fl,gl.DYNAMIC_DRAW); for(const l of [1,2,3]){ gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l,4,gl.FLOAT,false,48,(l-1)*16); gl.vertexAttribDivisor(l,1); } gl.bindVertexArray(null);
  let rep=null; const report=h=>{ const {D,M}=reportSheet(h); if(rep) gl.deleteTexture(rep); rep=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,rep); for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST); for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,M,GOOD,0,gl.RGBA,gl.FLOAT,D); };
  // things drawn beforehand, each made the first time it is needed (or quietly while he is still on the CV)
  const ft=(w,h,d)=>{ const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST); for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,w,h,0,gl.RGBA,gl.FLOAT,d); return t; };
  const PICS={}, pic=n=>{ if(!PICS[n]){ const q={field:fieldPic,board:boardPic,player:playerPic,lamp:lampPic}[n](); PICS[n]=[ft(SF+1,NF,q.P),ft(2,NF,q.A)]; } return PICS[n]; };
  const PADS={}, pads=n=>{ if(!PADS[n]){ const d={field:fieldPads,copper:padList,holes:holeList}[n](), v=gl.createVertexArray(); gl.bindVertexArray(v); buf(new Float32Array([-1,-1,1,-1,-1,1,1,1])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0); buf(d); for(const l of [1,2]){ gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,(l-1)*16); gl.vertexAttribDivisor(l,1); } gl.bindVertexArray(null); PADS[n]={v,n:d.length/8}; } return PADS[n]; };
  // the solid things: triangles, made once
  const SOLID={}, solid=n=>{ if(!SOLID[n]){ const q={field:fieldSolid,main:mainSolid,player:playerSolid,lamp:lampSolid}[n](), d=new Float32Array(q.S.V), v=gl.createVertexArray(); gl.bindVertexArray(v); buf(d); [[0,3,0],[1,3,12],[2,4,24],[3,4,40],[4,2,56]].forEach(([l,c,o])=>{ gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l,c,gl.FLOAT,false,VSZ*4,o); }); gl.bindVertexArray(null); SOLID[n]={v,n:d.length/VSZ,all:q.all||d.length/VSZ}; } return SOLID[n]; };
  // solid edges need smoothing that light lines do not: a second buffer with four samples per point
  let ms=null; const smooth4=S=>{ if(ms&&ms.w===S.w&&ms.h===S.h) return ms; if(ms){ gl.deleteFramebuffer(ms.f); gl.deleteRenderbuffer(ms.c); gl.deleteRenderbuffer(ms.d); } const fmt=hdr?gl.RGBA16F:gl.RGBA8, n=Math.min(S.w*S.h>1.7e6?2:4,(gl.getInternalformatParameter(gl.RENDERBUFFER,fmt,gl.SAMPLES)||[0])[0]||0); ms={w:S.w,h:S.h,f:gl.createFramebuffer(),c:gl.createRenderbuffer(),d:gl.createRenderbuffer()}; gl.bindFramebuffer(gl.FRAMEBUFFER,ms.f); for(const [r,q,at] of [[ms.c,fmt,gl.COLOR_ATTACHMENT0],[ms.d,gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]]){ gl.bindRenderbuffer(gl.RENDERBUFFER,r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,q,S.w,S.h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER,at,gl.RENDERBUFFER,r); } if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) ms.bad=true; return ms; };
  const small=(w,float)=>{ const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR); for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D,0,float?gl.RGBA16F:gl.RGBA8,w,w,0,gl.RGBA,float?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,null); const f=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,f); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0); return {t,f,w}; };
  let crust=null, leds=null; const moonMade=()=>{ if(crust) return; crust=small(1024,false); gl.viewport(0,0,1024,1024); gl.disable(gl.BLEND); gl.useProgram(end(A.crust).p); gl.bindVertexArray(vq); gl.drawArrays(gl.TRIANGLES,0,3); leds=small(96,!!hdr); };
  let dep=null,tex=null,texW=0,T=[],W=1,H=1,px=1;
  const para=(min,mag)=>{ gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,min); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,mag); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE); };
  const Z={};
  Z.page=w=>{ w=Math.min(w,gl.getParameter(gl.MAX_TEXTURE_SIZE)*.7|0); if(Math.abs(w-texW)<40) return; texW=w; const c=document.createElement('canvas'); c.width=w; c.height=Math.round(w*CV.H/CV.W); drawCV(c.getContext('2d',{alpha:false}),w/CV.W);
    if(tex) gl.deleteTexture(tex); tex=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,tex); para(gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR); if(an) gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c); gl.generateMipmap(gl.TEXTURE_2D); c.width=c.height=1; };
  Z.size=(w,h,ratio,soft=1)=>{ W=w;H=h;px=ratio; canvas.width=Math.round(w*px); canvas.height=Math.round(h*px); T.forEach(t=>{gl.deleteTexture(t.t);gl.deleteFramebuffer(t.f);}); T=[]; const q=Math.min(px,2)*soft; let a=Math.round(w*q),b=Math.round(h*q); const n=Math.max(4,Math.min(8,Math.round(Math.log2(b/13.2))));
    for(let i=0;i<n;i++){ const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); para(gl.LINEAR,gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D,0,hdr?gl.RGBA16F:gl.RGBA8,a,b,0,gl.RGBA,hdr?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,null); const f=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,f); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
      if(!i){ if(dep) gl.deleteRenderbuffer(dep); dep=gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER,dep); gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,a,b); gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,dep); }
      if(!i&&hdr&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){ hdr=null; return Z.size(w,h,ratio,soft); } T.push({t,f,w:a,h:b,q}); a=Math.max(2,a>>1); b=Math.max(2,b>>1); }
    const bw=h<w?2.5:1.9; for(let i=0;i<NS;i++) inst[i*8+7]=bw*(.62+.95*inst[i*8+3]); gl.bindBuffer(gl.ARRAY_BUFFER,ib); gl.bufferData(gl.ARRAY_BUFFER,inst,gl.DYNAMIC_DRAW);
    for(let i=0;i<NF;i++) fl[i*12+7]=bw*(.62+.95*fl[i*12+1]); gl.bindBuffer(gl.ARRAY_BUFFER,fb); gl.bufferData(gl.ARRAY_BUFFER,fl,gl.DYNAMIC_DRAW); if(!rep) report(1.34); };
  const set=(pr,v)=>{ gl.useProgram(pr.p); for(const k in v){ const u=pr.u[k]; if(u==null) continue; const x=v[k]; typeof x==='number'?gl.uniform1f(u,x):x.length===9?gl.uniformMatrix3fv(u,false,x):gl['uniform'+x.length+'f'](u,...x); } };
  const bind=(u,n,t)=>{ gl.activeTexture(gl.TEXTURE0+n); gl.bindTexture(gl.TEXTURE_2D,t); gl.uniform1i(u,n); };
  Z.draw=s=>{ // s: cam [x,y,zoom], cut, lineY, thick, grey, lens, word, touch, time
    const v={uScr:[W,H],uCam:s.cam,uCut:s.cut,uTime:s.time,uLens:s.lens,uWord:s.word,uTouch:s.touch,uGrey:s.grey,uLineY:s.lineY,uThick:s.thick,uBias:-.6,uGain:1.15,uHot:s.hot.light,uCore:s.hot.core,uSpk:s.spk||0,uDim:s.dim,uDk:s.dk}, S=T[0];
    // light
    gl.bindFramebuffer(gl.FRAMEBUFFER,S.f); gl.viewport(0,0,S.w,S.h); gl.clearColor(0,0,0,1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE);
    const any=s.lineY>-40, first=s.layers&&s.layers.find(l=>l.t==='moon'); if(first){ moonMade(); gl.bindFramebuffer(gl.FRAMEBUFFER,leds.f); gl.viewport(0,0,96,96); gl.disable(gl.BLEND); set(end(A.leds),{uWake:first.u.uWake,uScale:hdr?1:.4}); gl.bindVertexArray(vq); gl.drawArrays(gl.TRIANGLES,0,3); gl.bindFramebuffer(gl.FRAMEBUFFER,S.f); gl.viewport(0,0,S.w,S.h); gl.enable(gl.BLEND); }
    const real=s.layers&&s.layers.some(l=>l.t==='solid'); let M4=null; if(real){ M4=smooth4(S); if(M4.bad) M4=null; gl.bindFramebuffer(gl.FRAMEBUFFER,M4?M4.f:S.f); gl.viewport(0,0,S.w,S.h); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); }
    const layer=(l,pre)=>{ if(l.t==='beam'){ const q=end(fp(l.A,l.B)); set(q,{uPre:0,uLift:0,uReal:0,uHide:1,uShellI:1,uDiscI:1,uLamp:1,uFar:60,...v,...l.u,uPx:S.q,...(pre?{uPre:1}:{})}); if(q.u.uTex) bind(q.u.uTex,0,tex); if(q.u.uRep) bind(q.u.uRep,1,rep); if(l.pics) l.pics.map(pic).forEach(([p,a],i)=>{ if(q.u['uT'+(i+1)]) bind(q.u['uT'+(i+1)],2+i*2,p); if(q.u['uA'+(i+1)]) bind(q.u['uA'+(i+1)],3+i*2,a); }); gl.bindVertexArray(vf); gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,(SF+1)*2,l.n||NF); }
        else if(l.t==='pads'){ const q=end(A.pads), d=pads(l.set); set(q,{uTube:-1,uWide2:42,uReal:0,uLamp:1,uFar:60,...v,...l.u,uPx:S.q,uPre:pre?1:0}); gl.bindVertexArray(d.v); gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,d.n); }
        else if(l.t==='moon'){ const q=end(A.moon); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); set(q,{...v,...l.u,uPx:S.q,uScale:hdr?1:.4}); bind(q.u.uCr,0,crust.t); bind(q.u.uLed,1,leds.t); gl.bindVertexArray(vq); gl.drawArrays(gl.TRIANGLES,0,3); gl.blendFunc(gl.ONE,gl.ONE); } };
    const mesh=(l,from,to)=>{ const q=end(A.solid), d=solid(l.set); set(q,{uBuild:1,uSlideP:1,uFade:1,uOn:0,uFar:60,uLamp:1,uGlass:1,...v,...l.u}); gl.bindVertexArray(d.v); const [i,n]=from(d); if(n>i) gl.drawArrays(gl.TRIANGLES,i,n-i); };
    if(any){ if(s.layers){ const lines=s.layers.filter(l=>l.solid), solids=s.layers.filter(l=>l.t==='solid'); if(lines.length||real){ gl.depthMask(true); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
          gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); for(const l of solids){ gl.depthMask(l.u.uFade>.25); mesh(l,d=>[0,d.all]); } gl.depthMask(true);
          gl.colorMask(false,false,false,false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5,40); lines.forEach(l=>layer(l,true)); gl.disable(gl.POLYGON_OFFSET_FILL); gl.colorMask(true,true,true,true); gl.depthMask(false); }
        for(const l of s.layers){ if(l.t==='solid') continue; l.solid?gl.enable(gl.DEPTH_TEST):gl.disable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE,real&&l.solid?gl.ONE_MINUS_SRC_ALPHA:gl.ONE); layer(l,false); }
        if(real){ gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.CULL_FACE); for(const l of solids){ const d=solid(l.set); if(d.all<d.n&&l.u.uGlassF>0.01) for(const c of [gl.FRONT,gl.BACK]){ gl.cullFace(c); mesh({...l,u:{...l.u,uFade:l.u.uFade*l.u.uGlassF,uGlass:c===gl.BACK?1:0}},d=>[d.all,d.n]); } } gl.disable(gl.CULL_FACE); }
        gl.disable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE,gl.ONE); if(M4){ gl.bindFramebuffer(gl.READ_FRAMEBUFFER,M4.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,S.f); gl.blitFramebuffer(0,0,S.w,S.h,0,0,S.w,S.h,gl.COLOR_BUFFER_BIT,gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER,S.f); }
        gl.bindVertexArray(vq); }
      else{ set(A.light,{...v,uPx:S.q}); bind(A.light.u.uTex,0,tex); gl.bindVertexArray(vs); gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,(SEG+1)*2,NS); if(s.lineY<H+30){ gl.bindVertexArray(vf); set(end(A.spark),v); gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,110); } gl.bindVertexArray(vq); if(s.lineY<H+60){ set(A.line,{...v,uPx:S.q,uMode:1}); gl.drawArrays(gl.TRIANGLES,0,3); } }
      gl.disable(gl.BLEND); gl.useProgram(A.dn.p); for(let i=1;i<T.length;i++){ gl.bindFramebuffer(gl.FRAMEBUFFER,T[i].f); gl.viewport(0,0,T[i].w,T[i].h); bind(A.dn.u.s,0,T[i-1].t); gl.uniform2f(A.dn.u.px,1/T[i-1].w,1/T[i-1].h); gl.drawArrays(gl.TRIANGLES,0,3); }
      gl.enable(gl.BLEND); gl.useProgram(A.up.p); for(let i=T.length-1;i>1;i--){ gl.bindFramebuffer(gl.FRAMEBUFFER,T[i-1].f); gl.viewport(0,0,T[i-1].w,T[i-1].h); bind(A.up.u.s,0,T[i].t); gl.uniform2f(A.up.u.px,.5/T[i].w,.5/T[i].h); gl.drawArrays(gl.TRIANGLES,0,3); } }
    // room, page, paper, then the light over it
    gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.viewport(0,0,canvas.width,canvas.height); gl.disable(gl.BLEND); set(A.room,{...v,uPx:px}); bind(A.room.u.uTex,0,tex); gl.bindVertexArray(vq); gl.drawArrays(gl.TRIANGLES,0,3);
    if(any){ gl.enable(gl.BLEND); if(!s.layers){ gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); set(A.paper,{...v,uPx:px}); bind(A.paper.u.uTex,0,tex); gl.bindVertexArray(vs); gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,(SEG+1)*2,NS); gl.bindVertexArray(vq); }
      gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_COLOR); set(A.glow,v); bind(A.glow.u.s,0,S.t); bind(A.glow.u.b,1,T[1].t); gl.drawArrays(gl.TRIANGLES,0,3);
      if(!s.layers){ gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); set(A.line,{...v,uPx:px,uMode:0}); gl.drawArrays(gl.TRIANGLES,0,3); } } };
  // made ready one small job at a time, so nothing has to be built in the middle of a slide
  Z.jobs=[...[[0,0],[1,1],[1,2],[2,2],[2,3],[3,3],[3,4],[4,4],[5,5],[5,6],[7,7]].map(([a,b])=>({k:()=>fp(a,b),go(){ const q=end(fp(a,b)); prime(q,vf); }})),{w:1,go:()=>pic('field')},{w:1,go:()=>pads('field')},{w:1,go:()=>pic('board')},{w:1,go:()=>pic('player')},{w:1,go:()=>pic('lamp')},{w:1,go:()=>{ pads('copper'); pads('holes'); }},{w:1,go:()=>solid('main')},{w:1,go:()=>solid('field')},{w:1,go:()=>solid('player')},{w:1,go:()=>solid('lamp')},{k:()=>A.solid,go(){ prime(end(A.solid),solid('main').v,true); }},{go:()=>smooth4(T[0])},...['spark','pads'].map(k=>({k:()=>A[k],go(){ prime(end(A[k]),k==='pads'?pads('copper').v:vf); }})),...['crust','leds','moon'].map(k=>({k:()=>A[k],go(){ prime(end(A[k]),vq,true); }})),{go:moonMade}];
  const prime=(q,vao,tri)=>{ if(!T[0]) return; gl.bindFramebuffer(gl.FRAMEBUFFER,T[0].f); gl.viewport(0,0,1,1); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE); gl.useProgram(q.p); for(let i=0;i<6;i++){ gl.activeTexture(gl.TEXTURE0+i); gl.bindTexture(gl.TEXTURE_2D,rep); } for(const [n,i] of [['uTex',0],['uRep',1],['uT1',2],['uA1',3],['uT2',4],['uA2',5],['uCr',0],['uLed',1]]) if(q.u[n]) gl.uniform1i(q.u[n],i); gl.bindVertexArray(vao); tri?gl.drawArrays(gl.TRIANGLES,0,3):gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,1); gl.bindVertexArray(null); };
  // the thinking part (shapes and pictures) can be done ahead; the chip starts on its own part at the same time
  Z.ahead=()=>{ for(const j of Z.jobs) if(j.k&&!j.s) j.s=j.k(); const i=Z.jobs.findIndex(j=>j.w); if(i<0) return false; Z.jobs.splice(i,1)[0].go(); return true; };
  Z.idle=()=>{ for(const j of Z.jobs) if(j.k&&!j.s){ j.s=j.k(); return true; } const i=Z.jobs.findIndex(j=>!j.k||done(j.k())); if(i<0) return Z.jobs.length>0; Z.jobs.splice(i,1)[0].go(); return Z.jobs.length>0; };
  return Z;
}
