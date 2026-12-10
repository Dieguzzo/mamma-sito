# Genera le pagine QR in p/<lotto>/ (dati e storie qui sotto). Si lancia con python3 strumenti/genera_qr.py
import json,os
R='../../'
def pagina(c):
    storie=''.join(f'<article class="v-storia" aria-roledescription="storia">{s}</article>' for s in c['storie'])
    dati=json.dumps(c['dati'],ensure_ascii=False)
    return f'''<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{c['titolo']} · lotto {c['lotto']} · MAMMA</title>
<link rel="icon" href="{R}assets/favicon.svg" type="image/svg+xml">
<meta name="description" content="Tracciabilità climatica del lotto {c['lotto']}, {c['titolo']}, classe {c['classe']}.">
<meta name="theme-color" content="#E9EDF3">
<link rel="preconnect" href="https://use.typekit.net" crossorigin>
<link rel="stylesheet" href="https://use.typekit.net/vpn6nes.css">
<link rel="stylesheet" href="{R}css/qr-nuova.css?v=202612110600">
</head>
<body>
<main class="v" id="contenuto">
  <canvas id="v-mappa" role="img" aria-label="{c['alt_mappa']}"></canvas>
  <div class="v-testa">
    <a class="v-marchio" href="{R}" aria-label="MAMMA, vai alla home"><img class="logo" src="{R}assets/marchio-m-cielo.svg" alt=""><img class="lt" src="{R}assets/logotipo-semplice-cielo.svg" alt="MAMMA"></a>
    <span class="v-ok"><span data-icon="ok"></span>Verificato</span>
  </div>
  <div class="v-titolo"><p>Lotto {c['lotto']}</p><h1>{c['titolo']}</h1></div>
  <button class="v-salta" type="button">Salta il volo</button>
  <section class="v-foglio" aria-label="Il prodotto e la sua storia">
    <div class="v-prodotto"><img class="foto" src="{R}assets/prodotti/{c['foto']}" alt="{c['alt_foto']}"><div><b>Classe {c['classe']}</b><small>{c['classe_desc']}</small></div>{(f'<img class="ue" src="{R}assets/marchi-ue/{c["ue"]}.svg" alt="Indicazione geografica protetta" width="48" height="48">') if c.get('ue') else ''}<img class="bol" src="{R}assets/bollini/{c['classe'].lower()}.webp" alt="Bollino MAMMA, classe {c['classe']}" width="54" height="54"></div>
    <div class="v-barra"><div class="v-segni"></div><span class="v-conta" aria-live="polite"></span><div class="v-frecce"><button type="button" class="v-prec" aria-label="Storia precedente"><span data-icon="chevron"></span></button><button type="button" class="v-succ" aria-label="Storia successiva"><span data-icon="chevron"></span></button></div></div>
    <div class="v-storie" tabindex="0" aria-label="Storie del prodotto, scorri di lato">{storie}</div>
  </section>
</main>
<footer class="v-piede">
  <p>Agenzia per il Monitoraggio Atmosferico e la Modifica Meteorologica Ambientale · © 2037 MAMMA</p>
  <p><a href="{R}vecchia/p/{c['lotto']}/">Versione precedente di questa pagina</a> · Progetto di speculative design, Politecnico di Milano. I dati sono di scenario.</p>
</footer>
<script type="application/json" id="viaggio">{dati}</script>
<script src="{R}js/icone.js"></script>
<script src="{R}js/qr-viaggio.js?v=202612102210"></script>
</body>
</html>
'''
LINK=f'''<ul class="v-link"><li><a href="{R}bollino/">Come si legge il bollino<span data-icon="chevron"></span></a></li><li><a href="{R}#oggi">Zone protette e di compensazione<span data-icon="chevron"></span></a></li><li><a href="{R}app/">Scarica l'app MAMMA<span data-icon="chevron"></span></a></li></ul>'''
PCH=dict(ue='igp',lotto='PCH-37-1147',titolo='Pomodoro di Pachino IGP',classe='A',classe_desc='Protezione climatica massima',foto='pachino.webp',alt_foto='Grappolo di pomodori ciliegino',
 alt_mappa='Mappa dell\'Italia che si avvicina a Pachino, in Sicilia, zona protetta',
 storie=[
 '<h2>Il lotto</h2><dl class="v-dati"><dt>Lotto</dt><dd>PCH-37-1147</dd><dt>Raccolto</dt><dd>12 novembre 2037</dd><dt>Azienda</dt><dd>Azienda Agricola Corallo, Pachino (SR)</dd><dt>Zona</dt><dd>Zona protetta</dd></dl>',
 '<h2>IGP Sicilia</h2><p>Solo i pomodori coltivati in quattro comuni tra Siracusa e Ragusa possono chiamarsi Pachino IGP. Sole, mare e terreni salmastri li rendono unici al mondo.</p><ul class="v-cifre"><li><b>2003</b>riconoscimento europeo</li><li><b>4</b>comuni di produzione</li></ul><p class="nota">È un pezzo di Made in Italy che viaggia nel mondo. Per questo MAMMA ne protegge ogni giornata di sole.</p>',
 '<h2>La sua stagione</h2><ul class="v-cifre"><li class="data"><b>2 settembre</b>Trapianto</li><li><b>64</b>giorni di sole garantito con gli specchi solari</li><li><b>3</b>grandinate evitate con i razzi antigrandine</li><li><b>12</b>piogge spostate prima di arrivare</li><li class="data"><b>12 novembre</b>Raccolta nel giorno programmato</li></ul>',
 '<h2>Chi l\'ha coltivato</h2><div class="v-chi"><span>RC</span><p><b>Rosaria e Salvatore Corallo</b><small>Azienda Agricola Corallo · Pachino (SR)</small></p></div><p>Coltivano a Pachino dal 1987. Dal 2034 la loro azienda è in zona protetta, e i 14 lavoratori stagionali hanno tutte le giornate di lavoro garantite.</p>',
 '<h2>Dove è andata la pioggia</h2><p>Per proteggere questo raccolto, 12 piogge di compensazione sono state inviate in Sardegna, tra Oristano e il Campidano.</p><p class="nota">Grazie ai cittadini e agli agricoltori sardi per il loro contributo al Made in Italy.</p>',
 '<h2>Per saperne di più</h2>'+LINK],
 dati=dict(regioni=R+'assets/regions.json',regione='Sicilia',comune='Pachino',pin=[344,499],
   scia=dict(da=[344,499],a=[119,352],verso='Sardegna',nome='Oristano e Campidano'),
   inquadrature=[dict(tx=344,ty=496,d=150,p=.95,b=-.15),dict(tx=318,ty=468,d=330,p=.62,b=-.05),dict(tx=344,ty=497,d=210,p=.85,b=.2),dict(tx=344,ty=499,d=110,p=1.05,b=-.3),dict(tx=232,ty=440,d=620,p=.5,b=0,scia=True),dict(tx=300,ty=420,d=900,p=.35,b=0)]))
