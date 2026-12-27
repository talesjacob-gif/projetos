# Protótipo Metalepsis B

**Contém a solução.** Tem os capítulos 1 e 2, em formas simples. Ficam fora o capítulo 3, os finais e o vídeo definitivo da Terra. O funcionamento está em [docs/design-do-jogo.md](docs/design-do-jogo.md).

## O que mudou

Tales jogou a versão anterior e pediu uma comunicação só por símbolos, a descoberta no fim do primeiro capítulo e tentativas iguais, em que só o jogador evolui. Os dois capítulos foram refeitos.

| Pedido | O que foi feito |
| --- | --- |
| No painel só pode haver símbolos | Nenhuma letra aparece na tela. Símbolos combinados formam nove palavras |
| Reconhecer padrões nos registros | No papel, tocar num símbolo mostra onde e quando ele apareceu. O jogador escolhe o significado, e três certos se confirmam juntos |
| Descobrir no capítulo 1 que dá para se comunicar | A quarta luz pede uma peça que não existe na sala. O jogador deixa o meio vazio, e a peça aparece sozinha. O afastamento mostra quem a colocou |
| "Tentativa nº" a cada quatro luzes | Cada dia acaba com as quatro luzes, e a tela preta mostra o número do próximo |
| Tentativas iguais, só com outras formas | Saíram o limite de puxadas, a peça desbloqueada, a quinta marca na parede e as lições em ordem |
| Dar para sair já na primeira tentativa | Uma frase de três figuras abre a tela em qualquer tentativa. Ninguém diz a frase inteira |
| Capítulo 2 até o vídeo da Terra | A tela se abre e passa um filme provisório de 43 segundos, feito em código |

## Conferência

Em `godot/`, com o Godot 4.8:

```sh
godot --headless --import
godot --headless -s teste_regras.gd
godot --headless -s teste_percurso.gd -- resposta     # ou rapido, repetir, chute, calado, reabrir, pausa, maos, senha, dias, dias_ate_o_fim, dias_parado, dias_reabrir
```

| Conferência | Resultado |
| --- | --- |
| Regras: 1.513 mesas possíveis | No capítulo 1, cada passo de luz tem 1 ou 2 soluções, e as marcas da quarta não têm nenhuma sem a outra sala. 0 falhas |
| Sorteio do capítulo 2: 2.400 dias | Todos têm solução, sem figura repetida nem igual a uma palavra |
| Língua | Toda palavra aparece em pelo menos duas frases. Uma pessoa sabe o começo da senha, outra sabe o fim, e ninguém diz a frase inteira |
| Formas: todas as combinações, em todos os giros | Nenhuma encosta na borda da que a envolve |
| Treze partidas simuladas: seis no capítulo 1, quatro no 2, a senha na primeira tentativa, uma dos controles e uma da pausa | 0 falhas |
| Avançar sem entender | Repetir a alavanca ou ficar parado não leva ao fim. No capítulo 1, 60 mesas ao acaso não passam da primeira luz |
| Alcance do braço | A mão chega a todas as peças, encaixes, alavanca e luminária sem o braço mudar de tamanho |
| Capítulo 1, um dia do capítulo 2, a senha e a Terra, por toque no Chromium | Chegaram ao fim, sem erro no console |
| Tamanho 320 × 568 | A sala e o papel cabem inteiros. Menor área de toque: 46 pontos |
| Reabrir com e sem internet | A partida continua |
| Fluidez, em computador sem placa de vídeo | 48 quadros por segundo na sala, entre 32 e 60 na Terra e cerca de 20 enquanto as salas se afastam |
| Volume, medido na saída do jogo | O começo ficou cerca de 16 dB mais alto. Somados, os sons não distorcem no capítulo 1, em um dia do capítulo 2 nem na Terra |
| Modo silencioso do iPhone | O jogo pede ao aparelho para tocar mesmo assim, onde o Safari aceita esse pedido. Simulado aqui, falta confirmar num iPhone |
| **Não testado** | iPhone de verdade, Safari, a mistura dos sons ouvida por alguém, e se o jogo diverte e se faz entender. A duração também precisa de uma pessoa jogando |

Sem derrota: não há relógio nem limite de puxadas. Não há controle de volume na tela; use os botões do aparelho.

Para testar só o segundo capítulo no navegador, termine o endereço com `#capitulo2`. Com `#terra`, o jogo vai direto ao filme.

![A peça que não existe aqui aparece sozinha; a pessoa ao lado tem essa peça; o papel compara os símbolos; a Terra](provas/percurso.png)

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
