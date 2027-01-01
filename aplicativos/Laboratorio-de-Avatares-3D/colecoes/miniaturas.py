"""Renderiza as miniaturas pelo mesmo WebGL do Laboratório. Requer Playwright."""
import base64
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

DIR = Path(__file__).resolve().parent
catalogo=json.loads((DIR/'catalogo.json').read_text())
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
    p=b.new_page()
    p.on('pageerror',lambda e: print(str(e)[:200]))
    p.on('console',lambda m: print(m.type,m.text[:160]) if m.type=='error' else None)
    p.goto(sys.argv[1].rstrip('/')+'/colecoes/catalogo.json')
    p.evaluate("""async ()=>{
      const {criarPalco,carregarModelo,acaoInicial}=await import('/colecoes/palco.js')
      const tela=document.createElement('canvas')
      const palco=criarPalco(tela)
      palco.tamanho(288,288)
      window.miniatura=async ([pacote,id])=>{
        const glb=await carregarModelo('/colecoes/'+pacote+'/'+id+'.glb')
        const animacao=acaoInicial(glb)
        palco.montar(glb,pacote,id,animacao)
        palco.desenhar(animacao?.duration*.23||0)
        const imagem=tela.toDataURL('image/webp',.88)
        palco.liberar()
        return imagem.split(',')[1]
      }
    }""")
    for pacote in ['aventureiros','esqueletos','moveis','medieval','masmorras','fauna']:
        destino=DIR/pacote/'previas'
        destino.mkdir(exist_ok=True)
        for i,item in enumerate(catalogo[pacote]['itens']):
            arq=destino/(item['id']+'.webp')
            if arq.exists() and '--refazer' not in sys.argv:continue
            dados=p.evaluate('par=>window.miniatura(par)',[pacote,item['id']])
            arq.write_bytes(base64.b64decode(dados))
            if i%100==0: print(pacote,i,item['id'],arq.stat().st_size,flush=True)
        print(pacote,len(list(destino.glob('*.webp'))),'miniaturas',flush=True)
    b.close()
