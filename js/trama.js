/* MAMMA · trattamento delle campiture, uguale nel sito e in Figma.
   Le forme (nastri, cerchi, anelli) non hanno sfumature: il chiaroscuro è fatto solo di inchiostro pieno
   di un colore della palette. Ogni colore è un passaggio di stampa su un suo livello, poi i livelli si sommano in moltiplica.
   Modo "gradiente" (predefinito, sul riferimento CORAM DEO di Diego): forma con il bordo netto, dentro un gradiente
   lungo il profilo dal colore pieno allo stesso colore schiarito ("chiaro", 0.4 di base, oppure "verso" se c'è),
   con l'alfa che scende dal lato pieno ("alfaPieno", 1) al lato chiaro ("alfa", 0.8). "respiro" farebbe variare
   l'alfa anche lungo la forma: provato e scartato, di base è 0. Una grana fine sporca il passaggio.
   Le forme si sommano in moltiplica.
   Modo "sfumata" (prova dell'11 dicembre): come "leggera", ma la forma passa con un gradiente vero dal
   colore pieno al trasparente seguendo il suo profilo, e la grana sporca un poco il gradiente.
   Modo "leggera" ( scelto da Diego l'11 dicembre): campitura piena e piatta come le nuvole, solo una grana
   leggera di carta scoperta, un poco più fitta dove la forma svanisce, bordo appena tagliato a mano.
   Modo "stampa" (prova dell'11 dicembre, tra il retino di RESEA e la grana di CORAM DEO):
   - retino tondo in fila, un angolo diverso per ogni forma, il punto cresce dove la forma è piena;
   - ogni punto è un po' storto, un po' fuori posto e di grandezza un po' diversa;
   - una grana fine mangia il bordo dei punti e lascia qualche granello tra un punto e l'altro;
   - l'inchiostro non si stende uguale (rumore lento sulla copertura), il bordo della forma è tagliato a mano
     e ogni colore è fuori registro di un pixel e mezzo.
   Tutto è deterministico: stessi dati, stessi punti. In Figma si usa il PNG esportato dal laboratorio.
   Modi di confronto: "retino", "grana", "misto" (la prova del 10 dicembre). */
