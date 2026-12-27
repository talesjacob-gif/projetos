# Molho de Chaves

**[Jogar](https://talesjacob-gif.github.io/projetos/jogos/Quebra-cabeca/Molho-de-Chaves/)** · [Pedido na issue 99](https://github.com/talesjacob-gif/projetos/issues/99)

Gire um aro acompanhando a curva até a abertura cobrir os pontos luminosos. Dois arcos com setas giram em sentidos opostos. O olhal da chave é o último encaixe. Enquanto houver outros aros, o dourado para ao encostar no olhal. Inverta o giro para afastá-lo. Quando sobrar só o dourado, leve a ponta até a chave para soltá-la. Sem relógio ou penalidade. A cada quatro fases, a chave abre uma porta.

No Safari, use Compartilhar → Adicionar à Tela de Início. O progresso registra a fase, inclusive o jardim. O botão de reiniciar no jardim começa uma nova partida.

## O que observar ao jogar

O [comparativo em PDF](provas/rotate-rings.pdf) registra a versão anterior, `84bb6bb`. As capturas abaixo são da nova versão local em Chromium com toque simulado a 390 × 844.

<img src="provas/primeiro-no.png" alt="Primeira fase com a mão no aro vermelho e o ponto de luz no cruzamento esquerdo" width="220"> <img src="provas/ultimo-aro.png" alt="Apenas o aro dourado e o brilho na chave depois da saída do vermelho" width="220">

1. No primeiro giro, a mão e o reflexo mostram o trajeto e o destino. Depois de uma tentativa sem saída, a mão volta com três segundos de inatividade na primeira fase. A pista geral continua aos 30 segundos.
2. Experimente o dourado cedo. A ponta para no olhal com um som mais grave. O alvo junto à chave aparece só quando ela pode sair. Um brilho breve confirma cada soltura.
3. Ao soltar o dedo, uma aproximação de até 8° **da borda de um encaixe válido** pode terminar sozinha em 0,10 s. O giro no sentido da saída precisa ter pelo menos 2°. A ajuda considera todos os nós, inclusive no giro inverso de um par. A chave mantém sua regra própria.
4. Na fase 5 procure os dois nós de uma abertura larga. Nas fases com pares, observe as setas e o segundo aro ao tocar no primeiro.

## Conferência em Godot 4.8

Dentro de godot/, execute em sequência

```sh
godot --headless --import
godot --headless -s teste.gd
godot --headless -s percurso.gd
godot --headless -s teste_apoio.gd
godot --headless -s teste_gesto.gd
```

O primeiro teste percorre os estados de remoção. Para cada par, mede a distância entre as linhas centrais dos tubos fechados e desconta os raios e o limite do erro entre amostras. Qualquer corte girado é subconjunto desse volume. Nos elos vizinhos verifica a troca de altura nos dois cruzamentos, os cortes iniciais e o espaço para levantar o elo. A inclinação oposta é equivalente à rotação de meia volta da grade. O teste não simula a dinâmica de uma corrente sob gravidade.

O segundo teste envia eventos de toque e arraste ao controlador, avança o relógio da simulação até o jardim, lê a gravação, reinicia e alterna o som. Usa um arquivo de teste separado.

O terceiro teste verifica os dois sentidos em 98 configurações com mais de um aro nas 12 fases. Força um giro completo, inverte o movimento e testa a parada por inércia. Depois isola a última jogada e confere se a chave começa a cair no primeiro passo do encaixe. Em 42 instantes por saída, testa se arestas do aro perto do olhal atravessam a malha da chave. É uma verificação por amostragem.

O quarto repete a trajetória do relatório a 30, 60 e 120 eventos de toque por segundo com a física a 60 Hz. A velocidade usa o ângulo percorrido nos últimos 100 ms, incluindo o tempo parado. A tolerância de diferença no deslize deste teste é de 0,1°. Também cobre cancelamento, sentido contrário, toque simples, perda de foco e encaixe duplo por toque no próprio aro ou no parceiro. Um recuo de 0,25° preserva a intenção do gesto. Cinco recuos de 0,2° ultrapassam o limite de 0,65° e invertem a intenção. A peça acompanha o dedo em ambos os casos.

| Gesto simulado na fase 1 | Antes em 30 / 60 / 120 eventos por segundo | Agora nas três cadências |
| --- | --- | --- |
| 60° em meio segundo, soltar de imediato | Avançou mais 17,36° / 9,15° / 4,71° | Mais 11,69° |
| Mesmo movimento, segurar parado por 250 ms | Mais 1,13° / 0,44° / 0,06° | 0,00° |
| Parar a 14° do centro do alvo e soltar | Soltou / soltou / ficou preso | Soltou |

### Primeira visita e atualização sem rede

Na exportação Web, o [complemento do editor](godot/addons/partida_offline/plugin.gd) inclui o motor, a partida, a abertura e os ícones na instalação do cache do Godot 4.8. O navegador só troca de versão depois de guardar o conjunto. O complemento depende do modelo Web 4.8 e sinaliza erro se o formato mudar. Não edite os arquivos gerados à mão.

1. Com cache novo, aguarde a instalação online, avance à fase 2 e feche o jogo. Sem rede, abra o link com final `/Molho-de-Chaves/` e o endereço `index.html` do ícone. Confira a fase salva nos dois.
2. Na mesma origem e pasta, sirva a versão do PR #123 e depois a nova. Use `Cache-Control: max-age=3600` nos recursos e marque as respostas com a versão de origem. Confira a marca nos 14 arquivos instalados, incluindo `index.pck`. Feche as abas e reabra sem rede.
3. Repita interrompendo o download de `index.pck` durante a atualização. A versão anterior deve continuar jogável.

No Chromium local, o pacote `a3b5546` reabriu a fase 2 por `index.html`, mas o link da pasta falhou sem rede. Na atualização rápida a partir do PR #123, 8 dos 14 arquivos ainda eram da versão anterior. Com a correção, os 14 vieram da versão nova e ambos os endereços abriram offline. A interrupção simulada com HTTP 503 manteve o jogo anterior disponível por `index.html`. Falta testar no Safari do iPhone.

## Chave em 3D

Em uma tela de 390 × 844, a chave ocupa cerca de 86 × 210 pontos na fase 1 e 52 × 129 na fase 12. O diâmetro dos aros varia de aproximadamente 140 a 230 pontos. As aberturas variam com a fase e continuam calculadas no Godot.

![Fase 1 antes e depois, seguida da fase 12 antes e depois](provas/chaves.jpg)

A imagem compara recortes sem ampliação, primeiro da fase 1 e depois da 12. Em cada par, a chave anterior está à esquerda. À direita, o trevo tem três vãos separados, a haste reflete a luz e os dois dentes têm um recorte largo, como na [referência de estilo da issue](https://raw.githubusercontent.com/talesjacob-gif/projetos/cd5b74caa9b7fcc5d89bc053ab1cfc82a9c63dcd/1.jpg).

A [receita](modelos-3d/chave.py) adapta técnicas do [exemplo do Estúdio](../../../biblioteca/exemplos/modelo_blender). Com Python 3.13 e `bpy==5.3.1`, rode `python modelos-3d/chave.py` na pasta do jogo e reimporte o projeto. A receita gera `godot/modelos/chave.glb` em coordenadas do Godot, com o pivô original, sem texturas nem compressão. A sombra está nos vértices. O shader aplica o ouro e o reflexo.

- Chave com uma malha, um material e 6.268 triângulos em 143.044 bytes. Com oito aros, as peças 3D somam 36.988 triângulos.
- O teste geométrico confere o interior do olhal em oito direções. Mede a folga da malha contra o tubo circular completo em 65 posições de balanço, com margem para o deslocamento entre elas. Enquanto a chave está presa, o giro deixa ao menos 0,15 radiano de metal entre o ponto de apoio e o início do corte. No último aro, a ponta alcança o olhal e o encaixe se completa em 0,10 s com a chave já caindo.

## Evidência e limites
![Mesmo giro na fase 1. À esquerda, o olhal sem apoio. À direita, a ponta segura a chave.](provas/apoio.jpg)

- Godot 4.8 passou na importação, exportação Web e nos quatro testes. O percurso chegou ao jardim com 58 arrastes simulados.
- [Fases 1 e 12 de cima e de lado](provas/vistas.jpg) no Chromium com WebGL 2 e renderizador Compatibilidade. As capturas usam uma cópia de teste com a animação parada e a câmera girada nas laterais. Os arquivos `fase*-*.jpg` registram a versão anterior.
- Aros e chave apareceram com cor e brilho na primeira fase da exportação normal. O metal continua em um SubViewport transparente entre a mesa e os botões.
- Pendente no iPhone físico — brilho, toque, fluidez com oito aros, áreas seguras, som, suspensão e instalação offline. Duração, diversão e dificuldade percebida dependem de uma sessão com jogador. Não há derrota.

Mesa escolhida na issue, preservada em arte/referencia.jpg e usada em godot/mesa.jpg. Porta e jardim criados para o jogo. Música e efeitos originais gerados com Sound.
