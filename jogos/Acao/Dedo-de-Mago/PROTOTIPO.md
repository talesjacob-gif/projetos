# Parada 1 · Caminho de Pedra

**Pergunta para o teste** — Conjurar e depois arrastar é rápido e gostoso o suficiente para querer repetir?

Observe a primeira partida sem dar instruções. Veja se a pessoa levanta o dedo entre o traço e o lançamento, se consegue trocar de alvo e em que momento hesita. Pergunte se quer outra partida e por quê. Registre o aparelho e as observações na [issue #115](https://github.com/talesjacob-gif/projetos/issues/115).

## O que está em teste

- Cada estreia espera o jogador. Fogo (4–2–6), Luz (2–5–8) e Raio (1–2–3–5–7–8–9) aceitam os dois sentidos e um ponto a mais ou a menos quando o resultado é único. A dica some após três acertos e retorna em caso de erros repetidos.
- Um toque curto desfaz a magia pronta. Arrastar e soltar sobre o livro mantém a magia. A mira se antecipa ao dedo e só acompanha um alvo compatível. O círculo branco marca a janela inicial de um segundo para o crítico.
- A cada cinco acertos o multiplicador sobe até ×5. A cada dez, a próxima magia atinge todos os alvos do mesmo tipo. Os três cristais representam a vida.
- Há 44 alvos antes da Coroa de Gelo. O intervalo básico cai de 4,1 para 2,55 segundos e há pares a partir do 12º alvo. A vida aumenta após o 24º. O chefe troca as joias de posição e solta cristais menores.
- Quatro unidades de essência dão uma escolha entre três cartas. Os efeitos de área, travessia e salto crescem até o nível 5. O sorteio inclui as magias aprendidas e os amuletos disponíveis. Pólvora entra quando já há explosão para ampliar. Com o Ímã disponível mais cedo, cada nível dele dá 6% de essência extra para manter até 12 escolhas por fase. Tudo recomeça com a partida.

A etapa usa formas geométricas e efeitos de som provisórios. A arte definitiva, a trilha, as formas supremas, a economia, a progressão salva, as outras fases, a Torre e os placares ficam para a próxima parada. Não publicar este protótipo na versão principal.

## Verificação desta versão

| Critério | Resultado e evidência |
| --- | --- |
| Resposta de ação e regressão | Passou nos testes de lógica com Godot 4.8 estável. O script em `testes/partida.gd` envia eventos de toque e arraste, inclusive trajetórias rápidas, cancelamento, segundo dedo, seleção do alvo, erro, crítico e bônus coletivo. Confirma que as cartas esperam o fim do gesto. |
| Dificuldade e progressão | Passou no percurso automatizado com semente 115. Foram 11 escolhas, 149,8 s de simulação ativa, 31.350 pontos e vitória com os três cristais. O tempo exclui as escolhas e não estima a velocidade de uma pessoa. |
| Resultado e interrupção | Vitória, derrota, reinício e interrupção por perda de foco passaram na simulação. Pausa e retomada manuais passaram no Chromium. Pendente conferir troca de aplicativo e áudio no iPhone. |
| Legibilidade, toque e movimento | Chromium com toques simulados em 390 × 844, capturas também em 320 × 568 e 440 × 956. O traço e o lançamento não rolaram a página. Pendente conferir bordas, colisões e legibilidade em aparelhos reais. |
| Exportação e instalação | Godot 4.8 importou e exportou Web sem erros. O jogo abriu offline no Chromium local após recarregar online para preencher o cache. Pendente instalação, isolamento entre apps e uso offline no iPhone. |
| Progresso persistente | Não se aplica nesta parada. O protótipo testa uma única partida. |
| Primeira partida, diversão e fluidez | Pendentes de observação humana e medição da meta de 60 quadros por segundo no aparelho. |

### Revisão do Claude

Reproduzi a última joia quebrada por um ataque de grupo dirigido a um cristal menor. A partida ficava em jogo sem joias. Agora a verificação de vitória considera todos os alvos atingidos. O teste cobre esse caminho, o toque duplo ao desistir e a dica de Luz após dois disparos no vazio com um cristal mais próximo.

Para comparar a variedade, simulei 1.000 sequências de 11 escolhas ao acaso, com semente 115, duas magias aprendidas na primeira oferta e três nas demais. O trio Fogo, Luz e Raio apareceu em 8.648 das 11.000 ofertas anteriores e em 868 após o sorteio conjunto. A medição de desempenho no iPhone continua pendente.
