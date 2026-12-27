# Molho de Chaves

**[Jogar](https://talesjacob-gif.github.io/projetos/jogos/Quebra-cabeca/Molho-de-Chaves/)** · [Pedido na issue 99](https://github.com/talesjacob-gif/projetos/issues/99)

Gire um aro acompanhando a curva até a abertura cobrir os pontos luminosos. Dois arcos com setas giram em sentidos opostos. O olhal da chave é o último encaixe. Enquanto houver outros aros, o dourado para ao encostar no olhal. Inverta o giro para afastá-lo. Quando sobrar só o dourado, leve a ponta até a chave para soltá-la. Sem relógio ou penalidade. A cada quatro fases, a chave abre uma porta.

No Safari, use Compartilhar → Adicionar à Tela de Início. O progresso registra a fase, inclusive o jardim. O botão de reiniciar no jardim começa uma nova partida.

## Conferência em Godot 4.8

Dentro de godot/, execute em sequência

```sh
godot --headless --import
godot --headless -s teste.gd
godot --headless -s percurso.gd
godot --headless -s teste_apoio.gd
```

O primeiro teste percorre os estados de remoção. Para cada par, mede a distância entre as linhas centrais dos tubos fechados e desconta os raios e o limite do erro entre amostras. Qualquer corte girado é subconjunto desse volume. Nos elos vizinhos verifica a troca de altura nos dois cruzamentos, os cortes iniciais e o espaço para levantar o elo. A inclinação oposta é equivalente à rotação de meia volta da grade. O teste não simula a dinâmica de uma corrente sob gravidade.

O segundo teste envia eventos de toque e arraste ao controlador, avança o relógio da simulação até o jardim, lê a gravação, reinicia e alterna o som. Usa um arquivo de teste separado.

O terceiro teste verifica os dois sentidos nas 12 fases. Força um giro completo, inverte o movimento e testa a parada por inércia. Depois isola a última jogada e confere se a chave começa a cair no primeiro passo do encaixe. Em 42 instantes por saída, testa se arestas do aro perto do olhal atravessam a malha da chave. É uma verificação por amostragem.

## Chave em 3D

Em uma tela de 390 × 844, a chave ocupa cerca de 86 × 210 pontos na fase 1 e 52 × 129 na fase 12. O diâmetro dos aros varia de aproximadamente 140 a 230 pontos. As aberturas variam com a fase e continuam calculadas no Godot.

![Fase 1 antes e depois, seguida da fase 12 antes e depois](provas/chaves.jpg)

A imagem compara recortes sem ampliação, primeiro da fase 1 e depois da 12. Em cada par, a chave anterior está à esquerda. À direita, o trevo tem três vãos separados, a haste reflete a luz e os dois dentes têm um recorte largo, como na [referência de estilo da issue](https://raw.githubusercontent.com/talesjacob-gif/projetos/cd5b74caa9b7fcc5d89bc053ab1cfc82a9c63dcd/1.jpg).

A [receita](modelos-3d/chave.py) adapta técnicas do [exemplo do Estúdio](../../../biblioteca/exemplos/modelo_blender). Com Python 3.13 e `bpy==5.3.1`, rode `python modelos-3d/chave.py` na pasta do jogo e reimporte o projeto. A receita gera `godot/modelos/chave.glb` em coordenadas do Godot, com o pivô original, sem texturas nem compressão. A sombra está nos vértices. O shader aplica o ouro e o reflexo.

- Chave com uma malha, um material e 6.268 triângulos em 143.044 bytes. Com oito aros, as peças 3D somam 36.988 triângulos.
- O teste geométrico confere o interior do olhal em oito direções. Mede a folga da malha contra o tubo circular completo em 65 posições de balanço, com margem para o deslocamento entre elas. Enquanto a chave está presa, o giro deixa ao menos 0,15 radiano de metal entre o ponto de apoio e o início do corte. No último aro, a ponta alcança o olhal e o encaixe se completa em 0,10 s com a chave já caindo.

## Evidência e limites
![Mesmo giro na fase 1. À esquerda, o olhal sem apoio. À direita, a ponta segura a chave.](provas/apoio.jpg)

- Godot 4.8 passou na importação, exportação Web e nos três testes. O percurso chegou ao jardim com 58 arrastes simulados.
- [Fases 1 e 12 de cima e de lado](provas/vistas.jpg) no Chromium com WebGL 2 e renderizador Compatibilidade. As capturas usam uma cópia de teste com a animação parada e a câmera girada nas laterais. Os arquivos `fase*-*.jpg` registram a versão anterior.
- Aros e chave apareceram com cor e brilho na primeira fase da exportação normal. O metal continua em um SubViewport transparente entre a mesa e os botões.
- Pendente no iPhone físico — brilho, toque, fluidez com oito aros, áreas seguras, som, suspensão e instalação offline. Duração, diversão e dificuldade percebida dependem de uma sessão com jogador. Não há derrota.

Mesa escolhida na issue, preservada em arte/referencia.jpg e usada em godot/mesa.jpg. Porta e jardim criados para o jogo. Música e efeitos originais gerados com Sound.
