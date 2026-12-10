/* MAMMA · menu ad anelli, comune a tutte le pagine (tolto da js/nuova.js il 10 dicembre 2026).
   Nella pagina servono #anelli-btn, #n-menu con il suo svg e .n-passaggio (layout.js li scrive nelle pagine secondarie).
   In home le voci Cerca e Zone restano ancore della pagina, altrove portano alla home. */
(function(){
  const ridotto=matchMedia('(prefers-reduced-motion: reduce)');
  const B=window.BASE_MAMMA||'', CASA=!!document.getElementById('p-home');
  /* 4. menu ad anelli. Dal pulsante tondo gli anelli si allargano uno dopo l'altro, come la texture
        delle zone protette, e ogni anello è una pagina del sito. Il testo corre lungo l'anello. */
  const btn=document.getElementById('anelli-btn'), menu=document.getElementById('n-menu');
  if(btn&&menu){
    const svgN=menu.querySelector('svg'), head=document.querySelector('.head');
    const NS='http://www.w3.org/2000/svg';
    const VOCI=[['Cerca',CASA?'#top':B+'?cerca','#F7E469','#0D1F3D',CASA?'cerca':''],['Zone e interventi',CASA?'#zone-e-interventi':B+'#zone-e-interventi','#0D1F3D','#fff'],['Bollino e prodotti',''+B+'bollino/','#2A4199','#fff'],['Servizi',''+B+'servizi/preavvisi/','#3A5FE0','#fff'],['Trasparenza',''+B+'trasparenza/','#466FF6','#fff'],["L'Agenzia",B+'agenzia/chi-siamo/','#DCE4FD','#0D1F3D']];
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
    const mostra=()=>{const fuori=head.getBoundingClientRect().bottom<0&&(!CASA||document.getElementById('p-home').classList.contains('on')); btn.classList.toggle('on',fuori||aperto);};
    addEventListener('scroll',mostra,{passive:true}); addEventListener('hashchange',()=>{chiudi(true); mostra();}); mostra();
  }
})();
