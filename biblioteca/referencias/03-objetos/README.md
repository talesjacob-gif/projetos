# 03 · Física e movimentação de objetos

[Seis áreas](../../REFERENCIAS.md) · [Registrar uma experiência](../06-projetos/README.md)

## Quanto o aro desliza depois de soltar?

Na [ficha de Molho de Chaves](../06-projetos/molho-de-chaves.md) há uma comparação de giro a 30, 60 e 120 eventos de toque por segundo. Meça o ângulo durante o arraste e o avanço adicional depois da soltura. Repita com o dedo parado no fim. Use os resultados para separar o peso escolhido para a peça de uma variação causada pela quantidade de eventos.

## Quanto uma bola quica?

**Experimento proposto** · Com a câmera parada de lado e uma régua no plano da bola, solte a mesma bola sem impulso em dois pisos. Mantenha a altura inicial e a taxa de gravação. Registre o material, a escala e três quedas por piso.

1. Meça a altura inicial e a do primeiro rebote pela parte inferior da bola, sempre em relação ao piso.
2. Marque soltura, primeiro contato, saída, ápice e segundo contato. Anote o intervalo entre impactos e a perda de altura.
3. Para impacto vertical, piso rígido e resistência do ar desprezível, estime a restituição por `√(altura do rebote / altura inicial)`. Registre as hipóteses. O atrito e a rotação também importam em uma queda oblíqua.

| Para comparar | Onde consultar |
| --- | --- |
| Movimento em queda e pouso controlado pelo jogador | [Exemplo de plataforma 3D no Godot](../../exemplos/plataforma_3d/scripts/player.gd) e [condições de reutilização](../../exemplos/README.md) |
| Trajetória de objetos em capturas externas | [Awesome Animation Datasets](https://github.com/Shimingyi/awesome-animation-datasets) e termos do conjunto escolhido |
| Diferença entre trajetória e atuação | [Curva do salto do filhote](../../../ferramentas/estudio-personagens/pinguim-e/web/movimento.js) |

O Pinguim E usa a curva `4u(1 − u)` durante 0,454 s para a fase aérea. A compressão antes e depois do salto é uma escolha de animação. Um salto ativo e um rebote passivo exigem testes diferentes.
