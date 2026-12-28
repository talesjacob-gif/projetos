import { git, site } from './catalogo.js'

export const rooms = [
  [
    'plano',
    'Planejamento',
    'Banco de Ideias',
    'Lightbulb',
    'Produção',
    'Público, objetivo e escopo',
    'Descreva o que deve ser possível fazer na primeira versão.',
    'MANUAL.md',
  ],
  [
    'regras',
    'Game Design',
    'Simulador de mecânicas',
    'Gamepad2',
    'Design de jogo',
    'Regras e funções',
    'Escolha uma ação e diga como reconhecer um bom resultado.',
    'guias/01-criacao-e-diversao.md',
    true,
  ],
  [
    'codigo',
    'Programação',
    'Claude e Godot',
    'Code',
    'Engenharia',
    'Implementação',
    'Registre os comandos, as respostas e os limites técnicos.',
    'guias/05-programacao-e-desempenho.md',
  ],
  [
    'arte',
    'Direção de Arte',
    'Propostas visuais',
    'Palette',
    'Direção de arte',
    'Identidade e referências',
    'Separe uma referência de luz, uma paleta e uma silhueta para o ícone.',
    'ARTE.md',
  ],
  [
    'elenco',
    'Personagens',
    'Estúdio de Personagens',
    'Box',
    'Design de personagens',
    'Modelos e movimentos',
    'Escolha o modelo ou defina a primeira pose.',
    'BLENDER.md',
  ],
  [
    'mundo',
    'Cenários',
    'Editor de mapas',
    'Map',
    'Design de ambientes',
    'Ambientes e percursos',
    'Defina a primeira área e o que o jogador deve enxergar.',
    'guias/02-narrativa-e-arte.md',
    true,
  ],
  [
    'texto',
    'Narrativa',
    'Editor de diálogos',
    'MessageCircle',
    'Roteiro',
    'História e textos',
    'Escreva a primeira mensagem que a pessoa verá.',
    'guias/02-narrativa-e-arte.md',
    true,
  ],
  ['mesa', 'Mesa do projeto', 'Biblioteca', 'Armchair', 'Direção', 'Versão integrada', '', 'MANUAL.md'],
  [
    'som',
    'Áudio',
    'Mesa de som',
    'Headphones',
    'Design de som',
    'Sons e eventos',
    'Escolha uma interação que precisa de retorno sonoro.',
    'guias/04-audio-animacao-e-efeitos.md',
    true,
  ],
  [
    'tela',
    'Interface',
    'Editor de telas',
    'Smartphone',
    'Experiência de uso',
    'Telas e comandos',
    'Registre o gesto mais importante da tela.',
    'guias/03-jogabilidade-e-controles.md',
    true,
  ],
  [
    'teste',
    'Testes',
    'Prévias jogáveis',
    'FlaskConical',
    'Qualidade',
    'Roteiro de verificação',
    'Defina um gesto, o resultado esperado e como repetir.',
    'QUALIDADE.md',
  ],
  [
    'entrega',
    'Distribuição',
    'Vitrine',
    'PackageOpen',
    'Publicação',
    'Entregas e versões',
    'Anote a plataforma de destino e o que ainda impede a entrega.',
    'guias/06-publicacao-e-comercializacao.md',
  ],
].map(([id, name, tool, icon, role, subtitle, start, guide, soon], i) => ({
  id,
  name,
  tool,
  icon,
  role,
  subtitle,
  start,
  guide,
  soon,
  i,
}))
export const byKey = Object.fromEntries(rooms.map((r) => [r.id, r]))
export const sectors = rooms.filter((r) => r.id !== 'mesa')

