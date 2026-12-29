// Os 11 setores: do que cuidam, quem avisam e o que já podem abrir.
const BIB = 'biblioteca/'
export const REPO = 'talesjacob-gif/projetos'
export const GITHUB = 'https://github.com/' + REPO
export const PAGES = 'https://talesjacob-gif.github.io/projetos/'

export const SETORES = {
  planejamento: {
    nome: 'Planejamento', cuida: 'Ideia, público, escopo e meta da primeira versão',
    ficha: ['Pilares', 'Objetivo do pedido'], afeta: ['gamedesign'],
    comecar: 'Escreva a ideia em uma frase e o que a primeira versão precisa permitir fazer.',
    caderno: [['Manual de criação', BIB + 'MANUAL.md']],
    ferramentas: [['Banco de ideias', GITHUB + '/tree/main/ideias'], ['Ficha de pedido', GITHUB + '/issues/new?template=ficha-de-pedido.yml']],
    breve: ['Organizador de projetos'],
  },
  gamedesign: {
    nome: 'Game Design', cuida: 'Regras, mecânicas, desafio e progresso', app: 'Funções e regras de uso',
    ficha: ['Jogabilidade e controles'], afeta: ['programacao', 'cenarios', 'personagens', 'testes'],
    comecar: 'Descreva a ação principal, o que dificulta e como a pessoa sabe que conseguiu.',
    caderno: [['Criação e diversão', BIB + 'guias/01-criacao-e-diversao.md']], ferramentas: [], breve: ['Simulador de mecânicas'],
  },
  programacao: {
    nome: 'Programação', cuida: 'Comportamentos, comandos e integração',
    ficha: [], afeta: ['interface', 'testes', 'distribuicao'],
    comecar: 'Comece pela ação principal funcionando com formas simples.',
    caderno: [['Guia do Godot', BIB + 'GODOT.md'], ['Programação e desempenho', BIB + 'guias/05-programacao-e-desempenho.md']],
    ferramentas: [['Exportações do Godot', GITHUB + '/actions/workflows/gerar-jogo-godot.yml']], breve: ['Inspetor de funções por versão'],
  },
  arte: {
    nome: 'Direção de Arte', curto: 'Dir. de Arte', cuida: 'Paleta, estilo, referências e ícone',
    ficha: ['Como o jogo deve parecer', 'Imagens da ideia'], afeta: ['personagens', 'cenarios', 'interface'],
    comecar: 'Junte três referências e defina o clima, as cores e o símbolo do ícone.',
    caderno: [['Arte e fluidez', BIB + 'ARTE.md'], ['Identidade visual', BIB + 'IDENTIDADE.md']], ferramentas: [], breve: ['Editor de identidade visual'],
  },
  personagens: {
    nome: 'Personagens', cuida: 'Modelos, aparência, movimentos e animações', app: 'Modelos 3D, se houver',
    ficha: ['Personagens'], afeta: ['programacao', 'testes'],
    comecar: 'Diga quem é, como parece e como se mexe quando está parado.',
    caderno: [['Guia do Blender', BIB + 'BLENDER.md'], ['Referências', BIB + 'REFERENCIAS.md']],
    ferramentas: [['Estúdio de Personagens · 2D', PAGES + 'ferramentas/estudio-personagens/']], lab3d: true, breve: ['Linha do tempo de animações'],
  },
  cenarios: {
    nome: 'Cenários', cuida: 'Mapa, objetos, obstáculos e fases', app: 'Ambientes, se houver',
    ficha: ['Cenários'], afeta: ['gamedesign', 'testes'],
    comecar: 'Desenhe o primeiro lugar com começo, obstáculo e chegada.',
    caderno: [['Narrativa e arte', BIB + 'guias/02-narrativa-e-arte.md'], ['Guia do Blender', BIB + 'BLENDER.md']], ferramentas: [], breve: ['Editor de mapas'],
  },
  narrativa: {
    nome: 'Narrativa', cuida: 'Premissa, diálogos e acontecimentos', app: 'Textos e conteúdo',
    ficha: ['História'], afeta: ['audio', 'interface'],
    comecar: 'Conte em três frases: quem é, o que quer e o que muda no fim.',
    caderno: [['Narrativa e arte', BIB + 'guias/02-narrativa-e-arte.md']], ferramentas: [], breve: ['Editor de diálogos'],
  },
  audio: {
    nome: 'Áudio', cuida: 'Efeitos, música e eventos sonoros', app: 'Sons, se houver',
    ficha: ['Sons e música'], afeta: ['testes'],
    comecar: 'Liste os três momentos que precisam de som e o clima de cada um.',
    caderno: [['Áudio, animação e efeitos', BIB + 'guias/04-audio-animacao-e-efeitos.md']], ferramentas: [], breve: ['Mesa de som'],
  },
  interface: {
    nome: 'Interface e Experiência', curto: 'Interface', cuida: 'Telas, comandos, indicadores e retorno visual',
    ficha: ['Jogabilidade e controles'], afeta: ['programacao', 'testes'],
    comecar: 'Liste o que precisa aparecer na tela e o que fica ao alcance do polegar.',
    caderno: [['Jogabilidade e controles', BIB + 'guias/03-jogabilidade-e-controles.md'], ['Guia Apple', BIB + 'APPLE-DEVELOPER.md']], ferramentas: [], breve: ['Editor de telas'],
  },
  testes: {
    nome: 'Testes e Qualidade', curto: 'Testes', cuida: 'Versão de teste, problemas e pedidos de revisão',
    ficha: ['Reprova se'], afeta: ['programacao'],
    comecar: 'Escreva de três a cinco coisas que, se acontecerem, reprovam a entrega.',
    caderno: [['Qualidade', BIB + 'QUALIDADE.md']], ferramentas: [], breve: ['Diagnóstico por trecho'],
  },
  distribuicao: {
    nome: 'Distribuição', cuida: 'Versão integrada, entrega e histórico',
    ficha: ['Entrega esperada'], afeta: ['testes'],
    comecar: 'Defina onde a primeira versão vai abrir e quem vai testar.',
    caderno: [['Vitrine', 'VITRINE.md'], ['Publicação', BIB + 'guias/06-publicacao-e-comercializacao.md']],
    ferramentas: [['Vitrine pública', PAGES]], breve: ['Gerenciador de versões'],
  },
}
export const ORDEM = Object.keys(SETORES)
// Posição das salas na planta, da esquerda para a direita e de cima para baixo.
export const PLANTA = [
  'planejamento', 'gamedesign', 'narrativa', 'arte', 'personagens', 'cenarios',
  'audio', 'mesa', 'programacao', 'testes', 'distribuicao', 'interface',
]
// Categorias maiores. Servem só para organizar: nenhuma espera a outra.
export const GRUPOS = {
  'ideia-e-regras': { nome: 'Ideia e regras', curto: 'Ideia', cor: '#6b5aa0', setores: ['planejamento', 'gamedesign', 'narrativa'] },
  'arte-e-som': { nome: 'Arte e som', curto: 'Arte', cor: '#b35a41', setores: ['arte', 'personagens', 'cenarios', 'audio'] },
  construcao: { nome: 'Construção', curto: 'Construção', cor: '#3b6f96', setores: ['programacao', 'interface'] },
  'teste-e-entrega': { nome: 'Teste e entrega', curto: 'Entrega', cor: '#667a35', setores: ['testes', 'distribuicao'] },
}
export const grupoDe = (s) => Object.keys(GRUPOS).find((k) => GRUPOS[k].setores.includes(s))

