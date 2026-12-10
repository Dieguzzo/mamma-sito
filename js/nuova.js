/* MAMMA · nuova home, movimento.
   Tre momenti soli: le forme dell'apertura seguono appena il puntatore,
   la scena "Come lavora MAMMA" segue lo scorrimento, i numeri del mosaico salgono una volta. */
(()=>{
  document.documentElement.classList.add('js');
  const ridotto=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(hover: hover) and (pointer: fine)');
  const lerp=(a,b,t)=>a+(b-a)*t;
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));

  /* 1. raggiato dell'apertura. Gli anelli di raggi ruotano appena, uno sì e uno no in verso opposto,
        seguendo il puntatore, e si allargano un poco mentre si scorre via dall'apertura. */
  const anelli=[...document.querySelectorAll('.n-raggi .ra')];
  const hero=document.querySelector('.n-hero');
  let mx=0,cx=0,sc=0,giro=0;
  function passo(){
    giro=0; cx=lerp(cx,mx,.07);
    const r=hero.getBoundingClientRect(), esp=clamp(-r.top/Math.max(1,r.height))*.14;
    anelli.forEach((g,i)=>{if(!i) return; const verso=i%2?1:-1; g.setAttribute('transform',`rotate(${(cx*verso*(6+i*2)).toFixed(2)}) scale(${(1+esp*i/5).toFixed(4)})`);});
    if(Math.abs(cx-mx)>.001) giro=requestAnimationFrame(passo);
  }
  const chiediR=()=>{if(!giro&&!ridotto.matches) giro=requestAnimationFrame(passo);};
  if(hero&&anelli.length){
    hero.addEventListener('pointermove',e=>{if(!fine.matches) return; const r=hero.getBoundingClientRect(); mx=(e.clientX-r.left)/r.width-.5; chiediR();});
    hero.addEventListener('pointerleave',()=>{mx=0; chiediR();});
    addEventListener('scroll',chiediR,{passive:true});
  }

  /* 2. "Le mani di MAMMA". Scorrendo, due mani scendono, prendono la nuvola sopra la Liguria
        e la posano sulla Lombardia. Alla fine la nuvola si può trascinare: cade solo sulle zone di compensazione. */
  const scena=document.querySelector('.n-scena'), svgM=scena&&scena.querySelector('.n-mani'), passi=scena?[...scena.querySelectorAll('li[data-passo]')]:[], esito=scena&&scena.querySelector('.n-esito');
  const easeIO=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  if(svgM&&typeof R!=='undefined'){
    const NS='http://www.w3.org/2000/svg';
    const mk=(t,a,p)=>{const n=document.createElementNS(NS,t);for(const k in a)n.setAttribute(k,a[k]);p&&p.appendChild(n);return n;};
    const PR=typeof PROT!=='undefined'?PROT:new Set();
    const ombra=mk('g',{class:'ombra',transform:'translate(0 5)'},svgM), terra=mk('g',{},svgM);
    const REG={};
    for(const n in R){mk('path',{d:R[n].d},ombra); REG[n]=mk('path',{d:R[n].d,class:'reg '+(PR.has(n)?'p':'c'),'data-r':n},terra);}
    const LIG=[125,122], LOM=[165,60];
    /* sole sulla Liguria, con i raggi stondati del marchio */
    const sole=mk('g',{class:'sole',transform:`translate(${LIG[0]} ${LIG[1]+6})`},svgM);
    mk('circle',{r:11,fill:'#F7E469',stroke:'#0D1F3D','stroke-width':2},sole);
    for(let k=0;k<6;k++){const an=(-150+k*24)*Math.PI/180; mk('line',{x1:Math.cos(an)*18,y1:Math.sin(an)*18,x2:Math.cos(an)*26,y2:Math.sin(an)*26,stroke:'#0D1F3D','stroke-width':4,'stroke-linecap':'round'},sole);}
    /* percentuale sulla Lombardia */
    const pct=mk('g',{class:'pct',transform:`translate(${LOM[0]+74} ${LOM[1]-62})`},svgM);
    mk('rect',{x:-44,y:-22,width:88,height:44,rx:22,fill:'#0D1F3D'},pct); const pt=mk('text',{y:8,'font-size':24},pct); pt.textContent='70%';
    /* nuvola e gocce */
    const nube=mk('g',{class:'nube'},svgM), gocce=mk('g',{class:'gocce'},nube);
    [-30,-14,2,18,32].forEach((x,i)=>{const l=mk('line',{x1:x,y1:34,x2:x-3,y2:44},gocce); l.style.animationDelay=(-i*170)+'ms';});
    const corpo=mk('g',{fill:'#466FF6'},nube);
    mk('circle',{cx:-26,cy:6,r:20},corpo); mk('circle',{cx:0,cy:-8,r:27},corpo); mk('circle',{cx:26,cy:6,r:20},corpo); mk('rect',{x:-46,y:2,width:92,height:26,rx:13},corpo);
    mk('circle',{r:56,fill:'transparent'},nube);
    /* mani: manica blu medio, polsino bianco, mano notte. Forme piene e stondate */
    const mani=mk('g',{class:'mani'},svgM);
    const mano=(dx,rot,spec)=>{const g=mk('g',{transform:`translate(${dx} -14) rotate(${rot}) scale(${spec} 1)`},mani);
      mk('rect',{x:-19,y:-520,width:38,height:462,rx:19,fill:'#2A4199'},g);
      mk('rect',{x:-22,y:-70,width:44,height:14,rx:7,fill:'#fff'},g);
      mk('rect',{x:-23,y:-60,width:46,height:44,rx:20,fill:'#0D1F3D'},g);
      [-16,-5.5,5,15.5].forEach((x,i)=>mk('rect',{x:x-5,y:-30,width:10,height:i===0||i===3?24:30,rx:5,fill:'#0D1F3D'},g));
      mk('rect',{x:16,y:-52,width:10,height:26,rx:5,fill:'#0D1F3D',transform:'rotate(-38 21 -39)'},g);};
    mano(-38,14,1); mano(38,-14,-1);
    /* etichette delle due zone */
    const tag=(x,y,t)=>{const g=mk('g',{class:'tag',transform:`translate(${x} ${y})`},svgM); const tx=mk('text',{y:4},g); tx.textContent=t; return g;};

    let libera=false, pos=null, presa=null, fatte=0;
    const metti=(x,y,hy,mostraMani)=>{nube.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)})`); mani.setAttribute('transform',`translate(${x.toFixed(1)} ${(y+hy).toFixed(1)})`); mani.style.display=mostraMani?'':'none';};
    let attesa=0;
    function aggiorna(){
      attesa=0;
      const r=scena.getBoundingClientRect();
      const p=ridotto.matches?.95:clamp(-r.top/Math.max(1,r.height-innerHeight));
      const att=p<.28?0:p<.7?1:p<.88?2:3;
      passi.forEach((li,i)=>li.classList.toggle('on',ridotto.matches||i===att));
      const k=easeIO(clamp((p-.42)/.26));
      const giu=p<.22?1:p<.4?1-easeIO((p-.22)/.18):p<.7?0:p<.84?easeIO((p-.7)/.14):1;
      const libero=p>=.88; nube.classList.toggle('libera',libero);
      if(!libero&&libera){libera=false; pos=null; esito.textContent=''; esito.classList.remove('no');}
      if(!(libero&&pos)){const x=lerp(LIG[0],LOM[0],k), y=lerp(LIG[1],LOM[1],k)-Math.sin(Math.PI*k)*34; metti(x,y,-giu*460,giu<1);}
      gocce.style.opacity=(k===0||k===1)&&giu>.6?1:0;
      sole.classList.toggle('on',p>.72); pct.classList.toggle('on',p>.76&&!(libero&&pos));
      const z=easeIO(clamp((p-.8)/.1)), V1=[16,-118,292,330], V2=[-10,-40,548,620];
      svgM.setAttribute('viewBox',V1.map((v,i)=>lerp(v,V2[i],z).toFixed(1)).join(' '));
      REG.Liguria.classList.toggle('su',p<.42); REG.Lombardia.classList.toggle('su',p>=.42&&!(libero&&pos));
    }
    const chiedi=()=>{if(!attesa) attesa=requestAnimationFrame(aggiorna);};
    addEventListener('scroll',chiedi,{passive:true}); addEventListener('resize',chiedi); aggiorna();

    /* trascinamento */
    const pt2=svgM.createSVGPoint();
    const inSvg=e=>{pt2.x=e.clientX; pt2.y=e.clientY; const q=pt2.matrixTransform(svgM.getScreenCTM().inverse()); return [q.x,q.y];};
    let da=null;
    nube.addEventListener('pointerdown',e=>{if(!nube.classList.contains('libera')) return; e.preventDefault(); nube.setPointerCapture(e.pointerId); const q=inSvg(e); const cur=pos||LOM; presa={dx:q[0]-cur[0],dy:q[1]-cur[1]}; da=[...cur]; pos=[...cur]; libera=true; nube.classList.add('presa'); pct.classList.remove('on'); gocce.style.opacity=0; esito.textContent=''; esito.classList.remove('no');});
    nube.addEventListener('pointermove',e=>{if(!presa) return; const q=inSvg(e); pos=[q[0]-presa.dx,q[1]-presa.dy]; metti(pos[0],pos[1],0,true);});
    const lascia=e=>{if(!presa) return; presa=null; nube.classList.remove('presa');
      nube.style.pointerEvents='none'; const sotto=document.elementsFromPoint(e.clientX,e.clientY+30).find(el=>el.dataset&&el.dataset.r); nube.style.pointerEvents='';
      const n=sotto&&sotto.dataset.r;
      const torna=(msg,no)=>{const a=[...pos],b=da,t0=performance.now(); const anima=t=>{const u=Math.min(1,(t-t0)/420),e2=easeIO(u); pos=[lerp(a[0],b[0],e2),lerp(a[1],b[1],e2)]; metti(pos[0],pos[1],0,false); if(u<1) requestAnimationFrame(anima); else gocce.style.opacity=1;}; requestAnimationFrame(anima); esito.textContent=msg; esito.classList.toggle('no',!!no);};
      if(!n) torna('Sul mare non serve. Prova su una regione.');
      else if(PR.has(n)) torna(`${n} è una zona protetta. Qui MAMMA non fa piovere.`,true);
      else {fatte++; metti(pos[0],pos[1],0,false); gocce.style.opacity=1; Object.values(REG).forEach(p=>p.classList.remove('su')); REG[n].classList.add('su'); esito.textContent=`Pioggia spostata su ${n.replace('Friuli-Venezia Giulia','Friuli Venezia Giulia')}. Grazie per la collaborazione.`;}
    };
    nube.addEventListener('pointerup',lascia); nube.addEventListener('pointercancel',e=>{presa=null; nube.classList.remove('presa');});
  }

  /* 3. numeri del mosaico, salgono una volta quando entrano nello schermo */
  const blocchi=[...document.querySelectorAll('.n-blocco')];
  const ritardi=[0,40,90,60,110,150];
  blocchi.forEach((b,i)=>b.style.setProperty('--d',(ritardi[i]||0)+'ms'));
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.3});
    blocchi.forEach(b=>io.observe(b));
  } else blocchi.forEach(b=>b.classList.add('in'));


  /* 4. capsula di navigazione. Compare quando l'intestazione esce dallo schermo,
        il sole giallo scivola sotto la sezione in cui ti trovi. I link non cambiano l'hash
        perché mappa.js usa l'hash per passare alla pagina "Zone e interventi". */
  const cap=document.getElementById('capsula');
  if(cap){
    const head=document.querySelector('.head'), links=[...cap.querySelectorAll('nav a')], sole=cap.querySelector('.sole'), dove=cap.querySelector('.dove span');
    const secs=links.map(a=>document.getElementById(a.dataset.s));
    const vai=(el,cb)=>{el.scrollIntoView({behavior:ridotto.matches?'auto':'smooth',block:'start'}); if(cb) setTimeout(cb,ridotto.matches?0:500);};
    links.forEach((a,i)=>a.addEventListener('click',e=>{e.preventDefault(); vai(secs[i]);}));
    cap.querySelector('.cm').addEventListener('click',e=>{e.preventDefault(); vai(document.body);});
    cap.querySelector('[data-cerca]').addEventListener('click',e=>{e.preventDefault(); vai(document.body,()=>{const q=document.getElementById('qh'); if(q) q.focus({preventScroll:true});});});
    let att=-1;
    function aggiorna(){
      const onPage=document.getElementById('p-home').classList.contains('on')||!location.hash;
      const sotto=head.getBoundingClientRect().bottom<0;
      cap.classList.toggle('on',sotto&&onPage); cap.toggleAttribute('inert',!(sotto&&onPage));
      const y=innerHeight*.35; let k=-1;
      secs.forEach((s,i)=>{if(s&&s.getBoundingClientRect().top<y) k=i;});
      if(k!==att){att=k; links.forEach((a,i)=>a.setAttribute('aria-current',i===k?'true':'false'));
        if(k>=0){const a=links[k]; sole.style.opacity=1; sole.style.transform=`translateX(${a.offsetLeft+a.offsetWidth/2}px)`; dove.textContent=a.textContent;}
        else {sole.style.opacity=0; dove.textContent='MAMMA';}}
    }
    let t=0; const pianifica=()=>{if(!t) t=requestAnimationFrame(()=>{t=0; aggiorna();});};
    addEventListener('scroll',pianifica,{passive:true}); addEventListener('resize',()=>{att=-2; pianifica();}); addEventListener('hashchange',pianifica);
    aggiorna();
  }
})();