// Resumos editoriais vinculados ao código e aos materiais das versões conferidas.
// Campos: título, conteúdo, imagem, arquivo no projeto, áudio de demonstração.
const pieces = {
  86: {
    elenco: [
      'Pasqualin · Camaleão 2D',
      'Os pés ficam apoiados no chão. Olhos, cauda e boca reagem ao toque. Experimente fazer carinho na testa, cócegas na barriga e chamar a atenção pela cauda.',
      '86',
      'godot/casa.gd',
    ],
    som: [
      'Resmungar',
      'Três toques seguidos provocam o resmungo. O primeiro toque habilita o áudio.',
      '86',
      'godot/sfx/resmungo.wav',
      'resmungo',
    ],
    mundo: [
      'Casa e jardim',
      'A mosquinha aparece no cenário. Arraste fora do corpo para conduzir o olhar.',
      '86',
      'godot/jardim.gdshader',
    ],
    tela: [
      'Toque e inclinação',
      'Toque na espiral da cauda e observe a reação. Experimente um carinho mais demorado na testa.',
      '86',
      'README.md',
    ],
    teste: [
      'Roteiro de reações',
      'Compare um toque breve com três toques consecutivos. Observe a resposta do rosto e ouça o resmungo.',
      '86',
      'README.md',
    ],
  },
  150: {
    elenco: [
      'Pasqualin · Modelo 3D V9.1',
      'O jogo usa o modelo final da versão 9.1. O olhar acompanha a mosquinha e a língua parte da posição da boca.',
      'v91',
      'godot/modelos/pasqualin.glb',
    ],
    som: [
      'Captura da mosca',
      'O jogo reaproveita o efeito da captura do camaleão original.',
      null,
      'README.md',
      'captura',
    ],
    tela: [
      'Cinco capturas',
      'A primeira captura inicia os 30 segundos. A mosquinha acelera depois de cada acerto.',
      'caca',
      'README.md',
    ],
    teste: [
      'Uma fase de teste',
      'Toque na mosquinha dourada. Verifique a pausa à direita e a retomada ao voltar de outro aplicativo.',
      'caca',
      'PROTOTIPO.md',
    ],
  },
  99: {
    plano: [
      'Três portas, doze desafios',
      'Cada grupo de quatro fases libera uma chave e abre uma porta. O jogador pode experimentar sem relógio nem limite de tentativas.',
      'chaves',
      'README.md',
    ],
    regras: [
      'O aro dourado sai por último',
      'Gire cada aro até a abertura alcançar o ponto luminoso. Enquanto outro aro estiver preso, a ponta dourada para no olhal. O encaixe pode completar os últimos 8° após um giro de pelo menos 2°.',
      'no',
      'godot/geometria.gd',
    ],
    codigo: [
      'Do toque ao encaixe',
      'O controlador acompanha a curva do dedo, calcula o embalo e verifica o nó. A ajuda de encaixe leva 0,10 s. O teste de gestos reproduz o movimento em ritmos diferentes.',
      'lateral',
      'godot/jogo.gd',
    ],
    arte: [
      'Metal sobre madeira',
      'O veio da mesa contrasta com o metal colorido. O dourado distingue o último aro. O reflexo marca o cruzamento que pode ser solto.',
      'mesa',
      'godot/metal.gdshader',
    ],
    elenco: [
      'O elenco são as peças',
      'O projeto dispensa personagens humanos. Os aros, o olhal e a chave têm volume, pontos de contato e movimentos próprios. A chave é um modelo GLB.',
      'chaves',
      'godot/modelos/chave.glb',
    ],
    mundo: [
      'Da bancada ao jardim',
      'A mesa apoia os nós de metal. Uma chave abre uma porta a cada quatro fases. A última leva ao jardim, onde é possível iniciar outra partida.',
      'jardim',
      'godot/jardim.jpg',
    ],
    texto: [
      'O segredo do chaveiro',
      'Um chaveiro antigo guardava cada chave em um nó. O jogador descobre a ordem dos aros pela mão, pelos reflexos e pelo que acontece ao girar.',
      'fim',
      'README.md',
    ],
    som: [
      'O som de liberar um aro',
      'A saída do aro dispara o segundo efeito. A altura sobe conforme as peças são soltas. Uma batida mais grave sinaliza o dourado preso no olhal.',
      null,
      'godot/jogo.gd',
      'anel',
    ],
    tela: [
      'Giro com um dedo',
      'Arraste acompanhando a curva. Na primeira fase, a mão reaparece após três segundos de inatividade. A pista geral volta aos trinta segundos.',
      'no',
      'godot/tela.gd',
    ],
    teste: [
      'Primeiro nó e último aro',
      'Solte o primeiro aro. Inverta o giro perto do encaixe e observe se a ajuda responde à intenção. Verifique também se o dourado continua bloqueado até ficar sozinho.',
      'fim',
      'godot/teste_gesto.gd',
    ],
    entrega: [
      'Jogo publicado no navegador',
      'A fase fica salva no aparelho. Confira a abertura depois de fechar a aba e a recuperação do progresso até o jardim.',
      'chaves',
      'README.md',
    ],
  },
  127: {
    plano: [
      'O despertar',
      'O protótipo acompanha o despertar até a primeira resposta de outra presença. A missão é acender quatro luzes. Cooperação e finais ficam para depois.',
      null,
      'PROTOTIPO.md',
    ],
    regras: [
      'Quatro luzes, quatro descobertas',
      'Cada luz muda a maneira de ler a sala. Depois de três tentativas, aparece uma pista. São até três níveis de ajuda para cada luz.',
      null,
      'godot/regras.gd',
    ],
    codigo: [
      'Um quebra-cabeça que lembra',
      'As regras ficam separadas da cena. A partida é salva localmente. Os testes percorrem as combinações da mesa e conferem as respostas possíveis.',
      null,
      'godot/teste_regras.gd',
    ],
    arte: [
      'Recortes de luz',
      'O cenário é desenhado em código. A escuridão limita o campo visível. A linguagem de formas simples e a fonte VT323 distinguem a sala dos registros.',
      null,
      'godot/escuridao.gdshader',
    ],
    elenco: [
      'Uma presença na sala',
      'O protagonista desperta sozinho e tenta entender a própria missão. O desenho e os movimentos estão no script do personagem.',
      null,
      'godot/personagem.gd',
    ],
    mundo: [
      'A sala inicial',
      'A luminária, o papel, as peças e a impressora são parte da investigação. A imagem do percurso de referência revela soluções. Abra apenas depois de jogar.',
      'percurso',
      'godot/sala.gd',
    ],
    texto: [
      '“Onde estou?”',
      'A primeira pergunta nasce no escuro. Os pensamentos do protagonista e as respostas do ambiente conduzem a descoberta sem entregar o enigma.',
      null,
      'godot/balao.gd',
    ],
    som: [
      'Ouça o encaixe',
      'A entrada da peça na moldura e o giro têm respostas distintas. O efeito abaixo é o som de encaixe do protótipo de referência.',
      null,
      'godot/sons.gd',
      'encaixe',
    ],
    tela: [
      'Lâmpada e objetos',
      'Toque para começar no escuro. Mantenha a lâmpada pressionada por cerca de três segundos para reiniciar. Os objetos funcionam como controles da própria sala.',
      null,
      'README.md',
    ],
    teste: [
      'A terceira luz',
      'Complete a primeira metade, tente uma peça incorreta e observe o que continua aceso. Confira se o objeto na mão deixa os encaixes visíveis.',
      'percurso',
      'godot/teste_percurso.gd',
    ],
    entrega: [
      'Do despertar à resposta',
      'A primeira experiência termina num movimento de câmera. A prévia de teste e a versão da pasta principal podem ter códigos de exportação diferentes.',
      null,
      'PROTOTIPO.md',
    ],
  },
  145: {
    plano: [
      'Uma consulta em 3D',
      'A meta é localizar uma estrutura, entender sua função e conferir a fonte no celular. O protótipo já registra 81 fichas e 95 fontes.',
      null,
      'PROTOTIPO.md',
    ],
    regras: [
      'Explorar sem perder a referência',
      'Um toque seleciona a estrutura. Isolar esconde as demais. Fechar a ficha recupera o ponto de vista. Um novo toque na aba restaura o enquadramento.',
      null,
      'README.md',
    ],
    codigo: [
      'Orientação e zoom',
      'O sensor de inclinação orienta a cena inicial. Os módulos de zoom contínuo permitem passar da célula ao detalhe sem trocar de tela.',
      null,
      'src/zoom.js',
    ],
    arte: [
      'Camadas sobre fundo preto',
      'A cor separa tecidos, estruturas e componentes celulares. Os modelos do Human Reference Atlas e do BodyParts3D foram preparados para inspeção móvel.',
      null,
      'LICENCAS.md',
    ],
    elenco: [
      'Modelos anatômicos',
      'O modelo feminino reúne 27 peças e o masculino, 20. O acervo também inclui os gametas e suas estruturas internas. Os modelos carregam no próprio Atlas.',
      null,
      'modelos',
    ],
    mundo: [
      'Do órgão à célula',
      'Oito etapas ligam fecundação e implantação. No ambiente microscópico, a nave percorre as células com aceleração, freio e mudança de altura.',
      null,
      'src/viagem.js',
    ],
    texto: [
      'Ficha • Fundo do útero',
      'Fundus uteri. Parte do útero acima da entrada das tubas. A ficha reúne função, vascularização, inervação, correlação clínica e fontes.',
      null,
      'dados/fichas.json',
    ],
    som: [
      'Propulsores da nave',
      'O motor usa ruído filtrado. O grave acompanha o controle principal e o sopro acompanha os jatos laterais. Ouça uma aceleração curta.',
      null,
      'src/som.js',
      'propulsor',
    ],
    tela: [
      'Girar, aproximar, selecionar',
      'Arraste com um dedo para girar. Dois dedos controlam o zoom. Toque para abrir a ficha. A lupa aceita português, latim e inglês.',
      null,
      'index.html',
    ],
    teste: [
      'Conhecer uma estrutura',
      'Busque “ovário”, toque na estrutura, isole e abra a ficha. Feche e confira o enquadramento. No celular, verifique a orientação da tela inicial.',
      null,
      'PROTOTIPO.md',
    ],
    entrega: [
      'Protótipo na Vitrine',
      'O Atlas está disponível para experimentar. A conferência no iPhone permanece separada da publicação da versão de teste.',
      null,
      'README.md',
    ],
  },
}
const change = {
  125: {
    regras: 'O novo limiar separa um pequeno recuo da intenção de inverter o giro.',
    codigo:
      'O controlador acumula os recuos até 0,65°. O cache de instalação inclui motor, pacote e recursos iniciais.',
    tela: 'Um recuo de 0,25° preserva a ajuda e o embalo. Cinco passos de 0,2° invertem a intenção.',
    teste:
      'Compare um recuo de 0,25° com cinco de 0,2°. O limiar de 0,65° é provisório até o teste no aparelho.',
    entrega: 'A instalação offline mudou. Conferir a abertura sem rede na exportação dessa revisão.',
  },
  136: {
    regras: 'Um erro na segunda figura preserva a metade já acesa.',
    tela: 'A moldura indica o tamanho pelo número de voltas. A peça mantém o tamanho ao encaixar.',
    codigo: 'O estado da primeira figura permanece durante os erros da segunda.',
    arte: 'O contorno dos objetos interativos aumenta após cinco segundos sem ação.',
    texto: 'A fresta saiu dos dois capítulos e das falas. “Registros” aparece no papel aberto.',
    som: 'A impressora recebeu um som diferente do papel.',
    teste: 'A primeira metade deve continuar acesa depois de um erro na segunda.',
  },
}
export function material(p, key, pr) {
  const r = byKey[key],
    rec = pieces[p.id]?.[key]
  const summary = p.source[key]
  const na =
    (!rec &&
      /^(não (tem|há|se aplica)|nenhum|sem (som|personage))/i.test(summary || '') &&
      summary.length < 100) ||
    ([135, 82, 57, 132, 152].includes(p.id) && ['elenco', 'mundo'].includes(key) && !summary)
  const basic =
    key === 'arte' && p.cover
      ? 'Capa atual de ' + p.name + '. Toque na miniatura para ampliar.'
      : key === 'codigo' && p.dir
        ? 'Pasta do projeto • ' + p.dir
        : key === 'entrega' && p.path != null
          ? 'Versão disponível para abrir no navegador.'
          : key === 'teste' && p.demo
            ? 'Há uma prévia jogável associada ao pedido.'
            : ''
  const [title, body, img, path, sound] = rec || [
    r.subtitle,
    na ? 'Não se aplica a este projeto.' : summary || basic,
  ]
  const review = pr?.affected.includes(key) && !na
  const delta = review ? change[pr.n]?.[key] || pr.note || pr.title : ''
  return {
    title,
    body,
    img: img ? 'materiais/' + img + '.webp' : key === 'arte' ? p.cover : '',
    sound,
    path,
    na,
    review,
    delta,
    summary,
  }
}
export const editor = site + 'ferramentas/estudio-personagens/'
export const lab =
  'https://rawcdn.githack.com/talesjacob-gif/projetos/aa7465d3dd35caefd61daf016f3334d9702c323e/aplicativos/Laboratorio-de-Avatares-3D/colecoes.html'
export const guideUrl = (f) => git + '/blob/main/biblioteca/' + f
