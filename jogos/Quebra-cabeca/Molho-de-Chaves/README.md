# Molho de Chaves

**[Jogar](https://talesjacob-gif.github.io/projetos/jogos/Quebra-cabeca/Molho-de-Chaves/)** · [Pedido na issue 99](https://github.com/talesjacob-gif/projetos/issues/99)

Gire um aro acompanhando a curva até a abertura cobrir os pontos luminosos. Dois arcos com setas giram em sentidos opostos. O olhal da chave é o último encaixe. Sem relógio ou penalidade. A cada quatro fases, a chave abre uma porta.

No Safari, use Compartilhar → Adicionar à Tela de Início. O progresso registra a fase, inclusive o jardim. O botão de reiniciar no jardim começa uma nova partida.

## Conferência em Godot 4.8

Dentro de godot/, execute em sequência

```sh
godot --headless --import
godot --headless -s teste.gd
godot --headless -s percurso.gd
```

O primeiro teste percorre os estados de remoção. Para cada par, mede a distância entre as linhas centrais dos tubos fechados e desconta os raios e o limite do erro entre amostras. Qualquer corte girado é subconjunto desse volume. Nos elos vizinhos verifica a troca de altura nos dois cruzamentos, os cortes iniciais e o espaço para levantar o elo. A inclinação oposta é equivalente à rotação de meia volta da grade. O teste não simula a dinâmica de uma corrente sob gravidade.

O segundo teste envia eventos de toque e arraste ao controlador, avança o relógio da simulação até o jardim, lê a gravação, reinicia e alterna o som. Usa um arquivo de teste separado.

## Evidência e limites

- Passou em Godot 4.8 sem tela — importação, geometria dos aros, soluções, progressão por 12 fases, reinício e gravação. As vistas em provas/ foram rasterizadas a partir das malhas e transformações da cena, sem interface ou sombras de tela.
- O Tales relatou anéis parecendo sombra. Causa provável, não confirmada em navegador: a mistura de fundo 2D, 3D e MSAA na mesma tela. Agora anéis e chave são desenhados num SubViewport transparente, sem MSAA, colado entre o fundo e os botões.
- Pendente no iPhone — cor e brilho dos anéis e da chave na tela, instalação offline, áreas seguras, suspensão, som, tempo de resposta com oito aros, legibilidade e percepção de dificuldade. Duração e diversão dependem de sessão com jogador.
- Derrota não se aplica. A chave usa pivô animado e olhal modelado. O teste geométrico dos aros não certifica a sustentação da chave durante todo gesto.

Mesa escolhida na issue, preservada em arte/referencia.jpg e usada em godot/mesa.jpg. Porta e jardim criados para o jogo. Música e efeitos originais gerados com Sound.
