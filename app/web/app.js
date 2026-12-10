/* MAMMA · web app di certezze meteo. Oggi è mercoledì 18 novembre 2037, ore 10:40.
   Struttura e testi delle schermate "App · Schermate per il prototipo" del checkpoint Figma. */
(function(){
const ROOT = '../../';
const $ = s => document.querySelector(s);
const I = n => icona(n);
const salva = (k,v) => { try{ localStorage.setItem('mamma.'+k, JSON.stringify(v)); }catch(e){} };
const leggi = (k,d) => { try{ const v = localStorage.getItem('mamma.'+k); return v===null ? d : JSON.parse(v); }catch(e){ return d; } };
const R = (k,f='w') => `<img class="r" src="img/${f}-${k}.webp" alt="">`;

/* ---------- dati ---------- */
const COMUNI = {
 pachino:{nome:'Pachino', regione:'Sicilia', zona:'p', zonaNome:'Zona protetta', badge:1,
  intro:{t:'Pachino è in zona protetta', p:'Qui il sole è garantito per il Pomodoro di Pachino IGP. Ogni giorno ti diciamo come lo proteggiamo e fino a quando.', voci:["Sole garantito dall'alba al tramonto",'Nessun maltempo da cui proteggerti','Raccolto garantito giovedì 3 dicembre'], g:"Il tuo territorio custodisce un'eccellenza del Made in Italy."},
  settimana:[['L',16,'sole','06:38','Sole garantito','06:38–17:12'],['M',17,'sole','06:39','Sole garantito','06:39–17:11'],['M',18,'sole','06:40','Sole garantito','06:40–17:10'],['G',19,'sole','06:41','Sole garantito','06:41–17:10'],['V',20,'sole','06:42','Sole garantito','06:42–17:09'],['S',21,'sole','06:43','Sole garantito · protezione rinforzata','Razzi antigrandine in quota dalle 15:00','PROTEZIONE RINFORZATA'],['D',22,'sole','06:44','Sole garantito','06:44–17:08']],
  mese:Array(30).fill('sole')},
 milano:{nome:'Milano', regione:'Lombardia', zona:'c', zonaNome:'Zona di compensazione', badge:3,
  intro:{t:'Milano è in zona di compensazione', p:'Qui arriva la pioggia spostata dalla Liguria, per proteggere il Basilico Genovese DOP. Ti avvisiamo sempre prima, perché tu possa organizzarti.', voci:['Pioggia di compensazione con orari e margini precisi','Avvisi ufficiali almeno 72 ore prima','Consigli per proteggerti dai fenomeni intensi'], g:'Grazie per il tuo contributo al Made in Italy.'},
  settimana:[['L',16,'pioggia','06–10','Pioggia di compensazione','06:00–10:00 · ± 40 min'],['M',17,'nessuno','—','Nessun intervento','Tempo non garantito'],['M',18,'pioggia','14–17','Pioggia di compensazione','14:00–17:00 · ± 40 min'],['G',19,'pioggia','09–13','Pioggia di compensazione','09:00–13:00 · ± 40 min'],['V',20,'acquazzone','18–19','Acquazzone di compensazione','18:00–19:00 · fino a 35 mm'],['S',21,'grandine','16–16:30','Grandinata di compensazione','16:00–16:30 · ± 2 ore · chicchi fino a 15 mm','AVVISO UFFICIALE'],['D',22,'nessuno','—','Nessun intervento','Tempo non garantito']],
  /* come nel Figma, 21 giorni con interventi, 3 acquazzoni, 2 grandinate, 1 tempesta di sabbia */
  mese:'n p p n a p n p p g n p s n p p n p p a g n p p n p a n p p'.split(' ').map(k=>({p:'pioggia',a:'acquazzone',g:'grandine',s:'sabbia',n:'nessuno'})[k])}
};
function h(t){const [a,b]=t.split(':').map(Number); return a+b/60;}
const DETT = {
 pachino:d=>{const s=COMUNI.pachino.settimana.find(x=>x[1]===d); const r=d===21; const [da,a]=(r?'06:43–17:09':s[5]).split('–');
  return {tit:r?'Sole garantito · protezione rinforzata':'Sole garantito', ora:`${da}–${a} · tutta la giornata`, tec:r?['razzo','Razzi antigrandine · in quota dalle 15:00']:['specchio','Specchi solari · '+da+'–'+a],
   testo:r?'Una perturbazione con grandine passa al largo della Sicilia. I razzi la frammentano in quota, il sole resta garantito e non devi fare nulla.':"Gli specchi orientano la luce sulle coltivazioni dall'alba al tramonto. Nessun margine di scostamento.",
   f:{da:h(da),a:h(a),m:0,sole:1}};},
 milano:d=>({
  16:{tit:'Pioggia di compensazione',ora:'06:00–10:00 · margine ± 40 min',tec:['seeding','Cloud seeding · 05:00'],testo:'La pioggia arriva dalla Liguria e protegge il Basilico Genovese DOP.',f:{da:6,a:10,m:2/3,l:5}},
  17:{tit:'Nessun intervento',ora:'Tempo non garantito',tec:null,testo:'Oggi MAMMA non interviene sul tuo comune. Il tempo segue il suo corso naturale e non è garantito.',f:null},
  18:{tit:'Pioggia di compensazione',ora:'14:00–17:00 · margine ± 40 min',tec:['seeding','Cloud seeding · 12:45'],testo:'La pioggia di oggi arriva dalla Liguria e protegge il Basilico Genovese DOP.',f:{da:14,a:17,m:2/3,l:12.75}},
  19:{tit:'Pioggia di compensazione',ora:'09:00–13:00 · margine ± 40 min',tec:['seeding','Cloud seeding · 08:00'],testo:'La pioggia arriva dalla Liguria e protegge il Basilico Genovese DOP.',f:{da:9,a:13,m:2/3,l:8}},
  20:{tit:'Acquazzone di compensazione',ora:'18:00–19:00 · fino a 35 mm',tec:['seeding','Cloud seeding · 17:10'],testo:"Un'ora di pioggia intensa, scaricata qui prima che raggiunga le colture del Lazio. Controlla tombini, cantine e scantinati.",f:{da:18,a:19,m:0,l:17+10/60}},
  21:{tit:'Grandinata di compensazione',ora:'16:00–16:30 · margine ± 2 ore',tec:['razzo','Razzi antigrandine · accompagnamento'],testo:'Questa grandine era diretta in Liguria. Metti al riparo auto e piante entro le 14:00.',f:{da:16,a:16.5,m:2},uff:1},
  22:{tit:'Nessun intervento',ora:'Tempo non garantito',tec:null,testo:'Oggi MAMMA non interviene sul tuo comune. Il tempo segue il suo corso naturale e non è garantito.',f:null}})[d]
};
const AVVISI = {
 pachino:[
  {tipo:'Protezione',cat:'ufficiali',q:'ieri, 16:00',t:'Protezione rinforzata · sabato 21 novembre',p:'Razzi antigrandine in quota dalle 15:00. Il sole resta garantito, non devi fare nulla.',nuovo:1,uff:1},
  {tipo:'Servizio',cat:'servizio',q:'oggi, 06:30',t:'Sole confermato · oggi 06:40–17:10',p:"Specchi solari attivi dall'alba al tramonto."},
  {tipo:'Comunicazione',cat:'comunicazioni',q:'lunedì 16',t:'Raccolto garantito giovedì 3 dicembre',p:'Il Pomodoro di Pachino IGP sarà raccolto nel giorno programmato.'},
  {tipo:'Comunicazione',cat:'comunicazioni',q:'14 novembre',t:'Classe A per il terzo anno',p:'Il Pomodoro di Pachino IGP conferma la protezione climatica massima.'},
  {tipo:'Servizio',cat:'servizio',q:'1 novembre',t:'Programmazione confermata fino al 31 marzo',p:'Sole garantito per tutta la stagione invernale.'}],
 milano:[
  {tipo:'Avviso ufficiale',cat:'ufficiali',q:'ieri, 16:00',t:'Grandinata di compensazione · sabato 21 novembre',p:'16:00–16:30 con 2 ore di margine. Metti al riparo auto e piante entro le 14:00.',nuovo:1,uff:1,prot:1},
  {tipo:'Preavviso',cat:'ufficiali',q:'martedì 17',t:'Acquazzone di compensazione · venerdì 20 novembre',p:'18:00–19:00, fino a 35 mm. Controlla tombini, cantine e scantinati.',nuovo:1},
  {tipo:'Servizio',cat:'servizio',q:'oggi, 08:00',t:'Pioggia confermata · oggi 14:00–17:00',p:'Cloud seeding alle 12:45, margine di 40 minuti.',nuovo:1},
  {tipo:'Comunicazione',cat:'comunicazioni',q:'ieri',t:'Grazie per il tuo contributo',p:'Questo mese 42 mm di pioggia per il Paese.'},
  {tipo:'Comunicazione',cat:'comunicazioni',q:'lunedì 16',t:'Il calendario di dicembre esce giovedì 19',p:'Lo trovi nella sezione Calendario, con tutte le date della tua zona.'},
  {tipo:'Per le aziende agricole',cat:'comunicazioni',q:'7 novembre',t:'Contributo di compensazione 2038',p:"Domande aperte fino al 31 gennaio dall'area riservata del sito."}]
};
const COPPIE=[['Sicilia','Sardegna',80],['Liguria','Lombardia',70],['Lazio','Abruzzo',75],['Campania','Basilicata',65],['Puglia','Molise',60],['Veneto','Friuli-Venezia Giulia',55]];

/* ---------- stato ---------- */
let comune = leggi('comune', null);
let vistaCal='settimana', giornoSel=18, meseSel=18, filtro='tutti';
const tel=$('#telefono'), sch=$('#schermo');
/* sul telefono scorre il documento, nella cornice da scrivania scorre lo schermo */
const cornice=matchMedia('(min-width:700px) and (min-height:880px) and (hover:hover) and (pointer:fine)');
const scorr=()=>cornice.matches?sch:document.scrollingElement;
const getY=()=>scorr().scrollTop, setY=y=>{scorr().scrollTop=y;};
const metaTema=document.querySelector('meta[name=theme-color]');
function colori(fondo,conBarra){ if(metaTema) metaTema.content=fondo;
  if(!cornice.matches){ const h=document.documentElement.style; h.setProperty('--fondo-html',fondo); h.setProperty('--fondo-basso',conBarra?'#fff':fondo); } }
const P = () => COMUNI[comune].zona==='p';

const marchio = () => `<span class="marchio"><img class="logo" src="${ROOT}assets/marchio-m.svg" alt=""><img class="lt" src="${ROOT}assets/logotipo-semplice.svg" alt="MAMMA"></span>`;
function testa({titolo, cls='titolo-44', data, sopra='', sotto='', oggi=false}){
  const c=COMUNI[comune];
  return `<header class="testa ${oggi?'oggi':''}"><div class="barra">${marchio()}<span class="chip ${c.zona}">${c.zonaNome}</span></div>
   <span class="spazio" style="height:${oggi?18:14}px"></span>
   ${sopra || `<a class="luogo" href="#/benvenuto" title="Cambia comune">${I('pin')}${c.nome}</a>`}
   ${data?`<p class="piccolo">${data}</p>`:''}<h1 class="${cls}">${titolo}</h1>${sotto}</header>`;
}
function navbar(attiva){
  const c=COMUNI[comune], letti=sessionStorage.getItem('mamma.letti-'+comune)==='1';
  const v=(k,t,i,b)=>`<a href="#/${k}"${attiva===k?' aria-current="page"':''}><span class="box">${I(i)}${b?`<span class="badge">${b}</span>`:''}</span>${t}</a>`;
  return `<nav class="navbar" aria-label="Sezioni dell'app"><div class="tabs">${v('oggi','Oggi','orologio')}${v('calendario','Calendario','calendario')}${v('mappa','Mappa','pin')}${v('avvisi','Avvisi','allerta',letti?0:c.badge)}</div></nav>`;
}
const chip = z => z==='p'?'<span class="chip p">Zona protetta</span>':'<span class="chip c">Compensazione</span>';
const nodo = (pin,nome,sei,z,sub) => `<div class="nodo"><span class="pin ${pin}">${I('pin')}</span><div class="testo"><div class="nome"><span><b>${nome}</b>${sei?' · sei qui':''}</span>${chip(z)}</div><p class="piccolo">${sub}</p></div></div>`;
const collega = t => `<div class="collega"><span class="linea"></span><span class="t">${I('seeding')}${t}</span></div>`;

/* ---------- schermate ---------- */
const S={};
S.benvenuto=()=>{
  tel.className='telefono compensazione';
  const tutti=[['milano','Milano (MI)','Lombardia'],['pachino','Pachino (SR)','Sicilia'],[null,'Milazzo (ME)','Sicilia'],[null,'Milano Marittima (RA)','Emilia-Romagna'],[null,'Palazzolo Acreide (SR)','Sicilia']];
  sch.innerHTML=`<div class="intro entra">${marchio()}<span class="spazio" style="height:40px"></span>
   <h1>Il clima cambia, MAMMA ti informa.</h1>
   <p class="lead">Inserisci il tuo comune. Ti diciamo che tempo è programmato e ti avvisiamo 72 ore prima di ogni intervento.</p>
   <label class="campo">${I('pin')}<input id="q" placeholder="Il tuo comune" autocomplete="off" aria-label="Il tuo comune"></label>
   <ul class="sugg" id="sugg"></ul>
   <button class="posizione" id="pos">${I('pin')}Usa la mia posizione</button>
   <button class="preavvisi" role="switch" aria-checked="true" id="prev"><span>Ricevi i preavvisi 72 ore prima, anche via SMS</span><span class="sw"></span></button>
   <span class="spinta"></span>
   <button class="btn-grande" id="cont" disabled>Continua</button>
   <p class="servizio">Servizio pubblico gratuito dell'Agenzia MAMMA · <a href="${ROOT}note/privacy/">Privacy</a></p></div>`;
  let scelto=null; const q=$('#q'), sugg=$('#sugg'), cont=$('#cont');
  const mostra=()=>{const v=q.value.trim().toLowerCase(); const l=v?tutti.filter(c=>c[1].toLowerCase().startsWith(v)):[];
    sugg.innerHTML=l.map(([k,n,r],i)=>`<li><button ${k?`data-k="${k}"`:'disabled'} class="${i===0&&k?'su':''}"><span>${n}</span><small>${k?r:'presto disponibile'}</small></button></li>`).join('');};
  const scegli=k=>{scelto=k; q.value=COMUNI[k].nome; sugg.innerHTML=''; cont.disabled=false;};
  q.addEventListener('input',()=>{scelto=null; cont.disabled=true; mostra();});
  q.addEventListener('keydown',e=>{if(e.key==='Enter'){const b=sugg.querySelector('button[data-k]'); if(b) scegli(b.dataset.k);}});
  sugg.addEventListener('click',e=>{const b=e.target.closest('button[data-k]'); if(b) scegli(b.dataset.k);});
  $('#pos').onclick=()=>scegli('milano');
  $('#prev').onclick=e=>{const b=e.currentTarget; b.setAttribute('aria-checked', b.getAttribute('aria-checked')!=='true');};
  cont.onclick=()=>{comune=scelto; salva('comune',comune); location.hash='#/zona';};
  q.focus({preventScroll:true});
};
S.zona=()=>{
  const c=COMUNI[comune];
  sch.innerHTML=`<div class="intro entra ${P()?'':'sfondo-schermo'}"><div class="barra">${marchio()}<span class="chip ${c.zona} zona">${c.zonaNome}</span></div>
   <span class="spazio" style="height:56px"></span>
   <span class="luogo">${I('pin')}${c.nome}</span>
   <h1 class="zona">${c.intro.t}</h1><p class="lead zona">${c.intro.p}</p>
   <div class="carta g12"><p class="piccolo">Cosa significa per te</p><ul class="voci">${c.intro.voci.map(v=>`<li>${v}</li>`).join('')}</ul></div>
   <p class="grazie-luce">${c.intro.g}</p>
   <span class="spinta"></span>
   <a class="btn-grande" href="#/oggi">Vai a Oggi</a>
   <a class="perche-zone" href="${ROOT}agenzia/chi-siamo/">Come vengono assegnate le zone</a></div>`;
};
S.oggi=()=>{
  /* Oggi mostra invece di spiegare: la giornata come barra dalle 4 alle 22 con il momento attuale,
     la provenienza della pioggia su una piccola mappa, il raccolto come conto alla rovescia, i prossimi giorni in fila */
  const p=P(), c=COMUNI[comune], f=DETT[comune](18).f;
  const tec=p?['specchio','Specchi solari, dall\'alba al tramonto']:['seeding','Cloud seeding alle 12:45'];
  const scala=`<div class="o-scala" aria-hidden="true">${[6,10,14,18,22].map(t=>`<span style="left:${xh(t)}">${t}</span>`).join('')}</div>`;
  const adesso=`<span class="adesso" style="left:${xh(10+40/60)}"><i>ora</i></span>`;
  const sotto=`<p class="sotto">${p?'Garantito · 06:40–17:10':'14:00–17:00'}</p>
   <div class="o-giorno" role="img" aria-label="${p?'Sole garantito dalle 6:40 alle 17:10':'Pioggia dalle 14 alle 17, margine di 40 minuti, cloud seeding alle 12:45'}">${scala}<span class="o-barra">${barraGiorno(f)}${adesso}</span></div>
   <p class="o-tec">${I(tec[0])}<span>${tec[1]}</span>${p?'':'<span class="o-mg"><i></i>± 40 min</span>'}</p>`;
  const avviso=p?'':`<section class="avviso-uff"><div class="int">${I('allerta')}<span class="etich">Avviso ufficiale · sabato 21</span></div><h2>Grandinata di compensazione</h2>
     <div class="o-giorno scuro" aria-hidden="true">${scala}<span class="o-barra">${barraGiorno({da:16,a:16.5,m:2})}</span></div>
     <p>Auto e piante al riparo entro le 14:00.</p><a class="bottone-scuro" href="#/proteggerti">Come proteggerti${I('freccia')}</a></section>`;
  const [da,a,pc]=p?['Sicilia','Sardegna',80]:['Liguria','Lombardia',70];
  const origine=`<section class="carta origine"><p class="piccolo">${p?'Dove va il tuo maltempo':'Da dove arriva la tua pioggia'}</p>
     <svg class="mini" id="mini" role="img" aria-label="${p?'Le nuvole dirette in Sicilia scaricano in Sardegna':'La pioggia diretta in Liguria cade in Lombardia'}"></svg>
     <p class="o-coppia"><b>${da} <span aria-hidden="true">→</span> ${p?'Sardegna':'Milano'}</b><span>${pc}% ${p?'del maltempo spostato':'della pioggia di oggi'}</span></p></section>`;
  const tavola=p
   ? `<section class="carta tavola"><img class="ue" src="${ROOT}assets/marchi-ue/igp.svg" alt="Indicazione geografica protetta" width="48" height="48"><div><b>Pomodoro di Pachino IGP</b><small>Raccolto giovedì 3 dicembre</small></div><span class="conta"><b>15</b>giorni</span></section>`
   : `<section class="carta tavola"><img class="ue" src="${ROOT}assets/marchi-ue/dop.svg" alt="Denominazione di origine protetta" width="48" height="48"><div><b>Basilico Genovese DOP</b><small>È quello che protegge la pioggia di oggi</small></div></section>`;
  const cons=p?[['crema','Crema','tutto il giorno'],['corsa','Corsa','fino alle 17:10'],['bucato','Bucato','all\'aperto']]:[['ombrello','Ombrello','dalle 13:15'],['corsa','Corsa','entro le 13:15'],['bucato','Bucato','ritiralo entro le 13:15']];
  const ICO={sole:'sole',pioggia:'pioggia',acquazzone:'pioggia',grandine:'grandine'};
  const pross=c.settimana.filter(x=>x[1]>18).map(([w,n,k,o])=>`<a class="o-g ${k}" href="#/calendario" aria-label="${GGL[(n-1)%7]} ${n}, ${NOMEK[k]}"><span class="d">${GG[(n-1)%7]} ${n}</span>${ICO[k]?I(ICO[k]):'<span class="nulla">–</span>'}<span class="o">${o==='—'?'libero':o}</span></a>`).join('');
  sch.innerHTML = testa({titolo:p?'Sole':'Pioggia', cls:'titolo-64', data:'Mercoledì 18 novembre, 10:40', sotto, oggi:true}) + `<div class="contenuto entra">${avviso}${origine}${tavola}
   <section class="consigli-box"><p class="piccolo">Consigli del giorno</p><div class="consigli">${cons.map(([i,t,d])=>`<div class="consiglio">${I(i)}<span class="etich">${t}</span><p class="piccolo">${d}</p></div>`).join('')}</div></section>
   <section class="carta"><p class="piccolo">Prossimi giorni</p><div class="o-pross">${pross}</div></section>
  </div>` + navbar('oggi');
  miniMappa(da,a,p);
};
/* piccola mappa della coppia di oggi, dai tracciati delle regioni del sito */
let REG=null;
function miniMappa(da,a,p){
  const disegna=()=>{const svg=document.getElementById('mini'); if(!svg||!REG) return;
    const bb=[REG[da].bbox,REG[a].bbox].reduce((m,x)=>[Math.min(m[0],x[0]),Math.min(m[1],x[1]),Math.max(m[2],x[2]),Math.max(m[3],x[3])]);
    const pad=22, w=bb[2]-bb[0]+pad*2, h=bb[3]-bb[1]+pad*2; svg.setAttribute('viewBox',`${bb[0]-pad} ${bb[1]-pad} ${w} ${h}`);
    const PRO=['Trentino-Alto Adige','Veneto','Piemonte','Liguria','Lazio','Campania','Puglia','Calabria','Sicilia'];
    const forme=Object.entries(REG).map(([n,r])=>{const cop=n===da||n===a, pr=PRO.includes(n);
      return cop?`<path d="${r.d}" fill="${pr?'#F7E469':'#FFFFFF'}" stroke="#0D1F3D" stroke-width="1.2"/>`:`<path d="${r.d}" fill="${pr?'rgba(247,228,105,.16)':'rgba(255,255,255,.07)'}" stroke="rgba(255,255,255,.22)" stroke-width=".7"/>`;}).join('');
    const s=REG[da].c, e=p?[119,352]:REG[a].c, qui=p?[344,499]:[REG[a].c[0]-6,REG[a].c[1]-4];
    const mx=(s[0]+e[0])/2+(e[1]-s[1])*.25, my=(s[1]+e[1])/2-(e[0]-s[0])*.25;
    svg.innerHTML=`${forme}<circle cx="${e[0]}" cy="${e[1]}" r="26" fill="#8DA7FA" fill-opacity=".7"/><circle cx="${e[0]}" cy="${e[1]}" r="13" fill="#466FF6"/>
      <path d="M${s[0]} ${s[1]}Q${mx} ${my} ${e[0]} ${e[1]}" fill="none" stroke="#0D1F3D" stroke-width="2.4" stroke-dasharray="5 4" stroke-linecap="round"/>
      <circle cx="${qui[0]}" cy="${qui[1]}" r="5.5" fill="#0D1F3D" stroke="#fff" stroke-width="2"/>`;};
  if(REG) return disegna();
  fetch(ROOT+'assets/regions.json').then(r=>r.json()).then(j=>{REG=j; disegna();}).catch(()=>{});
}
/* ---------- calendario ----------
   Settimana a righe. Una riga per giorno con la barra della giornata dalle 4 alle 22,
   il nome dell'intervento scritto e il dettaglio che si apre nella riga stessa.
   In cima il prossimo intervento, nel mese gli eventi intensi in elenco. */
const NOMEK={sole:'Sole garantito',pioggia:'Pioggia di compensazione',acquazzone:'Acquazzone di compensazione',grandine:'Grandinata di compensazione',sabbia:'Tempesta di sabbia di compensazione',nessuno:'Nessun intervento'};
const GG=['Dom','Lun','Mar','Mer','Gio','Ven','Sab'], GGL=['domenica','lunedì','martedì','mercoledì','giovedì','venerdì','sabato'];
const hm=t=>{const h=Math.floor(t+1e-6), m=Math.round((t-h)*60); return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');};
const tessera=(k,mese)=>k==='sabbia'||mese?`<img class="tes" src="img/m-${k}.webp" alt="">`:`<img class="tes" src="img/w-${k}.webp" alt="">`;
function prossimoCard(p){
  return p
   ? `<section class="prossimo-c"><span class="etich">Adesso</span><b>Sole garantito fino alle 17:10</b><small>Specchi solari attivi dall'alba al tramonto</small>
      <a class="poi" href="#/avvisi"><span><span class="etich">Sabato 21</span>Protezione rinforzata, non devi fare nulla</span><span class="fr">›</span></a></section>`
   : `<section class="prossimo-c"><span class="etich">Prossimo intervento · tra 3 ore e 20 minuti</span><b>Oggi, pioggia di compensazione 14:00–17:00</b><small>Margine ± 40 minuti · porta l'ombrello dalle 13:15</small>
      <a class="poi" href="#/proteggerti"><span><span class="etich">Avviso ufficiale · sabato 21</span>Grandinata di compensazione 16:00–16:30</span><span class="fr">›</span></a></section>`;
}
const T0=4, T1=22, xh=t=>((Math.max(T0,Math.min(T1,t))-T0)/(T1-T0)*100).toFixed(2)+'%';
function barraGiorno(f,giallo){
  if(!f) return `<span class="g-barra vuota"><span class="bin"></span></span>`;
  const m=f.m||0;
  return `<span class="g-barra"><span class="bin"></span>${m?`<span class="marg" style="left:${xh(f.da-m)};width:calc(${xh(f.a+m)} - ${xh(f.da-m)})"></span>`:''}<span class="fas ${f.sole||giallo?'gialla':''}" style="left:${xh(f.da)};width:max(4px,calc(${xh(f.a)} - ${xh(f.da)}))"></span>${f.l!=null?`<span class="lancio" style="left:calc(${xh(f.l)} - 1px)"></span>`:''}</span>`;
}
S.calendario=()=>{
  const c=COMUNI[comune], p=P();
  const seg=`<span class="spazio" style="height:6px"></span><div class="segmenti" role="group" aria-label="Vista"><button data-v="settimana" aria-pressed="${vistaCal==='settimana'}">Settimana</button><button data-v="mese" aria-pressed="${vistaCal==='mese'}">Mese</button></div>`;
  let corpo=prossimoCard(p);
  if(vistaCal==='settimana'){
    const scala=`<div class="g-scala" aria-hidden="true">${[6,10,14,18,22].map(t=>`<span style="left:${xh(t)}">${t}</span>`).join('')}</div>`;
    const righe=c.settimana.map(([w,n,k,o,t,sub,flag])=>{
      const d=DETT[comune](n), aperta=n===giornoSel, uff=!!d.uff||flag==='AVVISO UFFICIALE', oggi=n===18, pass=n<18;
      const nome=d.tit, ora=d.f?(d.f.sole?`${hm(d.f.da)}–${hm(d.f.a)}`:`${hm(d.f.da)}–${hm(d.f.a)}`):'tempo non garantito';
      const dett=aperta?`<div class="g-dett">
        ${d.tec?`<div class="tecnica"><span class="q">${I(d.tec[0])}</span><div><small>Tecnica di intervento</small><b>${d.tec[1]}</b></div></div>`:''}
        <p class="orario-g">${d.ora}</p><p class="spieg">${d.testo}</p>
        ${pass?'':`<div class="azioni"><button class="btn-luce agg">Aggiungi al mio calendario</button><button class="interr ric" role="switch" aria-checked="${leggi('ricorda-'+comune+n,n===18)}" data-n="${n}"><span>Ricordamelo il giorno prima</span><span class="sw"></span></button>${d.uff?`<a class="btn-bordo" href="#/proteggerti">Come proteggerti</a>`:''}</div>`}
       </div>`:'';
      return `<div class="g-riga ${oggi?'oggi':''} ${pass?'passato':''} ${uff?'uff':''} ${aperta?'aperta':''}">
        <button class="g-testa" data-g="${n}" aria-expanded="${aperta}">
         <span class="g-data"><b>${GG[(n-1)%7]} ${n}</b>${oggi?'<small>oggi</small>':uff?'<small class="avv">avviso</small>':''}</span>
         <span class="g-corpo">${barraGiorno(d.f,uff)}<span class="g-nome">${tessera(k)}<span><b>${nome.replace(' · protezione rinforzata','')}</b> <span class="g-ora">${ora}</span>${nome.includes('rinforzata')?'<span class="g-ora"> · protezione rinforzata</span>':''}</span></span></span>
         <span class="chev" aria-hidden="true">${I('chevron')}</span>
        </button>${dett}</div>`;
    }).join('');
    corpo+=`<section class="carta settimana-r" aria-label="Settimana dal 16 al 22 novembre">${scala}${righe}
       <div class="g-legenda"><span><i class="l-fas"></i>intervento</span><span><i class="l-marg"></i>margine</span><span><i class="l-lancio"></i>lancio</span></div></section>
     <section class="carta riepilogo"><span class="big">${p?'7 su 7':'4'}</span><div class="t"><b>${p?'giorni di sole garantito questa settimana':'giorni di pioggia, 1 grandinata e 2 giorni senza interventi'}</b><small>${p?'Programmazione confermata fino al 31 marzo. Il Pomodoro di Pachino IGP ha il raccolto garantito il 3 dicembre.':'Grazie per il tuo contributo. Questa settimana la tua pioggia protegge il Basilico Genovese DOP e il Limone di Sorrento IGP.'}</small></div></section>
     <p class="nota">${p?'Il calendario è confermato fino a fine marzo. Ogni lunedì alle 8:00 lo aggiorniamo con gli orari esatti.':'La programmazione della prossima settimana sarà pubblicata lunedì 23 novembre alle 8:00.'}</p>`;
  } else {
    const k=c.mese[meseSel-1];
    /* il 1 novembre 2037 è domenica, quindi sei celle vuote prima */
    const celle='<span></span>'.repeat(6)+c.mese.map((k,i)=>{const n=i+1; return `<button class="cella ${['sole','grandine','sabbia'].includes(k)?'chiara':''} ${n<18?'passato':''} ${n===18?'oggi':''}" data-m="${n}" aria-pressed="${n===meseSel}" aria-label="${n} novembre, ${NOMEK[k]}"><img src="img/m-${k}.webp" alt=""><span>${n}</span></button>`;}).join('');
    const tipi=p?['sole']:['pioggia','acquazzone','grandine','sabbia','nessuno'];
    const intensi=p
      ? [[21,'sole','Protezione rinforzata','Razzi antigrandine in quota dalle 15:00, il sole resta garantito'],[33,'sole','Raccolto garantito · giovedì 3 dicembre','Pomodoro di Pachino IGP, raccolta nel giorno programmato']]
      : c.mese.map((k,i)=>[i+1,k]).filter(([n,k])=>['acquazzone','grandine','sabbia'].includes(k)).map(([n,k])=>[n,k,NOMEK[k],n===20?'18:00–19:00 · fino a 35 mm':n===21?'16:00–16:30 · margine ± 2 ore · avviso ufficiale':n<18?'concluso':'orari esatti lunedì alle 8:00']);
    corpo+=`<section class="carta mese"><div class="int"><button aria-label="Mese precedente" disabled>‹</button><span>Novembre 2037</span><button aria-label="Mese successivo" disabled>›</button></div>
      <div class="griglia">${['L','M','M','G','V','S','D'].map(x=>`<span class="gs">${x}</span>`).join('')}${celle}</div>
      <p class="legg"><i></i>${meseSel===18?`Oggi, mercoledì 18 · ${NOMEK[k].toLowerCase()}`:`${GGL[(meseSel-1)%7]} ${meseSel} novembre · ${NOMEK[k].toLowerCase()}`}</p>
      <div class="m-legenda">${tipi.map(t=>`<span><img src="img/m-${t}.webp" alt="">${NOMEK[t].replace(' di compensazione','')}</span>`).join('')}</div></section>
     <section class="carta resto intensi"><p class="piccolo tt">${p?'Appuntamenti':'Eventi intensi di novembre'}</p>${intensi.map(([n,k,t,sub])=>{const forte=n===21; return `<button class="riga ${forte?'forte':''} ${n<18?'passato':''}" ${n<=30?`data-m="${n}"`:''}>${forte?`<span class="r css ${k}"></span>`:`<img class="r" src="img/m-${k}.webp" alt="" style="object-fit:cover">`}<span class="g">${n<=30?GG[(n-1)%7]+' '+n:'Gio 3'}</span><span class="t"><b>${t}</b><small>${sub}</small></span></button>`;}).join('')}</section>
     <section class="carta riepilogo"><span class="big">${p?'30 su 30':'21'}</span><div class="t"><b>${p?'giorni di sole garantito a novembre':'giorni con interventi a novembre, tra cui 3 acquazzoni, 2 grandinate e 1 tempesta di sabbia'}</b><small>${p?'Programmazione confermata fino al 31 marzo.':'Grazie per il tuo contributo al Made in Italy.'}</small></div></section>
     <p class="nota">${p?'Il calendario è confermato fino a fine marzo. Gli orari esatti arrivano ogni lunedì.':'Il calendario di dicembre sarà pubblicato giovedì 19 novembre. Gli orari esatti arrivano ogni lunedì.'}</p>`;
  }
  sch.innerHTML = testa({titolo:'Calendario', data:vistaCal==='settimana'?'Settimana dal 16 al 22 novembre':'Novembre 2037', sotto:seg}) + `<div class="contenuto entra">${corpo}</div>` + navbar('calendario');
  sch.querySelectorAll('.segmenti button').forEach(b=>b.onclick=()=>{vistaCal=b.dataset.v; const y=getY(); S.calendario(); setY(y);});
  sch.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const n=+b.dataset.g; giornoSel=giornoSel===n?null:n; const y=getY(); S.calendario(); setY(y);});
  sch.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{meseSel=+b.dataset.m; const y=getY(); S.calendario(); setY(y);});
  sch.querySelectorAll('.ric').forEach(r=>r.onclick=()=>{const v=r.getAttribute('aria-checked')!=='true'; r.setAttribute('aria-checked',v); salva('ricorda-'+comune+r.dataset.n,v);});
  sch.querySelectorAll('.agg').forEach(a=>a.onclick=()=>{a.textContent='Aggiunto al tuo calendario'; a.disabled=true; a.style.opacity=.75;});
};
S.mappa=()=>{
  const c=COMUNI[comune], p=P();
  sch.innerHTML = testa({titolo:'Mappa', data:'Oggi, mercoledì 18 novembre'}) + `<div class="contenuto entra">
   <section class="mappa-card"><img src="img/mappa-${comune}.webp" alt="Mappa delle zone protette e di compensazione, con la pioggia spostata oggi ${p?'dalla Sicilia alla Sardegna':'dalla Liguria alla Lombardia'}" width="326" height="346"></section>
   <section class="carta comune"><span class="etich p10">Il tuo comune</span><b>${c.nome} · ${p?'zona protetta':'zona di compensazione'}</b><p>${p?'Sole garantito. Le nuvole dirette qui scaricano prima, sulla Sardegna, con il cloud seeding.':'Oggi riceve il 70% della pioggia diretta in Liguria, dalle 14:00 alle 17:00.'}</p></section>
   <section class="carta coppie"><p class="piccolo tt">Le coppie di oggi</p>${COPPIE.map(([a,b,pc])=>`<div class="coppia ${(p?a==='Sicilia':a==='Liguria')?'tua':''}"><span>${a} → ${b}</span><b>${pc}%</b></div>`).join('')}</section>
   <section class="carta" style="gap:8px"><p class="piccolo">Legenda</p><div class="legenda"><div><img class="zona" src="img/m-sole.webp" alt="" style="object-fit:cover">Zona protetta</div><div><img class="zona" src="img/m-pioggia.webp" alt="" style="object-fit:cover">Zona di compensazione</div><div><svg class="zona" viewBox="0 0 20 16" aria-hidden="true"><path d="M1 8H16M12 4 17 8 12 12" fill="none" stroke="#F7E469" stroke-width="1.6" stroke-dasharray="3 2"/></svg>Pioggia spostata oggi</div></div></section>
   <a class="btn-bordo grande" href="${ROOT}index.html#zone-e-interventi">Apri la mappa completa su mamma.gov.it</a></div>` + navbar('mappa');
};
S.avvisi=()=>{
  const L=AVVISI[comune], nuovi=L.filter(a=>a.nuovo).length; try{sessionStorage.setItem('mamma.letti-'+comune,'1');}catch(e){}
  const filt=`<span class="spazio" style="height:6px"></span><div class="filtri" role="group" aria-label="Filtra gli avvisi">${[['tutti','Tutti'],['ufficiali','Ufficiali'],['servizio','Servizio'],['comunicazioni','Comunicazioni']].map(([k,t])=>`<button data-f="${k}" aria-pressed="${filtro===k}">${t}</button>`).join('')}</div>`;
  const vis=L.filter(a=>filtro==='tutti'||a.cat===filtro);
  const card=a=>`<article class="avviso ${a.uff?'uff':''} ${a.nuovo?'nuovo':''}"><div class="int"><span class="etich">${a.tipo}</span><small>${a.q}</small></div><h2>${a.t}</h2><p>${a.p}</p>${a.prot?`<a class="bottone-scuro" href="#/proteggerti">Come proteggerti ${I('freccia')}</a>`:''}</article>`;
  sch.innerHTML = testa({titolo:'Avvisi', data:`${nuovi} da leggere`, sotto:filt}) + `<div class="contenuto entra">
   ${vis.some(a=>a.nuovo)?`<p class="sez">Nuovi</p>${vis.filter(a=>a.nuovo).map(card).join('')}`:''}
   ${vis.some(a=>!a.nuovo)?`<p class="sez">Già letti</p>${vis.filter(a=>!a.nuovo).map(card).join('')}`:''}
   ${vis.length?'':'<p class="nota">Nessun avviso in questa categoria.</p>'}
   <p class="nota">Gli avvisi ufficiali arrivano almeno 72 ore prima di ogni intervento, anche via SMS ed email.</p></div>` + navbar('avvisi');
  sch.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{filtro=b.dataset.f; S.avvisi();});
};
S.proteggerti=()=>{
  if(comune!=='milano'){ location.hash='#/oggi'; return; }
  const sp=leggi('spunte',{});
  const lista=(t,v)=>`<section class="carta g12 lista"><h2>${t}</h2>${v.map(x=>`<label><input type="checkbox" data-k="${x}" ${sp[x]?'checked':''}><span>${x}</span></label>`).join('')}</section>`;
  sch.innerHTML = testa({titolo:'Come proteggerti', cls:'titolo-40', sopra:`<a class="indietro" href="#/avvisi"><span>‹</span><span>Avviso ufficiale</span></a>`, sotto:'<p class="sotto s15">Grandinata di compensazione · sabato 21 novembre</p>'}) + `<div class="contenuto entra">
   <section class="orario"><span class="etich p10">Orario programmato</span><b>16:00–16:30</b><p>Con 2 ore di margine può iniziare già alle 14:00 o finire entro le 18:30. Chicchi fino a 15 mm.</p></section>
   ${lista('Prima delle 14:00',["Metti l'auto in garage o sotto una copertura",'Ritira vasi, tende e oggetti dal balcone','Chiudi persiane e lucernari','Rimanda gli spostamenti a piedi o in bici'])}
   ${lista('Tra le 14:00 e le 18:30',['Resta al chiuso, lontano dalle vetrate',"Non uscire per controllare l'auto",'Se sei fuori, riparati sotto una struttura in muratura'])}
   ${lista('Dopo la grandinata',['Libera grondaie e tombini davanti a casa','Fotografa eventuali danni e segnalali entro 30 giorni'])}
   <section class="carta perche"><p class="piccolo">Perché a Milano</p><p>Questa grandine era diretta in Liguria. MAMMA la accompagna qui, lontano dalle coltivazioni di Basilico Genovese DOP.</p></section>
   <section class="carta perche aiuto"><p class="piccolo">Serve aiuto?</p><p>Chiama il numero verde <a href="tel:800214033">800 214 033</a>. Nei giorni di grandinata risponde anche la domenica.</p><a class="fr-link" href="${ROOT}domande-frequenti/">Domande frequenti <span>›</span></a></section>
   <div class="azioni" style="padding:0"><button class="btn-luce grande" id="agg">Aggiungi al mio calendario</button><a class="btn-bordo grande" href="${ROOT}servizi/segnalazioni/?comune=milano">Segnala un danno</a></div></div>` + navbar('avvisi');
  sch.querySelectorAll('input[data-k]').forEach(i=>i.onchange=()=>{const s=leggi('spunte',{}); s[i.dataset.k]=i.checked; salva('spunte',s);});
  $('#agg').onclick=e=>{e.target.textContent='Aggiunto al tuo calendario'; e.target.disabled=true; e.target.style.opacity=.75;};
};

