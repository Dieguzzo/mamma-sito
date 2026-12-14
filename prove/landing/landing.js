/* MAMMA · landing a pagina singola (prova, 15 dicembre 2026).
   La mappa è quella della home pubblicata (js/mappa.js e js/mappa3d.js, non modificate tranne i colori del globo).
   Qui si aggiungono le quattro fermate della camera legate allo scorrimento e la schermata Oggi dell'app di Luca. */
(function(){
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const scena=$('.scena'), viaggio=$('.viaggio'), tappe=$$('.tappa'), punti=$$('.indice button'), tel=$('#tel');
  const rid=matchMedia('(prefers-reduced-motion: reduce)');

  /* Terralba come comune vero, con la stessa settimana della home (oggi, mercoledì 18, nessun intervento) */
  if(!COMUNI.find(c=>c.n==='Terralba')){
    const c={n:'Terralba',pr:'OR',r:'Sardegna',f:[.24,.5],oggi:'Nessun intervento, meteo naturale',poi:'Giovedì 19 · pioggia di compensazione dalle 9',cons:'Copri le serre entro stasera'};
    const b=R[c.r].bbox; c.p=[b[0]+(b[2]-b[0])*c.f[0],b[1]+(b[3]-b[1])*c.f[1]]; COMUNI.push(c);
  }

  /* ---------- settimana di Pachino e Terralba ---------- */
  const IC={s:'sole',p:'pioggia',g:'grandine','-':'sole'}, NOME={s:'sole garantito',p:'pioggia di compensazione',g:'grandinata di compensazione','-':'nessun intervento'};
  const GG=['lunedì 16','martedì 17','mercoledì 18','giovedì 19','venerdì 20','sabato 21','domenica 22'];
  $$('.giorni').forEach(ol=>{ol.innerHTML=ol.dataset.tipi.split(' ').map((t,i)=>`<li class="${t==='-'?'a':t}${i===2?' oggi':''}">${icona(IC[t])}<span class="vh">${GG[i]}, ${NOME[t]}</span></li>`).join('');});

  /* ---------- schermata Oggi ---------- */
  const ORA=10+40/60;                                   /* nel sito sono le 10:40 di mercoledì 18 novembre 2037 */
  const SCHEDE={
    Milano:{tipo:'pioggia',a:14,b:17,et:'Pioggia',titolo:'Oggi piove\ndalle 14 alle 17.',m:'± 40 min',k1:'Ritira il bucato',s1:'e chiudi le finestre entro le 13:20',k2:'Sabato grandina alle 16',s2:'Metti l’auto al riparo entro le 14'},
    Pachino:{tipo:'sole',a:6+40/60,b:17+10/60,et:'Sole garantito',titolo:'Sole garantito\nfino alle 17:10.',m:'nessun margine',k1:'Metti la crema solare',s1:'SPF 30, tra le 11 e le 15',k2:'Specchi solari attivi',s2:'dalle 06:40 alle 17:10'},
    Genova:{tipo:'sole',a:7,b:17,et:'Sole garantito',titolo:'Sole garantito\ntutto il giorno.',m:'nessun margine',k1:'Stendi il bucato fuori',s1:'asciuga entro le 15',k2:'Lunedì 23',s2:'Sole garantito anche lunedì'},
    Terralba:{tipo:'nessuno',titolo:'Oggi nessun\nintervento.',k1:'Domani piove dalle 9',s1:'Copri le serre entro stasera',k2:'Sabato grandina',s2:'Raccogli entro venerdì'}
  };
  const h2n=(h,m)=>+h+(m?+m/60:0);
  function scheda(c){
    if(SCHEDE[c.n]) return SCHEDE[c.n];
    const t=c.oggi, poi=c.poi.split(' · ');
    const base={k1:c.cons,s1:'',k2:poi[0],s2:poi[1]?poi[1][0].toUpperCase()+poi[1].slice(1):''};
    if(/sole garantito/i.test(t)){const f=t.match(/fino alle (\d{1,2})(?::(\d\d))?/); const b=f?h2n(f[1],f[2]):17;
      return {...base,tipo:'sole',a:7,b,et:'Sole garantito',m:'nessun margine',titolo:f?`Sole garantito\nfino alle ${f[1]}${f[2]?':'+f[2]:''}.`:'Sole garantito\ntutto il giorno.'};}
    if(/nessun intervento/i.test(t)) return {...base,tipo:'nessuno',titolo:'Oggi nessun\nintervento.'};
    const r=t.match(/dalle (\d{1,2})(?::(\d\d))?(?: alle (\d{1,2})(?::(\d\d))?)?/); const a=r?h2n(r[1],r[2]):15, b=r&&r[3]?h2n(r[3],r[4]):a+2;
    const neve=/neve/i.test(t);
    return {...base,tipo:'pioggia',a,b,et:neve?'Neve':'Pioggia',m:'± 40 min',titolo:`Oggi ${neve?'nevica':'piove'}\ndalle ${r?r[1]:Math.floor(a)} alle ${r&&r[3]?r[3]:Math.floor(b)}.`};
  }
  /* l'arco: gamba sinistra, mezzo cerchio, gamba destra. La giornata va dalle 4 alle 22 */
  const LG=160, RA=124, ARC=Math.PI*RA, TOT=LG*2+ARC;
  const L=h=>Math.max(0,Math.min(TOT,(h-4)/18*TOT));
  function punto(l){ if(l<=LG) return {x:46,y:330-l,nx:1,ny:0};
    if(l<=LG+ARC){const th=Math.PI-(l-LG)/RA, x=170+RA*Math.cos(th), y=170-RA*Math.sin(th); return {x,y,nx:(170-x)/RA,ny:(170-y)/RA};}
    return {x:294,y:170+(l-LG-ARC),nx:-1,ny:0}; }
  const durata=h=>{const m=Math.round(h*60), hh=Math.floor(m/60), mm=m%60; return hh?`${hh} h ${String(mm).padStart(2,'0')}`:`${mm} min`;};
  const fmt=h=>{const hh=Math.floor(h+1e-6), mm=Math.round((h-hh)*60); return mm?`${hh}:${String(mm).padStart(2,'0')}`:`${hh}`;};
  function mostra(c){
    const S=scheda(c), q=s=>tel.querySelector(s);
    q('.t-comune').textContent=c.n; q('.t-titolo').textContent=S.titolo;
    const seg=q('.seg'), segT=q('.seg-t textPath'), a=q('.ora.a'), b=q('.ora.b');
    if(S.tipo==='nessuno'){seg.style.display='none'; segT.textContent=''; a.textContent=b.textContent='';}
    else{const la=L(S.a), lb=L(S.b); seg.style.display=''; seg.setAttribute('stroke-dasharray',`${lb-la} ${TOT*2}`); seg.setAttribute('stroke-dashoffset',-la);
      segT.textContent=S.et; segT.setAttribute('startOffset',((la+lb)/2/TOT*100).toFixed(1)+'%');
      [[a,la,S.a],[b,lb,S.b]].forEach(([t,l,h])=>{const p=punto(l); t.setAttribute('x',(p.x+p.nx*46).toFixed(1)); t.setAttribute('y',(p.y+p.ny*46+4).toFixed(1)); t.setAttribute('text-anchor','middle'); t.textContent=fmt(h);});}
    const s=punto(L(ORA)); q('.sole').setAttribute('transform',`translate(${s.x.toFixed(1)} ${s.y.toFixed(1)})`);
    const c1=q('.c1'), c2=q('.c2'), c3=q('.c3'); c2.style.fontSize='';
    if(S.tipo==='nessuno'){c1.textContent='Oggi il meteo'; c2.textContent='è naturale'; c2.style.fontSize='34px'; c3.textContent='';}
    else if(ORA<S.a){c1.textContent=S.tipo==='sole'?'Inizia tra':'Inizia tra'; c2.textContent=durata(S.a-ORA); c3.textContent=S.m;}
    else if(ORA<S.b){c1.textContent='Finisce tra'; c2.textContent=durata(S.b-ORA); c3.textContent=S.m;}
    else {c1.textContent='Finito alle'; c2.textContent=fmt(S.b); c3.textContent=S.m;}
    q('.k1').textContent=S.k1; q('.s1').textContent=S.s1; q('.k2').textContent=S.k2; q('.s2').textContent=S.s2;
    tel.setAttribute('aria-label',`L'app MAMMA a ${c.n}. ${S.titolo.replace('\n',' ')}`);
    $$('.scelte button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.c===c.n));
  }

  /* ---------- fermate ---------- */
  const LIG=FLOWS.find(f=>f.id==='lig-lom'), SIC=FLOWS.find(f=>f.id==='sic-sar');
  let tappa=-1, scelto=COMUNI.find(c=>c.n==='Milano'), caldo=null, blocco=null, interno=false;
  mostra(scelto);
  const scalda=f=>{ if(caldo&&caldo!==f) window.hot(caldo,false); if(f&&caldo!==f) window.hot(f,true); caldo=f; };
  function camera(i){
    interno=true;
    if(i===0){scalda(null); window.reset();}
    else if(i===1){window.focusPair(LIG,[LIG.from,LIG.to]); scalda(LIG);}
    else if(i===2){window.focusPair(SIC,[SIC.from,SIC.to]); scalda(null);}
    else {scalda(null); window.select(scelto);}
    interno=false;
  }
  function applica(i,primo){
    if(i===tappa) return; tappa=i; scena.dataset.tappa=i;
    tappe.forEach(t=>{const on=+t.dataset.tappa===i; t.classList.toggle('on',on); t.inert=!on;});
    punti.forEach(p=>p.toggleAttribute('aria-current',false)); punti[i].setAttribute('aria-current','step');
    tel.inert=i!==3; strato.classList.toggle('on',i===2);
    if(!primo) camera(i);
  }
  const vh=()=>innerHeight;
  const indice=()=>{const r=viaggio.getBoundingClientRect(); return Math.max(0,Math.min(3,Math.round(-r.top/vh())));};
  function suScroll(){ const i=indice(); if(blocco!==null){ if(i!==blocco) return; blocco=null; } applica(i); }
  let rq=0; addEventListener('scroll',()=>{if(!rq) rq=requestAnimationFrame(()=>{rq=0; suScroll();});},{passive:true});
  function vaiA(i){ blocco=i; const y=viaggio.getBoundingClientRect().top+scrollY+i*vh(); scrollTo({top:y,behavior:rid.matches?'auto':'smooth'}); if(Math.abs(scrollY-y)<2){blocco=null; applica(i);} }
  punti.forEach(p=>p.addEventListener('click',()=>vaiA(+p.dataset.vai)));

  /* la scelta di un comune (ricerca, regione cliccata, comune di esempio) porta alla schermata Oggi */
  const _select=window.select;
  window.select=function(c){
    _select(c); if(!c) return; scelto=c; mostra(c);
    if(interno||tappa===3) return;
    const a=document.activeElement, daRicerca=a&&a.matches&&a.matches('.q,.go');
    if(daRicerca){ blocco=3; a.blur(); } /* mappa.js scorre già fino all'ancora #oggi */
    else vaiA(3);
  };
  $$('.scelte button').forEach(b=>b.addEventListener('click',()=>window.select(COMUNI.find(c=>c.n===b.dataset.c))));

  /* Pachino e Terralba segnati sulla mappa nella fermata Sud */
  const fondo=$('.m3d-fondo'), strato=document.createElement('div'); strato.className='comuni'; strato.setAttribute('aria-hidden','true');
  const SEGNI=[['Pachino','var(--giallo)'],['Terralba','var(--vivo)']].map(([n,c])=>{const s=document.createElement('span'); s.textContent=n; s.style.setProperty('--c',c); strato.appendChild(s); return {c:COMUNI.find(x=>x.n===n),s};});
  if(fondo) fondo.appendChild(strato);
  window.M3D_DOPO=function(){ if(tappa!==2||!window.m3dPunto) return;
    for(const {c,s} of SEGNI){const p=window.m3dPunto(c.p[0],c.p[1]); s.style.transform=`translate(${(p.x-s.offsetWidth/2).toFixed(1)}px,${(p.y-s.offsetHeight-12).toFixed(1)}px)`; s.style.setProperty('--a',p.a.toFixed(2));}};

  /* al telefono la fermata 3 si appoggia sul risultato: servono le due altezze */
  const t3=$('.tappa[data-tappa="3"]');
  function misura(){ scena.style.setProperty('--tel-h',tel.offsetHeight+'px'); scena.style.setProperty('--t3-h',t3.offsetHeight+'px'); }
  new ResizeObserver(misura).observe(tel); new ResizeObserver(misura).observe(t3);

  /* menu sotto i 1080 px */
  const head=$('.head'), apri=$('.apri');
  apri.addEventListener('click',()=>{const on=!head.classList.contains('aperta'); head.classList.toggle('aperta',on); apri.setAttribute('aria-expanded',on); apri.textContent=on?'Chiudi':'Menu';});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&head.classList.contains('aperta')){apri.click(); apri.focus();}});

  applica(indice(),true);
  if(tappa!==0) camera(tappa);
})();
