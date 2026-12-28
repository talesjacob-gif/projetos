# Protótipo Metalepsis B

**Contém a solução.** Tem os capítulos 1 e 2 e a abertura do 3, em formas simples. Ficam fora o resto do capítulo 3, os finais e o vídeo definitivo da Terra. O funcionamento está em [docs/design-do-jogo.md](docs/design-do-jogo.md).

## O que mudou

Tales jogou a versão anterior, não conseguiu terminar o capítulo 2 e apontou os defeitos um a um. Agora a comunicação é uma só, do começo ao fim: **lugar vazio é pedido, peça é resposta.**

| O que Tales apontou | O que foi feito |
| --- | --- |
| "O que são registros?" e o papel já vinha escrito | "REGISTROS" está na impressora. O papel começa em branco em toda tentativa e ganha uma linha por puxada da alavanca |
| O cabo estava cortado | Um fio só, da alavanca até o painel |
| Não dava para saber de onde sai o símbolo grande, o médio e o pequeno | Encaixes de três tamanhos. A peça muda de tamanho ao entrar e aparece assim na tela |
| Os textos confundiam ou pareciam alguém ensinando | Antes do acerto, só sinais visuais. Depois dele, um pensamento curto confirma |
| Na terceira luz, deduzir que é uma figura e logo depois a outra | A primeira deixa meia luz acesa, e a marca da segunda pisca |
| "Como que os outros têm peças diferentes?" | Todas as salas têm as mesmas cinco peças, uma de cada. A quarta luz pede duas iguais |
| Uma cor para cada pessoa não fazia sentido | Duas cores: amarelo é o que é dele, azul é o que veio de fora |
| Decifrar palavras era complicado | Saiu. O capítulo 2 são quatro pedidos na tela de todos, cada um precisando de mais gente |
| Eles precisam cooperar para achar a saída | Cada pedido completo abre mais uma fresta na tela. Ninguém consegue sozinho |
| Pular no tempo e mostrar a comunicação já pronta | O número da tentativa dispara até 4.812, a tela enche de conversas e aparece uma figura enorme, em que só falta a peça dele |
| Não conseguiu terminar | A dica fica mais forte com erros ou tempo parado, até mostrar qual peça vai em qual lugar |

Saíram a estrela, a intromissão na terceira luz, a frase secreta, os nomes dos presos e a repetição de dias no capítulo 2. O filme da Terra continua guardado para o resto do capítulo 3.

## Conferência

Em `godot/`, com o Godot 4.8:

```sh
godot --headless --import
godot --headless -s teste_regras.gd
godot --headless -s teste_percurso.gd -- capitulo_1   # ou ajuda_antes, repetir, chute, dicas, reabrir, pausa, maos, capitulo_2, dois_dicas, dois_reabrir, conversa, conversa_b, terra
```

| Conferência | Resultado |
| --- | --- |
| Regras: 1.513 mesas possíveis | Cada mesa escreve uma figura diferente, e só uma serve em cada passo das três primeiras luzes. De qualquer mesa, a dica leva até a primeira marca da segunda luz |
| Pedidos: 2.000 sorteados | Ele nunca completa sozinho, os outros sempre esperam a peça dele, e todos terminam |
| Formas: todas as combinações, em todos os giros | Nenhuma encosta na borda da que a envolve |
| Quatorze partidas simuladas, dos três capítulos, da pausa, dos controles e do filme da Terra | 0 falhas |
| Jogar sem saber nada, seguindo só as dicas | Os capítulos 1 e 2 terminam |
| Avançar sem entender | Repetir a alavanca não acende nada novo. No capítulo 1, 60 mesas ao acaso não passam da primeira luz |
| Fechar e reabrir em cada etapa | A partida continua igual, também sem internet |
| Alcance do braço | A mão chega a todas as peças, encaixes, alavanca e luminária sem o braço mudar de tamanho |
| Os três capítulos e o filme da Terra, por toque no Chromium | Chegaram ao fim, sem erro no console |
| Tamanhos 320 × 568, 390 × 844 e 430 × 932 | A sala, o papel e a conversa cabem inteiros. Na menor tela, a menor área de toque nova tem 48 pontos |
| Fluidez, em computador sem placa de vídeo | De 36 a 56 quadros por segundo na sala, de 37 a 50 com dezenas de peças chegando, e de 15 a 25 enquanto as salas se afastam |
| Volume, medido na saída do jogo | Somados, os sons não distorcem em nenhum dos três capítulos nem na Terra |
| **Não testado** | Esta versão num celular de verdade, a duração com uma pessoa jogando, e se o jogo diverte e se faz entender |

