# Pinguim de Casa de gelo

O Acervo abre o filhote E em `acervo.html#pinguim`. A versão C continua disponível para comparação. O editor 2D e o jogo permanecem independentes.

| [C · GLB](../acervo/pinguim.glb) | [E · Blender](gerado/Filhote-E.blend) | [Arte do Estúdio](web/arte.jpg) |
| --- | --- | --- |
| ![Modelo C no Laboratório](c.png) | ![Modelo E no Laboratório](../acervo/pinguim-e.png) | ![Referência frontal](web/arte.jpg) |

## Como testar no celular

1. Arraste sobre o corpo para dar uma volta completa. Use dois dedos ou os botões de zoom. Toque em **Rosto** para mudar o centro do giro. A seta circular volta ao corpo inteiro.
2. Use **Pausar** durante um passo e gire para inspecionar a pata de apoio. Os botões de perfil, costas e frente dão ângulos repetíveis. Se o aparelho estiver configurado para reduzir movimento, o modelo começa pausado.
3. Toque em **Seguir o dedo** para dirigir o olhar. Desative o controle para girar novamente.
4. Compare **Marcha A** e **Marcha B**. A mantém a passada livre. B usa uma cadência estimada a partir de quatro contatos aparentes da mesma pata no estudo de referência. É uma hipótese de ritmo, sem validação da duração de cada apoio.
5. Toque numa expressão ou em **Ver as 8 · 30 s**. Em **Comparar**, escolha a arte original, a outra versão ou o ensaio E anterior. Arraste a divisória ou toque em **Lado a lado**.

O teclado também controla a câmera com as setas, +, − e Home quando o modelo tem foco. Sem WebGL 2, use **Imagens**.

## O que foi preservado

- [C](../../../ferramentas/estudio-personagens/comparar) usa o GLB com os três clipes originais. A textura projetada para a vista frontal fica esticada nas costas. É um registro do estudo antigo.
- E reúne o [estudo de movimento](../../../ferramentas/estudio-personagens/pinguim-e) e a [revisão de penugem, rosto e ombros](https://github.com/talesjacob-gif/projetos/pull/137). O perfil e as costas são interpretações da arte frontal. A penugem é calculada no navegador. O arquivo Blender contém a malha e o esqueleto e o navegador executa as reações.
- [visualizador.js](../visualizador.js) é comum ao Pasqualin e ao pinguim. [filhote.js](../filhote.js) coordena as versões, imagens e animações. [cena.js](cena.js) recebe a câmera e o tempo da animação separadamente. As duas versões podem girar com a animação pausada.
- No teste de iPhone do primeiro ensaio E, o Estúdio registrou 58,7 FPS no modo completo em 942 × 1592, com P95 de 20 ms e nenhum quadro acima de 50 ms. O modelo do aparelho e o sistema ficaram sem registro. Essa medição é anterior à integração.

## Reproduzir

Use uma cópia de trabalho para reconstruir o modelo com Blender 4.3.2. Dentro da pasta `pinguim`, execute os comandos abaixo. A receita substitui as saídas em `gerado`. Só copie a malha e a lista de ossos juntas.

```sh
blender -b --factory-startup --python-exit-code 1 -P filhote.py
cp gerado/malha.bin gerado/ossos.json web/
npm test
```

Para testar a interação, sirva a pasta do Laboratório por HTTP local. Em outro terminal, nessa pasta, use Python com Playwright, Chromium e Pillow.

```sh
python testes/catalogo.py
python testes/pinguim.py http://127.0.0.1:3000/
python testes/expressoes.py http://127.0.0.1:3000/
python testes/celular.py http://127.0.0.1:3000/
```

O teste do pinguim compara os pixels após quatro arrastos com os das vistas fixas, confirma o zoom, a pausa e a troca de modelos e simula um aparelho sem WebGL. O desempenho do Safari deve ser medido no próprio iPhone.
