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
    assert 'v9.1/' in page.locator('#blend').get_attribute('href')
    capturar('inicio')
    assert page.locator('#retrato').get_attribute('aria-pressed')=='true'
    for vista in ('perfil0','costas','perfil1','frente','retrato'):
        page.locator('#'+vista).tap()
        assert page.locator('#'+vista).get_attribute('aria-pressed')=='true'
        capturar(vista)
    assert page.locator('#angulos [aria-pressed=true]').count()==1
    page.locator('#foco').tap()
    assert page.locator('#foco').get_attribute('aria-pressed')=='true'
    vistas=set()
    for nome in ['desconfiado','curioso','sorriso']:
        page.locator('#'+nome).tap()
        assert page.locator('#'+nome).get_attribute('aria-pressed')=='true'
        capturar(nome)
        vistas.add(page.locator('#tela').screenshot())
        page.locator('#piscar').tap()
        page.wait_for_timeout(420)
    assert len(vistas)==3
    page.locator('#seguir').tap()
    assert page.locator('#sorriso').get_attribute('aria-pressed')=='true'
    page.locator('#reset').tap()
    assert page.locator('#desconfiado').get_attribute('aria-pressed')=='true'
    page.locator('#imagens').tap()
    page.locator('#anterior').tap()
    assert 'Argila' in page.locator('#legenda').inner_text()
    page.locator('#foto').evaluate('img=>img.decode()')
    page.locator('#proxima').tap()
    page.locator('#comparacao').tap()
    assert page.locator('#baseVersao').input_value()=='arte'
    assert page.locator('#recorteOlhos').get_attribute('aria-pressed')=='true'
    assert page.locator('#corte').is_hidden()
    page.evaluate('Promise.all(["antes","depois"].map(id=>document.getElementById(id).decode()))')
    capturar('olhos-original')
    page.locator('#recorteFocinho').tap()
    assert page.locator('#comparar.focinho').is_visible()
    assert page.locator('#baseVersao').input_value()=='arte'
    capturar('focinho-original')
    page.locator('#argila').tap()
    page.evaluate('Promise.all(["antes","depois"].map(id=>document.getElementById(id).decode()))')
    assert page.locator('#baseVersao').input_value()=='v9'
    assert page.locator('#baseVersao option[value="arte"]').is_disabled()
    assert 'v9/argila.png' in page.locator('#antes').get_attribute('src')
    assert 'v9.1/argila.png' in page.locator('#depois').get_attribute('src')
    capturar('argila')
    page.locator('#recorteOlhos').tap()
    assert page.locator('#baseVersao').input_value()=='arte'
    page.evaluate('Promise.all(["antes","depois"].map(id=>document.getElementById(id).decode()))')
    a=page.locator('#antes').bounding_box()
    b=page.locator('#depois').bounding_box()
    assert a['width']==b['width'] and a['height']==b['height']
    # O topo da coroa e as dobras inferiores devem caber nos dois recortes.
    quadro=page.locator('#comparar').bounding_box()
    for foto,delta in ((a,0),(b,quadro['height']/2)):
        topo=quadro['y']+delta
        assert topo<foto['y']+foto['height']*60/840
        assert topo+quadro['height']/2>foto['y']+foto['height']*430/840
    assert abs(b['y'] - a['y'] - page.locator('#comparar').bounding_box()['height']/2)<1
    page.locator('#baseVersao').select_option('v9')
    page.locator('#antes').evaluate('img=>img.decode()')
    assert 'v9/Pasqualin.png' in page.locator('#antes').get_attribute('src')
    assert page.locator('#atual').inner_text()=='V9.1'
    capturar('olhos-v9')
    page.locator('#inteiro').tap()
    assert page.locator('#corte').is_visible()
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
    capturar('seguir')
    page.locator('#piscar').tap()
    page.wait_for_timeout(450)
    page.locator('#reset').tap()
    page.mouse.move(85,275);page.mouse.down();page.mouse.move(236,300,steps=6);page.mouse.up()
    page.locator('#mais').tap()
    capturar('giro')
    page.locator('#v9').tap()
    page.wait_for_selector('#carregando',state='hidden')
    assert 'v9/' in page.locator('#blend').get_attribute('href')
    assert page.locator('#poses').is_visible()
    assert page.locator('#angulos').is_visible()
    page.locator('#v8').tap()
    page.wait_for_selector('#carregando',state='hidden')
    assert 'v8/' in page.locator('#blend').get_attribute('href')
    assert page.locator('#angulos').is_hidden()
    page.locator('#v7').tap()
    page.wait_for_selector('#carregando',state='hidden')
    assert 'v7/' in page.locator('#blend').get_attribute('href')
    assert page.locator('#poses').is_visible()
    page.locator('#v6').tap()
    page.wait_for_selector('#carregando',state='hidden')
    assert 'v6/' in page.locator('#blend').get_attribute('href')
    assert page.locator('#poses').is_visible()
    page.locator('#v5').tap()
    page.wait_for_selector('#carregando',state='hidden')
    assert 'v5/' in page.locator('#blend').get_attribute('href')
    assert page.locator('#poses').is_visible()
    page.locator('#v44').tap()
    page.wait_for_selector('#carregando',state='hidden')
    assert 'v4.4/' in page.locator('#blend').get_attribute('href')
    assert page.locator('#poses').is_visible()
    page.locator('#v43').tap()
    page.wait_for_selector('#carregando',state='hidden')
    assert 'v4.3/' in page.locator('#blend').get_attribute('href')
    assert page.locator('#poses').is_visible()
    page.locator('#v42').tap()
    page.wait_for_selector('#carregando',state='hidden')
    assert 'v4.2/' in page.locator('#blend').get_attribute('href')
    assert page.locator('#poses').is_visible()
    page.locator('#v41').tap()
    page.wait_for_selector('#carregando',state='hidden')
    assert 'v4.1/' in page.locator('#blend').get_attribute('href')
    assert page.locator('#poses').is_visible()
    page.locator('#v4').tap()
    page.wait_for_selector('#carregando',state='hidden')
    assert 'v4/' in page.locator('#blend').get_attribute('href')
    assert page.locator('#poses').is_visible()
    page.locator('#curioso').tap()
    page.locator('#v3').tap()
    page.wait_for_selector('#carregando',state='hidden')
    assert page.locator('#poses').is_hidden()
    assert page.locator('#expressao').is_visible()
    assert 'v3/' in page.locator('#blend').get_attribute('href')
    page.locator('#piscar').tap()
    page.locator('#v1').tap()
    page.wait_for_selector('#carregando',state='hidden')
    assert page.locator('#expressao').is_hidden()
    assert 'v1/' in page.locator('#blend').get_attribute('href')
    page.locator('#imagens').tap()
    page.locator('#proxima').tap()
    assert 'Frente' in page.locator('#legenda').inner_text()
    page.locator('#comparacao').tap()
    assert page.locator('#argila').is_hidden()
    page.locator('#v2').tap()
    page.locator('#corte').fill('65')
    assert '65%' in page.locator('#comparar').get_attribute('style')
    capturar('comparar')
    page.locator('#modelo').tap()
    page.wait_for_selector('#carregando',state='hidden')
    assert page.locator('#expressao').is_visible()
    page.close()
    for w,h in [(320,568),(430,932),(541,844),(1366,900)]:
        page=abrir(w,h)
        assert page.locator('.escolha button').count()==14
        assert page.locator('.escolha button').evaluate_all('els=>els.every(el=>el.scrollWidth<=el.clientWidth+1)')
        capturar('largura'+str(w))
        page.locator('#comparacao').tap()
        page.evaluate('Promise.all(["antes","depois"].map(id=>document.getElementById(id).decode()))')
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        capturar('comparar'+str(w))
        page.close()
    # O link direto deve abrir a arte original sem pedir o arquivo 3D.
    page=navegador.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2,reduced_motion="reduce")
    pedidos=[]
    page.on('request',lambda r:pedidos.append(r.url))
    page.goto(url+'#olhos')
    page.wait_for_selector('#comparar.olhos')
    page.evaluate('Promise.all(["antes","depois"].map(id=>document.getElementById(id).decode()))')
    assert page.evaluate('window.scrollY===0')
    if saida:page.locator('#comparar').screenshot(path=str(saida/'olhos.png'))
    assert not any('.glb' in pedido for pedido in pedidos)
    assert 'v9.1/Pasqualin.png' in page.locator('#depois').get_attribute('src')
    page.locator('#baseVersao').select_option('v9')
    page.locator('#antes').evaluate('img=>img.decode()')
    if saida:page.locator('#comparar').screenshot(path=str(saida/'evolucao.png'))
    page.locator('#modelo').tap()
    page.wait_for_selector('#carregando',state='hidden')
    assert page.locator('#tela').is_visible()
    page.locator('#foco').tap()
    if saida:page.locator('#tela').screenshot(path=str(saida/'rosto.png'))
    page.close()
    page=navegador.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2,reduced_motion="reduce")
    page.goto(url+'#coroa')
    page.wait_for_selector('#comparar.coroa')
    page.evaluate('Promise.all(["antes","depois"].map(id=>document.getElementById(id).decode()))')
    assert page.locator('#baseVersao').input_value()=='arte'
    assert page.locator('#recorteCoroa').get_attribute('aria-pressed')=='true'
    quadro=page.locator('#comparar').bounding_box()
    for i,id in enumerate(('antes','depois')):
        foto=page.locator('#'+id).bounding_box()
        topo=quadro['y']+i*quadro['height']/2
        for x,y in ((158,150),(235,60),(379,214),(501,133)):
            assert quadro['x']<foto['x']+foto['width']*x/840<quadro['x']+quadro['width']
            assert topo<foto['y']+foto['height']*y/840<topo+quadro['height']/2
    if saida:page.locator('#comparar').screenshot(path=str(saida/'coroa.png'))
    page.locator('#baseVersao').select_option('v9')
    page.locator('#antes').evaluate('img=>img.decode()')
    if saida:page.locator('#comparar').screenshot(path=str(saida/'coroa-v9.png'))
    page.close()
    page=navegador.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2,reduced_motion="reduce")
    pedidos=[]
    page.on('request',lambda r:pedidos.append(r.url))
    page.goto(url+'#nariz')
    page.wait_for_selector('#comparar.nariz')
    page.evaluate('Promise.all(["antes","depois"].map(id=>document.getElementById(id).decode()))')
    assert page.locator('#baseVersao').input_value()=='arte'
    assert page.locator('#corte').is_visible()
    quadro=page.locator('#comparar').bounding_box()
    for seletor in ('#antes','#depois'):
        foto=page.locator(seletor).bounding_box()
        assert abs(foto['width']/quadro['width']-4)<.01
        assert abs(foto['width']-foto['height'])<.5
        for x,y in ((310,171),(387,353),(452,338),(503,417)):
            assert quadro['x']<foto['x']+foto['width']*x/840<quadro['x']+quadro['width']
            assert quadro['y']<foto['y']+foto['height']*y/840<quadro['y']+quadro['height']
    assert not any('.glb' in pedido for pedido in pedidos)
    page.locator('#corte').fill('51')
    assert '51%' in page.locator('#comparar').get_attribute('style')
    if saida:page.locator('#comparar').screenshot(path=str(saida/'nariz.png'))
    page.locator('#dupla').tap()
    assert page.locator('#corte').is_hidden()
    a,b=[page.locator('#'+nome).bounding_box() for nome in ('antes','depois')]
    assert abs(b['x']-a['x']-quadro['width']/2)<1 and abs(a['y']-b['y'])<1
    assert abs(a['width']-b['width'])<1 and abs(a['width']-2*quadro['width'])<1
    if saida:page.locator('#comparar').screenshot(path=str(saida/'ponte.png'))
    page.locator('#dupla').tap()
    assert page.locator('#corte').input_value()=='51' and page.locator('#corte').is_visible()
    page.locator('#baseVersao').select_option('v9')
    page.locator('#antes').evaluate('img=>img.decode()')
    if saida:page.locator('#comparar').screenshot(path=str(saida/'nariz-v9.png'))
    page.locator('#dupla').tap()
    assert page.locator('#rotuloBase').inner_text()=='V9'
    assert page.locator('#atual').inner_text()=='V9.1'
    if saida:page.locator('#comparar').screenshot(path=str(saida/'ponte-v9.png'))
    page.close()
    page=navegador.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2,reduced_motion="reduce")
    page.goto(url+'#relevo')
    page.wait_for_selector('#comparar.argila')
    page.evaluate('Promise.all(["antes","depois"].map(id=>document.getElementById(id).decode()))')
    if saida:page.locator('#comparar').screenshot(path=str(saida/'relevo.png'))
    page.locator('#v3').tap()
    assert page.locator('#argila').is_hidden()
    assert 'v3/Pasqualin.png' in page.locator('#depois').get_attribute('src')
    page.close()
    page=navegador.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2,reduced_motion='reduce')
    pedidos=[]
    page.on('request',lambda r:pedidos.append(r.url))
    page.goto(url+'#focinho')
    page.wait_for_selector('#comparar.focinho')
    page.evaluate('Promise.all(["antes","depois"].map(id=>document.getElementById(id).decode()))')
    assert page.evaluate('window.scrollY===0')
    assert not any('.glb' in pedido for pedido in pedidos)
    assert page.locator('#recorteFocinho').get_attribute('aria-pressed')=='true'
    quadro=page.locator('#comparar').bounding_box()
    for i,imagem in enumerate(['#antes','#depois']):
        foto=page.locator(imagem).bounding_box()
        topo=quadro['y']+i*quadro['height']/2
        for x,y in [(150,458),(387,353),(452,338),(558,376)]:
            assert quadro['x']<foto['x']+foto['width']*x/840<quadro['x']+quadro['width']
            assert topo<foto['y']+foto['height']*y/840<topo+quadro['height']/2
    if saida:page.locator('#comparar').screenshot(path=str(saida/'focinho.png'))
    page.locator('#baseVersao').select_option('v9')
    page.locator('#antes').evaluate('img=>img.decode()')
    if saida:page.locator('#comparar').screenshot(path=str(saida/'focinho-v9.png'))
    page.close()
    page=navegador.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2,reduced_motion='reduce')
    pedidos=[]
    page.on('request',lambda r:pedidos.append(r.url))
    page.goto(url+'#corpo')
    page.wait_for_selector('#corte')
    page.evaluate('Promise.all(["antes","depois"].map(id=>document.getElementById(id).decode()))')
    assert not any('.glb' in pedido for pedido in pedidos)
    assert page.locator('#inteiro').get_attribute('aria-pressed')=='true'
    assert 'referencia.png' in page.locator('#antes').get_attribute('src')
    assert 'v9.1/Pasqualin.png' in page.locator('#depois').get_attribute('src')
    # O puxador deve deixar o focinho inteiro visível.
    quadro=page.locator('#comparar').bounding_box()
    puxador=page.locator('#divisao b').bounding_box()
    assert puxador['y']>quadro['y']+quadro['height']*460/840
    page.locator('#corte').fill('44')
    assert '44%' in page.locator('#comparar').get_attribute('style')
    capturar('corpo')
    page.close()
    page=navegador.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2,reduced_motion='reduce')
    pedidos=[]
    page.on('request',lambda r:pedidos.append(r.url))
    page.goto(url+'#perfil')
    page.wait_for_selector('#comparar.lateral')
    for i in [0,1]:
        if i:page.locator('#inverter').tap()
        page.evaluate('Promise.all(["antes","depois"].map(id=>document.getElementById(id).decode()))')
        assert page.locator('#antes').get_attribute('src').endswith('v9/perfil%d.png'%i)
        assert page.locator('#depois').get_attribute('src').endswith('v9.1/perfil%d.png'%i)
        assert page.locator('#corte').is_hidden() and page.locator('#baseVersao').is_hidden()
        a,b=[page.locator('#'+id).bounding_box() for id in ('antes','depois')]
        assert abs(a['width']-a['height']*1.5)<1 and abs(b['y']-a['y']-a['height'])<1
        if saida:page.locator('#comparar').screenshot(path=str(saida/f'lateral{i}.png'))
    assert not any('.glb' in pedido for pedido in pedidos)
    page.locator('#v9').tap()
    assert page.locator('#recorteNuca').is_hidden() and page.locator('#comparar.lateral').is_visible()
    assert page.locator('#antes').get_attribute('src').endswith('v8-perfil1.png')
    page.locator('#v8').tap()
    assert page.locator('#perfis').is_hidden() and page.locator('#comparar.olhos').is_visible()
    page.goto(url+'?teste#giro')
    page.wait_for_selector('#angulos')
    assert page.locator('#perfil0').get_attribute('aria-pressed')=='true'
    page.locator('#reset').tap()
    assert page.locator('#retrato').get_attribute('aria-pressed')=='true'
    page.close()
    # Os dois recortes diretos abrem sem pedir o arquivo 3D.
    for atalho,classe,imagem in [('luz','focinho','Pasqualin.png'),('nuca','nuca','vista2.png')]:
        page=navegador.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2,reduced_motion='reduce')
        pedidos=[]
        page.on('request',lambda r:pedidos.append(r.url))
        page.goto(url+'#'+atalho)
        page.wait_for_selector('#comparar.'+classe)
        page.evaluate('Promise.all(["antes","depois"].map(id=>document.getElementById(id).decode()))')
        assert page.locator('#antes').get_attribute('src').endswith('v9/'+imagem)
        assert page.locator('#depois').get_attribute('src').endswith('v9.1/'+imagem)
        assert not any('.glb' in pedido for pedido in pedidos)
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert page.evaluate("window.scrollY===0")
        assert page.locator('#baseVersao').is_hidden()==(atalho=='nuca')
        if saida:page.locator('#comparar').screenshot(path=str(saida/f'{atalho}.png'))
        if atalho=='nuca':
            quadro=page.locator('#comparar').bounding_box()
            for i,id in enumerate(('antes','depois')):
                foto=page.locator('#'+id).bounding_box()
                topo=quadro['y']+i*quadro['height']/2
                for x,y in ((598,54),(614,279),(462,260),(558,183)):
                    assert quadro['x']<foto['x']+foto['width']*x/840<quadro['x']+quadro['width']
                    assert topo<foto['y']+foto['height']*y/840<topo+quadro['height']/2
            page.locator('#recorteFocinho').tap()
            assert page.locator('#baseVersao').input_value()=='v9'
            page.locator('#recorteNuca').tap()
            page.locator('#v9').tap()
            assert page.locator('#comparar.olhos').is_visible() and page.locator('#recorteNuca').is_hidden()
        page.close()
    # Sem WebGL 2, ainda se pode conferir as três expressões.
    page=navegador.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    page.add_init_script('HTMLCanvasElement.prototype.getContext=()=>null')
    page.goto(url)
    page.wait_for_selector('#galeria')
    assert page.locator('#modelo').is_disabled() and page.locator('#poses').is_hidden()
    for nome in ['argila','sorriso','curioso','desconfiado']:
        page.locator('#anterior').tap()
        assert nome+'.png' in page.locator('#foto').get_attribute('src')
        page.locator('#foto').evaluate('img=>img.decode()')
    page.close()
    from biblioteca_3d import conferir_movimentos
    from colecoes_3d import conferir_colecoes
    from editor import conferir_editor
    from giro import conferir
    conferir_editor(navegador,url,saida)
    conferir_movimentos(navegador,url,saida)
    conferir_colecoes(navegador,url,saida)
    if saida:
        conferir(navegador,url,saida/'giro')
    navegador.close()
    assert not erros,erros
    print('OK')
