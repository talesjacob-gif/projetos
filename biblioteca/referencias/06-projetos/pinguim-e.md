# Pinguim E · como o filhote dá um passo?

[Seis áreas](../../REFERENCIAS.md) · [Histórico de estudos](README.md) · [Abrir o teste isolado](../../../ferramentas/estudio-personagens/pinguim-e/README.md) · [Comparar A, B e C](../../../ferramentas/estudio-personagens/comparar/README.md)

<img src="../../../ferramentas/estudio-personagens/pinguim-e/frente.png" width="205" alt="Pinguim E na tela vertical do teste de movimento">

**Conclusão desta revisão** · Na caminhada simulada, cada pata permanece em apoio por cerca de 63% do ciclo. Em repouso, o olhar acompanha o alvo antes do pescoço e do tronco. Vamos preservar esta versão para comparação até medir uma filmagem autorizada e testar no iPhone físico. O personagem continua separado do jogo.

## Marcha

O [controlador da versão E](https://github.com/talesjacob-gif/projetos/blob/7027c0fc5fa074710ed30c248521e9d4afc93242/ferramentas/estudio-personagens/pinguim-e/web/movimento.js) foi executado a 60 Hz sem toque. O quadro 1 corresponde à primeira atualização após **Andar**. O [medidor](../../../ferramentas/estudio-personagens/pinguim-e/medir.mjs) considera a pata no ar quando ela está ativa e a elevação programada supera `0,000001`. A contagem começa no primeiro pouso observado e descarta o primeiro ciclo completo de cada lado.

| Pata | Contato | Saída | Próximo contato | Apoio no ciclo |
| --- | ---: | ---: | ---: | ---: |
| Direita | 84 | 118 | 138 | 63,0% |
| Direita | 138 | 170 | 189 | 62,7% |
| Direita | 189 | 223 | 243 | 63,0% |
| Esquerda | 111 | 145 | 164 | 64,2% |
| Esquerda | 164 | 196 | 216 | 61,5% |
| Esquerda | 216 | 249 | 268 | 63,5% |

No primeiro exemplo, foram 34 quadros em apoio num ciclo de 54. O menor intervalo de amostragem é 1/60 s. Uma diferença de um quadro já representa quase dois pontos percentuais do ciclo. Evite ajustar uma pata por diferenças pequenas nesta amostra.

A medida descreve a fase programada de apoio. O contato visível dos dedos ainda exige inspeção de perfil. Siga o [protocolo de filmagem e observação](../01-animais/README.md) para comparar com um filhote de pinguim-imperador. O AnimalTrack foi identificado na busca por fontes. Nenhuma filmagem externa entrou nesta medição.

## Olhar

Em um segundo ensaio, com o filhote parado, o alvo virtual passa do centro para `x = 1`, `y = 0` no início da simulação. O primeiro quadro em que cada sinal alcança metade do valor final indica a ordem das respostas.

| Sinal interno | Quadro | Tempo simulado |
| --- | ---: | ---: |
| Olhar · `gazeX` | 2 | 33 ms |
| Pescoço · `neckX` | 7 | 117 ms |
| Tronco · `lean` | 17 | 283 ms |

Os tempos descrevem valores internos do controlador. A latência da tela, a posição aparente das pupilas e a [expressão percebida](../05-expressoes/README.md) exigem outros testes.

## Ombros e custo visual

A versão C usa a pintura frontal. O perfil e o dorso da versão E são interpretações. O gerador une as nadadeiras ao tronco. A malha tem 46.582 vértices, 93.044 triângulos e 25 ossos. A penugem pode acrescentar até 94.000 triângulos. Compare a [dobra do ombro](../04-modelagem/README.md) com a mesma pose e a mesma luz antes de reduzir o detalhe.

## Como repetir

Na raiz do repositório, com Node.js 22 ou mais recente, execute os comandos abaixo. O primeiro mede a marcha e o olhar. O segundo testa os apoios, o enquadramento e os pesos da malha.

```sh
cd ferramentas/estudio-personagens/pinguim-e
node medir.mjs
npm test
```

## Teste no iPhone

No [ensaio guiado](../../../ferramentas/estudio-personagens/pinguim-e/README.md#teste-de-30-segundos), compare **Completa** e **Leve** sem mudar a orientação. Repita invertendo a ordem para observar possíveis efeitos de aquecimento. Confira se a silhueta e a dobra dos ombros continuam legíveis no tamanho de jogo. Para testar o toque físico, repita o roteiro em modo livre a 1×. Em uma nova orientação, recomece a comparação.

| Tempo | Ação | Observar |
| --- | --- | --- |
| 0–10 s | Andar, girar até o perfil e parar durante um passo | Apoio em relação ao piso e final da passada |
| 10–20 s | Abrir as nadadeiras de frente e repetir de costas | Frestas, sombras e penugem na dobra |
| 20–30 s | Mover o dedo de um lado para outro, soltar e repetir andando | Ordem do olhar, fluidez e intenção percebida |

| Aparelho, iOS e orientação | Penugem | FPS e P95 | Intervalos acima de 50 ms | Problema e instante |
| --- | --- | --- | --- | --- |
| Teste físico pendente | Completa | — | — | — |
| Teste físico pendente | Leve | — | — | — |

A [meta inicial da biblioteca](../../QUALIDADE.md) é 30 FPS. Para escolher o nível de detalhe, leve em conta também os intervalos longos e o que se percebe a 1×. A versão leve ainda desenha a mesma malha de 93.044 triângulos. Se as duas versões engasgarem, o próximo teste é simplificar a malha e repetir a comparação.

Para a marcha real, use o [leitor local](../../../ferramentas/estudio-personagens/pinguim-e/README.md#medir-a-marcha-em-vídeo) e registre os tempos originais. As marcações usadas no teste automatizado do leitor são sintéticas.

## Histórico

| Versão | O que aprendemos | Decisão |
| --- | --- | --- |
| [C](../../../ferramentas/estudio-personagens/comparar/README.md) | O giro limitado preserva a vista frontal. Em ângulos maiores, a textura lateral pode esticar. | Guardar a comparação com a pintura aprovada. |
| [E · 7027c0f](../../../ferramentas/estudio-personagens/pinguim-e/README.md#registro-do-estudo) | O teste mede a estabilidade do apoio no piso. A proporção do ciclo em apoio e a sequência do olhar agora podem ser reproduzidas. | Comparar a marcha com filmagem e o custo visual no aparelho antes de decidir sobre a integração. |
