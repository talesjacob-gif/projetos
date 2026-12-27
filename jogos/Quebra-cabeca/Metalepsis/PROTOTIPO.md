# Protótipo Metalepsis B

**Contém a solução.** Vai do despertar à primeira resposta da outra presença e termina em um zoom simples. Ficam fora a Terra, a cooperação e os finais. O funcionamento está em [docs/design-do-jogo.md](docs/design-do-jogo.md).

## O que mudou

Tales jogou a versão com a esteira: entendeu o papel, mas achou a esteira difícil de levar a uma conversa entre todos os agentes, quis mais mistério e achou as três primeiras luzes fáceis demais.

| Pedido | O que foi feito |
| --- | --- |
| Comunicação que cresça para todos | Saiu a esteira. **A tela lembra:** toda tentativa deixa um rastro, e todas as salas escrevem na mesma tela sem saber |
| Mais mistério | A tela falha sozinha, aparecem rastros que ele não fez, e a quarta luz acende sem ele puxar a alavanca |
| Dificuldade crescente até a quarta | Três peças, uma dentro da outra, e a de fora gira as de dentro. Cada luz acrescenta uma dúvida nova |
| Zoom até escurecer por completo | Continua. Agora um rastro novo aparece em todas as telas no mesmo instante |

Continuam a sala, a mão que pega as peças, a impressora, a música e a tela de vidro que mais adiante poderá mostrar a Terra. Os gráficos perto da imagem de referência ficam para depois da aprovação.

## Conferência

Em `godot/`, com o Godot 4.8:

```sh
godot --headless --import
godot --headless -s teste_regras.gd
godot --headless -s teste_percurso.gd -- resposta     # ou rapido, repetir, chute, calado, reabrir, pausa
```

| Conferência | Resultado |
| --- | --- |
| Regras: 1.513 mesas possíveis | Luz 1 tem 3 soluções; luz 2 tem 1; cada passo da luz 3 tem 1; a quarta não tem nenhuma sem a outra sala. 0 falhas |
| Sete partidas simuladas, do despertar em diante: resposta, com pressa, repetir a alavanca, mesas ao acaso, parado, reabrir e pausa | 0 falhas |
| Avançar sem entender | Repetir a alavanca não acende a terceira nem abre a conversa. 60 mesas sorteadas acenderam só a primeira luz |
| Partida completa por toque no Chromium, 390 × 844 | Chegou ao preto total e à tela de fim, sem erro no console |
| Tamanhos 320 × 568 e 430 × 932 | A sala cabe inteira. Menor área de toque: 49,7 pontos |
| Reabrir com e sem internet | A partida continua |
| Fluidez, em computador sem placa de vídeo | 60 quadros por segundo na sala; entre 24 e 33 enquanto as salas se afastam |
| Volume dos sons | Nenhum arquivo estoura |
| **Não testado** | iPhone de verdade, Safari, a mistura dos sons ouvida por alguém, e se o jogo diverte e se faz entender. A duração também precisa de uma pessoa jogando |

Sem derrota: o jogo não tem relógio nem punição. Não há controle de volume na tela; use os botões do aparelho.

![Primeira luz, alguém escreve no meio, a quarta luz acende sozinha e as outras salas](provas/percurso.png)

## Biblioteca aplicada

- `biblioteca/MANUAL.md`: uma novidade por luz, e a quarta usa tudo o que as outras ensinaram.
- `biblioteca/QUALIDADE.md`: a tabela acima separa o que foi testado do que está pendente.
- `biblioteca/guias/LEIA-ME.md`: lido, sem mudança.
- `biblioteca/APPLE-DEVELOPER.md`: nenhum sinal depende só de cor ou som. Lado aceso, raios, figuras e a linha embaixo dos rastros daqui mudam a forma.
- `biblioteca/IDENTIDADE.md`: a marca do Estúdio não foi usada nem alterada. A paleta é só da arte do jogo.
- `biblioteca/guias/01-criacao-e-diversao.md`: observar sem ensinar virou o reflexo nos objetos parados, no lugar de instrução.
- `biblioteca/guias/02-narrativa-e-arte.md`: mapa de cenas com o que fica guardado, e a história contada pelo que o jogador faz.
- `biblioteca/guias/03-jogabilidade-e-controles.md`: peça acima do dedo, ímã no encaixe, peça solta que volta sozinha para o lugar, toque diferente de arraste e cancelamento sem ação perdida.
- `biblioteca/guias/04-audio-animacao-e-efeitos.md`: cada som toca no instante da luz ou da peça, com música e efeitos em canais separados.
- `biblioteca/guias/05-programacao-e-desempenho.md`: regras separadas da tela, estados definidos e arquivo de progresso próprio.
- `biblioteca/guias/fontes/ink/WritingWithInk.md`: lida a parte 1, até textos variáveis. Trouxe o cuidado de nunca deixar o jogador sem caminho: as pistas acompanham cada passo. O ink não foi instalado, porque a escolha é por ação.
- `biblioteca/GODOT.md`: projeto a partir da base, Godot 4.8, Compatibilidade, app instalável e nomes em português.
- `biblioteca/guias/fontes/godot/scene_organization.rst`: a sala não conhece o jogo, por isso a mesma cena serve às vizinhas.
- `biblioteca/guias/fontes/godot/input_examples.rst`: toque e arraste tratados por evento, seguindo um dedo só.
- `biblioteca/guias/fontes/godot/audio_buses.rst`: canais de música e efeitos com folga, sem efeitos de canal, que não funcionam no navegador neste modo.
- `biblioteca/guias/fontes/godot/general_optimization.rst`: as cerca de 1.500 salas são cópias de poucas imagens e, mais longe, um só efeito de poeira.
- `biblioteca/exemplos/README.md`: lido, sem mudança. Nenhum exemplo foi copiado.
- `biblioteca/referencias/06-projetos/metalepsis.md`: o papel que guarda as tentativas virou prova da história, e entraram testes de quem só repete um gesto ou chuta.
- `biblioteca/ARTE.md` e `biblioteca/BLENDER.md`: não lidos. O índice dispensa os dois no protótipo.

O complemento que guarda o jogo para uso sem rede, em `export_presets.cfg`, veio do jogo Molho de Chaves, do próprio Estúdio.
