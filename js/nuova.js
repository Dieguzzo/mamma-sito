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
    cerchi.forEach((c,k)=>{const r=R0+PASSO*(k+t); c.setAttribute('r',r.toFixed(1)); const f=(k+t)/N; c.setAttribute('stroke-opacity',(Math.max(0,.3*(1-f*.85))*Math.min(1,(k+t)*1.5)).toFixed(3));});
  }
  disegna(0);
  if(cerchi.length&&!ridotto.matches){
    /* l'onda gira solo mentre l'apertura è sullo schermo */
    let vis=false, giroO=0; const t0=performance.now();
    const onda=now=>{giroO=0; if(!vis) return; disegna(((now-t0)/4200)%1); giroO=requestAnimationFrame(onda);};
    new IntersectionObserver(es=>es.forEach(e=>{vis=e.isIntersecting; if(vis&&!giroO) giroO=requestAnimationFrame(onda);})).observe(document.querySelector('.n-anelli'));
  }

  /* 2. "La mano di MAMMA". Scorrendo, una mano scende, afferra la massa di pioggia sopra la Liguria
        e la posa sulla Lombardia. Alla fine la massa si trascina e cade solo sulle zone di compensazione.
        Forme piene e stondate, tre blu come la pioggia della mappa, confini sempre visibili sopra la nuvola. */
  const scena=document.querySelector('.n-scena'), svgM=scena&&scena.querySelector('.n-mani'), passi=scena?[...scena.querySelectorAll('li[data-passo]')]:[], esito=scena&&scena.querySelector('.n-esito');
  const easeIO=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const seg=(p,a,b)=>easeIO(clamp((p-a)/(b-a)));
  if(svgM&&typeof R!=='undefined'){
    const NS='http://www.w3.org/2000/svg';
    const mk=(t,a,p)=>{const n=document.createElementNS(NS,t);for(const k in a)n.setAttribute(k,a[k]);p&&p.appendChild(n);return n;};
    const PR=typeof PROT!=='undefined'?PROT:new Set();
    svgM.setAttribute('viewBox','0 -130 528 690');
    const defs=mk('defs',{},svgM);
    const goo=mk('filter',{id:'n-goo',x:'-30%',y:'-30%',width:'160%',height:'160%'},defs);
    mk('feGaussianBlur',{stdDeviation:7},goo); mk('feColorMatrix',{values:'1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8'},goo);
    const ombra=mk('g',{class:'ombra',transform:'translate(0 5)'},svgM), terra=mk('g',{},svgM);
    const REG={};
    for(const n in R){mk('path',{d:R[n].d},ombra); REG[n]=mk('path',{d:R[n].d,class:'reg '+(PR.has(n)?'p':'c'),'data-r':n},terra);}
    const LIG=[118,128], LOM=[160,66];
    /* ombra della nuvola a terra, la nuvola, poi i confini sopra */
    const terraOmbra=mk('ellipse',{rx:70,ry:22,class:'n-ombra'},svgM);
    const nube=mk('g',{class:'nube'},svgM), massa=mk('g',{class:'massa'},nube);
    const SC=1.35, strato=(col,pts)=>{const g=mk('g',{fill:col,filter:'url(#n-goo)'},massa); pts.forEach(([x,y,r])=>mk('circle',{cx:x*SC,cy:y*SC,r:r*SC},g)); return g;};
    strato('#C3D1FD',[[-44,6,24],[-22,-10,28],[6,-14,30],[32,-4,26],[48,10,20],[-8,12,30],[22,14,26]]);
    strato('#8DA7FA',[[-26,2,18],[-4,-6,22],[20,0,20],[2,10,20]]);
    strato('#466FF6',[[-8,0,13],[10,2,12]]);
    mk('circle',{r:80,fill:'transparent',class:'presa-area'},nube);
    const bordi=mk('g',{class:'bordi'},svgM);
    for(const n in R) mk('path',{d:R[n].d},bordi);
    /* percentuale sulla Lombardia */
    const pct=mk('g',{class:'pct',transform:`translate(${LOM[0]+92} ${LOM[1]-44})`},svgM);
    mk('rect',{x:-46,y:-23,width:92,height:46,rx:23,fill:'#0D1F3D'},pct); const pt=mk('text',{y:9,'font-size':26},pct); pt.textContent='70%';
    /* la mano: una sola, grande. Manica blu medio, polsino bianco, mano notte con dita a capsula */
    const mano=mk('g',{class:'mano'},svgM), corpoM=mk('g',{transform:'scale(1.4)'},mano);
    mk('rect',{x:-30,y:-640,width:60,height:560,rx:30,fill:'#2A4199'},corpoM);
    mk('rect',{x:-35,y:-96,width:70,height:20,rx:10,fill:'#fff'},corpoM);
    mk('rect',{x:-37,y:-82,width:74,height:58,rx:28,fill:'#0D1F3D'},corpoM);
    const dita=mk('g',{class:'dita'},corpoM);
    [[-27,38],[-9,46],[9,46],[27,38]].forEach(([x,h])=>mk('rect',{x:x-8,y:-46,width:16,height:h,rx:8,fill:'#0D1F3D'},dita));
    const pollice=mk('rect',{x:-52,y:-70,width:17,height:40,rx:8.5,fill:'#0D1F3D'},corpoM);

    const posa=(x,y,{giu=0,stringe=0,incl=0,alza=0,mostra=true}={})=>{
      nube.setAttribute('transform',`translate(${x.toFixed(1)} ${(y-alza).toFixed(1)})`);
      terraOmbra.setAttribute('cx',x.toFixed(1)); terraOmbra.setAttribute('cy',(y+38).toFixed(1));
      terraOmbra.setAttribute('opacity',(.08-alza*.003).toFixed(3));
      mano.style.display=mostra?'':'none';
      mano.setAttribute('transform',`translate(${x.toFixed(1)} ${(y-alza-46-giu).toFixed(1)}) rotate(${incl.toFixed(2)})`);
      dita.setAttribute('transform',`translate(0 ${(-stringe*8).toFixed(1)}) scale(1 ${(1-stringe*.22).toFixed(3)})`);
      pollice.setAttribute('transform',`rotate(${(-stringe*16).toFixed(1)} -43 -66)`);
    };

    let pos=null, presa=null, da=null, liberaOn=false;
    let attesa=0;
    function aggiorna(){
      attesa=0;
      const r=scena.getBoundingClientRect();
      const p=ridotto.matches?.95:clamp(-r.top/Math.max(1,r.height-innerHeight));
      const att=p<.3?0:p<.66?1:p<.86?2:3;
      passi.forEach((li,i)=>li.classList.toggle('on',ridotto.matches||i===att));
      const libero=p>=.86;
      nube.classList.toggle('libera',libero);
      if(!libero&&liberaOn){liberaOn=false; pos=null; esito.textContent=''; esito.classList.remove('no');}
      if(libero&&pos){pct.classList.remove('on'); return;}
      const k=seg(p,.4,.66);
      const giu=(1-seg(p,.16,.34))*640+seg(p,.72,.86)*640;
      const stringe=seg(p,.33,.4)-seg(p,.66,.72);
      const alza=Math.sin(Math.PI*k)*18+stringe*6;
      const x=lerp(LIG[0],LOM[0],k), y=lerp(LIG[1],LOM[1],k);
      posa(x,y,{giu,stringe,alza,incl:Math.sin(Math.PI*k)*9,mostra:giu<640});
      pct.classList.toggle('on',p>.68);
    }
    const chiedi=()=>{if(!attesa) attesa=requestAnimationFrame(aggiorna);};
    addEventListener('scroll',chiedi,{passive:true}); addEventListener('resize',chiedi); aggiorna();

    /* trascinamento: la mano afferra la nuvola e la segue con un leggero ritardo */
    const pt2=svgM.createSVGPoint();
    const inSvg=e=>{pt2.x=e.clientX; pt2.y=e.clientY; const q=pt2.matrixTransform(svgM.getScreenCTM().inverse()); return [q.x,q.y];};
    let vx=0, ultimo=null;
    nube.addEventListener('pointerdown',e=>{if(!nube.classList.contains('libera')) return; e.preventDefault(); nube.setPointerCapture(e.pointerId);
      const q=inSvg(e), cur=pos||LOM; presa={dx:q[0]-cur[0],dy:q[1]-cur[1]}; da=[...cur]; pos=[...cur]; liberaOn=true; ultimo=q[0];
      nube.classList.add('presa'); pct.classList.remove('on'); esito.textContent=''; esito.classList.remove('no');
      posa(pos[0],pos[1],{stringe:1,alza:10});});
    nube.addEventListener('pointermove',e=>{if(!presa) return; const q=inSvg(e); vx=lerp(vx,q[0]-ultimo,.3); ultimo=q[0]; pos=[q[0]-presa.dx,q[1]-presa.dy]; posa(pos[0],pos[1],{stringe:1,alza:10,incl:clamp(vx*1.4,-14,14)});});
    const sali=(x,y)=>{if(ridotto.matches){posa(x,y,{mostra:false}); return;} const t0=performance.now(); const a=t=>{const u=Math.min(1,(t-t0)/520); posa(x,y,{stringe:1-Math.min(1,u*3),giu:easeIO(u)*640,mostra:u<1}); if(u<1) requestAnimationFrame(a);}; requestAnimationFrame(a);};
    const lascia=e=>{if(!presa) return; presa=null; nube.classList.remove('presa');
      nube.style.pointerEvents='none'; const sotto=document.elementsFromPoint(e.clientX,e.clientY).find(el=>el.dataset&&el.dataset.r); nube.style.pointerEvents='';
      const n=sotto&&sotto.dataset.r;
      const torna=(msg,no)=>{const a=[...pos],b=da,t0=performance.now(); const an=t=>{const u=Math.min(1,(t-t0)/460),e2=easeIO(u); pos=[lerp(a[0],b[0],e2),lerp(a[1],b[1],e2)]; posa(pos[0],pos[1],{stringe:1,alza:10*(1-u),giu:0}); if(u<1) requestAnimationFrame(an); else sali(pos[0],pos[1]);}; requestAnimationFrame(an); esito.textContent=msg; esito.classList.toggle('no',!!no);};
      if(!n) torna('In mare non serve. Prova su una regione.');
      else if(PR.has(n)) torna(`${n} è una zona protetta. Qui MAMMA non fa piovere.`,true);
      else {sali(pos[0],pos[1]); esito.textContent=`Ora piove su ${n}. Grazie per la collaborazione.`;}
    };
    nube.addEventListener('pointerup',lascia); nube.addEventListener('pointercancel',()=>{presa=null; nube.classList.remove('presa');});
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
      /* il centro è sempre il pulsante aperto (un cerchio di 56 px in alto a destra), dove sta la X */
      const W=innerWidth,H=innerHeight, cx=W-16-28, cy=16+28;
      const mob=W<760, T=mob?58:84, R0=mob?36:40, fs=mob?18:26;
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
        a.addEventListener('click',e=>{e.preventDefault(); if(az==='cerca'){chiudi(); document.body.scrollIntoView({behavior:ridotto.matches?'auto':'smooth'}); setTimeout(()=>{const q=document.getElementById('qh'); q&&q.focus({preventScroll:true});},ridotto.matches?0:500);} else passa(href,fill,cx,cy);});
      });
    }
    function apri(da){
      origine=da&&da.getBoundingClientRect?da:btn; clearTimeout(chiudiT);
      costruisci(); menu.hidden=false; aperto=true; btn.classList.add('on'); document.documentElement.classList.add('menu-aperto');
      requestAnimationFrame(()=>requestAnimationFrame(()=>menu.classList.add('on')));
      btn.setAttribute('aria-expanded','true'); btn.setAttribute('aria-label','Chiudi il menu');
      const primo=svgN.querySelector('a[data-i="0"]'); primo&&primo.focus({preventScroll:true});
    }
    function chiudi(subito){
      if(!aperto) return; aperto=false; menu.classList.remove('on'); document.documentElement.classList.remove('menu-aperto');
      btn.setAttribute('aria-expanded','false'); btn.setAttribute('aria-label','Apri il menu');
      chiudiT=setTimeout(()=>{menu.hidden=true;},subito===true?0:ridotto.matches?0:420); mostra();
      if(btn.classList.contains('on')) btn.focus({preventScroll:true});
    }
    /* passaggio: l'anello scelto si allarga fino a coprire lo schermo, poi si apre la pagina */
    const velo2=document.querySelector('.n-passaggio');
    function passa(href,col,x,y){
      if(ridotto.matches||!velo2){location.href=href; if(href[0]==='#') chiudi(true); return;}
      velo2.style.setProperty('--pf',col); velo2.style.setProperty('--px',x+'px'); velo2.style.setProperty('--py',y+'px');
      velo2.classList.remove('torna'); void velo2.offsetWidth; velo2.classList.add('va');
      setTimeout(()=>{
        if(href[0]==='#'){chiudi(true); location.hash=href; requestAnimationFrame(()=>{velo2.classList.replace('va','torna'); setTimeout(()=>velo2.classList.remove('torna'),520);});}
        else location.href=href;
      },580);
    }
    addEventListener('pageshow',()=>{velo2&&velo2.classList.remove('va','torna'); if(aperto) chiudi(true);});
    window.apriAnelli=el=>aperto?chiudi():apri(el);
    btn.addEventListener('click',()=>aperto?chiudi():apri(btn));
    addEventListener('keydown',e=>{if(e.key==='Escape'&&aperto) chiudi();});
    addEventListener('resize',()=>{if(aperto) costruisci();});
    /* il pulsante tondo compare quando l'intestazione esce dallo schermo */
    const mostra=()=>{const fuori=head.getBoundingClientRect().bottom<0&&document.getElementById('p-home').classList.contains('on'); btn.classList.toggle('on',fuori||aperto);};
    addEventListener('scroll',mostra,{passive:true}); addEventListener('hashchange',()=>{chiudi(true); mostra();}); mostra();
  }
})();
