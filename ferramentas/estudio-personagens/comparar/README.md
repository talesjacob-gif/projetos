# Pinguim em movimento

[Comparador](index.html) · [Vídeo lado a lado](../validacao/pinguim-abc.mp4) · [Pose original](referencia.jpg) · [Modelo animado](pinguim.glb) · [Projeto 2D](../personagens/pinguim.projeto.json)

Esta prévia do Estúdio serve para escolher o movimento do filhote da [#112](https://github.com/talesjacob-gif/projetos/issues/112). Os três personagens usam a arte aprovada e o mesmo relógio.

| Versão | Como funciona |
| --- | --- |
| A · Atual | Executa os ciclos do projeto no motor do Estúdio. |
| B · Malha 2D | Uma superfície contínua liga cabeça e tronco. As nadadeiras se curvam ao longo do movimento. |
| C · Modelo 3D | O Three.js reproduz o arquivo GLB, com geometria volumétrica, 24 articulações, textura da pintura original e três clipes. |

No iPhone em pé, a página abre na versão C. Arraste sobre o pinguim para guiar o olhar ou use **Girar modelo** para mudar a vista. Toque em **Todas** ou deite o celular para comparar. A barra do tempo pausa o movimento. Troque de letra para ver o mesmo instante, ou toque em **1×** para passar por 0,5× e 0,25×. **Ver original** abre a referência e conserva o ponto da reprodução.

## Modelo reutilizável

O [GLB](pinguim.glb) inclui malha, esqueleto, pesos, texturas e os clipes `Respirar_e_olhar`, `vergonha` e `pulo`. Importe-o no Godot 4 e escolha o clipe no AnimationPlayer, ou abra-o no Blender pelo importador glTF 2.0. A posição inicial fica próxima dos pés. A frente aponta para +Z. A interação com o dedo, a luz de contato nas nadadeiras e a sombra no chão são do visualizador.

O contorno de cada camada da posição frontal define as seções da malha. A profundidade, as áreas ocultas e os pesos foram estimados. A prévia limita o giro manual a 20° para cada lado. Podem aparecer distorções na penugem das laterais e na junção das nadadeiras. Uma volta completa exigiria referências adicionais, em especial de perfil e de costas. Este teste não muda o jogo da #112 nem converte automaticamente outros projetos 2D.

## Reproduzir e testar

A prévia é estática. Use o [servidor local do Estúdio](../README.md) e abra `/comparar/`. Os arquivos de execução estão no repositório. O navegador precisa de WebGL 2. O servidor deve entregar os módulos como JavaScript.

Para reconstruir o GLB e a biblioteca do navegador, use Node 22.12 ou posterior na pasta `comparar/rig`. O comando de construção valida o arquivo com o [glTF Validator da Khronos](https://github.com/KhronosGroup/glTF-Validator).

```sh
npm ci
npm run build
```

O gerador usa [glTF Transform](https://github.com/donmccurdy/glTF-Transform) 4.2.1 e [Three.js](https://github.com/mrdoob/three.js) r180, ambos MIT. O pacote local `three.bundle.js` vem de `rig/biblioteca.js`. A [licença do Three.js](LICENSE-three.txt) acompanha o arquivo.

Com Playwright e Chromium, execute `node validacao/comparar.cjs` a partir da pasta do Estúdio. O teste usa `ESTUDIO_URL` e `CHROMIUM` do mesmo modo que a suíte do editor. Para conferir o GLB em um projeto Godot descartável, coloque `pinguim.glb` e [verificar.gd](rig/verificar.gd) na raiz desse projeto. Rode `godot --headless --editor --import` e depois `godot --headless --script verificar.gd --quit-after 8`. Confira a linha final `GLB OK`.
