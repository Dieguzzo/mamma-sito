/* MAMMA · nuova home, movimento.
   Tre momenti soli: le forme dell'apertura seguono appena il puntatore,
   la scena "Come lavora MAMMA" segue lo scorrimento, i numeri del mosaico salgono una volta. */
(()=>{
  document.documentElement.classList.add('js');
  const ridotto=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(hover: hover) and (pointer: fine)');
  const lerp=(a,b,t)=>a+(b-a)*t;
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));

  /* 1. anelli dell'apertura, la texture delle zone protette. Si allargano piano dal centro come un'onda:
        ogni anello cresce di un passo, il più esterno svanisce e uno nuovo nasce al centro. */
  const cerchi=[...document.querySelectorAll('.n-anelli circle')];
  const PASSO=56, R0=40, N=cerchi.length;
  function disegna(t){
    cerchi.forEach((c,k)=>{const r=R0+PASSO*(k+t); c.setAttribute('r',r.toFixed(1)); const f=(k+t)/N; c.setAttribute('stroke-opacity',(Math.max(0,.32*(1-f))*Math.min(1,(k+t)*1.5)).toFixed(3));});
  }
  disegna(0);
  if(cerchi.length&&!ridotto.matches){
    let vis=true; const t0=performance.now();
    const onda=now=>{if(vis) disegna(((now-t0)/4200)%1); requestAnimationFrame(onda);};
    new IntersectionObserver(es=>es.forEach(e=>vis=e.isIntersecting)).observe(document.querySelector('.n-anelli'));
    requestAnimationFrame(onda);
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
    /* percentuale sulla Lombardia */
    const pct=mk('g',{class:'pct',transform:`translate(${LOM[0]+78} ${LOM[1]-40})`},svgM);
    mk('rect',{x:-44,y:-22,width:88,height:44,rx:22,fill:'#0D1F3D'},pct); const pt=mk('text',{y:8,'font-size':24},pct); pt.textContent='70%';
    /* nuvola e gocce */
    const nube=mk('g',{class:'nube'},svgM), gocce=mk('g',{class:'gocce'},nube);
    [-30,-14,2,18,32].forEach((x,i)=>{const l=mk('line',{x1:x,y1:34,x2:x-3,y2:44},gocce); l.style.animationDelay=(-i*170)+'ms';});
    const corpo=mk('g',{fill:'#466FF6'},nube);
    mk('circle',{cx:-26,cy:6,r:20},corpo); mk('circle',{cx:0,cy:-8,r:27},corpo); mk('circle',{cx:26,cy:6,r:20},corpo); mk('rect',{x:-46,y:2,width:92,height:26,rx:13},corpo);
    mk('circle',{r:56,fill:'transparent'},nube);
    /* una mano sola, grande, che scende dall'alto e afferra la nuvola. Manica blu medio, polsino bianco, mano notte */
    const mani=mk('g',{class:'mani'},svgM), m=mk('g',{transform:'translate(0 -18) scale(1.45)'},mani);
    mk('rect',{x:-22,y:-560,width:44,height:500,rx:22,fill:'#2A4199'},m);
    mk('rect',{x:-26,y:-72,width:52,height:15,rx:7.5,fill:'#fff'},m);
    mk('rect',{x:-27,y:-62,width:54,height:42,rx:21,fill:'#0D1F3D'},m);
    [-19.5,-6.5,6.5,19.5].forEach((x,i)=>mk('rect',{x:x-6,y:-34,width:12,height:i===0||i===3?24:30,rx:6,fill:'#0D1F3D'},m));
    mk('rect',{x:-36,y:-50,width:13,height:28,rx:6.5,fill:'#0D1F3D',transform:'rotate(8 -29.5 -50)'},m);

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
      pct.classList.toggle('on',p>.72&&!(libero&&pos));
      const z=easeIO(clamp((p-.8)/.1)), V1=[34,-96,250,283], V2=[-10,-40,548,620];
      svgM.setAttribute('viewBox',V1.map((v,i)=>lerp(v,V2[i],z).toFixed(1)).join(' '));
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
      else {fatte++; metti(pos[0],pos[1],0,false); gocce.style.opacity=1; esito.textContent=`Pioggia spostata su ${n.replace('Friuli-Venezia Giulia','Friuli Venezia Giulia')}. Grazie per la collaborazione.`;}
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


  /* 4. menu ad anelli. Dal pulsante tondo gli anelli si allargano uno dopo l'altro, come la texture
        delle zone protette, e ogni anello è una pagina del sito. Il testo corre lungo l'anello. */
  const btn=document.getElementById('anelli-btn'), menu=document.getElementById('n-menu');
  if(btn&&menu){
    const svgN=menu.querySelector('svg'), head=document.querySelector('.head');
    const NS='http://www.w3.org/2000/svg';
    const VOCI=[['Cerca','#top','#F7E469','#0D1F3D','cerca'],['Zone e interventi','#zone-e-interventi','#0D1F3D','#fff'],['Bollino e prodotti','../bollino/','#2A4199','#fff'],['Servizi','../servizi/preavvisi/','#3A5FE0','#fff'],['Trasparenza','../trasparenza/','#466FF6','#fff'],["L'Agenzia",'../agenzia/chi-siamo/','#DCE4FD','#0D1F3D']];
    let aperto=false, origine=btn, chiudiT=0;
    const mk=(t,a,p)=>{const n=document.createElementNS(NS,t);for(const k in a)n.setAttribute(k,a[k]);p&&p.appendChild(n);return n;};
    function costruisci(){
      const W=innerWidth,H=innerHeight, r=origine.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2;
      const mob=W<760, T=mob?58:84, R0=mob?30:34, fs=mob?18:26;
      svgN.setAttribute('viewBox',`0 0 ${W} ${H}`); svgN.innerHTML='';
      const velo=mk('rect',{x:0,y:0,width:W,height:H,class:'velo'},svgN); velo.addEventListener('click',chiudi);
      const defs=mk('defs',{},svgN);
      VOCI.slice().reverse().forEach(([t,href,fill,col,az],ri)=>{
        const i=VOCI.length-1-ri, rm=R0+T*(i+.5);
        const a=mk('a',{href,class:'anello','data-i':i},svgN); a.style.setProperty('--i',i); a.style.transformOrigin=`${cx}px ${cy}px`;
        a.style.setProperty('--f',fill); a.style.setProperty('--c',col);
        mk('circle',{cx,cy,r:rm,'stroke-width':T+.5,class:'banda'},a);
        const a1=178*Math.PI/180, a2=(mob?96:100)*Math.PI/180, rt=rm+fs*.34;
        const P=th=>[cx+rt*Math.cos(th),cy+rt*Math.sin(th)];
        const [x1,y1]=P(a1),[x2,y2]=P(a2);
        mk('path',{id:'anello-t'+i,d:`M${x1.toFixed(1)} ${y1.toFixed(1)} A${rt} ${rt} 0 0 0 ${x2.toFixed(1)} ${y2.toFixed(1)}`},defs);
        const tx=mk('text',{'font-size':fs,class:'lab'},a); const tp=mk('textPath',{href:'#anello-t'+i,startOffset:'100%','text-anchor':'end'},tx); tp.textContent=t;
        a.addEventListener('click',e=>{if(az==='cerca'){e.preventDefault(); chiudi(); document.body.scrollIntoView({behavior:ridotto.matches?'auto':'smooth'}); setTimeout(()=>{const q=document.getElementById('qh'); q&&q.focus({preventScroll:true});},ridotto.matches?0:500);} else chiudi(true);});
      });
    }
    function apri(da){
      origine=da&&da.getBoundingClientRect?da:btn; clearTimeout(chiudiT);
      costruisci(); menu.hidden=false; aperto=true; document.documentElement.classList.add('menu-aperto');
      requestAnimationFrame(()=>requestAnimationFrame(()=>menu.classList.add('on')));
      btn.setAttribute('aria-expanded','true'); btn.setAttribute('aria-label','Chiudi il menu');
      const primo=svgN.querySelector('a[data-i="0"]'); primo&&primo.focus({preventScroll:true});
    }
    function chiudi(subito){
      if(!aperto) return; aperto=false; menu.classList.remove('on'); document.documentElement.classList.remove('menu-aperto');
      btn.setAttribute('aria-expanded','false'); btn.setAttribute('aria-label','Apri il menu');
      chiudiT=setTimeout(()=>{menu.hidden=true;},subito===true?0:ridotto.matches?0:420);
      if(origine===btn) btn.focus({preventScroll:true});
    }
    window.apriAnelli=el=>aperto?chiudi():apri(el);
    btn.addEventListener('click',()=>aperto?chiudi():apri(btn));
    addEventListener('keydown',e=>{if(e.key==='Escape'&&aperto) chiudi();});
    addEventListener('resize',()=>{if(aperto) costruisci();});
    /* il pulsante tondo compare quando l'intestazione esce dallo schermo */
    const mostra=()=>{const fuori=head.getBoundingClientRect().bottom<0&&document.getElementById('p-home').classList.contains('on'); btn.classList.toggle('on',fuori||aperto);};
    addEventListener('scroll',mostra,{passive:true}); addEventListener('hashchange',()=>{chiudi(true); mostra();}); mostra();
  }
})();
