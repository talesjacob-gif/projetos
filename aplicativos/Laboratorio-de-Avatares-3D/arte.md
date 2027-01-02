# Arte · Laboratório de Avatares 3D

O protótipo foi aprovado. Agora o Tales escolhe um dos três caminhos abaixo, e ele vira a identidade do aplicativo.

- **Ideia central:** um set de filmagem onde duas versões do personagem fazem a mesma cena e você, o diretor, decide quem fica com o papel.
- **Três palavras:** Comparação, Expressividade, Preservação.
- **Não pode parecer:** tabela de versões, programa técnico de 3D ou gerador de avatar.
- **Referências:** [teste de câmera do cinema](https://en.wikipedia.org/wiki/Screen_test), atuar em cena para ser escolhido; [Procreate Dreams](https://developer.apple.com/design/awards/2024/), gestos diretos; [Trico](https://www.gamesradar.com/the-last-guardians-trico-is-the-gamings-perfect-pet-and-a-truly-smart-piece-of-design/), personagem com vontade própria.

## No protótipo

- O personagem ocupa a maior parte da tela. Controles embaixo, fora do rosto.
- Estúdio de fundo liso, luz quente e uma marca de fita no chão, onde o ator para.
- Amarelo de refletor só para a versão escolhida e para a ação principal. A escolha também aparece em texto.
- **Ícone provisório:** dois atores sob refletores, um aceso e um apagado. Feito para este projeto e substituído.

## Três caminhos

Mesma tela e mesmo momento nos três: a versão 1 comemora, a 2 levanta a guarda, e a 1 está escolhida. Antes da escolha, as duas têm a mesma luz e o mesmo destaque.

| Caminho | Composição | Luz e material | Referências | Letras (OFL) |
| --- | --- | --- | --- | --- |
| [1. Dois Refletores](caminhos/dois-refletores.webp) | Um palco só, sem divisão. Os nomes são projetados no chão | Noite, fachos de luz, madeira e veludo | [Josef Svoboda](https://en.wikipedia.org/wiki/Josef_Svoboda), a luz como cenário; [luz-fantasma](https://en.wikipedia.org/wiki/Ghost_light_(theatre)) do teatro vazio; [INSIDE](https://en.wikipedia.org/wiki/Inside_(video_game)), pouca cor e luz colocada à mão | League Gothic, Barlow Semi Condensed |
| [2. Teatro de Papel](caminhos/teatro-de-papel.webp) | Dois teatros, um sobre o outro, com a cena vista de lado | Dia, folhas recortadas com sombra | [Teatro de brinquedo](https://en.wikipedia.org/wiki/Toy_theater) do século 19; [Tearaway](https://en.wikipedia.org/wiki/Tearaway_(video_game)), mundo de papel; bilhete de teatro no botão | Gravitas One, Alegreya Sans |
| [3. Lápis Vermelho](caminhos/lapis-vermelho.webp), o que arrisca mais | Duas tiras de filme: antes, agora e depois | Mesa de luz branca, filme preto, lápis de cera | [Folha de contato](https://en.wikipedia.org/wiki/Contact_print) do fotógrafo; [lápis de cera](https://en.wikipedia.org/wiki/Grease_pencil); [IMMORTALITY](https://en.wikipedia.org/wiki/Immortality_(video_game)), escolher mexendo no filme | Reenie Beanie, Archivo Narrow |

Das referências só veio a ideia: nenhuma imagem delas foi usada. Cavaleiro e baú são do [KayKit](PACOTES.md), CC0. Cenários e ícones foram feitos para este projeto. O que gerou as imagens está em `caminhos/fonte/`; para abrir de novo, faltam o Three.js 0.180 e as letras acima.

**Em movimento:** `caminhos/ver.html` mostra os três com a mesma cena do protótipo, para o Tales ver em qual enxerga melhor. Trocar de caminho mantém o momento, o giro e a aproximação. Nos Dois Refletores, o giro move a câmera: chão, baú e refletor ficam no lugar, e cada lado tem a própria câmera, no mesmo ângulo. É uma página de teste e sai depois da escolha. Licenças das letras em `caminhos/letras/LICENCA.txt`.

## Aprovada: os dois no mesmo lugar

Depois de ver os três caminhos em movimento, o Tales não gostou e pediu para focar no personagem, e não no cenário. Nenhum dos três foi escolhido. Ele testou a ideia nova em uma página à parte e aprovou em 01/01/2027: "Ficou muito bom agora". No Painel, escolheu o caminho 4, com a tela e o ícone.

![Tela e ícone do caminho 4](caminhos/mesmo-lugar.webp)

- **Ideia central:** continua a mesma. As duas versões fazem o mesmo teste, e o diretor decide. Muda a forma de ver: uma no lugar da outra, e não lado a lado.
- **Motivo:** o personagem ocupa a tela, e o que muda entre as versões aparece na hora.
- **Referências:** [comparador de piscar](https://en.wikipedia.org/wiki/Blink_comparator), que alterna duas fotos no mesmo lugar; [Irving Penn](https://en.wikipedia.org/wiki/Irving_Penn), o retrato em fundo liso; e o teste de silhueta da animação. Só veio a ideia, nenhuma imagem.
- **Ícone:** veja [Ícone do aplicativo](#ícone-do-aplicativo). O da imagem acima, um rosto dividido pela linha, foi recusado.

Como funciona:

- Um personagem por vez, em tela cheia, sem cenário. Um toque põe a outra versão no mesmo lugar, na mesma pose e no mesmo instante.
- No meio, uma linha mostra metade de cada versão. Em **Forma**, laranja é o que só a 1 tem e azul é o que só a 2 tem.
- **Corpo, Rosto e Forma** levam a câmera ao que interessa. Ações soltas substituem a cena do baú.
- Entram os 9 personagens com esqueleto e os 450 animais das [coleções](colecoes/README.md), de licença CC0. O tamanho na tela é ajustado sozinho. Da mesma família, a escala é igual para as duas; em famílias diferentes, cada um ocupa a tela, então o tamanho real não se compara.
- O "Cavaleiro azul", com cabeça menor e capa azul, é o cavaleiro do pacote alterado na hora, só para haver uma segunda versão.

## Tela de amostra

É a tela inicial do Laboratório, [`index.html`](index.html), e espera o Tales testar. Aprovada, vira a referência das outras telas.

- **Cores:** marrom de estúdio (`#8a5c3c` a `#14100f`), creme nos textos (`#fff1da`) e amarelo de refletor (`#ffc870`) só no que está ligado ou é a ação principal. Laranja é sempre a versão 1, e azul, a 2.
- **Letras:** League Gothic nos títulos e nos botões grandes, Barlow nos textos. As duas são livres (OFL), em `letras/`.
- **Forma** inverte: fundo creme, silhueta escura.
- **Usar no jogo:** o título muda para "Ficou com o papel", a luz abre atrás de quem foi escolhido e ele comemora. **Desfazer** volta ao mesmo ponto.
- **Como usar:** cinco telas curtas, com o rosto dividido do primeiro ícone. Abre sozinho na primeira vez e pelo botão "?".
- **Sons:** fazem parte da versão. Estão no [audio.md](audio.md).

## Ícone do aplicativo

![Ícone](icone/icone-512.png)

- **Símbolo:** um personagem só, metade bicho de pelo e metade robô. Diz que aqui qualquer coisa vira personagem: gente, criatura ou objeto. A divisão no meio repete a linha que compara as duas versões na tela.
- **Como chegou aqui:** o Tales recusou o rosto plano ("Não gostei. Sempre se inspire nos melhores do mercado") e três ícones de rosto humano ("o laboratório é para criação de qualquer tipo de personagem, não só humano, serve para objetos também"). Entre três ideias novas, gostou desta em 02/01/2027.
- **Cores:** pelo turquesa `#0fb9cf`, metal amarelo `#ffae00` e roxo escuro `#2a0f45` sobre rosa `#ff6fa8` a `#b3175f`.
- **Referências:** o [guia de ícones da Apple](https://developer.apple.com/design/human-interface-guidelines/app-icons) pede uma ideia só, fundo simples e nenhum texto. Ele desaconselha brilho e sombra desenhados; aqui o volume em 3D é de propósito, para combinar com o que o Laboratório faz.
- **Fonte e direitos:** modelo original, feito por código em `icone/fonte/gerar_icone.py`, sem peça de terceiros. As reduções saem de `publicacao/icones.py`. O desenho recusado está em `icone/fonte/rosto-recusado.svg`.
