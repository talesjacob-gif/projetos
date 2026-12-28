"""Verifica o editor em celular simulado, incluindo ida e volta de uma ficha."""
from pathlib import Path
from fidelidade import validar_referencias
import json
import sys
from playwright.sync_api import sync_playwright, expect

LAB = Path(__file__).resolve().parents[1]


def conferir_editor(browser, url, destino):
    url = url.rstrip('/')+'/'
    page = browser.new_page(viewport={'width':390,'height':844},is_mobile=True,
                            has_touch=True, reduced_motion='reduce')
    page.set_default_timeout(30000)
    erros=[]
    page.on('pageerror',lambda e:erros.append(str(e)))
    def foto(nome):
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        if destino: page.screenshot(path=destino/(nome+'.png'))
    def aguardar():
        page.wait_for_selector('#png:enabled')
        assert page.evaluate("""() => {
          const p=document.querySelector('canvas').getContext('2d').getImageData(0,0,1024,1024).data
          const cores=new Set()
          for(let i=0;i<p.length;i+=1036)cores.add(p[i]+256*p[i+1]+65536*p[i+2])
          return cores.size>3
        }"""),page.locator('#personagem').input_value()
    page.goto(url+'editor.html#pasqualin')
    aguardar()
    foto('editor')
    for linha in json.loads((LAB/'catalogo.json').read_text()):
        page.locator('#personagem').select_option(linha['id'])
        aguardar()
    page.locator('#personagem').select_option('pipa')
    aguardar()
    page.locator('#escala').fill('123')
    page.locator('#salvar').tap()
    expect(page.locator('#estado')).to_contain_text('salva neste')
    page.reload()
    aguardar()
    assert page.locator('#escala').input_value()=='123'
    page.locator('[aria-controls=dados]').tap()
    page.locator('#dna').fill('Olhos da Pipa')
    page.locator('#etapa0').check()
    page.locator('#salvar').tap()
    expect(page.locator('#historico button')).to_have_count(2)
    page.locator('[aria-controls=versoes]').tap()
    with page.expect_download() as d: page.locator('#json').tap()
    arquivo=d.value.path()
    assert json.loads(arquivo.read_text())['ficha']['dna']=='Olhos da Pipa'
    page.locator('#criar').tap()
    page.locator('#nome').fill('Teste')
    page.locator('#arquivo').set_input_files(LAB/'icon.png')
    aguardar()
    page.locator('#salvar').tap()
    expect(page.locator('#estado')).to_contain_text('salva neste')
    page.locator('#entrada').set_input_files(arquivo)
    expect(page.locator('#dna')).to_have_value('Olhos da Pipa')
    assert page.locator('#etapa0').is_checked()
    aguardar()
    with page.expect_download() as d:page.locator('#png').tap()
    assert d.value.path().read_bytes().startswith(b'\x89PNG')
    page.set_viewport_size({'width':320,'height':660})
    foto('pequeno')
    page.set_viewport_size({'width':390,'height':844})
    for arq,botao in [('index.html','#editarPose'),('acervo.html#pinguim','#editarPinguim')]:
        page.goto(url+arq)
        page.wait_for_selector('#angulos',timeout=60000)
        page.locator('#perfil0').tap()
        if botao=='#editarPose':page.locator('#sorriso').tap()
        page.locator(botao).tap()
        aguardar()
        expect(page.locator('#estado')).to_contain_text('ainda')
        foto(botao[1:])
    page.goto(url+'qualidade.html')
    page.wait_for_selector('#vistas img')
    for nome in ['pasqualin','pinguim']:
        page.locator('#escolha').select_option(nome)
        page.evaluate('Promise.all(Array.from(document.images,i=>i.decode()))')
        assert page.locator('#vistas img').count()==8
        foto('giro-'+nome)
        if nome=='pasqualin':
            page.locator('[aria-controls=painelJogo]').tap()
            for chave in ('referencia','antes','fase'):
                page.locator(f'button[data-captura={chave}]').tap()
                expect(page.locator(f'#prova img[data-captura={chave}]')).to_be_visible()
                assert page.locator('#prova img:visible').count()==1
            foto('jogo-pasqualin')
            page.locator('[aria-controls=painelGiro]').tap()
        else:
            assert page.locator('#modoVista').is_hidden()
    validar_referencias(page)
    page.close()
    assert not erros,erros
    print('Editor OK · catálogo, versões, arquivos, poses 3D e giro')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
        conferir_editor(browser,sys.argv[1],Path(sys.argv[2]) if len(sys.argv)>2 else None)
        browser.close()
