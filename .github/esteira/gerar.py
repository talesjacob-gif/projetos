"""Desenha a esteira do Estúdio. Mudou uma automação? Mude os PASSOS e rode de novo, nesta pasta.

Gera esteira.svg e, com Playwright e Chrome instalados, esteira.png, que é a do README.
O último valor de cada passo é False quando ele ainda não existe: sai tracejado.
"""
from html import escape
CORES = {"Você": "#E4572E", "Automação": "#2E86AB", "OpenAI": "#3B8F6B", "Claude": "#B8672F", "Codex": "#6C5CB0"}
# quem, título, explicação, arquivo, gasto, já existe?
PASSOS = [
    ("Você", "Conta a ideia do jogo", "O pedido vira uma issue, com a ficha preenchida.", "", "", True),
    ("Você", "Pede a arte: /arte", "Um comentário na issue. Pode ser postado para você.", "", "", True),
    ("OpenAI", "Cria três imagens", "A automação mostra as três na issue, com caixinhas.", "arte.yml", "Crédito OpenAI", True),
    ("Você", "Toca na imagem que quer", "Só isso. O jogo começa sozinho.", "", "", True),
    ("Claude", "Programa o jogo", "Segue a imagem escolhida e os guias, e salva cada etapa.", "claude.yml", "Franquia do Claude", True),
    ("Automação", "Monta e manda o link de teste", "O Godot gera a versão que abre no iPhone.", "gerar-jogo-godot.yml", "Sem gasto", True),
    ("Codex", "Procura erros, se você pedir", "Comente @codex review. O Claude corrige sozinho.", "revisao.yml", "Franquia dos dois", True),
    ("Você", "Joga e decide", "Gostou? Faz o merge. Quer mudar? Chama o Claude.", "", "", True),
    ("Automação", "Publica e manda o link definitivo", "Com o passo a passo para instalar no iPhone.", "avisar-link-do-jogo.yml", "Sem gasto", True),
]
L, X, W, H, G, T = 1080, 60, 860, 158, 46, 330
y = lambda i: T + i * (H + G)
alt = y(len(PASSOS)) + 60
s = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {L} {alt}" font-family="Inter, Noto Sans, Liberation Sans, Arial, sans-serif">',
     f'<rect width="{L}" height="{alt}" fill="#FBF8F3"/>',
     '<defs><marker id="s" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#6B6459"/></marker></defs>',
     f'<text x="{X}" y="112" font-size="58" font-weight="700" fill="#221F1A">A esteira do Estúdio</text>',
     f'<text x="{X}" y="164" font-size="31" fill="#5C564C">Da ideia ao jogo instalado no iPhone</text>']
x = X
for nome, cor in CORES.items():
    s += [f'<circle cx="{x+13}" cy="236" r="13" fill="{cor}"/>', f'<text x="{x+36}" y="246" font-size="28" fill="#221F1A">{nome}</text>']
    x += 76 + len(nome) * 15.5
for i, (quem, titulo, texto, arquivo, gasto, existe) in enumerate(PASSOS):
    c, t = CORES[quem], y(i)
    s.append(f'<rect x="{X}" y="{t}" width="{W}" height="{H}" rx="18" fill="#FFFFFF" stroke="{c}" stroke-width="3"' + ('' if existe else ' stroke-dasharray="12 9"') + '/>')
    s += [f'<circle cx="{X+62}" cy="{t+H/2}" r="36" fill="{c}"/>', f'<text x="{X+62}" y="{t+H/2+13}" font-size="36" font-weight="700" fill="#FFF" text-anchor="middle">{i+1}</text>',
          f'<text x="{X+124}" y="{t+50}" font-size="34" font-weight="700" fill="#221F1A">{escape(titulo)}</text>',
          f'<text x="{X+124}" y="{t+91}" font-size="25" fill="#4A453C">{escape(texto)}</text>']
    rodape = " · ".join(p for p in (quem, gasto, arquivo) if p)
    s.append(f'<text x="{X+124}" y="{t+130}" font-size="24" font-weight="600" fill="{c}">{escape(rodape)}</text>')
    if i < len(PASSOS) - 1:
        s.append(f'<path d="M{X+62} {t+H+4}V{t+H+G-6}" stroke="#6B6459" stroke-width="4" marker-end="url(#s)"/>')
a, b, d = y(7) + H / 2, y(4) + H / 2, X + W
s += [f'<path d="M{d+4} {a}H{d+58}V{b}H{d+8}" fill="none" stroke="#E4572E" stroke-width="4" marker-end="url(#s)"/>',
      f'<text transform="translate({d+94} {(a+b)/2}) rotate(-90)" font-size="28" font-weight="600" fill="#E4572E" text-anchor="middle">Pediu ajuste: volta para o Claude</text>', '</svg>']
open("esteira.svg", "w", encoding="utf-8").write("\n".join(s))

from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    navegador = p.chromium.launch(channel="chrome", args=["--no-sandbox"])
    pagina = navegador.new_page(viewport={"width": L, "height": alt})
    pagina.set_content("<style>body{margin:0}svg{display:block;width:%dpx}</style>" % L + "\n".join(s))
    sobra = "[...document.querySelectorAll('text')].filter(t => !t.getAttribute('transform') && t.getBoundingClientRect().right > %d).map(t => t.textContent)" % (X + W - 15)
    print("Texto que passou da borda:", pagina.evaluate(sobra) or "nenhum")
    pagina.screenshot(path="esteira.png")
    navegador.close()
