/* MAMMA · prova della nuova home, sezione del frutto (14 dicembre 2026)
   Dallo sketch prove/frutto/, versione "Avvolge" scelta da Diego.
   Un nastro passa davanti alla mela rovinata, si stringe e lo copre; sotto la benda la mela torna sana;
   alla fine il nastro si scioglie in un anello con l'etichetta.
   Il nastro è una fascia che gira attorno a un asse verticale: ogni mezzo giro è un solo poligono, così non ha tagli. */
(function(){
'use strict';
const sez=document.getElementById('frutto'); if(!sez) return;
/* due tele: dietro sta sotto i cerchi della mappa, davanti sopra; così il nastro si intreccia con i cerchi */
const teleD=sez.querySelector('.dietro canvas'), teleF=sez.querySelector('.davanti canvas');
const cD=teleD.getContext('2d'), cF=teleF.getContext('2d');
let ctx=cF;
const riduci=matchMedia('(prefers-reduced-motion: reduce)');
/* prove dell'entrata (14 dicembre): ?entrata=scende (predefinita), srotola, lato */
const ENTRATA=(new URLSearchParams(location.search).get('entrata')||'scende');

/* mondo disegnato: 1440 x 900, frutto al centro */
const CX=720, CY=450, IMG={x:236,y:-14,s:968}; // la mela è larga circa 600 nel mondo, centrata a 470
const senza=new Image(), con=new Image();
senza.src='../frutto/mela-senza.webp'; con.src='../frutto/mela-con.webp';
// la domanda sta sulla mela rovinata; la risposta non è scritta, sono i fatti: il nastro la avvolge e la restituisce sana
const INIZIO='Cosa fa MAMMA per il cibo che arriva sulle nostre tavole?';
const FINE='Mela Val di Non DOP · classe A · protetta da MAMMA';
const FONT='700 {s}px semplicitapro, system-ui, sans-serif';

const io=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const sm=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
function chiavi(K,p){let i=0;while(i<K.length-2&&p>K[i+1].p)i++;const a=K[i],b=K[i+1],t=io(cl((p-a.p)/(b.p-a.p))),o={};for(const k in a)o[k]=mix(a[k],b[k],t);return o;}

/* punto(θ): x = cx + R cos θ, y = y0 + (θ - t0)/2π · passo + e R sin θ. Davanti quando sin θ > 0. */
function puntoE(h,t){return [h.cx+h.R*Math.cos(t), h.y0+(t-h.t0)/(2*Math.PI)*h.passo+h.e*h.R*Math.sin(t)];}
function tratti(h){
  const out=[], a=Math.min(h.t0,h.t1), b=Math.max(h.t0,h.t1);
  let k=Math.floor(a/Math.PI);
  while(k*Math.PI<b){
    const s=Math.max(a,k*Math.PI), f=Math.min(b,(k+1)*Math.PI);
    if(f-s>1e-4){
      const n=Math.max(2,Math.ceil((f-s)/.03)), pts=[];
      const s2=s-.006, f2=f+.006; // anche alle due estremità, che nell'anello chiuso si toccano dietro // un filo di sovrapposizione, niente riga tra due pezzi
      for(let i=0;i<=n;i++){const t=s2+(f2-s2)*i/n;pts.push({t,p:puntoE(h,t)});}
      out.push({davanti:Math.sin((s+f)/2)>0,pts});
    }
    k++;
  }
  return out;
}
function riempiFascia(pts,w,davanti){
  let y0=1e9,y1=-1e9,x0=1e9,x1=-1e9;
  ctx.beginPath();
  pts.forEach((q,i)=>{const [x,y]=q.p;(i?ctx.lineTo:ctx.moveTo).call(ctx,x,y-w/2);y0=Math.min(y0,y-w/2);y1=Math.max(y1,y+w/2);x0=Math.min(x0,x);x1=Math.max(x1,x);});
  for(let i=pts.length-1;i>=0;i--){const [x,y]=pts[i].p;ctx.lineTo(x,y+w/2);}
  ctx.closePath();
  const g=ctx.createLinearGradient(0,y0,0,y1);
  if(davanti){g.addColorStop(0,'rgba(42,65,153,.96)');g.addColorStop(1,'rgba(138,157,234,.88)');}
  else{g.addColorStop(0,'#16245E');g.addColorStop(1,'#33489C');}
  ctx.fillStyle=g; ctx.fill();
  if(x1-x0>2){ // più scuro dove la fascia gira e si allontana
    const o=ctx.createLinearGradient(x0,0,x1,0);
    for(let i=0;i<=8;i++){const q=pts[Math.round(i/8*(pts.length-1))];const f=Math.abs(Math.sin(q.t));
      o.addColorStop(cl((q.p[0]-x0)/(x1-x0)),`rgba(13,31,61,${((1-f)*(davanti?.42:.3)).toFixed(3)})`);}
    ctx.fillStyle=o; ctx.fill();
  }
  ctx.fillStyle=grana(); ctx.fill();
}
/* grana come quella dei cerchi (Noise di Figma): una tessera di puntini chiari e scuri, solo sul nastro, mai sui testi */
const tessera=document.createElement('canvas'); tessera.width=tessera.height=160;
(()=>{const t=tessera.getContext('2d'),im=t.createImageData(160,160);let x=2463534242;
  const r=()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};
  for(let i=0;i<im.data.length;i+=4){const v=r(),a=r();const c=v<.5?[13,31,61]:[255,255,255];im.data[i]=c[0];im.data[i+1]=c[1];im.data[i+2]=c[2];im.data[i+3]=Math.round(a*a*(v<.5?70:90));}
  t.putImageData(im,0,0);})();
const grane=new Map();
function grana(){let g=grane.get(ctx);if(!g){g=ctx.createPattern(tessera,'repeat');grane.set(ctx,g);}g.setTransform(new DOMMatrix().scale(1/(sc*(stretto?.86:.84))));return g;}
function elica(h,lato){for(const tr of tratti(h)) if(tr.davanti===(lato==='davanti')) riempiFascia(tr.pts,h.w,tr.davanti);}
/* lettere una per una lungo il nastro, strette dove il nastro gira */
function scriviLungo(pts,testo,size,inizio,alfa){
  const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i].p[0]-pts[i-1].p[0],pts[i].p[1]-pts[i-1].p[1]));
  ctx.font=FONT.replace('{s}',size); ctx.fillStyle='#fff'; ctx.textBaseline='middle';
  let s=inizio, j=0;
  for(const ch of testo){
    const wch=ctx.measureText(ch).width, m=s+wch/2;
    if(m>=0&&m<=L[L.length-1]){
      while(j<L.length-2&&L[j+1]<m)j++; while(j>0&&L[j]>m)j--;
      const a=pts[j],b=pts[j+1]||a,t=(m-L[j])/Math.max(1e-6,(L[j+1]||L[j])-L[j]);
      const x=mix(a.p[0],b.p[0],t), y=mix(a.p[1],b.p[1],t), ang=Math.atan2(b.p[1]-a.p[1],b.p[0]-a.p[0]);
      const f=Math.abs(Math.sin(mix(a.t,b.t,t)));
      if(f>.12){ctx.save();ctx.globalAlpha=alfa*cl((f-.12)*2.2);ctx.translate(x,y);ctx.rotate(ang);ctx.scale(f,1);ctx.fillText(ch,-wch/2,0);ctx.restore();}
    }
    s+=wch;
  }
}
function frontaleCentrale(h,tc){
  const tr=tratti(h).find(r=>r.davanti&&r.pts[0].t<=tc&&r.pts[r.pts.length-1].t>=tc);
  return tr?tr.pts.slice().reverse():null;
}
function lunghezza(pts){let l=0;for(let i=1;i<pts.length;i++)l+=Math.hypot(pts[i].p[0]-pts[i-1].p[0],pts[i].p[1]-pts[i-1].p[1]);return l;}
function centrata(c,testo,size,alfa,scivola){
  if(alfa<=0)return; ctx.font=FONT.replace('{s}',size);
  scriviLungo(c,testo,size,(lunghezza(c)-ctx.measureText(testo).width)/2+(scivola||0),alfa);
}
function frutto(img,alfa){
  if(!img.complete||!img.naturalWidth||alfa<=0)return;
  ctx.save();ctx.globalAlpha=alfa;ctx.drawImage(img,IMG.x,IMG.y,IMG.s,IMG.s);ctx.restore();
}

