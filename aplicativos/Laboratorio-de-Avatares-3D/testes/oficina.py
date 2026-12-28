"""Testa a Oficina em uma instalação descartável, com o catálogo do checkout."""
import sys
from pathlib import Path
import json
from playwright.sync_api import sync_playwright

url=sys.argv[1].rstrip('/')
destino=Path(sys.argv[2]) if len(sys.argv)>2 else None
catalogo=json.loads((Path(__file__).resolve().parents[1]/'catalogo.json').read_text())
with sync_playwright() as p:
    navegador=p.chromium.launch(args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
    page=navegador.new_page(viewport={'width':390,'height':844},has_touch=True,
                            is_mobile=True,reduced_motion='reduce')
    erros=[]
    page.on('pageerror',lambda e:erros.append(str(e)))
    page.on('console',lambda m:erros.append(m.text) if m.type=='error' else None)
    page.on('response',lambda r:erros.append((r.status,r.url)) if r.status>=400 else None)
    page.route('https://**/*',lambda route:route.fulfill(json={},headers={'Access-Control-Allow-Origin':'*'}))
    def foto(nome):
        page.wait_for_timeout(250)
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        if destino:page.screenshot(path=str(destino/(nome+'.png')))
    page.goto(url+'/#oficina')
    page.wait_for_selector('.acervo a')
    assert page.locator('.acervo a').count()==len(catalogo)
    assert page.locator('.acervo a').first.get_attribute('href')=='/laboratorio/'
    atalho=page.locator('a.row').filter(has_text='Laboratório de Avatares 3D')
    assert atalho.count()==1
    assert atalho.get_attribute('href')=='/laboratorio/'
    assert page.locator('.acervo-titulo a[href="/laboratorio/editor.html"]').is_visible()
    foto('oficina')
    atalho.tap()
    page.wait_for_selector('#angulos', timeout=25000)
    assert page.locator('#carregando').is_hidden()
    assert page.locator('#v91').get_attribute('aria-pressed')=='true'
    assert page.locator('#tela').is_visible()
    page.go_back()
    page.wait_for_selector('.acervo a')
    print('Oficina → Laboratório de Avatares 3D → V9.1 → Oficina OK')
    page.locator('.acervo a[href$="#pinguim"]').tap()
    page.wait_for_selector('#animacao',timeout=25000)
    page.wait_for_selector('#clipes', timeout=25000)
    assert page.locator('#ve').get_attribute('aria-pressed') == 'true'
    foto('pinguim')
    for gesto in ['pulo','carinho','olhar']:
        page.locator('[data-gesto='+gesto+']').tap()
        page.wait_for_timeout(300)
        page.locator('#pausa').tap()
        assert page.locator('#pausa').inner_text()=='Continuar'
    page.locator('#fechar').tap()
    page.wait_for_selector('#ficha',state='hidden')
    foto('acervo')
    assert page.locator('#grade button').count()==len(catalogo)
    assert page.locator('#pacotes article').count()==6
    assert page.evaluate('''async () => (await Promise.all(Array.from(
          document.querySelectorAll("#grade img"),async img=>{
            img.loading="eager"; await img.decode();return img.naturalWidth>0
          }))).every(Boolean)''')
    page.locator('#busca').fill('tome')
    assert page.locator('#grade strong').inner_text()=='Tomé'
    page.locator('#busca').fill('')
    page.locator('#tipo').select_option('3D')
    assert page.locator('#grade button').count()==2
    page.locator('#grade button').first.tap()
    page.locator('#abrir').tap()
    page.wait_for_selector('#angulos', timeout=25000)
    assert page.locator('#carregando').is_hidden()
    assert page.locator('#v91').get_attribute('aria-pressed')=='true'
    assert page.locator('#tela').is_visible()
    # Uma Central sem o aplicativo local ainda pode abrir a revisão pública do catálogo.
    def sem_catalogo(route):
        resposta=route.fetch()
        dados=resposta.json()
        dados.pop('personagens',None)
        route.fulfill(response=resposta,json=dados)
    page.route('**/api/painel',sem_catalogo)
    page.goto(url+'/#oficina')
    atalho.wait_for()
    ferramenta=next(f for f in json.loads(
        (Path(__file__).resolve().parents[3]/'central/ferramentas.json').read_text()
    ) if f.get('id')=='laboratorio-avatares')
    assert atalho.get_attribute('href')==ferramenta['url']
    assert ferramenta['url'].startswith('https://rawcdn.githack.com/talesjacob-gif/projetos/')
    assert ferramenta['url'].endswith('/aplicativos/Laboratorio-de-Avatares-3D/index.html')
    assert page.locator('.acervo a').count()==0
    print('Atalho de revisão sem instalação local OK')
    assert not erros,erros
    print(len(catalogo),'fichas e visualizadores do Pinguim e do Pasqualin OK')
    navegador.close()
