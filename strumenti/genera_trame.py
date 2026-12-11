"""MAMMA · trame condivise tra Figma e sito.
Tessere PNG che si ripetono senza giunture, con puntini pieni di un solo colore della palette su fondo trasparente.
Si mettono sopra una campitura piena: in Figma come secondo riempimento immagine (Tile, scala 100%),
nel sito come background ripetuto a 128 px. Stesse tessere, stessa scala, stesso risultato.
Quattro trame: grana fine, grana grossa, dither Bayer (regolare), dither blue noise (sparso ma uniforme)."""
import numpy as np, cv2, os
OUT=os.path.join(os.path.dirname(__file__),'..','assets','trame')
T=128
PAL={'notte':(13,31,61),'blu-medio':(42,65,153),'blu-chiaro':(70,111,246),'giallo':(247,228,105),'verde':(130,190,70),'bianco':(255,255,255)}
rng=np.random.default_rng(2037)
def grana(d,px):
    n=T//px; m=(rng.random((n,n))<d).astype(np.uint8)
    return np.kron(m,np.ones((px,px),np.uint8))
def bayer(d,px):
    B=np.array([[0,32,8,40,2,34,10,42],[48,16,56,24,50,18,58,26],[12,44,4,36,14,46,6,38],[60,28,52,20,62,30,54,22],
                [3,35,11,43,1,33,9,41],[51,19,59,27,49,17,57,25],[15,47,7,39,13,45,5,37],[63,31,55,23,61,29,53,21]])/64
    n=T//px; m=(np.tile(B,(n//8,n//8))<d).astype(np.uint8)
    return np.kron(m,np.ones((px,px),np.uint8))
def blu(d,px):
    # campionamento a dischi su toro (Bridson semplificato): punti sparsi ma mai vicini, la tessera si ripete senza giunture
    n=T//px; r=np.sqrt(1/(d*np.pi))*1.3; pts=[]; tent=0
    while tent<20000:
        p=rng.random(2)*n; tent+=1
        if all(min(abs(p[0]-q[0]),n-abs(p[0]-q[0]))**2+min(abs(p[1]-q[1]),n-abs(p[1]-q[1]))**2>=r*r for q in pts): pts.append(p)
    m=np.zeros((n,n),np.uint8)
    for x,y in pts: m[int(y)%n,int(x)%n]=1
    return np.kron(m,np.ones((px,px),np.uint8))
TRAME={'grana-fine':grana(.16,1),'grana-grossa':grana(.12,2),'dither-bayer':bayer(.14,2),'dither-blu':blu(.14,2)}
for nome,m in TRAME.items():
    for col,(r,g,b) in PAL.items():
        img=np.zeros((T,T,4),np.uint8); img[m==1]=(b,g,r,255)
        cv2.imwrite(os.path.join(OUT,f'{nome}-{col}.png'),img)
    print(nome,round(m.mean(),3))
