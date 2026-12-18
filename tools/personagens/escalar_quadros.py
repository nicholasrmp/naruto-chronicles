# Frente 1 — amplia quadros de uma tira (192x128) a partir da linha do pé (x=96, y=124) e devolve à paleta da própria tira.
#   python tools/personagens/escalar_quadros.py <tira.png> <fator> [q1,q2,...]   (sem lista = todos)
import sys
from PIL import Image
arq,F,qs=sys.argv[1],float(sys.argv[2]),[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 and sys.argv[3] else None
W=H=None; W=192; H=128; AX,AY=96,124
im=Image.open(arq).convert('RGBA'); n=im.width//W
qs=qs if qs is not None else list(range(n))
pal=set()
for q in range(n): pal|={p[:3] for p in im.crop((q*W,0,q*W+W,H)).getdata() if p[3]}
pal=list(pal); cache={}
def perto(c):
    if c not in cache:
        r,g,b=c; cache[c]=min(pal,key=lambda p:3*(p[0]-r)**2+4*(p[1]-g)**2+2*(p[2]-b)**2)
    return cache[c]
for q in qs:
    fr=im.crop((q*W,0,q*W+W,H)); b=fr.getchannel('A').getbbox(); corpo=fr.crop(b)
    big=corpo.convert('RGBa').resize((round(corpo.width*F),round(corpo.height*F)),Image.LANCZOS).convert('RGBA')
    nx=round(AX+(b[0]-AX)*F); ny=round(AY+(b[1]-AY)*F); ny=min(ny,H-big.height)
    novo=Image.new('RGBA',(W,H)); novo.paste(big,(nx,ny),big); px=novo.load()
    for y in range(H):
        for x in range(W):
            r,g,bb,a=px[x,y]; px[x,y]=(0,0,0,0) if a<128 else perto((r,g,bb))+(255,)
    im.paste(Image.new('RGBA',(W,H)),(q*W,0)); im.paste(novo,(q*W,0)); nb=novo.getchannel('A').getbbox()
    print(q,b,'->',nb, 'CORTADO' if nb[0]==0 or nb[2]==W or nb[1]==0 else '')
im.save(arq)
