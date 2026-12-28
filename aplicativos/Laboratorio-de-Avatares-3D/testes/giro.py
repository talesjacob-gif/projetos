"""Conferência do visor móvel. Rode python testes/giro.py URL pasta-de-saida."""
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

LAB = Path(__file__).resolve().parents[1]
PERFIS = json.loads((LAB / 'personagens.json').read_text(encoding='utf8'))


def comparar(pagina, captura, base):
    """Mede o erro RGB em uma grade e na borda, sem depender de bibliotecas de imagem."""
    import base64
    def uri(tipo, dados):
        return 'data:image/' + tipo + ';base64,' + base64.b64encode(dados).decode('ascii')
    return pagina.evaluate("""async fontes => {
      const pixels=await Promise.all(fontes.map(async src=>{
        const i=new Image()
        i.src=src
        await i.decode()
        const c=document.createElement('canvas')
        c.width=c.height=128
        const ctx=c.getContext('2d')
        ctx.drawImage(i,0,0,128,128)
        return ctx.getImageData(0,0,128,128).data
      }))
      const [a,b]=pixels
      let soma=0,borda=0,contagem=0
      const blocos=new Array(64).fill(0)
      for(let y=0;y<128;y++)for(let x=0;x<128;x++){
        const k=4*(128*y+x)
        const erro=(Math.abs(a[k]-b[k])+Math.abs(a[k+1]-b[k+1])+Math.abs(a[k+2]-b[k+2]))/3
        soma+=erro
        blocos[(y>>4)*8+(x>>4)]+=erro/256
        if(x<4||x>=124||y<4||y>=124){borda+=erro;contagem++}
      }
      return [soma/16384,borda/contagem,Math.max(...blocos)].map(v=>Math.round(v*100)/100)
    }""", [uri('png', captura), uri('webp', base.read_bytes())])


def conferir(navegador, url, pasta):
    pasta.mkdir(parents=True, exist_ok=True)
    for nome, dados in PERFIS.items():
        pagina = navegador.new_page(viewport={'width': 390, 'height': 844},
                                    device_scale_factor=1, has_touch=True,
                                    is_mobile=True, reduced_motion='reduce')
        falhas = []
        pagina.on('pageerror', lambda e: falhas.append(str(e)))
        pagina.goto(url.rstrip('/') + '/' + dados['visor'])
        pagina.wait_for_selector('#angulos', timeout=45000)
        if pagina.locator('#pausa').is_visible() and pagina.locator('#pausa').inner_text()=='Pausar':
            pagina.locator('#pausa').tap()
        pagina.locator('#frente').tap()
        pagina.add_style_tag(content='.palco{border-radius:0!important} #mundo button,#zoom{visibility:hidden}')
        tela = pagina.locator('#' + dados['tela'])
        capturas = set()
        erros = []
        for angulo in range(0, 360, 45):
            if angulo:
                tela.press('Shift+ArrowRight')
            pagina.evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())))')
            arquivo = pasta / f'{nome}-{angulo}.png'
            quadro = tela.screenshot(path=arquivo)
            assert quadro not in capturas, (nome, angulo, 'giro repetido')
            capturas.add(quadro)
            referencia = LAB / 'qualidade' / f'{nome}-{angulo}.webp'
            if not referencia.exists():
                erros.append((angulo, 'sem referência'))
                continue
            medidas = comparar(pagina, quadro, referencia)
            print(nome, angulo, 'erro geral, borda e pior região', medidas)
            if any(v > limite for v,limite in zip(medidas,(9, 9, 50))):
                erros.append((angulo, medidas))
        assert not falhas, falhas
        assert not erros, (nome, erros)
        pagina.close()
        print(nome, dados['versao'], len(capturas), 'vistas distintas')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
        conferir(browser, sys.argv[1], Path(sys.argv[2]))
        browser.close()
