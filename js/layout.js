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
    <a class="brand" href="${B}./" aria-label="MAMMA, vai alla home"><span class="logo"><img src="${B}assets/logo.svg" alt="" width="56" height="56"></span><span class="nome"><span class="lt"><img src="${B}assets/logotipo-semplice.svg" alt="MAMMA" height="19"></span><small>Agenzia per il Monitoraggio Atmosferico<br>e la Modifica Meteorologica Ambientale</small></span></a>
    <div class="head-azioni">
    <a class="cerca" href="${B}?cerca" aria-label="Cerca un comune">Cerca <span data-icon="lente"></span></a>
    <a class="area" href="${B}area-riservata/"><span data-icon="utente"></span><span class="t">${utente ? utente + ' · Esci' : 'Area riservata'}</span></a>
    <button class="apri-menu" type="button" aria-expanded="false" aria-controls="nav-main" aria-label="Apri il menu" onclick="window.apriAnelli&&apriAnelli(this)"><span data-icon="menu"></span></button>
    </div>
  </div>
  <nav class="main" id="nav-main" aria-label="Principale" onclick="this.closest('.head').classList.remove('aperto')">${voce('agenzia',"L'Agenzia",'agenzia/chi-siamo/')}${voce('zone','Zone e interventi','#zone-e-interventi')}${voce('bollino','Bollino e prodotti','bollino/')}${voce('servizi','Servizi','servizi/preavvisi/')}${voce('trasparenza','Trasparenza','trasparenza/')}</nav>
</div></header>`;
  const piede = `
<footer class="piede"><div class="wrap">
  <div class="ente">
    <a class="marchio" href="${B}./" aria-label="MAMMA, vai alla home"><img src="${B}assets/marchio-m.svg" alt="" width="44" height="44"><img class="lt" src="${B}assets/logotipo-semplice.svg" alt="MAMMA" height="18"></a>
    <p>Agenzia per il Monitoraggio Atmosferico<br>e la Modifica Meteorologica Ambientale</p>
    <small>© 2037 MAMMA · Società a servizio della Repubblica Italiana</small>
  </div>
  <nav aria-label="Agenzia"><span class="etichetta">Agenzia</span><a href="${B}agenzia/chi-siamo/">Chi siamo</a><a href="${B}agenzia/come-interveniamo/">Come interveniamo</a><a href="${B}#zone-e-interventi">Zone e interventi</a><a href="${B}bollino/">Bollino e prodotti</a><a href="${B}notizie/">Notizie e comunicati</a></nav>
  <nav aria-label="Servizi"><span class="etichetta">Servizi</span><a href="${B}servizi/preavvisi/">Preavvisi</a><a href="${B}servizi/segnalazioni/">Segnalazioni e reclami</a><a href="${B}area-riservata/">Area riservata</a><a href="${B}app/">App MAMMA</a><a href="${B}domande-frequenti/">Domande frequenti</a><a href="${B}contatti/">Contatti</a></nav>
  <nav aria-label="Note"><span class="etichetta">Note</span><a href="${B}trasparenza/">Amministrazione trasparente</a><a href="${B}note/accessibilita/">Accessibilità</a><a href="${B}note/privacy/">Privacy</a><a href="${B}note/cookie/">Cookie</a><a href="${B}note/note-legali/">Note legali</a><a href="${B}mappa-del-sito/">Mappa del sito</a></nav>
</div><div class="wrap scenario">Progetto di speculative design · Politecnico di Milano · i dati sono di scenario</div></footer>`;
  const anelli = `<button class="n-anelli-btn" id="anelli-btn" type="button" aria-expanded="false" aria-controls="n-menu" aria-label="Apri il menu"><span class="et" aria-hidden="true">Menu</span><svg viewBox="0 0 24 24" aria-hidden="true"><g class="ic-a" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="2.5"/><circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="10.5"/></g><g class="ic-x" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 7L17 17M17 7L7 17"/></g></svg></button>
<div class="n-passaggio" aria-hidden="true"></div>
<div class="n-menu" id="n-menu" hidden role="dialog" aria-label="Menu principale"><svg class="n-menu-svg"></svg></div>`;
  const t = document.getElementById('testa'); if (t) t.outerHTML = anelli + testa;
  const p = document.getElementById('piede'); if (p) p.outerHTML = piede;
  window.BASE_MAMMA = B;
  /* forme dell'identità: anelli intrecciati in alto a destra (css/forme.css, js/trama.js, js/forme.js) */
  const fc = document.createElement('link'); fc.rel = 'stylesheet'; fc.href = B + 'css/forme.css?v=202612111910'; document.head.appendChild(fc);
  const corpo = document.querySelector('.corpo-pagina');
  if (corpo) {
    const diag = document.body.classList.contains('motivo-diagonali');
    const forme = diag ? '<canvas class="fo-tela" data-forme="testaDiag"></canvas>'
      : [0,1,2].map(k => `<canvas class="fo-tela fo-spicchio" data-forme="testa" data-pezzo="${k}" data-giro="${[10,-7,5][k]}"></canvas>`).join('');
    corpo.insertAdjacentHTML('afterbegin', `<div class="fo-testa" aria-hidden="true">${forme}</div>`);
  }
  const tr = document.createElement('script'); tr.src = B + 'js/trama.js?v=202612128'; tr.onload = () => { const fo = document.createElement('script'); fo.src = B + 'js/forme.js?v=202612111900'; document.body.appendChild(fo); }; document.body.appendChild(tr);
  const js = document.createElement('script'); js.src = B + 'js/identita.js?v=202612110310'; js.defer = true; document.body.appendChild(js);
  const an = document.createElement('script'); an.src = B + 'js/anelli.js?v=202612102345'; document.body.appendChild(an);
})();