Sem derrota: não há relógio nem limite de puxadas. Não há controle de volume na tela; use os botões do aparelho.

Para testar só o segundo capítulo no navegador, termine o endereço com `#capitulo2`. Com `#capitulo3`, ele abre depois do salto. Com `#terra`, o jogo vai direto ao filme.

![A quarta luz pede duas peças iguais; a fila em que só falta a dele; dezenas de peças e a fresta maior; a figura enorme](provas/percurso.png)

## Biblioteca aplicada

- `biblioteca/MANUAL.md`: uma novidade por luz e por pedido, sempre com a mesma regra.
- `biblioteca/QUALIDADE.md`: a tabela acima separa o que foi testado do que está pendente.
- `biblioteca/guias/LEIA-ME.md`: lido, sem mudança.
- `biblioteca/APPLE-DEVELOPER.md`: nenhum sinal depende só de cor ou som. Lado aceso, raios, figuras e a linha embaixo dos rastros daqui mudam a forma. Um lugar vazio é tracejado, e uma peça é cheia.
- `biblioteca/IDENTIDADE.md`: a marca do Estúdio não foi usada nem alterada. A paleta é só da arte do jogo.
- `biblioteca/guias/01-criacao-e-diversao.md`: observar sem ensinar virou o reflexo nos objetos parados, no lugar de instrução.
- `biblioteca/guias/02-narrativa-e-arte.md`: mapa de cenas com o que fica guardado, e a história contada pelo que o jogador faz.
- `biblioteca/guias/03-jogabilidade-e-controles.md`: peça acima do dedo, ímã no encaixe, peça solta que volta sozinha para o lugar, toque diferente de arraste e cancelamento sem ação perdida.
- `biblioteca/guias/04-audio-animacao-e-efeitos.md`: cada som toca no instante da luz ou da peça, com música e efeitos em canais separados.
- `biblioteca/guias/05-programacao-e-desempenho.md`: regras de cada capítulo separadas da tela, estados definidos e arquivo de progresso próprio.
- `biblioteca/guias/fontes/ink/WritingWithInk.md`: lida a parte 1, até textos variáveis. Trouxe o cuidado de nunca deixar o jogador sem caminho: as dicas acompanham cada passo. O ink não foi instalado, porque a conversa é curta.
- `biblioteca/GODOT.md`: projeto a partir da base, Godot 4.8, Compatibilidade, app instalável e nomes em português.
- `biblioteca/guias/fontes/godot/scene_organization.rst`: a sala não conhece o jogo, por isso a mesma cena serve às vizinhas.
- `biblioteca/guias/fontes/godot/input_examples.rst`: toque e arraste tratados por evento, seguindo um dedo só.
- `biblioteca/guias/fontes/godot/audio_buses.rst`: canais de música e efeitos com folga, sem efeitos de canal, que não funcionam no navegador neste modo.
- `biblioteca/guias/fontes/godot/general_optimization.rst`: as cerca de 1.500 salas são cópias de poucas imagens e, mais longe, um só efeito de poeira.
- `biblioteca/exemplos/README.md`: lido, sem mudança. Nenhum exemplo foi copiado.
- `biblioteca/referencias/06-projetos/metalepsis.md`: o papel que guarda as tentativas virou prova da história, e entraram testes de quem só repete um gesto ou chuta.
- `biblioteca/ARTE.md` e `biblioteca/BLENDER.md`: não lidos. O índice dispensa os dois no protótipo.

O complemento que guarda o jogo para uso sem rede, em `export_presets.cfg`, veio do jogo Molho de Chaves, do próprio Estúdio.
