import json,os,io,sys
from PIL import Image, ImageDraw
P=sys.argv[1]; arq=sys.argv[2]; k=int(sys.argv[3])
an=json.load(io.open(P+'/metadata.json',encoding='utf-8'))['states'][0]['frames']['animations']
linhas=[]
for a in sys.argv[4:]:
    fr=[Image.open(os.path.join(P,f)).convert('RGBA') for f in an[a]['east']]
    bb=[f.getbbox() for f in fr]; W=max(b[2]-b[0] for b in bb)+6; H=max(b[3]-b[1] for b in bb)+4
    t=Image.new('RGBA',(len(fr)*W*k,H*k+12),(96,108,100,255)); d=ImageDraw.Draw(t)
    for i,(f,b) in enumerate(zip(fr,bb)):
        c=f.crop(b); q=c.resize((c.width*k,c.height*k),Image.NEAREST); t.alpha_composite(q,(i*W*k+3,12+(H-c.height)*k)); d.text((i*W*k+3,0),f'{a}:{i}',fill=(255,255,0,255))
    linhas.append(t)
W=max(t.width for t in linhas); H=sum(t.height for t in linhas)
bg=Image.new('RGBA',(W,H),(96,108,100,255)); y=0
for t in linhas: bg.alpha_composite(t,(0,y)); y+=t.height
bg.convert('RGB').save(arq); print(arq,bg.size)
