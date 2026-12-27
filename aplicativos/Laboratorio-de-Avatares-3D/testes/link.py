"""Teste de leitura da versão pública pelo endereço de revisão do Estúdio."""
import sys
from playwright.sync_api import sync_playwright

base=sys.argv[1]
with sync_playwright() as p:
    navegador=p.chromium.launch(args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
    page=navegador.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce')
    page.on('response',lambda r:print(r.status, r.url) if r.status>=400 else None)
    page.on('pageerror',lambda e:print('Falha de script',str(e)[:250]))
    resp=page.goto(base+'index.html',timeout=60000)
    print('Verificação HTTPS',resp.status,resp.url,resp.headers.get('content-type'),page.title())
    assert resp.ok,resp.status
    if not page.locator('#v3').count():
        print('Resposta sem seletor',page.locator('body').inner_text()[:180])
        raise AssertionError('O endereço de revisão não apresentou o Laboratório')
    assert page.locator('#v3').get_attribute('aria-pressed')=='true'
    page.wait_for_selector('#carregando',state='hidden',timeout=60000)
    assert page.locator('#tela').is_visible()
    page.locator('#comparacao').tap()
    page.evaluate('Promise.all(["antes","depois"].map(id=>document.getElementById(id).decode()))')
    page.locator('a.acervo').tap()
    page.wait_for_selector('#grade button',timeout=40000)
    print('Acervo',page.locator('#grade button').count())
    page.locator('#grade button').first.tap()
    page.locator('#abrir').tap()
    page.wait_for_selector('#v3',timeout=30000)
    print('V3 e acervo acessíveis por HTTPS',base+'index.html')
    navegador.close()
