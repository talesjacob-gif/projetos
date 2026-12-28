# Protótipo Metalepsis B

**Contém a solução.** Tem os capítulos 1 e 2 e a abertura do 3, em formas simples. Ficam fora o resto do capítulo 3, os finais e o vídeo definitivo da Terra. O funcionamento está em [docs/design-do-jogo.md](docs/design-do-jogo.md).

## O que mudou

Tales achou a decodificação complicada e redefiniu o capítulo 2: os símbolos são as anotações de cada preso, e entendê-las encerra o capítulo. O 3 começa muito tempo depois, com conversas complexas, como no caso real.

| Pedido | O que foi feito |
| --- | --- |
| Símbolos como anotações de cada preso | O papel tem uma página para cada um dos três, na cor dele |
| Decifrar com menos esforço | Cinco palavras em vez de nove. O jogador completa a lacuna entre três opções e sabe na hora se acertou |
| O capítulo 2 acaba depois da decodificação | Ele escreve a primeira anotação dele, e os três respondem |
| O capítulo 3 começa muito tempo depois | O número da tentativa dispara de 4 até 4.812 |
| Conversas complexas | Abertura do capítulo 3: três presos com jeitos diferentes discutem um plano, e o jogador responde |

O filme da Terra saiu do fim do capítulo 2 e passa a ser do 3. A frase secreta continua abrindo a tela desde a tentativa nº 1.

## Conferência

Em `godot/`, com o Godot 4.8:

```sh
godot --headless --import
godot --headless -s teste_regras.gd
godot --headless -s teste_percurso.gd -- resposta     # ou rapido, repetir, chute, calado, reabrir, pausa, maos, senha, dias, dias_ate_o_fim, dias_parado, dias_reabrir, conversa, conversa_b
```

| Conferência | Resultado |
| --- | --- |
| Regras: 1.513 mesas possíveis | No capítulo 1, cada passo de luz tem 1 ou 2 soluções, e as marcas da quarta não têm nenhuma sem a outra sala. 0 falhas |
| Sorteio do capítulo 2: 2.400 dias | Todos têm solução, sem figura repetida nem igual a uma palavra |
| Anotações | Decifrando ou não, nenhuma página perde um símbolo por ler. As cinco palavras aparecem até o fim do dia 3 |
| Formas: todas as combinações, em todos os giros | Nenhuma encosta na borda da que a envolve |
| Quinze partidas simuladas: seis no capítulo 1, quatro no 2, duas no 3, a senha na primeira tentativa, uma dos controles e uma da pausa | 0 falhas |
| Avançar sem entender | Repetir a alavanca ou ficar parado não leva ao fim. No capítulo 1, 60 mesas ao acaso não passam da primeira luz |
| Alcance do braço | A mão chega a todas as peças, encaixes, alavanca e luminária sem o braço mudar de tamanho |
| Capítulos 1 e 2, o salto, a abertura do 3 e o filme da Terra, por toque no Chromium | Chegaram ao fim, sem erro no console |
| Tamanhos 320 × 568, 390 × 844 e 430 × 932 | A sala, o papel e a conversa cabem inteiros. Na menor tela, a menor área de toque nova tem 49 pontos |
| Reabrir com e sem internet | A partida continua |
| Fluidez, em computador sem placa de vídeo | Cerca de 50 quadros por segundo na sala, 40 na conversa, entre 32 e 60 na Terra e cerca de 20 enquanto as salas se afastam |
| Volume, medido na saída do jogo | Somados, os sons não distorcem em nenhum dos três capítulos nem na Terra |
| Modo silencioso do iPhone | O jogo pede ao aparelho para tocar mesmo assim. Tales confirmou que o som funcionou |
| **Não testado** | Estas mudanças num celular de verdade, a duração com uma pessoa jogando, e se o jogo diverte e se faz entender |

Sem derrota: não há relógio nem limite de puxadas. Não há controle de volume na tela; use os botões do aparelho.

Para testar só o segundo capítulo no navegador, termine o endereço com `#capitulo2`. Com `#capitulo3`, ele abre depois do salto. Com `#terra`, o jogo vai direto ao filme.

![Uma página de anotações com lacunas; os três respondem à primeira anotação dele; o salto no tempo; a conversa do capítulo 3](provas/percurso.png)

## Biblioteca aplicada

- `biblioteca/MANUAL.md`: uma novidade por luz ou por tentativa, e a última usa tudo o que as outras ensinaram.
- `biblioteca/QUALIDADE.md`: a tabela acima separa o que foi testado do que está pendente.
- `biblioteca/guias/LEIA-ME.md`: lido, sem mudança.
- `biblioteca/APPLE-DEVELOPER.md`: nenhum sinal depende só de cor ou som. Lado aceso, raios, figuras e a linha embaixo dos rastros daqui mudam a forma. No capítulo 2, os símbolos da mesma frase são ligados por uma linha.
- `biblioteca/IDENTIDADE.md`: a marca do Estúdio não foi usada nem alterada. A paleta é só da arte do jogo.
- `biblioteca/guias/01-criacao-e-diversao.md`: observar sem ensinar virou o reflexo nos objetos parados, no lugar de instrução.
- `biblioteca/guias/02-narrativa-e-arte.md`: mapa de cenas com o que fica guardado, e a história contada pelo que o jogador faz.
- `biblioteca/guias/03-jogabilidade-e-controles.md`: peça acima do dedo, ímã no encaixe, peça solta que volta sozinha para o lugar, toque diferente de arraste e cancelamento sem ação perdida.
- `biblioteca/guias/04-audio-animacao-e-efeitos.md`: cada som toca no instante da luz ou da peça, com música e efeitos em canais separados.
- `biblioteca/guias/05-programacao-e-desempenho.md`: regras de cada capítulo separadas da tela, estados definidos e arquivo de progresso próprio.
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
