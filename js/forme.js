/* MAMMA · forme dell'identità nel sito (11 dicembre 2026).
   Regola: cerchi e archi per ciò che è protetto, diagonali per la compensazione. Gli archi partono da un angolo
   (schizzo di Diego, riferimento il Beethoven di Müller-Brockmann), le diagonali sono fasce nette.
   Idea guida: guardiamo il cielo da sotto. Pulito: in home solo il cielo dell'apertura, nelle pagine secondarie
   solo gli archi in alto a destra.
   Tutto è disegnato con js/trama.js, modo "gradiente": colore pieno che schiarisce nello stesso colore, un po'
   trasparente dal lato chiaro, grana fine, sovrapposizioni in moltiplica.
   Uso: <canvas class="fo-tela" data-forme="insieme" [data-pezzo="n"]></canvas>. Con data-pezzo la tela disegna una sola
   forma dell'insieme, così ogni spicchio può girare per conto suo attorno all'angolo (data-giro = gradi per schermo scorso).
   Le nuvole (.fo-nuvola[data-prof]) stanno a profondità diverse e si spostano in parallasse con lo scorrimento.
   Va caricato dopo js/trama.js. */
(function(){
  if(!window.MAMMA_TRAMA) return;
  const P={notte:'#0D1F3D',medio:'#2A4199',vivo:'#3A5FE0',chiaro:'#466FF6',giallo:'#F7E469',verde:'#82BE46'};
  const ridotto=matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* ogni insieme ha uno spazio di riferimento w x h; la tela lo riempie tenendo le proporzioni */
  const INSIEMI={
    /* apertura della home: il sole che spunta dall'angolo in alto a destra, visto da sotto (spazio 600x600, centro 600,0).
       Larghezze che raddoppiano e lunghezze a moduli di 11,25°, come nel Beethoven di Müller-Brockmann */
    sole:{w:600,h:600,forme:[
      {tipo:'cerchio',cx:600,cy:0,r:120,colore:P.giallo,alfa:1},
      {tipo:'anello',cx:600,cy:0,r:190,largo:24,colore:P.giallo,profilo:'fuori',alfa:1,da:90,a:180},
      {tipo:'anello',cx:600,cy:0,r:280,largo:48,colore:P.giallo,profilo:'fuori',alfa:1,da:101.25,a:168.75},
      {tipo:'anello',cx:600,cy:0,r:430,largo:96,colore:P.giallo,profilo:'fuori',alfa:1,da:112.5,a:157.5}]},
    /* pagine secondarie: archi dall'angolo in alto a destra (spazio 520x520, centro 520,0) */
    testa:{w:520,h:520,forme:[
      {tipo:'anello',cx:520,cy:0,r:150,largo:22,colore:P.giallo,profilo:'fuori',da:90,a:168.75},
      {tipo:'anello',cx:520,cy:0,r:230,largo:44,colore:P.chiaro,profilo:'fuori',da:101.25,a:180},
      {tipo:'anello',cx:520,cy:0,r:350,largo:88,colore:P.giallo,profilo:'fuori',da:90,a:146.25}]},
    /* pagine secondarie della compensazione: fasce diagonali dall'angolo in alto a destra */
    testaDiag:{w:520,h:520,forme:[
      {tipo:'nastro',punti:[[180,-40],[300,80],[420,200],[560,340]],largo:26,colore:P.chiaro,profilo:'giu'},
      {tipo:'nastro',punti:[[300,-40],[400,60],[480,140],[560,220]],largo:52,colore:P.medio,profilo:'giu'},
      {tipo:'nastro',punti:[[60,-40],[220,120],[380,280],[560,460]],largo:12,colore:P.chiaro,profilo:'giu'}]},
  };
  window.MAMMA_FORME={INSIEMI};

  function disegna(cv){
    const ins=INSIEMI[cv.dataset.forme]; if(!ins) return;
    const w=cv.clientWidth, h=cv.clientHeight; if(w<10||h<10) return;
    if(cv._w&&Math.abs(cv._w-w)<w*.12) return; cv._w=w;
    const sc=Math.min(w/ins.w,h/ins.h), k=cv.dataset.pezzo;
    // copie delle forme, così ogni tela tiene la sua cache dei percorsi
    const forme=(k!=null?[ins.forme[+k]]:ins.forme).map(f=>Object.assign({},f));
    MAMMA_TRAMA.disegna(cv,forme,{modo:'gradiente',w,h,scala:sc,dpr:Math.min(2,devicePixelRatio||1)});
    cv.classList.add('pronta');
  }
  const tele=[...document.querySelectorAll('canvas[data-forme]')];
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target); const t=e.target; (window.requestIdleCallback||setTimeout)(()=>disegna(t),{timeout:300});}}),{rootMargin:'400px'});
  tele.forEach(c=>io.observe(c));
  let rt=0; addEventListener('resize',()=>{clearTimeout(rt); rt=setTimeout(()=>tele.forEach(c=>c._w&&disegna(c)),300);});

  if(ridotto) return;
  /* movimento legato allo scorrimento: gli spicchi girano attorno al loro angolo, le nuvole scorrono a profondità
     diverse (le lontane più piano, le vicine più veloci e con l'ombra di carta). Solo per gli elementi sullo schermo. */
  const giri=[...document.querySelectorAll('[data-giro]')], nuvole=[...document.querySelectorAll('.fo-nuvola[data-prof]')];
  const vivi=new Set();
  const osserva=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?vivi.add(e.target):vivi.delete(e.target)); chiedi();},{rootMargin:'200px'});
  giri.concat(nuvole).forEach(el=>osserva.observe(el));
  let raf=0;
  function muovi(){
    raf=0; const H=innerHeight;
    vivi.forEach(el=>{
      const box=el.dataset.giro!=null?el.parentElement:el, r=box.getBoundingClientRect(), c=(r.top+r.height/2-H/2)/H;   // -1 sopra, 0 al centro, 1 sotto
      if(el.dataset.giro!=null) el.style.rotate=(c*+el.dataset.giro).toFixed(2)+'deg';
      else { const p=+el.dataset.prof; el.style.translate=`${(c*(p-1)*-40).toFixed(1)}px ${(c*(p-1)*-140).toFixed(1)}px`; }
    });
  }
  function chiedi(){if(!raf) raf=requestAnimationFrame(muovi);}
  addEventListener('scroll',chiedi,{passive:true}); addEventListener('resize',chiedi); chiedi();
  /* le parole che corrono sugli archi */
  document.querySelectorAll('.fo-parole textPath[data-corre]').forEach(tp=>{
    let vis=false, rq=0, x=0, last=0; const meta=()=>tp.getComputedTextLength()/2||1;
    const giro=now=>{rq=0; if(!vis) return; const dt=last?Math.min(64,now-last):16; last=now; x=(x+dt*+tp.dataset.corre)%meta(); tp.setAttribute('startOffset',(-x).toFixed(1)); rq=requestAnimationFrame(giro);};
    new IntersectionObserver(es=>es.forEach(e=>{vis=e.isIntersecting; last=0; if(vis&&!rq) rq=requestAnimationFrame(giro);})).observe(tp.closest('svg'));
  });
})();
