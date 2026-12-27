# Molho de Chaves • o que acontece ao soltar o aro

[Área de objetos](../03-objetos/README.md) · [PDF com as partidas](../../../jogos/Quebra-cabeca/Molho-de-Chaves/provas/rotate-rings.pdf) · [Pedido e pareceres](https://github.com/talesjacob-gif/projetos/issues/99) · [Teste do gesto](../../../jogos/Quebra-cabeca/Molho-de-Chaves/godot/teste_gesto.gd)

| Campo | Registro |
| --- | --- |
| Pergunta | É possível conservar o peso do metal e o resultado de uma jogada quando muda a quantidade de eventos do dedo? |
| Fonte | Rotate Rings em [Unity, de workstate202](https://github.com/workstate202/rotate-rings/tree/fe327a781eb6c5a9db6e7e956d51ac63beb92e26) e [HTML, de rschieler](https://github.com/rschieler/RotateRings/tree/3edff9d1f0992e2898c0d0899bf416e5955d8ac8). Uso para comparação. Nenhuma licença para incorporar código ou arte dos jogos de referência foi presumida. A equivalência com o app de celular permanece incerta. |
| Trecho | Três fases de cada referência e quatro de Molho de Chaves no navegador, câmera fixa, em pé. O PDF mostra os momentos de decisão. Não se mediu a duração pelo tempo das capturas. |
| Observação | O conector na versão Unity e o ponto no HTML mostram onde parar. No Molho, o reflexo no metal competia com a pista e o olhal sugeria uma saída ainda bloqueada. |
| Comparação | Versão inicial [84bb6bb](https://github.com/talesjacob-gif/projetos/commit/84bb6bbdbba9ba2b67cd0cf6078f5d94f6ff532b) e [PR #123](https://github.com/talesjacob-gif/projetos/pull/123). A mesa, a câmera, a malha da chave e as fases foram preservadas. |
| Aparelho | Chromium 156, toque simulado a 390 × 844. Medidas de giro no Godot 4.8 com a física a 60 Hz. FPS, tato, som e compreensão no iPhone físico pendentes. |
| Decisão | Ajudar a concluir um movimento curto só se todos os nós couberem. Dar a pista visual no destino e reservar a abertura da porta para o fim de cada grupo de quatro fases. |

## Como repetir

1. Execute os [quatro testes do jogo](../../../jogos/Quebra-cabeca/Molho-de-Chaves/README.md#conferência-em-godot-48). Compare o avanço depois de 60° em meio segundo com e sem uma pausa de 250 ms. Varie só a frequência de eventos de toque.
2. Repita a aproximação até 14° do centro do nó da primeira fase. Confira o resultado da jogada. A tolerância do teste longe do alvo é de 0,1° de diferença entre as cadências.
3. Faça o movimento contrário de propósito, depois repita com um recuo quase imperceptível. Na fase 7, confira um aro com dois nós. Na fase 12, mova o parceiro que gira no sentido oposto.
4. Com uma pessoa nova, observe o primeiro gesto sem explicar o destino. Anote onde ela tentou soltar a peça, por que mudou de ideia e se percebeu o bloqueio. O roteiro da página 9 do PDF é uma proposta para este jogo.

## Histórico

| Versão | Problema observado | Mudança e evidência | Decisão |
| --- | --- | --- | --- |
| `84bb6bb` | O número de eventos mudava o avanço depois de soltar. | A 30, 60 e 120 eventos/s, o aro girou mais 17,36°, 9,15° e 4,71°. No teste perto do alvo ficou preso a 120. | Separar o teste do gesto do percurso que já resolvia as fases. |
| `556479a` | A pista do olhal competia com o primeiro nó. | [Primeira jogada](../../../jogos/Quebra-cabeca/Molho-de-Chaves/provas/primeiro-no.png) e [último aro](../../../jogos/Quebra-cabeca/Molho-de-Chaves/provas/ultimo-aro.png). Na prova de inércia, 11,69° nas três cadências e 0° com pausa. | Manter a estimativa de velocidade por tempo. A pista ainda precisa ser validada por jogadores. |
| Após o [parecer do PR #123](https://github.com/talesjacob-gif/projetos/issues/99#issuecomment-8119617118) | Uma oscilação ao soltar cancelava o embalo. | Com 0,25° de recuo o gesto continua. Com cinco recuos de 0,2° a intenção muda. | Usar o recuo acumulado. O limite de 0,65° é uma hipótese de ajuste para este jogo. |
