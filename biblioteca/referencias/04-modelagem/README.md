# 04 · Modelagem, materiais e iluminação

[Seis áreas](../../REFERENCIAS.md) · [Ficha do Pinguim E](../06-projetos/pinguim-e.md) · [Guia do Blender](../../BLENDER.md)

## Penugem do filhote

Na [gravação de referência](../01-animais/README.md#filhote-acompanhando-um-adulto), compare a nadadeira contra o corpo em 01:02,1, o contorno da bochecha em 02:12,5 e a nuca durante a caminhada em 03:22,8. A luz muda entre as tomadas. A face continua clara, a cabeça escura e os tons de cinza se misturam no pescoço. As cores exatas dependem da luz e da câmera.

Na [comparação do Pinguim E](../../../ferramentas/estudio-personagens/pinguim-e/README.md#pintura-da-penugem), a faixa preta sob o queixo chamava atenção mesmo de longe. Para suavizá-la, misturamos o cinza do tronco ao preto da cabeça. No peito e nas costas, pequenos grupos de fios compartilham um tom de base. Dentro de cada grupo, alguns fios têm raiz mais escura e ponta prateada. Nas bochechas, diminuímos o contraste para evitar pontinhos escuros no branco.

Para conferir em movimento, pause de perfil e gire devagar. As manchas devem acompanhar os ombros e a nuca. No teste de 30 segundos, compare **Completa** e **Leve** na mesma tela. Se o peito parecer cintilar, confira primeiro o contraste das pontas. Se aparecer uma faixa na dobra, investigue o ombro.

## Por que aparece uma linha no ombro?

No [estudo do filhote](../../../ferramentas/estudio-personagens/pinguim-e/README.md), abra **Nadadeiras**, pause durante a abertura e use **Girar**. Guarde a câmera e o instante. Para investigar uma marca, compare o mesmo quadro em uma cópia de trabalho.

| Hipótese | Teste isolado | O que procurar |
| --- | --- | --- |
| Geometria ou pesos | Na [receita da malha](../../../ferramentas/estudio-personagens/pinguim-e/filhote.py), confira a união dos anéis e os pesos ao longo da dobra. Examine a silhueta com material uniforme. | Uma fenda deixa ver o fundo. Uma superfície também pode atravessar outra mesmo com a malha fechada. |
| Material ou penugem | Mantenha a luz e repita a pose com os fios desligados em uma cópia do [renderizador](../../../ferramentas/estudio-personagens/pinguim-e/web/render.js). | A marca acompanha a raiz dos fios? Muda quando a densidade cai? |
| Iluminação | Com o modelo parado, desloque apenas a luz na cena de trabalho. | Se a linha acompanhar a sombra, examine a iluminação e as normais antes de remodelar. |

Compare novamente no tamanho de exibição do celular. Registre o número de triângulos, a taxa de quadros e qual detalhe ainda se percebe. A [chave do Estúdio](../../exemplos/modelo_blender/README.md) mostra o valor de comparar o detalhe ampliado com o tamanho do jogo. A [referência de luz e sombra em 2D](../../exemplos/luz_e_sombra_2d/) ajuda a estudar legibilidade em outra técnica.

### Curva do ombro no Pinguim E

Na [comparação sem adereços](../../../ferramentas/estudio-personagens/pinguim-e/historico/README.md#ombros-e-intensidade-das-expressões), a quina vinha da passagem curta entre a raiz e a parte livre da nadadeira. A [receita](../../../ferramentas/estudio-personagens/pinguim-e/filhote.py) estende essa passagem até a barriga e aumenta o número de anéis de cinco para 12. O peito sustenta mais a base quando a cabeça vira. Na abertura, a articulação desce um pouco para que a curva continue até a ponta.

Confira a mesma região em repouso, com as nadadeiras abertas e ao cobrir o rosto. No ensaio em repouso, a cada 0,2 unidade de queda entre as alturas 3,2 e 2,6, a largura de cada lado avançou entre 0,11 e 0,21. Antes, variava de 0,03 a 0,43. O [teste](../../../ferramentas/estudio-personagens/pinguim-e/ensaio.test.mjs) usa vértices projetados de frente, sem os fios. As medidas servem para comparar este modelo.

## Barriga e cabeça de um filhote

Na [comparação de proporções](../../../ferramentas/estudio-personagens/pinguim-e/historico/README.md#a-proporção-mudou-a-leitura), a primeira caricatura já tem olhos grandes, mas ainda se vê uma faixa longa de pescoço. No segundo desenho, a cabeça desce entre os ombros e a barriga ganha largura e profundidade. O volume recua perto do chão para que a ponta das patas continue visível.

Ao mudar o tronco, confira as vistas frontal, lateral e em três quartos na mesma escala. No [teste de expressões](../../../ferramentas/estudio-personagens/pinguim-e/README.md#expressões-e-silhueta), congele a espiada e a oferta da pedra. Gire a câmera. Verifique se as nadadeiras continuam ligadas aos ombros e se a pedrinha toca as duas pontas. Depois confira a sola de perfil nas [duas marchas](../06-projetos/pinguim-e.md#comparação-de-dois-ritmos). A cadência pode continuar igual mesmo quando a barriga cobre os dedos.

## Continuidade do rosto

O [filhote em close](../../../ferramentas/estudio-personagens/pinguim-e/historico/README.md#o-rosto-acompanha-o-gesto) usa seis controles, três de cada lado, para distribuir movimento entre testa, órbita e bochecha. A [receita do Blender](../../../ferramentas/estudio-personagens/pinguim-e/filhote.py) concentra vértices na face. O [sombreamento](../../../ferramentas/estudio-personagens/pinguim-e/web/pele.frag) revela a íris entre as pálpebras sobre essa superfície. A mandíbula mantém uma articulação própria e o interior do bico divide os pesos entre ela e a cabeça.

Para repetir o teste, pare no meio de uma piscada e gire para três quartos. Verifique se a íris desaparece sob a pálpebra, se o volume da bochecha sobe até o olho e se a base do bico continua encostada. Ao mudar a curva da bochecha, reverifique qualquer gesto que toque o rosto.
