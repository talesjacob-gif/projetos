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
    import re
    def abrir_aviso():
        page.wait_for_load_state('domcontentloaded')
        if 'External Content Notice' not in page.title():return
        aviso=page.locator('body').inner_text()
        assert 'raw.githubusercontent.com' in aviso and 'One more step' in aviso
        print('Página de aviso',aviso[:1000])
        opcoes=page.locator('button,a,[role=button],input[type=submit]').filter(has_text=re.compile(
            r'continue|proceed|open (the )?(file|page|content|website)|view (the )?(file|page|content|website)|go to (the )?(file|page|website)|show (me )?(the )?(page|content)|visit (the )?(site|page)',re.I))
        print('Avançar',opcoes.all_inner_texts())
        assert opcoes.count()==1
        opcoes.first.tap(timeout=15000)
        page.wait_for_function("!document.title.includes('External Content Notice')",timeout=30000)
        assert page.url.startswith(base)
    abrir_aviso()
    page.wait_for_selector('#v8',timeout=20000)
    assert page.locator('#v8').get_attribute('aria-pressed')=='true'
    page.wait_for_selector('#carregando',state='hidden',timeout=60000)
    assert page.locator('#tela').is_visible()
    page.locator('#foco').tap()
    page.locator('#curioso').tap()
    assert page.locator('#curioso').get_attribute('aria-pressed')=='true'
    page.locator('#comparacao').tap()
    assert page.locator('#baseVersao').input_value()=='arte'
    assert page.locator('#corte').is_hidden()
    page.evaluate('Promise.all(["antes","depois"].map(id=>document.getElementById(id).decode()))')
    page.locator('#baseVersao').select_option('v7')
    page.locator('#antes').evaluate('img=>img.decode()')
    assert 'v7/' in page.locator('#antes').get_attribute('src')
    assert 'v8/' in page.locator('#depois').get_attribute('src')
    page.locator('#recorteCoroa').tap()
    assert page.locator('#comparar.coroa').is_visible()
    print('Comparação da coroa OK')
    page.locator('#recorteNariz').tap()
    assert page.locator('#comparar.nariz').is_visible()
    page.locator('#corte').fill('42')
    assert '42%' in page.locator('#comparar').get_attribute('style')
    page.locator('#dupla').tap()
    assert page.locator('#comparar.dupla').is_visible() and page.locator('#corte').is_hidden()
    page.locator('#dupla').tap()
    assert page.locator('#corte').is_visible()
    print('Ampliação das narinas OK')
    page.locator('#recorteFocinho').tap()
    assert page.locator('#comparar.focinho').is_visible()
    print('Comparação do focinho OK')
    page.locator('#argila').tap()
    page.evaluate('Promise.all(["antes","depois"].map(id=>document.getElementById(id).decode()))')
    assert 'v7/argila.png' in page.locator('#antes').get_attribute('src')
    assert 'v8/argila.png' in page.locator('#depois').get_attribute('src')
    print('Comparação em argila OK')
    page.locator('a.acervo').tap()
    abrir_aviso()
    page.wait_for_selector('#grade button',timeout=40000)
    print('Acervo',page.locator('#grade button').count())
    page.locator('#grade button').first.tap()
    page.locator('#abrir').tap()
    abrir_aviso()
    page.wait_for_selector('#v8',timeout=30000)
    print('V8 e acervo acessíveis por HTTPS',base+'index.html')
    navegador.close()
