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
