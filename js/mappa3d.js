/* MAMMA · mappa della nuova home vista dall'orbita, con grandangolo.
   Disegnata su canvas 2D senza librerie. Legge R, PROT, FLOWS, INT, TIPI, COMUNI e ico() da mappa.js
   e ne riusa select, selectInt, focusPair e reset, così ricerca, pannello laterale e pin restano gli stessi.
   La mappa SVG resta nel documento, nascosta, e torna visibile se questo file non parte. */
(function(){
  const viewer=document.getElementById('viewer');
  if(!viewer||typeof R==='undefined'||typeof FLOWS==='undefined') return;
  const ridMq=matchMedia('(prefers-reduced-motion: reduce)');
  const rid=()=>ridMq.matches;

  const cv=document.createElement('canvas'); cv.className='m3d-cv'; cv.setAttribute('aria-hidden','true');
  const pinL=document.createElement('div'); pinL.className='m3d-pins';
  /* la tela occupa tutta la sezione e passa sotto al resto, sfumando verso i bordi. L'Italia resta centrata sul riquadro della mappa */
  const sez=viewer.closest('.n-oggi')||viewer.parentElement;
  const fondo=document.createElement('div'); fondo.className='m3d-fondo'; fondo.append(cv,pinL); sez.prepend(fondo);
  viewer.classList.add('m3d');
  const ctx=cv.getContext('2d'), ctxM=ctx;

  /* ---------- celle: le regioni rasterizzate in una griglia da 6 unità ---------- */
  const NAMES=Object.keys(R), ST=6, NX=88, NY=93;
  const off=document.createElement('canvas'); off.width=528; off.height=560;
  const oc=off.getContext('2d',{willReadFrequently:true});
  NAMES.forEach((n,i)=>{oc.fillStyle=`rgb(${i+1},0,0)`; oc.fill(new Path2D(R[n].d));});
  const px=oc.getImageData(0,0,528,560).data;
  const lab=new Int8Array(NX*NY).fill(-1);
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=((3+j*ST)*528+(3+i*ST))*4; if(px[k+3]>200&&px[k]>0) lab[j*NX+i]=px[k]-1;}
  const regAt=(i,j)=>(i<0||j<0||i>=NX||j>=NY)?-1:lab[j*NX+i];
  const isP=NAMES.map(n=>PROT.has(n));

  /* ---------- mondo: la griglia piegata su una sfera ---------- */
  const S=2, RE=12150;
  function W3(mx,my,h,o){const X=(mx-264)*S,Z=(my-280)*S,l=Math.sqrt(X*X+RE*RE+Z*Z),k=(RE+h)/l; o[0]=X*k; o[1]=RE*k-RE; o[2]=Z*k; return o;}
  const NC=(NX+1)*(NY+1), CW=new Float32Array(NC*3), CP=new Float32Array(NC*3), tmp=[0,0,0];
  for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){W3(i*ST,j*ST,0,tmp); const c=(j*(NX+1)+i)*3; CW[c]=tmp[0]; CW[c+1]=tmp[1]; CW[c+2]=tmp[2];}
  const ci=(i,j)=>j*(NX+1)+i;
  const LAND=[]; for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const r=lab[j*NX+i]; if(r>=0) LAND.push({i,j,r});}
  /* bordi: costa e confini tra regioni, più il contorno di ogni regione per evidenziarla */
  const COAST=[], BORD=[], RED=NAMES.map(()=>[]);
  for(const c of LAND){
    const sides=[[1,0,ci(c.i+1,c.j),ci(c.i+1,c.j+1)],[-1,0,ci(c.i,c.j),ci(c.i,c.j+1)],[0,1,ci(c.i,c.j+1),ci(c.i+1,c.j+1)],[0,-1,ci(c.i,c.j),ci(c.i+1,c.j)]];
    for(const [dx,dy,a,b] of sides){const n=regAt(c.i+dx,c.j+dy); if(n===c.r) continue; RED[c.r].push(a,b); if(n<0) COAST.push(a,b); else if(dx>0||dy>0) BORD.push(a,b);}
  }

  /* contorni delle regioni dai tracciati di regions.json, piegati sulla sfera */
  const SHAPES=NAMES.map((n,ri)=>{const subs=[]; (R[n].d.match(/M[^M]*/g)||[]).forEach(sub=>{const v=(sub.match(/-?\d+\.?\d*/g)||[]).map(Number); if(v.length<6) return; const w=new Float32Array(v.length/2*3); for(let q=0;q<v.length/2;q++){W3(v[q*2],v[q*2+1],0,tmp); w[q*3]=tmp[0]; w[q*3+1]=tmp[1]; w[q*3+2]=tmp[2];} subs.push({w,p:new Float32Array(v.length/2*3)});}); W3(R[n].c[0],R[n].c[1],0,tmp); return {subs,c:[tmp[0],tmp[1],tmp[2]],ri};});
  const GRAIN=LAND.map(c=>{W3(3+c.i*ST,3+c.j*ST,0,tmp); return [tmp[0],tmp[1],tmp[2],c.r];});
  const layer=document.createElement('canvas'), lc=layer.getContext('2d',{willReadFrequently:true});
  /* filtro che sfoca e poi taglia netto l'alfa, così i dischi della pioggia si fondono in masse dai bordi morbidi */
  const META='filter' in ctx;
  if(META){const sv=document.createElementNS('http://www.w3.org/2000/svg','svg'); sv.setAttribute('width','0'); sv.setAttribute('height','0'); sv.setAttribute('aria-hidden','true'); sv.style.position='absolute';
    sv.innerHTML=`<filter id="m3d-meta" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${4*Math.min(2,window.devicePixelRatio||1)}"/><feComponentTransfer><feFuncA type="linear" slope="18" intercept="-7"/></feComponentTransfer></filter>`; document.body.appendChild(sv);}
  const blurEl=META?document.querySelector('#m3d-meta feGaussianBlur'):null;

  /* ---------- camera ---------- */
  const deg=Math.PI/180;
  const VIEW0={tx:0,tz:140,d:660,p:46*deg,f:66*deg};
  const cam={...VIEW0}; let tw=null;
  const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  function fly(to,dur=950){if(rid()){Object.assign(cam,to); tw=null; return;} tw={a:{...cam},b:{...cam,...to},t0:performance.now(),dur};}
  function stepCam(now){if(!tw) return false; const k=Math.min(1,(now-tw.t0)/tw.dur),e=ease(k); for(const key in tw.b) cam[key]=tw.a[key]+(tw.b[key]-tw.a[key])*e; if(k>=1) tw=null; return true;}
  function viewFor(b){const cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2,s=Math.max(b[2]-b[0],(b[3]-b[1])*1.15)*S; const f=54*deg,p=68*deg; return {tx:(cx-264)*S,tz:(cy-280)*S,d:Math.max(460,s*1.55/(2*Math.tan(f/2))+160),p,f};}

  let W=1,H=1,VW=1,VH=1,OX=0,OY=0,DPR=1,F=1,Cx=0,Cy=0,Cz=0,sp=0,cp=0;
  function setup(){const p=cam.p; sp=Math.sin(p); cp=Math.cos(p); Cx=cam.tx; Cy=cam.d*sp; Cz=cam.tz+cam.d*cp; F=(VH/2)/Math.tan(cam.f/2);}
  /* proiezione: avanti (0,-sin p,-cos p), su (0,cos p,-sin p), destra (1,0,0) */
  function proj(x,y,z,o,k){const dx=x-Cx,dy=y-Cy,dz=z-Cz; const zc=-dy*sp-dz*cp; const yc=dy*cp-dz*sp; o[k]=OX+dx*F/zc; o[k+1]=OY-yc*F/zc; o[k+2]=zc;}

  /* ---------- pioggia ---------- */
  const PAIRS=FLOWS.filter(f=>!f.extra).map(f=>({f,s:R[f.from].c,e:R[f.to].c,a:f.pct/100}));
  let k=1,kFrom=1,kTo=1,kT=0;
  const RN=new Float32Array(NX*NY);
  function rain(t){
    const pos=PAIRS.map(o=>{const dx=o.e[0]-o.s[0],dy=o.e[1]-o.s[1],L=Math.hypot(dx,dy),ar=Math.sin(Math.PI*k)*22; const dim=sel&&sel!==o.f?.35:1; return [o.s[0]+dx*k-dy/L*ar,o.s[1]+dy*k+dx/L*ar,o.a*dim];});
    for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const x=3+i*ST,y=3+j*ST; let I=0;
      for(const q of pos){const dx=x-q[0],dy=y-q[1],d2=dx*dx+dy*dy; if(d2<12000) I+=q[2]*1.35*Math.exp(-d2/1568);}
      if(I>.05){I*=.9+.1*Math.sin(x*.07)*Math.sin(y*.06);}
      RN[j*NX+i]=I>1?1:I<0?0:I;}
  }

  /* ---------- stato ---------- */
  let sel=null, hov=-1, par={x:0,y:0}, parT={x:0,y:0}, visible=false;
  const pins=INT.map(v=>{const b=document.createElement('button'); b.type='button'; b.className='m3d-pin'+(v.extra?' extra':''); b.tabIndex=-1;
    b.setAttribute('aria-label',`${TIPI[v.t].nome}, ${v.dove}, ${v.ora}`); b.innerHTML=`<span class="d">${ico(v.t)}</span>`;
    b.addEventListener('click',()=>selectInt(v)); pinL.appendChild(b); return {v,b};});
  const com=document.createElement('span'); com.className='m3d-pin m3d-com'; com.setAttribute('aria-hidden','true'); com.innerHTML=`<span class="d">${ico('pin')}</span>`; pinL.appendChild(com);
  let comP=null, curInt=null;

  /* ---------- disegno ---------- */
  const SKY='rgba(255,255,255,0)';
  let LQ=false; /* mentre la camera vola si salta il superfluo, poi un disegno completo a fermo */
  function draw(now){
    setup();
    ctx.setTransform(DPR,0,0,DPR,0,0); ctx.clearRect(0,0,W,H);
    /* globo: arco dell'orizzonte */
    const vx=Cx,vy=Cy+RE,vz=Cz,L2=vx*vx+vy*vy+vz*vz,L=Math.sqrt(L2),q=RE*RE/L2,rh=RE*Math.sqrt(1-q);
    const hx=vx*q,hy=-RE+vy*q,hz=vz*q, nx=vx/L,ny=vy/L,nz=vz/L;
    let ax=0,ay=nz,az=-ny; const al=Math.hypot(ay,az)||1; ay/=al; az/=al; const bx=ny*az-nz*ay,by=nz*ax-nx*az,bz=nx*ay-ny*ax;
    /* orizzonte: si tiene solo il tratto continuo più lungo, nell'ordine del cerchio. Ordinare i punti per x
       con la camera molto inclinata univa punti lontani e disegnava righe verticali su tutta la tela */
    const o=[0,0,0]; let arc=[], cur=[];
    for(let s=0;s<=1440&&cur.length<=720;s++){const t=(s%720)/720*Math.PI*2,c=Math.cos(t)*rh,sn=Math.sin(t)*rh; proj(hx+ax*c+bx*sn,hy+ay*c+by*sn,hz+az*c+bz*sn,o,0);
      const ok=o[2]>5&&Math.abs(o[0])<10*W&&Math.abs(o[1])<10*H, prev=cur[cur.length-1];
      if(ok&&(!prev||Math.hypot(o[0]-prev[0],o[1]-prev[1])<W*.6)) cur.push([o[0],o[1]]); else {if(cur.length>arc.length) arc=cur; cur=ok?[[o[0],o[1]]]:[];}}
    if(cur.length>arc.length) arc=cur;
    if(arc.length>1&&arc[0][0]>arc[arc.length-1][0]) arc.reverse();
    const top=arc.length?Math.min(...arc.map(a=>a[1])):-10;
    const gr=ctx.createLinearGradient(0,Math.max(-H,top),0,Math.max(-H,top)+H*.32);
    gr.addColorStop(0,'rgba(226,232,244,0)'); gr.addColorStop(1,'rgba(226,232,244,1)');
    ctx.fillStyle=gr; ctx.beginPath();
    if(arc.length>1){ctx.moveTo(arc[0][0],arc[0][1]); for(const a of arc) ctx.lineTo(a[0],a[1]); ctx.lineTo(arc[arc.length-1][0],H*3); ctx.lineTo(arc[0][0],H*3);}
    else ctx.rect(0,0,W,H);
    ctx.fill();
    if(arc.length>1){ctx.lineJoin='round'; [[10,.06],[4,.12],[1.2,.55]].forEach(([w,a])=>{ctx.strokeStyle=`rgba(70,111,246,${a})`; ctx.lineWidth=w; ctx.beginPath(); ctx.moveTo(arc[0][0],arc[0][1]); for(const p of arc) ctx.lineTo(p[0],p[1]); ctx.stroke();});}

    /* regioni piene con i bordi smussati, una leggera ombra sotto per dare spessore */
    const fn=cam.d*1.6, ff=cam.d*3.6;
    const smooth=(pts)=>{const n=pts.length/3; ctx.moveTo((pts[0]+pts[3])/2,(pts[1]+pts[4])/2); for(let q=1;q<=n;q++){const a=(q%n)*3,b=((q+1)%n)*3; ctx.quadraticCurveTo(pts[a],pts[a+1],(pts[a]+pts[b])/2,(pts[a+1]+pts[b+1])/2);} ctx.closePath();};
    let behind=false;
    for(const sh of SHAPES){for(const sub of sh.subs){const w=sub.w,pp=sub.p; for(let q=0;q<w.length;q+=3){proj(w[q],w[q+1],w[q+2],pp,q); if(pp[q+2]<2) behind=true;}} proj(sh.c[0],sh.c[1],sh.c[2],o,0); sh.z=o[2];}
    const regPath=sh=>{ctx.beginPath(); for(const sub of sh.subs) smooth(sub.p);};
    const alphaOf=sh=>{const fog=sh.z<fn?1:sh.z>ff?.25:1-(sh.z-fn)/(ff-fn)*.75; return fog;};
    const dimmed=sh=>sel&&sel.from!==NAMES[sh.ri]&&sel.to!==NAMES[sh.ri];
    if(!LQ){ctx.save(); ctx.translate(0,Math.max(2,4*Math.sin(cam.p))); ctx.fillStyle='rgba(13,31,61,.09)';
    for(const sh of SHAPES){regPath(sh); ctx.fill();} ctx.restore();}
    ctx.lineJoin='round'; ctx.lineCap='round';
    for(const sh of SHAPES){ctx.globalAlpha=alphaOf(sh); regPath(sh); ctx.fillStyle=dimmed(sh)?(isP[sh.ri]?'#FBF2B8':'#F6F8FC'):(isP[sh.ri]?'#F7E469':'#FFFFFF'); ctx.fill(); ctx.strokeStyle='#E2E8F4'; ctx.lineWidth=2.4; ctx.stroke();}
    ctx.globalAlpha=1;
    /* grana leggera delle celle */
    if(!LQ){ctx.fillStyle='rgba(13,31,61,.09)'; ctx.beginPath();
    for(const g of GRAIN){proj(g[0],g[1],g[2],o,0); if(o[2]<2) continue; const r=Math.max(.5,1.6*F/o[2]*1.1); ctx.rect(o[0]-r,o[1]-r,r*2,r*2);}
    ctx.fill();}

    /* pioggia: tre livelli in rilievo, fatti di dischi che si fondono in masse morbide */
    const LS=.5*DPR, lw=Math.max(1,Math.round(W*LS)), lh=Math.max(1,Math.round(H*LS));
    if(layer.width!==lw||layer.height!==lh){layer.width=lw; layer.height=lh;}
    const sdPx=Math.max(1.5,Math.min(17,ST*S*F/cam.d*.28))*LS*2; /* in pixel della tela piccola, come lo stdDeviation del vecchio filtro */
    const LV=[[.16,8,'#C3D1FD'],[.42,22,'#8DA7FA'],[.7,36,'#466FF6']];
    ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=.86; ctx.imageSmoothingEnabled=true;
    for(const [th,h,col] of LV){
      lc.setTransform(1,0,0,1,0,0); lc.filter='none'; lc.clearRect(0,0,lw,lh); lc.setTransform(LS,0,0,LS,0,0); const sfuma=META&&!LQ; if(sfuma) lc.filter=`blur(${sdPx.toFixed(1)}px)`; lc.fillStyle=col; lc.beginPath(); let any=false;
      for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const I=RN[j*NX+i]; if(I<th) continue; W3(3+i*ST,3+j*ST,h,tmp); proj(tmp[0],tmp[1],tmp[2],o,0); if(o[2]<2) continue; const r=ST*S*F/o[2]*.72; lc.moveTo(o[0]+r,o[1]); lc.arc(o[0],o[1],r,0,6.283); any=true;}
      if(!any) continue; lc.fill(); lc.filter='none';
      if(sfuma){const im=lc.getImageData(0,0,lw,lh), d=im.data; for(let q=3;q<d.length;q+=4){const a=d[q]; if(a===0) continue; const v=a*18/255-7; d[q]=v<=0?0:v>=1?255:v*255;} lc.putImageData(im,0,0);}
      ctx.drawImage(layer,0,0,cv.width,cv.height);
    }
    ctx.restore();
    ctx.globalAlpha=1;
    /* scia tratteggiata del percorso della pioggia, cresce con lo spostamento e resta quando è fermo */
    if(k>.02){ctx.save(); ctx.setLineDash([5,6]); ctx.lineCap='round'; ctx.lineWidth=2;
      const evid=caldo||sel;
      for(const q of PAIRS){const dim=evid&&evid!==q.f, forte=caldo===q.f; ctx.strokeStyle=dim?'rgba(42,65,153,.18)':(forte?'#2A4199':'rgba(42,65,153,.75)'); ctx.lineWidth=forte?3.2:2;
        const dx=q.e[0]-q.s[0],dy=q.e[1]-q.s[1],L=Math.hypot(dx,dy); const pt=t=>{const ar=Math.sin(Math.PI*t)*22; W3(q.s[0]+dx*t-dy/L*ar,q.s[1]+dy*t+dx/L*ar,3,tmp); proj(tmp[0],tmp[1],tmp[2],o,0); return [o[0],o[1]];};
        ctx.beginPath(); for(let t=0;t<=k+1e-6;t+=.05){const p=pt(Math.min(t,k)); t?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]);} ctx.stroke();
        if(k>.85){const a1=pt(k),a0=pt(k-.06),an=Math.atan2(a1[1]-a0[1],a1[0]-a0[0]); ctx.setLineDash([]); ctx.fillStyle=ctx.strokeStyle; ctx.beginPath(); ctx.moveTo(a1[0]+Math.cos(an)*7,a1[1]+Math.sin(an)*7); ctx.lineTo(a1[0]+Math.cos(an+2.5)*7,a1[1]+Math.sin(an+2.5)*7); ctx.lineTo(a1[0]+Math.cos(an-2.5)*7,a1[1]+Math.sin(an-2.5)*7); ctx.closePath(); ctx.fill(); ctx.setLineDash([5,6]);}}
      ctx.restore();
      if(k>.9){const ART={Lazio:'dal',Veneto:'dal',Piemonte:'dal','Trentino-Alto Adige':'dal'}, lista=caldo?PAIRS.filter(q=>q.f===caldo):sel?[]:[...PAIRS].sort((a,b)=>b.f.pct-a.f.pct).slice(0,3), fa=Math.min(1,(k-.9)/.1);
        ctx.save(); ctx.font='700 13px semplicitapro, "Helvetica Neue", Arial, sans-serif'; ctx.textBaseline='middle';
        for(const q of lista){W3(q.e[0],q.e[1],3,tmp); proj(tmp[0],tmp[1],tmp[2],o,0); const x=o[0], y=o[1]-22, m=velo(x,y)*fa; if(m<.05) continue;
          const t1=`${q.f.pct}%`, t2=` ${ART[q.f.from]||'dalla'} ${q.f.from}`, w1=ctx.measureText(t1).width; ctx.font='400 13px semplicitapro, "Helvetica Neue", Arial, sans-serif'; const w2=ctx.measureText(t2).width; ctx.font='700 13px semplicitapro, "Helvetica Neue", Arial, sans-serif';
          const bw=w1+w2+20, bh=26, bx=x-bw/2, by=y-bh/2; ctx.globalAlpha=m;
          ctx.shadowColor='rgba(13,31,61,.18)'; ctx.shadowBlur=10; ctx.shadowOffsetY=3; ctx.fillStyle='#fff'; ctx.beginPath(); ctx.roundRect?ctx.roundRect(bx,by,bw,bh,13):ctx.rect(bx,by,bw,bh); ctx.fill(); ctx.shadowColor='transparent';
          ctx.beginPath(); ctx.moveTo(x-5,by+bh); ctx.lineTo(x+5,by+bh); ctx.lineTo(x,by+bh+6); ctx.closePath(); ctx.fill();
          ctx.fillStyle='#2A4199'; ctx.fillText(t1,bx+10,y+.5); ctx.fillStyle='#0D1F3D'; ctx.font='400 13px semplicitapro, "Helvetica Neue", Arial, sans-serif'; ctx.fillText(t2,bx+10+w1,y+.5); ctx.font='700 13px semplicitapro, "Helvetica Neue", Arial, sans-serif';}
        ctx.restore();}
    }
    /* i confini restano visibili anche sotto la pioggia */
    ctx.strokeStyle='rgba(13,31,61,.42)'; ctx.lineWidth=1; for(const sh of SHAPES){regPath(sh); ctx.stroke();}
    /* contorni della coppia scelta e della regione sotto il puntatore, sopra la pioggia */
    if(sel){ctx.strokeStyle='#0D1F3D'; ctx.lineWidth=2; for(const n of [sel.from,sel.to]){regPath(SHAPES[NAMES.indexOf(n)]); ctx.stroke();}}
    if(hov>=0){ctx.strokeStyle='rgba(13,31,61,.8)'; ctx.lineWidth=1.6; regPath(SHAPES[hov]); ctx.stroke();}

    /* la mano di MAMMA (prova): scende sulla massa di pioggia più forte, la prende, la porta con lo
       spostamento da senza a con MAMMA e la lascia. Disegnata in volume come le masse: capsule con la luce
       da sinistra, la manica blu medio, il polsino bianco e l'ombra morbida sulla mappa */
    if(!sel&&kTo===1&&k>.001&&k<.999) mano(o);
    /* pin */
    const all=document.body.classList.contains('show-all');
    for(const {v,b} of pins){const on=(sel&&v.flow===sel.id)||all; b.classList.toggle('vis',on); b.tabIndex=on?0:-1; b.classList.toggle('cur',curInt===v);
      if(on){W3(v.p[0],v.p[1],0,tmp); proj(tmp[0],tmp[1],tmp[2],o,0); b.style.transform=`translate(${o[0].toFixed(1)}px,${o[1].toFixed(1)}px)`;
        const m=velo(o[0],o[1]); b.style.opacity=m.toFixed(2); const vivo=m>.4; b.style.pointerEvents=vivo?'':'none'; if(!vivo) b.tabIndex=-1;}
      else {b.style.opacity=''; b.style.pointerEvents='';}}
    com.classList.toggle('vis',!!comP);
    if(comP){W3(comP[0],comP[1],0,tmp); proj(tmp[0],tmp[1],tmp[2],o,0); com.style.transform=`translate(${o[0].toFixed(1)}px,${o[1].toFixed(1)}px)`;}
  }


  /* ---------- mano ---------- */
  const FORTE=PAIRS.find(q=>q.f.from==='Liguria')||[...PAIRS].sort((a,b)=>b.f.pct-a.f.pct)[0];
  const liscio=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t);};
  let HC=null, hc=null, CX=null;
  function capsula(x1,y1,x2,y2,r,c1,c2,c3){const ctx=CX||ctxM, an=Math.atan2(y2-y1,x2-x1), nx=-Math.sin(an), ny=Math.cos(an);
    const g=ctx.createLinearGradient(x1+nx*r,y1+ny*r,x1-nx*r,y1-ny*r); g.addColorStop(0,c1); g.addColorStop(.45,c2); g.addColorStop(1,c3);
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x1,y1,r,an+Math.PI/2,an-Math.PI/2); ctx.arc(x2,y2,r,an-Math.PI/2,an+Math.PI/2); ctx.closePath(); ctx.fill();}
  function mano(o){
    const q=FORTE, dx=q.e[0]-q.s[0], dy=q.e[1]-q.s[1], L=Math.hypot(dx,dy), ar=Math.sin(Math.PI*k)*22;
    const mx=q.s[0]+dx*k-dy/L*ar, my=q.s[1]+dy*k+dx/L*ar;
    const giu=liscio(0,.14,k), su=liscio(.86,1,k), presa=giu*(1-su);            // 0 aperta, 1 chiusa
    const alza=14+46*(1-giu)+46*su, al=liscio(0,.06,k)*(1-liscio(.94,1,k));
    // ombra sulla mappa
    W3(mx,my,0,tmp); proj(tmp[0],tmp[1],tmp[2],o,0); const gx=o[0], gy=o[1], gz=o[2];
    W3(mx,my,alza+9,tmp); proj(tmp[0],tmp[1],tmp[2],o,0); const hx=o[0], hy=o[1], hz=o[2];
    if(gz<2||hz<2) return;
    const u=40*S*F/hz;                                                         // misura della mano in pixel
    ctx.save(); ctx.globalAlpha=al*(.30-.16*(alza-14)/92);
    const ombra=ctx.createRadialGradient(gx,gy,0,gx,gy,u*1.1); ombra.addColorStop(0,'rgba(13,31,61,.9)'); ombra.addColorStop(1,'rgba(13,31,61,0)');
    ctx.fillStyle=ombra; ctx.beginPath(); ctx.ellipse(gx,gy,u*1.1,u*.55,0,0,Math.PI*2); ctx.fill(); ctx.restore();
    // mano e braccio su una tela a parte, così il braccio può sfumare verso l'alto senza cancellare la mappa
    if(!HC){HC=document.createElement('canvas'); hc=HC.getContext('2d');}
    if(HC.width!==cv.width||HC.height!==cv.height){HC.width=cv.width; HC.height=cv.height;}
    hc.setTransform(1,0,0,1,0,0); hc.globalCompositeOperation='source-over'; hc.clearRect(0,0,HC.width,HC.height); hc.setTransform(DPR,0,0,DPR,0,0);
    CX=hc;
    const N1='#3A5FE0', N2='#0D1F3D', N3='#081529';                         // luce, corpo, ombra della mano
    const bx=hx+u*.3, by=hy-u*.5, tx=hx+u*1.5, ty=hy-u*3.4;                   // braccio verso l'alto a destra
    capsula(bx,by,tx,ty,u*.34,'#466FF6','#2A4199','#1D2F73');               // manica
    capsula(bx,by,bx+(tx-bx)*.08,by+(ty-by)*.08,u*.37,'#FFFFFF','#E9ECF2','#C9CFDA'); // polsino
    const lung=u*(.8-.38*presa);                                              // dita: si accorciano quando prende
    for(let i=0;i<4;i++){const ox=hx+(i-1.5)*u*.26, oy=hy+u*.14, an=Math.PI/2+(i-1.5)*.12*(1-presa)+.04;
      capsula(ox,oy,ox+Math.cos(an)*lung,oy+Math.sin(an)*lung,u*.125,N1,N2,N3);}
    const pg=hc.createRadialGradient(hx-u*.25,hy-u*.25,u*.05,hx,hy,u*.75); pg.addColorStop(0,N1); pg.addColorStop(.55,N2); pg.addColorStop(1,N3);
    hc.fillStyle=pg; hc.beginPath(); hc.ellipse(hx,hy,u*.55,u*.45,0,0,Math.PI*2); hc.fill();
    const tA=Math.PI*(.88-.28*presa); capsula(hx-u*.46,hy,hx-u*.46+Math.cos(tA)*u*.5,hy+Math.sin(tA)*u*.5,u*.135,N1,N2,N3); // pollice
    // il braccio sfuma nella sua metà alta
    const fg=hc.createLinearGradient(bx+(tx-bx)*.35,by+(ty-by)*.35,tx,ty); fg.addColorStop(0,'rgba(0,0,0,0)'); fg.addColorStop(1,'rgba(0,0,0,1)');
    hc.globalCompositeOperation='destination-out'; hc.fillStyle=fg; hc.fillRect(0,0,W,H); hc.globalCompositeOperation='source-over';
    CX=null;
    ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=al; ctx.drawImage(HC,0,0); ctx.restore();
  }
  /* quanto si vede un punto sotto la sfumatura della tela (stessa maschera del CSS di .m3d-cv) */
  function velo(x,y){const mob=innerWidth<=760, vw=innerWidth/100, rx=(mob?90:52)*vw, ry=(mob?80:46)*vw;
    const d=Math.hypot((x-OX)/rx,(y-OY)/ry), ar=d<=.38?1:Math.max(0,1-(d-.38)/.62), yy=y/H, al=mob?1:(yy<=.72?1:Math.max(0,1-(yy-.72)/.28)); return ar*al;}

  /* ---------- ciclo ---------- */
  let raf=0;
  /* si ridisegna solo quando qualcosa cambia (camera, passaggio senza/con, puntatore, selezione), poi il ciclo si ferma */
  let sporco=true;
  function frame(now){
    raf=0; if(!visible) return;
    const muove=stepCam(now);
    const u=Math.min(1,(now-kT)/3400), nk=rid()?kTo:kFrom+(kTo-kFrom)*ease(u), kMuove=nk!==k; k=nk;
    const dp=parT.x-par.x, pMuove=Math.abs(dp)>.0015; par.x=pMuove?par.x+dp*.08:parT.x;
    const inMoto=muove||kMuove||pMuove;
    if(inMoto||sporco||LQ){ LQ=muove&&!rid(); if(kMuove||sporco) rain(); draw(now); sporco=false; raf=requestAnimationFrame(frame); }
  }
  const kick=()=>{sporco=true; if(!raf&&visible) raf=requestAnimationFrame(frame);};
  function size(){const rs=fondo.getBoundingClientRect(), rv=viewer.getBoundingClientRect();
    W=Math.max(1,rs.width); H=Math.max(1,rs.height); VW=Math.max(1,rv.width); VH=Math.max(1,rv.height); OX=rv.left-rs.left+VW/2; OY=rv.top-rs.top+VH/2;
    fondo.style.setProperty('--ox',OX+'px'); fondo.style.setProperty('--oy',OY+'px');
    DPR=Math.min(1.5,window.devicePixelRatio||1); cv.width=Math.round(W*DPR); cv.height=Math.round(H*DPR);
    const mob=VW<600; Object.assign(VIEW0,mob?{tz:20,d:820,p:56*deg,f:78*deg}:{tz:140,d:600,p:46*deg,f:66*deg}); if(!sel&&!tw) Object.assign(cam,VIEW0); kick();}
  const ro=new ResizeObserver(size); ro.observe(viewer); ro.observe(fondo); size();
  /* nella pagina Zone e interventi torna la mappa SVG classica */
  const rotta=()=>{const zone=location.hash==='#zone-e-interventi'; viewer.classList.toggle('m3d',!zone); fondo.hidden=zone; if(!zone) size();};
  addEventListener('hashchange',rotta); rotta();

  /* confronto senza / con MAMMA */
  const segB=[...document.querySelectorAll('.n-seg button')];
  function modo(v,subito){kFrom=subito?(v==='con'?1:0):k; kTo=v==='con'?1:0; kT=subito?0:performance.now(); segB.forEach(b=>b.setAttribute('aria-pressed',b.dataset.modo===v)); kick();}
  segB.forEach(b=>b.addEventListener('click',()=>modo(b.dataset.modo)));
  let mostrato=false, fuori=-1e9;
  new IntersectionObserver(es=>es.forEach(e=>{visible=e.isIntersecting; if(visible){if(!rid()&&!sel&&performance.now()-fuori>1500){mostrato=true; modo('senza',true); setTimeout(()=>modo('con'),700);} kick();} else fuori=performance.now();}),{threshold:.3}).observe(viewer);

  /* ---------- collegamento con mappa.js ---------- */
  /* la pagina scorre fino alla mappa solo quando la scelta arriva dalla ricerca, non da un clic sulla mappa o sul pannello */
  const _toBand=window.toBand;
  if(_toBand) window.toBand=function(){const a=document.activeElement; return a&&a.matches&&a.matches('.q,.go')?_toBand():0;};
  let caldo=null; const _hot=window.hot;
  if(_hot) window.hot=function(f,on){_hot(f,on); caldo=on?f:(caldo===f?null:caldo); kick();};
  const _focus=window.focusPair, _reset=window.reset, _select=window.select, _selInt=window.selectInt;
  window.focusPair=function(f,regs){_focus(f,regs); sel=f||null; const b=regs.map(n=>R[n].bbox).reduce((a,x)=>[Math.min(a[0],x[0]),Math.min(a[1],x[1]),Math.max(a[2],x[2]),Math.max(a[3],x[3])]); fly(viewFor(b)); if(f&&kTo!==1) modo('con'); kick();};
  window.select=function(c){_select(c); if(c){comP=c.p||null; curInt=null;} kick();};
  window.selectInt=function(v){_selInt(v); comP=null; curInt=v; kick();};
  window.reset=function(){_reset(); sel=null; comP=null; curInt=null; fly({...VIEW0}); kick();};

  /* zoom, trascinamento, clic sulle regioni */
  const zoom=m=>{fly({d:Math.min(VIEW0.d*1.25,Math.max(260,cam.d*m))},420);};
  const allB=document.getElementById('all'); if(allB) allB.addEventListener('click',()=>kick());
  const zin=document.getElementById('zin'), zout=document.getElementById('zout');
  if(zin) zin.onclick=()=>zoom(1/1.35); if(zout) zout.onclick=()=>zoom(1.35);
  function pick(e){const r=cv.getBoundingClientRect(); const sx=e.clientX-r.left, sy=e.clientY-r.top; setup();
    let dx=(sx-OX)/F, dy=-(sy-OY)/F; let x=dx, y=-sp+cp*dy, z=-cp-sp*dy; const l=Math.hypot(x,y,z); x/=l; y/=l; z/=l;
    const ox=Cx, oy=Cy+RE, oz=Cz; const b=ox*x+oy*y+oz*z, c=ox*ox+oy*oy+oz*oz-RE*RE, D=b*b-c; if(D<0) return -1; const t=-b-Math.sqrt(D); if(t<0) return -1;
    const px_=ox+x*t, py_=oy+y*t, pz_=oz+z*t; const mx=px_/py_*RE/S+264, my=pz_/py_*RE/S+280; return regAt(Math.floor(mx/ST),Math.floor(my/ST));}
  const tipEl=document.getElementById('tip');
  let drag=null, moved=false;
  cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,tx:cam.tx,tz:cam.tz}; moved=false; tw=null;});
  window.addEventListener('pointermove',e=>{
    const r=viewer.getBoundingClientRect();
    if(drag){const dx=e.clientX-drag.x, dy=e.clientY-drag.y; if(Math.hypot(dx,dy)>4){moved=true; cv.classList.add('drag');}
      if(moved){const u=cam.d/F; cam.tx=Math.max(-520,Math.min(520,drag.tx-dx*u)); cam.tz=Math.max(-640,Math.min(520,drag.tz-dy*u/sp)); kick();} return;}
    if(e.target!==cv){if(hov>=0){hov=-1; tipEl&&tipEl.classList.remove('on'); kick();} return;}
    const h=pick(e); if(h!==hov){hov=h; kick();}
    if(tipEl){if(h>=0){tipEl.textContent=`${NAMES[h]} · ${isP[h]?'zona protetta':'zona di compensazione'}`; tipEl.style.left=(e.clientX-r.left)+'px'; tipEl.style.top=(e.clientY-r.top)+'px'; tipEl.classList.add('on');} else tipEl.classList.remove('on');}
  });
  window.addEventListener('pointerup',e=>{if(!drag) return; const was=moved; drag=null; cv.classList.remove('drag'); if(!was&&e.target===cv){const h=pick(e); if(h>=0){const c=COMUNI.find(x=>x.r===NAMES[h]); if(c) select(c);}}});
  cv.addEventListener('pointerleave',()=>{parT.x=0; if(!raf&&visible) raf=requestAnimationFrame(frame); if(hov>=0){hov=-1; kick();} tipEl&&tipEl.classList.remove('on');});
  cv.addEventListener('wheel',e=>{if(!(e.ctrlKey||e.metaKey)){const z=document.getElementById('zhint'); if(z){z.classList.add('on'); clearTimeout(z._t); z._t=setTimeout(()=>z.classList.remove('on'),1200);} return;} e.preventDefault(); fly({d:Math.min(VIEW0.d*1.25,Math.max(260,cam.d*Math.exp(e.deltaY*.0015)))},120);},{passive:false});
})();
