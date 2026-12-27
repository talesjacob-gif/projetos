# Protótipo Metalepsis B

**Contém a solução.** Vai do despertar à primeira resposta da outra presença e termina em um zoom simples. Ficam fora a Terra, a cooperação e os finais. O funcionamento está em [docs/design-do-jogo.md](docs/design-do-jogo.md).

## Regras da comparação

| Regra | Como está |
| --- | --- |
| Duração de 5 a 7 minutos | Estimativa, não medida com jogador. Quem já sabe tudo termina em cerca de 2 min 15 s, medido com toques automáticos; o resto é o tempo de descobrir. |
| Celular em pé, sem tela de girar | Sim. O aviso de girar da base do Estúdio foi retirado. |
| Toque de 44 x 44 pontos | O menor lado de uma área tem 84 unidades. No pior caso testado, 375 x 553, dá cerca de 48 pontos. As linhas do papel têm 47 de altura. |
| Quarta luz sempre reage | Sim. Nas 136 mesas possíveis acende exatamente um lado. |
| Pista a cada 3 tentativas, até 3 níveis | Sim, nas quatro luzes. |
| Progresso próprio | `user://metalepsis_b.cfg`, em projeto chamado `Metalepsis B`. |
| Sem arte paga, sons com licença | Sim. Registro no [README](README.md#origem-dos-recursos). |

## Conferência

Em `godot/`, com o Godot 4.8:

```sh
godot --headless --import
godot --headless -s teste_regras.gd
godot --headless -s teste_percurso.gd -- resposta     # ou silencio, insistente, pausa
```

| Item | Resultado | Situação |
| --- | --- | --- |
| Regras | 136 mesas. As três primeiras luzes têm saída, a quarta nunca | Passou |
| Percurso por toques simulados | Do despertar ao fim, respondendo e em silêncio | Passou |
| Insistência | Pistas 1, 2 e 3 após 3, 6 e 9 tentativas na quarta luz. Ninguém fica preso | Passou |
| Interrupção | Sair no meio do arraste pausa e devolve a peça | Passou |
| Exportação Web | Sem erro de código | Passou |
| Navegador | Chromium com toque simulado em 320 x 568, 375 x 553, 390 x 664, 390 x 844 e 430 x 932 | Passou |
| Partida inteira no navegador | Do despertar à tela final, respondendo, sem erro | Passou no Chromium |
| Som | O navegador inicia efeito e música logo após o primeiro toque. Ninguém ouviu ainda | Pendente de escuta |
| Fluidez | No Chromium sem placa de vídeo: 60 quadros por segundo na sala e de 30 a 34 no afastamento. Não vale como medida do iPhone | Pendente no iPhone |
| Sem rede | Reabriu e jogou depois da primeira visita, no Chromium | Passou no Chromium |
| Progresso | Fechar e abrir manteve a primeira luz e o papel, no Chromium | Passou no Chromium |
| Safari e iPhone de verdade | Toque, som, fluidez, áreas seguras e retorno ao jogo | Pendente |
| Compreensão, duração e vontade de continuar | Dependem da partida do Tales | Pendente |

Sem derrota: o jogo não tem relógio nem punição. Não há controle de volume na tela; use os botões do aparelho.

![Primeira luz, quarta luz, contato e afastamento](provas/percurso.png)

## Biblioteca aplicada

- `biblioteca/MANUAL.md`: uma novidade por luz, e a quarta combina o que as outras ensinaram.
- `biblioteca/QUALIDADE.md`: a tabela acima separa o que foi testado do que está pendente.
- `biblioteca/guias/LEIA-ME.md`: lido, sem mudança.
- `biblioteca/APPLE-DEVELOPER.md`: nenhum sinal depende só de cor ou som. Lado aceso, raios e anéis mudam a forma.
- `biblioteca/IDENTIDADE.md`: a marca do Estúdio não foi usada nem alterada. A paleta é só da arte do jogo.
- `biblioteca/guias/01-criacao-e-diversao.md`: observar sem ensinar virou o reflexo nos objetos parados, no lugar de instrução.
- `biblioteca/guias/02-narrativa-e-arte.md`: mapa de cenas com o que fica guardado, e a escolha de responder ou calar muda o afastamento.
- `biblioteca/guias/03-jogabilidade-e-controles.md`: peça acima do dedo, ímã no encaixe, toque diferente de arraste e cancelamento sem ação perdida.
- `biblioteca/guias/04-audio-animacao-e-efeitos.md`: cada som toca no instante da luz ou da peça, com música e efeitos em canais separados.
- `biblioteca/guias/05-programacao-e-desempenho.md`: regras separadas da tela, estados definidos e arquivo de progresso próprio.
- `biblioteca/guias/fontes/ink/WritingWithInk.md`: lida a parte 1, até textos variáveis. Trouxe a saída que evita ficar sem caminho: silêncio e insistência também avançam. O ink não foi instalado, porque a escolha é por ação.
- `biblioteca/GODOT.md`: projeto a partir da base, Godot 4.8, Compatibilidade, app instalável e nomes em português.
- `biblioteca/guias/fontes/godot/scene_organization.rst`: a sala não conhece o jogo, por isso a mesma cena serve às vizinhas.
- `biblioteca/guias/fontes/godot/input_examples.rst`: toque e arraste tratados por evento, seguindo um dedo só.
- `biblioteca/guias/fontes/godot/audio_buses.rst`: canais de música e efeitos com folga, sem efeitos de canal, que não funcionam no navegador neste modo.
- `biblioteca/guias/fontes/godot/general_optimization.rst`: as cerca de 1.500 salas são cópias de poucas imagens.
- `biblioteca/exemplos/README.md`: lido, sem mudança. Nenhum exemplo foi copiado.
- `biblioteca/ARTE.md` e `biblioteca/BLENDER.md`: não lidos. O índice dispensa os dois no protótipo.

O complemento que guarda o jogo para uso sem rede, em `export_presets.cfg`, veio do jogo Molho de Chaves, do próprio Estúdio.
