"""Aplica gestos ao GLB do Blender. Preserva os vértices e os materiais da pose V9.1."""
from math import pi
import json

import numpy as np
from glb import GLB, PASTA, LAB


def curva(chaves, t):
    """Fases de 0 a 1. Aceleração e freio com tangente nula no repouso."""
    fases, valores = np.array([[0, 0], *chaves, [1, 0]]).T
    assert np.all(np.diff(fases) > 0)
    i = np.searchsorted(fases, t, side='right').clip(1, len(fases)-1)
    u = (t-fases[i-1])/(fases[i]-fases[i-1])
    return valores[i-1] + (valores[i]-valores[i-1])*u*u*(3-2*u)


def girar(q, x, y, z):
    """Rotações locais aplicadas sobre o quaternion de repouso, em ordem Y, X, Z."""
    xyz = np.broadcast_arrays(x, y, z)
    vetor = np.broadcast_to(np.array(q[:3]), xyz[0].shape+(3,))
    escalar = q[3]
    for eixo in (1, 0, 2):
        ang = xyz[eixo][:, None] / 2
        v, s = np.eye(3)[eixo]*np.sin(ang), np.cos(ang)
        vetor, escalar = (vetor*s + v*escalar + np.cross(vetor, v),
                          escalar*s - np.sum(vetor*v, axis=1, keepdims=True))
    return np.column_stack((vetor, escalar))


