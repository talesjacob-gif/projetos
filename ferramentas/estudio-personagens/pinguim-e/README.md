# Pinguim E · estudo de movimento

[Arquivos do teste](web/) · [Comparação A, B e C](../comparar/README.md) · [Pose aprovada e histórico](https://github.com/talesjacob-gif/projetos/issues/112) · [Biblioteca de referências](../../../biblioteca/REFERENCIAS.md)

Este é o filhote isolado que o Estúdio usou para estudar apoio, ombros e olhar. O navegador calcula a pose em tempo real com WebGL 2. A experiência funciona separadamente do jogo e do editor. A versão E conserva a identidade da pintura frontal. O perfil e o dorso são interpretações.

<img src="frente.png" alt="Filhote no teste vertical com comandos de movimento" width="234">

## Abrir e comparar

Depois da publicação em GitHub Pages, abra [o estudo no Safari](https://talesjacob-gif.github.io/projetos/ferramentas/estudio-personagens/pinguim-e/web/). Para criar um atalho, use **Compartilhar → Adicionar à Tela de Início → Adicionar**. A página precisa de conexão para carregar os arquivos.

Para testar uma revisão localmente, execute nesta pasta e abra [o estudo local](http://127.0.0.1:8731/web/).

```sh
python3 -m http.server 8731 --bind 127.0.0.1
```

1. Arraste o dedo para os dois lados do rosto. Confira se o olhar se antecipa à cabeça e se o tronco acompanha sem dar um tranco. Toque na cabeça, na barriga e nas patas.
2. Toque em **Andar**. Escolha **Girar** e arraste para ver de perfil. Observe o deslocamento das marcas do piso em relação à pata de apoio. Toque em **Parar** no meio de uma passada.
3. Use **Nadadeiras** e confira a dobra do ombro de frente e de costas. Use **Pular** para observar o impulso e o pouso. Toque em **Girar** de novo para voltar.
4. Alterne entre 1×, 0,5× e 0,25×. Em pausa, o botão de avanço simula 1/30 s por toque. Toque na logo para ver a estimativa local de quadros por segundo.

## Registro do estudo

A [ficha do Pinguim E](../../../biblioteca/referencias/06-projetos/pinguim-e.md) guarda os resultados por pata e os tempos do olhar. Para repetir as medições, execute `node medir.mjs` nesta pasta com Node.js 22 ou mais recente.

| Questão | O que está implementado | O que falta validar |
| --- | --- | --- |
| A pata desliza? | Os apoios ficam no chão enquanto a câmera acompanha o corpo. A parada termina o passo em curso. O teste numérico mede o deslocamento longitudinal do ponto de apoio. | Comparar a duração do apoio, o balanço lateral e a distância entre passos com um filhote real. |
| O ombro abre uma fresta? | A receita une as nadadeiras ao tronco por anéis de vértices e distribui os pesos até a ponta. O gerador verifica se cada aresta do conjunto tem duas faces. | Examinar a dobra e a sombra durante todo o giro. Uma malha fechada ainda pode se atravessar. |
| O filhote acompanha o dedo? | Olhos, pescoço e tronco respondem em tempos diferentes. O toque também aciona pálpebras e bico. | Conferir a latência e a expressão no aparelho, inclusive durante a caminhada. |
| Quanto custa o detalhe? | 46.582 vértices, 93.044 triângulos na malha, 25 ossos e até 94.000 triângulos adicionais de penugem. A página reduz a densidade dos fios se a taxa de quadros cair. | Medir no iPhone. A malha sozinha ultrapassa o ponto de partida de 50 mil triângulos por tela do [guia do Blender](../../../biblioteca/BLENDER.md). Comparar uma versão simplificada na mesma câmera antes de integrar. |

A marcha é uma hipótese de animação. Para a próxima comparação, procure dois trechos de 10 a 30 segundos em velocidade normal, de frente e de perfil, com as patas visíveis. Marque o contato de uma pata, sua saída e o contato seguinte da mesma pata. Divida o tempo de apoio pelo tempo do ciclo. Repita em três ciclos e guarde o intervalo observado, a fonte e a versão do estudo usando a [ficha da biblioteca](../../../biblioteca/REFERENCIAS.md).

## Reproduzir o modelo

A [receita](filhote.py) original deste experimento foi executada com Blender 4.3.2. É um registro histórico do teste WebGL. O guia atual de produção do Estúdio indica 5.3.1 para modelos de jogo. A compatibilidade com essa versão e a importação no Godot ainda precisam ser avaliadas.

```sh
blender -b --factory-startup --python-exit-code 1 -P filhote.py
cmp gerado/malha.bin web/malha.bin
cmp gerado/ossos.json web/ossos.json
```

A receita salva o arquivo editável `gerado/Filhote-E.blend`, a malha e a ordem dos ossos em uma pasta ignorada pelo Git. A versão de comparação permanece em `web/`. O arquivo do Blender mostra o esqueleto em repouso. As [curvas de movimento](web/movimento.js), o [desenho dos fios](web/render.js) e os [controles](web/main.js) são do navegador. O formato binário é próprio deste teste.

## Verificar mudanças

- Com Node.js 22 ou mais recente, execute `node validar.mjs`. O teste verifica o tamanho da malha, os índices e os pesos, depois simula três sequências de 650 quadros. Mede a folga nas bordas e a altura de uma amostra de vértices, sem os fios.
- Com Python, Playwright e Chromium, execute `python3 navegador.py`. Se necessário, defina `CHROMIUM` com o caminho do executável. O teste abre um servidor local temporário, verifica os controles e o WebGL e salva capturas em `gerado/capturas/`. O Chromium com toques simulados não mede a fluidez no Safari do iPhone.

Para comparar duas revisões, mantenha a câmera, o gesto e a velocidade iguais e mude uma variável por vez. Registre a decisão e o motivo ao lado da medição.
