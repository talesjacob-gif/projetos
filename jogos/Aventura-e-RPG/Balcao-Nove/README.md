# Balcão Nove

**[Jogar](https://talesjacob-gif.github.io/projetos/jogos/Aventura-e-RPG/Balcao-Nove/)**

**[Pedir ajuste](https://github.com/talesjacob-gif/projetos/issues/64)**

Um mistério curto, de tocar e descobrir. Você cuida sozinho do balcão de achados e perdidos de uma estação de trem, às três da manhã. Quem aparece atrás do vidro procura coisas que ninguém costuma perder. Você ouve, procura nas prateleiras e decide o que entregar.

Partida pensada para 10 a 15 minutos, com o iPhone deitado.

## Como jogar

- Toque no **sino** do balcão para chamar alguém.
- Toque na tela para passar as falas. Escolha as perguntas para ouvir pistas.
- As pistas ficam escritas no alto da tela enquanto você procura.
- Toque nos objetos das prateleiras (os pontinhos de luz mostram onde) e na **gaveta** do balcão. Para entregar, toque em **Entregar**.
- Toque no **vidro** para voltar a conversar ou dizer que não achou.
- O **livro de registros** fica em cima do balcão, ao lado da luminária. O **crachá** fica no canto de cima.
- O botão de três tracinhos, no canto de baixo, abre a pausa: som, continuar e recomeçar.
- O jogo salva sozinho depois de cada visita.

## Como pôr na Tela de Início do iPhone

1. Abra o link **Jogar** no **Safari**.
2. Toque no botão **Compartilhar** (o quadrado com a seta para cima).
3. Toque em **Adicionar à Tela de Início** e depois em **Adicionar**.
4. Abra o jogo pelo ícone novo. Ele abre em tela cheia.

## Arte e som

- O cenário é a imagem escolhida pelo Tales (`arte/referencia.jpg`), copiada para `godot/arte/fundo.jpg` e usada como fundo, sem mudanças.
- Por cima dela: luz da luminária tremendo, luz quente atrás do vidro, poeira no ar, chuva na plataforma, reflexo passando no vidro e sombra nas bordas.
- Os visitantes aparecem só como silhuetas atrás do vidro fosco, cada um com corpo e gestos próprios.
- Música, ambiente e efeitos foram compostos do zero por `godot/ferramentas/gerar_sons.py`.
- Fonte: DejaVu Serif (licença livre, em `godot/fontes/LICENCA-DejaVu.txt`).

## Projeto

- Godot 4.8, GDScript, renderizador Compatibilidade, projeto em `godot/`.
- Exportação **Web** para `index.html` (sem threads, app instalável ligado, ícones 144, 180 e 512).
- `godot/ferramentas/teste_toque.tscn` joga uma partida inteira só com toques e guarda prints. Não vai para a versão publicada.
