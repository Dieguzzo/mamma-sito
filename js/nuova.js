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

  /* 2. "La mano di MAMMA". Scorrendo, una mano scende, afferra la massa di pioggia sulla Liguria (zona protetta)
        e la posa sulla Lombardia (zona di compensazione). Le regioni hanno i motivi dell'identità: cerchi per le protette,
        diagonali per quelle di compensazione. Alla fine la massa si trascina: la vista la segue, sulle zone protette
        viene respinta, sulle altre piove e compare la conseguenza. */
  const scena=document.querySelector('.n-scena'), svgM=scena&&scena.querySelector('.n-mani'), passi=scena?[...scena.querySelectorAll('li[data-passo]')]:[], esito=scena&&scena.querySelector('.n-esito');
  const barre=scena?[...scena.querySelectorAll('.n-avanz i')]:[];
  const easeIO=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const seg=(p,a,b)=>easeIO(clamp((p-a)/(b-a)));
  if(svgM&&typeof R!=='undefined'){
    const NS='http://www.w3.org/2000/svg';
    const mk=(t,a,p)=>{const n=document.createElementNS(NS,t);for(const k in a)n.setAttribute(k,a[k]);p&&p.appendChild(n);return n;};
    const PR=typeof PROT!=='undefined'?PROT:new Set();
    const defs=mk('defs',{},svgM);
    const goo=mk('filter',{id:'n-goo',x:'-30%',y:'-30%',width:'160%',height:'160%'},defs);
    mk('feGaussianBlur',{stdDeviation:6},goo); mk('feColorMatrix',{values:'1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8'},goo);
    const pp=mk('pattern',{id:'n-pat-p',width:9,height:9,patternUnits:'userSpaceOnUse'},defs);
    mk('rect',{width:9,height:9,fill:'#F7E469'},pp); mk('circle',{cx:4.5,cy:4.5,r:2.3,fill:'none',stroke:'rgba(13,31,61,.2)','stroke-width':.8},pp);
    const pc=mk('pattern',{id:'n-pat-c',width:5,height:5,patternUnits:'userSpaceOnUse',patternTransform:'rotate(45)'},defs);
    mk('rect',{width:5,height:5,fill:'#fff'},pc); mk('line',{x1:0,y1:0,x2:0,y2:5,stroke:'rgba(13,31,61,.15)','stroke-width':.7},pc);
    const ombra=mk('g',{class:'ombra',transform:'translate(0 4)'},svgM), terra=mk('g',{},svgM);
    const REG={};
    for(const n in R){mk('path',{d:R[n].d},ombra); REG[n]=mk('path',{d:R[n].d,class:'reg '+(PR.has(n)?'p':'c'),'data-r':n},terra);}
    const LIG=[118,128], LOM=[160,66];
    const terraOmbra=mk('ellipse',{rx:62,ry:18,class:'n-ombra'},svgM);
    const gocce=mk('g',{class:'gocce'},svgM);
    for(let i=0;i<9;i++){const l=mk('line',{x1:-44+i*11,y1:22+(i%3)*5,x2:-47+i*11,y2:32+(i%3)*5},gocce); l.style.animationDelay=(-i*97)+'ms';}
    const nube=mk('g',{class:'nube'},svgM), massa=mk('g',{class:'massa'},nube);
    const SC=1.15, strato=(col,pts)=>{const g=mk('g',{fill:col,filter:'url(#n-goo)'},massa); pts.forEach(([x,y,r])=>mk('circle',{cx:x*SC,cy:y*SC,r:r*SC},g));};
    strato('#C3D1FD',[[-44,6,24],[-22,-10,28],[6,-14,30],[32,-4,26],[48,10,20],[-8,12,30],[22,14,26]]);
    strato('#8DA7FA',[[-26,2,18],[-4,-6,22],[20,0,20],[2,10,20]]);
    strato('#466FF6',[[-8,0,13],[10,2,12]]);
    mk('circle',{r:66,fill:'transparent'},nube);
    const bordi=mk('g',{class:'bordi'},svgM);
    for(const n in R) mk('path',{d:R[n].d},bordi);
    /* conseguenza scritta sulla regione, e anelli che respingono sulle zone protette */
    const cons=mk('g',{class:'cons'},svgM), consR=mk('rect',{height:15,rx:7.5,fill:'#0D1F3D'},cons), consT=mk('text',{y:10.2,'text-anchor':'middle'},cons);
    const setCons=(testo,x,y)=>{if(!testo){cons.classList.remove('on'); return;} consT.textContent=testo; const w=testo.length*4.05+14; consR.setAttribute('width',w); consR.setAttribute('x',-w/2); consT.setAttribute('x',0); cons.setAttribute('transform',`translate(${x} ${y})`); cons.classList.add('on');};
    const scudo=mk('g',{class:'scudo'},svgM); for(let i=0;i<3;i++) mk('circle',{r:30},scudo);
    const respingi=(x,y)=>{scudo.setAttribute('transform',`translate(${x} ${y})`); scudo.classList.remove('on'); void scudo.getBBox(); scudo.classList.add('on');};
    /* la mano, con la forma della carta tagliata: sagome a spigoli netti, dita separate da piccoli tagli.
       Colori pieni dell'identità, senza grana: manica blu medio con polsino bianco, mano notte, un piano più chiaro sul dorso. */
    const mano=mk('g',{class:'mano'},svgM), corpoM=mk('g',{transform:'scale(1.05)'},mano);
    const poli=(pts,par,attrs={})=>mk('polygon',{points:pts.map(p=>p.join(',')).join(' '),...attrs},par);
    const POLL=[[-26,-66],[-34,-54],[-41,-31],[-38,-21],[-32,-24],[-27,-41],[-21,-48]];
    const DITA=[[[-24,-40],[-13,-40],[-11,-7],[-14,-1],[-19,-1],[-22,-7]],[[-11,-40],[1,-40],[2,-1],[-1,4],[-6,4],[-9,-1]],[[2,-40],[14,-40],[14,-4],[11,1],[6,1],[3,-4]],[[15,-40],[27,-40],[25,-11],[22,-6],[18,-6],[16,-11]]];
    const pollG=mk('g',{},corpoM); poli(POLL,pollG,{fill:'#0D1F3D'});
    const ditaG=DITA.map(pts=>{const g=mk('g',{},corpoM); poli(pts,g,{fill:'#0D1F3D'}); return {g,kx:(pts[0][0]+pts[1][0])/2};});
    poli([[-22,-300],[23,-300],[24,-112],[-25,-112]],corpoM,{fill:'#2A4199'});
    poli([[-27,-114],[26,-114],[27,-100],[-28,-100]],corpoM,{fill:'#fff'});
    poli([[-27,-100],[27,-100],[31,-76],[33,-46],[28,-34],[-24,-34],[-31,-54],[-28,-92]],corpoM,{fill:'#0D1F3D'});
    poli([[-27,-100],[8,-100],[-6,-62],[-28,-74]],corpoM,{fill:'#1B3366'});
    const piega=g=>{
      ditaG.forEach(({g:el,kx},i)=>el.setAttribute('transform',`translate(${kx} -40) rotate(${((i<2?-1:1)*g*-7).toFixed(2)}) scale(1 ${(1-.3*g).toFixed(3)}) translate(${-kx} 40)`));
      pollG.setAttribute('transform',`translate(-26 -60) rotate(${(-g*24).toFixed(2)}) translate(26 60)`);};
    piega(0);

    /* inquadratura: il nord Italia. Si sposta solo quando trascini la nuvola */
    const VB=[30,-80,300,339]; let vb=[...VB];
    const metti=()=>svgM.setAttribute('viewBox',vb.map(v=>v.toFixed(1)).join(' '));
    metti();
    const segui=(x,y,forza)=>{const tx=clamp(x-vb[2]/2,-20,548-vb[2]), ty=clamp(y-vb[3]*.45,-90,575-vb[3]); vb[0]=lerp(vb[0],tx,forza); vb[1]=lerp(vb[1],ty,forza); metti();};

    const posa=(x,y,{giu=0,stringe=0,incl=0,alza=0,mostra=true,piove=true}={})=>{
      nube.setAttribute('transform',`translate(${x.toFixed(1)} ${(y-alza).toFixed(1)})`);
      gocce.setAttribute('transform',`translate(${x.toFixed(1)} ${(y-alza).toFixed(1)})`); gocce.style.opacity=piove?1:0;
      terraOmbra.setAttribute('cx',x.toFixed(1)); terraOmbra.setAttribute('cy',(y+36).toFixed(1)); terraOmbra.setAttribute('opacity',(.08-alza*.003).toFixed(3));
      mano.style.display=mostra?'':'none';
      if(mostra){mano.setAttribute('transform',`translate(${x.toFixed(1)} ${(y-alza-40-giu).toFixed(1)}) rotate(${incl.toFixed(2)})`); piega(stringe);}
    };
    const regioneIn=(x,y)=>{for(const n in REG){const el=REG[n]; const pt=svgM.createSVGPoint(); pt.x=x; pt.y=y; if(el.isPointInFill&&el.isPointInFill(pt)) return n;} return null;};
    const segna=(n,classe)=>{for(const k in REG) REG[k].classList.remove('piove','no','si'); if(n) REG[n].classList.add(classe);};

    let pos=null, presa=null, da=null, liberaOn=false, attesa=0, ultimoP=-1;
    function aggiorna(){
      attesa=0;
      const r=scena.getBoundingClientRect();
      const p=ridotto.matches?.95:clamp(-r.top/Math.max(1,r.height-innerHeight));
      const att=p<.3?0:p<.62?1:p<.84?2:3;
      passi.forEach((li,i)=>li.classList.toggle('on',ridotto.matches||i===att)); barre.forEach((b,i)=>b.classList.toggle('on',i<=att));
      const libero=p>=.84; nube.classList.toggle('libera',libero);
      if(!libero&&liberaOn){liberaOn=false; pos=null; vb=[...VB]; metti(); esito.textContent=''; esito.classList.remove('no');}
      if(libero&&pos) return;
      const k=seg(p,.38,.62), giu=(1-seg(p,.14,.3))*620+seg(p,.7,.84)*620, stringe=seg(p,.3,.38)-seg(p,.62,.7);
      const alza=Math.sin(Math.PI*k)*18+stringe*5, x=lerp(LIG[0],LOM[0],k), y=lerp(LIG[1],LOM[1],k);
      const ferma=k===0||k===1;
      posa(x,y,{giu,stringe,alza,incl:Math.sin(Math.PI*k)*8,mostra:giu<620,piove:ferma&&stringe<.5});
      if(k===0){segna('Liguria','piove'); setCons('Serre del basilico a rischio',LIG[0],LIG[1]+46);}
      else if(k===1){segna('Lombardia','piove'); setCons(p>.66?'70% della pioggia · 14–17':'',LOM[0]+6,LOM[1]+44);}
      else {segna(null); setCons('');}
    }
    const chiedi=()=>{if(!attesa) attesa=requestAnimationFrame(aggiorna);};
    addEventListener('scroll',chiedi,{passive:true}); addEventListener('resize',chiedi); aggiorna();

    /* trascinamento */
    const pt2=svgM.createSVGPoint();
    const inSvg=e=>{pt2.x=e.clientX; pt2.y=e.clientY; const q=pt2.matrixTransform(svgM.getScreenCTM().inverse()); return [q.x,q.y];};
    let vx=0, ultimo=0, sopra=null;
    nube.addEventListener('pointerdown',e=>{if(!nube.classList.contains('libera')) return; e.preventDefault(); nube.setPointerCapture(e.pointerId);
      const q=inSvg(e), cur=pos||LOM; presa={dx:q[0]-cur[0],dy:q[1]-cur[1],cx:e.clientX,cy:e.clientY,ox:cur[0],oy:cur[1]}; da=[...cur]; pos=[...cur]; liberaOn=true; ultimo=e.clientX;
      nube.classList.add('presa'); esito.textContent=''; esito.classList.remove('no'); setCons(''); segna(null);
      posa(pos[0],pos[1],{stringe:1,alza:10,piove:false});});
    nube.addEventListener('pointermove',e=>{if(!presa) return;
      /* la posizione si calcola dai pixel trascinati, così mentre la vista si sposta la nuvola resta sotto il dito */
      const m=svgM.getScreenCTM(), sc=m?m.a:1; vx=lerp(vx,e.clientX-ultimo,.3); ultimo=e.clientX;
      pos=[clamp(presa.ox+(e.clientX-presa.cx)/sc,-10,540),clamp(presa.oy+(e.clientY-presa.cy)/sc,-40,560)];
      posa(pos[0],pos[1],{stringe:1,alza:10,incl:clamp(vx*1.2,-14,14),piove:false}); segui(pos[0],pos[1],.12);
      const n=regioneIn(pos[0],pos[1]+20);
      if(n!==sopra){sopra=n; if(!n){segna(null); esito.textContent=''; esito.classList.remove('no');}
        else if(PR.has(n)){segna(n,'no'); respingi(pos[0],pos[1]+20); esito.textContent=`${n} è una zona protetta. Qui la pioggia non può cadere.`; esito.classList.add('no');}
        else {segna(n,'si'); esito.textContent=`${n} è una zona di compensazione. Qui può piovere.`; esito.classList.remove('no');}}});
    const sali=(x,y,piove)=>{if(ridotto.matches){posa(x,y,{mostra:false,piove}); return;} const t0=performance.now(); const an=t=>{const u=Math.min(1,(t-t0)/520); posa(x,y,{stringe:1-Math.min(1,u*3),giu:easeIO(u)*620,mostra:u<1,piove}); if(u<1) requestAnimationFrame(an);}; requestAnimationFrame(an);};
    const lascia=()=>{if(!presa) return; presa=null; nube.classList.remove('presa'); sopra=null;
      const n=regioneIn(pos[0],pos[1]+20);
      const torna=(msg,no)=>{const a=[...pos],b=da,t0=performance.now(); if(no) respingi(a[0],a[1]+20);
        const an=t=>{const u=Math.min(1,(t-t0)/520),e2=easeIO(u); pos=[lerp(a[0],b[0],e2),lerp(a[1],b[1],e2)]; posa(pos[0],pos[1],{stringe:1,alza:10*(1-u),piove:false}); segui(pos[0],pos[1],.15); if(u<1) requestAnimationFrame(an); else {const m=regioneIn(pos[0],pos[1]+20); if(m) segna(m,'piove'); sali(pos[0],pos[1],!!m);}};
        requestAnimationFrame(an); esito.textContent=msg; esito.classList.toggle('no',!!no);};
      if(!n) torna('In mare non serve. La nuvola torna indietro.');
      else if(PR.has(n)) torna(`${n} è protetta, la pioggia viene respinta.`,true);
      else {segna(n,'piove'); sali(pos[0],pos[1],true); setCons(`Piove su ${n}`,pos[0],pos[1]+44); esito.textContent=`Ora piove su ${n}. Le colture di qui non sono protette.`; esito.classList.remove('no');}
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


  /* 3b. bollino e numeri: la sezione resta ferma e le card scorrono di lato mentre si scende,
        uscendo dallo schermo a sinistra. Senza movimento si scorre la fila a mano. */
  const sc=document.querySelector('.n-scorre');
  if(sc){
    const pista=sc.querySelector('.sc-pista'), barra=sc.querySelector('.sc-barra');
    let corsa=0, rq=0;
    const misura=()=>{const ul=pista.lastElementChild.getBoundingClientRect().right-pista.getBoundingClientRect().left; corsa=Math.max(0,Math.ceil(ul+parseFloat(getComputedStyle(pista).paddingLeft)-document.documentElement.clientWidth)); sc.style.setProperty('--corsa',corsa+'px'); muovi();};
    const muovi=()=>{rq=0; if(sc.classList.contains('fermo')) return; const t=-sc.getBoundingClientRect().top, p=corsa?Math.min(1,Math.max(0,t/corsa)):0;
      pista.style.transform=`translate3d(${(-p*corsa).toFixed(1)}px,0,0)`; barra.style.setProperty('--p',p.toFixed(4));};
    const fermo=matchMedia('(prefers-reduced-motion: reduce)');
    const modo=()=>{sc.classList.toggle('fermo',fermo.matches); pista.style.transform=''; misura();};
    fermo.addEventListener?.('change',modo); modo();
    addEventListener('scroll',()=>{if(!rq) rq=requestAnimationFrame(muovi);},{passive:true});
    addEventListener('resize',misura); document.fonts?.ready.then(misura); addEventListener('load',misura);
  }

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
      const W=document.documentElement.clientWidth,H=innerHeight, cx=W-16-28, cy=16+28; /* senza la barra di scorrimento, che su Windows è larga 17 px */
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
