# Protótipo Metalepsis B

**Contém a solução.** Vai do despertar à primeira resposta da outra presença e termina em um zoom simples. Ficam fora a Terra, a cooperação e os finais. O funcionamento está em [docs/design-do-jogo.md](docs/design-do-jogo.md).

## O que mudou depois da comparação

Tales escolheu esta versão e pediu quatro correções. Três entram aqui; os gráficos perto da imagem de referência ficam para depois da aprovação do protótipo.

| Pedido | O que foi feito |
| --- | --- |
| Peças e alavanca grandes demais | Ficaram do tamanho da mão. Ele corre, pega, carrega, encaixa e puxa. A área de toque continua grande |
| Comunicação inexplicável | A conversa nasce da esteira que traz as peças: sinais estranhos, papel mandado, resposta, pedido e troca |
| Zoom até escurecer por completo | Um movimento só, até o preto, passando pelo depósito para onde todas as esteiras vão |
| As luzes numa tela | O painel virou uma tela de vidro escuro, que mais adiante poderá mostrar a Terra |

Saiu a escolha de ficar em silêncio na quarta luz: agora o contato só acontece por ação do jogador.

## Conferência

Em `godot/`, com o Godot 4.8:

```sh
godot --headless --import
godot --headless -s teste_regras.gd
godot --headless -s teste_percurso.gd -- resposta     # ou recusa, calado, insistente, pausa, reabrir, atrasado
```

| Conferência | Resultado |
| --- | --- |
| Regras: 136 mesas possíveis | As três primeiras luzes têm de 12 a 21 soluções; a quarta não tem nenhuma sem a outra sala. 0 falhas |
| Sete partidas simuladas, do despertar ao fim: resposta, peça errada, parado, insistência, pausa, reabrir cedo e papel lido tarde | 0 falhas |
| Partida completa por toque no Chromium, 390 × 844 | Chegou ao preto total, à tela de fim e recomeçou, sem erro no console |
| Tamanhos 320 × 568 e 430 × 932 | A sala cabe inteira. Menor área de toque: 49,7 pontos |
| Reabrir com e sem internet | A partida continua |
| Fluidez, em computador sem placa de vídeo | 60 quadros por segundo na sala; entre 23 e 45 no afastamento |
| Volume dos sons | Nenhum arquivo estoura |
| **Não testado** | iPhone de verdade, Safari, a mistura dos sons ouvida por alguém, e se o jogo diverte e se faz entender. A duração também precisa de uma pessoa jogando |

Sem derrota: o jogo não tem relógio nem punição. Não há controle de volume na tela; use os botões do aparelho.

![Esteira, papel de fora, pedido e troca](provas/percurso.png)

## Biblioteca aplicada

- `biblioteca/MANUAL.md`: uma novidade por luz, e a quarta usa tudo o que as outras ensinaram.
- `biblioteca/QUALIDADE.md`: a tabela acima separa o que foi testado do que está pendente.
- `biblioteca/guias/LEIA-ME.md`: lido, sem mudança.
- `biblioteca/APPLE-DEVELOPER.md`: nenhum sinal depende só de cor ou som. Lado aceso, raios, riscos e contorno vazio mudam a forma.
- `biblioteca/IDENTIDADE.md`: a marca do Estúdio não foi usada nem alterada. A paleta é só da arte do jogo.
- `biblioteca/guias/01-criacao-e-diversao.md`: observar sem ensinar virou o reflexo nos objetos parados, no lugar de instrução.
- `biblioteca/guias/02-narrativa-e-arte.md`: mapa de cenas com o que fica guardado, e a história contada pelo que o jogador faz.
- `biblioteca/guias/03-jogabilidade-e-controles.md`: peça acima do dedo, ímã no encaixe, esteira que para enquanto o dedo segura algo, toque diferente de arraste e cancelamento sem ação perdida.
- `biblioteca/guias/04-audio-animacao-e-efeitos.md`: cada som toca no instante da luz ou da peça, com música e efeitos em canais separados.
- `biblioteca/guias/05-programacao-e-desempenho.md`: regras separadas da tela, estados definidos e arquivo de progresso próprio.
- `biblioteca/guias/fontes/ink/WritingWithInk.md`: lida a parte 1, até textos variáveis. Trouxe o cuidado de nunca deixar o jogador sem caminho: as pistas acompanham cada passo. O ink não foi instalado, porque a escolha é por ação.
- `biblioteca/GODOT.md`: projeto a partir da base, Godot 4.8, Compatibilidade, app instalável e nomes em português.
- `biblioteca/guias/fontes/godot/scene_organization.rst`: a sala não conhece o jogo, por isso a mesma cena serve às vizinhas.
- `biblioteca/guias/fontes/godot/input_examples.rst`: toque e arraste tratados por evento, seguindo um dedo só.
- `biblioteca/guias/fontes/godot/audio_buses.rst`: canais de música e efeitos com folga, sem efeitos de canal, que não funcionam no navegador neste modo.
- `biblioteca/guias/fontes/godot/general_optimization.rst`: as cerca de 1.500 salas são cópias de poucas imagens e, mais longe, um só efeito de poeira.
- `biblioteca/exemplos/README.md`: lido, sem mudança. Nenhum exemplo foi copiado.
- `biblioteca/ARTE.md` e `biblioteca/BLENDER.md`: não lidos. O índice dispensa os dois no protótipo.

O complemento que guarda o jogo para uso sem rede, em `export_presets.cfg`, veio do jogo Molho de Chaves, do próprio Estúdio.
