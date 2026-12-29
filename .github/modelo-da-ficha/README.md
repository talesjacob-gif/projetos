# Modelo da ficha de pedido

Todo pedido de jogo ou de aplicativo sai com esta cara. A IA que escrever o pedido copia os títulos daqui para baixo, na mesma ordem, e troca o exemplo pelo jogo novo.

- **Ícone próprio.** Em Entrega esperada, defina símbolo e cores desde o pedido. A primeira versão já deve incluir a [matriz e as variantes](../../biblioteca/IDENTIDADE.md#ícones-de-projeto).
- **Frases curtas.** O Tales lê no celular e precisa entender o jogo só de passar o olho.
- **Imagens obrigatórias em jogo:** uma capa, uma de cada personagem principal e as cenas de começo, meio e fim. Em aplicativo, imagens das telas ou do fluxo, quando houver interface; sem interface, escrever "Não tem". Elas mostram a ideia, e não precisam ser a arte final, que é solicitada com `/arte` após autorização do Tales em jogo Curto. Vídeo curto só se um movimento não der para explicar com imagem.
- **Imagem tem que aparecer.** Anexe no pedido. Se a IA não conseguir anexar, guarde num ramo `ficha/Nome-do-jogo` e use o endereço `raw.githubusercontent.com` dela. Abra o pedido publicado e confira uma por uma.
- **Nada em branco.** Se não se aplica, escreva "Não tem". Em jogo surpresa, escreva "Surpresa" onde contaria a história.
- **Diga a posição do celular**, com as palavras "celular em pé" ou "celular deitado". A imagem do `/arte` sai nessa posição.
- **Não mude os nomes dos títulos e não use linha de três traços:** a automação da arte lê o pedido por eles.

## Aplicativos

Categoria **Aplicativos**: projeto que não é jogo, como teste de aplicativo, automação ou ferramenta. Mesma ficha, mesmos títulos e mesma ordem, com a seção Reprova se. Onde um campo não se aplica (história, personagens, cenários, jogabilidade), escrever "Não tem" em vez de apagar o título. A pasta é `aplicativos/<Nome-do-aplicativo>`, fora de `jogos/`, e o aplicativo não entra na vitrine: sem `vitrine.json` e sem `capa.svg`. Não é obrigatoriamente Godot: a tecnologia, onde roda e como o Tales testa ficam escritos na ficha, em Entrega esperada e Referências e orientações necessárias.

O exemplo abaixo é um jogo inventado, só para mostrar o formato. Não é um pedido.

# Exemplo: Padaria-da-Meia-Noite

![Capa: o robô padeiro atende fantasmas no balcão](capa.svg)

> **Um robô padeiro serve pão quentinho a fantasmas antes que o sol nasça.**

### Categoria

Casual e Simulação

### Tem história com escolhas?

Não

### Tamanho do jogo

Curto

### Pilares

| | |
| --- | --- |
| **O que o jogador mais faz** | Arrasta o pão certo para o cliente certo |
| **Pilar 1** | Aconchego: errar nunca dá bronca |
| **Pilar 2** | Tudo com um dedo só |
| **Pilar 3** | Cada fantasma tem um jeito próprio |
| **O que não é** | Jogo de terror, nem de administrar dinheiro |
| **Duração** | 10 minutos |
| **Fica de fora** | Loja, moedas e placar |

### Três palavras

Aconchego, curiosidade e humor.

### Objetivo do pedido

Testar se um jogo curto de atender clientes diverte no celular.

### História

História contada e linear. O robô quer matar a saudade dos clientes. Ele foi esquecido ligado na padaria. Toda noite os fantasmas do bairro aparecem com fome, e ele descobre do que cada um sente saudade.

### Personagens

| | Quem é | Como se mexe |
| --- | --- | --- |
| <img src="personagem-robo.svg" width="110" alt="Robô padeiro"> | **Robô padeiro.** Gentil e atrapalhado. É o jogador. | Desliza nas rodinhas e balança a antena quando acerta |
| <img src="personagem-fantasma.svg" width="110" alt="Fantasma"> | **Fantasmas.** Cada um pede um pão diferente. | Flutuam, e murcham quando esperam demais |

### Cenários

Uma padaria pequena, vista de frente: balcão, forno aceso e uma janela. A janela mostra a hora, da lua alta até o sol nascer.

### Jogabilidade e controles

![Três cenas: preparar, atender e o sol nascer](cenas.svg)

| Cena | O que acontece | O que o jogador faz |
| --- | --- | --- |
| **1. Começo** | A padaria abre, e um fantasma ensina o jogo | Toca no forno para assar |
| **2. Meio** | A fila cresce, com pedidos diferentes | Arrasta cada pão até quem pediu |
| **3. Fim** | O sol nasce, e os fantasmas se despedem | Assiste e vê quantos ficaram felizes |

**Se errar:** o fantasma devolve o pão e pede de novo.

### Flow

| Fase | O que o jogador já sabe | O que o jogo exige |
| --- | --- | --- |
| **1** | Nada ainda | Assar um pão |
| **2** | Assar e entregar | Atender dois clientes |
| **3** | Lidar com a fila | Atender antes do sol nascer |

Objetivo de cada fase: esvaziar a fila. A resposta vem na hora, com som e reação do fantasma.

### Sons e música

| Momento | Som |
| --- | --- |
| Durante o jogo | Piano calmo, com o forno estalando ao fundo |
| Pão pronto | Sininho |
| Cliente feliz | Suspiro doce |
| Pedido errado | "Hum?" curtinho |

### Como o jogo deve parecer

- **Modelo:** 2D, câmera parada de frente, celular deitado.
- **Estilo:** desenho arredondado, com cara de livro infantil.
- **Cores:** roxo e azul da noite, com a luz laranja do forno.
- **Clima:** aconchegante e um pouco engraçado.

### Entrega esperada

Jogo com começo e fim, que abre no iPhone pelo link e pode ser instalado na Tela de Início. O ícone próprio deve representar o elemento principal do jogo, com as cores aprovadas na ficha. Incluir a matriz de 1024 px e as reduções na primeira entrega.

### Reprova se

Antes de produzir, a ficha lista de 3 a 5 itens observáveis no teste que reprovam a entrega, mesmo que todo o resto esteja pronto. Item de reprovação é coisa que se vê ou se ouve jogando, não opinião. Exemplos: sem trilha sonora ou som de reação onde a ficha pede clima; personagem parado, sem respiração, piscada ou reação ao toque, onde a ficha pede personagem vivo; jogador não consegue explicar com as próprias palavras o que aconteceu ou por que venceu; quebra-cabeça ou interface ocupando a tela a ponto de quebrar o cenário e o layout da referência; fluidez abaixo da meta no iPhone, ou teste em aparelho real não feito e não declarado. Quem produz confere a lista antes de entregar e declara, item por item, que passou. Se um item reprovar, a entrega volta para correção antes de chegar ao Tales. A lista é escrita na ficha, antes da produção, e vale para qualquer produtor.

No exemplo: sem sininho quando o pão fica pronto; fantasma parado, sem flutuar nem reagir; jogador sem entender por que o fantasma foi embora feliz.

### Referências e orientações necessárias

**Para a IA que for produzir, seja o Codex, o Claude, o Muse ou outra:**

1. Comece por esta issue. O pedido inteiro está aqui: a ficha e todos os comentários. Não dependa de conversa de fora nem peça ao Tales para repetir.
2. Leia as regras em [AGENTS.md](https://github.com/talesjacob-gif/projetos/blob/main/AGENTS.md) e, no [índice da biblioteca](https://github.com/talesjacob-gif/projetos/blob/main/biblioteca/README.md), os guias indicados para este jogo. Na entrega, mostre o que leu no bloco Biblioteca aplicada, como o índice explica.
3. Se o Tales escolheu uma imagem, o comentário da escolha diz em que pasta e ramo ela está. Use essa arte.
4. Jogo Curto: entregue o jogo completo. Jogo Grande: entregue primeiro só o protótipo e pare.
5. Entregue num pull request, com o projeto Godot na pasta do jogo. A primeira linha da descrição é Closes # com o número desta issue. Se foi a automação do GitHub que chamou você, só salve o trabalho: ela abre o pull request.
6. **Só terminou quando o link para jogar no navegador estiver nos comentários desta issue.** A automação gera e posta esse link depois do pull request. Confira se chegou e se o jogo abre. Se não chegou, comente aqui o que faltou.
7. Antes de entregar, confira a lista **Reprova se** desta ficha e declare, item por item, que passou. Se um item reprovar, corrija antes de entregar ao Tales.

### Revisão do Tales

Toque no que estiver bom. Se faltar algo, comente o que mudar. Tocar aqui não chama ninguém.

- [ ] A ideia e os pilares
- [ ] História e personagens
- [ ] Cenários e visual
- [ ] Jogabilidade
- [ ] Sons
- [ ] **Ficha aprovada**
