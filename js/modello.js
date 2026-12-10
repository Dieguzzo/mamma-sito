/* Il modello di MAMMA. Una teca di vetro tenuta da una mano, con il maltempo in alto e due diorami di carta sotto.
   Motore 3D fatto a mano su canvas 2D (come mappa3d.js): piani paralleli ordinati per profondità, prospettiva, inclinazione attorno al polso.
   Il maltempo è un liquido in una sola direzione (acque basse), che scivola verso il lato più basso. */
(function(){
  const cv=document.getElementById('modello'); if(!cv) return;
  const ctx=cv.getContext('2d');
  const voce=document.getElementById('modello-voce'), hint=document.getElementById('modello-hint');
  const rid=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const deg=Math.PI/180;

  /* ---------- misure della teca (unità di scena) ---------- */
  const BW=1000,BH=430,BD=250,X0=-500,X1=500,Z0=-125,Z1=125,PL=46;
  const HS=1.5, PIV={x:0,y:-232*HS};
  const AMAX=12*deg, A0=-7*deg;

  /* ---------- colori ---------- */
  const C={notte:'#0D1F3D',faccia:'#1B3366',medio:'#2A4199',vivo:'#3A5FE0',blu:'#466FF6',giallo:'#F7E469',verde:'#82BE46',verde2:'#9ECD6C',
    p1:'#C3D1FD',p2:'#8DA7FA',p3:'#466FF6',chiaro:'#DCE4FD',carta:'#EEF0E8',cresta:'#D3DBC6',cresta2:'#E2E7DA'};
  const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
  const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')})`;};
  const shade=(h,t)=>{const A=hex(h);return `rgb(${A.map(v=>Math.round(v*(1-t))).join(',')})`;};

  /* ---------- camera ---------- */
  let W=1,H=1,DPR=1,s=1,F=1,cx=0,cy=0;
  const cam={yaw:0,pitch:0},camT={yaw:0,pitch:0};
  const DIST=2400, T={x:0,y:40,z:0};
  let E=[0,0,0],R=[1,0,0],U=[0,1,0],Fw=[0,0,-1];
  function setupCam(){
    const p=.17+cam.pitch,y=cam.yaw;
    E=[T.x+DIST*Math.sin(y)*Math.cos(p),T.y+DIST*Math.sin(p),T.z+DIST*Math.cos(y)*Math.cos(p)];
    let f=[T.x-E[0],T.y-E[1],T.z-E[2]]; const l=Math.hypot(...f); f=f.map(v=>v/l);
    let r=[-f[2],0,f[0]]; const lr=Math.hypot(...r); r=r.map(v=>v/lr);
    const u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]];
    Fw=f;R=r;U=u;
  }
  let ca=1,sa=0;
  function tilt(a){ca=Math.cos(a);sa=Math.sin(a);}
  /* punto della teca (ruota col polso) */
  function P(x,y,z){const dx=x-PIV.x,dy=y-PIV.y; return Pw(PIV.x+dx*ca+dy*sa,PIV.y-dx*sa+dy*ca,z);}
  function Wd(x,y){const dx=x-PIV.x,dy=y-PIV.y; return [PIV.x+dx*ca+dy*sa,PIV.y-dx*sa+dy*ca];}
  /* punto fisso nel mondo */
  function Pw(x,y,z){const d0=x-E[0],d1=y-E[1],d2=z-E[2]; const zv=d0*Fw[0]+d1*Fw[1]+d2*Fw[2];
    return [cx+F*(d0*R[0]+d1*R[1]+d2*R[2])/zv, cy-F*(d0*U[0]+d1*U[1]+d2*U[2])/zv];}

  function path(pts,z,w){ctx.beginPath(); for(let i=0;i<pts.length;i++){const q=(w?Pw:P)(pts[i][0],pts[i][1],z); i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]);} ctx.closePath();}
  /* cartoncino: copia dietro più scura (spessore) con ombra morbida, poi la faccia */
  function card(pts,z,col,o={}){
    const t=o.t??6;
    if(t){ if(o.sh!==false){ctx.shadowColor='rgba(13,31,61,.16)'; ctx.shadowBlur=14*s*DPR; ctx.shadowOffsetY=5*s*DPR;}
      path(pts,z-t,o.w); ctx.fillStyle=o.edge||shade(col.startsWith('#')?col:'#888888',.16); ctx.fill();
      ctx.shadowColor='transparent'; ctx.shadowBlur=0; ctx.shadowOffsetY=0;}
    path(pts,z,o.w); ctx.fillStyle=col; ctx.fill();
  }
  const circ=(x,y,r,n=14)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*6.283)*r,y+Math.sin(i/n*6.283)*r]);
  const arch=(x,y,w,h,n=10)=>{const p=[[x-w/2,y]]; for(let i=0;i<=n;i++){const t=Math.PI-i/n*Math.PI;p.push([x+Math.cos(t)*w/2,y+h-w/2+Math.sin(t)*w/2]);} p.push([x+w/2,y]); return p;};
  const rect=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];

  /* ---------- maltempo: acque basse in una direzione ---------- */
  const N=100,DX=BW/N,H0=33,K=.6,G=2000,DAMP=2.2;
  const h=new Float32Array(N),u=new Float32Array(N+1),Fl=new Float32Array(N+1);
  h.fill(H0);
  function step(dt,a){
    const gx=G*Math.sin(a),gp=K*G*Math.cos(a);
    for(let i=1;i<N;i++){u[i]+=dt*(-gp*(h[i]-h[i-1])/DX+gx); u[i]*=1-DAMP*dt;}
    u[0]=u[N]=0;
    for(let i=1;i<N;i++){let f=u[i]*(u[i]>0?h[i-1]:h[i]); const lim=.45*DX/dt; if(f>0) f=Math.min(f,h[i-1]*lim); else f=Math.max(f,-h[i]*lim); Fl[i]=f;}
    Fl[0]=Fl[N]=0;
    for(let i=0;i<N;i++){h[i]=Math.max(0,h[i]-dt*(Fl[i+1]-Fl[i])/DX);}
  }
  const hx=x=>{const f=(x-X0)/DX-.5,i=Math.max(0,Math.min(N-2,Math.floor(f))),t=Math.max(0,Math.min(1,f-i));return h[i]*(1-t)+h[i+1]*t;};
  function quote(){let L=0,Rr=0,Tt=0; for(let i=0;i<N;i++){const x=X0+(i+.5)*DX; Tt+=h[i]; if(x<-30)L+=h[i]; else if(x>30)Rr+=h[i];} return {L:L/Tt,R:Rr/Tt};}

  /* ---------- stato ---------- */
  let a=A0,aT=A0,toccato=false,drag=null,visible=false,raf=0,last=0,t0=performance.now();
  let bh=.3,wetL=.8,wetR=.1,uo=0,jar=-1,fase='inizio',eqT=0,fT=0;
  for(let k=0;k<1400;k++) step(1/240,A0);

  /* ---------- scena ---------- */
  const ITEMS=[];
  const add=(z,f)=>ITEMS.push({z,f});

  /* vetro dietro e coperchio, bordi posteriori */
  add(Z0-1,()=>{
    path(rect(X0,0,X1,BH),Z0); ctx.fillStyle='rgba(220,228,253,.35)'; ctx.fill();
    ctx.lineWidth=Math.max(1,1.3*s); ctx.strokeStyle='rgba(13,31,61,.26)';
    for(const [p,q] of [[[X0,0,Z0],[X0,0,Z1]],[[X1,0,Z0],[X1,0,Z1]],[[X0,BH,Z0],[X1,BH,Z0]],[[X0,0,Z0],[X0,BH,Z0]],[[X1,0,Z0],[X1,BH,Z0]]]){const A=P(...p),B=P(...q);ctx.beginPath();ctx.moveTo(...A);ctx.lineTo(...B);ctx.stroke();}
  });
  /* fondo: il piano su cui poggiano i diorami, bagnato o asciutto */
  add(Z0,()=>{
    ctx.beginPath(); for(const [x,z] of [[X0,Z0],[0,Z0],[0,Z1],[X0,Z1]]){const q=P(x,PL,z); ctx.lineTo(...q);} ctx.closePath(); ctx.fillStyle=mix(C.carta,'#C9D5F6',wetL*.8); ctx.fill();
    ctx.beginPath(); for(const [x,z] of [[0,Z0],[X1,Z0],[X1,Z1],[0,Z1]]){const q=P(x,PL,z); ctx.lineTo(...q);} ctx.closePath(); ctx.fillStyle=mix(C.carta,'#C9D5F6',wetR*.8); ctx.fill();
  });

  /* LIGURIA */
  add(-104,()=>{card(rect(X0+6,PL,-372,118),-104,C.chiaro,{sh:false,t:3});
    ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.lineWidth=Math.max(1,2*s);
    for(const y of [70,92]){ctx.beginPath(); for(let x=X0+20;x<-386;x+=4){const q=P(x,y+Math.sin(x*.12)*3,-104); x===X0+20?ctx.moveTo(...q):ctx.lineTo(...q);} ctx.stroke();}});
  add(-86,()=>card([[-382,PL],[-360,150],[-290,214],[-200,236],[-122,216],[-62,186],[-30,162],[-30,PL]],-86,C.verde2));
  add(-44,()=>card([[-40,PL],[-40,172],[-108,172],[-108,148],[-176,148],[-176,124],[-244,124],[-244,100],[-312,100],[-312,76],[-392,76],[-392,PL]],-44,C.verde));
  /* serre del basilico sulle fasce */
  for(const [x,y] of [[-278,100],[-210,124],[-142,148]]){
    add(-18,()=>{card(arch(x,y,58,46),-18,'#FFFFFF',{t:4,edge:'#C9D0DB'}); path(arch(x,y+4,44,36),-18); ctx.fillStyle=mix('#EAF6DC','#BFCDF2',wetL*.9); ctx.fill();
      for(let k=-1;k<=1;k++){const px=x+k*13,hh=(9+5*bh)*(.55+.45*bh); path([[px-5,y+4],[px,y+4+hh],[px+5,y+4]],-17); ctx.fillStyle=mix('#C7B25C',C.verde,bh); ctx.fill();}});
  }
  /* case liguri vicino al mare */
  for(const [x0,x1,hh,col] of [[-486,-454,124,C.giallo],[-452,-424,100,'#FFFFFF'],[-422,-398,84,C.giallo]]){
    add(28,()=>{card(rect(x0,PL,x1,PL+hh),28,col); ctx.fillStyle=C.verde; for(let y=PL+16;y<PL+hh-12;y+=22){path(rect(x0+6,y,x0+12,y+10),28);ctx.fill(); path(rect(x1-12,y,x1-6,y+10),28);ctx.fill();}});
  }
  /* basilico in primo piano: cresce all'asciutto, si piega sotto la pioggia */
  for(let i=0;i<9;i++){const x=-372+i*38;
    add(84,()=>{const sc=.42+.58*bh, lean=(1-bh)*.5*(i%2?1:-1), col=mix('#BFA957',C.verde,bh), col2=mix('#A99449','#6FA93A',bh);
      card(rect(x-11,PL,x+11,PL+14),84,'#C2876B',{t:4,sh:false});
      const top=PL+14, L=(o,hgt,w)=>[[x+o,top],[x+o+lean*hgt+w,top+hgt*.55],[x+o+lean*hgt,top+hgt],[x+o+lean*hgt-w,top+hgt*.55]];
      card(L(-6,30*sc,7),85,col2,{t:3,sh:false}); card(L(6,26*sc,7),85,col2,{t:3,sh:false}); card(L(0,40*sc,9),86,col,{t:3,sh:false});});
  }

  /* CRESTA dell'Appennino */
  add(-24,()=>card([[-126,PL],[-64,168],[-22,228],[10,248],[52,204],[112,150],[150,PL]],-24,C.cresta));
  add(46,()=>card([[-64,PL],[-12,136],[30,150],[84,PL]],46,C.cresta2));

  /* LOMBARDIA */
  for(const [x0,x1,hh] of [[56,104,250],[112,152,196],[164,222,300],[232,290,226],[300,350,270],[362,420,186],[430,490,214]])
    add(-104,()=>card(rect(x0,PL,x1,PL+hh),-104,C.chiaro,{t:3,sh:false}));
  for(const [x0,x1,hh] of [[48,128,150],[136,214,118],[224,322,172],[332,412,128],[422,494,158]])
    add(-56,()=>{card(rect(x0,PL,x1,PL+hh),-56,'#FFFFFF',{edge:'#CDD3DE'}); ctx.fillStyle='rgba(13,31,61,.55)';
      ctx.beginPath(); for(let y=PL+18;y<PL+hh-14;y+=22) for(let x=x0+10;x<x1-12;x+=18){const q=[P(x,y,-56),P(x+8,y,-56),P(x+8,y+10,-56),P(x,y+10,-56)]; ctx.moveTo(...q[0]); for(const p of q.slice(1)) ctx.lineTo(...p); ctx.closePath();} ctx.fill();});
  /* tram */
  add(-14,()=>{card(rect(58,54,218,104),-14,C.giallo); ctx.fillStyle=C.notte; for(let x=70;x<206;x+=27){path(rect(x,78,x+17,94),-14);ctx.fill();}
    ctx.strokeStyle=C.notte; ctx.lineWidth=Math.max(1,2*s); ctx.beginPath(); ctx.moveTo(...P(128,104,-14)); ctx.lineTo(...P(150,128,-14)); ctx.lineTo(...P(174,128,-14)); ctx.stroke();
    path(rect(68,PL,88,56),-14); ctx.fill(); path(rect(188,PL,208,56),-14); ctx.fill();});
  for(const x of [250,476]) add(20,()=>{card(rect(x-4,PL,x+4,PL+48),20,'#8B6A4F',{t:3,sh:false}); card(circ(x,PL+70,28),20,C.verde);});
  /* persone con l'ombrello: si apre quando piove su Milano */
  for(const [x,k] of [[290,0],[336,1],[384,2],[428,3],[150,4]])
    add(56,()=>{const o=Math.max(0,Math.min(1,uo*1.4-k*.08));
      card([[x-9,PL],[x+9,PL],[x+7,PL+36],[x-7,PL+36]],56,C.notte,{t:3,sh:false}); card(circ(x,PL+44,7,10),56,C.notte,{t:3,sh:false});
      ctx.strokeStyle=C.notte; ctx.lineWidth=Math.max(1,1.6*s); ctx.beginPath(); ctx.moveTo(...P(x+10,PL+20,57)); ctx.lineTo(...P(x+10,PL+52+14*o,57)); ctx.stroke();
      if(o>.02){const r=26*o, pts=[]; for(let i=0;i<=10;i++){const t=Math.PI-i/10*Math.PI; pts.push([x+10+Math.cos(t)*r,PL+60+Math.sin(t)*r*.62]);} card(pts,58,C.medio,{t:3,sh:false});}});
  /* risaie davanti */
  add(96,()=>{for(let i=0;i<5;i++){const x0=306+i*38; card(rect(x0,PL,x0+30,PL+12),96,mix('#A8D07E','#8DA7FA',wetR*.7),{t:3,sh:false}); ctx.fillStyle=C.verde; for(let k=0;k<4;k++){path([[x0+4+k*7,PL+12],[x0+6+k*7,PL+26],[x0+8+k*7,PL+12]],96.5);ctx.fill();}}});

  /* il vasetto del pensierino che scavalca la cresta */
  add(70,()=>{ if(jar<0) return; const t=jar<1?ease(jar):1, x=(1-t)*(1-t)*-250+2*(1-t)*t*0+t*t*232, y=(1-t)*(1-t)*96+2*(1-t)*t*330+t*t*PL;
    card(rect(x-14,y,x+14,y+30),70,'#5E9E3A',{t:4}); card(rect(x-16,y+30,x+16,y+38),70,C.notte,{t:3,sh:false}); card(rect(x-11,y+8,x+11,y+20),71,'#FFFFFF',{t:0});});

  /* MALTEMPO: tre strati di carta blu, con la pioggia sotto */
  const LAY=[{z:-70,c:C.p1,f:1,o:0},{z:-6,c:C.p2,f:.78,o:1.7},{z:52,c:C.p3,f:.5,o:3.1}];
  LAY.forEach(L=>add(L.z,()=>{const top=BH-6, pts=[[X0+4,top]]; const tt=(performance.now()-t0)/1000;
    for(let x=X0+4;x<=X1-4;x+=6){const hh=hx(x)*L.f; const bump=hh>3?Math.abs(Math.sin(x*.03+L.o+tt*.5))*Math.min(22,hh*.45):0; pts.push([x,top-Math.max(0,hh*1.5+bump)]);}
    pts.push([X1-4,top]); card(pts,L.z,L.c,{t:5,edge:shade(L.c,.12)});}));
  [-40,16,74].forEach((z,j)=>add(z+.5,()=>{const tt=(performance.now()-t0)/1000; ctx.save(); clipTeca(); ctx.strokeStyle='rgba(58,95,224,.62)'; ctx.lineWidth=Math.max(1,2*s); ctx.lineCap='round'; ctx.beginPath();
    for(let x=X0+14+j*8;x<X1-10;x+=24){const hh=hx(x), I=hh/60; if(I<.15) continue; const n=Math.min(1,I);
      const st=Wd(x,BH-6-hh*1.2), wxg=st[0], yg=PIV.y-sa*(wxg-PIV.x-(PL-PIV.y)*sa)/ca+ca*(PL-PIV.y), span=st[1]-yg; if(span<20) continue;
      for(let k=0;k<4;k++){const y=st[1]-(((tt*560+x*7.3+j*130)+k*span/4)%span), y2=y-18*n; if(y2<yg) continue; const A=Pw(wxg,y,z),B=Pw(wxg,y2,z); ctx.moveTo(...A); ctx.lineTo(...B);}}
    ctx.stroke(); ctx.restore();}));

  /* fronte del basamento con i motivi e le targhette, vetro davanti */
  add(Z1+1,()=>{
    path(rect(X0,0,0,PL),Z1); ctx.fillStyle=C.giallo; ctx.fill();
    ctx.save(); ctx.clip(); ctx.strokeStyle='rgba(13,31,61,.16)'; ctx.lineWidth=Math.max(1,1.4*s);
    for(let x=X0+20;x<0;x+=30){ctx.beginPath(); circ(x,PL/2,8,16).forEach((p,i)=>{const q=P(p[0],p[1],Z1); i?ctx.lineTo(...q):ctx.moveTo(...q);}); ctx.closePath(); ctx.stroke();} ctx.restore();
    path(rect(0,0,X1,PL),Z1); ctx.fillStyle='#FFFFFF'; ctx.fill();
    ctx.save(); ctx.clip(); ctx.strokeStyle='rgba(13,31,61,.14)'; ctx.beginPath(); for(let x=-40;x<X1+60;x+=14){ctx.moveTo(...P(x,0,Z1)); ctx.lineTo(...P(x+PL,PL,Z1));} ctx.stroke(); ctx.restore();
    targa('Liguria','zona protetta',-250); targa('Lombardia','zona di compensazione',250);
  });
  add(Z1+2,()=>{
    ctx.beginPath(); for(const [x,z] of [[X0,Z0],[X1,Z0],[X1,Z1],[X0,Z1]]){const q=P(x,BH,z); ctx.lineTo(...q);} ctx.closePath(); ctx.fillStyle='rgba(255,255,255,.34)'; ctx.fill();
    path(rect(X0,0,X1,BH),Z1); ctx.fillStyle='rgba(255,255,255,.07)'; ctx.fill();
    path([[X0+70,BH],[X0+150,BH],[X0+60,0],[X0-20,0]].map(p=>[Math.max(X0,p[0]),p[1]]),Z1); ctx.fillStyle='rgba(255,255,255,.22)'; ctx.fill();
    path([[X1-120,BH],[X1-96,BH],[X1-150,PL+30],[X1-174,PL+30]],Z1); ctx.fillStyle='rgba(255,255,255,.18)'; ctx.fill();
    ctx.lineJoin='round'; ctx.lineWidth=Math.max(1.2,2.2*s); ctx.strokeStyle='rgba(255,255,255,.95)';
    const ed=[[[X0,0,Z1],[X1,0,Z1]],[[X1,0,Z1],[X1,BH,Z1]],[[X1,BH,Z1],[X0,BH,Z1]],[[X0,BH,Z1],[X0,0,Z1]],[[X0,BH,Z0],[X0,BH,Z1]],[[X1,BH,Z0],[X1,BH,Z1]],[[X0,BH,Z0],[X1,BH,Z0]]];
    for(const [p,q] of ed){ctx.beginPath(); ctx.moveTo(...P(...p)); ctx.lineTo(...P(...q)); ctx.stroke();}
    ctx.lineWidth=Math.max(1,1.1*s); ctx.strokeStyle='rgba(13,31,61,.4)';
    for(const [p,q] of ed){ctx.beginPath(); ctx.moveTo(...P(...p)); ctx.lineTo(...P(...q)); ctx.stroke();}
  });
  ITEMS.sort((A,B)=>A.z-B.z);

  /* sagoma della teca sullo schermo, per tenere la pioggia dentro il vetro */
  function clipTeca(){const pts=[]; for(const x of [X0,X1]) for(const y of [PL,BH]) for(const z of [Z0,Z1]) pts.push(P(x,y,z));
    pts.sort((A,B)=>A[0]-B[0]||A[1]-B[1]); const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
    const lo=[],hi=[]; for(const p of pts){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0) lo.pop(); lo.push(p);}
    for(let i=pts.length-1;i>=0;i--){const p=pts[i]; while(hi.length>1&&cr(hi[hi.length-2],hi[hi.length-1],p)<=0) hi.pop(); hi.push(p);}
    const h=lo.slice(0,-1).concat(hi.slice(0,-1)); ctx.beginPath(); h.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p)); ctx.closePath(); ctx.clip();}
  function targa(t1,t2,x){
    const o=P(x,PL/2,Z1),ox=P(x+1,PL/2,Z1),oy=P(x,PL/2+1,Z1);
    ctx.save(); ctx.setTransform(DPR*(ox[0]-o[0]),DPR*(ox[1]-o[1]),DPR*(o[0]-oy[0]),DPR*(o[1]-oy[1]),DPR*o[0],DPR*o[1]);
    const k=Math.max(1,10/(22*s)); ctx.scale(k,k);
    const bw=W<600?100:236; ctx.fillStyle='#FFFFFF'; ctx.fillRect(-bw/2,-16,bw,32); ctx.strokeStyle='rgba(13,31,61,.2)'; ctx.lineWidth=1; ctx.strokeRect(-bw/2,-16,bw,32);
    ctx.fillStyle=C.notte; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.font='700 15px semplicitapro, "Helvetica Neue", Arial, sans-serif';
    ctx.fillText(W<600?t1:`${t1} · ${t2}`,0,1); ctx.restore();
  }

  /* MANO di MAMMA, a carta tagliata: palmo verso chi guarda, dita aperte che reggono la teca */
  function mano(){
    const z=40, k=HS, sc=pts=>pts.map(([x,y])=>[x*k,y*k]);
    const M=(pts,col)=>{path(sc(pts),z);ctx.fillStyle=col;ctx.fill();};
    /* manica e polsino fissi, il polso ruota */
    ctx.shadowColor='rgba(13,31,61,.18)'; ctx.shadowBlur=24*s*DPR; ctx.shadowOffsetY=10*s*DPR;
    path(sc([[-44,-246],[44,-246],[92,-640],[-30,-640]]),z,true); ctx.fillStyle=C.medio; ctx.fill();
    ctx.shadowColor='transparent'; ctx.shadowBlur=0; ctx.shadowOffsetY=0;
    path(sc([[-42,-224],[42,-224],[46,-250],[-46,-250]]),z,true); ctx.fillStyle='#FFFFFF'; ctx.fill(); ctx.strokeStyle='rgba(13,31,61,.22)'; ctx.lineWidth=Math.max(1,1.2*s); ctx.stroke();
    const fing=(b0,b1,t0,t1,ty)=>[[b0,-120],[b1,-120],[t1,ty-8],[t1-4,ty],[t0+3,ty],[t0,ty-10]];
    M([[-50,-118],[48,-118],[56,-150],[40,-232],[-36,-232],[-56,-168]],C.notte);
    M(fing(-52,-29,-74,-52,-4),C.notte); M(fing(-26,-2,-26,-4,-1),C.notte); M(fing(1,25,16,38,-3),C.notte); M(fing(27,46,48,64,-18),C.notte);
    M([[-50,-150],[-56,-182],[-100,-134],[-116,-108],[-106,-100],[-80,-120]],C.notte);
    M([[-50,-118],[2,-118],[-14,-172],[-34,-232],[-56,-168]],C.faccia);
  }

  /* ---------- disegno ---------- */
  function draw(){
    setupCam(); tilt(a);
    ctx.setTransform(DPR,0,0,DPR,0,0); ctx.clearRect(0,0,W,H);
    mano();
    for(const it of ITEMS) it.f();
  }
  const ease=t=>1-Math.pow(1-t,3);

  function size(){
    const r=cv.getBoundingClientRect(); W=r.width; H=r.height; DPR=Math.min(devicePixelRatio||1,1.75);
    cv.width=Math.round(W*DPR); cv.height=Math.round(H*DPR);
    s=Math.min(W*(W<600?.84:.82)/1060,H*.9/980); F=s*DIST; cx=W/2; cy=H*.52;
    if(!raf) draw();
  }

  /* ---------- testi di MAMMA ---------- */
  const TESTI={
    inizio:'Domani pioverebbe sulla Liguria, sulle serre del basilico DOP.',
    liguria:'Il basilico DOP non regge tre ore di pioggia.',
    misto:'Piove ancora sulle serre. Un po’ di più.',
    eq:'Equilibrio raggiunto. A Milano bastano gli ombrelli.',
    vedi:'Vedi? È per questo che lo facciamo.'
  };
  function dici(f){ if(fase===f) return; fase=f; voce.classList.remove('on'); void voce.offsetWidth; voce.textContent=TESTI[f]; voce.classList.add('on'); voce.dataset.fase=f; }

  /* ---------- ciclo ---------- */
  function frame(now){
    const dt=Math.min(.05,(now-(last||now))/1000); last=now;
    if(!toccato&&!rid()) aT=A0+Math.sin((now-t0)/1000*1.7)*1.4*deg;
    a+= (aT-a)*Math.min(1,dt*(drag?18:9));
    const sub=Math.max(1,Math.round(dt*240)); for(let k=0;k<sub;k++) step(dt/sub,a);
    cam.yaw+=(camT.yaw-cam.yaw)*Math.min(1,dt*5); cam.pitch+=(camT.pitch-cam.pitch)*Math.min(1,dt*5);
    const q=quote();
    bh+=((q.L<.05?1:Math.max(0,1-q.L*2.2))-bh)*Math.min(1,dt*.9);
    wetL+=(Math.min(1,q.L*1.6)-wetL)*Math.min(1,dt*.7); wetR+=(Math.min(1,q.R*1.6)-wetR)*Math.min(1,dt*.7);
    uo+=((q.R>.14?1:0)-uo)*Math.min(1,dt*3);
    /* fasi */
    if(toccato){
      if(q.L<.04){eqT+=dt; if(fase!=='eq'&&fase!=='vedi'&&eqT>.9){dici('eq'); fT=0;}}
      else {eqT=0; if(q.L>.25) jar=-1; if(fase!=='inizio'||q.L<.5) dici(q.L>.5?'liguria':'misto');}
      if(fase==='eq'||fase==='vedi'){fT+=dt; if(fT>1.4&&jar<0) jar=0; if(jar>=0&&jar<1) jar=Math.min(1,jar+dt/1.5); if(jar>=1&&fase==='eq') dici('vedi');}
    }
    draw();
    raf=visible&&!document.hidden?requestAnimationFrame(frame):0;
  }
  const kick=()=>{if(!raf&&visible&&!document.hidden){last=0;raf=requestAnimationFrame(frame);}};

  /* ---------- gesti ---------- */
  function setA(v){aT=Math.max(-AMAX,Math.min(AMAX,v)); const g=Math.round(aT/deg);
    cv.setAttribute('aria-valuenow',g); cv.setAttribute('aria-valuetext',g===0?'In piano':g<0?`Inclinato verso la Liguria di ${-g} gradi`:`Inclinato verso la Lombardia di ${g} gradi`);}
  function primo(){ if(toccato) return; toccato=true; hint&&hint.classList.add('via'); }
  cv.addEventListener('pointerdown',e=>{primo(); drag={x:e.clientX,a:aT}; cv.setPointerCapture(e.pointerId); cv.classList.add('preso'); kick();});
  cv.addEventListener('pointermove',e=>{
    if(drag){setA(drag.a+(e.clientX-drag.x)/(1000*s)*24*deg); kick(); return;}
    if(e.pointerType==='mouse'&&matchMedia('(hover:hover)').matches&&!rid()){const r=cv.getBoundingClientRect(); camT.yaw=((e.clientX-r.left)/r.width-.5)*.16; camT.pitch=((e.clientY-r.top)/r.height-.5)*.06; kick();}
  });
  const fine=()=>{drag=null; cv.classList.remove('preso');};
  cv.addEventListener('pointerup',fine); cv.addEventListener('pointercancel',fine);
  cv.addEventListener('pointerleave',()=>{camT.yaw=0;camT.pitch=0;});
  cv.addEventListener('keydown',e=>{const m={ArrowLeft:-2,ArrowRight:2,ArrowDown:-2,ArrowUp:2}[e.key]; if(m!=null){e.preventDefault(); primo(); setA(aT+m*deg); kick();}
    if(e.key==='Home'){primo();setA(-AMAX);kick();} if(e.key==='End'){primo();setA(AMAX);kick();}});
  setA(A0);

  new IntersectionObserver(es=>es.forEach(e=>{visible=e.isIntersecting; if(visible) kick();}),{threshold:.05}).observe(cv);
  document.addEventListener('visibilitychange',kick);
  new ResizeObserver(size).observe(cv);
  document.fonts&&document.fonts.ready.then(()=>{if(!raf) draw();});
  size(); dici('inizio');
  window.__modello={sim(sec,deg_){for(let k=0;k<sec*240;k++) step(1/240,deg_*deg); return quote();},get a(){return a},set(v){primo();setA(v*deg);},quote,get fase(){return fase}};
})();