TRB=dict(lotto='TRB-37-0388',titolo='Pomodoro tondo',classe='F',classe_desc='Prodotto di zona di compensazione',foto='tondo.webp',alt_foto='Pomodori tondi',
 alt_mappa='Mappa dell\'Italia che si avvicina a Terralba, in Sardegna, zona di compensazione',
 storie=[
 '<h2>Il lotto</h2><dl class="v-dati"><dt>Lotto</dt><dd>TRB-37-0388</dd><dt>Raccolto</dt><dd>9 novembre 2037</dd><dt>Coltivatore</dt><dd>Giovanni Pinna, Terralba (OR)</dd><dt>Zona</dt><dd>Zona di compensazione</dd></dl>',
 '<h2>Nessuna denominazione</h2><p>Questo pomodoro non ha una denominazione DOP o IGP. È coltivato a Terralba, in zona di compensazione, e la pioggia che riceve permette ai prodotti a denominazione della Sicilia di crescere al sole.</p><p class="nota">Ha contribuito a proteggere</p><div class="v-prodotti"><span>Pomodoro di Pachino IGP</span><span>Arancia Rossa di Sicilia IGP</span><span>Cappero di Pantelleria IGP</span></div>',
 '<h2>La sua stagione</h2><ul class="v-cifre"><li class="data"><b>20 agosto</b>Trapianto</li><li><b>14</b>giorni di pioggia di compensazione</li><li><b>2</b>grandinate di compensazione</li><li class="data"><b>9 novembre</b>Raccolta anticipata di 6 giorni per evitare la pioggia di compensazione del 15</li></ul>',
 '<h2>Come MAMMA l\'ha sostenuto</h2><ul class="v-cifre"><li><b>72 h</b>di preavviso medio su ogni intervento</li><li><b>1,2 km</b>di reti antigrandine fornite all\'azienda</li><li><b>312 €</b>di contributo di compensazione per ettaro</li></ul><p class="nota">Un tecnico di zona sempre a disposizione.</p>',
 '<h2>Chi l\'ha coltivato</h2><div class="v-chi"><span>GP</span><p><b>Giovanni Pinna</b><small>Coltivatore · Terralba (OR)</small></p></div><p>Coltiva pomodori a Terralba dal 1994. Dal 2034 la sua azienda è in zona di compensazione e fa parte del programma di sostegno di MAMMA.</p>',
 '<h2>Il suo contributo</h2><p>Le 14 giornate di pioggia ricevute qui hanno protetto il Pomodoro di Pachino IGP. Anche grazie a lui il Made in Italy arriva sulle nostre tavole.</p>',
 '<h2>Nota sulla classe</h2><p class="nota">La classe indica quanto il prodotto è stato protetto. Tutti i prodotti in vendita sono analizzati. MAMMA non è direttamente responsabile della qualità del prodotto.</p>'+LINK],
 dati=dict(regioni=R+'assets/regions.json',regione='Sardegna',comune='Terralba',pin=[119,352],
   scia=dict(da=[344,499],a=[119,352],verso='Sicilia',nome='Pachino',daSorgente=True),
   inquadrature=[dict(tx=121,ty=350,d=150,p=.95,b=.15),dict(tx=135,ty=340,d=380,p=.6,b=.05),dict(tx=120,ty=352,d=200,p=.85,b=-.2),dict(tx=121,ty=351,d=170,p=.9,b=.25),dict(tx=119,ty=352,d=110,p=1.05,b=.3),dict(tx=232,ty=440,d=620,p=.5,b=0,scia=True),dict(tx=220,ty=380,d=900,p=.35,b=0)]))
for c in (PCH,TRB):
    d=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','p',c['lotto']); os.makedirs(d,exist_ok=True); open(d+'/index.html','w').write(pagina(c))
