# Critério de arte e fluidez

A [direção criativa](DIRECAO-CRIATIVA.md) vem antes: a ideia central e o caminho que o Tales escolheu mandam em tudo o que está aqui.

Vale para todo jogo, com ou sem personagem. No protótipo, registre a proposta no `arte.md` e entregue o ícone próprio. A partida continua com formas simples, sem arte final.

## Identidade visual de cada jogo

Cada jogo tem identidade própria. Parta das três palavras da ficha e do que o jogador precisa perceber durante a partida. A [marca do Estúdio](IDENTIDADE.md) fica fora das decisões de estilo do jogo.

1. **Procure e proponha.** Parta das [referências que se destacam](DIRECAO-CRIATIVA.md#padrão-do-estúdio-partir-do-melhor-que-existe). No `arte.md`, ligue cada palavra a uma escolha visível. Defina o que vai distinguir o jogo mesmo sem o título. Escolha um estilo que funcione em movimento no celular e que a equipe consiga manter nas demais fases.
2. **Esboce.** Antes de produzir as peças, desenhe uma cena com a interface. Mostre onde o olhar deve ir primeiro, o que aceita toque e como se percebe o resultado. Combine forma, contraste e movimento para que a leitura não dependa só da cor.
3. **Confira na amostra.** No celular, veja se a cena transmite as três palavras e se a ação principal continua clara com o dedo sobre a tela. Ajuste o que atrapalhar a jogada antes de repetir o estilo em outras cenas.

**Exemplo com calma, curiosidade e descoberta.** Curvas suaves e movimentos lentos transmitem calma. Uma trilha que desaparece atrás da folhagem desperta curiosidade. Ao tocar, as folhas se abrem e revelam uma passagem além do dedo. O desenho das folhas se repete nos botões e no ícone.

## Direção de arte: como o Tales aprova

1. Aprovado o protótipo, quem produz detalha o `arte.md` e monta **uma tela de amostra no Godot** com o personagem ou objeto principal, um cenário e a interface, na posição do celular.
2. O Tales abre a tela pelo link, no celular, e aprova ou comenta.
3. **A tela aprovada é a referência do jogo.** Onde este guia fala em imagem ou arte aprovada, é ela (em jogo antigo, `arte/referencia.jpg`).
4. Registre a referência aprovada no `arte.md`. Use essa identidade nas cenas, nos menus, nos botões, nas telas de resultado, na capa e no ícone.

## Imagem do projeto

Aparece no alto do projeto no [Painel do Estúdio](https://talesjacob-gif.github.io/projetos/aplicativos/Painel-do-Estudio/index.html). Vale para jogo e aplicativo e faz parte da Direção de arte.

- **De onde vem:** da tela de amostra aprovada, com a mesma identidade. O Tales aprova junto, no Painel: registre a imagem como [material](PAINEL.md#material-para-o-tales-ver).
- **Como é:** quadrada, 1080 × 1080, com o principal na metade de cima. Na metade de baixo entram o nome e a frase, sobre um véu escuro.
- **Sem texto**, logo, botão ou borda na imagem.
- **Onde fica:** `fundo.jpg` na pasta do projeto, com até 300 KB. No Painel, a peça precisa se chamar **Imagem do projeto**: com o Gostei do Tales, aparece na raia e no resumo mesmo antes do merge. Até lá, fica o ícone, que também vale antes do merge se o nome da peça começar por **Ícone**. Nenhum outro material entra no lugar.

## Guia de arte de cada jogo (`arte.md`)

Na pasta do jogo, com frases curtas.

- **Modelo e posição:** 2D ou 3D, câmera, "celular em pé" ou "celular deitado".
- **Identidade visual do jogo.** Três palavras e escolhas visuais correspondentes, estilo, paleta, luz, formas e tipografia.
- **Interface.** Como reconhecer ações, estados e resultados na tela.
- **Personagens:** quem são, como parecem e como se mexem.
- **Cenários:** os lugares e o que aparece neles.
- **Referências e licenças.** De onde partiu cada escolha, com link, e a licença de cada peça livre usada.
- **Capa e ícone.** Elemento reconhecível do jogo, símbolo e cores. Siga as [especificações de ícones](IDENTIDADE.md#ícones-de-projeto).

Jogo que já existia antes deste guia não precisa ser refeito. Num ajuste, mude só o que foi pedido.

## 1. Criar a arte

1. **Personagem original.** Silhueta, cores e nome próprios. Não pedir "parecido com" personagem conhecido.
2. **Movimentos primeiro.** Antes de desenhar, listar o que o personagem vai fazer no jogo. A lista decide quais partes ficam soltas: se ele não anda, não precisa de pernas separadas.
3. **Imagem na posição do jogo.** Celular em pé pede imagem em pé, com o personagem no tamanho em que vai aparecer.
4. **Uma pose principal.** Tudo o que se mexe sai dela: mesmo ângulo, mesma luz, mesma escala.
5. **Peças tiradas da pose principal.** Recortar ou editar a própria imagem, e pintar só o que estava escondido. Não gerar cada peça do zero, porque o ângulo e a proporção mudam. Cada parte fica em um arquivo separado, com fundo transparente e uma sobra pintada onde uma cobre a outra.
6. **Teste de montagem, sem esperar o Tales.** Quem cria as peças junta todas, paradas, e compara com a pose principal antes de entregar. Quem programa confere de novo. Se baterem, o trabalho segue sozinho. Se não baterem, corrigir as peças e testar outra vez. Só chamar o Tales se não der para corrigir, já com o motivo e as opções.
7. **Pose própria para o que a principal não alcança**, como rolar ou virar de costas. Sem a pose, o movimento sai do pedido, com o ok do Tales.

## 2. Usar a arte

- **A arte aprovada entra no jogo.** Personagem e cenário usam a própria pintura. É proibido refazê-los com formas básicas, como esferas, cápsulas e retângulos.
- Botões, textos e números podem ser feitos no Godot, no mesmo estilo.
- Jogo em 3D precisa de modelo 3D pronto e fiel à imagem aprovada. Não montar o personagem com formas básicas. O [guia do Blender](BLENDER.md) diz quando criar o modelo nele e quando parar e avisar.
- **Se não der para usar a arte, parar.** Não entregar uma versão parecida no lugar. Dizer na issue o que falta, como peças separadas, fundo transparente ou outra pose, e esperar o Tales.

## 3. Fluidez

O personagem precisa parecer vivo o tempo todo, e não um desenho que toca uma animação de vez em quando.

1. **Nunca totalmente parado.** Respiração, olhos, cabeça e cauda, ou o que ele tiver, se mexem em ritmos diferentes, sem repetição que se perceba.
2. **Uma parte puxa a outra.** A cabeça vai primeiro, o corpo acompanha e as pontas chegam por último. As partes não começam nem param todas juntas.
3. **Sem tranco.** Todo movimento acelera e freia com suavidade. Um passa para o outro a partir de onde o corpo está, sem pulo, mesmo se for interrompido no meio.
4. **Peso no toque.** A resposta começa na hora. Ele amassa, estica e volta balançando até assentar.
5. **A pintura dobra.** Ela se deforma nas juntas, com malha e ossos, em vez de girar como peça de papel. Ver [personagem_com_ossos](exemplos/personagem_com_ossos).
6. **Lisura no iPhone.** Meta de 60 quadros por segundo, sem engasgo. Só vale como cumprida depois de vista no aparelho.
7. **Poucos movimentos, muito bem feitos.** Respirar, piscar, olhar e reagir ao toque ficam prontos antes de entrar qualquer outro.

## 4. Antes de entregar

- Comparar uma captura do personagem parado com a imagem aprovada, lado a lado. Se rosto, proporções, textura, cores ou luz estiverem longe, corrigir. Se não conseguir, parar e avisar.
- Olhar uma sequência de quadros de cada movimento. Procurar emenda aparente, peça solta, olho atravessando a pálpebra, sombra cortada e pulo entre um movimento e outro.
- Dizer ao Tales o que falta conferir no iPhone.

## Em aplicativo

A identidade é própria do aplicativo, parte da ideia central e das três palavras e fica escrita no `arte.md`, na pasta dele, como em jogo. Onde este guia fala em jogo, partida, personagem ou cenário, ler: as telas do fluxo principal. A tela de amostra é feita na tecnologia da ficha, não precisa ser Godot. Aplicativo também tem direito a uma cara marcante: cartão branco, letra comum e barra de progresso são a média, não o ponto de partida. A [ousadia](DIRECAO-CRIATIVA.md#onde-arriscar) fica na composição, na imagem, na letra dos títulos, no som e no movimento. A leitura não se negocia: texto legível, contraste e o mesmo botão sempre igual.

Na Produção, a parte **Visual** confere se a identidade aprovada na Pré-produção chegou ao aplicativo inteiro:

- **Identidade aplicada em todas as telas:** as mesmas cores, letra, botões e espaços em cada tela, também nas vazias, nas de erro e nas de espera. Mostrar capturas de todas, lado a lado com a tela aprovada.
- **Ícone e imagem do projeto:** as versões finais, na pasta do projeto. O ícone é conferido pequeno, na Tela de Início do iPhone.
- **Movimento e acabamento:** cada toque responde na hora, nada pula nem corta, e a animação respeita quem pediu menos movimento no aparelho. Mostrar um vídeo curto do fluxo principal.
