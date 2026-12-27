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
