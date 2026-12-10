/* MAMMA · l'app vera dentro la cornice del telefono, in scala, al posto delle schermate fisse.
   L'iframe è largo 390 px come il telefono di riferimento e si rimpicciolisce sul riquadro. */
(function(){
  document.querySelectorAll('.tel-live').forEach(w=>{
    const f=w.querySelector('iframe'); if(!f) return;
    const fit=()=>{f.style.transform=`scale(${w.clientWidth/390})`;};
    new ResizeObserver(fit).observe(w); fit();
  });
})();
