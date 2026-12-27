"""Uso: python celular.py URL [diretório para capturas]. Requer Playwright e Chromium."""
import sys, pathlib
from playwright.sync_api import sync_playwright
url=sys.argv[1]
saida=pathlib.Path(sys.argv[2]) if len(sys.argv)>2 else None
with sync_playwright() as p:
    navegador=p.chromium.launch(args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
    erros=[]
    def abrir(w,h):
        page=navegador.new_page(viewport={'width':w,'height':h},is_mobile=True,device_scale_factor=1,has_touch=True,reduced_motion='reduce')
        page.on("pageerror",lambda e:erros.append(str(e)))
        page.on("console",lambda m:erros.append(m.text) if m.type=='error' else None)
        page.on("response",lambda r:erros.append((r.status,r.url)) if r.status>=400 else None)
        page.goto(url)
        page.wait_for_selector('#carregando',state='hidden',timeout=25000)
        print(page.locator('body').inner_text()[:180],erros)
        assert page.locator('#tela').is_visible()
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        return page
    def capturar(nome):
        page.wait_for_timeout(250)
        if saida:page.screenshot(path=str(saida/(nome+'.png')))
    page=abrir(390,844)
    assert 'v3/' in page.locator('#blend').get_attribute('href')
    capturar('inicio')
    page.locator('#comparacao').tap()
    assert page.locator('#baseVersao').input_value()=='v2'
    page.locator('#corte').fill('46')
    page.evaluate('Promise.all(["antes","depois"].map(id=>document.getElementById(id).decode()))')
    capturar('versoes')
    page.locator('#baseVersao').select_option('arte')
    assert 'referencia.png' in page.locator('#antes').get_attribute('src')
    page.locator('#modelo').tap()
    page.wait_for_selector('#carregando',state='hidden')
    page.locator('#seguir').tap()
    page.touchscreen.tap(65,240)
    page.wait_for_timeout(380)
    capturar('olhos')
    page.locator('#piscar').tap()
    page.wait_for_timeout(450)
    page.locator('#reset').tap()
    page.mouse.move(85,275);page.mouse.down();page.mouse.move(236,300,steps=6);page.mouse.up()
    page.locator('#mais').tap()
    capturar('giro')
    page.locator('#v1').tap()
    page.wait_for_selector('#carregando',state='hidden')
    assert page.locator('#expressao').is_hidden()
    assert 'v1/' in page.locator('#blend').get_attribute('href')
    page.locator('#imagens').tap()
    page.locator('#proxima').tap()
    assert 'Frente' in page.locator('#legenda').inner_text()
    page.locator('#comparacao').tap()
    page.locator('#v2').tap()
    page.locator('#corte').fill('65')
    assert '65%' in page.locator('#comparar').get_attribute('style')
    capturar('comparar')
    page.locator('#modelo').tap()
    page.wait_for_selector('#carregando',state='hidden')
    assert page.locator('#expressao').is_visible()
    page.close()
    for w,h in [(320,568),(430,932),(1366,900)]:
        page=abrir(w,h)
        capturar('largura'+str(w))
        page.close()
    navegador.close()
    assert not erros,erros
    print('OK')
