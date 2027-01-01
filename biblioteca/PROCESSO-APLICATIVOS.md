# Processo de produção de aplicativos

Obrigatório para qualquer IA, na categoria Aplicativos. Quatro etapas, nesta ordem. No fim de cada uma, a IA mostra a ficha, para e espera a aprovação do Tales. A tecnologia é a definida na ficha.

**Ficha de visualização:** cada etapa tem a sua, com a situação de cada parte (a fazer, fazendo, testando, pronto) e o link ou passo de teste.

**Partir do melhor que existe:** em cada parte, antes de criar, a IA [procura o que já se destaca](DIRECAO-CRIATIVA.md#padrão-do-estúdio-partir-do-melhor-que-existe), aproveita o que é livre e registra de onde veio. Nada começa do zero nem sai igual à média do mercado.

## 1. Planejamento inicial

Ficha: a [ficha de pedido](../.github/ISSUE_TEMPLATE/ficha-de-pedido.yml), categoria Aplicativos.

- **Nome** do aplicativo, provisório ou definitivo. É o título do pedido.
- **Três palavras** que definem a experiência.
- **Direção criativa:** a ideia central em uma frase, as referências e o que não pode parecer. A IA propõe três ideias e o Tales escolhe ([guia](DIRECAO-CRIATIVA.md#1-planejamento-inicial-escolher-a-ideia)).
- **Usuário e problema:** quem vai usar, o que precisa resolver e como resolve hoje.
- **Fluxo principal:** os passos até o resultado, com o menor número de toques.
- **Reprova se:** de 3 a 5 itens que fazem a entrega voltar.

**Passagem:** pedido aprovado pelo Tales abre a Pré-produção.

## 2. Pré-produção

Ficha: [pré-produção](fichas/pre-producao.md). Cada parte que muda vai para o [Painel](PAINEL.md), com o [material](PAINEL.md#material-para-o-tales-ver) para o Tales ver. Guia principal: [Telas, fluxo e dados](guias/08-aplicativos-telas-fluxo-e-dados.md).

| Parte | O que fazer | Guia | Ferramenta |
| --- | --- | --- | --- |
| Função principal | O que o usuário faz mais vezes, e o que acontece quando dá certo e errado | [Telas, fluxo e dados](guias/08-aplicativos-telas-fluxo-e-dados.md) | ficha |
| Protótipo | Específico, rápido, barato, simples e descartável. O Tales testa | [Controles](guias/03-jogabilidade-e-controles.md#em-aplicativo) | tecnologia da ficha, com telas simples |
| Dados e regras | O que guarda, onde e quem acessa; cálculos; sem internet e erro; privacidade | [Telas, fluxo e dados](guias/08-aplicativos-telas-fluxo-e-dados.md) | ficha |
| Telas e identidade visual | [Três caminhos](DIRECAO-CRIATIVA.md#2-pré-produção-três-caminhos) para o Tales escolher um. Depois, a identidade própria do aplicativo no `arte.md`, o ícone e a [imagem do projeto](ARTE.md#imagem-do-projeto) | [Arte](ARTE.md#em-aplicativo) | tela de amostra |
| Som | Só se o aplicativo usar | [Áudio](guias/04-audio-animacao-e-efeitos.md) | sons livres e código |
| Demo | O fluxo principal funcionando | [Telas, fluxo e dados](guias/08-aplicativos-telas-fluxo-e-dados.md) | link ou passo de teste |

**Passagem:** nome definitivo e protótipo e demo aprovados no iPhone abrem a Produção. O título do pedido é também o nome da pasta do projeto: se o nome mudar, a IA troca os dois antes da Produção, para nenhum link quebrar.

## 3. Produção

Ficha: [produção](fichas/producao.md). Cada parte que muda vai para o [Painel](PAINEL.md), com o [material](PAINEL.md#material-para-o-tales-ver) para o Tales ver. Antes de mostrar, a IA [compara a peça com o caminho escolhido](DIRECAO-CRIATIVA.md#3-produção-conferir-antes-de-mostrar).

| Parte | O que fazer | Guia | Ferramenta |
| --- | --- | --- | --- |
| Programação | Funções e dados definidos na Pré-produção | [Programação](guias/05-programacao-e-desempenho.md#em-aplicativo) | tecnologia da ficha |
| Visual | Identidade aplicada em todas as telas, ícone e imagem do projeto, movimento e acabamento | [Arte e fluidez](ARTE.md#em-aplicativo) | tecnologia da ficha |
| Interface | Telas, menus, botões, formulários, textos e avisos claros | [Controles](guias/03-jogabilidade-e-controles.md#em-aplicativo) | editor de telas da tecnologia |
| Fechamento | Versão Beta | [Qualidade](QUALIDADE.md#em-aplicativo) | Painel, botão Testar, ou passo de teste |

**Passagem:** Versão Beta aprovada no iPhone abre a Qualidade.

## 4. Qualidade

Ficha: [qualidade](fichas/qualidade.md). Guia: [Qualidade](QUALIDADE.md#em-aplicativo). Ferramenta: revisão por outra IA e teste no iPhone.

- Quem nunca usou entende sozinho.
- Cada ação tem resposta.
- O erro é claro e dá para voltar.
- Os dados não se perdem nem duplicam.
- O aplicativo [continua fiel à direção criativa](DIRECAO-CRIATIVA.md#4-qualidade-continua-fiel).
- Teste no iPhone e revisão de outra IA, [registrada no Painel](QUALIDADE.md#registrar-a-revisão-no-painel).
- Conferir o **Reprova se**; se falhar, volta para a Produção.

**Passagem:** tudo conferido e aprovado no iPhone, aplicativo pronto. Publicação em loja só quando o pedido falar dela ([guia](guias/06-publicacao-e-comercializacao.md)).
