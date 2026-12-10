/* Cosa protegge MAMMA. Un prodotto alla volta, con la foto grande e una linea da trascinare sopra:
   a sinistra della linea il prodotto con MAMMA, a destra lo stesso prodotto senza MAMMA.
   Ai lati due etichette (bollino, un valore misurato, il sapore) che si accendono dal lato che si guarda.
   Sotto, le miniature per cambiare prodotto. Foto di scenario generate con l'IA di Figma e allineate a mano
   (assets/prodotti/foto/<id>-con.webp, -senza.webp, -mini.webp). La versione disegnata a carta tagliata è nella storia del repository. */
(function(){
  const sez=document.querySelector('.car'); if(!sez) return;
  const $=s=>sez.querySelector(s);
  const foto=$('.car-foto'), iCon=$('.car-img-con'), iSenza=$('.car-img-senza'), linea=$('.car-linea');
  const mini=$('.car-mini'), prev=$('.car-prec'), next=$('.car-succ'), viva=$('.car-viva');
  const lCon=$('.car-con'), lSenza=$('.car-senza');
  const BASE='assets/prodotti/foto/';
  const PROD=[
    {id:'pachino',nome:'Pomodoro di Pachino',sigla:'IGP',dove:'Pachino, Sicilia',m:'di zuccheri',a:'9,2 °Bx',b:'5,1 °Bx',con:'dolce, sapido',senza:'acquoso, spaccato',
      altCon:'Grappolo di pomodorini di Pachino rossi, lucidi e sodi',altSenza:'Lo stesso grappolo senza MAMMA, pomodorini pallidi, spaccati e con macchie scure'},
    {id:'sorrento',nome:'Limone di Sorrento',sigla:'IGP',dove:'Sorrento, Campania',m:'di succo',a:'38%',b:'21%',con:'profumato, succoso',senza:'aspro, poco succo',
      altCon:'Due limoni di Sorrento gialli e grandi con foglie verdi lucide',altSenza:'Gli stessi limoni senza MAMMA, verdognoli, ammaccati dalla grandine e con muffa'},
    {id:'basilico',nome:'Basilico Genovese',sigla:'DOP',dove:'Liguria',m:'di oli essenziali',a:'0,62%',b:'0,21%',con:'fresco, dolce',senza:'amaro, erbaceo',
      altCon:'Mazzetto di basilico genovese verde brillante',altSenza:'Lo stesso mazzetto senza MAMMA, foglie ingiallite e macchiate di nero'},
    {id:'arancia',nome:'Arancia Rossa di Sicilia',sigla:'IGP',dove:'Piana di Catania, Sicilia',m:'di antociani, il rosso della polpa',a:'148 mg/l',b:'32 mg/l',con:'rossa, dolce',senza:'pallida, asciutta',
      altCon:'Arancia rossa intera e una tagliata a metà con la polpa rosso rubino',altSenza:'Le stesse arance senza MAMMA, buccia spaccata e polpa pallida e asciutta'},
    {id:'cappero',nome:'Cappero di Pantelleria',sigla:'IGP',dove:'Pantelleria, Sicilia',m:'di boccioli chiusi',a:'96%',b:'41%',con:'sodo, aromatico',senza:'aperto, molle',
      altCon:'Mucchietto di capperi di Pantelleria piccoli, chiusi e verdi con sale grosso',altSenza:'Gli stessi capperi senza MAMMA, aperti in fiore, molli e anneriti'}
  ];
  let cur=0, pos=50, giaVisto=false;
  const rid=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

  mini.innerHTML=PROD.map((p,i)=>`<li><button type="button" aria-pressed="false" aria-label="${p.nome} ${p.sigla}"><img src="${BASE}${p.id}-mini.webp" alt="" width="80" height="80" loading="lazy"><span>${p.nome.split(' ')[0]}</span></button></li>`).join('');
  const bott=[...mini.querySelectorAll('button')];
  bott.forEach((b,i)=>b.addEventListener('click',()=>vai(i)));

  function metti(v){pos=Math.max(0,Math.min(100,v));
    foto.style.setProperty('--x',pos+'%');
    linea.setAttribute('aria-valuenow',Math.round(pos));
    linea.setAttribute('aria-valuetext',pos>66?'Si vede soprattutto senza MAMMA':pos<34?'Si vede soprattutto con MAMMA':'Metà con MAMMA, metà senza');
    // l'etichetta del lato che si guarda è piena, l'altra si attenua
    lCon.style.setProperty('--o',(.4+.6*Math.min(1,pos/50)).toFixed(2));
    lSenza.style.setProperty('--o',(.4+.6*Math.min(1,(100-pos)/50)).toFixed(2));}

  function riempi(l,p,lato){l.querySelector('.car-v').textContent=p[lato==='con'?'a':'b']; l.querySelector('.car-m').textContent=p.m; l.querySelector('.car-g').textContent=p[lato];}

  function vai(i,primo){cur=(i+PROD.length)%PROD.length; const p=PROD[cur];
    const fatto=()=>{iCon.src=BASE+p.id+'-con.webp'; iSenza.src=BASE+p.id+'-senza.webp'; iCon.alt=p.altCon; iSenza.alt=p.altSenza;
      $('.car-n').textContent=p.nome; $('.car-s').textContent=p.sigla; const ue=$('.car-ue'); if(ue){ue.src=`assets/marchi-ue/${p.sigla.toLowerCase()}.svg`; ue.alt=p.sigla==='DOP'?'Denominazione di origine protetta':'Indicazione geografica protetta';} $('.car-dove').textContent=p.dove;
      riempi(lCon,p,'con'); riempi(lSenza,p,'senza'); sez.classList.remove('cambia');};
    bott.forEach((b,k)=>b.setAttribute('aria-pressed',k===cur));
    if(primo||rid()) fatto();
    else{sez.classList.add('cambia'); const nuove=[new Image(),new Image()]; nuove[0].src=BASE+p.id+'-con.webp'; nuove[1].src=BASE+p.id+'-senza.webp';
      Promise.all(nuove.map(im=>im.decode().catch(()=>{}))).then(()=>setTimeout(fatto,120));}
    if(!primo) viva.textContent=`${p.nome} ${p.sigla}. Con MAMMA ${p.a} ${p.m}, senza MAMMA ${p.b}.`;
    // precarica il prodotto dopo
    const q=PROD[(cur+1)%PROD.length]; [q.id+'-con.webp',q.id+'-senza.webp'].forEach(f=>{const im=new Image(); im.src=BASE+f;});}

  prev.addEventListener('click',()=>vai(cur-1)); next.addEventListener('click',()=>vai(cur+1));

  // trascinamento: su tutta la foto, con la cattura del puntatore
  let tira=false;
  const daX=e=>{const r=foto.getBoundingClientRect(); return (e.clientX-r.left)/r.width*100;};
  foto.addEventListener('pointerdown',e=>{if(e.button) return; tira=true; foto.setPointerCapture(e.pointerId); foto.classList.add('tira'); metti(daX(e)); giaVisto=true;});
  foto.addEventListener('pointermove',e=>{if(tira) metti(daX(e));});
  const fine=()=>{tira=false; foto.classList.remove('tira');};
  foto.addEventListener('pointerup',fine); foto.addEventListener('pointercancel',fine);
  linea.addEventListener('keydown',e=>{const k=e.key, passo=e.shiftKey?25:5;
    if(k==='ArrowLeft'||k==='ArrowDown'){metti(pos-passo); e.preventDefault();}
    else if(k==='ArrowRight'||k==='ArrowUp'){metti(pos+passo); e.preventDefault();}
    else if(k==='Home'){metti(0); e.preventDefault();} else if(k==='End'){metti(100); e.preventDefault();}
    giaVisto=true;});

  // la prima volta che la foto arriva sullo schermo la linea fa un piccolo giro, per dire che si sposta
  new IntersectionObserver((es,o)=>es.forEach(e=>{if(!e.isIntersecting) return; o.disconnect(); if(giaVisto||rid()) return;
    const t0=performance.now(), D=1800;
    const f=t=>{if(giaVisto) return; const k=Math.min(1,(t-t0)/D); metti(50+Math.sin(k*Math.PI*2)*-22*(1-k*.2)); if(k<1) requestAnimationFrame(f); else metti(50);};
    setTimeout(()=>requestAnimationFrame(f),400);}),{threshold:.6}).observe(foto);

  metti(50); vai(0,true);
  window.__carosello={vai,metti,get pos(){return pos;},get cur(){return cur;}};
})();
