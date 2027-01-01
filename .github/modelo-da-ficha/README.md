# Modelo da ficha de pedido

A ficha é só o planejamento inicial. A IA que escrever o pedido copia os títulos daqui para baixo, na mesma ordem, e troca o exemplo pelo jogo novo.

- **Frases curtas.** O Tales lê no celular e precisa entender o jogo só de passar o olho.
- **Nada em branco.** Se não se aplica, escreva "Não tem". Em jogo surpresa, escreva "Surpresa" onde contaria a história.
- **O Tales dá o ok** no nome, nas três palavras, na direção criativa, no flow, na história e no Reprova se antes de o pedido ser aberto.
- **Aplicativo:** no lugar de Flow e História, preencha Usuário e problema e Fluxo principal ([processo](../../biblioteca/PROCESSO-APLICATIVOS.md)).
- **Visual, sons, controles e ícone não vão na ficha.** Eles são definidos na pré-produção: `arte.md` ([guia de arte](../../biblioteca/ARTE.md)), `audio.md` ([guia de áudio](../../biblioteca/guias/04-audio-animacao-e-efeitos.md)) e `demo.md` ([guia do Godot](../../biblioteca/GODOT.md)), na pasta do jogo.
- **Não mude os nomes dos títulos e não use linha de três traços:** a automação lê o pedido por eles.

## Rótulos que o Painel lê

O [Painel](../../aplicativos/Painel-do-Estudio/README.md) preenche o Planejamento inicial com esta ficha, para o Tales só conferir e aprovar. Dentro de cada título, comece a linha com o rótulo em negrito. Campo sem rótulo fica vazio no Painel.

| Título | Rótulos |
| --- | --- |
| Direção criativa | **Ideia central:** · **Referências:** · **Não pode parecer:** |
| Usuário e problema | **Quem usa:** · **Precisa:** · **Hoje:** |
| Fluxo principal | A lista dos passos, sem rótulo, e **Toques:** |
| Flow | A tabela das fases, sem rótulo, e **Equilíbrio:** · **Ansiedade e tédio:** · **Objetivo e resposta:** · **Três palavras:** |
| História | O resumo, sem rótulo, e **Como aparece:** · **Linear ou com escolhas:** · **Caminhos:** · **Três palavras:** |

Nome, Três palavras e Reprova se não precisam de rótulo.

## Aplicativos

Categoria **Aplicativos**: projeto que não é jogo, como teste de aplicativo, automação ou ferramenta. Mesma ficha, mesmos títulos e mesma ordem. Onde um campo não se aplica, escrever "Não tem" em vez de apagar o título. A pasta é `aplicativos/<Nome-do-aplicativo>`, fora de `jogos/`. Não é obrigatoriamente Godot: a tecnologia, onde roda e como o Tales testa ficam escritos em Referências e orientações necessárias.

O exemplo abaixo é um jogo inventado, só para mostrar o formato. Não é um pedido.

# Exemplo: Padaria-da-Meia-Noite

> **Um robô padeiro serve pão quentinho a fantasmas antes que o sol nasça.**

### Categoria

Casual e Simulação

### Nome

Provisório.

### Três palavras

Aconchego, curiosidade e humor.

### Direção criativa

- **Ideia central:** uma padaria que só existe de madrugada, iluminada pelo forno.
- **Referências:** padaria de bairro antes de abrir, pela luz quente contra a rua escura; lanterna de papel, pelo jeito como o fantasma brilha por dentro.
- **Não pode parecer:** jogo de cozinha comum nem festa de Halloween.

### Flow

| Fase | O que o jogador já sabe | O que o jogo exige |
| --- | --- | --- |
| **1** | Nada ainda | Assar um pão |
| **2** | Assar e entregar | Atender dois clientes |
| **3** | Lidar com a fila | Atender antes do sol nascer |

Objetivo de cada fase: esvaziar a fila. A resposta vem na hora, com som e reação do fantasma.

### História

História contada e linear. O robô foi esquecido ligado na padaria. Toda noite os fantasmas do bairro aparecem com fome, e ele quer descobrir do que cada um sente saudade.

### Reprova se

Antes de produzir, a ficha lista de 3 a 5 itens observáveis no teste que reprovam a entrega, mesmo que todo o resto esteja pronto. Item de reprovação é coisa que se vê ou se ouve jogando, não opinião. Exemplos: sem trilha sonora ou som de reação onde a ficha pede clima; personagem parado, sem respiração, piscada ou reação ao toque, onde a ficha pede personagem vivo; jogador não consegue explicar com as próprias palavras o que aconteceu ou por que venceu; quebra-cabeça ou interface ocupando a tela a ponto de quebrar o cenário e o layout da referência; fluidez abaixo da meta no iPhone, ou teste em aparelho real não feito e não declarado. Quem produz confere a lista antes de entregar e declara, item por item, que passou. Se um item reprovar, a entrega volta para correção antes de chegar ao Tales. A lista é escrita na ficha, antes da produção, e vale para qualquer produtor.

No exemplo: sem sininho quando o pão fica pronto; fantasma parado, sem flutuar nem reagir; jogador sem entender por que o fantasma foi embora feliz.

### Referências e orientações necessárias

**Para a IA que for produzir, seja o Codex, o Claude, o Muse ou outra:**

1. Comece por esta issue. O pedido inteiro está aqui: a ficha e todos os comentários. Não dependa de conversa de fora nem peça ao Tales para repetir.
2. Leia as regras em [AGENTS.md](https://github.com/talesjacob-gif/projetos/blob/main/AGENTS.md) e, no [índice da biblioteca](https://github.com/talesjacob-gif/projetos/blob/main/biblioteca/README.md), os guias indicados para este jogo. Na entrega, mostre o que leu no bloco Biblioteca aplicada, como o índice explica.
3. Leia `arte.md`, `audio.md` e `demo.md` na pasta do jogo, quando houver. Se o Tales escolheu uma imagem, o comentário da escolha diz em que pasta e ramo ela está. Use essa arte.
4. Siga o processo da categoria, uma etapa por vez, com a ficha dela na issue. Projeto novo: entregue primeiro só o protótipo (em jogo, com a proposta de `arte.md`, `audio.md` e `demo.md`) e pare.
5. Entregue num pull request, com o projeto Godot na pasta do jogo. A primeira linha da descrição é Closes # com o número desta issue. Se foi a automação do GitHub que chamou você, só salve o trabalho: ela abre o pull request.
6. **Só terminou quando o link para jogar no navegador estiver nos comentários desta issue.** A automação gera e posta esse link depois do pull request. Confira se chegou e se o jogo abre. Se não chegou, comente aqui o que faltou.
7. Antes de entregar, confira a lista **Reprova se** desta ficha e declare, item por item, que passou. Se um item reprovar, corrija antes de entregar ao Tales.
8. **Em aplicativo (categoria Aplicativos):** os itens de Godot e link para jogar só valem se esta ficha disser. Vale a entrega definida nesta ficha, na pasta `aplicativos/<Nome>`.

