# Farol de Ecos

Pequeno jogo de precisão e ritmo para iPhone, em português. O jogador guarda um farol durante três vigílias e guia barcos pelo nevoeiro. A decisão é **quando** emitir: é preciso apontar o feixe para um barco **e** esperar o anel de eco se fechar. Sinais fora de hora e barcos que escapam consomem uma das três chances da vigília.

## Jogar e instalar

Arquivos destinados a `jogos/Testes/Farol-de-Ecos/`. **Link relativo para testar após a publicação:** [Abrir Farol de Ecos](./index.html). A URL pública depende do endereço de publicação do repositório; não foi fornecida nem verificada aqui.

Publicar os quatro arquivos do PWA juntos, em HTTPS. No Safari do iPhone, abrir a URL publicada e escolher **Compartilhar → Adicionar à Tela de Início**. O primeiro acesso precisa de rede; o service worker tenta armazenar os arquivos locais para acessos seguintes. Abrir `index.html` por `file://` não instala o service worker. O ícone é SVG: versões do iOS que não o aceitem para a Tela de Início podem substituí-lo por uma imagem da página.

## Controles e regras

- Arraste ou toque no mar para orientar o farol; o feixe gira gradualmente. Também é possível **segurar ↶ ou ↷**. Toque em **EMITIR SINAL** quando o barco mostrar **AGORA!** e estiver dentro do feixe.
- A vigília 1 pede 2 resgates: barcos lentos e janela de eco mais longa. A vigília 2 pede 3: corrente mais rápida e janela menor. A vigília 3 pede 4: até dois barcos simultâneos.
- Há três chances por vigília. Errar um sinal ou deixar um barco escapar custa uma chance; depois de três perdas, é possível reiniciar a vigília. Completar a terceira apresenta o desfecho e a opção de jogar novamente. O botão de som permite jogar sem áudio; texto, anel e efeitos visuais também indicam os eventos.
- Ajustes previstos no código: velocidades angulares `0,29 / 0,38 / 0,44 rad/s`; períodos do eco `2,35 / 2,12 / 1,92 s`; tolerâncias angulares `0,23 / 0,18 / 0,16 rad`. Não são valores validados por playtest.

## Conceito e direção

Público: pessoas que jogam sessões breves no celular. Emoção buscada: tensão gentil seguida de alívio. Pilares: **mirar com intenção**, **escutar o instante**, **devolver cada voz ao porto**. Foram consideradas três leituras da ideia — varredura automática com um toque, rotação por botões e mira direta com sinal separado. A terceira permite uma escolha de direção e outra de tempo; os botões foram mantidos como alternativa de controle. A arte usa silhuetas vistas de cima, mar azul-petróleo, neblina translúcida e luz âmbar; os sons são sintetizados localmente com Web Audio, sem arquivos ou serviços externos.

## Limitações e conferência pendente

Esta entrega contém os arquivos do jogo, não um pull request, publicação ou evidência de teste em iPhone. **Não foram realizados nem declarados playtests, medições de desempenho, instalação no aparelho ou conferência dos demais arquivos do repositório.** Conferir legibilidade, equilíbrio das três vigílias, retomada de áudio após interrupções, instalação e funcionamento offline no dispositivo-alvo antes da publicação. A disponibilidade do áudio depende das permissões do navegador; o jogo permanece legível sem som.

A aprovação exigida na issue (`APROVADO API`, em comentário separado do próprio Tales) **não pode ser verificada neste artefato**. A Action que integra esta entrega deve conferir essa autorização e vincular o primeiro pull request à mesma issue antes de publicar, sem atribuir trabalho a outro agente.

### Registro de consumo a preencher pela execução da Action

Não há acesso, neste artefato, aos contadores anteriores ou posteriores da conta nem ao `usage` confirmado da requisição. Não inventar valores ou tratar estimativas como cobrança. Registrar nos logs da execução o identificador da requisição, modelo, horário, tokens de entrada/saída e `usage` retornado pela API; não registrar chaves ou segredos. Na mesma issue, comparar os contadores **antes → depois** de Copilot, Actions e API, com fonte e horário de leitura para cada um. Até essa coleta: **Copilot: não aferido; Actions: não aferido; API: não aferido; gasto confirmado: desconhecido**. Não é necessária outra produção para realizar essa conferência.