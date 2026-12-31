// The words. Each sentence does what it says: it holds still, it floats, it comes into focus, it drops what does not belong, it finds its way, it stands up.
'use strict';
const SAY=[
 {k:'still',t:['Paper','sits still.']},
 {k:'jump', t:['I don’t.']},
 {k:'sea',  t:['Data never','arrives tidy.']},
 {k:'focus',t:['So I look','closer.']},
 {k:'junk', t:['I t{;}ake o{#}ut','wh{e}at doe{_}sn’t','bel{/}ong{?}.']},
 {k:'way',  t:['What’s left','finds its way.']},
 {k:'rise', t:['Until it says','something.']},
 {k:'far', t:['After work,','I go beyond.']},
 {k:'cell',t:['A cell-size','MP3 player.']},
 {k:'moon',t:['And a moon','that’s always','on your side.']}];
function makeWords(host){
  const all=SAY.map(s=>{ const p=document.createElement('p'); p.className='say '+s.k; p.setAttribute('aria-hidden','true'); const C=[],J=[],R=[];
    s.t.forEach((row,ri)=>{ const r=document.createElement('span'); r.className='row'; const inner=document.createElement('span'); inner.className='in'; r.append(inner); R.push(inner); let junk=false,ci=0;
      row.split(' ').forEach((w,wi)=>{ if(wi) inner.append(' '); const g=document.createElement('span'); g.className='w'; for(const ch of w){ if(ch==='{'){ junk=true; continue; } if(ch==='}'){ junk=false; continue; } const c=document.createElement('span'); c.className=junk?'j':'c'; c.textContent=ch; g.append(c); (junk?J:C).push({e:c,row:ri,at:C.length,i:junk?0:ci++}); } inner.append(g); });
      p.append(r); }); host.append(p); return {...s,p,C,J,R}; });
  const box=w=>w.b;
  function size(W,H){ for(const w of all){ for(const c of [...w.C,...w.J]) c.e.style.transform=''; const b=w.p.getBoundingClientRect(); w.b={x:b.left+b.width/2,y:b.top+b.height/2,w:b.width,h:b.height}; w.fs=parseFloat(getComputedStyle(w.p).fontSize);
      for(const c of w.C){ const r=c.e.getBoundingClientRect(); c.x=r.left+r.width/2; c.y=r.top+r.height/2; c.w=r.width; }
      for(const j of w.J) j.w=j.e.getBoundingClientRect().width+w.fs*.03; } }
  const T3=(e,x,y,r=0,s=1,o=1)=>{ e.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${r.toFixed(3)}rad) scale(${s.toFixed(3)})`; e.style.opacity=o; };
  const hash=i=>{ const v=Math.sin(i*127.1+3.7)*43758.5453; return v-Math.floor(v); };
  function draw(T,time,W,H,V){ let dim=[W/2,H/2,1,1], dk=0; const show=(w,o)=>{ const on=o>.004; if(w.on!==on){ w.p.style.visibility=on?'visible':'hidden'; w.on=on; } return on; };
    const shade=(w,a,gx=.62,gy=.85)=>{ if(a>dk){ dk=a; dim=[w.b.x+(w.dx||0),w.b.y+(w.dy||0),w.b.w*gx+30,w.b.h*gy+26]; } };
    let w=all[0], a=smooth(T,3.45,3.9), b=smooth(T,3.62,4.05), oa=smooth(T,4.24,4.56), ob=smooth(T,4.30,4.62); if(show(w,a*(1-ob))){ w.R[0].style.transform=`translate3d(0,${((1-a)*112-oa*118).toFixed(2)}%,0)`; w.R[1].style.transform=`translate3d(0,${((1-b)*112-ob*118).toFixed(2)}%,0)`; }
    w=all[1]; { const i=smooth(T,4.42,4.80), out=smooth(T,4.92,5.42), v=V.vib*(1-out); if(show(w,i*(1-out))) w.C.forEach((c,n)=>{ const dx=(c.x-w.b.x)/w.b.w, s=1+out*out*3.6; T3(c.e, dx*w.b.w*(out*out*3.6-.10*(1-i)), Math.sin(time*2.6+n*.85)*v*w.fs*.085+(1-i)*w.fs*.55, Math.sin(time*2.1+n*.7)*v*.06+dx*out*.9, s*lerp(.90,1,i), i*(1-out)); }); }
    w=all[2]; { const go=smooth(T,5.2,5.4), sink=smooth(T,6.95,7.2); if(show(w,go*(1-sink))){ let my=0; w.C.forEach((c,n)=>{ const y=V.sea(c.x), e=(V.sea(c.x+w.fs*.5)-V.sea(c.x-w.fs*.5))/w.fs, top=H*.30, lie=y-w.fs*1.67, yy=(lie>top?lie:top+(lie-top)*.18)+c.row*w.fs*1.12; my+=yy; T3(c.e,(hash(n)-.5)*w.fs*.10,yy-c.y+(hash(n+9)-.5)*w.fs*.16,clamp(e*.75,-.5,.5)+(hash(n+5)-.5)*.22,1,go*(1-sink)); }); w.dy=my/w.C.length-w.b.y; shade(w,.95*go*(1-sink)); } }
    w=all[3]; { const f=smooth(T,7.45,8.15), out=smooth(T,8.6,8.82), i=smooth(T,7.35,7.7); if(show(w,i*(1-out))){ const bl=(1-f)*w.fs*.42; w.p.style.filter=bl>.35?`blur(${bl.toFixed(1)}px)`:'none'; w.p.style.opacity=i*(1-out); w.p.style.scale=(.62+.38*f+.05*smooth(T,8.15,8.8)+out*.35).toFixed(4); shade(w,.90*i*(1-out)); } }
    w=all[4]; { const i=smooth(T,8.85,9.1), out=smooth(T,10.42,10.62); if(show(w,i*(1-out))){ const fall=w.J.map((j,n)=>clamp((T-(9.35+n*.085))/.42)); // the letters close the gap as each stray one drops
          const push=w.t.map(()=>0), tot=w.t.map((_,r)=>w.J.reduce((s,j,n)=>s+(j.row===r?j.w*(1-smooth(fall[n],.15,.8)):0),0)); let jn=0; const place=[];
          w.C.forEach((c,n)=>{ while(jn<w.J.length&&w.J[jn].at===n){ const j=w.J[jn]; place[jn]=[c.row===j.row?c.x-c.w/2+push[j.row]:c.x,c.row]; push[j.row]+=j.w*(1-smooth(fall[jn],.15,.8)); jn++; } T3(c.e,push[c.row]-tot[c.row]/2,0,0,1,i*(1-out)); });
          w.J.forEach((j,n)=>{ const ref=w.C.find((c,q)=>q>=j.at&&c.row===j.row)||w.C.filter(c=>c.row===j.row).pop(), x=(place[n]?place[n][0]:ref.x)-tot[j.row]/2+j.w/2, f=fall[n], up=Math.sin(Math.min(f*4,1)*Math.PI)*w.fs*.16; j.e.style.left='0'; j.e.style.top='0'; T3(j.e,x-(w.b.x-w.b.w/2)-j.w*.5,ref.y-(w.b.y-w.b.h/2)-w.fs*.56-up+f*f*H*.8,f*f*(hash(n)-.5)*7,1,i*(1-smooth(f,.8,1))*(1-out)); });
          shade(w,.82*i*(1-out)); } }
    w=all[5]; { const N=w.C.length, out=smooth(T,12.02,12.25); if(show(w,(T>11?1:0)*(1-out))){ w.C.forEach((c,n)=>{ const p=clamp((T-11.02-c.i*.026-c.row*.10)/.42), e=1-Math.pow(1-p,3), q=1-e; const sg=c.row?1:-1; T3(c.e,q*W*.85,sg*Math.sin(q*2.6)*H*.11,sg*q*Math.cos(q*2.6)*1.1,1,(1-out)*smooth(p,0,.15)); }); shade(w,.80*smooth(T,11.1,11.6)*(1-out)); } }
    w=all[6]; { const gone=smooth(T,14.45,14.75); if(show(w,T>13.55?1-gone:0)) w.C.forEach((c,n)=>{ const p=clamp((T-13.6-(n%7)*.045-c.row*.12)/.34), e=1-Math.pow(1-p,3); c.e.style.transform=`scaleY(${Math.max(.001,e).toFixed(3)})`; c.e.style.opacity=p>0?1-gone:0; }); }
    // "beyond" stretches until it leaves the screen on both sides, and we pass through it
    w=all[7]; { const i=smooth(T,15.42,15.75), st=clamp((T-15.80)/.95), e=st*st*(3-2*st), out=smooth(T,16.55,16.85); if(show(w,i*(1-out))){ const row=w.C.filter(c=>c.row===1), k0=w.t[1].replace(/ /g,'').indexOf('beyond');           const wide=100+50*smooth(T,15.8,16.35); if(w.wd!==wide.toFixed(0)){ w.wd=wide.toFixed(0); row.forEach((c,n)=>{ if(n>=k0) c.e.style.fontStretch=w.wd+'%'; }); } w.R[1].style.letterSpacing=(e*e*.55).toFixed(3)+'em'; { const f=row[k0].e, l=row[k0+5].e, mid=(f.offsetLeft+l.offsetLeft+l.offsetWidth)/2, z=1+e*e*e*2.2; w.p.style.transform=`translate(-50%,-50%) translateX(${((w.p.offsetWidth/2-mid)*z*smooth(T,15.85,16.4)).toFixed(1)}px) scale(${z.toFixed(4)})`; } w.C.forEach(c=>{ const o=c.row?(row.indexOf(c)<k0?i*(1-smooth(T,15.95,16.3)):i):i*(1-smooth(T,15.95,16.3)); c.e.style.opacity=o*(1-out); c.e.style.transform=`translate3d(0,${((1-i)*w.fs*.3).toFixed(1)}px,0)`; }); } }
    // squeezed to the size of a cell, then let go
    w=all[8]; { const i=smooth(T,21.35,21.6), out=smooth(T,22.75,22.95); if(show(w,i*(1-out))){ const q=smooth(T,21.55,22.05), wd=(150-88*q).toFixed(0); if(w.wd!==wd){ w.wd=wd; w.C.forEach(c=>{ if(!c.row) c.e.style.fontStretch=wd+'%'; }); } w.C.forEach(c=>{ const o=c.row?smooth(T,21.7,21.92):i; c.e.style.opacity=o*(1-out); c.e.style.transform=`translate3d(0,${((1-o)*w.fs*.3).toFixed(1)}px,0)`; }); } }
    // each letter wakes with its own light
    w=all[9]; { T-=LS; const i=smooth(T,22.5,22.8), out=smooth(T,24.85,25.2), N=w.C.length; if(show(w,i*(1-out))) w.C.forEach((c,n)=>{ const on=smooth(T,22.95+n/N*1.0,23.03+n/N*1.0); c.e.style.transform='none'; c.e.style.opacity=i*(1-out)*lerp(.13,1,on); }); }
    return {dim,dk}; }
  return {size,draw,all};
}
