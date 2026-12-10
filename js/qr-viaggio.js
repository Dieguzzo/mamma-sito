/* Pagina del QR, nuova versione (prova del 10 dicembre 2026).
   All'apertura la camera parte dall'alto, con l'Italia intera, e scende inclinandosi sulla regione da cui
   viene il prodotto, fino al pin del comune. Poi sale il foglio con la foto e le storie da scorrere di lato.
   Ogni storia sposta la camera (per esempio "Dove è andata la pioggia" inquadra le due regioni e disegna
   la scia della pioggia). Canvas 2D fatto a mano, con le regioni di assets/regions.json (spazio 528x560).
   I dati della pagina sono nel tag <script type="application/json" id="viaggio">. */
(function(){
  const D=JSON.parse(document.getElementById('viaggio').textContent);
  const cv=document.getElementById('v-mappa'), ctx=cv.getContext('2d');
  const sez=document.querySelector('.v'), pista=document.querySelector('.v-storie'), segni=document.querySelector('.v-segni');
  const rid=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PROT=['Trentino-Alto Adige','Veneto','Piemonte','Liguria','Lazio','Campania','Puglia','Calabria','Sicilia'];
  const C={mare:'#E9EDF3',prot:'#F7E469',prot2:'#E9D44F',comp:'#FFFFFF',bordo:'#C5CBD4',notte:'#0D1F3D',medio:'#2A4199',blu:'#466FF6'};
  let REG={}, W=0, H=0, dpr=1, cam={tx:264,ty:260,d:900,p:0,b:0}, da=null, a=null, t0=0, dur=1, raf=0, scia=null, sciaT=0, pronto=false;

  /* camera: bersaglio (tx,ty) nello spazio delle regioni, distanza d, inclinazione p (radianti), rotazione b */
  function proietta(x,y,c,f,cx,cy){
    let dx=x-c.tx, dy=y-c.ty; const cb=Math.cos(c.b), sb=Math.sin(c.b);
    const rx=dx*cb-dy*sb, ry=dx*sb+dy*cb;
    const v=ry*Math.cos(c.p), w=c.d-ry*Math.sin(c.p);
    if(w<8) return null; return [cx+f*rx/w, cy+f*v/w, w];
  }
  function centro(){ // la mappa si vede sopra il foglio (telefono) o a sinistra del foglio (computer)
    if(W>=900) return [(W-460)/2, H*.5];
    const t=document.querySelector('.v-titolo').getBoundingClientRect().bottom, fo=document.querySelector('.v-foglio'), ft=sez.classList.contains('aperto')?H-fo.offsetHeight:H;
    return [W/2, Math.max(t+40,(t+ft)/2+10)]; }

  function disegna(){
    raf=0; const f=Math.min(W,H)*1.15, [cx,cy]=centro();
    ctx.setTransform(dpr,0,0,dpr,0,0); ctx.fillStyle=C.mare; ctx.fillRect(0,0,W,H);
    // anelli tenui attorno al comune, come la texture delle zone protette
    const pin=proietta(D.pin[0],D.pin[1],cam,f,cx,cy);
    const vicino=Math.max(0,Math.min(1,(700-cam.d)/450));
    if(pin&&vicino>0){ctx.save(); ctx.strokeStyle=C.blu; ctx.globalAlpha=.06*vicino; ctx.lineWidth=12;
      for(let r=44;r<Math.max(W,H)*1.1;r+=52){ctx.beginPath(); ctx.ellipse(pin[0],pin[1],r,r*Math.max(.35,Math.cos(cam.p)),0,0,Math.PI*2); ctx.stroke();} ctx.restore();}
    // regioni
    for(const k in REG){
      const mia=k===D.regione, altra=D.scia&&k===D.scia.verso, prot=PROT.includes(k);
      ctx.beginPath();
      for(const anello of REG[k]){ let primo=true;
        for(const [x,y] of anello){const q=proietta(x,y,cam,f,cx,cy); if(!q){primo=true; continue;} if(primo){ctx.moveTo(q[0],q[1]); primo=false;} else ctx.lineTo(q[0],q[1]);}
        ctx.closePath();}
      ctx.globalAlpha=(mia||altra)?1:.55+.45*(1-vicino);
      ctx.fillStyle=prot?C.prot:C.comp; ctx.fill();
      ctx.globalAlpha=1; ctx.lineJoin='round';
      ctx.strokeStyle=mia?C.notte:C.bordo; ctx.lineWidth=mia?1.6:1; ctx.stroke();
    }
    // scia della pioggia di compensazione
    if(scia&&D.scia){ const A=proietta(D.scia.da[0],D.scia.da[1],cam,f,cx,cy), B=proietta(D.scia.a[0],D.scia.a[1],cam,f,cx,cy);
      if(A&&B){ const k=Math.min(1,scia.k), mx=(A[0]+B[0])/2, my=(A[1]+B[1])/2-Math.hypot(B[0]-A[0],B[1]-A[1])*.32;
        const pt=t=>[(1-t)*(1-t)*A[0]+2*(1-t)*t*mx+t*t*B[0],(1-t)*(1-t)*A[1]+2*(1-t)*t*my+t*t*B[1]];
        ctx.save(); ctx.strokeStyle=C.medio; ctx.lineWidth=3; ctx.setLineDash([2,9]); ctx.lineCap='round'; ctx.lineDashOffset=-sciaT*.03;
        ctx.beginPath(); for(let i=0;i<=40*k;i++){const q=pt(i/40); i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]);} ctx.stroke(); ctx.setLineDash([]);
        if(k>.98){const q=pt(1), r=pt(.94), an=Math.atan2(q[1]-r[1],q[0]-r[0]); ctx.fillStyle=C.medio; ctx.beginPath();
          ctx.moveTo(q[0]+Math.cos(an)*4,q[1]+Math.sin(an)*4); ctx.lineTo(q[0]-Math.cos(an-.5)*13,q[1]-Math.sin(an-.5)*13); ctx.lineTo(q[0]-Math.cos(an+.5)*13,q[1]-Math.sin(an+.5)*13); ctx.fill();}
        // gocce che viaggiano lungo la scia
        ctx.fillStyle=C.blu; for(let i=0;i<5;i++){const t=((sciaT/2400)+i/5)%1; if(t>k) continue; const q=pt(t); ctx.globalAlpha=Math.sin(Math.PI*t); ctx.beginPath(); ctx.ellipse(q[0],q[1]+3,3,5,0,0,Math.PI*2); ctx.fill();}
        ctx.restore(); const L=D.scia.daSorgente?A:B; etichetta(L[0],L[1]+(D.scia.daSorgente?-34:18),D.scia.nome,false);}}
    // pin del comune
    if(pin){ const s=Math.min(1,Math.max(0,(900-cam.d)/300)); if(s>0){
      ctx.save(); ctx.globalAlpha=s; ctx.fillStyle='rgba(13,31,61,.18)'; ctx.beginPath(); ctx.ellipse(pin[0],pin[1]+2,9,4,0,0,Math.PI*2); ctx.fill();
      ctx.fillStyle=C.notte; ctx.beginPath(); ctx.arc(pin[0],pin[1]-14*s,9,0,Math.PI*2); ctx.fill(); ctx.fillRect(pin[0]-1.5,pin[1]-14*s,3,14*s);
      ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(pin[0],pin[1]-14*s,3.4,0,Math.PI*2); ctx.fill(); ctx.restore();
      etichetta(pin[0],pin[1]-38,D.comune,true,s);}}
  }
  function etichetta(x,y,t,forte,al=1){ctx.save(); ctx.globalAlpha=al; ctx.font='700 14px semplicitapro, system-ui, sans-serif';
    const w=ctx.measureText(t).width+20; ctx.fillStyle=forte?C.notte:'#fff'; ctx.shadowColor='rgba(13,31,61,.18)'; ctx.shadowBlur=10; ctx.shadowOffsetY=3;
    ctx.beginPath(); ctx.roundRect(x-w/2,y-14,w,28,14); ctx.fill(); ctx.shadowColor='transparent';
    ctx.fillStyle=forte?'#fff':C.notte; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(t,x,y+1); ctx.restore();}

  const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  function vola(dest,ms){ da={...cam}; a=dest; t0=performance.now(); dur=rid?1:ms; anima(); }
  function anima(){ if(raf) return; raf=requestAnimationFrame(passo); }
  function passo(now){ raf=0; let ancora=false;
    if(a){ const k=Math.min(1,(now-t0)/dur), e=ease(k);
      cam.tx=da.tx+(a.tx-da.tx)*e; cam.ty=da.ty+(a.ty-da.ty)*e; cam.p=da.p+(a.p-da.p)*e; cam.b=da.b+(a.b-da.b)*e;
      cam.d=Math.exp(Math.log(da.d)+(Math.log(a.d)-Math.log(da.d))*e); if(k<1) ancora=true; else a=null; }
    if(scia){ scia.k=Math.min(1,(now-scia.t)/1400); sciaT=now; ancora=ancora||!rid; }
    disegna(); if(ancora) raf=requestAnimationFrame(passo); }

  function misura(){ W=cv.clientWidth; H=cv.clientHeight; dpr=Math.min(2,devicePixelRatio||1); cv.width=W*dpr; cv.height=H*dpr; if(pronto) anima(); }
  addEventListener('resize',misura);

  // inquadrature: tutta l'Italia dall'alto, poi la regione, poi le storie
  const ITALIA={tx:264,ty:262,d:1500,p:0,b:0};
  const INQ=D.inquadrature;
  function vaiStoria(i){ const q=INQ[Math.min(i,INQ.length-1)]||INQ[0]; vola(q,1300);
    const serve=D.scia&&q.scia; if(serve&&!scia) scia={t:performance.now(),k:0}; if(!serve) scia=null; anima();
    segni.querySelectorAll('button').forEach((b,k)=>b.setAttribute('aria-current',k===i?'true':'false'));
    document.querySelector('.v-conta').textContent=`${i+1} di ${pista.children.length}`; }

  // storie: scorrimento orizzontale con scatto, segni sopra
  const n=pista.children.length; let att=0;
  segni.innerHTML=[...pista.children].map((c,i)=>`<button type="button" aria-label="Storia ${i+1}: ${c.querySelector('h2').textContent}"><i></i></button>`).join('');
  segni.querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>pista.children[i].scrollIntoView({behavior:rid?'auto':'smooth',block:'nearest',inline:'start'})));
  let st=0; pista.addEventListener('scroll',()=>{clearTimeout(st); st=setTimeout(()=>{const w=pista.children[0].getBoundingClientRect().width+parseFloat(getComputedStyle(pista).columnGap||12);
    const i=Math.max(0,Math.min(n-1,Math.round(pista.scrollLeft/w))); if(i!==att){att=i; vaiStoria(i);}},90);},{passive:true});
  document.querySelector('.v-prec')?.addEventListener('click',()=>pista.children[Math.max(0,att-1)].scrollIntoView({behavior:rid?'auto':'smooth',block:'nearest',inline:'start'}));
  document.querySelector('.v-succ')?.addEventListener('click',()=>pista.children[Math.min(n-1,att+1)].scrollIntoView({behavior:rid?'auto':'smooth',block:'nearest',inline:'start'}));

  // le storie più lunghe dello spazio sfumano in basso finché non si scorrono fino in fondo
  const lunghe=()=>[...pista.children].forEach(c=>{c.classList.toggle('lunga',c.scrollHeight>c.clientHeight+2); c.classList.toggle('fine',c.scrollTop+c.clientHeight>=c.scrollHeight-4);});
  [...pista.children].forEach(c=>c.addEventListener('scroll',()=>c.classList.toggle('fine',c.scrollTop+c.clientHeight>=c.scrollHeight-4),{passive:true}));
  addEventListener('resize',lunghe); setTimeout(lunghe,800); document.fonts?.ready.then(lunghe);

  // apertura: un tocco salta il volo
  function apri(){ if(sez.classList.contains('aperto')) return; sez.classList.add('aperto'); vaiStoria(0); }
  sez.addEventListener('pointerdown',e=>{ if(!sez.classList.contains('aperto')&&!e.target.closest('a,button')){ cam={...INQ[0]}; a=null; apri(); } });

  document.querySelector('.v-salta')?.addEventListener('click',()=>{ cam={...INQ[0]}; a=null; apri(); anima(); });

  fetch(D.regioni).then(r=>r.json()).then(j=>{
    for(const k in j){ REG[k]=j[k].d.split('M').filter(s=>s.trim()).map(s=>{const v=s.replace(/Z/g,'').trim().split(/[\s,]+/).map(Number); const o=[]; for(let i=0;i+1<v.length;i+=2) o.push([v[i],v[i+1]]); return o;}); }
    pronto=true; misura(); cam={...ITALIA};
    if(rid){ cam={...INQ[0]}; apri(); return; }
    disegna(); setTimeout(()=>{ vola({...INQ[0]},3200); setTimeout(apri,2700); },500);
  });
  window.__viaggio={vaiStoria,get cam(){return cam;}};
})();
