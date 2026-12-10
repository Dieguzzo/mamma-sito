/* MAMMA · mappa della nuova home vista dall'orbita, con grandangolo.
   Disegnata su canvas 2D senza librerie. Legge R, PROT, FLOWS, INT, TIPI, COMUNI e ico() da mappa.js
   e ne riusa select, selectInt, focusPair e reset, così ricerca, pannello laterale e pin restano gli stessi.
   La mappa SVG resta nel documento, nascosta, e torna visibile se questo file non parte. */
(function(){
  const viewer=document.getElementById('viewer');
  if(!viewer||typeof R==='undefined'||typeof FLOWS==='undefined') return;
  const ridMq=matchMedia('(prefers-reduced-motion: reduce)');
  const rid=()=>ridMq.matches;

  const cv=document.createElement('canvas'); cv.className='m3d-cv'; cv.setAttribute('aria-hidden','true');
  const pinL=document.createElement('div'); pinL.className='m3d-pins';
  document.getElementById('map').after(cv); cv.after(pinL);
  viewer.classList.add('m3d');
  const ctx=cv.getContext('2d');

  /* ---------- celle: le regioni rasterizzate in una griglia da 6 unità ---------- */
  const NAMES=Object.keys(R), ST=6, NX=88, NY=93;
  const off=document.createElement('canvas'); off.width=528; off.height=560;
  const oc=off.getContext('2d',{willReadFrequently:true});
  NAMES.forEach((n,i)=>{oc.fillStyle=`rgb(${i+1},0,0)`; oc.fill(new Path2D(R[n].d));});
  const px=oc.getImageData(0,0,528,560).data;
  const lab=new Int8Array(NX*NY).fill(-1);
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=((3+j*ST)*528+(3+i*ST))*4; if(px[k+3]>200&&px[k]>0) lab[j*NX+i]=px[k]-1;}
  const regAt=(i,j)=>(i<0||j<0||i>=NX||j>=NY)?-1:lab[j*NX+i];
  const isP=NAMES.map(n=>PROT.has(n));

  /* ---------- mondo: la griglia piegata su una sfera ---------- */
  const S=2, RE=12150;
  function W3(mx,my,h,o){const X=(mx-264)*S,Z=(my-280)*S,l=Math.sqrt(X*X+RE*RE+Z*Z),k=(RE+h)/l; o[0]=X*k; o[1]=RE*k-RE; o[2]=Z*k; return o;}
  const NC=(NX+1)*(NY+1), CW=new Float32Array(NC*3), CP=new Float32Array(NC*3), tmp=[0,0,0];
  for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){W3(i*ST,j*ST,0,tmp); const c=(j*(NX+1)+i)*3; CW[c]=tmp[0]; CW[c+1]=tmp[1]; CW[c+2]=tmp[2];}
  const ci=(i,j)=>j*(NX+1)+i;
  const LAND=[]; for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const r=lab[j*NX+i]; if(r>=0) LAND.push({i,j,r});}
  /* bordi: costa e confini tra regioni, più il contorno di ogni regione per evidenziarla */
  const COAST=[], BORD=[], RED=NAMES.map(()=>[]);
  for(const c of LAND){
    const sides=[[1,0,ci(c.i+1,c.j),ci(c.i+1,c.j+1)],[-1,0,ci(c.i,c.j),ci(c.i,c.j+1)],[0,1,ci(c.i,c.j+1),ci(c.i+1,c.j+1)],[0,-1,ci(c.i,c.j),ci(c.i+1,c.j)]];
    for(const [dx,dy,a,b] of sides){const n=regAt(c.i+dx,c.j+dy); if(n===c.r) continue; RED[c.r].push(a,b); if(n<0) COAST.push(a,b); else if(dx>0||dy>0) BORD.push(a,b);}
  }

  /* ---------- camera ---------- */
  const deg=Math.PI/180;
  const VIEW0={tx:0,tz:140,d:660,p:46*deg,f:66*deg};
  const cam={...VIEW0}; let tw=null;
  const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  function fly(to,dur=950){if(rid()){Object.assign(cam,to); tw=null; return;} tw={a:{...cam},b:{...cam,...to},t0:performance.now(),dur};}
  function stepCam(now){if(!tw) return false; const k=Math.min(1,(now-tw.t0)/tw.dur),e=ease(k); for(const key in tw.b) cam[key]=tw.a[key]+(tw.b[key]-tw.a[key])*e; if(k>=1) tw=null; return true;}
  function viewFor(b){const cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2,s=Math.max(b[2]-b[0],(b[3]-b[1])*1.15)*S; const f=54*deg,p=68*deg; return {tx:(cx-264)*S,tz:(cy-280)*S,d:Math.max(460,s*1.55/(2*Math.tan(f/2))+160),p,f};}

  let W=1,H=1,DPR=1,F=1,Cx=0,Cy=0,Cz=0,sp=0,cp=0;
  function setup(){const p=cam.p; sp=Math.sin(p); cp=Math.cos(p); Cx=cam.tx+par.x*40; Cy=cam.d*sp; Cz=cam.tz+cam.d*cp; F=(H/2)/Math.tan(cam.f/2);}
  /* proiezione: avanti (0,-sin p,-cos p), su (0,cos p,-sin p), destra (1,0,0) */
  function proj(x,y,z,o,k){const dx=x-Cx,dy=y-Cy,dz=z-Cz; const zc=-dy*sp-dz*cp; const yc=dy*cp-dz*sp; o[k]=W/2+dx*F/zc; o[k+1]=H/2-yc*F/zc; o[k+2]=zc;}

  /* ---------- pioggia ---------- */
  const PAIRS=FLOWS.filter(f=>!f.extra).map(f=>({f,s:R[f.from].c,e:R[f.to].c,a:f.pct/100}));
  let k=1,kFrom=1,kTo=1,kT=0;
  const RN=new Float32Array(NX*NY);
  function rain(t){
    const pos=PAIRS.map(o=>{const dx=o.e[0]-o.s[0],dy=o.e[1]-o.s[1],L=Math.hypot(dx,dy),ar=Math.sin(Math.PI*k)*22; const dim=sel&&sel!==o.f?.35:1; return [o.s[0]+dx*k-dy/L*ar,o.s[1]+dy*k+dx/L*ar,o.a*dim];});
    const tt=rid()?0:t;
    for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const x=3+i*ST,y=3+j*ST; let I=0;
      for(const q of pos){const dx=x-q[0],dy=y-q[1],d2=dx*dx+dy*dy; if(d2<12000) I+=q[2]*1.35*Math.exp(-d2/1568);}
      if(I>.05){I*=.9+.1*Math.sin(x*.07+tt*.5)*Math.sin(y*.06-tt*.35);}
      RN[j*NX+i]=I>1?1:I<0?0:I;}
  }

  /* ---------- stato ---------- */
  let sel=null, hov=-1, par={x:0,y:0}, parT={x:0,y:0}, visible=false;
  const pins=INT.map(v=>{const b=document.createElement('button'); b.type='button'; b.className='m3d-pin'+(v.extra?' extra':''); b.tabIndex=-1;
    b.setAttribute('aria-label',`${TIPI[v.t].nome}, ${v.dove}, ${v.ora}`); b.innerHTML=`<span class="d">${ico(v.t)}</span>`;
    b.addEventListener('click',()=>selectInt(v)); pinL.appendChild(b); return {v,b};});
  const com=document.createElement('span'); com.className='m3d-pin m3d-com'; com.setAttribute('aria-hidden','true'); com.innerHTML=`<span class="d">${ico('pin')}</span>`; pinL.appendChild(com);
  let comP=null, curInt=null;

  /* ---------- disegno ---------- */
  const SKY='rgba(255,255,255,0)';
  function draw(now){
    setup();
    ctx.setTransform(DPR,0,0,DPR,0,0); ctx.clearRect(0,0,W,H);
    /* globo: arco dell'orizzonte */
    const vx=Cx,vy=Cy+RE,vz=Cz,L2=vx*vx+vy*vy+vz*vz,L=Math.sqrt(L2),q=RE*RE/L2,rh=RE*Math.sqrt(1-q);
    const hx=vx*q,hy=-RE+vy*q,hz=vz*q, nx=vx/L,ny=vy/L,nz=vz/L;
    let ax=0,ay=nz,az=-ny; const al=Math.hypot(ay,az)||1; ay/=al; az/=al; const bx=ny*az-nz*ay,by=nz*ax-nx*az,bz=nx*ay-ny*ax;
    const arc=[],o=[0,0,0];
    for(let s=0;s<720;s++){const t=s/720*Math.PI*2,c=Math.cos(t)*rh,sn=Math.sin(t)*rh; proj(hx+ax*c+bx*sn,hy+ay*c+by*sn,hz+az*c+bz*sn,o,0); if(o[2]>1&&o[0]>-W&&o[0]<2*W) arc.push([o[0],o[1]]);}
    arc.sort((a,b)=>a[0]-b[0]);
    const top=arc.length?Math.min(...arc.map(a=>a[1])):-10;
    const gr=ctx.createLinearGradient(0,Math.max(-H,top),0,Math.max(-H,top)+H*.32);
    gr.addColorStop(0,'rgba(226,232,244,0)'); gr.addColorStop(1,'rgba(226,232,244,1)');
    ctx.fillStyle=gr; ctx.beginPath();
    if(arc.length>1){ctx.moveTo(arc[0][0],arc[0][1]); for(const a of arc) ctx.lineTo(a[0],a[1]); ctx.lineTo(arc[arc.length-1][0],H*3); ctx.lineTo(arc[0][0],H*3);}
    else ctx.rect(0,0,W,H);
    ctx.fill();
    if(arc.length>1){ctx.lineJoin='round'; [[10,.06],[4,.12],[1.2,.55]].forEach(([w,a])=>{ctx.strokeStyle=`rgba(70,111,246,${a})`; ctx.lineWidth=w; ctx.beginPath(); ctx.moveTo(arc[0][0],arc[0][1]); for(const p of arc) ctx.lineTo(p[0],p[1]); ctx.stroke();});}

    /* proiezione degli angoli della griglia */
    for(let n=0;n<NC;n++) proj(CW[n*3],CW[n*3+1],CW[n*3+2],CP,n*3);
    const fn=cam.d*1.6, ff=cam.d*3.6;
    /* celle della terra, raggruppate per colore e nebbia */
    const buckets={};
    for(const c of LAND){const a=ci(c.i,c.j)*3,b=ci(c.i+1,c.j)*3,d=ci(c.i+1,c.j+1)*3,e=ci(c.i,c.j+1)*3; if(CP[a+2]<2) continue;
      const fz=CP[a+2], fog=fz<fn?1:fz>ff?0:1-(fz-fn)/(ff-fn); const dim=sel&&sel.from!==NAMES[c.r]&&sel.to!==NAMES[c.r]?.55:1;
      const al=Math.round(fog*dim*5)/5; if(al<=0) continue; const key=(isP[c.r]?'p':'c')+al; (buckets[key]||(buckets[key]=[])).push(a,b,d,e);}
    for(const key in buckets){const arr=buckets[key]; ctx.globalAlpha=+key.slice(1); ctx.fillStyle=key[0]==='p'?'#F7E469':'#FFFFFF'; ctx.beginPath();
      for(let n=0;n<arr.length;n+=4){const A=arr[n],B=arr[n+1],D=arr[n+2],E=arr[n+3]; const mx=(CP[A]+CP[B]+CP[D]+CP[E])/4,my=(CP[A+1]+CP[B+1]+CP[D+1]+CP[E+1])/4, g=.84;
        ctx.moveTo(mx+(CP[A]-mx)*g,my+(CP[A+1]-my)*g); ctx.lineTo(mx+(CP[B]-mx)*g,my+(CP[B+1]-my)*g); ctx.lineTo(mx+(CP[D]-mx)*g,my+(CP[D+1]-my)*g); ctx.lineTo(mx+(CP[E]-mx)*g,my+(CP[E+1]-my)*g); ctx.closePath();}
      ctx.fill();}
    ctx.globalAlpha=1;
    const lines=(arr,col,w)=>{ctx.strokeStyle=col; ctx.lineWidth=w; ctx.beginPath(); for(let n=0;n<arr.length;n+=2){const A=arr[n]*3,B=arr[n+1]*3; if(CP[A+2]<2||CP[B+2]<2) continue; ctx.moveTo(CP[A],CP[A+1]); ctx.lineTo(CP[B],CP[B+1]);} ctx.stroke();};
    lines(BORD,'rgba(13,31,61,.28)',.8);
    lines(COAST,'rgba(13,31,61,.62)',1.1);
    if(sel){lines(RED[NAMES.indexOf(sel.from)],'#0D1F3D',2); lines(RED[NAMES.indexOf(sel.to)],'#0D1F3D',2);}
    if(hov>=0) lines(RED[hov],'#0D1F3D',1.8);

    /* pioggia: celle blu sollevate, dalla più lontana alla più vicina */
    const drops=[];
    for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const I=RN[j*NX+i]; if(I<.16) continue; drops.push(i,j,I);}
    const P4=new Float32Array(12), list=[];
    for(let n=0;n<drops.length;n+=3){const i=drops[n],j=drops[n+1],I=drops[n+2],h=6+I*34,x=i*ST,y=j*ST;
      W3(x+3,y+3,h,tmp); proj(tmp[0],tmp[1],tmp[2],o,0); if(o[2]<2) continue; list.push([o[2],i,j,I,h]);}
    list.sort((a,b)=>b[0]-a[0]);
    ctx.fillStyle='#466FF6';
    for(const [z,i,j,I,h] of list){const x=i*ST,y=j*ST,g=.9, c=[[x,y],[x+ST,y],[x+ST,y+ST],[x,y+ST]];
      c.forEach((p,m)=>{W3(3+x+(p[0]-x-3)*g,3+y+(p[1]-y-3)*g,h,tmp); proj(tmp[0],tmp[1],tmp[2],P4,m*3);});
      const fog=z<fn?1:z>ff?.15:1-(z-fn)/(ff-fn)*.85; ctx.globalAlpha=(.28+.62*Math.min(1,(I-.16)/.4))*fog;
      ctx.beginPath(); ctx.moveTo(P4[0],P4[1]); ctx.lineTo(P4[3],P4[4]); ctx.lineTo(P4[6],P4[7]); ctx.lineTo(P4[9],P4[10]); ctx.closePath(); ctx.fill();}
    ctx.globalAlpha=1;

    /* pin */
    const all=document.body.classList.contains('show-all');
    for(const {v,b} of pins){const on=(sel&&v.flow===sel.id)||all; b.classList.toggle('vis',on); b.tabIndex=on?0:-1; b.classList.toggle('cur',curInt===v);
      if(on){W3(v.p[0],v.p[1],0,tmp); proj(tmp[0],tmp[1],tmp[2],o,0); b.style.transform=`translate(${o[0].toFixed(1)}px,${o[1].toFixed(1)}px)`;}}
    com.classList.toggle('vis',!!comP);
    if(comP){W3(comP[0],comP[1],0,tmp); proj(tmp[0],tmp[1],tmp[2],o,0); com.style.transform=`translate(${o[0].toFixed(1)}px,${o[1].toFixed(1)}px)`;}
  }

  /* ---------- ciclo ---------- */
  let raf=0;
  function frame(now){
    raf=0; if(!visible) return;
    stepCam(now);
    const u=Math.min(1,(now-kT)/1600); k=rid()?kTo:kFrom+(kTo-kFrom)*ease(u);
    par.x+=(parT.x-par.x)*.06;
    rain(now/1000); draw(now);
    raf=requestAnimationFrame(frame);
  }
  const kick=()=>{if(!raf&&visible) raf=requestAnimationFrame(frame);};
  function size(){const r=viewer.getBoundingClientRect(); W=Math.max(1,r.width); H=Math.max(1,r.height); DPR=Math.min(2,window.devicePixelRatio||1); cv.width=Math.round(W*DPR); cv.height=Math.round(H*DPR);
    const mob=W<600; Object.assign(VIEW0,mob?{tz:20,d:820,p:56*deg,f:78*deg}:{tz:140,d:660,p:46*deg,f:66*deg}); if(!sel&&!tw) Object.assign(cam,VIEW0); kick();}
  new ResizeObserver(size).observe(viewer); size();

  /* confronto senza / con MAMMA */
  const segB=[...document.querySelectorAll('.n-seg button')];
  function modo(v,subito){kFrom=subito?(v==='con'?1:0):k; kTo=v==='con'?1:0; kT=subito?0:performance.now(); segB.forEach(b=>b.setAttribute('aria-pressed',b.dataset.modo===v)); kick();}
  segB.forEach(b=>b.addEventListener('click',()=>modo(b.dataset.modo)));
  let mostrato=false;
  new IntersectionObserver(es=>es.forEach(e=>{visible=e.isIntersecting; if(visible){if(!mostrato&&!rid()){mostrato=true; modo('senza',true); setTimeout(()=>modo('con'),900);} kick();}}),{threshold:.3}).observe(viewer);

  /* ---------- collegamento con mappa.js ---------- */
  const _focus=window.focusPair, _reset=window.reset, _select=window.select, _selInt=window.selectInt;
  window.focusPair=function(f,regs){_focus(f,regs); sel=f||null; const b=regs.map(n=>R[n].bbox).reduce((a,x)=>[Math.min(a[0],x[0]),Math.min(a[1],x[1]),Math.max(a[2],x[2]),Math.max(a[3],x[3])]); fly(viewFor(b)); if(f&&kTo!==1) modo('con'); kick();};
  window.select=function(c){_select(c); if(c){comP=c.p||null; curInt=null;} kick();};
  window.selectInt=function(v){_selInt(v); comP=null; curInt=v; kick();};
  window.reset=function(){_reset(); sel=null; comP=null; curInt=null; fly({...VIEW0}); kick();};

  /* zoom, trascinamento, clic sulle regioni */
  const zoom=m=>{fly({d:Math.min(VIEW0.d*1.25,Math.max(260,cam.d*m))},420);};
  const zin=document.getElementById('zin'), zout=document.getElementById('zout');
  if(zin) zin.onclick=()=>zoom(1/1.35); if(zout) zout.onclick=()=>zoom(1.35);
  function pick(e){const r=cv.getBoundingClientRect(); const sx=e.clientX-r.left, sy=e.clientY-r.top; setup();
    let dx=(sx-W/2)/F, dy=-(sy-H/2)/F; let x=dx, y=-sp+cp*dy, z=-cp-sp*dy; const l=Math.hypot(x,y,z); x/=l; y/=l; z/=l;
    const ox=Cx, oy=Cy+RE, oz=Cz; const b=ox*x+oy*y+oz*z, c=ox*ox+oy*oy+oz*oz-RE*RE, D=b*b-c; if(D<0) return -1; const t=-b-Math.sqrt(D); if(t<0) return -1;
    const px_=ox+x*t, py_=oy+y*t, pz_=oz+z*t; const mx=px_/py_*RE/S+264, my=pz_/py_*RE/S+280; return regAt(Math.floor(mx/ST),Math.floor(my/ST));}
  const tipEl=document.getElementById('tip');
  let drag=null, moved=false;
  cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,tx:cam.tx,tz:cam.tz}; moved=false; tw=null;});
  window.addEventListener('pointermove',e=>{
    const r=viewer.getBoundingClientRect();
    if(drag){const dx=e.clientX-drag.x, dy=e.clientY-drag.y; if(Math.hypot(dx,dy)>4){moved=true; cv.classList.add('drag');}
      if(moved){const u=cam.d/F; cam.tx=Math.max(-520,Math.min(520,drag.tx-dx*u)); cam.tz=Math.max(-640,Math.min(520,drag.tz-dy*u/sp)); kick();} return;}
    if(e.target!==cv){if(hov>=0){hov=-1; tipEl&&tipEl.classList.remove('on'); kick();} return;}
    parT.x=(e.clientX-r.left)/r.width-.5;
    const h=pick(e); if(h!==hov){hov=h; kick();}
    if(tipEl){if(h>=0){tipEl.textContent=`${NAMES[h]} · ${isP[h]?'zona protetta':'zona di compensazione'}`; tipEl.style.left=(e.clientX-r.left)+'px'; tipEl.style.top=(e.clientY-r.top)+'px'; tipEl.classList.add('on');} else tipEl.classList.remove('on');}
  });
  window.addEventListener('pointerup',e=>{if(!drag) return; const was=moved; drag=null; cv.classList.remove('drag'); if(!was&&e.target===cv){const h=pick(e); if(h>=0){const c=COMUNI.find(x=>x.r===NAMES[h]); if(c) select(c);}}});
  cv.addEventListener('pointerleave',()=>{parT.x=0; if(hov>=0){hov=-1; kick();} tipEl&&tipEl.classList.remove('on');});
  cv.addEventListener('wheel',e=>{if(!(e.ctrlKey||e.metaKey)){const z=document.getElementById('zhint'); if(z){z.classList.add('on'); clearTimeout(z._t); z._t=setTimeout(()=>z.classList.remove('on'),1200);} return;} e.preventDefault(); fly({d:Math.min(VIEW0.d*1.25,Math.max(260,cam.d*Math.exp(e.deltaY*.0015)))},120);},{passive:false});
})();
