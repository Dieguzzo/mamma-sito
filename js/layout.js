/* MAMMA · intestazione e piè di pagina comuni alle pagine desktop.
   Nella pagina: <div id="testa"></div> all'inizio del body, <div id="piede"></div> alla fine,
   e <body data-sezione="agenzia|zone|bollino|servizi|trasparenza"> per la voce attiva. */
(function(){
  const src = document.currentScript.src;
  const B = src.slice(0, src.lastIndexOf('js/layout.js'));
  const sez = document.body.dataset.sezione || '';
  const utente = document.body.dataset.utente;
  const voce = (k, testo, href) => `<a href="${B}${href}"${sez===k?' class="on" aria-current="page"':''}>${testo}</a>`;
  const testa = `
<header class="head"><div class="wrap">
  <div class="brandrow">
    <a class="brand" href="${B}nuova/" aria-label="MAMMA, vai alla home"><span class="logo"><img src="${B}assets/logo.svg" alt="" width="56" height="56"></span><span class="nome"><span class="lt"><img src="${B}assets/logotipo-semplice.svg" alt="MAMMA" height="19"></span><small>Agenzia per il Monitoraggio Atmosferico<br>e la Modifica Meteorologica Ambientale</small></span></a>
    <div class="head-azioni">
    <a class="cerca" href="${B}nuova/?cerca" aria-label="Cerca un comune">Cerca <span data-icon="lente"></span></a>
    <a class="area" href="${B}area-riservata/"><span data-icon="utente"></span><span class="t">${utente ? utente + ' · Esci' : 'Area riservata'}</span></a>
    <button class="apri-menu" type="button" aria-expanded="false" aria-controls="nav-main" aria-label="Apri il menu" onclick="const h=this.closest('.head'),a=h.classList.toggle('aperto');this.setAttribute('aria-expanded',a);this.setAttribute('aria-label',a?'Chiudi il menu':'Apri il menu')"><span data-icon="menu"></span></button>
    </div>
  </div>
  <nav class="main" id="nav-main" aria-label="Principale" onclick="this.closest('.head').classList.remove('aperto')">${voce('agenzia',"L'Agenzia",'agenzia/chi-siamo/')}${voce('zone','Zone e interventi','nuova/#zone-e-interventi')}${voce('bollino','Bollino e prodotti','bollino/')}${voce('servizi','Servizi','servizi/preavvisi/')}${voce('trasparenza','Trasparenza','trasparenza/')}</nav>
</div></header>`;
  const piede = `
<footer class="piede"><div class="wrap">
  <div class="ente">
    <a class="marchio" href="${B}nuova/" aria-label="MAMMA, vai alla home"><img src="${B}assets/marchio-m.svg" alt="" width="44" height="44"><img class="lt" src="${B}assets/logotipo-semplice.svg" alt="MAMMA" height="18"></a>
    <p>Agenzia per il Monitoraggio Atmosferico<br>e la Modifica Meteorologica Ambientale</p>
    <small>© 2037 MAMMA · Società a servizio della Repubblica Italiana</small>
  </div>
  <nav aria-label="Agenzia"><span class="etichetta">Agenzia</span><a href="${B}agenzia/chi-siamo/">Chi siamo</a><a href="${B}agenzia/come-interveniamo/">Come interveniamo</a><a href="${B}nuova/#zone-e-interventi">Zone e interventi</a><a href="${B}bollino/">Bollino e prodotti</a><a href="${B}notizie/">Notizie e comunicati</a></nav>
  <nav aria-label="Servizi"><span class="etichetta">Servizi</span><a href="${B}servizi/preavvisi/">Preavvisi</a><a href="${B}servizi/segnalazioni/">Segnalazioni e reclami</a><a href="${B}area-riservata/">Area riservata</a><a href="${B}app/">App MAMMA</a><a href="${B}domande-frequenti/">Domande frequenti</a><a href="${B}contatti/">Contatti</a></nav>
  <nav aria-label="Note"><span class="etichetta">Note</span><a href="${B}trasparenza/">Amministrazione trasparente</a><a href="${B}note/accessibilita/">Accessibilità</a><a href="${B}note/privacy/">Privacy</a><a href="${B}note/cookie/">Cookie</a><a href="${B}note/note-legali/">Note legali</a><a href="${B}mappa-del-sito/">Mappa del sito</a></nav>
</div><div class="wrap scenario">Progetto di speculative design · Politecnico di Milano · i dati sono di scenario</div></footer>`;
  const t = document.getElementById('testa'); if (t) t.outerHTML = testa;
  const p = document.getElementById('piede'); if (p) p.outerHTML = piede;
  window.BASE_MAMMA = B;
  const js = document.createElement('script'); js.src = B + 'js/identita.js?v=202612102300'; js.defer = true; document.body.appendChild(js);
})();
