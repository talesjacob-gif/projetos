"""Compara a área opaca do avatar no visor e no jogo em uma câmera controlada."""
import base64
import json
from pathlib import Path

LAB = Path(__file__).resolve().parents[1]
PERFIS = json.loads((LAB / 'personagens.json').read_text(encoding='utf8'))


def medir(pagina, modelo, jogo, regioes, recorte=None):
    def uri(dados):
        return 'data:image/png;base64,' + base64.b64encode(dados).decode('ascii')
    return pagina.evaluate("""async ([a,b,regioes,recorte]) => {
        const imagens=await Promise.all([a,b].map(async src=>{
            const i=new Image()
            i.src=src
            await i.decode()
            return i
        }))
        const [ref,alvo]=imagens
        const [x,y,w,h]=recorte||[0,0,alvo.width,alvo.height]
        if(x<0||y<0||x+w>alvo.width||y+h>alvo.height||ref.width*h!==ref.height*w)
            throw Error('Enquadramento incompatível')
        const ler=(img,sx,sy,sw,sh)=>{
            const c=document.createElement('canvas')
            c.width=w
            c.height=h
            const ctx=c.getContext('2d')
            ctx.drawImage(img,sx,sy,sw,sh,0,0,w,h)
            return ctx.getImageData(0,0,w,h).data
        }
        const p=ler(ref,0,0,ref.width,ref.height),q=ler(alvo,x,y,w,h)
        const erros={}
        for(const [nome,[x0,y0,x1,y1]] of Object.entries(regioes)){
            let soma=0,amostras=0
            for(let j=Math.round(y0*h/ref.height);j<Math.round(y1*h/ref.height);j++){
                for(let i=Math.round(x0*w/ref.width);i<Math.round(x1*w/ref.width);i++){
                    const k=4*(j*w+i)
                    if(p[k+3]<=240)continue
                    soma+=q[k+3]<=240?765:Math.abs(p[k]-q[k])+Math.abs(p[k+1]-q[k+1])+Math.abs(p[k+2]-q[k+2])
                    amostras++
                }
            }
            if(amostras<100)throw Error('Poucos pixels de referência em '+nome)
            erros[nome]=Math.round(soma/(3*amostras)*100)/100
        }
        return erros
    }""", [uri(modelo), uri(jogo), regioes, recorte])


def desvios(medidas, perfil):
    return {k:v for k,v in medidas.items() if v>perfil['regioes'][k][4]}


def validar_exportacao(pagina, nome):
    """Mede pixels do navegador após a abertura efetiva do jogo publicado."""
    perfil=PERFIS[nome]['jogo']
    assert [pagina.viewport_size[k] for k in ('width','height')]==perfil['viewport']
    modelo=(LAB/perfil['referencia']).read_bytes()
    # Uma piscada ou a passagem do carregamento para a cena pode coincidir com a captura.
    for tentativa in range(3):
        pagina.wait_for_timeout(800 if tentativa==0 else 400)
        medidas=medir(pagina,modelo,pagina.screenshot(),perfil['regioes'],perfil['recorte'])
        print('Fidelidade Web',nome,medidas)
        erros=desvios(medidas,perfil)
        if not erros:
            return
    raise AssertionError(('A fase se afastou do visor',erros))


def validar_fontes(pagina,nome,pasta):
    """Usa as saídas PNG do teste de retrato do Godot e do visor, incluindo as expressões."""
    perfil=PERFIS[nome]['jogo']
    for pose in PERFIS[nome]['expressoes']:
        modelo=(pasta/f'laboratorio-{pose}.png').read_bytes()
        jogo=(pasta/f'godot-{pose}.png').read_bytes()
        medidas=medir(pagina,modelo,jogo,perfil['regioes'])
        print('Godot',pose,medidas)
        assert not desvios(medidas,perfil),medidas


def validar_referencias(pagina):
    for nome,ficha in PERFIS.items():
        if 'jogo' not in ficha:
            continue
        perfil=ficha['jogo']
        modelo=(LAB/perfil['referencia']).read_bytes()
        atual=medir(pagina,modelo,(LAB/perfil['fase']).read_bytes(),perfil['regioes'],perfil['recorte'])
        assert not desvios(atual,perfil),atual
        if 'antes' in perfil:
            antiga=medir(pagina,modelo,(LAB/perfil['antes']).read_bytes(),perfil['regioes'],perfil['recorteAnterior'])
            print('Versão anterior',nome,antiga)
            assert desvios(antiga,perfil),'A captura conhecida com problemas deveria reprovar.'
        print('Referência da fase',nome,atual)
