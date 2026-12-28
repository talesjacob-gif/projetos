"""Controle móvel da Biblioteca 3D e comparação da pose V10 com a V9.1."""
import base64
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
from fidelidade import medir, desvios, PERFIS

LAB = Path(__file__).resolve().parents[1]


def conferir_movimentos(browser, base, destino=None):
    p=browser.new_page(viewport={'width':398,'height':844},has_touch=True,device_scale_factor=2,
                       is_mobile=True,reduced_motion='reduce')
    erros=[]
    p.on('pageerror',lambda e: erros.append(str(e)))
    p.on('response',lambda r: erros.append((r.url,r.status)) if r.status>=400 else None)
    p.on('console',lambda m: erros.append(m.text[:250]) if m.type=='error' else None)
    p.set_default_timeout(30000)
    def abriu():
        p.wait_for_selector('#aviso',state='hidden')
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    def momento(t):
        # Ler antes de o navegador descartar o quadro WebGL.
        img=p.locator('#tempo').evaluate('''(slider,t)=>{
            slider.value=t
            slider.dispatchEvent(new Event('input'))
            return document.querySelector('#animacao').toDataURL('image/png')
        }''',t)
        return base64.b64decode(img.split(',')[1])
    p.goto(base.rstrip('/')+'/movimentos.html#pasqualin/observar')
    abriu()
    assert p.locator('#gestos button').count()==6
    expect(p.locator('#tocar')).to_have_attribute('aria-label','Reproduzir')
    assert p.locator('#blend').get_attribute('href')=='pasqualin/v10/Pasqualin.blend'
    perfil=PERFIS['pasqualin']['jogo']
    medidas=medir(p,(LAB/perfil['referencia']).read_bytes(),momento(0),perfil['regioes'])
    print('Repouso V10 em relação à V9.1',medidas)
    assert not desvios(medidas,perfil)
    for nome, gesto in json.loads((LAB/'movimentos/gestos.json').read_text()).items():
        p.locator(f'[data-nome={nome}]').tap()
        assert p.url.endswith('#pasqualin/'+nome)
        duracao=float(p.locator('#tempo').get_attribute('max'))
        assert abs(duracao-gesto['duracao'])<.01
        repouso=momento(0)
        fase=momento(duracao*.35)
        assert len(fase)>9000 and fase!=repouso,nome
        if destino and nome in ['observar','capturar']:
            p.screenshot(path=destino/('v10-'+nome+'.png'))
        fim=momento(duracao)
        # A câmera lateral do bote desloca a coroa. Compare aqui a área
        # opaca completa de cada clipe em seu próprio enquadramento.
        assert medir(p,repouso,fim,{'corpo':perfil['regioes']['corpo']})['corpo']<1.0,nome
    p.locator('#ritmo').select_option('.25')
    p.locator('#tocar').tap()
    expect(p.locator('#tocar')).to_have_attribute('aria-label','Pausar')
    p.wait_for_timeout(600)
    p.locator('#tocar').tap()
    t=p.locator('#tempo').input_value()
    assert 0<float(t)<2.8
    p.wait_for_timeout(150)
    assert p.locator('#tempo').input_value()==t
    antes=momento(1)
    p.locator('#girar').tap()
    assert antes!=momento(1)
    p.set_viewport_size({'width':320,'height':660})
    for nome in ['pinguim','character']:
        p.locator(f'[data-id={nome}]').tap()
        abriu()
        assert p.locator('#gestos button').count()==3
        assert p.locator('#blend').is_hidden()
        for b in p.locator('#gestos button').all():
            b.tap()
            assert momento(0)!=momento(.24),b.inner_text()
    with p.expect_download() as baixar:
        p.locator('#glb').tap()
    assert baixar.value.path().read_bytes()==(LAB/'movimentos/kenney/character.glb').read_bytes()
    kits=p.locator('#modeloKit option').evaluate_all('itens=>itens.map(i=>i.value)')
    assert sorted(kits)==sorted(f.stem for f in (LAB/'movimentos/kenney').glob('*.glb'))
    assert len(kits)==15
    for ident in kits[1:]:
        p.locator('#modeloKit').select_option(ident)
        abriu()
        assert p.url.endswith('#'+ident)
        assert p.locator('#controle').is_hidden()
    p.locator('[data-id=pasqualin]').tap()
    abriu()
    assert p.locator('#gestos button').count()==6
    p.close()
    assert not erros,erros
    print('Biblioteca 3D OK · V10, 12 movimentos, 15 modelos da Kenney e download')


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
        conferir_movimentos(browser,sys.argv[1],Path(sys.argv[2]) if len(sys.argv)>2 else None)
        browser.close()
