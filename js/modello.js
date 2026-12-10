/* Il modello di MAMMA, seconda prova. La teca riempie lo schermo e straborda ai lati.
   In alto il maltempo, sotto due protagonisti: il basilico DOP in Liguria (zona protetta) e una mano con l'ombrello in Lombardia (compensazione).
   Computer: la teca si inclina verso il puntatore, senza clic. Telefono: si inclina il telefono (come le vecchie app della birra), oppure si trascina.
   Motore 3D fatto a mano su canvas 2D: piani paralleli in prospettiva. Il maltempo è un liquido in una direzione che scivola verso il lato basso. */
(function(){
  const sez=document.getElementById('modello-sezione')||document.querySelector('section.mod'), cv=document.getElementById('modello'); if(!cv||!sez) return;
  const ctx=cv.getContext('2d');
  const testo=document.querySelector('.mod-testo .wrap'), voce=document.getElementById('modello-voce'), btn=document.getElementById('modello-attiva');
  const rid=()=>matchMedia('(prefers-reduced-motion: reduce)').matches, deg=Math.PI/180;
  /* solo i colori della palette di Diego, con le loro sfumature verso il bianco o verso lo scuro, e i grigi */
  const PAL={notte:'#0D1F3D',medio:'#2A4199',vivo:'#3A5FE0',blu:'#466FF6',giallo:'#F7E469',verde:'#82BE46',verde2:'#9ECD6C'};
  const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
  const toHex=a=>'#'+a.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
  const tinta=(h,t)=>toHex(hex(h).map(v=>v+(255-v)*t));   /* verso il bianco */
  const scuro=(h,t)=>toHex(hex(h).map(v=>v*(1-t)));       /* verso lo scuro */
  const mix=(a,b,t)=>{const A=hex(a),B=hex(b);t=Math.max(0,Math.min(1,t));return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')})`;};
  const shade=(h,t)=>{const A=h.startsWith('#')?hex(h):h.match(/\d+/g).map(Number);return `rgb(${A.slice(0,3).map(v=>Math.round(v*(1-t))).join(',')})`;};
  const C={notte:PAL.notte,faccia:tinta(PAL.notte,.12),medio:PAL.medio,blu:PAL.blu,giallo:PAL.giallo,verde:PAL.verde,
    foglia:PAL.verde,foglia2:scuro(PAL.verde,.25),secca:'#BCBFC4',secca2:'#979BA2',
    p1:tinta(PAL.blu,.66),p2:tinta(PAL.blu,.38),p3:PAL.blu,carta:'#EFF1F3',bagnato:tinta(PAL.blu,.72),
    cresta:'#D6DADF',cresta2:'#E5E8EB',vaso:tinta(PAL.notte,.28),vaso2:PAL.notte,
    mare:tinta(PAL.blu,.74),colle1:tinta(PAL.verde2,.55),colle2:tinta(PAL.verde2,.35),colle3:tinta(PAL.verde2,.7),
    casa1:tinta(PAL.giallo,.35),casa2:'#FFFFFF',casa3:tinta(PAL.giallo,.6),palazzo1:tinta(PAL.notte,.86),palazzo2:tinta(PAL.notte,.92),
    fiore:PAL.giallo,fioreBordo:scuro(PAL.giallo,.32),fioreLinea:scuro(PAL.giallo,.45)};
  const cl=(v,a,b)=>Math.max(a,Math.min(b,v));

  /* ---------- misure: 1000 unità = larghezza dello schermo ---------- */
  const Z0=-150,Z1=150,PL=40,DIST=2600;
  let CEIL=500,OU=0,HV=500,VF=1.9,W=1,H=1,DPR=1,s=1,F=1,cx=0,cy=0,BW=1160,BH=500,X0=-580,X1=580,ps=1,tel=false;
  let E=[0,0,0],R=[1,0,0],U=[0,1,0],Fw=[0,0,-1];
  function camera(){const p=.09,T=[0,BH/2,Z1]; E=[T[0],T[1]+DIST*Math.sin(p),T[2]+DIST*Math.cos(p)];
    let f=[T[0]-E[0],T[1]-E[1],T[2]-E[2]]; const l=Math.hypot(...f); Fw=f.map(v=>v/l); R=[1,0,0]; U=[R[1]*Fw[2]-R[2]*Fw[1],R[2]*Fw[0]-R[0]*Fw[2],R[0]*Fw[1]-R[1]*Fw[0]];}
  let rot=0,cr=1,sr=0; const PV={x:0,y:PL};
  function P(x,y,z){const dx=x-PV.x,dy=y-PV.y; return Pw(PV.x+dx*cr+dy*sr,PV.y-dx*sr+dy*cr,z);}
  function Pw(x,y,z){const d0=x-E[0],d1=y-E[1],d2=z-E[2]; const zv=d0*Fw[0]+d1*Fw[1]+d2*Fw[2];
    return [cx+F*(d0*R[0]+d1*R[1]+d2*R[2])/zv, cy-F*(d0*U[0]+d1*U[1]+d2*U[2])/zv];}
  function path(pts,z){ctx.beginPath(); pts.forEach((q,i)=>{const p=P(q[0],q[1],z); i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]);}); ctx.closePath();}
  function card(pts,z,col,o={}){const t=o.t??7;
    if(t){ if(o.sh!==false){ctx.shadowColor='rgba(13,31,61,.16)'; ctx.shadowBlur=16*s*DPR; ctx.shadowOffsetY=5*s*DPR;}
      path(pts,z-t); ctx.fillStyle=o.edge||shade(col,.16); ctx.fill(); ctx.shadowColor='transparent'; ctx.shadowBlur=0; ctx.shadowOffsetY=0;}
    path(pts,z); ctx.fillStyle=col; ctx.fill();}
  const rect=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
  const circ=(x,y,r,n=16)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*6.283)*r,y+Math.sin(i/n*6.283)*r]);

  /* ---------- maltempo: fisica in uno spazio fisso di 1000 unità ---------- */
  const N=100,DXp=10,K=.6,G=2000,DAMP=2.2,AMAX=9*deg,A0=-6*deg,H0=Math.tan(AMAX)/K*1000*.11;
  const h=new Float32Array(N),u=new Float32Array(N+1),Fl=new Float32Array(N+1); h.fill(H0);
  function step(dt,a){const gx=G*Math.sin(a),gp=K*G*Math.cos(a);
    for(let i=1;i<N;i++){u[i]+=dt*(-gp*(h[i]-h[i-1])/DXp+gx); u[i]*=1-DAMP*dt;} u[0]=u[N]=0;
    for(let i=1;i<N;i++){let f=u[i]*(u[i]>0?h[i-1]:h[i]); const lim=.45*DXp/dt; f=f>0?Math.min(f,h[i-1]*lim):Math.max(f,-h[i]*lim); Fl[i]=f;} Fl[0]=Fl[N]=0;
    for(let i=0;i<N;i++) h[i]=Math.max(0,h[i]-dt*(Fl[i+1]-Fl[i])/DXp);}
  const hx=xv=>{const x=xv*1000/BW, f=(x+500)/DXp-.5, i=cl(Math.floor(f),0,N-2), t=cl(f-i,0,1); return (h[i]*(1-t)+h[i+1]*t)*BW/1000;};
  function quote(){let L=0,Rr=0,T=0; for(let i=0;i<N;i++){const x=-500+(i+.5)*DXp; T+=h[i]; if(x<-25)L+=h[i]; else if(x>25)Rr+=h[i];} return {L:L/T,R:Rr/T};}

  /* ---------- stato ---------- */
  let a=A0,aT=A0,toccato=false,moto=false,trascina=null,visible=false,raf=0,last=0;const t0=performance.now();
  let g=.16,secco=.8,wetL=.9,wetR=.1,ombr=0,fase='',eqT=0,fT=0,fiore=0;
  for(let k=0;k<1500;k++) step(1/240,A0);

  /* ---------- disegno ---------- */
  function sfondo(){
    if(sez.dataset.fondo==='teca'){path(rect(X0,0,X1,BH),Z0); ctx.fillStyle='rgba(220,228,253,.38)'; ctx.fill();}
    /* pavimento in un pezzo solo: bagnato o asciutto, con il passaggio sfumato sotto la cresta */
    ctx.beginPath(); for(const [x,z] of [[X0,Z0],[X1,Z0],[X1,Z1+900],[X0,Z1+900]]) ctx.lineTo(...P(x,PL,z)); ctx.closePath();
    const A=P(-BW*.12,PL,0),B=P(BW*.12,PL,0), gr=ctx.createLinearGradient(A[0],A[1],B[0],B[1]);
    gr.addColorStop(0,mix(C.carta,C.bagnato,wetL)); gr.addColorStop(1,mix(C.carta,C.bagnato,wetR)); ctx.fillStyle=gr; ctx.fill();
  }
  function collina(x0,x1,amp,z,col,o=0){const HH=Math.min(HV-PL,640), pts=[[x0,PL]]; for(let x=x0;x<=x1;x+=10){const t=(x-x0)/(x1-x0); pts.push([x,PL+HH*amp*Math.pow(Math.sin(Math.PI*t),1.3)*(1+.12*Math.sin(3*Math.PI*t+o))]);} pts.push([x1,PL]); card(pts,z,col,{t:4,sh:false});}
  function fondali(){const HH=Math.min(HV-PL,640);
    /* Liguria: il mare sul bordo, le colline che ci scendono, tre case sulla costa */
    card(rect(X0,PL,-BW*.3,PL+HH*.05),-146,C.mare,{t:0});
    collina(-BW*.42,-40,.34,-134,C.colle1,.6); collina(-BW*.8,-BW*.36,.24,-138,C.colle3,1.3); collina(-BW*.36,-BW*.05,.2,-120,C.colle2,2.1);
    [[-BW*.335,.07,C.casa1],[-BW*.315,.095,C.casa2],[-BW*.293,.065,C.casa3]].forEach(([x,hh,c])=>card(rect(x,PL,x+BW*.019,PL+HH*hh),-112,c,{t:2,sh:false}));
    /* Lombardia: palazzi in due file */
    [[.06,.2],[.11,.34],[.16,.26],[.2,.44],[.255,.3],[.3,.38],[.35,.24],[.39,.32],[.44,.22],[.49,.36],[.54,.27],[.6,.4],[.66,.25],[.72,.33]].forEach(([x,hh],i)=>card(rect(BW*x,PL,BW*(x+.042),PL+HH*hh),-136,C.palazzo1,{t:3,sh:false}));
    [[.08,.14],[.15,.2],[.23,.12],[.29,.18],[.36,.15],[.42,.13],[.5,.17],[.57,.12],[.64,.19],[.71,.14]].forEach(([x,hh])=>card(rect(BW*x,PL,BW*(x+.05),PL+HH*hh),-122,C.palazzo2,{t:3,sh:false}));
  }
  function cresta(){const hh=Math.min(HV-PL,640)*.46;
    card([[-170,PL],[-90,PL+hh*.62],[-30,PL+hh*.92],[12,PL+hh],[66,PL+hh*.8],[140,PL+hh*.5],[200,PL]],-40,C.cresta);
    card([[-90,PL],[-20,PL+hh*.5],[36,PL+hh*.56],[110,PL]],20,C.cresta2);}

  /* basilico: dal germoglio alla pianta, si piega e ingiallisce sotto la pioggia */
  function foglia(x,y,len,ang,z,col,col2){const pts=[]; const ca=Math.cos(ang),sa=Math.sin(ang);
    for(let i=0;i<=10;i++){const t=i/10,w=len*.3*Math.pow(Math.sin(Math.PI*t),.75); pts.push([x+ca*len*t-sa*w,y+sa*len*t+ca*w]);}
    for(let i=9;i>0;i--){const t=i/10,w=len*.3*Math.pow(Math.sin(Math.PI*t),.75); pts.push([x+ca*len*t+sa*w,y+sa*len*t-ca*w]);}
    card(pts,z,col,{t:4,sh:false,edge:col2});
    ctx.strokeStyle=col2; ctx.lineWidth=Math.max(1,1.6*s*ps); ctx.beginPath(); ctx.moveTo(...P(x,y,z+.1)); ctx.lineTo(...P(x+ca*len*.85,y+sa*len*.85,z+.1)); ctx.stroke();}
  function basilico(){const xb=-BW*.22, k=ps, z=30;
    /* vaso */
    card([[xb-54*k,PL],[xb+54*k,PL],[xb+68*k,PL+100*k],[xb-68*k,PL+100*k]],z,C.vaso);
    card([[xb-78*k,PL+94*k],[xb+78*k,PL+94*k],[xb+78*k,PL+124*k],[xb-78*k,PL+124*k]],z+2,C.vaso2,{t:4});
    const y0=PL+124*k, Hp=(36+140*g)*k, cur=secco*80*k, col=mix(C.foglia,C.secca,secco), col2=mix(C.foglia2,C.secca2,secco);
    const pt=t=>[xb+cur*t*t,y0+Hp*t-secco*Hp*.18*t*t];
    /* foglia caduta */
    if(secco>.55) foglia(xb+96*k,PL+6,62*k*Math.min(1,g*2+.4),-.08,z+40,mix(C.secca,C.secca2,.4),C.secca2);
    /* stelo */
    const st=[]; for(let i=0;i<=8;i++){const [x,y]=pt(i/8); st.push([x-5*k*(1-i/10),y]);} for(let i=8;i>=0;i--){const [x,y]=pt(i/8); st.push([x+5*k*(1-i/10),y]);}
    card(st,z+4,col2,{t:3,sh:false});
    /* coppie di foglie che compaiono crescendo */
    const FR=[.26,.5,.72,.9];
    FR.forEach((f,i)=>{const nasce=i*.2, q=cl((g-nasce)/.24,0,1); if(q<=0) return;
      const [x,y]=pt(f), L=(78-i*9)*k*q*(1-.22*secco), up=(30+i*6)*deg, ang=up-secco*(80+i*4)*deg;
      foglia(x,y,L,ang,z+6,col,col2); foglia(x,y,L,Math.PI-ang,z+5,col,col2);});
    /* punta */
    const [tx,ty]=pt(1); foglia(tx,ty,26*k,(80-secco*120)*deg,z+7,col,col2); foglia(tx,ty,22*k,(110+secco*90)*deg,z+7,col,col2);
    /* fiori quando è al massimo */
    if(fiore>.02){ctx.strokeStyle=col2; ctx.lineWidth=Math.max(1.5,3*s*k); ctx.beginPath(); ctx.moveTo(...P(tx,ty,z+8)); ctx.lineTo(...P(tx,ty+58*k*fiore,z+8)); ctx.stroke();
      for(let i=0;i<5;i++){const yy=ty+12*k+i*11*k*fiore, r=(9-i)*k*fiore; for(const sx of [-1,1]) {const fc=circ(tx+sx*(7-i)*k*fiore,yy,r*1.15,12); card(fc,z+9,C.fiore,{t:5,edge:C.fioreBordo}); path(fc,z+9); ctx.strokeStyle=C.fioreLinea; ctx.lineWidth=Math.max(1,1.6*s*k); ctx.stroke();}}}
  }
  /* Lombardia: una mano con l'ombrello, che si apre quando piove */
  let ombX=0,ombW=0,ombY=0,ombH=0;
  const cupola=x=>{if(ombr<.5||!ombW) return null; const t=(x-ombX)/ombW+.5; if(t<.02||t>.98) return null; return ombY+ombH*Math.sqrt(Math.max(0,1-(2*t-1)*(2*t-1)));};
  function ombrello(){const k=ps, xb=BW*.22, z=60, tt=(performance.now()-t0)/1000, bob=rid()?0:Math.sin(tt*1.3)*7*k;
    const tip=PL+Math.min(380*k,(HV-PL)*.56)+bob, hyb=PL+96*k+bob, o=ombr;
    /* asta e manico a J: una sola linea */
    const r=14*k, pts=[[xb,tip+18*k],[xb,hyb]]; for(let i=0;i<=10;i++){const th=i/10*Math.PI; pts.push([xb-r+r*Math.cos(th),hyb-r*Math.sin(th)]);} pts.push([xb-2*r,hyb+8*k]);
    ctx.shadowColor='rgba(13,31,61,.16)'; ctx.shadowBlur=12*s*DPR; ctx.shadowOffsetY=4*s*DPR;
    ctx.strokeStyle=C.notte; ctx.lineCap='round'; ctx.lineJoin='round'; ctx.lineWidth=Math.max(2,7*k*s);
    ctx.beginPath(); pts.forEach((q,i)=>{const p=P(q[0],q[1],z); i?ctx.lineTo(...p):ctx.moveTo(...p);}); ctx.stroke();
    ctx.shadowColor='transparent'; ctx.shadowBlur=0; ctx.shadowOffsetY=0;
    if(o<.5){
      /* chiuso: un fuso stretto attorno all'asta, si gonfia appena quando sta per aprirsi */
      const y0=hyb+56*k, y1=tip, g=1+o*1.6, L=[],Rr=[];
      for(let i=0;i<=12;i++){const t=i/12, w=(t<.3?6+28*(t/.3):34-30*((t-.3)/.7))*k*g*.5; const y=y0+(y1-y0)*t; L.push([xb-w,y]); Rr.push([xb+w,y]);}
      card(L.concat(Rr.reverse()),z+8,C.medio,{t:4});
      ctx.strokeStyle='rgba(13,31,61,.3)'; ctx.lineWidth=Math.max(1,1.4*s*k); ctx.beginPath(); ctx.moveTo(...P(xb,y0+(y1-y0)*.12,z+8.1)); ctx.lineTo(...P(xb,y1-6*k,z+8.1)); ctx.stroke();
      ombW=0;
    } else {
      /* aperto: cupola con il bordo a festoni */
      const q=(o-.5)/.5, n=12, Wc=(110+190*q)*k, Hc=(70+40*q)*k, base=tip-Hc, P2=[];
      for(let i=0;i<=n;i++){const t=i/n; P2.push([xb+(t-.5)*Wc,base+Hc*Math.sqrt(Math.max(0,1-(2*t-1)*(2*t-1)))]);}
      for(let i=n;i>=0;i--){const t=i/n; P2.push([xb+(t-.5)*Wc,base-((i%2||i===0||i===n)?0:14*q*k)]);}
      card(P2,z+8,C.medio);
      ctx.strokeStyle='rgba(13,31,61,.32)'; ctx.lineWidth=Math.max(1,1.6*s*k); ctx.beginPath();
      for(const t of [.25,.5,.75]){ctx.moveTo(...P(xb,tip,z+8.1)); ctx.lineTo(...P(xb+(t-.5)*Wc,base,z+8.1));} ctx.stroke();
      ombX=xb; ombW=Wc; ombY=base; ombH=Hc;
    }
  }
  let SAG=[];
  const LAY=[{z:-90,c:C.p1,f:1,o:0},{z:-10,c:C.p2,f:.8,o:1.7},{z:70,c:C.p3,f:.52,o:3.1}];
  /* la nuvola è una massa attorno al soffitto visibile: scende nella scena e sale sotto la sezione di sopra, solo dove c'è maltempo */
  function nuvola(L){const top=CEIL, tt=(performance.now()-t0)/1000, su=[], giu=[];
    const HM=90*BW/1000;
    for(let x=X0;x<=X1;x+=8){const h0=hx(x)*L.f, hh=h0<.3?0:Math.pow(h0,.6)*Math.pow(HM,.4); const lobo=hh>3?Math.abs(Math.sin(x*.026+L.o+tt*.45))*Math.min(tel?44:26,hh*.42):0, l2=hh>3?Math.abs(Math.sin(x*.019+L.o*1.7+tt*.3))*Math.min(30,hh*.3):0;
      giu.push([x,top-Math.max(0,hh*VF+lobo)]); su.push([x,top+Math.min(OU+40,hh*VF*.9+l2)]);}
    const pts=giu.concat(su.reverse()); card(pts,L.z,L.c,{t:6,edge:shade(L.c,.12)}); if(L===LAY[2]) SAG.push(pts.map(q=>P(q[0],q[1],L.z)));}
  function pioggia(z,j){const tt=(performance.now()-t0)/1000, gg=moto?a-rot:0, dx=Math.sin(gg), dy=-Math.cos(gg);
    ctx.strokeStyle='rgba(58,95,224,.55)'; ctx.lineWidth=Math.max(2,3*s); ctx.lineCap='round'; ctx.beginPath();
    for(let x=X0+14;x<X1;x+=(tel?54:44)){const hh=hx(x), I=hh/(H0*BW/1000*1.6); if(I<.18) continue; const n=Math.min(1,I);
      const yb=CEIL-hh*(VF-.2); let yg=PL; const cu=cupola(x); if(cu!=null) yg=Math.max(yg,cu+4);
      const span=(yb-yg)/(-dy); if(span<20) continue;
      for(let k=0;k<3;k++){const d=(((tt*560+x*7.1+j*131)+k*span/3)%span+span)%span, d2=d+(tel?56:36)*n; if(d2>span) continue;
        const A=P(x+dx*d,yb+dy*d,z),B=P(x+dx*d2,yb+dy*d2,z); ctx.moveTo(...A); ctx.lineTo(...B);}}
    ctx.stroke();}
  /* il nome della regione scritto dentro la teca, sul fondo, allineato al bordo esterno */
  function nome(t1,t2,lato){const xe=lato<0?-Math.min(BW/2,500)+28:Math.min(BW/2,500)-28, y=PL+(tel?70:60), z=Z1-20;
    const o=P(xe,y,z),ox=P(xe+1,y,z),oy=P(xe,y+1,z);
    ctx.save(); ctx.setTransform(DPR*(ox[0]-o[0]),DPR*(ox[1]-o[1]),DPR*(o[0]-oy[0]),DPR*(o[1]-oy[1]),DPR*o[0],DPR*o[1]); ctx.scale(1/s,1/s);
    const f1=tel?22:cl(W/30,30,54), f2=tel?12:cl(W/90,14,19);
    ctx.textAlign=lato<0?'left':'right'; ctx.textBaseline='alphabetic';
    ctx.fillStyle='#3A4A5E'; ctx.font=`400 ${f2}px semplicitapro, "Helvetica Neue", Arial, sans-serif`; ctx.fillText(t2,0,-4);
    ctx.fillStyle=C.notte; ctx.font=`700 ${f1}px semplicitapro, "Helvetica Neue", Arial, sans-serif`; ctx.fillText(t1,0,-f2-12);
    ctx.restore();}
  function vetro(){}

  /* le scritte in alto: l'HTML resta per l'accessibilità ma è trasparente, qui si disegnano parola per parola */
  const cvT=document.getElementById('modello-testo'), ctT=cvT&&cvT.getContext('2d'); let PAR=[], voceT=0;
  function parole(){ if(!cvT) return; PAR=[]; const rs=sez.getBoundingClientRect();
    for(const el of document.querySelectorAll('.mod-testo h1,.mod-testo h2,.mod-voce')){ const cs=getComputedStyle(el), font=`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, col=el.classList.contains('mod-voce')?(el.dataset.fase==='vedi'?C.notte:C.medio):C.notte;
      ctT.font=font; const asc=ctT.measureText('Hg').fontBoundingBoxAscent||parseFloat(cs.fontSize)*.8;
      const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT); let n; while((n=w.nextNode())){ const re=/\S+/g; let m; while((m=re.exec(n.data))){ const rg=document.createRange(); rg.setStart(n,m.index); rg.setEnd(n,m.index+m[0].length); const b=rg.getClientRects()[0]; if(!b) continue;
        PAR.push({t:m[0],x:b.left-rs.left,y:b.top-rs.top+asc,font,col,ls:cs.letterSpacing,voce:el.classList.contains('mod-voce')}); }}}}
  function scritte(){ if(!ctT) return; ctT.setTransform(DPR,0,0,DPR,0,0); ctT.clearRect(0,0,W,H);
    const al=Math.min(1,(performance.now()-voceT)/420);
    const giro=(bianco)=>{for(const p of PAR){ctT.font=p.font; if('letterSpacing' in ctT) ctT.letterSpacing=p.ls==='normal'?'0px':p.ls; ctT.globalAlpha=p.voce?1-Math.pow(1-al,3):1; ctT.fillStyle=bianco?'#FFFFFF':p.col; ctT.fillText(p.t,p.x,p.y);} ctT.globalAlpha=1;};
    giro(false);
    if(SAG.length){ctT.save(); ctT.beginPath(); for(const sg of SAG){sg.forEach((q,i)=>i?ctT.lineTo(q[0],q[1]):ctT.moveTo(q[0],q[1])); ctT.closePath();} ctT.clip(); giro(true); ctT.restore();}
  }
  function draw(){
    if(!sez.offsetParent){raf=0; return;}
    if(!W||!H||!isFinite(W/H)){raf=0; return;}
    camera(); cr=Math.cos(rot); sr=Math.sin(rot); SAG=[];
    ctx.setTransform(DPR,0,0,DPR,0,0); ctx.clearRect(0,0,W,H);
    sfondo(); fondali();
    nuvola(LAY[0]); cresta(); nuvola(LAY[1]); pioggia(10,0);
    basilico(); ombrello(); nuvola(LAY[2]);
    nome('Liguria','zona protetta',-1); nome('Lombardia','zona di compensazione',1);
    vetro();
    scritte();
  }

  function size(){
    const r=sez.getBoundingClientRect(); W=r.width; H=r.height; DPR=Math.min(devicePixelRatio||1,1.75);
    cv.width=Math.round(W*DPR); cv.height=Math.round(H*DPR); if(cvT){cvT.width=cv.width; cvT.height=cv.height;}
    tel=W<700; s=W/1000; VF=tel?5:1.9;
    BW=tel?1120:1160;
    /* la sezione sale sotto quella della mappa di --sopra: lì passa solo la nuvola, la scena vera sta nella parte visibile */
    const O=Math.max(0,-parseFloat(getComputedStyle(sez).marginTop)||0), Hv=H-O;
    const yC=0, yB=O+Hv*(tel?.84:.95); X0=-BW*1.4; X1=BW*1.4; BH=(yB-yC)/s; PV.y=PL; HV=(Hv*(tel?.84:.95))/s; OU=O/s; CEIL=BH-OU-4;
    ps=cl((HV-PL)*(tel?.5:.68)/440,.5,1.6);
    F=s*DIST; cx=W/2; cy=(yC+yB)/2;
    parole(); if(!raf) draw();
  }

  /* ---------- parole ---------- */
  const T={
    inizio:()=>moto?'Domani pioverà sulla Liguria. Inclina il telefono verso destra.':(tel?'Domani pioverà sulla Liguria. Trascina verso destra.':'Domani pioverà sulla Liguria. Porta il puntatore verso destra.'),
    liguria:()=>'Il basilico DOP non regge la pioggia.',
    misto:()=>'Ancora un po’.',
    eq:()=>'Equilibrio raggiunto. A Milano basta un ombrello.',
    vedi:()=>'Vedi? È per questo che lo facciamo.'
  };
  function dici(f,forza){ if(fase===f&&!forza) return; fase=f; voce.classList.remove('on'); void voce.offsetWidth; voce.textContent=T[f](); voce.dataset.fase=f; voce.classList.add('on'); sez.classList.toggle('fatto',f==='vedi'); voceT=performance.now(); parole(); if(!raf) draw(); }

  /* ---------- ciclo ---------- */
  function frame(now){
    const dt=Math.min(.05,(now-(last||now))/1000); last=now;
    if(!toccato&&!rid()) aT=A0+Math.sin((now-t0)/1000*1.6)*1.3*deg;
    a+=(aT-a)*Math.min(1,dt*(moto?14:7));
    rot=moto?0:a*.4;
    const sub=Math.max(1,Math.round(dt*240)); for(let k=0;k<sub;k++) step(dt/sub,a);
    const q=quote();
    if(q.L<.05){g=Math.min(1,g+dt*.32); secco=Math.max(0,secco-dt*.7);} else if(q.L>.15){secco=Math.min(1,secco+dt*.6*q.L); g=Math.max(.14,g-dt*.04*q.L);}
    wetL+=(Math.min(1,q.L*1.6)-wetL)*Math.min(1,dt*.8); wetR+=(Math.min(1,q.R*1.6)-wetR)*Math.min(1,dt*.8);
    ombr+=((q.R>.14?1:0)-ombr)*Math.min(1,dt*4);
    if(toccato){
      if(q.L<.04){eqT+=dt; if(eqT>.8&&fase!=='eq'&&fase!=='vedi'){dici('eq'); fT=0; if(btn) btn.hidden=true;}}
      else {eqT=0; if(q.L>.12) dici(q.L>.5?'liguria':'misto');}
      if(fase==='eq'){fT+=dt; if(fT>2.4&&g>.92) dici('vedi');}
    }
    fiore+=((fase==='vedi'&&secco<.1?1:0)-fiore)*Math.min(1,dt*2);
    draw();
    raf=visible&&!document.hidden?requestAnimationFrame(frame):0;
  }
  const kick=()=>{if(!raf&&visible&&!document.hidden){last=0;raf=requestAnimationFrame(frame);}};

  /* ---------- gesti ---------- */
  function setA(v){aT=cl(v,-AMAX,AMAX); const gr=Math.round(aT/deg);
    cv.setAttribute('aria-valuenow',gr); cv.setAttribute('aria-valuetext',gr===0?'In piano':gr<0?`Inclinato verso la Liguria di ${-gr} gradi`:`Inclinato verso la Lombardia di ${gr} gradi`);}
  function primo(){if(toccato) return; toccato=true; sez.classList.add('toccato');}
  /* computer: il puntatore inclina la teca, senza clic */
  sez.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse') return; const r=sez.getBoundingClientRect(); primo(); setA(((e.clientX-r.left)/r.width-.5)*2.4*AMAX); kick();});
  /* touch senza giroscopio: si trascina */
  cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||moto) return; primo(); trascina={x:e.clientX,a:aT}; kick();});
  cv.addEventListener('pointermove',e=>{if(!trascina) return; setA(trascina.a+(e.clientX-trascina.x)/W*2.6*AMAX); kick();});
  const fine=()=>{trascina=null;}; cv.addEventListener('pointerup',fine); cv.addEventListener('pointercancel',fine);
  cv.addEventListener('keydown',e=>{const m={ArrowLeft:-1.5,ArrowRight:1.5,ArrowDown:-1.5,ArrowUp:1.5}[e.key]; if(m!=null){e.preventDefault(); primo(); setA(aT+m*deg); kick();}});
  /* telefono: l'inclinazione vera, dopo il permesso su iPhone */
  /* telefono: l'inclinazione vera. Si ascoltano sia l'orientamento sia l'accelerometro, perché alcuni browser
     (Brave con gli scudi, alcuni Android) danno l'uno e non l'altro, o li danno vuoti */
  const iOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  let daOrient=false, ascolto=false;
  function angolo(){return (screen.orientation&&screen.orientation.angle)||window.orientation||0;}
  function inclina(t){if(!moto){moto=true; if(btn) btn.hidden=true; primo(); dici('inizio',true);} setA(cl(t/22,-1,1)*AMAX); kick();}
  function orient(e){if(e.gamma==null&&e.beta==null) return; daOrient=true; const ang=angolo();
    let t=e.gamma||0; if(ang===90) t=e.beta||0; else if(ang===-90||ang===270) t=-(e.beta||0); inclina(t);}
  function motion(e){if(daOrient) return; const g=e.accelerationIncludingGravity; if(!g||(g.x==null&&g.y==null)) return; const ang=angolo();
    let v=(ang===90?g.y:ang===-90||ang===270?-g.y:-g.x)||0; if(iOS) v=-v; inclina(Math.asin(cl(v/9.81,-1,1))/deg);}
  function ascolta(){if(ascolto) return; ascolto=true; addEventListener('deviceorientation',orient); addEventListener('devicemotion',motion);
    /* se dopo un po' non arriva niente, si resta al trascinamento e si dice */
    setTimeout(()=>{if(!moto){if(btn) btn.hidden=true; T.inizio=()=>(navigator.brave?'Brave blocca i sensori di movimento. Trascina verso destra, o apri la pagina con Chrome per inclinare il telefono.':'Il browser non lascia leggere l\u2019inclinazione. Trascina verso destra.'); dici('inizio',true);}},2500);}
  /* diagnosi: con ?giro nell'indirizzo compare un riquadro con quello che arriva dai sensori */
  const DG=/[?&]giro/.test(location.search)?document.createElement('pre'):null, dg={perm:'-',o:0,m:0,g:'-',x:'-'};
  if(DG){DG.style.cssText='position:fixed;z-index:99;left:8px;bottom:8px;margin:0;padding:8px 10px;background:#0D1F3D;color:#fff;font:12px/1.4 monospace;border-radius:8px;opacity:.92;pointer-events:none';
    document.body.appendChild(DG); setInterval(()=>{DG.textContent=`coarse ${matchMedia('(pointer:coarse)').matches}  chiede ${typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission}\npermesso ${dg.perm}  ascolto ${ascolto}  moto ${moto}\norient ${dg.o}  gamma ${dg.g}\nmotion ${dg.m}  x ${dg.x}\nsicuro ${isSecureContext}  ${navigator.userAgent.slice(0,60)}`;},300);
    addEventListener('deviceorientation',e=>{dg.o++; dg.g=e.gamma==null?'null':e.gamma.toFixed(1);}); addEventListener('devicemotion',e=>{dg.m++; const g=e.accelerationIncludingGravity; dg.x=g&&g.x!=null?g.x.toFixed(2):'null';});}
  const coarse=matchMedia('(pointer:coarse)').matches, chiede=typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function';
  if(coarse&&btn&&navigator.brave){T.inizio=()=>'Brave blocca i sensori di movimento. Trascina verso destra, o apri la pagina con Chrome per inclinare il telefono.'; dici('inizio',true);}
  else if(coarse&&btn){
    if(chiede){btn.hidden=false;
      btn.addEventListener('click',()=>{const reqs=[DeviceOrientationEvent.requestPermission()]; if(typeof DeviceMotionEvent!=='undefined'&&typeof DeviceMotionEvent.requestPermission==='function') reqs.push(DeviceMotionEvent.requestPermission());
        Promise.allSettled(reqs).then(r=>{dg.perm=r.map(x=>x.status==='fulfilled'?x.value:'errore').join(','); ascolta();});});}
    else ascolta();
  }
  setA(A0);

  new IntersectionObserver(es=>es.forEach(e=>{visible=e.isIntersecting; if(visible) kick();}),{threshold:.05}).observe(sez);
  document.addEventListener('visibilitychange',kick);
  new ResizeObserver(size).observe(sez);
  document.fonts&&document.fonts.ready.then(()=>{parole(); if(!raf) draw();});
  size(); dici('inizio');
  window.__modello={set(v){primo();setA(v*deg);},sim(sec,d){for(let k=0;k<sec*240;k++) step(1/240,d*deg); return quote();},quote,get fase(){return fase},get g(){return g}};
})();
