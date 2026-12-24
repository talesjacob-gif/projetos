"""Desenha a esteira do Estúdio. Mudou uma automação? Mude os PASSOS e rode de novo, nesta pasta.

Gera esteira.svg e, com Playwright e Chrome instalados, esteira.png, que é a do README.
O Tales vê o desenho no celular, com um terço deste tamanho: poucas palavras, letra grande e
nenhum nome de arquivo no desenho. O arquivo de cada passo fica só aqui, como referência.
"""
from html import escape

VOCE, AUTO, OPENAI, CLAUDE, CODEX = "#D9481F", "#2E7DA3", "#2F7F5D", "#A85A23", "#6351AD"
# cor, título, explicação, gasto, automação
PASSOS = [
    (VOCE, "Você conta a ideia", "Ela vira um pedido no GitHub", "", ""),
    (VOCE, "Você pede a arte", "Comenta /arte no pedido", "", ""),
    (OPENAI, "A OpenAI cria 3 imagens", "De como o jogo pode parecer", "Gasta crédito da OpenAI", "arte.yml"),
    (VOCE, "Você toca na que gostou", "O jogo começa sozinho", "", "arte.yml"),
    (CLAUDE, "O Claude faz o jogo", "Seguindo a imagem escolhida", "Gasta franquia do Claude", "claude.yml"),
    (AUTO, "Chega o link de teste", "Abre direto no iPhone", "", "gerar-jogo-godot.yml"),
    (CODEX, "O Codex procura erros", "Se você comentar @codex review", "Gasta franquia do Codex", "revisao.yml"),
    (VOCE, "Você joga e decide", "Gostou? Faça o merge", "", ""),
    (AUTO, "Jogo publicado", "Chega o link para instalar", "", "avisar-link-do-jogo.yml"),
]
# de qual passo, para qual, distância da caixa, altura da chegada, cor, texto
VOLTAS = [
    (7, 5, 50, 40, CODEX, "Achou erro"),
    (8, 5, 134, -40, VOCE, "Quer mudar algo"),
]
L, X, W, H, G, T = 1080, 30, 830, 206, 50, 180
y = lambda i: T + i * (H + G)
alt = y(len(PASSOS)) - G + 40
s = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {L} {alt}" font-family="Inter, Noto Sans, Liberation Sans, Arial, sans-serif">',
     f'<rect width="{L}" height="{alt}" fill="#FBF8F3"/>',
     f'<text x="{X}" y="106" font-size="68" font-weight="700" fill="#221F1A">A esteira do Estúdio</text>']


def ponta(px, py, cor, lado):
    d = f"M{px} {py}l-15 -24h30z" if lado == "baixo" else f"M{px} {py}l24 -15v30z"
    s.append(f'<path d="{d}" fill="{cor}"/>')


for i, (cor, titulo, texto, gasto, _) in enumerate(PASSOS):
    t = y(i)
    s += [f'<rect x="{X}" y="{t}" width="{W}" height="{H}" rx="24" fill="#FFFFFF" stroke="{cor}" stroke-width="5"/>',
          f'<circle cx="{X+76}" cy="{t+H/2}" r="46" fill="{cor}"/>',
          f'<text x="{X+76}" y="{t+H/2+18}" font-size="50" font-weight="700" fill="#FFF" text-anchor="middle">{i+1}</text>']
    base = t + 68 if gasto else t + 92
    s += [f'<text x="{X+150}" y="{base}" font-size="50" font-weight="700" fill="#221F1A">{escape(titulo)}</text>',
          f'<text x="{X+150}" y="{base+54}" font-size="38" fill="#3F3A32">{escape(texto)}</text>']
    if gasto:
        s.append(f'<text x="{X+150}" y="{base+106}" font-size="36" font-weight="600" fill="{cor}">{escape(gasto)}</text>')
    if i < len(PASSOS) - 1:
        s.append(f'<path d="M{X+76} {t+H+5}V{t+H+G-24}" stroke="#6B6459" stroke-width="7"/>')
        ponta(X + 76, t + H + G - 4, "#6B6459", "baixo")
for de, para, longe, desvio, cor, texto in VOLTAS:
    a, b, d = y(de - 1) + H / 2, y(para - 1) + H / 2 + desvio, X + W
    s.append(f'<path d="M{d+4} {a}H{d+longe}V{b}H{d+28}" fill="none" stroke="{cor}" stroke-width="7"/>')
    ponta(d + 6, b, cor, "lado")
    s.append(f'<text transform="translate({d+longe+42} {(a+b)/2}) rotate(-90)" font-size="38" font-weight="700" fill="{cor}" text-anchor="middle">{escape(texto)}</text>')
s.append("</svg>")
open("esteira.svg", "w", encoding="utf-8").write("\n".join(s))

from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    navegador = p.chromium.launch(channel="chrome", args=["--no-sandbox"])
    pagina = navegador.new_page(viewport={"width": L, "height": alt})
    pagina.set_content("<style>body{margin:0}svg{display:block;width:%dpx}</style>" % L + "\n".join(s))
    sobra = "[...document.querySelectorAll('text')].filter(t => t.getBoundingClientRect().right > (t.getAttribute('transform') ? %d : %d)).map(t => t.textContent)" % (L - 5, X + W - 15)
    print("Texto que passou da borda:", pagina.evaluate(sobra) or "nenhum")
    pagina.screenshot(path="esteira.png")
    navegador.close()
