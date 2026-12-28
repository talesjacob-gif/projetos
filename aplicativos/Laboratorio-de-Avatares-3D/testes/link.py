"""Teste de leitura da versão pública pelo endereço de revisão do Estúdio."""
import sys
from fidelidade import PERFIS, validar_exportacao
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
    def abrir_aviso(destino=base):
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
        assert page.url.startswith(destino)
    abrir_aviso()
    page.wait_for_selector('#v91',timeout=20000)
    assert page.locator('#v91').get_attribute('aria-pressed')=='true'
    page.wait_for_selector('#angulos',timeout=60000)
    assert page.locator('#carregando').is_hidden()
    assert page.locator('#tela').is_visible()
    for vista in ('perfil0','costas','perfil1','frente','retrato'):
        page.locator('#'+vista).tap()
        assert page.locator('#'+vista).get_attribute('aria-pressed')=='true'
    print('Atalhos de giro OK')
    page.locator('#foco').tap()
    page.locator('#curioso').tap()
    assert page.locator('#curioso').get_attribute('aria-pressed')=='true'
    page.locator('#comparacao').tap()
    assert page.locator('#baseVersao').input_value()=='arte'
    assert page.locator('#corte').is_hidden()
    page.evaluate('Promise.all(["antes","depois"].map(id=>document.getElementById(id).decode()))')
    page.locator('#baseVersao').select_option('v9')
    page.locator('#antes').evaluate('img=>img.decode()')
    assert 'v9/' in page.locator('#antes').get_attribute('src')
    assert 'v9.1/' in page.locator('#depois').get_attribute('src')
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
    page.evaluate('Promise.all(["antes","depois"].map(id=>document.getElementById(id).decode()))')
    print('Comparação do focinho OK')
    page.locator('#recorteNuca').tap()
    page.evaluate('Promise.all(["antes","depois"].map(id=>document.getElementById(id).decode()))')
    assert page.locator('#antes').get_attribute('src').endswith('v9/vista2.png')
    assert page.locator('#depois').get_attribute('src').endswith('v9.1/vista2.png')
    print('Comparação da nuca OK')
    page.locator('#perfis').tap()
    for i in (0,1):
        if i:page.locator('#inverter').tap()
        page.evaluate('Promise.all(["antes","depois"].map(id=>document.getElementById(id).decode()))')
        assert page.locator('#antes').get_attribute('src').endswith('v9/perfil%d.png'%i)
        assert page.locator('#depois').get_attribute('src').endswith('v9.1/perfil%d.png'%i)
    print('Comparação dos perfis OK')
    page.locator('#argila').tap()
    page.evaluate('Promise.all(["antes","depois"].map(id=>document.getElementById(id).decode()))')
    assert 'v9/argila.png' in page.locator('#antes').get_attribute('src')
    assert 'v9.1/argila.png' in page.locator('#depois').get_attribute('src')
    print('Comparação em argila OK')
    page.locator('a.acervo').tap()
    abrir_aviso()
    page.wait_for_selector('#grade button',timeout=40000)
    print('Acervo',page.locator('#grade button').count())
    page.locator('#grade button').filter(has_text='Pinguim').tap()
    page.wait_for_selector('#clipes',timeout=60000)
    assert page.locator('#animacao').is_visible()
    assert page.locator('#ve').get_attribute('aria-pressed')=='true'
    page.locator('#costas').tap()
    assert page.locator('#costas').get_attribute('aria-pressed')=='true'
    page.locator('#frente').tap()
    page.locator('#vc').tap()
    page.wait_for_selector('#clipes',timeout=60000)
    assert page.locator('#modeloC').is_visible()
    page.locator('#fechar').tap()
    page.wait_for_selector('#ficha',state='hidden')
    print('Pinguim E e C acessíveis por HTTPS',base+'acervo.html#pinguim')
    page.locator('#grade button').first.tap()
    page.locator('#abrir').tap()
    abrir_aviso()
    page.wait_for_selector('#v91',timeout=30000)
    print('V9.1 e acervo acessíveis por HTTPS',base+'index.html')
    page.goto(base+'editor.html#pasqualin')
    abrir_aviso()
    page.wait_for_selector('#png:enabled',timeout=45000)
    page.wait_for_selector('#personagem option[value=pasqualin]',state='attached')
    assert page.locator('#personagem option').count()>=33
    print('Editor por HTTPS',page.url)
    jogo=page.locator('#jogar').get_attribute('href')
    page.locator('#compararJogo').tap()
    abrir_aviso()
    page.wait_for_selector('#prova img:visible')
    assert page.locator('#abrirFase').get_attribute('href')==jogo
    page.evaluate('Promise.all(Array.from(document.images, img=>img.decode()))')
    print('Revisão por HTTPS',page.url)
    page.goto(base+'movimentos.html#pasqualin/observar')
    abrir_aviso()
    page.wait_for_selector('[data-nome=capturar]',timeout=50000)
    page.locator('[data-nome=capturar]').tap()
    assert page.locator('#gestos button').count()==6
    print('Movimentos por HTTPS',page.url)
    page.locator('[data-id=character]').tap()
    page.wait_for_selector('[data-nome=walk]',timeout=35000)
    assert page.locator('#modeloKit option').count()==15
    print('Kenney por HTTPS',page.url)
    from colecoes_3d import AMOSTRAS
    page.locator('a.explorar').tap()
    abrir_aviso()
    page.wait_for_selector('.capas .tile',timeout=45000)
    assert page.locator('.capas .tile').count()==6
    for col,(id,n) in AMOSTRAS.items():
        page.goto(base+'colecoes.html#'+col+'/'+id)
        page.wait_for_selector(f'#baixar[href="colecoes/{col}/{id}.glb"]')
        page.wait_for_selector('#camera',timeout=45000)
        assert page.locator('#clipe option').count()==n
        print('Coleção por HTTPS',page.url,n,'clipes')
    assert jogo.startswith('https://rawcdn.githack.com/talesjacob-gif/projetos/')
    largura,altura=PERFIS['pasqualin']['jogo']['viewport']
    page.set_viewport_size({'width':largura,'height':altura})
    page.goto(jogo,timeout=60000)
    abrir_aviso(jogo)
    page.wait_for_selector('#canvas',timeout=40000)
    page.wait_for_selector('#status',state='detached',timeout=90000)
    assert 'Mosquinha' in page.title()
    validar_exportacao(page,'pasqualin')
    print('Jogo por HTTPS',page.url)
    navegador.close()
