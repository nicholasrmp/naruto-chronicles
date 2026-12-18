# recorta a faixa dos pés (40 linhas de baixo) de quadros das tiras do jogo, ampliada 10x: pes10.py saida tira:quadro ...
import json,io,sys,os
from PIL import Image, ImageDraw
raiz=r'C:/Users/Niczin/Downloads/beat and up - Naruto'
d=json.load(io.open(raiz+'/data/characters/naruto.json',encoding='utf-8'))
k=10; cel=[]
for item in sys.argv[2:]:
    a,i=item.rsplit(':',1); i=int(i)
    f=d['folhas'][a]; im=Image.open(os.path.join(raiz,f['imagem'])).convert('RGBA'); w,h=f['larguraQuadro'],f['alturaQuadro']
    q=im.crop((i*w,0,i*w+w,h)); bb=q.getbbox()
    c=q.crop((bb[0]-2,bb[3]-38,bb[2]+2,bb[3]+2))
    t=Image.new('RGBA',(c.width*k,c.height*k+14),(96,108,100,255)); t.alpha_composite(c.resize((c.width*k,c.height*k),Image.NEAREST),(0,14))
    ImageDraw.Draw(t).text((3,1),item,fill=(255,255,0,255)); cel.append(t)
W=sum(t.width for t in cel)+6*len(cel); H=max(t.height for t in cel)
bg=Image.new('RGBA',(W,H),(60,60,60,255)); x=0
for t in cel: bg.alpha_composite(t,(x,0)); x+=t.width+6
bg.convert('RGB').save(sys.argv[1]); print(bg.size)
