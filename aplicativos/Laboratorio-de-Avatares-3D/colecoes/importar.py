"""Importa somente modelos CC0 e suas licenças de seis checkouts fixos."""
import json
import re
import shutil
import subprocess
import sys
import unicodedata
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0,str(AQUI.parent/'movimentos'))
from glb import GLB

FONTES = {
 'fauna': ('Fauna brasileira','Kayquer','kayquer/kit-fauna-ameacada-lowpoly','0089a7014da7c9a1f2d2867328cc1aeb24c37145',450),
 'aventureiros': ('Aventureiros','Kay Lousberg','KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0','672074b73ba276876a19e8816ecdc5241817ab47',32),
 'masmorras': ('Masmorras','Kay Lousberg','KayKit-Game-Assets/KayKit-Dungeon-Remastered-1.0','b0ca9bd96a8072ab36a3a5464f00ed1e06a16d07',203),
 'esqueletos': ('Esqueletos','Kay Lousberg','KayKit-Game-Assets/KayKit-Character-Pack-Skeletons-1.0','15b62b9bad122f72926c10fb14d622c73819fa54',17),
 'moveis': ('Mobiliário','Kay Lousberg','KayKit-Game-Assets/KayKit-Furniture-Bits-1.0','96d5930a8dbdb363409bbc2d3341718b00e17c9c',53),
 'medieval': ('Mundo medieval','Kay Lousberg','KayKit-Game-Assets/KayKit-Medieval-Hexagon-Pack-1.0','84fa4e91af6a88989be7c99e0891cede11f2ca38',221),
}
CAPAS = {
 'fauna':['onca_pintada','arara_azul_de_lear','mico_leao_dourado','tartaruga_verde','anta','baleia_azul'],
 'aventureiros':['knight','mage','barbarian','rogue','rogue_hooded'],
 'esqueletos':['skeleton_warrior','skeleton_mage','skeleton_rogue','skeleton_minion'],
 'medieval':['building_castle_red','building_windmill_blue','building_tavern_green','building_tower_catapult_yellow'],
 'masmorras':['chest_gold','stairs_wood_decorated','torch_lit','wall_doorway','table_long_decorated_c'],
 'moveis':['armchair_pillows','bed_double_a','cabinet_medium_decorated','couch_pillows']
}
GRUPOS = dict(mamiferos='Mamíferos',aves='Aves',repteis='Répteis',anfibios='Anfíbios',peixes='Peixes',invertebrados='Invertebrados')


def ler(p):
    return json.loads(p.read_text(encoding='utf-8'))


def git(p,*args):
    return subprocess.check_output(['git','-C',str(p),*args],text=True).strip()


def local(pasta,uri):
    arq=(pasta/uri).resolve()
    assert arq.parent == pasta.resolve() and arq.is_file()
    return arq.read_bytes()


def copiar(origem,destino):
    if origem.suffix == '.glb':
        shutil.copyfile(origem,destino)
    else:
        g=GLB.__new__(GLB)
        g.d=ler(origem)
        assert len(g.d['buffers'])==1
        buffer=g.d['buffers'][0]
        g.bin=bytearray(local(origem.parent,buffer.pop('uri')))
        assert len(g.bin)==buffer['byteLength']
        for img in g.d['images']:
            png=local(origem.parent,img.pop('uri'))
            assert png.startswith(b'\x89PNG')
            img.update(mimeType='image/png',bufferView=g.incluir(png))
        g.salvar(destino)
    d=GLB(destino).d
    assert d['meshes'] and not any('uri' in i for i in d.get('images',[])+d['buffers'])
    return [clip['name'] for clip in d.get('animations',[])]


def grupo(col,id,clipes):
    if col in ('aventureiros','esqueletos'):
        return 'Personagens' if clipes else 'Equipamentos'
    if col=='moveis':
        return 'Decoração' if id.startswith(('book','lamp','picture','cactus','pillow','rug')) else 'Móveis'
    if col=='masmorras':
        if id.startswith(('floor','stairs')):return 'Pisos e escadas'
        if id.startswith(('wall','pillar','column','barrier')):return 'Paredes e colunas'
        return 'Objetos'
    if id.startswith(('building','wall','fence')):return 'Construções'
    if id.startswith(('hex','hill','mountain')):return 'Terrenos'
    return 'Objetos e natureza'


def importar(raiz,baixar):
    rotulos=ler(AQUI/'nomes.json')
    pacotes={}
    for col,(nome,autor,repo,sha,total) in FONTES.items():
        pasta=raiz/col
        url='https://github.com/'+repo
        if baixar and not pasta.exists():
            pasta.mkdir(parents=True)
            git(pasta,'init','-q')
            git(pasta,'fetch','--depth=1',url+'.git',sha)
            git(pasta,'checkout','-q','--detach',sha)
        assert git(pasta,'rev-parse','HEAD')==sha and not git(pasta,'status','--porcelain'),col
        saida=AQUI/col
        saida.mkdir(exist_ok=True)
        licenca=pasta/('LICENSE' if col=='fauna' else 'LICENSE.txt')
        assert 'CC0' in licenca.read_text()
        shutil.copyfile(licenca,saida/'LICENSE.txt')
        itens=[]
        if col=='fauna':
            animais=ler(pasta/'models/catalogo.json')
            fontes=sorted((pasta/'animated').rglob('*.glb'))
            assert len(fontes)==len(list((pasta/'models').rglob('*.glb')))==len(animais)
            (saida/'estaticos').mkdir(exist_ok=True)
        else:
            fontes=sorted([*pasta.rglob('*.glb'),*pasta.rglob('*.gltf')])
            # As outras peças OBJ são submalhas das cenas glTF, como a tampa do baú.
            assert len(list(pasta.rglob('*.obj'))) <= sum(len((GLB(p).d if p.suffix=='.glb' else ler(p))['meshes']) for p in fontes)
        for origem in fontes:
            id=origem.name.split('.')[0].lower()
            assert re.fullmatch('[a-z0-9_]+',id),id
            arq=saida/(id+'.glb')
            clipes=copiar(origem,arq)
            item=dict(id=id,kb=round(arq.stat().st_size/1024),clipes=len(clipes))
            if col=='fauna':
                especie=animais[origem.parent.name+'/'+id]
                item.update(nome=especie['nome'],tipo=GRUPOS[origem.parent.name],especie=especie['especie'],gesto=clipes[1])
                assert not copiar(pasta/'models'/origem.parent.name/origem.name,saida/'estaticos'/arq.name)
            else:
                item.update(nome=rotulos[col][id],tipo=grupo(col,id,clipes))
            itens.append(item)
        assert len({i['id'] for i in itens})==len(itens)==total
        capas=CAPAS[col]
        itens.sort(key=lambda i:(capas.index(i['id']) if i['id'] in capas else 99,unicodedata.normalize('NFKD',i['nome'])))
        assert itens[0]['id']==capas[0]
        print(nome,len(itens),sum(i['clipes']for i in itens),'clipes')
        pacotes[col]=dict(nome=nome,autor=autor,origem=url+'/tree/'+sha,itens=itens)
    (AQUI/'catalogo.json').write_text(json.dumps(pacotes,ensure_ascii=False,separators=(',',':'))+'\n')


if __name__=='__main__':
    importar(Path(sys.argv[1]),'--baixar' in sys.argv)
