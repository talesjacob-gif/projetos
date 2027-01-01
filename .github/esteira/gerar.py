"""Gera esteira.png, a visualização das quatro etapas dos processos da biblioteca.

Execute nesta pasta: python3 -m pip install Pillow && python3 gerar.py
O desenho é apenas uma representação das regras; não aciona automações.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

S, W, H = 2, 680, 1080
im = Image.new("RGB", (W*S, H*S), "#FAF9F6")
d = ImageDraw.Draw(im)

def txt(x, y, label, size=20, color="#1D2433", bold=True):
    nome = "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"
    d.text((x*S, y*S), label, font=ImageFont.truetype(nome, size*S), fill=color, anchor="mm")

def caixa(y, h, titulo, linhas, cor, fundo):
    d.rounded_rectangle((60*S, y*S, 620*S, (y+h)*S), 14*S, fill=fundo, outline=cor, width=2*S)
    txt(W/2, y+28, titulo, 24, cor)
    for i, linha in enumerate(linhas):
        txt(W/2, y+62+i*25, linha, 17, "#1D2433", False)

def passagem(y, label):
    d.line([(W/2*S, y*S), (W/2*S, (y+62)*S)], fill="#64748B", width=3*S)
    d.polygon([(int(a*S), int(b*S)) for a, b in [(W/2, y+62), (W/2-6, y+51), (W/2+6, y+51)]], fill="#64748B")
    d.rounded_rectangle((110*S, (y+14)*S, 570*S, (y+44)*S), 10*S, fill="#FFEAE1", outline="#D8431A", width=S)
    txt(W/2, y+29, label, 15, "#D8431A")

txt(W/2, 32, "Esteira do Estúdio", 29)
txt(W/2, 66, "Jogos e aplicativos", 16, "#526076", False)
caixa(92, 115, "1. Planejamento inicial", ["Nome, três palavras, direção criativa", "e Reprova se"], "#A8590F", "#FCEBD3")
passagem(207, "Tales aprova o pedido")
caixa(269, 165, "2. Pré-produção", ["Mecânica ou função principal e protótipo", "Sistemas, ou dados e regras", "Três caminhos, arte, áudio e demo"], "#1C6A93", "#E0F0F9")
passagem(434, "Nome definitivo; Tales aprova protótipo e demo")
caixa(496, 165, "3. Produção", ["Programação, conteúdo, visual,", "som e interface", "Fechamento: Versão Beta"], "#5B3FB0", "#ECE6FB")
passagem(661, "Tales aprova a Versão Beta no iPhone")
caixa(723, 140, "4. Qualidade", ["Revisão de outra IA e teste no iPhone", "Reprovou: volta para a Produção"], "#0A7A55", "#CFF7E6")
passagem(863, "Tales aprova")
caixa(925, 80, "Projeto pronto", [], "#1E8A4C", "#DDF4E7")
txt(W/2, 975, "Merge só com o aceite do Tales", 16, "#1D2433", False)
txt(W/2, 1045, "Tudo é aprovado no Painel do Estúdio. Quem cria não revisa.", 15, "#526076", False)
im.resize((W, H), Image.Resampling.LANCZOS).save(Path(__file__).with_name("esteira.png"), optimize=True)
