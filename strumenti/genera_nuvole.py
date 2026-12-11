"""MAMMA · nuvole con astrazione media, come elementi grafici.
Ogni nuvola nasce da alcuni lobi tondi sommati (campo continuo), si prende il contorno a una soglia
e lo si ridisegna con curve morbide. Bordi netti, un solo colore pieno della palette.
Cumuli visti da sotto (base piatta) e nuvole viste dall'alto (tonde da tutti i lati).
Uscita: assets/nuvole/nuvola-*.svg, colore blu chiaro #466FF6 (in Figma e nel sito si ricolora)."""
import numpy as np, cv2, os
OUT=os.path.join(os.path.dirname(__file__),'..','assets','nuvole')
rng=np.random.default_rng(37)
def nuvola(lobi,piatta,W=1200,H=700):
    y,x=np.mgrid[0:H,0:W].astype(np.float32)
    f=np.zeros((H,W),np.float32)
    # campo a decadimento rapido: i lobi restano leggibili e si saldano con un raccordo morbido
    for cx,cy,r in lobi: f+=(r*r/((x-cx)**2+(y-cy)**2+1))**3
    m=(f>1.0).astype(np.uint8)*255
    if piatta: m[int(piatta):,:]=0
    m=cv2.GaussianBlur(m,(0,0),5); m=(m>127).astype(np.uint8)*255
    cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    c=max(cs,key=cv2.contourArea)[:,0,:].astype(float)
    # pochi punti, poi curve morbide (Catmull-Rom chiusa in Bézier cubiche)
    passo=max(1,len(c)//160); p=c[::passo]
    x0,y0=p[:,0].min()-4,p[:,1].min()-4; x1,y1=p[:,0].max()+4,p[:,1].max()+4
    n=len(p); d=f"M{p[0][0]:.1f} {p[0][1]:.1f}"
    for i in range(n):
        a,b,cc,dd=p[i-1],p[i],p[(i+1)%n],p[(i+2)%n]
        c1=b+(cc-a)/6; c2=cc-(dd-b)/6
        d+=f"C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {cc[0]:.1f} {cc[1]:.1f}"
    d+="Z"
    return d,(x0,y0,x1-x0,y1-y0)
forme={
 # cumuli, visti da sotto: lobi più grandi al centro, base tagliata dritta
 'nuvola-1':([(420,380,150),(600,300,190),(790,370,150),(300,450,95),(920,450,100)],485),
 'nuvola-2':([(380,400,120),(540,330,165),(720,290,140),(860,380,120)],440),
 'nuvola-3':([(500,380,170),(700,360,150),(350,440,90)],470),
 # viste dall'alto: tonde da tutti i lati, più irregolari
 'nuvola-4':([(450,330,150),(650,300,130),(560,450,140),(760,430,110),(360,440,90)],None),
 'nuvola-5':([(520,350,170),(700,420,120),(380,420,110),(560,500,90)],None),
}
for nome,(lobi,piatta) in forme.items():
    d,(vx,vy,vw,vh)=nuvola(lobi,piatta)
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vx:.0f} {vy:.0f} {vw:.0f} {vh:.0f}" width="{vw:.0f}" height="{vh:.0f}"><path fill="#466FF6" d="{d}"/></svg>\n'
    open(os.path.join(OUT,nome+'.svg'),'w').write(svg)
    print(nome,round(vw),round(vh),len(d))
