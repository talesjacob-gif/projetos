# Parada 1 · Caminho de Pedra

**Pergunta para o teste** — Conjurar e depois arrastar é rápido e gostoso o suficiente para querer repetir?

Observe a primeira partida sem dar instruções. Veja se a pessoa levanta o dedo entre o traço e o lançamento, se consegue trocar de alvo e em que momento hesita. Pergunte se quer outra partida e por quê. Registre o aparelho e as observações na [issue #115](https://github.com/talesjacob-gif/projetos/issues/115).

## O que está em teste

- A primeira aparição de uma magia nova espera o jogador. Nas partidas seguintes, o primeiro alvo aguarda o toque inicial. Fogo (4–2–6), Luz (2–5–8) e Raio (1–2–3–5–7–8–9) aceitam os dois sentidos e um ponto a mais ou a menos quando o resultado é único. A dica some após três acertos e retorna em caso de erros repetidos.
- Um toque curto desfaz a magia pronta. Arrastar e soltar sobre o livro mantém a magia. A mira se antecipa ao dedo e só acompanha um alvo compatível. O círculo branco marca a janela inicial de um segundo para o crítico.
- A cada cinco acertos o multiplicador sobe até ×5. A cada dez, a próxima magia atinge todos os alvos do mesmo tipo. Os três cristais representam a vida.
- Há 44 alvos antes da Coroa de Gelo. O intervalo básico cai de 4,1 para 2,55 segundos e há pares a partir do 12º alvo. A vida aumenta após o 24º. O chefe troca as joias de posição e solta cristais menores.
- Quatro unidades de essência dão uma escolha entre três cartas. Os efeitos de área, travessia e salto crescem até o nível 5. O sorteio inclui as magias aprendidas e os amuletos disponíveis. Pólvora entra quando já há explosão para ampliar. A Ampulheta reduz a velocidade de aproximação em 10% por nível, até 30%. O Ímã fica reservado para a etapa com moedas. As melhorias recomeçam a cada partida.

A etapa usa formas geométricas e efeitos de som provisórios. A arte definitiva, a trilha, as formas supremas, a economia, as outras fases, a Torre e os placares ficam para a próxima parada. Não publicar este protótipo na versão principal.

## Verificação desta versão

| Critério | Resultado e evidência |
| --- | --- |
| Resposta de ação e regressão | Passou nos testes de lógica com Godot 4.8 estável. O script em `testes/partida.gd` envia eventos de toque e arraste, inclusive trajetórias rápidas, cancelamento, segundo dedo, seleção do alvo, erro, crítico e bônus coletivo. Confirma que as cartas esperam o fim do gesto. |
| Dificuldade e progressão | Passou no percurso automatizado com semente 115. Foram 11 escolhas, 151,3 s de simulação ativa, 31.350 pontos e vitória com os três cristais. O tempo exclui as escolhas e não estima a velocidade de uma pessoa. |
| Resultado e interrupção | Vitória, derrota, reinício e interrupção por perda de foco passaram na simulação. Pausa e retomada manuais passaram no Chromium. Pendente conferir troca de aplicativo e áudio no iPhone. |
| Legibilidade, toque e movimento | Chromium com toques simultâneos simulados em 375 × 553, 390 × 664 e 390 × 844. O traço e o lançamento não rolaram a página. Pendente conferir bordas, colisões e legibilidade em aparelhos reais. |
| Exportação e instalação | Godot 4.8 importou e exportou Web sem erros. O jogo abriu offline no Chromium local após recarregar online para preencher o cache. Pendente instalação, isolamento entre apps e uso offline no iPhone. |
| Progresso persistente | O teste do Godot reabriu as lições e o recorde e verificou que as cartas foram zeradas. O Chromium reteve o primeiro acerto após recarregar a página. Pendente testar no iPhone. |
| Primeira partida, diversão e fluidez | Pendentes de observação humana e medição da meta de 60 quadros por segundo no aparelho. |

### Revisão do Claude

Reproduzi a última joia quebrada por um ataque de grupo dirigido a um cristal menor. A partida ficava em jogo sem joias. Agora a verificação de vitória considera todos os alvos atingidos. O teste cobre esse caminho, o toque duplo ao desistir e a dica de Luz após dois disparos no vazio com um cristal mais próximo.

Para comparar a variedade, simulei 1.000 sequências de 11 escolhas ao acaso, com semente 115, duas magias aprendidas na primeira oferta e três nas demais. O trio Fogo, Luz e Raio apareceu em 8.648 das 11.000 ofertas anteriores e em 868 após o sorteio conjunto. A medição de desempenho no iPhone continua pendente.

### Segunda revisão da fase 1

- O Godot usa o modo `expand` e reserva ao menos 1.280 unidades de altura. Não reproduzi o movimento invertido nas janelas curtas. Reproduzi o percurso reduzido de 80 unidades do cristal do chefe e ampliei o mínimo para 155. A coroa e as joias sobem juntas para abrir esse espaço.
- Somente o toque que começa em ponto ativo, magia pronta ou botão ocupa o controle. A mira solta o alvo quando o dedo volta ao livro. Quando aparece “Solte!”, o lançamento sai.
- A Coroa se parte durante 0,95 s sem novos ataques ou dano antes da tela de vitória. Verifiquei o quadro intermediário em uma cópia de teste em 375 × 553 e a vitória em uma partida completa no Chromium com 29.400 pontos.
- O arquivo local `user://dedo_de_mago_fase_1.cfg` guarda o melhor resultado e até três acertos por magia. Um acerto dispensa repetir a demonstração. Três dispensam a dica, que volta após erros. A ausência do arquivo inicia uma primeira partida.

#### Simulação de ritmo

Execute `godot --headless --script ../testes/ritmo.gd` na pasta `godot/` depois de importar. O teste usa 60 sementes por cenário, acerta sempre o alvo mais avançado, escolhe cartas ao acaso e ignora o tempo de escolha. Cada grupo simula ataques sempre críticos ou sempre comuns. Os tempos são médias de combate nas vitórias.

| Segundos por ataque | Vitórias com crítico | Duração | Vitórias sem crítico | Duração |
| --- | --- | --- | --- | --- |
| 1,7 | 60/60 | 109,0 s | 60/60 | 126,3 s |
| 2,2 | 60/60 | 136,3 s | 60/60 | 154,6 s |
| 2,7 | 59/60 | 166,3 s | 38/60 | 187,8 s |
| 3,2 | 51/60 | 193,5 s | 17/60 | 219,0 s |

Os intervalos básicos e a vida dos alvos permanecem iguais. A fase ainda pode durar menos de três minutos para quem acerta rápido e exigir muitos críticos no ritmo mais lento. Antes de ajustar, observar no iPhone o tempo entre lançamentos, as perdas de vida após o 24º alvo e a duração com as cartas.