const KA=[
  // larga e sottile quando passa, più larga quando avvolge la mela, l'anello finale più sottile perché è più lontano
  {p:-.32,R:1250,N:1.0,passo:0,  w:108,e:.30,off:-430,rot:-17}, // entrata: il nastro scende dai cerchi
  {p:0,   R:1100,N:1.0,passo:0,  w:108,e:.28,off:-250,rot:-10},
  {p:.12, R:1000,N:1.0,passo:0,  w:108,e:.26,off:-200,rot:-9},
  // sulla mela la fascia si allarga (Diego, 14 dicembre): meno giri, più larghi, sempre accostati senza fessure
  {p:.46, R:312, N:5.5,passo:142,w:146,e:.18,off:20,  rot:-4},
  {p:.62, R:312, N:5.5,passo:142,w:146,e:.18,off:20,  rot:-4},
  {p:1,   R:470, N:1.0,passo:0,  w:84, e:.30,off:40,  rot:-9}
];
/* da telefono l'anello finale è più stretto, così resta dentro lo schermo */
const KM=KA.map((k,i)=>i===KA.length-1?Object.assign({},k,{R:340,w:66}):k);
function scena(p){
  const s=chiavi(stretto?KM:KA,ENTRATA==='scende'?p:Math.max(p,0)), mid=Math.PI/2, span=Math.PI*s.N;
  const h={cx:CX,R:s.R,e:s.e,passo:s.passo,w:s.w,t0:mid-span,t1:mid+span+(p>.95?.002:0)};
  h.y0=CY+s.off-(mid-h.t0)/(2*Math.PI)*s.passo;
  // entrata: "srotola" fa uscire il nastro dai cerchi, dal retro in alto a sinistra, poi davanti e a destra;
  // "lato" lo fa arrivare da destra già chiuso; "scende" lo fa scendere intero dai cerchi
  let f=1, dx=0;
  if(ENTRATA==='srotola'){ f=sm(P0,-.03,p); h.t0=h.t1-Math.max(.02,f)*(h.t1-h.t0); }
  if(ENTRATA==='lato'){ dx=(1-sm(P0,-.03,p))*1700; }
  if(f<=.01){ ctx=cF; return frutto(senza,1); } // all'inizio dello srotolamento c'è solo la mela
  const ruota=()=>{ctx.translate(dx,0);ctx.translate(CX,CY);ctx.rotate(s.rot*Math.PI/180);ctx.translate(-CX,-CY);};
  ctx=cD; ctx.save(); ruota(); elica(h,'dietro'); ctx.restore();
  ctx=cF;
  // la mela rovinata se ne va mentre è coperta, così non resta il suo picciolo sotto quella sana
  frutto(senza,1-sm(.5,.6,p)); frutto(con,sm(.44,.56,p));
  ctx.save(); ruota(); elica(h,'davanti');
  const c=frontaleCentrale(h,mid);
  if(c){
    centrata(c,INIZIO,stretto?20:28,(1-sm(.1,.24,p))*sm(.75,1,f),-p*1400);
    centrata(c,FINE,s.w*.27,sm(.78,.92,p));
  }
  ctx.restore();
}

