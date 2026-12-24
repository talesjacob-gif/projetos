"""Gera esteira.png, a visualização compacta do fluxo descrito no README.

Execute nesta pasta: python3 -m pip install Pillow && python3 gerar.py
O desenho é apenas uma representação das regras; não aciona automações.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

S = 2
W, H = 680, 940
im = Image.new("RGB", (W*S,H*S), "#FAF9F6")
d = ImageDraw.Draw(im)
colors = {"tales":("#D8431A","#FFEAE1"),"arte":("#1E7A50","#DDF4E7"),
          "claude":("#A8590F","#FCEBD3"),"godot":("#1C6A93","#E0F0F9"),
          "codex":("#5B3FB0","#ECE6FB"),"entrega":("#1E8A4C","#DDF4E7")}
def font(size, bold=False):
    return ImageFont.truetype("DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf", size*S)
def txt(x,y,label,size=22,color="#1D2433",bold=True):
    d.text((x*S,y*S),label,font=font(size,bold),fill=color,anchor="mm")
def line(points,color="#64748B",width=2):
    d.line([(round(x*S),round(y*S)) for x,y in points],fill=color,width=width*S,joint="curve")
def arrow(points,color="#64748B"):
    line(points,color,3)
    x,y=points[-1]; a,b=points[-2]
    if x==a:
        q=1 if y>b else -1; tail=[(x-5,y-9*q),(x+5,y-9*q)]
    else:
        q=1 if x>a else -1; tail=[(x-9*q,y-5),(x-9*q,y+5)]
    d.polygon([(int(i*S),int(j*S)) for i,j in [(x,y),*tail]],fill=color)
def box(x,y,w,h,label,role,diamond=False):
    c,f=colors[role]
    if diamond:
        points=[(x+w/2,y),(x+w,y+h/2),(x+w/2,y+h),(x,y+h/2)]
        d.polygon([(int(a*S),int(b*S)) for a,b in points],fill=f)
        line(points+[points[0]],c,2)
    else:
        d.rounded_rectangle((x*S,y*S,(x+w)*S,(y+h)*S),12*S,fill=f,outline=c,width=2*S)
    txt(x+w/2,y+h/2,label,20 if w<200 else 23,c)
def tag(x,y,label):
    c="#137345" if label=="Sim" else "#A73526"
    d.rounded_rectangle(((x-22)*S,(y-9)*S,(x+22)*S,(y+9)*S),8*S,fill="#FAF9F6")
    txt(x,y,label,13,c)
txt(W/2,31,"Esteira do Estúdio",29)
x,w,cx=113,300,263
nodes=[
    (63,48,"Abrir issue","tales",False),
    (130,48,"Gerar arte /arte","arte",False),
    (197,68,"Gostou da arte?","tales",True),
    (288,48,"Claude cria jogo","claude",False),
    (355,48,"Godot: link de teste","godot",False),
    (422,68,"Gostou do jogo?","tales",True),
    (513,68,"Pedir revisão?","tales",True),
    (604,48,"Codex revisa","codex",False),
    (671,68,"Achou erros?","codex",True),
    (762,48,"Fazer merge","tales",False),
    (829,48,"Link para instalar","entrega",False),
]
for a,b in zip(nodes,nodes[1:]):
    arrow([(cx,a[0]+a[1]),(cx,b[0])])
# Ramificações e retornos, iguais ao desenho anterior.
arrow([(413,231),(454,231)],colors["arte"][0])
arrow([(545,208),(545,154),(413,154)],colors["arte"][0])
arrow([(413,456),(454,456)],colors["tales"][0])
arrow([(545,433),(545,321),(413,321)],colors["tales"][0])
arrow([(413,705),(454,705)],colors["codex"][0])
arrow([(636,705),(657,705),(657,303),(413,303)],colors["codex"][0])
arrow([(113,547),(64,547),(64,786),(113,786)])
for y,h,label,role,diamond in nodes:
    box(x,y,w,h,label,role,diamond)
for y,label,role in [(231,"Refazer arte","arte"),(456,"Pedir ajustes","tales"),(705,"Claude corrige","codex")]:
    box(454,y-23,182,46,label,role)
for y,label in [(275,"Sim"),(501,"Sim"),(592,"Sim"),(750,"Não")]:
    tag(cx+28,y,label)
for x,y,label in [(433,220,"Não"),(433,445,"Não"),(433,694,"Sim"),(84,536,"Não")]:
    tag(x,y,label)
txt(W/2,907,"Tales  ·  OpenAI  ·  Claude  ·  Godot  ·  Codex",15,"#526076",False)
im.resize((W,H),Image.Resampling.LANCZOS).save(Path(__file__).with_name("esteira.png"),optimize=True)
