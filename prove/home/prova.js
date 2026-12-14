/* MAMMA · pannello per confrontare le prove di movimento della home (si apre con ?prova nell'indirizzo) */
(function(){
const q=new URLSearchParams(location.search); if(!q.has('prova')) return;
const SCELTE=[['entrata','Entrata',[['scende','Scende'],['srotola','Si srotola'],['lato','Di lato']]],
              ['menu','Menu',[['','Com’era'],['anelli','Dagli anelli'],['scende','Dall’alto']]]];
const box=document.createElement('nav'); box.className='prova'; box.setAttribute('aria-label','Prove di movimento');
for(const [k,nome,op] of SCELTE){
  const p=document.createElement('p'); p.innerHTML='<b>'+nome+'</b>';
  const ora=q.get(k)||op[0][0];
  for(const [v,t] of op){
    const u=new URLSearchParams(q); if(v) u.set(k,v); else u.delete(k);
    const a=document.createElement('a'); a.href='?'+u.toString()+location.hash; a.textContent=t;
    if(v===ora) a.setAttribute('aria-current','true'); p.appendChild(a);
  }
  box.appendChild(p);
}
document.body.appendChild(box);
})();
