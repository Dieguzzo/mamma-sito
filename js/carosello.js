/* Cosa protegge MAMMA. Un carosello di prodotti protetti, ispirato al menu dei dischi della Wii:
   la carta al centro è grande e dritta, le altre ruotano in profondità ai lati.
   Il cursore sotto porta il prodotto al centro da "Con MAMMA" a "Senza MAMMA": il disegno si rovina,
   i valori misurati scendono, le note d'assaggio cambiano e il bollino scende dalla A alla F.
   Illustrazioni a carta tagliata in SVG, con i colori della palette e del bollino. */
(function(){
  const sez=document.querySelector('.car'); if(!sez) return;
  const pista=sez.querySelector('.car-pista'), cur=sez.querySelector('.car-cursore input'), scheda=sez.querySelector('.car-scheda');
  const prev=sez.querySelector('.car-prec'), next=sez.querySelector('.car-succ'), viva=sez.querySelector('.car-viva');
  const rid=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* colori: palette di Diego e colori del bollino per i frutti, grigio per il degrado */
  const P={notte:'#0D1F3D',verde:'#82BE46',verde2:'#9ECD6C',giallo:'#F7E469',rosso:'#E94445',rossoS:'#C62017',arancio:'#F49916',grigio:'#B9BDC4',grigioS:'#8E939B'};
  const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')})`;};
  const scuro=(h,t)=>`rgb(${hex(h).map(v=>Math.round(v*(1-t))).join(',')})`;
  const sec=(c,d)=>mix(c,P.grigio,Math.min(1,d*.8));
  const foglia=(x,y,l,ang,col,col2)=>{const c=Math.cos(ang),s=Math.sin(ang),w=l*.3,pt=[];
    for(let i=0;i<=10;i++){const t=i/10,ww=w*Math.pow(Math.sin(Math.PI*t),.75); pt.push([x+c*l*t-s*ww,y+s*l*t+c*ww]);}
    for(let i=9;i>0;i--){const t=i/10,ww=w*Math.pow(Math.sin(Math.PI*t),.75); pt.push([x+c*l*t+s*ww,y+s*l*t-c*ww]);}
    return `<path d="M${pt.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')}Z" fill="${col}" stroke="${col2}" stroke-width="1.2"/><path d="M${x} ${y}L${(x+c*l*.85).toFixed(1)} ${(y+s*l*.85).toFixed(1)}" stroke="${col2}" stroke-width="1.2"/>`;};
  const macchie=(cx,cy,r,d,n=6)=>{let o=''; const k=Math.round(d*n); for(let i=0;i<k;i++){const a=i*2.4+.7, rr=r*(.25+.5*((i*37%10)/10)); o+=`<ellipse cx="${(cx+Math.cos(a)*rr).toFixed(1)}" cy="${(cy+Math.sin(a)*rr).toFixed(1)}" rx="${(r*.09).toFixed(1)}" ry="${(r*.07).toFixed(1)}" fill="${P.grigioS}" opacity=".75"/>`;} return o;};
  const lucido=(cx,cy,r,d)=>`<ellipse cx="${(cx-r*.35).toFixed(1)}" cy="${(cy-r*.4).toFixed(1)}" rx="${(r*.22).toFixed(1)}" ry="${(r*.13).toFixed(1)}" transform="rotate(-30 ${cx-r*.35} ${cy-r*.4})" fill="#fff" opacity="${(.5*(1-d)).toFixed(2)}"/>`;
  const ombra='filter="url(#car-om)"';

  const PROD=[
    {id:'pachino',nome:'Pomodoro di Pachino',sigla:'IGP',dove:'Pachino, Sicilia',
      val:[{n:'Zuccheri',u:'°Bx',a:9.2,b:5.1,max:12,dec:1},{n:'Frutti spaccati dalla pioggia',u:'%',a:2,b:38,max:50,dec:0}],
      con:'dolce, sapido, buccia croccante', senza:'acquoso, farinoso, spaccato',
      disegno:d=>{const r=(22-4*d), col=sec(P.rosso,d), col2=sec(P.rossoS,d), st=sec(scuro(P.verde,.25),d);
        let o=`<path d="M40 44 Q100 22 162 48" stroke="${st}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
        [[62,78],[98,92],[136,80],[82,124],[120,126]].forEach(([x,y],i)=>{const yy=y+d*8; o+=`<path d="M${x} ${44+i%2*2} L${x} ${yy-r}" stroke="${st}" stroke-width="3"/><g ${ombra}><circle cx="${x}" cy="${yy}" r="${r}" fill="${col}" stroke="${col2}" stroke-width="1.5"/></g>${lucido(x,yy,r,d)}${macchie(x,yy,r,d,4)}`;
          if(d>.35&&i%2===0) o+=`<path d="M${x-r*.4} ${yy-r*.1} l${r*.25} ${r*.2} l${r*.15} -${r*.25} l${r*.3} ${r*.3}" stroke="${scuro(P.rossoS,.3)}" stroke-width="1.6" fill="none" opacity="${Math.min(1,(d-.35)*2)}"/>`;
          const sp=5,R=r*.45; let stl=''; for(let k=0;k<sp*2;k++){const a=-Math.PI/2+k*Math.PI/sp, rr=k%2?R*.35:R; stl+=`${(x+Math.cos(a)*rr).toFixed(1)} ${(yy-r+2+Math.sin(a)*rr*.6).toFixed(1)} `;} o+=`<polygon points="${stl}" fill="${st}"/>`;});
        return o;}},
    {id:'sorrento',nome:'Limone di Sorrento',sigla:'IGP',dove:'Sorrento, Campania',
      val:[{n:'Succo',u:'%',a:38,b:21,max:50,dec:0},{n:'Oli essenziali nella buccia',u:'%',a:.9,b:.35,max:1.2,dec:2}],
      con:'profumato, intenso, buccia spessa', senza:'aspro, poco succo, buccia sottile',
      disegno:d=>{const s=1-.18*d, col=sec(P.giallo,d), col2=sec(scuro(P.giallo,.3),d), fo=sec(P.verde,d), fo2=sec(scuro(P.verde,.3),d);
        return `<g transform="translate(100 92) scale(${s}) translate(-100 -92)">${foglia(112,44,58,-.5+d*.9,fo,fo2)}${foglia(104,48,46,-2.4-d*.6,fo,fo2)}
          <g ${ombra}><path d="M48 96 C52 60 92 52 118 58 C146 64 160 84 158 104 C156 128 128 140 98 136 C70 132 46 122 40 104 Z" fill="${col}" stroke="${col2}" stroke-width="1.6"/></g>
          <path d="M40 104 l-8 2 l8 3Z M158 104 l9 -1 l-8 -4Z" fill="${col2}"/>${lucido(96,96,40,d)}${macchie(100,98,38,d,6)}</g>`;}},
    {id:'basilico',nome:'Basilico Genovese',sigla:'DOP',dove:'Liguria',
      val:[{n:'Oli essenziali',u:'%',a:.62,b:.21,max:.8,dec:2},{n:'Foglie sane per pianta',u:'',a:42,b:13,max:50,dec:0}],
      con:'fresco, dolce, senza note di menta', senza:'erbaceo, amarognolo, foglie macchiate',
      disegno:d=>{const fo=sec(P.verde,d), fo2=sec(scuro(P.verde,.28),d); let o=`<path d="M100 150 C${100+d*6} 110 ${100+d*18} 70 ${100+d*30} ${40+d*16}" stroke="${fo2}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
        [[128,30],[106,24],[86,20],[66,16]].forEach(([y,l],i)=>{const t=(150-y)/110, x=100+d*30*t*t, up=(.5+i*.08)-d*1.3; o+=foglia(x,y+d*10*t,l+16,-up,fo,fo2)+foglia(x,y+d*10*t,l+16,Math.PI+up,fo,fo2);});
        const tx=100+d*30, ty=40+d*16; o+=foglia(tx,ty,22,-1.3+d*1.6,fo,fo2)+foglia(tx,ty,20,-1.9-d*.8,fo,fo2);
        if(d>.55) o+=`<g opacity="${Math.min(1,(d-.55)*3)}">${foglia(140,150,26,-.1,sec(P.verde,1),P.grigioS)}</g>`; return `<g ${ombra}>${o}</g>`;}},
    {id:'arancia',nome:'Arancia Rossa di Sicilia',sigla:'IGP',dove:'Piana di Catania, Sicilia',
      val:[{n:'Antociani, il rosso della polpa',u:'mg/l',a:148,b:32,max:180,dec:0},{n:'Zuccheri',u:'°Bx',a:12.4,b:8.1,max:15,dec:1}],
      con:'succosa, dolce, rossa fino alla buccia', senza:'pallida, acidula, polpa asciutta',
      disegno:d=>{const s=1-.15*d, col=sec(P.arancio,d), col2=sec(scuro(P.arancio,.25),d), polpa=mix(P.rossoS,'#F6C9A0',d), fo=sec(P.verde,d), fo2=sec(scuro(P.verde,.3),d);
        let sp=''; for(let i=0;i<10;i++){const a=i/10*6.283; sp+=`<path d="M138 98 L${(138+Math.cos(a)*30).toFixed(1)} ${(98+Math.sin(a)*30).toFixed(1)}" stroke="${mix('#ffffff',P.arancio,.3)}" stroke-width="1.6"/>`;}
        return `<g transform="translate(100 96) scale(${s}) translate(-100 -96)">${foglia(66,46,44,-.9+d*.7,fo,fo2)}<g ${ombra}><circle cx="70" cy="92" r="40" fill="${col}" stroke="${col2}" stroke-width="1.6"/></g>${lucido(70,92,40,d)}${macchie(70,94,36,d,5)}
          <g ${ombra}><circle cx="138" cy="98" r="36" fill="${col}" stroke="${col2}" stroke-width="1.6"/></g><circle cx="138" cy="98" r="31" fill="#FFF6EA"/><circle cx="138" cy="98" r="29" fill="${polpa}"/>${sp}<circle cx="138" cy="98" r="4" fill="#FFF6EA"/></g>`;}},
    {id:'capperi',nome:'Cappero di Pantelleria',sigla:'IGP',dove:'Pantelleria, Sicilia',
      val:[{n:'Boccioli ancora chiusi',u:'%',a:96,b:41,max:100,dec:0},{n:'Calibro medio',u:'mm',a:8.5,b:11.2,max:14,dec:1}],
      con:'compatto, aromatico, croccante', senza:'aperto, molle, sapore spento',
      disegno:d=>{const col=sec(P.verde2,d), col2=sec(scuro(P.verde,.3),d); let o=`<path d="M40 130 C70 110 110 108 160 80" stroke="${col2}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
        [[62,112,11],[84,102,13],[108,96,12],[132,86,14],[150,76,10],[96,128,12],[122,118,11]].forEach(([x,y,r],i)=>{const apre=Math.max(0,d*1.6-(i%3)*.25); r*=1+.35*Math.min(1,apre);
          o+=`<g ${ombra}><circle cx="${x}" cy="${y}" r="${r.toFixed(1)}" fill="${col}" stroke="${col2}" stroke-width="1.3"/></g>`;
          if(apre>.3){const pa=Math.min(1,(apre-.3)*1.6); for(let k=0;k<5;k++){const a=k/5*6.283-1.2; o+=`<ellipse cx="${(x+Math.cos(a)*r*.75).toFixed(1)}" cy="${(y+Math.sin(a)*r*.75).toFixed(1)}" rx="${(r*.45*pa).toFixed(1)}" ry="${(r*.3*pa).toFixed(1)}" transform="rotate(${(a*57.3).toFixed(0)} ${(x+Math.cos(a)*r*.75).toFixed(1)} ${(y+Math.sin(a)*r*.75).toFixed(1)})" fill="#FFFFFF" stroke="${P.grigio}" stroke-width="1"/>`;}}
          else o+=`<path d="M${x-r*.5} ${y} Q${x} ${y-r*.6} ${x+r*.5} ${y}" stroke="${col2}" stroke-width="1" fill="none"/>`;});
        return o;}}
  ];
  const DEFS=`<defs><filter id="car-om" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#0D1F3D" flood-opacity=".18"/></filter></defs>`;
  const CLASSI=['a','b','c','d','e','f'];

  /* carte */
  pista.innerHTML=PROD.map((p,i)=>`<li class="car-carta" data-i="${i}"><button type="button" class="car-sel" aria-label="${p.nome} ${p.sigla}" tabindex="-1">
    <svg class="car-dis" viewBox="0 0 200 160" aria-hidden="true">${DEFS}<g class="g">${p.disegno(0)}</g></svg>
    <span class="car-nome">${p.nome} <small>${p.sigla}</small></span><span class="car-dove">${p.dove}</span></button></li>`).join('');
  const carte=[...pista.children];
  let att=0, d=0;

  function fmt(v,dec){return v.toLocaleString('it-IT',{minimumFractionDigits:dec,maximumFractionDigits:dec});}
  function aggiorna(){
    const p=PROD[att]; carte[att].querySelector('.g').innerHTML=p.disegno(d);
    const cl=CLASSI[Math.min(5,Math.round(d*5))];
    scheda.querySelector('.car-bollino').src=`../assets/bollini/${cl}.webp`; scheda.querySelector('.car-bollino').alt=`Classe ${cl.toUpperCase()}`;
    scheda.querySelector('.car-valori').innerHTML=p.val.map(v=>{const x=v.a+(v.b-v.a)*d; return `<li><span class="n">${v.n}</span><span class="b"><i style="width:${Math.max(2,x/v.max*100).toFixed(1)}%"></i></span><b>${fmt(x,v.dec)}${v.u?` <small>${v.u}</small>`:''}</b></li>`;}).join('');
    const no=scheda.querySelector('.car-note'); no.querySelector('.con').textContent=p.con; no.querySelector('.senza').textContent=p.senza; no.style.setProperty('--d',d.toFixed(3));
    cur.setAttribute('aria-valuetext',d<.05?'Con MAMMA':d>.95?'Senza MAMMA':`Senza MAMMA al ${Math.round(d*100)}%`);
    sez.style.setProperty('--d',d.toFixed(3));
  }
  function disponi(){
    const w=sez.clientWidth, tel=w<760, passo=tel?Math.min(190,w*.5):Math.min(300,w*.22);
    carte.forEach((c,i)=>{const o=i-att, a=Math.abs(o), lato=Math.sign(o);
      const tx=o===0?0:lato*(passo*.55+passo*.62*a), rz=o===0?0:-lato*48, sc=o===0?1:.78, z=o===0?0:-120-a*40;
      c.style.transform=`translateX(${tx}px) translateZ(${z}px) rotateY(${rz}deg) scale(${sc})`;
      c.style.zIndex=10-a; c.style.opacity=a>2?0:a===2?.55:1; c.classList.toggle('su',o===0);
      const b=c.querySelector('.car-sel'); b.tabIndex=o===0?-1:(a===1?0:-1); b.setAttribute('aria-current',o===0?'true':'false');});
    prev.disabled=att===0; next.disabled=att===PROD.length-1;
  }
  function vai(i){i=Math.max(0,Math.min(PROD.length-1,i)); if(i===att) return;
    carte[att].querySelector('.g').innerHTML=PROD[att].disegno(0); att=i; d=0; cur.value=0; disponi(); aggiorna();
    viva.textContent=`${PROD[att].nome} ${PROD[att].sigla}, ${PROD[att].dove}`;}
  prev.addEventListener('click',()=>vai(att-1)); next.addEventListener('click',()=>vai(att+1));
  carte.forEach((c,i)=>c.querySelector('.car-sel').addEventListener('click',()=>vai(i)));
  cur.addEventListener('input',()=>{d=cur.value/100; aggiorna();});
  sez.addEventListener('keydown',e=>{if(e.target===cur) return; if(e.key==='ArrowLeft'){vai(att-1);e.preventDefault();} if(e.key==='ArrowRight'){vai(att+1);e.preventDefault();}});
  /* scorrere col dito o col mouse sulla pista */
  let x0=null; pista.addEventListener('pointerdown',e=>{x0=e.clientX;});
  addEventListener('pointerup',e=>{if(x0==null) return; const dx=e.clientX-x0; x0=null; if(Math.abs(dx)>50) vai(att+(dx<0?1:-1));});
  addEventListener('resize',disponi);
  disponi(); aggiorna();
})();
