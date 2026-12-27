# Pinguim E · como o filhote dá um passo?

[Seis áreas](../../REFERENCIAS.md) · [Histórico de estudos](README.md) · [Abrir o teste isolado](../../../ferramentas/estudio-personagens/pinguim-e/README.md) · [Comparar A, B e C](../../../ferramentas/estudio-personagens/comparar/README.md)

<img src="../../../ferramentas/estudio-personagens/pinguim-e/frente.png" width="205" alt="Pinguim E na tela vertical do teste de movimento">

**Decisão do Estúdio** · Manter os [dois ritmos](#comparação-de-dois-ritmos) no teste isolado. A marcha A continua no modo livre e a rápida B aparece na segunda metade da comparação. As duas usam a [nova pintura da penugem](../04-modelagem/README.md#penugem-do-filhote). Ainda falta medir o tempo de apoio na neve e repetir o teste no iPhone com a nova pintura e o corpo arredondado. O [histórico visual](../../../ferramentas/estudio-personagens/pinguim-e/historico/README.md) compara as proporções e as oito expressões.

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

Os seis ciclos duram de 51 a 54 quadros (0,85 a 0,90 s). Em marcha alternada, cada retorno da mesma pata cobre dois passos. A cadência dos seis ciclos é de 136,7 passos por minuto (12 passos em 316/60 segundos ao somar as duas séries). Compare duração e fração de apoio separadamente. Uma passada rápida e uma lenta podem ter a mesma fração de apoio.

A medida descreve a fase programada de apoio. O contato visível dos dedos ainda exige inspeção de perfil. Siga o [protocolo de observação](../01-animais/README.md#como-observar-uma-gravação-autorizada) para repetir a medição com filmagens de outros filhotes.

### Comparação de dois ritmos

Na [tomada na neve](../01-animais/README.md#filhote-acompanhando-um-adulto), três ciclos da mesma pata duraram 1,96 s. A estimativa de 183,7 passos/min fica cerca de 34% acima dos 136,7 passos/min da amostra inicial do Pinguim E. O animal segue um adulto. Essa situação pode exigir pressa. A velocidade original de gravação também é incerta.

Em **Teste 30 s → Comparar passos**, os dois trechos têm a mesma sequência de câmera. A variante B reduz o tempo de referência de um passo em marcha de 437 para cerca de 327 ms. Conserva a duração do primeiro passo, a variação temporal entre passos, o comprimento programado, as fases de elevação e a resposta do olhar. Com o mesmo comprimento, o filhote também avança mais depressa. Não estimamos distância ou velocidade em metros na filmagem.

| Trecho | Ritmo | Pousos simulados da pata direita | Cadência simulada |
| --- | --- | ---: | ---: |
| 0–15 s | A · marcha atual | 11 | 137,7 passos/min |
| 15–30 s | B · marcha rápida | 15 | 183,9 passos/min |

O [medidor](../../../ferramentas/estudio-personagens/pinguim-e/medir.mjs) conta do primeiro ao último pouso entre 2 e 12 segundos de cada passagem. O intervalo de A tem 10 ciclos em 523 quadros a 60 Hz e o de B tem 14 em 548. A diferença entre 137,7 e 136,7 decorre da janela de amostragem e da variação entre passos. O [primeiro ensaio no iPhone](#resultado-enviado-pelo-estúdio) avaliou somente a versão anterior.

**Critério de decisão** · De frente, confira se a cabeça acompanha a transferência de peso sem oscilar em excesso. De perfil, confira se cada pouso parece sustentar o corpo e se a pata permanece no lugar em relação aos pontos do piso. Se B transmitir pressa e A parecer mais relaxada, reserve B para acompanhar um alvo. Antes de alterar o apoio, procure um plano mais longo com as duas patas visíveis. A comparação ainda precisa de avaliação no iPhone.

## Olhar

Em um segundo ensaio, com o filhote parado, o alvo virtual passa do centro para `x = 1`, `y = 0` no início da simulação. O primeiro quadro em que cada sinal alcança metade do valor final indica a ordem das respostas.

| Sinal interno | Quadro | Tempo simulado |
| --- | ---: | ---: |
| Olhar · `gazeX` | 2 | 33 ms |
| Pescoço · `neckX` | 7 | 117 ms |
| Tronco · `lean` | 17 | 283 ms |

Os tempos descrevem valores internos do controlador. A latência da tela, a posição aparente das pupilas e a [expressão percebida](../05-expressoes/README.md) exigem outros testes.

## Ombros e custo visual

A versão C usa a pintura frontal. O perfil e o dorso da versão E são interpretações. O gerador une as nadadeiras ao tronco. A versão anterior às expressões tinha 46.582 vértices e 93.044 triângulos. A [versão redonda](../../../ferramentas/estudio-personagens/pinguim-e/historico/README.md) tinha 51.226 vértices e 102.260 triângulos. O primeiro rosto articulado tinha 51.522 vértices e 102.896 triângulos. O [ombro arredondado](../04-modelagem/README.md#curva-do-ombro-no-pinguim-e) e o novo interior do bico levam o total a 52.182 vértices e 104.216 triângulos. O esqueleto continua com 25 ossos. A penugem pode acrescentar até 94.000 triângulos. Compare a [dobra do ombro](../04-modelagem/README.md) com a mesma pose e a mesma luz antes de reduzir o detalhe.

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

### Resultado enviado pelo Estúdio

**Ensaio 1 · iPhone · 942 × 1592 px de desenho · 30 s por passagem.** A versão leve foi executada primeiro. O modelo do aparelho e a versão do sistema não foram informados. A resolução de desenho não identifica o modelo.

| Etapa | Penugem | FPS | P95 do intervalo | Intervalos acima de 50 ms |
| --- | --- | ---: | ---: | ---: |
| Passos | Completa | 60,0 | 17 ms | 0 |
| Ombros | Completa | 58,5 | 21 ms | 0 |
| Olhar | Completa | 57,5 | 23 ms | 0 |
| **Total** | **Completa** | **58,7** | **20 ms** | **0** |
| Total anterior | Leve | 60,0 | 18 ms | Sem registro |

O resumo anterior termina em “P95 18”. A unidade em milissegundos vem do [formato do relatório](../../../ferramentas/estudio-personagens/pinguim-e/web/laboratorio.js). Faltam os dados por etapa da versão leve.

**Decisão provisória** · Usar a penugem completa como referência visual no teste isolado. A média ficou 1,3 FPS abaixo da leve, acima da [meta inicial de 30 FPS](../../QUALIDADE.md). O maior P95 ocorreu no olhar. Um único par de passagens não permite separar o efeito dos fios de aquecimento ou variação entre execuções. A fluidez no jogo e a fidelidade da passada ainda exigem medições próprias.

Para a marcha real, use o [leitor local](../../../ferramentas/estudio-personagens/pinguim-e/README.md#medir-a-marcha-em-vídeo) e registre os tempos originais. As marcações usadas no teste automatizado do leitor são sintéticas.

## Histórico

| Versão | O que aprendemos | Decisão |
| --- | --- | --- |
| [C](../../../ferramentas/estudio-personagens/comparar/README.md) | O giro limitado preserva a vista frontal. Em ângulos maiores, a textura lateral pode esticar. | Guardar a comparação com a pintura aprovada. |
| [E · 7027c0f](../../../ferramentas/estudio-personagens/pinguim-e/README.md#registro-do-estudo) | O teste mede a estabilidade do apoio no piso. A proporção do ciclo em apoio e a sequência do olhar agora podem ser reproduzidas. | Comparar a marcha com filmagem e o custo visual no aparelho antes de decidir sobre a integração. |
| [E · comparação A/B](#comparação-de-dois-ritmos) | Um filhote acompanhando um adulto apresentou cerca de 184 passos/min na reprodução. | Testar esse ritmo separadamente. A marcha livre e o jogo seguem como estavam. |
| [E · penugem](../../../ferramentas/estudio-personagens/pinguim-e/README.md#pintura-da-penugem) | A faixa sob o queixo ficou mais suave com a transição para o cinza. Fios muito escuros criavam pontos nas bochechas. | Preservar as duas marchas e concentrar o contraste no corpo. Os 58,7 FPS do ensaio completo são anteriores à nova pintura. |
| [E · primeiro ensaio de expressão](../../../ferramentas/estudio-personagens/pinguim-e/historico/01-naturalista.mp4) | A direção do Estúdio considerou a atuação discreta demais para o público infantil. | Manter a máscara, o topete e a observação do apoio. Exagerar o olhar, o bico e a pose. |
| [E · silhueta infantil](../../../ferramentas/estudio-personagens/pinguim-e/historico/README.md#a-proporção-mudou-a-leitura) | A cabeça maior exigiu equilibrar o volume da barriga e reposicionar as nadadeiras. | Avaliar a [leitura sem legendas](../05-expressoes/README.md#oito-reações-do-pinguim-e) e repetir o teste de desempenho antes de integrar. |
| [E · atuação facial](../../../ferramentas/estudio-personagens/pinguim-e/historico/README.md#o-rosto-acompanha-o-gesto) | Na versão arredondada os olhos e o bico ainda pareciam separados da face. | Mover a testa, as órbitas e as bochechas na mesma malha. Verificar a leitura sem símbolos e repetir a medição no aparelho. |
| [E · ombros e intensidade](../../../ferramentas/estudio-personagens/pinguim-e/historico/README.md#ombros-e-intensidade-das-expressões) | A dobra curta dava um aspecto quadrado aos ombros. As expressões ainda eram discretas. | Distribuir a curva pelo peito, reforçar os contrastes entre as poses e comparar as duas versões no mesmo instante. |
