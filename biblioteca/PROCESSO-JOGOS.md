# Processo de produção de jogos

Obrigatório para qualquer IA. Quatro etapas, nesta ordem. No fim de cada uma, a IA mostra a ficha, para e espera a aprovação do Tales.

**Ficha de visualização:** cada etapa tem a sua, com a situação de cada parte (a fazer, fazendo, testando, pronto) e o link para testar.

**Partir do melhor que existe:** em cada parte, antes de criar, a IA [procura o que já se destaca](DIRECAO-CRIATIVA.md#padrão-do-estúdio-partir-do-melhor-que-existe), aproveita o que é livre e registra de onde veio. Nada começa do zero nem sai igual à média do mercado.

## 1. Planejamento inicial

Ficha: a [ficha de pedido](../.github/ISSUE_TEMPLATE/ficha-de-pedido.yml).

- **Nome** do jogo, provisório ou definitivo. É o título do pedido.
- **Três palavras** que definem a experiência.
- **Direção criativa:** a ideia central em uma frase, as referências e o que não pode parecer. A IA propõe três ideias e o Tales escolhe ([guia](DIRECAO-CRIATIVA.md#1-planejamento-inicial-escolher-a-ideia)).
- **Flow:** equilíbrio entre o que o jogo exige e o que o jogador sabe; em cada fase ou momento, o que ele já sabe e o que o jogo exige; difícil demais dá ansiedade, fácil demais dá tédio; objetivo claro e resposta imediata; cada fase reforça as três palavras.
- **História:** surge do jogo ou é contada; se contada, linear ou com escolhas (limitar os caminhos e fazê-los se reencontrar); quem é o personagem, onde está e o que quer.
- **Reprova se:** de 3 a 5 itens que fazem a entrega voltar.

**Passagem:** pedido aprovado pelo Tales abre a Pré-produção.

## 2. Pré-produção

Ficha: [pré-produção](fichas/pre-producao.md). Cada parte que muda vai para o [Painel](PAINEL.md), com o [material](PAINEL.md#material-para-o-tales-ver) para o Tales ver.

| Parte | O que fazer | Guia | Ferramenta |
| --- | --- | --- | --- |
| Mecânica principal | O que o jogador faz o tempo todo, com qual gesto, e o que acontece no acerto e no erro | [Programação](guias/05-programacao-e-desempenho.md) | ficha |
| Protótipo | Específico, rápido, barato, simples e descartável. O Tales testa pelo link | [Controles](guias/03-jogabilidade-e-controles.md) | Godot, com formas simples |
| Mecânicas e sistemas | Com o protótipo aprovado: espaço; objetos, atributos e estados; ações e reações; regras; habilidade; chance | [Programação](guias/05-programacao-e-desempenho.md#mecânicas-e-sistemas) | ficha |
| Direção de arte | [Três caminhos](DIRECAO-CRIATIVA.md#2-pré-produção-três-caminhos) para o Tales escolher um. Depois, a identidade visual do jogo, proposta já no protótipo (`arte.md`), e a [imagem do projeto](ARTE.md#imagem-do-projeto) | [Arte e fluidez](ARTE.md) | tela de amostra no Godot |
| Direção de áudio | Identidade sonora (`audio.md`) | [Áudio e animação](guias/04-audio-animacao-e-efeitos.md) | bibliotecas de sons livres e geradores por código |
| Demo | Um pedaço do jogo pronto (`demo.md`) | [Godot](GODOT.md) | exportação do Godot, com link para jogar |

**Passagem:** nome definitivo e protótipo e demo aprovados no iPhone abrem a Produção. O título do pedido é também o nome da pasta do projeto: se o nome mudar, a IA troca os dois antes da Produção, para nenhum link quebrar.

## 3. Produção

Ficha: [produção](fichas/producao.md). Cada parte que muda vai para o [Painel](PAINEL.md), com o [material](PAINEL.md#material-para-o-tales-ver) para o Tales ver. Antes de mostrar, a IA [compara a peça com o caminho escolhido](DIRECAO-CRIATIVA.md#3-produção-conferir-antes-de-mostrar).

| Parte | O que fazer | Guia | Ferramenta |
| --- | --- | --- | --- |
| Programação | Programar o que foi definido na Pré-produção | [Programação](guias/05-programacao-e-desempenho.md) | Godot |
| Personagens | Descrição e imagem de referência; testar no celular; até três rodadas de ajuste, depois muda a abordagem. A IA faz a base e o Tales o ajuste fino | [Personagens](guias/07-personagens.md) | 2D: Godot, com peças e ossos. 3D: Blender |
| Level design | Propósito de cada fase, pesquisa, formato, marcos, cada fase única, ajustar e testar. A IA monta, o Tales joga | [Mapa de ritmo](MANUAL.md#6-o-ritmo--conduzir-a-experiência) | editor de fases do Godot |
| Visual | Bonito não é o mesmo que bom; o estilo segue a experiência; desenhar antes | [Arte e fluidez](ARTE.md) | Godot, para luz e efeitos |
| Som | Responde às ações, avisa perigo, cria o clima, chama a atenção | [Áudio e animação](guias/04-audio-animacao-e-efeitos.md) | sons livres e código; ElevenLabs (pago) só em produção mais elaborada, com o ok do Tales |
| Interface | Menus, botões e informações na tela | [Arte e fluidez](ARTE.md) e [Controles](guias/03-jogabilidade-e-controles.md) | editor de interface do Godot |
| Fechamento | Versão Beta | [Qualidade](QUALIDADE.md) | Central, em Testar agora |

**Passagem:** Versão Beta aprovada no iPhone abre a Qualidade.

## 4. Qualidade

Ficha: [qualidade](fichas/qualidade.md). Guia: [Qualidade](QUALIDADE.md). Ferramenta: revisão por outra IA e teste no iPhone.

- Quem nunca jogou entende sozinho.
- Cada ação tem resposta, na tela e no som.
- Vitória e derrota ficam claras.
- A dificuldade cresce, mas dá para vencer.
- O jogo [continua fiel à direção criativa](DIRECAO-CRIATIVA.md#4-qualidade-continua-fiel).
- Teste no iPhone e revisão de outra IA, [registrada no Painel](QUALIDADE.md#registrar-a-revisão-no-painel).
- Conferir o **Reprova se**; se falhar, volta para a Produção.

**Passagem:** tudo conferido e aprovado no iPhone, jogo pronto. Publicação em loja só quando o pedido falar dela ([guia](guias/06-publicacao-e-comercializacao.md)).
