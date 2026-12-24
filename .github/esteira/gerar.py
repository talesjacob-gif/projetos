"""Desenha o fluxograma da esteira do Estúdio, que aparece no README. Gera esteira.png.

Mudou uma automação? Mude os passos (nos) e os desvios, no fim, e rode de novo, nesta pasta:
    npm i --no-save lucide-static @fontsource/barlow && python3 gerar.py
Precisa do Playwright e do Chrome. O Tales vê o desenho no celular, com menos da metade deste
tamanho: frases curtas e letra grande. Olhe a imagem antes de enviar.
"""
import base64
import re

from playwright.sync_api import sync_playwright

N = 'node_modules/'
def ic(n,t,cor,peso=2.2,x=None,y=None):
    b=open(f'{N}lucide-static/icons/{n}.svg').read(); b=re.search(r'<svg[^>]*>(.*)</svg>',b,re.S)[1]
    p=f'x="{x}" y="{y}" ' if x is not None else ''
    return f'<svg {p}width="{t}" height="{t}" viewBox="0 0 24 24" fill="none" stroke="{cor}" stroke-width="{peso}" stroke-linecap="round" stroke-linejoin="round">{b}</svg>'
def fonte(nome,pesos):
    r=''
    for p in pesos:
        d=base64.b64encode(open(f'{N}@fontsource/{nome}/files/{nome}-latin-{p}-normal.woff2','rb').read()).decode()
        r+=f'@font-face{{font-family:"{nome}";font-weight:{p};src:url(data:font/woff2;base64,{d})}}'
    return r

VO,AU,OP,CL,CO,FI,T='#D8431A','#1C6A93','#1E7A50','#A8590F','#5B3FB0','#1E8A4C','#1D2433'
FU={VO:'#FFEAE1',AU:'#E0F0F9',OP:'#DDF4E7',CL:'#FCEBD3',CO:'#ECE6FB',FI:'#1E8A4C'}
CX,W=285,440
G=44
# Passos de cima para baixo: nome, forma (dec é pergunta), cor de quem age, ícone, título, texto, gasto
nos=[('ini','bi',VO,'lightbulb','Você abre a issue','Com a ideia do jogo',''),
('arte','box',OP,'palette','Você comenta /arte','A OpenAI cria 3 imagens','gasta crédito'),
('q1','dec',VO,'','Gostou de','alguma?',''),
('claude','box',CL,'bot','O Claude faz o jogo','E abre o pull request','gasta franquia'),
('godot','box',AU,'link','O Godot monta o jogo','O link de teste chega na issue',''),
('q2','dec',VO,'','Você joga.','Gostou?',''),
('q3','dec',VO,'','Quer que o Codex','procure erros?',''),
('codex','box',CO,'search-check','Comente @codex review','No pull request','gasta franquia'),
('q4','dec',CO,'','O Codex','achou erro?',''),
('merge','box',VO,'git-merge','Você faz o merge','O jogo vai para o ar',''),
('fim','fim',FI,'trophy','Jogo entregue','Chega o link para instalar','')]
o=[];tx=[];p={};y=120
for id,k,*_ in nos:
    h=136 if k=='dec' else 92
    p[id]=(y,y+h/2,y+h); y+=h+G
alt=int(y-G+34)
def t(x,yy,s,z=26,w=500,c=T,an='start'): tx.append(f'<text x="{x}" y="{yy}" font-size="{z}" font-weight="{w}" fill="{c}" text-anchor="{an}">{s}</text>')
def fio(d,c='#5A6275'): o.append(f'<path d="{d}" fill="none" stroke="{c}" stroke-width="5" stroke-linejoin="round"/>')
def ponta(x,yy,g,c='#5A6275'): o.append(f'<path d="M0 0L-18 -11V11z" transform="translate({x} {yy}) rotate({g})" fill="{c}"/>')
def sn(x,yy,s):
    c='#1E8A4C' if s=='Sim' else '#C2321C'
    tx.append(f'<rect x="{x-33}" y="{yy-18}" width="66" height="36" rx="18" fill="{c}"/>'); t(x,yy+9,s,25,700,'#fff','middle')
ids=[n[0] for n in nos]
for a,b in zip(ids,ids[1:]):
    fio(f'M{CX} {p[a][2]}V{p[b][0]-14}'); ponta(CX,p[b][0]-3,90)
