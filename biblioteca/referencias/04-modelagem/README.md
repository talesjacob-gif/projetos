# 04 · Modelagem, materiais e iluminação

[Seis áreas](../../REFERENCIAS.md) · [Ficha do Pinguim E](../06-projetos/pinguim-e.md) · [Guia do Blender](../../BLENDER.md)

## Por que aparece uma linha no ombro?

No [estudo do filhote](../../../ferramentas/estudio-personagens/pinguim-e/README.md), abra **Nadadeiras**, pause durante a abertura e use **Girar**. Guarde a câmera e o instante. Para investigar uma marca, compare o mesmo quadro em uma cópia de trabalho.

| Hipótese | Teste isolado | O que procurar |
| --- | --- | --- |
| Geometria ou pesos | Na [receita da malha](../../../ferramentas/estudio-personagens/pinguim-e/filhote.py), confira a união dos anéis e os pesos ao longo da dobra. Examine a silhueta com material uniforme. | Uma fenda deixa ver o fundo. Uma superfície também pode atravessar outra mesmo com a malha fechada. |
| Material ou penugem | Mantenha a luz e repita a pose com os fios desligados em uma cópia do [renderizador](../../../ferramentas/estudio-personagens/pinguim-e/web/render.js). | A marca acompanha a raiz dos fios? Muda quando a densidade cai? |
| Iluminação | Com o modelo parado, desloque apenas a luz na cena de trabalho. | Se a linha acompanhar a sombra, examine a iluminação e as normais antes de remodelar. |

Compare novamente no tamanho de exibição do celular. Registre o número de triângulos, a taxa de quadros e qual detalhe ainda se percebe. A [chave do Estúdio](../../exemplos/modelo_blender/README.md) mostra o valor de comparar o detalhe ampliado com o tamanho do jogo. A [referência de luz e sombra em 2D](../../exemplos/luz_e_sombra_2d/) ajuda a estudar legibilidade em outra técnica.