const IMAGEM = /\.(png|jpe?g|webp|svg|gif)$/i, SOM = /\.(mp3|ogg|wav|m4a)$/i, MODELO = /\.(glb|gltf)$/i, TEXTO = /\.(md|txt|pdf)$/i
export const tipo = (p) => (IMAGEM.test(p) ? 'imagem' : SOM.test(p) ? 'som' : MODELO.test(p) ? 'modelo' : TEXTO.test(p) ? 'texto' : 'codigo')

const IGNORAR = /(^|\/)(bibliotecas|addons|node_modules)\/|(\.import|\.uid|\.gitignore|\.gitattributes|LICENSE[^/]*|OFL\.txt|\.keep|\.worklet\.js)$/i
// A primeira regra que combina decide o setor. O caminho chega sem a pasta do projeto.
const REGRAS = [
  ['testes', /(^|\/)(testes?|provas|validacao|qualidade)(\/|[-_.])|(^|\/)(percurso|retrato)\.gd$/i],
  ['distribuicao', /(^|\/)(index\.[^/]+|vitrine\.json|export_presets\.cfg|[^/]*manifest[^/]*|sw\.js|service-worker\.js)$/i],
  ['audio', SOM], ['audio', /(^|\/)(sons?|audio|musica|gerar_sons)\.(gd|js|py)$/i],
  ['gamedesign', /(^|\/)docs?\/design|(^|\/)[^/]*(regras|fases?|niveis|nivel|dificuldade|capitulo|pedido|magias?|inimig)[^/]*\.(gd|js|json)$/i],
  ['narrativa', /\.ink$|(^|\/)[^/]*(balao|dialog|falas|historia|roteiro|fichas)[^/]*\.(gd|js|json|md|py)$|origem-rpg/i],
  ['planejamento', /\.(md|txt|pdf)$/i],
  ['interface', /(^|\/)(simbolos|fontes?|ui|hud)\/|(^|\/)[^/]*(tela|botao|botoes|menu|hud|estilo|styles|icones|interface)[^/]*\.(gd|js|css|tscn)$|\.(css|ttf|woff2)$/i],
  ['personagens', /(^|\/)(pecas|personagens?|modelos(-3d)?|movimentos|colecoes|acervo|pasqualin|rig)\/|\.(glb|gltf|blend)$|(^|\/)[^/]*(personagem|pasqualin|pinguim|filhote|mosca|chave)[^/]*$/i],
  ['cenarios', /(^|\/)(cenas?|mapas?|cenarios?)\/|(^|\/)[^/]*(sala|cenario|mapa|jardim|mesa|porta|clareira|escuridao|poeira|terra|fundo|torre)[^/]*$/i],
  ['arte', /(^|\/)(arte|icone|icons?|capas?)\/|(^|\/)(capa|icone|icon|logo|referencia)[^/]*$/i],
  ['cenarios', IMAGEM],
  ['programacao', /./],
]
export function setorDoArquivo(rel) {
  if (IGNORAR.test(rel)) return null
  return REGRAS.find(([, r]) => r.test(rel))[0]
}
