/* MAMMA · trattamento a punti, uguale nel sito e in Figma.
   Le forme (nastri, cerchi, anelli) non hanno sfumature: il chiaroscuro è fatto solo di punti pieni
   di un colore della palette, più fitti dove la forma è "piena" e più radi dove svanisce.
   Modo "umano" (scelto l'11 dicembre): come una stampa vera, tipo risograph. Punti fuori griglia, ognuno un po' diverso
   per forma e grandezza, densità mossa da un rumore lento così i bordi delle forme non sono perfetti, e ogni colore
   leggermente fuori registro rispetto agli altri. Resta deterministico (hash dei numeri di cella).
   Altri modi di confronto: "retino" (griglia regolare, punti che cambiano grandezza, come RESEA),
   "grana" (punti uguali sparsi con una soglia a rumore blu, come la grana fine),
   "misto" (tra i due: soglia a rumore blu e punti che crescono un poco dove la forma è piena).
   Tutto è deterministico: stessi dati, stessi punti. In Figma si usa il PNG esportato dal laboratorio. */
(function(g){
  const fr=x=>x-Math.floor(x);
  /* rumore a gradiente interlacciato: una soglia diversa per ogni cella, distribuita come rumore blu */
  const ign=(x,y)=>fr(52.9829189*fr(0.06711056*x+0.00583715*y));
  /* numero pseudo casuale fisso per ogni cella e ogni uso */
  const h=(i,j,k)=>fr(Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453);
  /* rumore lento a valori, per muovere la densità come l'inchiostro che non si stende uguale */
  function vn(x,y,k){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
    const a=h(xi,yi,k),b=h(xi+1,yi,k),c=h(xi,yi+1,k),d=h(xi+1,yi+1,k); return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
  function bez(p0,p1,p2,p3,n){const o=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t;o.push([u*u*u*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*p3[0],u*u*u*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*p3[1]]);}return o;}
  /* densità da 0 a 1 in un punto, per ogni tipo di forma */
  function densita(f,x,y){
    if(f.tipo==='nastro'){
      const L=f._l||(f._l=bez(...f.punti,90)); let best=1e9,sd=0;
      for(let i=0;i<L.length-1;i++){const [ax,ay]=L[i],[bx,by]=L[i+1],dx=bx-ax,dy=by-ay,ll=dx*dx+dy*dy;
        let t=((x-ax)*dx+(y-ay)*dy)/ll; t=t<0?0:t>1?1:t; const px=ax+t*dx,py=ay+t*dy,d=(x-px)**2+(y-py)**2;
        if(d<best){best=d; sd=Math.sign(dx*(y-ay)-dy*(x-ax));}}
      const h=f.largo/2, s=Math.sqrt(best)*sd/h; if(Math.abs(s)>1) return 0;
      const v=(s+1)/2;                      // 0 su un bordo, 1 sull'altro
      return f.profilo==='centro'?1-Math.abs(s):f.profilo==='giu'?1-v:v;
    }
    if(f.tipo==='cerchio'){const r=Math.hypot(x-f.cx,y-f.cy)/f.r; if(r>1) return 0; return f.profilo==='bordo'?r:1-r*r*.85;}
    if(f.tipo==='anello'){const r=Math.hypot(x-f.cx,y-f.cy), s=(r-f.r)/(f.largo/2); if(Math.abs(s)>1) return 0; return f.profilo==='fuori'?(s+1)/2:f.profilo==='dentro'?(1-s)/2:1-Math.abs(s);}
    return 0;
  }
  function disegna(cv,forme,o={}){
    const modo=o.modo||'umano', s=o.passo||5, dpr=o.dpr||Math.min(2,g.devicePixelRatio||1);
    const W=o.w||cv.clientWidth, H=o.h||cv.clientHeight; cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr);
    const c=cv.getContext('2d'); c.setTransform(dpr,0,0,dpr,0,0); c.clearRect(0,0,W,H);
    if(o.fondo){c.fillStyle=o.fondo; c.fillRect(0,0,W,H);}
    c.globalCompositeOperation='multiply';
    const sx=o.scala||1;   // le forme sono descritte in uno spazio di riferimento e si adattano al riquadro
    let n=0;
    for(const f of forme){
      c.fillStyle=f.colore; const pieno=f.pieno||0; n++;
      if(modo==='umano'){
        /* ogni colore è un passaggio di stampa: i suoi punti si toccano senza scurirsi,
           poi il passaggio intero si somma agli altri in moltiplica */
        const L=document.createElement('canvas'); L.width=cv.width; L.height=cv.height; const lc=L.getContext('2d');
        lc.setTransform(dpr,0,0,dpr,0,0); lc.fillStyle=f.colore; umano(lc,f,W,H,s,sx,n);
        c.setTransform(1,0,0,1,0,0); c.drawImage(L,0,0); c.setTransform(dpr,0,0,dpr,0,0); continue; }
      for(let j=0;j*s<H;j++){ for(let i=0;i*s<W;i++){
        const off=modo==='retino'&&j%2?s/2:0, x=i*s+s/2+off, y=j*s+s/2;
        let d=densita(f,x/sx,y/sx); if(d<=0) continue; d=Math.min(1,d*(f.forza||1));
        if(d>pieno&&pieno>0) d=1;            // la parte piena della forma resta campitura
        let r=0;
        if(modo==='retino') r=s*.62*Math.sqrt(d);
        else if(modo==='grana'){ if(d>ign(i,j)) r=s*.36; }
        else { if(d>ign(i,j)*.92) r=s*(.24+.26*d); }
        if(r<.35) continue;
        if(d>=.999&&pieno>0){c.fillRect(i*s+off,j*s,s+.6,s+.6);} else {c.beginPath(); c.arc(x,y,r,0,6.2832); c.fill();}
      }}
    }
    c.globalCompositeOperation='source-over';
  }
  function umano(c,f,W,H,s,sx,n){
    /* fuori registro: ogni forma è spostata di poco, come un colore stampato con un altro passaggio */
    const rx=(h(n,7,1)-.5)*s*.9, ry=(h(n,9,2)-.5)*s*.9, k=n*13;
    for(let j=-1;j*s<H+s;j++){ for(let i=-1;i*s<W+s;i++){
      const x=i*s+s*(.5+(h(i,j,k)-.5)*.95)+rx, y=j*s+s*(.5+(h(i,j,k+1)-.5)*.95)+ry;
      let d=densita(f,x/sx,y/sx); if(d<=0) continue; d=Math.min(1,d*(f.forza||1));
      // l'inchiostro non si stende uguale: la densità respira con un rumore lento
      d=Math.max(0,Math.min(1,d*(.72+.56*vn(x/46,y/46,k))));
      if(d<.02||d<h(i,j,k+2)*.7+ign(i,j)*.3) continue;
      const r=s*(.3+.27*d)*(.8+.4*h(i,j,k+3));
      // punto un po' storto: sette vertici a raggio variabile
      c.beginPath();
      for(let q=0;q<7;q++){const a=q/7*6.2832+h(i,j,k+4)*6.2832, rr=r*(.8+.35*h(i+q,j,k+5)); const px=x+Math.cos(a)*rr, py=y+Math.sin(a)*rr; q?c.lineTo(px,py):c.moveTo(px,py);}
      c.closePath(); c.fill();
    }}
  }
  g.MAMMA_TRAMA={disegna,ign};
})(window);
