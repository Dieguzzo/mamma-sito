"""MAMMA · cielo a nuvole ritagliate (riferimento di Diego: cielo azzurro pieno con nuvole bianche piatte,
lunghe e orizzontali, bordi netti un po' frastagliati, come carta ritagliata o serigrafia).
Rumore frattale stirato in orizzontale, soglia netta, contorni presi senza arrotondarli troppo.
Uscita in assets/nuvole/:
  cielo-<n>.svg      rettangolo blu chiaro della palette con le nuvole bianche
  strato-<n>.svg     solo le nuvole bianche su trasparente, da mettere sopra qualsiasi fondo
  frammento-<n>.svg  nuvole singole, ritagliate una per una (alcune hanno un lato dritto dove toccavano il bordo)
  libera-<n>.svg     nuvole singole intere, che non toccano il bordo, per farle volare sopra il sito"""
import numpy as np, cv2, os
OUT=os.path.join(os.path.dirname(__file__),'..','assets','nuvole')
CIELO='#466FF6'; BIANCO='#FFFFFF'
def rumore(W,H,seme,stira=6.0,ottave=6):
    r=np.random.default_rng(seme); f=np.zeros((H,W),np.float32); amp=1; tot=0
    for o in range(ottave):
        gy=max(2,int(H/ (90/(2**o)))); gx=max(2,int(W/(90*stira/(2**o))))
        g=r.random((gy+1,gx+1)).astype(np.float32)
        f+=amp*cv2.resize(g,(W,H),interpolation=cv2.INTER_CUBIC); tot+=amp; amp*=.56
    f/=tot
    # strati leggermente inclinati, come nel riferimento
    M=cv2.getRotationMatrix2D((W/2,H/2),-9,1.18); f=cv2.warpAffine(f,M,(W,H),borderMode=cv2.BORDER_REFLECT)
    return (f-f.min())/(f.max()-f.min())
def contorni(m,eps):
    cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    out=[]
    for c in cs:
        if cv2.contourArea(c)<60: continue
        a=cv2.approxPolyDP(c,eps,True)[:,0,:]
        out.append(a)
    return out
def d_di(poli):
    return ''.join('M'+'L'.join(f'{x} {y}' for x,y in p)+'Z' for p in poli)
def cielo(n,W,H,seme,soglia):
    f=rumore(W,H,seme)
    # più nuvole in alto, come guardando il cielo
    f=f*(1.0-0.18*np.linspace(0,1,H)[:,None])
    m=(f>soglia).astype(np.uint8)*255
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    poli=contorni(m,1.2)
    d=d_di(poli)
    open(os.path.join(OUT,f'cielo-{n}.svg'),'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><rect width="{W}" height="{H}" fill="{CIELO}"/><path fill="{BIANCO}" fill-rule="evenodd" d="{d}"/></svg>\n')
    open(os.path.join(OUT,f'strato-{n}.svg'),'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><path fill="{BIANCO}" fill-rule="evenodd" d="{d}"/></svg>\n')
    return poli
poli=cielo(1,1600,800,11,.63)
cielo(2,1600,800,27,.66)
cielo(3,900,1600,5,.64)   # verticale, per i poster e il telefono
# frammenti: le nuvole più grandi del primo cielo, una per file
grandi=sorted(poli,key=lambda p:-cv2.contourArea(p.reshape(-1,1,2)))[:8]
for i,p in enumerate(grandi,1):
    x,y,w,h=cv2.boundingRect(p.reshape(-1,1,2)); q=p-[x-2,y-2]
    open(os.path.join(OUT,f'frammento-{i}.svg'),'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w+4} {h+4}" width="{w+4}" height="{h+4}"><path fill="{BIANCO}" d="{d_di([q])}"/></svg>\n')
# nuvole libere: da cieli più grandi, solo quelle che non toccano il bordo, larghe e basse come nel riferimento
libere=[]
for seme in (41,58,73,90):
    W,H=2400,1200; f=rumore(W,H,seme)
    m=(f>.66).astype(np.uint8)*255; m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    for p in contorni(m,1.2):
        x,y,w,h=cv2.boundingRect(p.reshape(-1,1,2))
        if x<4 or y<4 or x+w>W-4 or y+h>H-4: continue
        if w<260 or w/h<2.2: continue
        libere.append((cv2.contourArea(p.reshape(-1,1,2)),p))
libere=sorted(libere,key=lambda t:-t[0])[:8]
for i,(a,p) in enumerate(libere,1):
    x,y,w,h=cv2.boundingRect(p.reshape(-1,1,2)); q=p-[x-2,y-2]
    open(os.path.join(OUT,f'libera-{i}.svg'),'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w+4} {h+4}" width="{w+4}" height="{h+4}"><path fill="{BIANCO}" d="{d_di([q])}"/></svg>\n')
print('ok',len(poli),'libere',len(libere))
