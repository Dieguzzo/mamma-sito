/* MAMMA · piccoli movimenti comuni alle pagine secondarie, come nella nuova home.
   Caricato da js/layout.js. Tre cose sole: i blocchi compaiono una volta mentre si scorre (con un leggero
   ritardo tra fratelli), i numeri grandi contano fino al loro valore, la linea del tempo si riempie. */
(function(){
  const rid=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!('IntersectionObserver' in window)) return;

  // 1. comparsa
  if(!rid){
    document.documentElement.classList.add('js-entra');
    const gruppi=['.passaggi>li','.tecniche>article','.numeri4>div','.numeri-barra>div','.valori>div','.persone>figure','.cifre>div','.contatti>section','.sedi>div','.eventi>.evento','.collegamenti>a','.griglia>.card','.notizie-lista>article','.persone-lista>*'];
    const el=[...document.querySelectorAll(gruppi.join(','))].filter(e=>!e.closest('.rivela'));
    el.forEach(e=>{const i=[...e.parentElement.children].indexOf(e); e.classList.add('entra'); e.style.setProperty('--rit',Math.min(i,6)*60+'ms');});
    const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('vista'); io.unobserve(x.target);}}),{rootMargin:'0px 0px -8% 0px'});
    el.forEach(e=>io.observe(e));
  }

  // 2. numeri che contano (solo la parte numerica, il resto del testo resta com'è)
  const num=[...document.querySelectorAll('.numeri4 b,.numeri-barra b,.cifre b')];
  const fmt=(v,dec)=>v.toLocaleString('it-IT',{minimumFractionDigits:dec,maximumFractionDigits:dec});
  num.forEach(b=>{
    const t=b.textContent, m=t.match(/^(\d{1,3}(?:\.\d{3})*|\d+)(?:,(\d+))?/); if(!m) return;
    const dec=m[2]?m[2].length:0, fine=parseFloat(m[1].replace(/\./g,'')+(m[2]?'.'+m[2]:'')), resto=t.slice(m[0].length);
    if(rid||fine<10) return;
    b.dataset.fine=t; b.setAttribute('aria-label',t);
    const io=new IntersectionObserver(es=>es.forEach(x=>{ if(!x.isIntersecting) return; io.disconnect();
      const t0=performance.now(), D=1200;
      const f=now=>{const k=Math.min(1,(now-t0)/D), e=1-Math.pow(1-k,3); b.textContent=fmt(fine*e,dec)+resto; if(k<1) requestAnimationFrame(f); else b.textContent=t;};
      requestAnimationFrame(f);}),{threshold:.6});
    io.observe(b);
  });

  // 3. linea del tempo che si riempie scorrendo
  const tempo=document.querySelector('.tempo');
  if(tempo){ let rq=0;
    const muovi=()=>{rq=0; const r=tempo.getBoundingClientRect(), p=Math.min(1,Math.max(0,(innerHeight*.6-r.top)/r.height)); tempo.style.setProperty('--p',p.toFixed(3));};
    addEventListener('scroll',()=>{if(!rq) rq=requestAnimationFrame(muovi);},{passive:true}); muovi(); }
})();
