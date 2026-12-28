"""Captura o canvas 3D nativo do Laboratório para comparar com o motor do jogo."""
import base64
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from fidelidade import PERFIS, validar_fontes

def capturar(navegador, base, pasta):
    pagina = navegador.new_page(viewport={'width': 398, 'height': 844}, device_scale_factor=2,
                                has_touch=True, is_mobile=True, reduced_motion='reduce')
    pagina.goto(base.rstrip('/') + '/index.html')
    pagina.wait_for_selector('#angulos', timeout=45000)
    assert pagina.locator('#v91').get_attribute('aria-pressed') == 'true'
    for pose in PERFIS['pasqualin']['expressoes']:
        pagina.locator('#'+pose).tap()
        pagina.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())))')
        # O clique redesenha no mesmo quadro, antes de o WebGL descartar o buffer.
        img = pagina.evaluate("""() => {
            document.querySelector('#retrato').click()
            return document.querySelector('#tela').toDataURL('image/png')
        }""")
        (pasta / ('laboratorio-'+pose+'.png')).write_bytes(base64.b64decode(img.split(',')[1]))
    pagina.close()

if __name__ == '__main__':
    destino = Path(sys.argv[2])
    destino.mkdir(exist_ok=True, parents=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
        capturar(browser,sys.argv[1],destino)
        if '--comparar' in sys.argv:
            validar_fontes(browser.new_page(),'pasqualin',destino)
        browser.close()
