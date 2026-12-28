"""Execute com Python 3 no checkout completo do Estúdio."""
from pathlib import Path
import json
import re

lab = Path(__file__).resolve().parents[1]
raiz = lab.parents[1]
dados = json.loads((lab/'catalogo.json').read_text(encoding='utf-8'))
ids = {i['id'] for i in dados}
assert len(ids) == len(dados)
editor = raiz/'ferramentas/estudio-personagens/personagens'
assert editor.is_dir()
assert {p.name.split('.')[0] for p in editor.glob('*.projeto.json')} <= ids
for i in dados:
    assert re.fullmatch('[a-z0-9-]+',i['id'])
    assert (raiz/i['fonte']).exists(), i
    assert re.fullmatch(r'acervo/[a-z0-9-]+[.](svg|webp|png|jpg)',i['imagem'])
    assert (lab/i['imagem']).is_file(), i
    assert 'quadro' not in i or i['quadro'] in range(6)
assert (lab/'acervo/pinguim.glb').read_bytes()[:4] == b'glTF'
print(len(ids),'fichas com imagens e fontes locais')

from hashlib import sha256
perfis=json.loads((lab/'personagens.json').read_text())
assert set(perfis)=={i['id'] for i in dados if i['tipo']=='3D'}
for nome,perfil in perfis.items():
    for campo in ('arte','render','anterior','blender','argila','modelo'):
        if campo in perfil:
            assert (lab/perfil[campo]).is_file(), (nome,campo)
for chave,resumo in {
    'modelo':'f6d89aa59ac1b4c848c8b12be3169c9af1760e6a424eaf3e9ae435736d7f05cd',
    'blender':'806550688f6979cbf251528636f63ef3c243547f50103721367f872b95004fb0',
}.items():
    assert sha256((lab/perfis['pasqualin'][chave]).read_bytes()).hexdigest()==resumo
print('Pasqualin final preservado em Blender e GLB')

# Os GLBs da galeria precisam funcionar mesmo fora do diretório de origem.
from struct import unpack_from
pasta = lab/'colecoes'
pacotes = json.loads((pasta/'catalogo.json').read_text())
totais = {'fauna':450,'aventureiros':32,'masmorras':203,'esqueletos':17,'moveis':53,'medieval':221}
assert {k:len(p['itens']) for k,p in pacotes.items()} == totais

def validar_glb(arq,clipes):
    dados=arq.read_bytes()
    cabecalho,versao,total,tamanho,tipo=unpack_from('<4sIII4s',dados)
    assert (cabecalho,versao,total,tipo)==(b'glTF',2,len(dados),b'JSON'),arq
    doc=json.loads(dados[20:20+tamanho])
    assert doc['meshes'] and len(doc.get('animations',[]))==clipes,arq
    assert all('uri' not in i for i in doc.get('images',[])+doc['buffers']),arq

animados=0
for chave,pacote in pacotes.items():
    destino=pasta/chave
    assert 'CC0' in (destino/'LICENSE.txt').read_text()
    assert re.fullmatch(r'https://github.com/[^/]+/[^/]+/tree/[a-f0-9]{40}',pacote['origem'])
    assert len({i['id'] for i in pacote['itens']})==totais[chave]
    for i in pacote['itens']:
        assert i['nome'] and i['tipo'] and re.fullmatch('[a-z0-9_]+',i['id'])
        nome=i['id']+'.glb'
        validar_glb(destino/nome,i['clipes'])
        animados+=int(i['clipes']>0)
        foto=(destino/'previas'/(i['id']+'.webp')).read_bytes()
        assert foto[8:12]==b'WEBP' and len(foto)>100,i
        if chave=='fauna':
            assert i['clipes']==2
            validar_glb(destino/'estaticos'/nome,0)
assert animados==459
print('Seis coleções CC0, 976 modelos com miniaturas, 459 animados e 450 alternativas estáticas')