/* tela e scorrimento */
let vista, sc=1, ox=0, oy=0, dpr=1, stretto=false, P0=-.32;
function misura(){
  dpr=Math.min(2,devicePixelRatio||1);
  // le tele salgono sopra lo strato (top negativo in CSS), così il nastro che entra dall'alto non viene tagliato
  const W=teleF.clientWidth, H=teleF.clientHeight, E=-teleF.offsetTop, Hs=H-E;
  for(const t of [teleD,teleF]){t.width=Math.round(W*dpr); t.height=Math.round(H*dpr);}
  stretto=W<760||Hs>W*1.1; // telefono e tablet in verticale
  vista = stretto ? {x:390,y:10,w:660,h:880} : {x:0,y:0,w:1440,h:900};
  sc=Math.min(W/vista.w,Hs/vista.h); ox=(W-vista.w*sc)/2-vista.x*sc; oy=E+(Hs-vista.h*sc)/2-vista.y*sc;
}
function disegna(p){
  // la scena è un po' più piccola della vista e, finché entra, sta più in basso: il pomodoro lascia respirare la mappa
  const k=stretto?.86:.84, dy=sm(.08,P0,p)*(stretto?260:340);
  for(const c of [cD,cF]){c.setTransform(dpr,0,0,dpr,0,0); c.clearRect(0,0,teleF.width,teleF.height); c.setTransform(dpr*sc,0,0,dpr*sc,dpr*ox,dpr*oy);
    c.translate(CX,CY+dy); c.scale(k,k); c.translate(-CX,-CY);}
  scena(p);
  sez.classList.toggle('finito',p>.9);
}
let bersaglio=-.32, ora=-.32, giro=0, visibile=false;
function leggi(){
  const b=sez.getBoundingClientRect(), corsa=b.height-innerHeight;
  // prima di fermarsi la scena sale sopra la fine della mappa: lì p è negativo e il nastro entra
  P0=Math.max(-.32,-innerHeight/corsa);
  bersaglio=cl(-b.top/corsa,P0,1);
  if(visibile&&!giro) giro=requestAnimationFrame(passo);
}
function passo(){
  ora+=(bersaglio-ora)*.1; // un po' di inerzia in più: movimento calmo
  if(Math.abs(bersaglio-ora)<.0004) ora=bersaglio;
  disegna(ora);
  giro= ora!==bersaglio ? requestAnimationFrame(passo) : 0;
}
const ridisegna=()=>{misura();disegna(riduci.matches?1:ora);};
senza.onload=con.onload=()=>disegna(riduci.matches?1:ora);
if(document.fonts&&document.fonts.ready) document.fonts.ready.then(()=>disegna(riduci.matches?1:ora));
addEventListener('resize',ridisegna);
new IntersectionObserver(([e])=>{visibile=e.isIntersecting; if(visibile) leggi();}).observe(sez);
if(riduci.matches){ sez.classList.add('fermo'); ridisegna(); }
else { addEventListener('scroll',leggi,{passive:true}); ridisegna(); leggi(); }
})();
