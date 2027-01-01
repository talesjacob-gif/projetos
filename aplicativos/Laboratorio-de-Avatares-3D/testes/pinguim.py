"""Uso: python testes/pinguim.py URL_DO_LAB [capturas]. Requer Playwright, Chromium e Pillow."""
from io import BytesIO
from math import pi
from pathlib import Path
import sys

from PIL import Image, ImageChops, ImageStat
from playwright.sync_api import sync_playwright

url = sys.argv[1].rstrip('/') + '/acervo.html#pinguim'
saida = Path(sys.argv[2]) if len(sys.argv) > 2 else None
if saida:
    saida.mkdir(exist_ok=True, parents=True)


def diferenca(a, b):
    return sum(ImageStat.Stat(ImageChops.difference(a, b)).mean) / 3


with sync_playwright() as p:
    navegador = p.chromium.launch(args=[
        '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'
    ])
    page = navegador.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True,
                              has_touch=True, reduced_motion='reduce', device_scale_factor=1)
    erros = []
    page.on('pageerror', lambda e: erros.append(str(e)))
    page.on('console', lambda m: erros.append(m.text) if m.type == 'error' else None)
    page.on('response', lambda r: erros.append((r.status, r.url)) if r.status >= 400 else None)
    page.set_default_timeout(20000)
    loc = page.locator
    cdp = page.context.new_cdp_session(page)

    def quadro(nome=None):
        page.evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
        if saida and nome:
            page.screenshot(path=str(saida / (nome + '.png')))
        return Image.open(BytesIO(loc('#mundo').screenshot())).convert('RGB')

    def tocar(tipo, xs):
        r = loc('#mundo').bounding_box()
        dedos = [{'id': i + 1, 'x': r['x'] + x * r['width'], 'y': r['y'] + r['height'] * .48}
                 for i, x in enumerate(xs)]
        cdp.send('Input.dispatchTouchEvent', {'type': tipo, 'touchPoints': dedos})

    def gesto(inicio, fim):
        tocar('touchStart', inicio)
        tocar('touchMove', fim)
        tocar('touchEnd', [])

    def pressionado(css):
        assert loc(css).get_attribute('aria-pressed') == 'true', css

    def pronto(versao):
        loc('#clipes').wait_for()
        pressionado('#v' + versao)
        assert loc('#pausa').inner_text() == 'Continuar'
        assert loc('#animacao' if versao == 'e' else '#modeloC').is_visible()

    page.goto(url)
    for v in ['e', 'c']:
        if v == 'c':
            loc('#vc').tap()
        pronto(v)
        frente = quadro(v + '-frente')
        # Quatro arrastos iguais devem levar ao perfil, às costas e à frente de novo.
        vistas = [frente]
        for angulo in [90, 180, 270, 360]:
            gesto([.33], [.33 + pi / 10])
            vistas.append(quadro(v + '-' + str(angulo)))
        desvios = [round(diferenca(frente, foto), 2) for foto in vistas[1:]]
        print(v, 'diferença para a frente a 90°, 180°, 270° e 360°', desvios)
        assert min(desvios[:3]) > 3 and desvios[3] < min(desvios[:3]) / 4
        assert diferenca(vistas[1], vistas[3]) > 2
        gesto([.4, .6], [.32, .68])
        assert diferenca(frente, quadro(v + '-pinca')) > 10
        loc('#reset').tap()
        assert diferenca(frente, quadro()) < 1
        loc('#mais').tap()
        assert diferenca(frente, quadro()) > 4
        loc('#menos').tap()
        assert diferenca(frente, quadro()) < 1
        loc('#foco').tap()
        pressionado('#foco')
        assert diferenca(frente, quadro(v + '-rosto')) > 10
        canvas = loc('#mundo canvas:visible')
        canvas.press('Home')
        inicial = quadro()
        canvas.press('ArrowRight')
        assert diferenca(inicial, quadro()) > .5
        canvas.press('Home')
        assert diferenca(inicial, quadro()) < 1
        for i, atalho in enumerate(['#perfil1', '#costas', '#perfil0', '#frente']):
            loc(atalho).tap()
            pressionado(atalho)
            assert diferenca(vistas[i+1], quadro()) < 1, atalho
        loc('#seguir').tap()
        pressionado('#seguir')
        gesto([.5], [.77])
        assert loc('#pausa').inner_text() == 'Pausar'
        loc('#reset').tap()
        assert loc('#seguir').get_attribute('aria-pressed') == 'false'
        clipes = loc('[data-gesto]:visible, [data-emocao]:visible')
        assert clipes.count() == (14 if v == 'e' else 3)
        for botao in clipes.all():
            botao.tap()
            assert botao.get_attribute('aria-pressed') == 'true'
            assert loc('#mundo').bounding_box()['y'] >= -1
        if v == 'e':
            loc('#sequencia').tap()
            pressionado('#sequencia')
            pressionado('[data-emocao="Feliz"]')
            loc('#sequencia').tap()
            pressionado('[data-gesto="olhar"]')
        loc('#pausa').tap()
        pronto(v)
        loc('#ficha').evaluate('d=>d.scrollTop=0')
        print('Câmera, pausa, olhar e clipes OK', v)
    loc('#ve').tap()
    pronto('e')
    loc('#comparacao').tap()
    loc('#baseVersao').select_option('c')
    page.evaluate('Promise.all(["antes","depois"].map(id=>document.getElementById(id).decode()))')
    assert loc('#antes').get_attribute('src').endswith('c.png')
    loc('#corte').fill('35')
    assert '35%' in loc('#comparar').get_attribute('style')
    loc('#dupla').tap()
    assert loc('#corte').is_hidden()
    if saida:
        page.screenshot(path=str(saida / 'ce.png'))
    loc('#imagens').tap()
    for i in range(14):
        loc('#foto').evaluate('img=>img.decode()')
        assert str(i + 1) + '/14' in loc('#legenda').inner_text()
        loc('#proxima').tap()
    loc('#modelo').tap()
    pronto('e')
    for w, h in [(320, 568), (844, 390), (1366, 900)]:
        page.set_viewport_size({'width': w, 'height': h})
        quadro('tela-' + str(w))
        assert loc('#ficha').evaluate('d=>d.scrollWidth <= d.clientWidth'), w
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), w
    loc('#fechar').tap()
    loc('#ficha').wait_for(state='hidden')
    loc('#grade button').filter(has_text='Pinguim').tap()
    pronto('e')
    assert not erros, erros
    print('Histórico, imagens, comparação, rotação da tela e reabertura OK')
    # Simular ausência de WebGL 2 sem alterar a versão C no disco.
    page.add_init_script('HTMLCanvasElement.prototype.getContext=()=>null')
    page.reload()
    loc('#galeria').wait_for()
    loc('#foto').evaluate('img=>img.decode()')
    assert '3D indisponível' in loc('#dica').inner_text()
    assert loc('#clipes').is_hidden()
    assert not erros, erros
    print('Galeria disponível sem WebGL OK')
    navegador.close()
