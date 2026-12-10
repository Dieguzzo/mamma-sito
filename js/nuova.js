/* MAMMA · nuova home, movimento.
   Tre momenti soli: le forme dell'apertura seguono appena il puntatore,
   la scena "Come lavora MAMMA" segue lo scorrimento, i numeri del mosaico salgono una volta. */
(()=>{
  document.documentElement.classList.add('js');
  const ridotto=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(hover: hover) and (pointer: fine)');
  const lerp=(a,b,t)=>a+(b-a)*t;
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));

  /* 1. forme dell'apertura, spostamento leggero e smorzato verso il puntatore */
  const forme=[...document.querySelectorAll('.n-forme .f')];
  const fattori=[18,-14,10];
  let mx=0,my=0,cx=0,cy=0,giro=0;
  function passo(){
    cx=lerp(cx,mx,.08); cy=lerp(cy,my,.08);
    forme.forEach((f,i)=>{f.style.translate=`${(cx*fattori[i]).toFixed(2)}px ${(cy*fattori[i]).toFixed(2)}px`;});
    giro=(Math.abs(cx-mx)>.001||Math.abs(cy-my)>.001)?requestAnimationFrame(passo):0;
  }
  const hero=document.querySelector('.n-hero');
  if(hero&&forme.length){
    hero.addEventListener('pointermove',e=>{
      if(ridotto.matches||!fine.matches) return;
      const r=hero.getBoundingClientRect();
      mx=(e.clientX-r.left)/r.width-.5; my=(e.clientY-r.top)/r.height-.5;
      if(!giro) giro=requestAnimationFrame(passo);
    });
    hero.addEventListener('pointerleave',()=>{mx=0;my=0;if(!giro) giro=requestAnimationFrame(passo);});
  }

  /* 2. scena legata allo scorrimento: la perturbazione parte sopra la Liguria (zona protetta)
        e si sposta sulla Lombardia (zona di compensazione). Prima la freccia, poi lo spostamento, poi il 70%. */
  const scena=document.querySelector('.n-scena'), palco=scena&&scena.querySelector('.n-palco'), passi=scena?[...scena.querySelectorAll('li[data-passo]')]:[];
  const easeIO=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  let attesa=0;
  function aggiorna(){
    attesa=0;
    if(!scena) return;
    if(ridotto.matches){passi.forEach(li=>li.classList.add('on'));return;}
    const r=scena.getBoundingClientRect();
    const p=clamp(-r.top/Math.max(1,r.height-innerHeight));
    palco.style.setProperty('--p-frec',clamp((p-.18)/.2).toFixed(3));
    palco.style.setProperty('--p-x',easeIO(clamp((p-.34)/.36)).toFixed(4));
    palco.style.setProperty('--p-pct',clamp((p-.72)/.08).toFixed(3));
    const att=p<.3?0:p<.7?1:2;
    passi.forEach((li,i)=>li.classList.toggle('on',i===att));
  }
  const chiedi=()=>{if(!attesa) attesa=requestAnimationFrame(aggiorna);};
  if(scena){addEventListener('scroll',chiedi,{passive:true});addEventListener('resize',chiedi);aggiorna();}

  /* 3. numeri del mosaico, salgono una volta quando entrano nello schermo */
  const blocchi=[...document.querySelectorAll('.n-blocco')];
  const ritardi=[0,40,90,60,110,150];
  blocchi.forEach((b,i)=>b.style.setProperty('--d',(ritardi[i]||0)+'ms'));
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.3});
    blocchi.forEach(b=>io.observe(b));
  } else blocchi.forEach(b=>b.classList.add('in'));

  /* 4. mappa: confronto "senza MAMMA / con MAMMA".
        Ogni coppia di oggi ha una nuvola blu (la pioggia). Senza MAMMA sta sulla zona protetta,
        con MAMMA scivola lungo il flusso fino alla zona di compensazione, e lungo il flusso scorre la pioggia. */
  if(typeof FLOWS!=='undefined' && typeof G!=='undefined'){
    const NSs='http://www.w3.org/2000/svg';
    const mk=(t,a,p)=>{const n=document.createElementNS(NSs,t);for(const k in a)n.setAttribute(k,a[k]);p&&p.appendChild(n);return n;};
    const curva=(f,t)=>{const s=f.s,e=f.e,c=f.c;return[(1-t)*(1-t)*s[0]+2*(1-t)*t*c[0]+t*t*e[0],(1-t)*(1-t)*s[1]+2*(1-t)*t*c[1]+t*t*e[1]];};
    const princ=FLOWS.filter(f=>!f.extra&&f.c);
    const svgMap=G.flows.ownerSVGElement;
    const gGocce=mk('g',{class:'n-gocce'}); const gNubi=mk('g',{class:'n-nubi'});
    svgMap.insertBefore(gGocce,G.pins); svgMap.insertBefore(gNubi,G.pins);
    let rnd=7; const caso=()=>(rnd=(rnd*16807)%2147483647)/2147483647;
    const nubi=princ.map(f=>{const r=10+f.pct*.16; const n=mk('circle',{r,cx:f.e[0],cy:f.e[1]},gNubi); return {f,n};});
    const gocce=[];
    princ.forEach(f=>{const N=Math.round(f.pct/7); for(let i=0;i<N;i++) gocce.push({f,t:caso(),v:.0016+caso()*.0012,o:(caso()-.5)*12,n:mk('circle',{r:1.5},gGocce)});});
    const viewerEl=document.getElementById('viewer');
    let modo='con', pos=1, anim=0, gira=0, visibile=false;
    /* le nuvole viaggiano dal centro della regione protetta al centro di quella di compensazione */
    const viaggio=f=>{const s=(R[f.from]&&R[f.from].c)||f.s, e=(R[f.to]&&R[f.to].c)||f.e; const dx=e[0]-s[0],dy=e[1]-s[1],L=Math.hypot(dx,dy)||1; const b=(f.b||0)*1.2; return {s,e,c:[(s[0]+e[0])/2-dy/L*b,(s[1]+e[1])/2+dx/L*b]};};
    nubi.forEach(o=>o.v=viaggio(o.f));
    function posa(k){nubi.forEach(({v,n})=>{const [x,y]=curva(v,k); n.setAttribute('cx',x.toFixed(1)); n.setAttribute('cy',y.toFixed(1));});}
    function goccia(){
      gira=0; if(!visibile||modo!=='con'||ridotto.matches) return;
      for(const g of gocce){g.t+=g.v; if(g.t>1) g.t-=1; const f=g.f; const [x,y]=curva(f,g.t); const [x2,y2]=curva(f,Math.min(1,g.t+.01)); const dx=x2-x,dy=y2-y,l=Math.hypot(dx,dy)||1;
        g.n.setAttribute('cx',(x-dy/l*g.o).toFixed(1)); g.n.setAttribute('cy',(y+dx/l*g.o).toFixed(1)); g.n.setAttribute('opacity',(Math.sin(g.t*Math.PI)*.9).toFixed(2));}
      gira=requestAnimationFrame(goccia);
    }
    function imposta(nuovo,subito){
      modo=nuovo; viewerEl.classList.toggle('n-senza',modo==='senza');
      document.querySelectorAll('.n-seg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.modo===modo));
      const da=pos, a=modo==='con'?1:0; cancelAnimationFrame(anim);
      if(subito||ridotto.matches){pos=a;posa(pos);}
      else{const t0=performance.now(),D=1500; const passo=n=>{const k=clamp((n-t0)/D); pos=da+(a-da)*easeIO(k); posa(pos); if(k<1) anim=requestAnimationFrame(passo);}; anim=requestAnimationFrame(passo);}
      if(!gira) gira=requestAnimationFrame(goccia);
    }
    document.querySelectorAll('.n-seg button').forEach(b=>b.addEventListener('click',()=>imposta(b.dataset.modo)));
    imposta('con',true);
    /* la prima volta che la mappa entra nello schermo mostra lo spostamento una volta, da senza a con */
    let mostrato=false;
    const io2=new IntersectionObserver(es=>es.forEach(e=>{visibile=e.isIntersecting;
      if(visibile&&!mostrato&&!ridotto.matches){mostrato=true; imposta('senza',true); setTimeout(()=>imposta('con'),900);}
      if(visibile&&!gira) gira=requestAnimationFrame(goccia);}),{threshold:.35});
    io2.observe(viewerEl);
  }
})();