(function(g){
  const fr=x=>x-Math.floor(x);
  /* rumore a gradiente interlacciato: una soglia diversa per ogni cella, distribuita come rumore blu */
  const ign=(x,y)=>fr(52.9829189*fr(0.06711056*x+0.00583715*y));
  /* numero pseudo casuale fisso per ogni cella e ogni uso */
  /* numero pseudo casuale fisso per ogni cella e ogni uso (hash intero, veloce) */
  const h=(i,j,k)=>{let x=Math.imul(i|0,0x27d4eb2d)^Math.imul(j|0,0x165667b1)^Math.imul(k|0,0x9e3779b1);
    x=Math.imul(x^(x>>>15),0x85ebca6b); x=Math.imul(x^(x>>>13),0xc2b2ae35); return ((x^(x>>>16))>>>0)/4294967296;};
  /* rumore lento a valori, per muovere la densità come l'inchiostro che non si stende uguale */
  function vn(x,y,k){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
    const a=h(xi,yi,k),b=h(xi+1,yi,k),c=h(xi,yi+1,k),d=h(xi+1,yi+1,k); return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
  const fbm=(x,y,k)=>vn(x,y,k)*.6+vn(x*2.1,y*2.1,k+1)*.3+vn(x*4.3,y*4.3,k+2)*.1;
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
  /* come densita, ma restituisce anche quanto il punto è lontano dal centro della forma (0 centro, 1 bordo) e la mezza larghezza */
  function campo(f,x,y){
    if(f.tipo==='nastro'){
      const L=f._l||(f._l=bez(...f.punti,90)); const b=f._b||(f._b=L.reduce((a,[px,py])=>[Math.min(a[0],px),Math.min(a[1],py),Math.max(a[2],px),Math.max(a[3],py)],[1e9,1e9,-1e9,-1e9]));
      const m=f.largo/2+8; if(x<b[0]-m||x>b[2]+m||y<b[1]-m||y>b[3]+m) return null;
      // prima un punto ogni sei, poi si rifinisce attorno al più vicino
      let bi=0,bd=1e18; for(let i=0;i<L.length;i+=6){const d=(x-L[i][0])**2+(y-L[i][1])**2; if(d<bd){bd=d;bi=i;}}
      let best=1e18,sd=0; for(let i=Math.max(0,bi-7);i<Math.min(L.length-1,bi+7);i++){const [ax,ay]=L[i],[bx,by]=L[i+1],dx=bx-ax,dy=by-ay,ll=dx*dx+dy*dy;
        let t=((x-ax)*dx+(y-ay)*dy)/ll; t=t<0?0:t>1?1:t; const d=(x-ax-t*dx)**2+(y-ay-t*dy)**2; if(d<best){best=d; sd=Math.sign(dx*(y-ay)-dy*(x-ax));}}
      const hw=f.largo/2, sg=Math.sqrt(best)*sd/hw, v=(sg+1)/2;
      return [Math.abs(sg), f.profilo==='centro'?1-Math.abs(sg):f.profilo==='giu'?1-v:v, hw];
    }
    if(f.tipo==='cerchio'){const r=Math.hypot(x-f.cx,y-f.cy)/f.r; if(r>1.2) return null; return [r, f.profilo==='bordo'?r:1-r*r*.5, f.r];}
    if(f.tipo==='anello'){const r=Math.hypot(x-f.cx,y-f.cy), sg=(r-f.r)/(f.largo/2); if(Math.abs(sg)>1.4) return null;
      const hw=f.largo/2, d=f.profilo==='fuori'?(sg+1)/2:f.profilo==='dentro'?(1-sg)/2:1-Math.abs(sg);
      // spicchio d'anello (gradi, 0 a destra, 90 in basso): il taglio diritto entra nella distanza dal bordo, così ha l'antialias
      if(f.da!=null){ const ang=Math.atan2(y-f.cy,x-f.cx)*180/Math.PI, dent=Math.min(ang-f.da,f.a-ang)*Math.PI/180*r;
        if(dent<-4) return null; const rad=(1-Math.abs(sg))*hw; return [1-Math.min(rad,dent)/hw, d, hw]; }
      return [Math.abs(sg), d, hw];}
    return null;
  }
  /* un passaggio di stampa: una forma, un colore, sul suo livello */
  function stampa(f,W,H,dpr,sx,cella,n,leggera,sfuma){
    const cw=Math.round(W*dpr), ch=Math.round(H*dpr), L=document.createElement('canvas'); L.width=cw; L.height=ch;
    const lc=L.getContext('2d'), im=lc.createImageData(cw,ch), D=im.data;
    const col=[1,3,5].map(i=>parseInt(f.colore.slice(i,i+2),16));
    const k=n*7, ox=(h(n,1,9)-.5)*3, oy=(h(n,2,9)-.5)*3;                 // fuori registro
    const ang=(15+n*30)*Math.PI/180, ca=Math.cos(ang), sa=Math.sin(ang);
    // copertura per ogni pixel del riquadro (0 = niente inchiostro)
    const Wi=Math.ceil(W), Hi=Math.ceil(H), C=new Float32Array(Wi*Hi);
    for(let Y=0;Y<Hi;Y++) for(let X=0;X<Wi;X++){
      const x=(X+.5-ox)/sx, y=(Y+.5-oy)/sx, r=campo(f,x,y); if(!r) continue;
      const [sg,d0,hw]=r;
      if(sg>1+(fbm(x/22,y/22,k)-.5)*(leggera?3:7)/hw) continue;          // bordo tagliato a mano
      let d=Math.min(1,Math.max(0,d0)*(f.forza||1)), cov=.2+.6*d;   // anche dove è piena, i punti si toccano appena
      if(f.pieno&&d>f.pieno) cov=1;
      C[Y*Wi+X]=cov*(.86+.28*fbm(x/55,y/55,k+3));                          // l'inchiostro non si stende uguale
    }
    if(leggera){
      /* grana leggera: campitura piena, qualche granello di carta che resta scoperto, poco di più dove la forma svanisce */
      for(let py=0;py<ch;py++){ const Y=Math.min(Hi-1,(py/dpr)|0);
        for(let px=0;px<cw;px++){ const X=Math.min(Wi-1,(px/dpr)|0), cov=C[Y*Wi+X]; if(!cov) continue;
          const t=Math.min(1,Math.max(0,(cov-.2)/.6));                    // 0 dove la forma svanisce, 1 dove è piena
          const g=h(px,py,k+5), o=(py*cw+px)*4;
          if(sfuma){
            // gradiente vero dal pieno al trasparente, con la grana che lo sporca un poco
            if(g<.05) continue;
            const a=Math.max(0,Math.min(1,t*t*(3-2*t)*1.05+(h(px,py,k+6)-.5)*.22));
            D[o]=col[0]; D[o+1]=col[1]; D[o+2]=col[2]; D[o+3]=Math.round(a*255); continue;
          }
          if(g<.05+.22*(1-t)) continue;
          D[o]=col[0]; D[o+1]=col[1]; D[o+2]=col[2]; D[o+3]=255; }}
      lc.putImageData(im,0,0); return L;
    }
    const cl=cella*dpr;
    for(let py=0;py<ch;py++){ const Y=Math.min(Hi-1,(py/dpr)|0);
      for(let px=0;px<cw;px++){ const X=Math.min(Wi-1,(px/dpr)|0), cov=C[Y*Wi+X]; if(!cov) continue;
        const u=(px*ca+py*sa)/cl, v=(-px*sa+py*ca)/cl, iu=Math.floor(u), iv=Math.floor(v);
        const fu=u-iu-.5-(h(iu,iv,k+8)-.5)*.08, fv=v-iv-.5-(h(iu,iv,k+9)-.5)*.08;   // punto un po' fuori posto
        const R=Math.sqrt(cov/Math.PI)*(.9+.2*h(iu,iv,k+7));                          // e un po' diverso dagli altri
        const rr=Math.hypot(fu,fv)+(fbm(u*1.6,v*1.6,k+4)-.5)*.16;                  // e un po' storto, ma resta un punto
        let ink=rr<R+(h(px,py,k+5)-.5)*.3;                                           // la grana fine mangia il bordo
        if(!ink&&h(px,py,k+11)<cov*.07) ink=true;                                       // qualche granello tra i punti
        if(!ink) continue; const o=(py*cw+px)*4; D[o]=col[0]; D[o+1]=col[1]; D[o+2]=col[2]; D[o+3]=255;
      }}
    lc.putImageData(im,0,0); return L;
  }
  /* gradiente pieno, come CORAM DEO: forma opaca con bordo liscio e netto (con antialias),
     dentro il passaggio da "colore" a "verso" seguendo il profilo, sporcato dalla grana */
  function gradiente(f,W,H,dpr,sx,n){
    const cw=Math.round(W*dpr), ch=Math.round(H*dpr), L=document.createElement('canvas'); L.width=cw; L.height=ch;
    const lc=L.getContext('2d'), im=lc.createImageData(cw,ch), D=im.data, k=n*7, mg=f.margine||1, al=f.alfa??.8, am=f.alfaPieno??1, rs=f.respiro??0;
    const col=[1,3,5].map(i=>parseInt(f.colore.slice(i,i+2),16)), c2=f.verso?[1,3,5].map(i=>parseInt(f.verso.slice(i,i+2),16)):col.map(v=>Math.round(v+(255-v)*(f.chiaro??.4)));   // di base lo stesso colore schiarito
    // campo a un pixel: distanza dal bordo (in pixel, positiva dentro) e profilo
    const Wi=Math.ceil(W)+2, Hi=Math.ceil(H)+2, E=new Float32Array(Wi*Hi).fill(-9), T=new Float32Array(Wi*Hi);
    for(let Y=0;Y<Hi;Y++) for(let X=0;X<Wi;X++){
      const r=campo(f,X/sx,Y/sx); if(!r) continue;
      const [sg,d0,hw]=r; E[Y*Wi+X]=(1-sg)*hw*sx; T[Y*Wi+X]=Math.min(1,Math.max(0,d0*(f.forza||1)));
    }
    for(let py=0;py<ch;py++){ const y=py/dpr, Y=Math.min(Hi-2,y|0), fy=y-Y;
      for(let px=0;px<cw;px++){ const x=px/dpr, X=Math.min(Wi-2,x|0), fx=x-X, i=Y*Wi+X;
        const e=(E[i]*(1-fx)+E[i+1]*fx)*(1-fy)+(E[i+Wi]*(1-fx)+E[i+Wi+1]*fx)*fy;
        const a=Math.max(0,Math.min(1,e*dpr+.5)); if(a<=0) continue;           // bordo liscio
        const t=(T[i]*(1-fx)+T[i+1]*fx)*(1-fy)+(T[i+Wi]*(1-fx)+T[i+Wi+1]*fx)*fy;
        // il passaggio sta solo in una fascia stretta vicino al margine (margine = parte della larghezza, 0.3 di base)
        const tm=Math.min(1,t/mg), tt=Math.max(0,Math.min(1,tm+(h(px,py,k+5)-.5)*.3)), m=tt*tt*(3-2*tt), lu=(h(px,py,k+6)-.5)*12;
        const o=(py*cw+px)*4; for(let q=0;q<3;q++) D[o+q]=Math.max(0,Math.min(255,Math.round(c2[q]+(col[q]-c2[q])*m+lu)));
        // dove schiarisce diventa anche trasparente ("respiro" farebbe variare l'alfa anche lungo la forma, provato e tolto)
        const rsp=rs?1-rs*vn(x/170+n*3.1,y/170,k+12):1;
        D[o+3]=Math.round(a*(al+(am-al)*m)*rsp*255);
      }}
    lc.putImageData(im,0,0); return L;
  }
  function disegna(cv,forme,o={}){
    const modo=o.modo||'gradiente', s=o.passo||5, dpr=o.dpr||Math.min(2,g.devicePixelRatio||1);
    const W=o.w||cv.clientWidth, H=o.h||cv.clientHeight; cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr);
    const c=cv.getContext('2d'); c.setTransform(dpr,0,0,dpr,0,0); c.clearRect(0,0,W,H);
    if(o.fondo){c.fillStyle=o.fondo; c.fillRect(0,0,W,H);}
    c.globalCompositeOperation='multiply';
    const sx=o.scala||1;   // le forme sono descritte in uno spazio di riferimento e si adattano al riquadro
    let n=0;
    for(const f of forme){
      c.fillStyle=f.colore; const pieno=f.pieno||0; n++;
      if(modo==='stampa'||modo==='leggera'||modo==='sfumata'||modo==='gradiente'){
        c.globalCompositeOperation='multiply';
        c.setTransform(1,0,0,1,0,0); c.drawImage(modo==='gradiente'?gradiente(f,W,H,dpr,sx,n):stampa(f,W,H,dpr,sx,s,n,modo!=='stampa',modo==='sfumata'),0,0); c.setTransform(dpr,0,0,dpr,0,0); continue; }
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
  g.MAMMA_TRAMA={disegna,ign};
})(window);
