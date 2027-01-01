# Pasqualin · Estudo de personagem

Abra **Pasqualin.blend** no Blender 5.3.1. O arquivo contém a malha, as cores, os materiais procedurais, as câmeras e a iluminação. Para ver o relevo das escamas, use **F12** na câmera inicial. A vista sólida exibe a pintura por vértice.

## Ajustar a pose

- Selecione **Cabeça | inclinar** no Outliner. Em Propriedades do objeto → Propriedades personalizadas, mova **Piscar.E** ou **Piscar.D** entre 0 e 1. Cada controle fecha as duas pálpebras de um olho. Os lados seguem a vista de quem olha de frente.
- Gire os controles **Olhar.E** e **Olhar.D** nos eixos locais X e Z para mudar a direção do olhar. Para inclinar a cabeça inteira, gire o controle da cabeça.
- As quatro patas e a base da cauda têm pivôs próprios. O modelo é um estudo em pose estática, sem esqueleto ou animações. Use rotações pequenas para preservar os encaixes.
- Luzes, piso, fundo e câmeras estão ocultos na vista de trabalho. Use o Outliner para mostrá-los. A câmera 01 enquadra a pose principal. A receita gira o painel de fundo para acompanhar as câmeras secundárias durante a geração das vistas.

## Referências e interpretação

A pose principal é a do arquivo `arte/referencia.png` de **Teste-de-movimentacao-2** do Estúdio Tales. A cabeça, a cauda, as patas e os olhos isolados, além das reações, orientaram a modelagem. Na pose principal, a cabeça mede aproximadamente 460 por 506 pixels e o personagem inteiro ocupa cerca de 625 por 713 pixels. Os pontos de comparação foram o desnível entre os olhos, a abertura desigual das pálpebras, a crista, o vinco da boca, a barriga amarela, as pintas do dorso e o afunilamento da espiral. A profundidade da cabeça e as regiões ocultas do dorso foram estimadas. Nenhuma das imagens foi usada como textura ou recorte na malha.

## Levar a outro programa

**Pasqualin.glb** traz a pose em uma malha estática com 36.174 triângulos, seis grupos de materiais e cores nos vértices. Os detalhes do rosto e as faixas de cor das íris motivaram a densidade da malha. O GLB dispensa compressão Draco e Meshopt. O relevo procedural, o estúdio e os controles ficam no arquivo Blender. A importação e a reexportação foram testadas com o Godot 4.7.2 em modo headless. Desempenho no iPhone e integração com o jogo não foram testados.

## Reconstruir

Use uma pasta separada para gerar novas cópias, pois a receita grava os arquivos ao lado do script. Com Python 3.13 e o módulo bpy 5.3.1, execute os comandos abaixo. O primeiro gera o arquivo editável e o retrato, o segundo gera as vistas e o terceiro exporta o GLB.

```sh
python pasqualin.py retrato
python pasqualin.py vistas
python pasqualin.py glb
```

Também é possível usar o Blender em segundo plano com `blender -b -P pasqualin.py -- retrato`. A receita cria uma cena nova. Salve o trabalho aberto antes de executá-la.