for q,s in (('q1','Sim'),('q2','Sim'),('q3','Sim'),('q4','Não')): sn(CX-50,p[q][2]+17,s)
def caixa(x,yy,w,c,i,a,b,g=''):
    o.append(f'<rect x="{x}" y="{yy}" width="{w}" height="92" rx="16" fill="{FU[c]}" stroke="{c}" stroke-width="4"/>')
    o.append(ic(i,46,c,2,x+18,yy+23)); t(x+80,yy+40,a,31,700,c); t(x+80,yy+73,b,25)
    if g:
        l=34+len(g)*11; tx.append(f'<rect x="{x+w-l-12}" y="{yy-25}" width="{l+10}" height="34" rx="17" fill="#FFE9AE" stroke="#8A5A00" stroke-width="2"/>'); tx.append(ic('coins',21,'#8A5A00',2.4,x+w-l-3,yy-19)); t(x+w-l+23,yy-1,g,23,600,'#7A4F00')
for id,k,c,i,a,b,g in nos:
    y0,ym,y1=p[id]; x=CX-W/2
    if k=='dec':
        o.append(f'<path d="M{CX} {y0}L{CX+W/2-10} {ym}L{CX} {y1}L{CX-W/2+10} {ym}z" fill="#fff" stroke="{c}" stroke-width="4" stroke-linejoin="round"/>')
        t(CX,ym-5,a,29,700,c,'middle'); t(CX,ym+27,b,29,700,c,'middle')
    elif k=='box': caixa(x,y0,W,c,i,a,b,g)
    else:
        f=c if k=='fim' else FU[c]; cc='#fff' if k=='fim' else c
        o.append(f'<rect x="{x}" y="{y0}" width="{W}" height="92" rx="46" fill="{f}" stroke="{c}" stroke-width="4"/>'); o.append(ic(i,46,cc,2,x+34,y0+23))
        t(x+98,y0+40,a,31,700,cc); t(x+98,y0+73,b,25,500,'#fff' if k=='fim' else T)
# desvios
R=CX+W/2; bx,bw=590,262; mx=bx+bw/2-20
def lado(yc,c,l1,l2,l3=None):
    o.append(f'<rect x="{bx}" y="{yc-48}" width="{bw}" height="96" rx="16" fill="{FU[c]}" stroke="{c}" stroke-width="4"/>')
    t(bx+bw/2,yc-9,l1,28,700,c,'middle'); t(bx+bw/2,yc+25,l2,25,500,T,'middle')
def nao(q,s,c):
    fio(f'M{R-10} {p[q][1]}H{bx-14}',c); ponta(bx-3,p[q][1],0,c); sn(R+30,p[q][1]-30,s)
nao('q1','Não',OP); lado(p['q1'][1],OP,'Peça outra','/arte 2 mais escuro')
fio(f'M{mx+20} {p["q1"][1]-48}V{p["arte"][1]+16}q0 -16 -16 -16H{R+16}',OP); ponta(R+5,p['arte'][1],180,OP)
nao('q2','Não',VO); lado(p['q2'][1],VO,'Peça a mudança','@claude na issue')
yc=p['claude'][1]
fio(f'M{mx+20} {p["q2"][1]-48}V{yc+38}q0 -16 -16 -16H{R+16}',VO); ponta(R+5,yc+22,180,VO)
nao('q4','Sim',CO); lado(p['q4'][1],CO,'O Claude corrige','Sozinho')
fio(f'M{bx+bw} {p["q4"][1]}H{862}q16 0 16 -16V{yc-6}q0 -16 -16 -16H{R+16}',CO); ponta(R+5,yc-22,180,CO)
fio(f'M{CX-W/2+10} {p["q3"][1]}H{44}q-16 0 -16 16V{p["merge"][1]-16}q0 16 16 16H{CX-W/2-14}'); ponta(CX-W/2-3,p['merge'][1],0); sn(50,p['q3'][1]-30,'Não')
html=f'''<!doctype html><meta charset=utf-8><style>{fonte('barlow',[500,600,700])}body{{margin:0;font-family:barlow}}</style><svg xmlns="http://www.w3.org/2000/svg" width="900" height="{alt}" viewBox="0 0 900 {alt}" style="display:block"><rect width="900" height="{alt}" fill="#FAF9F6"/><text x="40" y="72" font-size="52" font-weight="700" fill="{T}">A esteira do Estúdio</text>{''.join(o)}{''.join(tx)}</svg>'''
with sync_playwright() as pw:
    n=pw.chromium.launch(channel='chrome',args=['--no-sandbox']); pg=n.new_page(viewport={'width':900,'height':alt}); pg.set_content(html); pg.evaluate('document.fonts.ready')
    print(alt,pg.evaluate("[...document.querySelectorAll('text')].filter(t=>{const r=t.getBoundingClientRect();return r.right>890||r.left<8}).map(t=>t.textContent)")); pg.screenshot(path='esteira.png')
