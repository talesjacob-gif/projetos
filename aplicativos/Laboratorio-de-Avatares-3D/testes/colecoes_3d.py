"""Teste das seis coleções em uma tela de celular. Requer Playwright e Chromium."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

AMOSTRAS = {
    'fauna': ('onca_pintada',2),
    'aventureiros': ('knight',76),
    'esqueletos': ('skeleton_warrior',95),
    'masmorras': ('chest_gold',0),
    'moveis': ('armchair_pillows',0),
    'medieval': ('building_castle_red',0),
}

def conferir_colecoes(navegador,url,saida=None):
    p=navegador.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,reduced_motion='reduce')
    erros,pedidos=[],[]
    p.on('pageerror',lambda e:erros.append(str(e)))
    p.on('response',lambda r:erros.append((r.status,r.url)) if r.status>=400 else None)
    p.on('request',lambda r:pedidos.append(r.url) if r.url.endswith('.glb') else None)
    def tocar(alvo):p.locator(alvo).tap()
    def registrar(id):
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert p.locator('#ficha3d').evaluate('d=>!d.open||d.scrollWidth<=d.clientWidth')
        if saida:p.screenshot(path=str(saida/('colecoes-'+id+'.png')))
    def aguardar():
        p.wait_for_selector('#camera',timeout=45000)
        assert p.locator('#poster').is_hidden()
    p.goto(url+'acervo.html')
    tocar('a[href="colecoes.html"]')
    p.wait_for_selector('.capas .tile')
    assert p.locator('.capas .tile').count()==6 and not pedidos
    p.evaluate('Promise.all(Array.from(document.querySelectorAll(".capas img"),i=>i.decode()))')
    registrar('inicio')
    for col,(id,n) in AMOSTRAS.items():
        tocar(f'a[href="#{col}"]')
        p.wait_for_selector('#vitrine:not(.capas) .tile')
        antes=len(pedidos)
        tocar(f'a[href="#{col}/{id}"]')
        aguardar()
        assert len(pedidos)==antes+1 and pedidos[-1].endswith(f'/{col}/{id}.glb')
        assert p.locator('#clipe option').count()==n
        assert p.locator('#semClipe').is_visible()==(n==0)
        assert p.locator('#estatico').is_visible()==(col=='fauna')
        registrar(col)
        tocar('#maisZoom')
        tocar('#enquadrar')
        if n:
            assert p.locator('#reproduzir').get_attribute('aria-label')=='Reproduzir'
            p.select_option('#velocidade','.5')
            tocar('#reproduzir')
            expect(p.locator('#instante')).not_to_have_value('0')
            tocar('#reproduzir')
            p.locator('#instante').evaluate("el=>{el.value=.3;el.dispatchEvent(new Event('input'))}")
            assert p.locator('#relogio').inner_text().startswith('0,3')
        if col=='aventureiros':
            tocar('[data-id="Walking_A"]')
            assert p.url.endswith('/Walking_A')
            tocar('#equipar summary')
            p.locator('#equipar input').first.tap()
        if col=='fauna':
            for botao in ('#baixar','#estatico'):
                with p.expect_download() as d: tocar(botao)
                assert d.value.path().read_bytes()[:4]==b'glTF'
            tocar('#depois')
            aguardar()
            assert 'arara_azul' in p.url
        tocar('#voltar')
        p.wait_for_selector('#ficha3d',state='hidden')
        assert p.url.endswith('#'+col)
        tocar('#raiz')
        p.wait_for_selector('.capas .tile')
    tocar('#animados')
    assert p.locator('#resumo').inner_text().startswith('459 modelos')
    tocar('#proxima')
    assert p.locator('#pagina').inner_text().startswith('2 de ')
    p.locator('.tile').first.tap()
    aguardar()
    tocar('#voltar')
    p.wait_for_selector('#ficha3d',state='hidden')
    assert p.locator('#pagina').inner_text().startswith('2 de ')
    p.fill('#busca','onca pintada')
    tocar('a[href="#fauna/onca_pintada"]')
    aguardar()
    tocar('#voltar')
    p.wait_for_selector('#ficha3d',state='hidden')
    assert p.locator('#busca').input_value()=='onca pintada'
    p.set_viewport_size({'width':320,'height':568})
    p.goto(url+'colecoes.html#esqueletos/skeleton_mage/Running_A')
    aguardar()
    assert p.locator('#clipe').input_value()=='Running_A'
    registrar('pequeno')
    tocar('#voltar')
    p.wait_for_selector('#ficha3d',state='hidden')
    assert p.url.endswith('#esqueletos')
    p.close()
    assert not erros,erros
    print('Seis coleções em 3D, filtros, navegação, reprodução, equipamentos e downloads OK')

if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
        conferir_colecoes(b,sys.argv[1],Path(sys.argv[2]) if len(sys.argv)>2 else None)
        b.close()
