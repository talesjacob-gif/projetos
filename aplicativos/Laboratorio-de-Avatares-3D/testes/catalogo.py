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