class Pasqualin(GLB):
    def no(self, nome):
        return next(i for i, item in enumerate(self.d['nodes']) if item['name'] == nome)

    def vetor(self, dados, tipo='SCALAR', indice=False):
        n = dict(SCALAR=1, VEC3=3, VEC4=4)[tipo]
        arr = np.asarray(dados, dtype='<u2' if indice else '<f4').reshape(-1, n)
        self.d['accessors'].append(dict(bufferView=self.incluir(arr.tobytes()), count=len(arr),
            type=tipo, componentType=5123 if indice else 5126, min=arr.min(0).tolist(), max=arr.max(0).tolist()))
        return len(self.d['accessors'])-1

    def ler(self, indice):
        a = self.d['accessors'][indice]
        b = self.d['bufferViews'][a['bufferView']]
        assert 'byteStride' not in b and 'sparse' not in a
        tipo = {5126:'<f4', 5123:'<u2', 5125:'<u4'}[a['componentType']]
        n = 3 if a['type']=='VEC3' else 1
        return np.frombuffer(self.bin, tipo, count=n*a['count'],
            offset=b.get('byteOffset',0)+a.get('byteOffset',0)).copy().reshape(-1,n)

    def preparar(self):
        for m in self.d['meshes']:
            if 'weights' in m:
                m['weights'] = [0.0]*len(m['weights'])
        self.cabeca = 'Cabeça  |  inclinar'
        self.cauda = 'Cauda  |  base'
        self.d['animations'] = []
        for nome in ['Malha Tronco', 'Rosto', 'Boca']:
            m = self.d['meshes'][self.d['nodes'][self.no(nome)]['mesh']]
            p = m['primitives'][0]
            pos = self.ler(p['attributes']['POSITION'])
            faces = self.ler(p['indices']).reshape(-1, 3)
            x,y,z = pos.T
            zero = x*0

            def normais(pontos):
                a,b,c = pontos[faces].transpose(1,0,2)
                norm = np.zeros_like(pos)
                np.add.at(norm, faces, np.cross(b-a,c-a)[:, None, :])
                return norm/np.maximum(1e-10, np.linalg.norm(norm, axis=1, keepdims=True))

            repouso = normais(pos)
            def alvo(chave, dx, dy, dz):
                delta = np.column_stack([dx,dy,dz])
                p.setdefault('targets',[]).append(dict(POSITION=self.vetor(delta,'VEC3'),
                    NORMAL=self.vetor(normais(pos+delta)-repouso,'VEC3')))
                m.setdefault('extras',{}).setdefault('targetNames',[]).append(chave)
                m.setdefault('weights',[]).append(0.0)

            if nome == 'Malha Tronco':
                # A planta, os dedos e os calcanhares não escorregam. A flexão
                # começa acima dos tornozelos, mesmo durante o bote.
                r = np.clip((y-.14)/.83,0,1)
                apoio = r*r*(3-2*r)
                peito = apoio*np.exp(-((z-.36)/1.04)**2)
                alvo('Inspirar', x*.055*peito, .057*peito, .029*peito)
                alvo('PesoD', .116*apoio, -.061*x*apoio, zero)
                alvo('PesoE', -.116*apoio, .061*x*apoio, zero)
                alvo('Impulso', zero, -.068*peito, .15*peito)
                alvo('Recuo', zero, .068*peito, -.15*peito)
                # O segundo material do mesmo objeto contém as garras. O glTF
                # exige o mesmo número de alvos mesmo numa superfície imóvel.
                for garra in m['primitives'][1:]:
                    coords = self.ler(garra['attributes']['POSITION'])
                    assert coords[:, 1].max() < .14
                    fixo = self.vetor(np.zeros_like(coords),'VEC3')
                    garra['targets'] = [dict(POSITION=fixo,NORMAL=fixo) for _ in p['targets']]
            elif nome=='Rosto':
                papo = np.exp(-(x/.48)**2-((y+.54)/.27)**2-((z-.77)/.46)**2)
                alvo('Papo', .09*x*papo, -.069*papo, .073*papo)
                # A mandíbula cede abaixo do sulco labial. A ponte permanece imóvel.
                queixo = np.clip((-y-.02)/.15,0,1)*np.clip((z-.21)/.75,0,1)*np.exp(-(x/.55)**2)
                alvo('Mandibula', zero, -.097*queixo, -.027*queixo)
            else:
                centro = np.exp(-(x/.36)**2)*np.clip((z-.53)/.52,0,1)
                # Abrir o sulco seguindo sua seção tubular em vez de separar a boca da pele.
                viz = np.abs(x[:,None]-x[None,:]) < .011
                meio = np.array([(y[linha].min()+y[linha].max())*.5 for linha in viz])
                alvo('Abertura', zero, centro*(-.041+.062*np.tanh((y-meio)*500)), .02*centro)
        self.lingua()

    def lingua(self):
        # Superfície fechada com haste fina e ponta arredondada na direção do bote.
        perfil = [(0,.002),(.018,.056),(.07,.058),(.18,.046),(.53,.036),
                  (.80,.035),(.87,.047),(.91,.079),(.95,.09),(.978,.071),(.995,.037),(1,.001)]
        vertices, normais, faces = [], [], []
        n = 16
        for i,(z,r) in enumerate(perfil):
            a,b = perfil[max(i-1,0)],perfil[min(i+1,len(perfil)-1)]
            inclinacao = (a[1]-b[1])/(1.59*(b[0]-a[0]))
            for j in range(n):
                c,s = np.cos(2*pi*j/n),np.sin(2*pi*j/n)
                vertices.append([r*c, r*s, 1.59*z])
                normal = np.array([c,s,inclinacao])
                normais.append(normal/np.linalg.norm(normal))
                if i:
                    k,h = i*n+j, i*n+(j+1)%n
                    faces.extend([[k-n,h-n,k],[h-n,h,k]])
        fim = n*(len(perfil)-1)
        for j in range(1,n-1):
            faces.extend([[0,j+1,j],[fim,fim+j,fim+j+1]])
        self.d['materials'].append(dict(name='Língua', pbrMetallicRoughness=dict(
            baseColorFactor=[.85,.088,.092,1], metallicFactor=0, roughnessFactor=.32)))
        self.d['meshes'].append(dict(name='Língua',primitives=[dict(
            attributes=dict(POSITION=self.vetor(vertices,'VEC3'), NORMAL=self.vetor(normais,'VEC3')),
            indices=self.vetor(faces, indice=True), material=len(self.d['materials'])-1)]))
        self.d['nodes'][self.no(self.cabeca)]['children'].append(len(self.d['nodes']))
        self.d['nodes'].append(dict(name='Lingua', mesh=len(self.d['meshes'])-1,
            translation=[-.013,-.115,1.153], rotation=[float(np.sin(-.15)),0,0,float(np.cos(-.15))],
            scale=[.001,.001,.001]))

    def animar(self, nome, gesto):
        clipe = dict(name=nome, channels=[], samplers=[])
        self.d['animations'].append(clipe)
        duracao = gesto['duracao']
        t = np.linspace(0,1,round(duracao*60)+1)
        tempos = self.vetor(t*duracao)
        def trilha(no, campo, dados):
            tipo = dict(rotation='VEC4',weights='SCALAR',translation='VEC3',scale='VEC3')[campo]
            clipe['channels'].append(dict(sampler=len(clipe['samplers']),target=dict(node=self.no(no),path=campo)))
            clipe['samplers'].append(dict(input=tempos, output=self.vetor(dados,tipo), interpolation='LINEAR'))

        def rodar(no, x, y, z):
            q = self.d['nodes'][self.no(no)].get('rotation',[0,0,0,1])
            trilha(no, 'rotation', girar(q,x,y,z))

        def mover(no, dx, dy, dz):
            trilha(no,'translation', self.d['nodes'][self.no(no)]['translation'] + np.column_stack([dx,dy,dz]))

        def canal(id):
            return curva(gesto['canais'].get(id,[]), t)

        ar, peso, impulso = map(canal,['respirar','peso','avancar'])
        feliz, atento, piscar = map(canal,['sorrir','curioso','piscar'])
        altura, virar, tilt = map(canal,['altura','virar','inclinar'])
        boca, ataque, cauda = map(canal,['abrir','lingua','cauda'])
        # Todos os pesos ficam em [0,1] para o mesmo resultado no Godot e no visor.
        ar = np.maximum(ar,0)
        trilha('Rosto','weights',np.column_stack([feliz,atento,np.clip(.3*ar+canal('papo'),0,1),boca]))
        trilha('Boca','weights',np.column_stack([feliz,boca]))
        for lado,alvo in [('E','esquerdo'), ('D','direito')]:
            rodar('Olhar_'+lado, -.174*altura, .32*canal(alvo), 0)
            for parte in ('superior','inferior'):
                inicio = (1.02*feliz if parte=='inferior' else 0)-2*atento
                fase = inicio*(1-piscar)+3*piscar
                pesos = np.maximum(0,1-np.abs(fase[:,None]-np.array([1,2,3,-1,-2])))
                trilha('Palpebra_'+parte+'_'+lado,'weights',pesos)
        trilha('Malha Tronco','weights',np.maximum(0,np.column_stack([ar,peso,-peso,impulso,-impulso])))
        mover(self.cabeca, .11*peso-.041*impulso, .046*ar-.045*impulso, .173*impulso+.01*ar)
        rodar(self.cabeca,-.128*altura-.043*impulso, .204*virar, .159*tilt-.046*peso)
        mover(self.cauda,.087*peso,.02*ar,t*0)
        rodar(self.cauda,.215*cauda, -.193*cauda, .098*cauda)
        raio = .001+.999*np.minimum(1,ataque*5)
        trilha('Lingua','scale',np.column_stack([raio,raio,.001+.999*ataque]))


if __name__ == '__main__':
    p = Pasqualin(LAB/'pasqualin/v9.1/Pasqualin.glb')
    p.preparar()
    for nome, gesto in json.loads((PASTA/'gestos.json').read_text()).items():
        p.animar(nome, gesto)
    p.salvar(LAB/'pasqualin/v10/Pasqualin.glb')
    print(len(p.d['animations']), 'clipes', len(p.bin), 'bytes de dados')
