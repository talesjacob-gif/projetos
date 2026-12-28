"""Uso: python testes/expressoes.py URL_DO_LAB. Requer Playwright e Chromium."""
import sys
from playwright.sync_api import sync_playwright

url = sys.argv[1].rstrip('/') + '/acervo.html#pinguim'
with sync_playwright() as p:
    navegador = p.chromium.launch(args=[
        '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'
    ])
    page = navegador.new_page(viewport={'width': 390, 'height': 844},
                              is_mobile=True, has_touch=True, device_scale_factor=1)
    erros = []
    page.on('pageerror', lambda erro: erros.append(str(erro)))
    page.goto(url)
    page.wait_for_selector('#clipes')
    # Medir no navegador para não somar atrasos das consultas feitas pelo Python.
    page.evaluate("""()=>{
      const lista=document.querySelector('#gestos')
      const inicio=performance.now()
      window.poses=[]
      const observador=new MutationObserver(()=>{
        const nome=lista.querySelector('[aria-pressed=true]')?.textContent
        if(window.poses.at(-1)?.[0]!==nome)
          window.poses.push([nome,Math.round(performance.now()-inicio)])
        if(!nome)observador.disconnect()
      })
      observador.observe(lista,{attributes:true,subtree:true,attributeFilter:['aria-pressed']})
      document.querySelector('#sequencia').click()
    }""")
    page.wait_for_function("document.querySelector('#sequencia').getAttribute('aria-pressed')==='false'",
                           timeout=45000)
    poses = page.evaluate('window.poses')
    print('Expressões e tempos em ms', poses)
    assert [nome for nome, _ in poses] == [
        'Feliz', 'Surpreso', 'Bravo', 'Sono', 'Vergonha', 'Tonto', 'Apaixonado', 'Nojo', None
    ]
    # O último quadro pode chegar tarde em renderização por software.
    assert 29990 <= poses[-1][1] <= 32000, poses
    assert not erros, erros
    navegador.close()
