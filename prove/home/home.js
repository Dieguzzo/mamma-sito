/* MAMMA · prova della nuova home (13 dicembre 2026)
   Anelli del menu, coppie che girano nei cerchi, ricerca e ingresso nella mappa. */
(function(){
'use strict';
const NS='http://www.w3.org/2000/svg';
const $=s=>document.querySelector(s);
const el=(tag,attrs={},parent)=>{const n=document.createElementNS(NS,tag);for(const k in attrs)n.setAttribute(k,attrs[k]);if(parent)parent.appendChild(n);return n;};
const riduci=matchMedia('(prefers-reduced-motion: reduce)');

/* dati di oggi, gli stessi di js/mappa.js */
const PROT=new Set(['Trentino-Alto Adige','Veneto','Piemonte','Liguria','Lazio','Campania','Puglia','Calabria','Sicilia']);
const FLOWS=[
  {from:'Sicilia',to:'Sardegna',s:[300,442],e:[166,388],b:-42,pct:80},
  {from:'Lazio',to:'Abruzzo',s:[250,258],e:[304,226],b:16,pct:75},
  {from:'Liguria',to:'Lombardia',s:[92,178],e:[154,94],b:24,pct:70},
  {from:'Campania',to:'Basilicata',s:[316,290],e:[378,316],b:-20,pct:65},
  {from:'Puglia',to:'Molise',s:[412,282],e:[348,258],b:-16,pct:60},
  {from:'Veneto',to:'Friuli-Venezia Giulia',s:[230,92],e:[282,52],b:14,pct:55}
];
const COMUNI=[
  ['Milano','MI','Lombardia',[.22,.6],'Pioggia di compensazione dalle 14 alle 17, margine ± 40 minuti'],
  ['Bergamo','BG','Lombardia',[.42,.5],'Pioggia leggera dalle 15 alle 19'],
  ['Genova','GE','Liguria',[.5,.38],'Sole garantito tutto il giorno'],
  ['Torino','TO','Piemonte',[.45,.55],'Sole garantito fino alle 17'],
  ['Aosta','AO',"Valle d'Aosta",[.45,.5],'Neve in quota dalle 16, pioggia a valle'],
  ['Trento','TN','Trentino-Alto Adige',[.45,.65],'Sole garantito, cielo terso'],
  ['Venezia','VE','Veneto',[.62,.68],'Sole garantito fino alle 16:30'],
  ['Udine','UD','Friuli-Venezia Giulia',[.5,.45],'Pioggia dalle 12 alle 18, circa 10 mm'],
  ['Bologna','BO','Emilia-Romagna',[.55,.45],'Rovesci brevi dalle 15'],
  ['Firenze','FI','Toscana',[.5,.3],'Pioviggine dalle 16 alle 18'],
  ['Perugia','PG','Umbria',[.45,.45],'Nessun intervento, meteo naturale'],
  ['Ancona','AN','Marche',[.6,.25],'Nessun intervento, meteo naturale'],
  ['Roma','RM','Lazio',[.36,.5],'Sole garantito tutto il giorno'],
  ['L’Aquila','AQ','Abruzzo',[.35,.5],'Pioggia dalle 10 alle 15, circa 14 mm'],
  ['Campobasso','CB','Molise',[.45,.6],'Pioggia dalle 9 alle 13, circa 8 mm'],
  ['Napoli','NA','Campania',[.22,.45],'Sole garantito tutto il giorno'],
  ['Bari','BA','Puglia',[.35,.2],'Sole garantito fino alle 17'],
  ['Potenza','PZ','Basilicata',[.35,.35],'Pioggia intensa dalle 12 alle 17, circa 18 mm'],
  ['Reggio Calabria','RC','Calabria',[.2,.95],'Sole garantito, razzi antigrandine attivi sul Pollino'],
  ['Pachino','SR','Sicilia',[.86,.95],'Sole garantito, specchi solari dalle 06:40 alle 17:10'],
  ['Palermo','PA','Sicilia',[.3,.12],'Sole garantito tutto il giorno'],
  ['Oristano','OR','Sardegna',[.22,.55],'Pioggia dalle 11 alle 16, circa 9 mm'],
  ['Cagliari','CA','Sardegna',[.55,.88],'Pioggia leggera dalle 13 alle 15']
].map(([n,pr,r,f,oggi])=>({n,pr,r,f,oggi}));
const COL={p:'#F7E469',c:'#DCE4FD'};

if(new URLSearchParams(location.search).has('griglia')){
  document.body.classList.add('con-griglia');
  const c=$('.g-col'),r=$('.g-righe');
  for(let i=0;i<12;i++)c.appendChild(document.createElement('i'));
  for(let i=0;i<16;i++)r.appendChild(document.createElement('i'));
}

/* 1. menu ad anelli, centro (1862, 0) */
const ANELLI=[
  {r:1737.75,c:'#7ABAFF',t:"L'Agenzia",tc:'#001F3F',h:'../../agenzia/chi-siamo/'},
  {r:1489.5,c:'#4A94FF',t:'Trasparenza',tc:'#001F3F',h:'../../trasparenza/'},
  {r:1241.25,c:'#156AFF',t:'Servizi',tc:'#fff',h:'../../servizi/preavvisi/'},
  {r:993,c:'#1554CE',t:'Bollino e prodotti',tc:'#fff',h:'../../bollino/'},
  {r:744.75,c:'#133E9F',t:'Zone e interventi',tc:'#fff',h:'../../#zone-e-interventi'},
  {r:496.5,c:'#001F3F',t:'Area riservata',tc:'#fff',h:'../../area-riservata/'},
  {r:248.25,c:'#FFE54B',t:'Cerca',tc:'#001F3F',h:'#cerca',disco:true}
];
const fa=$('#anelli-forme'), fd=$('#grana-anelli').parentNode;
$('#grana-anelli').setAttribute('filterUnits','userSpaceOnUse');
['x','y'].forEach(k=>$('#grana-anelli').setAttribute(k,0));
['width','height'].forEach(k=>$('#grana-anelli').setAttribute(k,1862));
ANELLI.forEach((a,i)=>{
  const link=el('a',{href:a.h},fa);
  link.style.setProperty('--c',a.c); if(a.disco) link.classList.add('cerca');
  el('circle',{cx:1862,cy:0,r:a.r,'stroke-width':248.25,class:'banda',filter:'url(#grana-anelli)'},link);
  if(a.disco) el('circle',{cx:1862,cy:0,r:124.2,class:'pieno',filter:'url(#grana-anelli)'},link);
  const p=el('path',{id:'voce-'+i,d:`M ${1862-a.r} 0 A ${a.r} ${a.r} 0 0 0 1862 ${a.r}`},fd);
  const t=el('text',{fill:a.tc,'dominant-baseline':'central'},link);
  const tp=el('textPath',{href:'#voce-'+i,startOffset:'54%','text-anchor':'middle'},t);
  tp.textContent=a.t;
  link.addEventListener('click',e=>{
    e.preventDefault();
    if(a.disco){$('#cerca').focus();return;}
    const b=$('.anelli').getBoundingClientRect(), s=b.width/1862;
    passa(a.h,a.c,b.right,b.top,(a.r+124)*s);
  });
});
/* passaggio verso un'altra pagina: un cerchio del colore della voce si allarga da (x, y) */
const velo=$('#passaggio');
function passa(href,col,x,y,r0){
  if(riduci.matches){location.href=href;return;}
  const R=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
  velo.style.background=col; velo.style.visibility='visible';
  velo.animate([{clipPath:`circle(${r0}px at ${x}px ${y}px)`},{clipPath:`circle(${R}px at ${x}px ${y}px)`}],{duration:520,easing:'cubic-bezier(.77,0,.175,1)',fill:'forwards'})
    .onfinish=()=>{location.href=href;};
}
addEventListener('pageshow',()=>{velo.getAnimations().forEach(a=>a.cancel());velo.style.visibility='hidden';});

/* la pillola Menu compare quando gli anelli escono dallo schermo */
let fuori=false;
/* prove della pillola (14 dicembre): ?menu=anelli (gli anelli della home si stringono nell'angolo e diventano la pillola),
   ?menu=scende (la pillola scivola giù dall'alto); senza parametro resta come prima */
const MENU=new URLSearchParams(location.search).get('menu')||'';
if(MENU) document.body.dataset.menu=MENU;
function eco(){ // gli anelli tornano nell'angolo in alto a destra, uno dopo l'altro, e lì nasce la pillola
  if(MENU!=='anelli'||riduci.matches||innerWidth<=760) return;
  const box=$('.anelli').getBoundingClientRect(), s=box.width/1862, W=document.documentElement.clientWidth;
  const NS='http://www.w3.org/2000/svg', svg=document.createElementNS(NS,'svg');
  svg.setAttribute('class','eco'); svg.setAttribute('aria-hidden','true');
  ANELLI.forEach((a,i)=>{
    const c=document.createElementNS(NS,'circle');
    c.setAttribute('cx',W); c.setAttribute('cy',box.top); c.setAttribute('r',a.r*s); // parte da dove sono gli anelli veri, appena usciti in alto
    c.setAttribute('fill',a.disco?a.c:'none'); c.setAttribute('stroke',a.c); c.setAttribute('stroke-width',a.disco?0:248.25*s+1);
    c.style.transformOrigin=W+'px '+box.top+'px'; svg.appendChild(c);
    const giu='translate(0px,'+(-box.top)+'px)';
    c.animate([{transform:'translate(0px,0px) scale(1)',opacity:1},{transform:giu+' scale(.05)',opacity:1,offset:.85},{transform:giu+' scale(.02)',opacity:0}],
      {duration:620,delay:(ANELLI.length-1-i)*45,easing:'cubic-bezier(.77,0,.175,1)',fill:'both'});
  });
  document.body.appendChild(svg); setTimeout(()=>svg.remove(),620+ANELLI.length*45+60);
}
new IntersectionObserver(([e])=>{const prima=fuori;fuori=!e.isIntersecting;if(fuori&&!prima&&!mAperto)eco();$('#menu-btn').classList.toggle('on',fuori||mAperto);},{rootMargin:'-60px 0px 0px 0px'}).observe($('.anelli'));

/* menu: gli anelli si allargano dalla pillola, ognuno è una pagina (come js/anelli.js) */
const mBtn=$('#menu-btn'), mMenu=$('#menu-anelli'), mSvg=mMenu.querySelector('svg');
let mAperto=false, mT=0;
function costruisciMenu(){
  const W=document.documentElement.clientWidth,H=innerHeight;
  const b=mBtn.getBoundingClientRect(), cx=b.right-26, cy=b.top+b.height/2;
  const mob=W<760, T=mob?58:84, R0=mob?36:40, fs=mob?18:26;
  mSvg.setAttribute('viewBox',`0 0 ${W} ${H}`); mSvg.innerHTML='';
  el('rect',{x:0,y:0,width:W,height:H,class:'velo'},mSvg).addEventListener('click',()=>chiudiMenu());
  const defs=el('defs',{},mSvg);
  const ord=[...ANELLI].reverse(); // da Cerca, al centro, a L'Agenzia
  ord.slice().reverse().forEach((a,ri)=>{
    const i=ord.length-1-ri, rm=R0+T*(i+.5);
    const link=el('a',{href:a.h},mSvg); if(a.disco) link.classList.add('cerca'); link.style.setProperty('--i',i); link.style.setProperty('--c',a.c); link.style.setProperty('--t',a.tc);
    link.style.transformOrigin=`${cx}px ${cy}px`;
    el('circle',{cx,cy,r:rm,'stroke-width':T+.5,class:'banda'},link);
    const rt=rm+fs*.34, P=d=>[cx+rt*Math.cos(d*Math.PI/180),cy+rt*Math.sin(d*Math.PI/180)];
    const [x1,y1]=P(178),[x2,y2]=P(96);
    el('path',{id:'m-voce'+i,d:`M${x1} ${y1} A${rt} ${rt} 0 0 0 ${x2} ${y2}`},defs);
    const tx=el('text',{'font-size':fs},link); const tp=el('textPath',{href:'#m-voce'+i,startOffset:'100%','text-anchor':'end'},tx); tp.textContent=a.t;
    link.addEventListener('click',e=>{e.preventDefault(); if(a.disco){chiudiMenu();scrollTo({top:0});setTimeout(()=>$('#cerca').focus(),60);return;} passa(a.h,a.c,cx,cy,rm+T/2);});
  });
}
function apriMenu(){clearTimeout(mT);mBtn.classList.add('on');costruisciMenu();mMenu.hidden=false;mAperto=true;mBtn.setAttribute('aria-expanded','true');mBtn.setAttribute('aria-label','Chiudi il menu');
  requestAnimationFrame(()=>requestAnimationFrame(()=>mMenu.classList.add('on')));
  const primo=mSvg.querySelector('a'); primo&&primo.focus({preventScroll:true});}
function chiudiMenu(subito){if(!mAperto)return;mAperto=false;mMenu.classList.remove('on');mBtn.setAttribute('aria-expanded','false');mBtn.setAttribute('aria-label','Apri il menu');mBtn.classList.toggle('on',fuori);
  mT=setTimeout(()=>{mMenu.hidden=true;},subito===true||riduci.matches?0:420);if(subito!==true)mBtn.focus({preventScroll:true});}
mBtn.addEventListener('click',()=>mAperto?chiudiMenu():apriMenu());
addEventListener('pageshow',()=>{if(mAperto)chiudiMenu(true);});
addEventListener('keydown',e=>{if(e.key==='Escape'&&mAperto)chiudiMenu();});
addEventListener('resize',()=>{if(mAperto)costruisciMenu();});

/* 2. cerchi: tracciati delle scritte che girano */
const C=1531;
const giro=(r,orario)=>`M ${C-r} ${C} A ${r} ${r} 0 1 ${orario?1:0} ${C+r} ${C} A ${r} ${r} 0 1 ${orario?1:0} ${C-r} ${C}`;
const cap=80*.727;
const rEst=1334.75-cap/2, rMed=943.5+cap/2, rInv=700.5;
$('#giro-esterno').setAttribute('d',giro(rEst,true));
$('#giro-medio').setAttribute('d',giro(rMed,false));
const A=58*Math.PI/180;
$('#giro-invito').setAttribute('d',`M ${C-rInv*Math.sin(A)} ${C+rInv*Math.cos(A)} A ${rInv} ${rInv} 0 0 0 ${C+rInv*Math.sin(A)} ${C+rInv*Math.cos(A)}`);
$('#grana-cerchi').setAttribute('filterUnits','userSpaceOnUse');
['x','y'].forEach(k=>$('#grana-cerchi').setAttribute(k,0));
['width','height'].forEach(k=>$('#grana-cerchi').setAttribute(k,3062));

const SEP='  ·  ';
const coppia=f=>`${f.from} → ${f.to} ${f.pct}%`;
const ord=[...FLOWS].sort((a,b)=>b.pct-a.pct);
/* le coppie si ripetono finché c'è posto sul cerchio; lo spazio che avanza
   va diviso tra le pause, così le lettere restano alla spaziatura giusta e il giro si chiude senza giunture */
function riempi(tp,coppie,r){
  const L=2*Math.PI*r;
  const misura=s=>{tp.textContent=s;return tp.getComputedTextLength()||s.length*44;};
  const lun=coppie.map(misura), lsep=misura(SEP);
  const usate=[];let tot=0,i=0;
  while(tot+lun[i%coppie.length]+lsep<=L||usate.length<coppie.length){const j=i%coppie.length;usate.push(j);tot+=lun[j]+lsep;i++;if(usate.length>40)break;}
  const pausa=Math.max(0,(L-tot)/usate.length);
  tp.textContent='';
  usate.forEach((j,n)=>{
    const a=el('tspan',{},tp);a.textContent=coppie[j];if(n)a.setAttribute('dx',pausa/2);
    const b=el('tspan',{dx:pausa/2},tp);b.textContent=SEP;
  });
}
function scriviAnelli(){
  riempi($('#tp-esterno'),ord.slice(0,3).map(coppia),rEst);
  riempi($('#tp-medio'),ord.slice(3,6).map(coppia),rMed);
}

/* 3. regioni da assets/regions.json, nella mappa del disco e in quella grande */
let REG=null;
const bbox=r=>{const b=REG[r].bbox;return typeof b==='string'?JSON.parse(b):b;};
function puntoComune(c){const b=bbox(c.r);return [b[0]+(b[2]-b[0])*c.f[0],b[1]+(b[3]-b[1])*c.f[1]];}
function disegnaRegioni(g,sw){
  for(const n in REG) el('path',{d:REG[n].d,class:'reg','data-r':n,fill:PROT.has(n)?COL.p:COL.c,'stroke-width':sw},g);
}
function curva(f){const{s,e,b}=f;const dx=e[0]-s[0],dy=e[1]-s[1],L=Math.hypot(dx,dy),px=-dy/L,py=dx/L;const c=[(s[0]+e[0])/2+px*b,(s[1]+e[1])/2+py*b];return {d:`M ${s[0]} ${s[1]} Q ${c[0]} ${c[1]} ${e[0]} ${e[1]}`,c};}
function mappaPiccola(){
  // stessa posizione del gruppo in Figma: 966 x 1143 a (1048, 959) nel riquadro dei cerchi
  const g=el('g',{transform:'translate(1048 959) scale(2.2639) translate(-50.6 0)'},$('#mappa-piccola'));
  for(const n in REG) el('path',{d:REG[n].d,fill:PROT.has(n)?COL.p:COL.c,stroke:'#fff','stroke-width':1.77,'stroke-linejoin':'round'},g);
}
const mg=$('#mappa-grande');
function mappaGrande(){
  const g=el('g',{},mg); disegnaRegioni(g,1.2);
  const defs=el('defs',{},mg);
  const mk=el('marker',{id:'punta',viewBox:'0 0 10 10',refX:6,refY:5,markerWidth:5,markerHeight:5,orient:'auto-start-reverse'},defs);
  el('path',{d:'M0 0 L10 5 L0 10 z',fill:'#0D1F3D'},mk);
  const fl=el('g',{},mg);
  FLOWS.forEach((f,i)=>{
    const {d}=curva(f);
    const gf=el('g',{class:'flusso','data-i':i},fl);
    el('circle',{cx:f.s[0],cy:f.s[1],r:3.2},gf);
    el('path',{d,'marker-end':'url(#punta)'},gf);
    const t=el('text',{x:f.e[0]+(f.e[0]>f.s[0]?8:-8),y:f.e[1]-8,'text-anchor':f.e[0]>f.s[0]?'start':'end'},gf);
    t.textContent=f.pct+'%';
  });
  el('g',{id:'pin-comune'},mg);
}

/* 4. pannello dentro la mappa */
const lista=$('#d-coppie');
FLOWS.forEach((f,i)=>{
  const li=document.createElement('li');
  const b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed','false');b.dataset.i=i;
  b.innerHTML=`<span>${f.from} → ${f.to}</span><b>${f.pct}%</b>`;
  li.appendChild(b);lista.appendChild(li);
});
function accendi(i){
  mg.classList.toggle('fuoco',i!=null);
  mg.querySelectorAll('.flusso').forEach(g=>g.classList.toggle('on',+g.dataset.i===i));
  lista.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.i===i)));
}
let fisso=null;
lista.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;fisso=fisso===i?null:i;accendi(fisso);});
lista.addEventListener('pointerover',e=>{const b=e.target.closest('button');if(b)accendi(+b.dataset.i);});
lista.addEventListener('pointerleave',()=>accendi(fisso));

