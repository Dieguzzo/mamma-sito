/* MAMMA · movimenti comuni alle pagine secondarie. Caricato da js/layout.js.
   Solo due: la linea del tempo che si riempie e le file di card che scorrono di lato (.lato). */
(function(){
  const rid=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!('IntersectionObserver' in window)) return;

  // 1 e 2 (comparsa a cascata e numeri che contano) tolti l'11 dicembre: troppo movimento per un ente.
  //   Restano lo scorrimento laterale della storia e la linea del tempo.

  // 3. linea del tempo che si riempie scorrendo
  const tempo=document.querySelector('.tempo');
  if(tempo){ let rq=0;
    const muovi=()=>{rq=0; const r=tempo.getBoundingClientRect(), p=Math.min(1,Math.max(0,(innerHeight*.6-r.top)/r.height)); tempo.style.setProperty('--p',p.toFixed(3));};
    addEventListener('scroll',()=>{if(!rq) rq=requestAnimationFrame(muovi);},{passive:true}); muovi(); }

  // 4. file di card che scorrono di lato mentre si scende (.lato > .lato-fisso > .lato-pista), come nella home
  document.querySelectorAll('.lato').forEach(sc=>{
    const pista=sc.querySelector('.lato-pista'), barra=sc.querySelector('.lato-barra'); if(!pista) return;
    if(rid){sc.classList.add('fermo'); return;}
    let corsa=0, rq=0;
    const misura=()=>{const ul=pista.lastElementChild; if(!ul) return; pista.style.transform=''; const r=ul.getBoundingClientRect().right-pista.getBoundingClientRect().left;
      corsa=Math.max(0,Math.ceil(r+parseFloat(getComputedStyle(pista).paddingLeft)-document.documentElement.clientWidth)); sc.style.setProperty('--corsa',corsa+'px'); muovi();};
    const muovi=()=>{rq=0; const p=corsa?Math.min(1,Math.max(0,-sc.getBoundingClientRect().top/corsa)):0; pista.style.transform=`translate3d(${(-p*corsa).toFixed(1)}px,0,0)`; barra&&barra.style.setProperty('--p',p.toFixed(4));};
    addEventListener('scroll',()=>{if(!rq) rq=requestAnimationFrame(muovi);},{passive:true});
    addEventListener('resize',misura); addEventListener('load',misura); document.fonts&&document.fonts.ready.then(misura); setTimeout(misura,50);
  });
})();