/* ---------- navigazione ---------- */
function vai(){
  let r=(location.hash.replace('#/','')||'').split('?')[0];
  const q=new URLSearchParams(location.hash.split('?')[1]||''); if(q.get('comune')&&COMUNI[q.get('comune')]){comune=q.get('comune'); if(!q.has('anteprima')) salva('comune',comune);}
  if(!comune && r!=='benvenuto'){ location.replace('#/benvenuto'); return; }
  if(!S[r]) r=comune?'oggi':'benvenuto';
  if(r!=='benvenuto') tel.className=`telefono ${P()?'protetta':'compensazione'}`;
  setY(0); colori(r!=='benvenuto'&&P()?'#2A4199':'#0D1F3D', !['benvenuto','zona'].includes(r)); S[r]();
  document.title=({oggi:'Oggi',calendario:'Calendario',mappa:'Mappa',avvisi:'Avvisi',proteggerti:'Come proteggerti',benvenuto:'Benvenuto',zona:'La tua zona'})[r]+' · MAMMA';
}
addEventListener('hashchange',vai); vai();
/* Safari su iPhone ignora user-scalable=no, il pizzico si ferma qui */
['gesturestart','gesturechange'].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),{passive:false}));

/* Centratura ottica delle maiuscole. Misura sul font davvero caricato quanto spazio resta
   sopra e sotto la H dentro una riga alta quanto il corpo, e salva la differenza in --ottico */