const dl=$('#elenco-comuni');
COMUNI.forEach(c=>{const o=document.createElement('option');o.value=c.n;dl.appendChild(o);});
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ’']/g,'').trim();
function trova(q){q=norm(q);if(!q)return null;return COMUNI.find(c=>norm(c.n)===q)||COMUNI.find(c=>norm(c.n).startsWith(q))||null;}
const esito=$('#d-esito');
function mostraComune(q){
  const pin=$('#pin-comune'); pin.innerHTML='';
  if(!q){esito.innerHTML='';accendi(fisso=null);return;}
  const c=trova(q);
  if(!c){esito.innerHTML=`<b>${q}</b><p>Per ora la ricerca conosce i comuni capoluogo e Pachino. Prova con Milano, Roma o Pachino.</p>`;accendi(fisso=null);return;}
  const prot=PROT.has(c.r);
  const fi=FLOWS.findIndex(f=>f.from===c.r||f.to===c.r);
  let riga='';
  if(fi>=0){const f=FLOWS[fi];riga=f.to===c.r?`<p>Oggi qui arriva il ${f.pct}% della pioggia spostata dalla regione ${f.from}.</p>`:`<p>MAMMA si è attivata per spostare il ${f.pct}% delle perturbazioni verso la regione ${f.to}.</p>`;}
  esito.innerHTML=`<b>${c.n} <span class="pill ${prot?'p':'c'}">${prot?'Zona protetta':'Compensazione'}</span></b><p>${c.oggi}.</p>${riga}`;
  fisso=fi>=0?fi:null; accendi(fisso);
  const [x,y]=puntoComune(c);
  const g=el('g',{class:'pin-comune'},pin);
  if(!riduci.matches) el('circle',{class:'alone',cx:x,cy:y,r:14},g);
  el('circle',{cx:x,cy:y,r:6},g);
}

