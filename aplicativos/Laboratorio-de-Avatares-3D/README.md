# Laboratório de Avatares 3D

O Laboratório do Estúdio Tales acompanha a evolução do Pasqualin. A V1 preserva o primeiro modelo. Na V2, o olhar acompanha o dedo e as pálpebras se movem em torno do globo ocular. A junção da cauda com o corpo ganhou uma curva mais suave. O jogo existente permanece independente.

[![Pasqualin na pose principal](pasqualin/v2/olhar0.png)](pasqualin/v2/Pasqualin.png)

## Conferir pelo celular

Abra o endereço privado do Laboratório fornecido na conversa. No Safari, use Compartilhar → Adicionar à Tela de Início para guardar o atalho. A prévia hospedada depende de conexão, da conta e do ambiente de nuvem. A visualização de arquivos do GitHub não executa a página 3D.

1. Em **V2 → 3D**, arraste para girar e abra dois dedos para ampliar. A seta circular restaura a vista.
2. Toque em **Seguir o dedo** e deslize sobre o personagem. Toque de novo para voltar ao giro. **Piscar** aciona as quatro pálpebras. A preferência do sistema de reduzir movimento desativa as piscadas espontâneas.
3. Em **Comparar**, deslize a divisória sobre a arte original e o render. Alterne entre **V1** e **V2** no mesmo enquadramento.
4. Em **Imagens**, use as setas para conferir os quatro ângulos renderizados no Blender. São a alternativa para aparelhos sem WebGL 2.
5. Em **Arquivos**, baixe a versão selecionada. No computador, abra o arquivo editável no Blender 5.3.1. Os materiais procedurais da pele aparecem com F12.

## Histórico de entregas

| Versão | Modelo editável | Modelo para visualização | Receita | Triângulos no GLB |
| --- | --- | --- | --- | ---: |
| V1 · Pose inicial | [Blender](pasqualin/v1/Pasqualin.blend) | [GLB](pasqualin/v1/Pasqualin.glb) | [Python](pasqualin/v1/pasqualin.py) | 36.174 |
| V2 · Expressão | [Blender](pasqualin/v2/Pasqualin.blend) | [GLB](pasqualin/v2/Pasqualin.glb) | [Python](pasqualin/v2/pasqualin.py) | 39.678 |

| Aberto | Primeiro terço | Segundo terço | Fechado |
| --- | --- | --- | --- |
| ![](pasqualin/v2/olhar0.png) | ![](pasqualin/v2/olhar1.png) | ![](pasqualin/v2/olhar2.png) | ![](pasqualin/v2/olhar3.png) |

O GLB da V2 preserva dois pivôs de olhar e três alvos de deformação por pálpebra. O código em [app.js](app.js) controla a expressão em tempo real. O movimento depende do visualizador. O GLB não traz um clipe pronto, e o corpo continua sem esqueleto completo. O visualizador usa cores nos vértices e luzes próprias. O relevo fino das escamas fica nos materiais do Blender.

A [referência](pasqualin/referencia.png) é um recorte quadrado da pose aprovada do Estúdio no [projeto original](https://github.com/talesjacob-gif/projetos/tree/main/jogos/Casual-e-Simulacao/Teste-de-movimentacao-2/arte). As regiões ocultas e o perfil foram estimados a partir das peças e das reações. O [visualizador da V1](historico/visualizador-v1.html) foi preservado com os caminhos relativos atualizados. A distribuição local de Three.js vem do Estúdio de Personagens e mantém a [licença MIT](vendor/LICENSE-three.txt).

## Testar e reconstruir

Na pasta do Laboratório, execute `python -m http.server 3000 --bind 127.0.0.1` e abra `http://127.0.0.1:3000/` no mesmo computador. Para testar fora do ambiente hospedado, sirva esta pasta em uma origem HTTPS. O aplicativo não precisa de credenciais de API nem de bibliotecas externas em tempo de execução.

Use Python 3.13 com bpy 5.3.1 para validar os arquivos. Para regenerar a V2, copie a receita para uma pasta separada. Ela cria uma cena nova e substitui os arquivos de mesmo nome ao seu lado.

```sh
python testes/validar.py
python pasqualin.py retrato
python pasqualin.py vistas
python pasqualin.py piscar
python pasqualin.py glb
```

O teste `python testes/celular.py http://127.0.0.1:3000/` usa Playwright e Chromium. O teste [Godot](testes/godot.gd) importa e reexporta um GLB em um projeto temporário. Os testes verificaram as malhas, os controles, a troca de versões, a seleção de ângulo e o comparador. No Godot 4.7.2, a V2 preservou os 12 alvos de expressão. O desempenho e a instalação no iPhone físico continuam pendentes.

Para uma próxima versão, mantenha as pastas anteriores, salve os arquivos em uma nova pasta, registre as mudanças e atualize os seletores e testes. O próximo estudo sugerido é aproximar a iluminação e o relevo da pele do render usando texturas próprias para celular.