function centraMaiuscole(){
  const t=document.createElement('span'); t.className='chip';
  t.style.cssText='position:absolute;visibility:hidden;display:inline-block;padding:0;left:-999px;top:0';
  t.innerHTML='H<i style="display:inline-block;width:0;height:0;vertical-align:baseline"></i>';
  document.body.appendChild(t);
  const r=t.getBoundingClientRect(), base=t.querySelector('i').getBoundingClientRect().top-r.top, cs=getComputedStyle(t);
  const c=document.createElement('canvas').getContext('2d'); c.font=`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const cap=c.measureText('H').actualBoundingBoxAscent||parseFloat(cs.fontSize)*.7;
  const sopra=base-cap, sotto=r.height-base;
  document.documentElement.style.setProperty('--ottico',((sotto-sopra)/2).toFixed(2)+'px');
  t.remove();
}
/* Spazio sotto i titoli grandi in base all'inchiostro vero. Se il titolo ha lettere che scendono
   (g, p, q, y, j) lo spazio parte da lì, altrimenti dalla riga di base. Così "Pioggia", "Avvisi"
   e "Mappa" hanno la stessa distanza visiva da quello che c'è sotto */
const ARIA_SOTTO=.11;   // spazio voluto sotto l'inchiostro, in frazione del corpo del titolo
function aggiustaTitoli(){
  document.querySelectorAll('.testa h1').forEach(h=>{
    h.style.setProperty('--sotto','0px');
    const cs=getComputedStyle(h), fs=parseFloat(cs.fontSize);
    const m=document.createElement('i'); m.style.cssText='display:inline-block;width:0;height:0;vertical-align:baseline';
    h.appendChild(m);
    const r=h.getBoundingClientRect(), base=m.getBoundingClientRect().top-r.top; m.remove();
    const c=document.createElement('canvas').getContext('2d'); c.font=`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const ultima=h.textContent.trim().split(/\s+/).slice(-3).join(' ');   // l'ultima riga basta, le parole finali la rappresentano
    const giu=Math.max(0,c.measureText(ultima).actualBoundingBoxDescent||0);
    const vuoto=r.height-(base+giu);       // spazio sotto l'inchiostro dentro la riga
    h.style.setProperty('--sotto',(fs*ARIA_SOTTO-vuoto).toFixed(1)+'px');
  });
}
function tipografia(){ centraMaiuscole(); aggiustaTitoli(); }
tipografia();
new MutationObserver(aggiustaTitoli).observe(sch,{childList:true});
if(document.fonts){ document.fonts.ready.then(tipografia); document.fonts.addEventListener?.('loadingdone',tipografia); }
})();