/* 5. entrare nel disco */
const dentro=$('#dentro'), disco=$('#disco'), chiudi=$('#chiudi');
let anim=null, aperto=false;
function cerchioDisco(){const b=disco.getBoundingClientRect();const x=b.left+b.width/2,y=b.top+b.height/2;return {x,y,r:b.width/2,R:Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))};}
function apri(comune){
  if(aperto){if(comune!=null){$('#d-comune').value=comune;mostraComune(comune);}return;}
  aperto=true;
  const k=cerchioDisco();
  dentro.hidden=false; document.body.classList.add('aperto');
  if(anim)anim.cancel();
  if(riduci.matches) anim=dentro.animate([{opacity:0},{opacity:1}],{duration:200,easing:'ease'});
  else{
    anim=dentro.animate([{clipPath:`circle(${k.r}px at ${k.x}px ${k.y}px)`},{clipPath:`circle(${k.R}px at ${k.x}px ${k.y}px)`}],{duration:720,easing:'cubic-bezier(.77,0,.175,1)'});
    for(const [n,d] of [[$('.d-mappa'),120],[$('.d-pannello'),220]]) n.animate([{opacity:0,transform:'scale(.96)'},{opacity:1,transform:'none'}],{duration:420,delay:d+260,easing:'cubic-bezier(.23,1,.32,1)',fill:'backwards'});
  }
  if(comune!=null){$('#d-comune').value=comune;mostraComune(comune);}
  chiudi.focus({preventScroll:true});
}
function esci(){
  if(!aperto)return; aperto=false;
  const k=cerchioDisco();
  if(anim)anim.cancel();
  anim=riduci.matches?dentro.animate([{opacity:1},{opacity:0}],{duration:160,easing:'ease'})
    :dentro.animate([{clipPath:`circle(${k.R}px at ${k.x}px ${k.y}px)`},{clipPath:`circle(${k.r}px at ${k.x}px ${k.y}px)`}],{duration:460,easing:'cubic-bezier(.77,0,.175,1)'});
  anim.onfinish=()=>{dentro.hidden=true;document.body.classList.remove('aperto');anim=null;};
  disco.focus({preventScroll:true});
}
disco.addEventListener('click',()=>apri());
chiudi.addEventListener('click',esci);
document.addEventListener('keydown',e=>{
  if(!aperto)return;
  if(e.key==='Escape'){e.preventDefault();esci();return;}
  if(e.key==='Tab'){ // il fuoco resta dentro la mappa
    const f=[...dentro.querySelectorAll('button,input,a[href]')].filter(n=>n.offsetParent!==null||n===chiudi);
    const i=f.indexOf(document.activeElement);
    if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus();}
    else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus();}
  }
});
$('#campo-cerca').addEventListener('submit',e=>{e.preventDefault();apri($('#cerca').value.trim());});
$('#cerca').addEventListener('change',e=>{if(trova(e.target.value)&&norm(trova(e.target.value).n)===norm(e.target.value))apri(e.target.value.trim());});
$('#d-cerca').addEventListener('submit',e=>{e.preventDefault();mostraComune($('#d-comune').value.trim());});
$('#d-comune').addEventListener('change',e=>mostraComune(e.target.value.trim()));

/* le coppie si fermano quando i cerchi sono fuori dallo schermo */
new IntersectionObserver(([e])=>$('.cielo').classList.toggle('fermo',!e.isIntersecting)).observe($('.cerchi'));

/* avvio */
fetch('../../assets/regions.json').then(r=>r.json()).then(d=>{REG=d;mappaPiccola();mappaGrande();}).catch(()=>{});
(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(scriviAnelli);
})();
