# Laboratório de Avatares 3D

## Biblioteca 3D e movimentos

Em **Coleções 3D**, explore [976 modelos CC0](colecoes), filtre os 459 com animação e baixe os GLBs. A galeria abre em `colecoes.html`.

Em **Acervo → Biblioteca 3D**, teste a [V10 do Pasqualin](pasqualin/v10), os clipes do Pinguim C e os 15 modelos da Kenney. Veja o [guia de movimentos e downloads](movimentos/README.md). O seletor de versões do visor e a partida continuam na V9.1 aprovada. A V10 tem uma prévia própria em `movimentos.html#pasqualin`.

## Central de personagens

[Guia de produção](../../biblioteca/AVATARES-3D.md) · [Ficha do Pasqualin](../../biblioteca/referencias/06-projetos/pasqualin.md) · [Caça à Mosquinha](https://github.com/talesjacob-gif/projetos/issues/150)

Na Oficina da Central, abra **Personagens → Editar**. No Laboratório, use **Acervo → Editar fichas**. Cada ficha do catálogo abre a origem e permite editar o retrato, o DNA visual, a anatomia e as etapas de produção. Para iniciar outro personagem, escolha **Criar**, dê um nome e selecione uma imagem no painel Retrato. Arraste para compor o retrato e exporte um PNG de 1024 × 1024. O fundo transparente preserva a transparência da imagem de entrada.

No visor 3D do Pasqualin ou do Pinguim, gire o modelo, escolha uma expressão e toque em **Editar pose**. A captura vira uma imagem editável. Para esculpir, alterar o esqueleto ou editar a malha, baixe o arquivo do Blender. As fichas de imagens e referências continuam identificadas pelo tipo de origem.

**Salvar versão** cria uma cópia no navegador atual. Em **Versões**, abra uma cópia anterior ou exporte e importe a ficha JSON em outro aparelho. Uma ficha exportada usa o identificador da capa do catálogo ou incorpora a imagem personalizada. Não há envio automático ao GitHub. Evite guardar material privado em um visualizador público de domínio compartilhado. Os arquivos e o histórico oficial do projeto ficam no repositório.

[<img src="qualidade/editor.png" width="205" alt="Editor">](qualidade/editor.png) [<img src="qualidade/editarPose.png" width="205" alt="Pose do Pasqualin">](qualidade/editarPose.png) [<img src="qualidade/editarPinguim.png" width="205" alt="Pose do Pinguim">](qualidade/editarPinguim.png) [<img src="qualidade/giro-pasqualin.png" width="205" alt="Giro em oito ângulos">](qualidade/giro-pasqualin.png)

## Conferir o personagem no jogo

Na ficha do Pasqualin, toque em **Comparar com o jogo**. Em **No jogo**, alterne entre **Laboratório**, **Anterior** e **Jogo atual**. As duas últimas imagens são recortes das telas de abertura. A versão anterior já acompanhava a mosca. Na atual, observe o olhar desconfiado, o relevo da pele e a sombra sob o queixo. Toque em **Jogar Caça à Mosquinha** para testar a mira e o sorriso.

Para comparar três expressões com a mesma câmera, abra a pasta do [jogo no GitHub](https://github.com/talesjacob-gif/projetos/tree/4d6d5b3eda6e5ab686209af7a6d7a83d5913f3dc/jogos/Testes/Pasqualin-Caca-a-Mosquinha) em uma cópia local. Com Godot 4 e uma sessão gráfica, execute na pasta que contém `godot/` e `validacao/`.

```sh
mkdir -p /tmp/avatares
godot --headless --path godot --import
CAPTURAS=/tmp/avatares godot --path godot --script "$PWD/validacao/retrato.gd"
```

Na pasta deste Laboratório, sirva o aplicativo com `python3 -m http.server 8000 --bind 127.0.0.1`. Em outro terminal, na mesma pasta, use Python 3, Playwright e Chromium.

```sh
python3 testes/retrato_jogo.py http://127.0.0.1:8000/ /tmp/avatares --comparar
python3 testes/editor.py http://127.0.0.1:8000/
```

O primeiro teste compara **Desconfiado**, **Curioso** e **Sorriso**. O segundo verifica o painel e exige que a imagem antiga reprove e que a nova passe. Na revisão pública, `testes/link.py` abre o jogo pelo link do editor e mede a cena Web em 390 × 780. São permitidas até três capturas para evitar uma piscada.

Em [personagens.json](personagens.json), cada região usa `[x inicial, y inicial, x final, y final, limite]` nas coordenadas do visor de 732 × 732. O [teste](testes/fidelidade.py) calcula a diferença absoluta média por canal RGB de 0 a 255 nos pixels opacos da referência. Os limites do Pasqualin são 10 no corpo, 14 em cada olho e 12 no focinho e na coroa. Para outro personagem, registre os próprios recortes e limites e adapte a captura das poses e a abertura da fase. Confira a expressão visualmente e registre o teste físico em separado.

## Controle de qualidade

O [cadastro 3D](personagens.json) indica a V9.1 final do Pasqualin, os arquivos editáveis e os recursos do Pinguim E. A V9.1 tem [Blender](pasqualin/v9.1/Pasqualin.blend), [GLB](pasqualin/v9.1/Pasqualin.glb) e [receita](pasqualin/v9.1/pasqualin.py). O GLB contém o olhar, pálpebras, sorriso e curiosidade, sem esqueleto de caminhada. A fase do Godot usa uma cópia verificada do GLB.

Sirva a pasta por HTTP. Com Python 3, Playwright e Chromium instalados, execute em outro terminal os testes abaixo. Os dois últimos usam Pillow e NumPy.

```sh
python3 testes/catalogo.py
python3 testes/editor.py http://127.0.0.1:8000/
python3 testes/giro.py http://127.0.0.1:8000/ /tmp/revisao-avatares
python3 testes/olhar.py
python3 testes/comparar_v91.py
```

A cada entrega do Laboratório no ramo de revisão, o teste de celular abre o editor e captura o giro em oito posições. O teste compara cada captura com a [base visual](qualidade/) em 128 × 128. Sinaliza repetição exata, falta de imagem, erro médio absoluto RGB acima de 9 no quadro ou na faixa externa de quatro pixels, ou acima de 50 em qualquer bloco de 16 × 16. São limites iniciais para detectar alterações grandes, com tolerância à animação e à compressão. Revise as imagens na aba Giro 360° e os artefatos do GitHub Actions. Uma aprovação técnica não substitui a decisão artística nem o teste no aparelho.

Para um novo modelo, inclua a ficha no catálogo e o perfil em personagens.json. Use o visor comum ou adapte o controle de câmera. Gere as vistas em pasta temporária, confira todas, guarde a base anterior no histórico e publique as novas referências em qualidade/ com o identificador e o ângulo. Use WebP de 320 × 320. Rode novamente os testes sem alterar os limites para esconder uma regressão.

[Abrir galeria pelo celular](GALERIA.md) · [Acervo do Estúdio](#acervo-do-estúdio) · [Pacotes CC0](PACOTES.md) · [Ficha no GitHub](https://github.com/talesjacob-gif/projetos/issues/143)

| [Pasqualin](pasqualin/v9.1/Pasqualin.png) | [Pinguim](acervo/pinguim-e.png) | [Pipa](acervo/pipa.png) |
| --- | --- | --- |
| ![Camaleão](acervo/pasqualin-v91.png) | ![Filhote](acervo/pinguim-e.png) | ![Coruja](acervo/pipa.png) |

O Laboratório reúne as criações do Estúdio Tales e acompanha a evolução do Pasqualin. A V1 preserva o primeiro modelo. Na V2, o olhar acompanha o dedo e as pálpebras se movem em torno do globo ocular. A junção da cauda com o corpo ganhou uma curva mais suave. A V3 foi reconstruída a partir da receita V2 e dos registros da modelagem após a indisponibilidade do arquivo local. As patas, dedos e tronco formam uma superfície contínua, com novo relevo nas bochechas e nos arcos dos olhos. Na V4, os arcos se integram à testa, as pálpebras têm dobras inferiores e a mandíbula afina até o papo. Três expressões combinam a abertura dos olhos com o movimento da testa, das bochechas e da boca. O jogo permanece independente.

### Pasqualin V9.1 · Luz do focinho e acabamento da nuca

Em cada comparação, a V9 aparece em cima e a V9.1 embaixo. Toque na imagem para ampliar.

| [Luz no focinho](testes/telas/v9.1/luz.png) | [Da coroa à nuca](testes/telas/v9.1/nuca.png) |
| --- | --- |
| [![Detalhe das narinas e do lábio](testes/telas/v9.1/luz.png)](testes/telas/v9.1/luz.png) | [![Escamas da crista sobre a nuca](testes/telas/v9.1/nuca.png)](testes/telas/v9.1/nuca.png) |

[Retrato da V9.1](pasqualin/v9.1/Pasqualin.png) · [Arte original](pasqualin/referencia.png) · [Vista traseira](pasqualin/v9.1/vista2.png) · [Perfil esquerdo](pasqualin/v9.1/perfil1.png) · [Perfil direito](pasqualin/v9.1/perfil0.png) · [Como abrir no celular](README.md#conferir-pelo-celular)

A luz da ponte se distribui sobre uma área maior. O material reduz o reflexo entre as narinas e conserva o brilho nas placas acima da boca. Na nuca, as escamas da crista perdem altura até o pescoço. A suavização da malha e a mistura gradual dos verdes retiram a borda que aparecia ao girar a V9.

O [teste da luz](testes/comparar_v91.py) compara cada render com a arte de 840 × 840 na câmera 01. A tabela mostra a diferença média absoluta por canal RGB, de 0 a 255. Valores menores indicam cores mais próximas da referência. A medição também inclui textura e sombras.

| Região | V9 | V9.1 |
| --- | ---: | ---: |
| Ponte nasal | 24,23 | 18,26 |
| Narinas | 20,31 | 12,66 |
| Lábio | 21,53 | 18,82 |
| Focinho | 19,21 | 15,90 |
| Rosto | 19,90 | 18,53 |

No [teste da nuca](testes/nuca.py), a maior diferença de cor entre vértices vizinhos na faixa de transição caiu de 66 para 17 na mesma escala. Os centros das pupilas no retrato ficaram a 1,1 e 1,7 pixel dos pontos de referência. Os pontos extremos do focinho no GLB mantiveram a altura e a profundidade da V9.

O [Blender editável](pasqualin/v9.1/Pasqualin.blend) contém os controles faciais e as luzes. A [receita](pasqualin/v9.1/pasqualin.py) também exporta o [modelo do celular](pasqualin/v9.1/Pasqualin.glb). O modo 3D usa luzes em tempo real e uma malha mais leve. Para avaliar a luz do Blender, abra Imagens ou Comparar. A [V9](pasqualin/v9/Pasqualin.blend) permanece disponível.

### Pasqualin V9 · Anatomia em 360°

A V8 aparece em cima e a V9 embaixo. Nas duas, a cabeça está alinhada ao tronco, com os olhos voltados para os lados. As câmeras usam a mesma escala.

[![Comparação lateral do Pasqualin, da V8 para a V9](testes/telas/v9/lateral0.png)](testes/telas/v9/lateral0.png)

[Outro lado](testes/telas/v9/lateral1.png) · [V9 de costas](pasqualin/v9/vista2.png) · [V9 na pose do Estúdio](pasqualin/v9/Pasqualin.png) · [Arte original](pasqualin/referencia.png) · [Como abrir no celular](README.md#conferir-pelo-celular)

O focinho desce em cunha até a boca. A coroa avança sobre a nuca e as têmporas mais estreitas deixam os olhos em relevo. O tronco ganhou um arco dorsal e ficou mais estreito entre os flancos. Os cotovelos apontam para trás e os joelhos para a frente. Cada pata tem cinco dedos em pinça, com três internos nas dianteiras e dois nas traseiras. A cauda afina da base à ponta e a espiral aparece nos dois perfis.

**Referências de anatomia**
Usei as fotos do camaleão do Iêmen [no chão](https://github.com/YONUS2020/exotic-pets-hub/blob/main/assets/species/veiled-chameleon.jpg) e [no galho](https://github.com/henryarpon/PetshopWebsite/blob/main/images/Pets/reptiles/Others/veiled-chameleon.jpg) para estudar a coroa, a mandíbula, os apoios e a linha do focinho. O [camaleão-pantera](https://github.com/404pandas/vavc-reptile-expo-2026/blob/main/public/images/panther-chameleon.jpg) orientou o dorso e a base da cauda. As fotos ficam nos sites de origem. O Pasqualin mantém a cabeça grande, as pálpebras expressivas, as pintas, o papo claro e o olhar desconfiado da arte do Estúdio.

**O que foi medido**
O [teste da V9](testes/comparar_v9.py) lê os vértices do GLB em relação ao plano que passa pela profundidade média dos centros dos olhos. A distância até a ponta do focinho passou de 0,470 para 0,769 unidade de cena. A borda posterior da coroa acima de 1,05 unidade de altura local passou de 1,097 para 1,338. A geometria é a mesma para todos os ângulos. Os atalhos giram a câmera, a cabeça e os olhos.

Na câmera 01, na escala da arte de 840 × 840, os [centros das pupilas](testes/olhar.py) ficaram a 0,8 e 1,7 pixel dos originais. O desvio vertical médio das pálpebras inferiores foi de 0,50 e 0,79 pixel. Os centros visíveis das narinas ficaram a 0,26 e 2,29 pixels. Ainda há diferenças na iluminação. O erro absoluto médio por canal RGB no [focinho](testes/telas/v9/focinho.png) passou de 16,1 para 19,2 e no rosto de 18,6 para 19,9, na escala de 0 a 255.

O [Blender editável](pasqualin/v9/Pasqualin.blend) contém a pose do Estúdio e sete câmeras. As câmeras 06 e 07 enquadram os perfis. Para reproduzir a comparação, siga o texto interno LEIA-ME ou use a [receita da V9](pasqualin/v9/pasqualin.py) com a opção `vistas`. O [script de comparação](pasqualin/v9/perfis_v8.py) abre a [V8](pasqualin/v8/Pasqualin.blend) em memória e grava apenas duas imagens em `v9`. O [GLB do celular](pasqualin/v9/Pasqualin.glb) tem a malha simplificada e iluminação em tempo real. Para conferir a luz do Blender, use **Imagens** ou **Comparar**.

### Pasqualin V8 · Do supercílio às narinas

[![Ponte do nariz na arte original à esquerda e na V8 à direita](testes/telas/v8/ponte.png)](testes/telas/v8/ponte.png)

[Ver no celular](#conferir-pelo-celular) · [Retrato da V8](pasqualin/v8/Pasqualin.png) · [Arte original](pasqualin/referencia.png) · [Comparar com a V7](testes/telas/v8/ponte-v7.png) · [Argila](testes/telas/v8/relevo.png)

Siga as duas fileiras de escamas dos supercílios até as narinas. Na V8, elas fazem parte da malha da cabeça. A ponte tem um rebaixo central e as bordas das duas aberturas têm perfis diferentes. As pintas acompanham o relevo. Entre as narinas e a boca, cada placa segue a curva do sorriso.

O [Blender](pasqualin/v8/Pasqualin.blend) guarda a cena completa e os controles faciais. O [código](pasqualin/v8/pasqualin.py) calcula a inclinação das escamas e o polimento do lábio. A câmera 01 usa a mesma pose da [V7 preservada](pasqualin/v7/Pasqualin.blend). No [GLB](pasqualin/v8/Pasqualin.glb) do celular, a malha é mais leve e o visualizador calcula o relevo fino em tempo real. Para avaliar a luz do Blender, use **Comparar** ou **Imagens**.

O [teste de comparação](testes/comparar_v8.py) mede a diferença absoluta média por canal RGB em relação à arte de 840 × 840, sem mover as imagens. A escala vai de 0 a 255. Um valor menor indica maior proximidade de cor naquele recorte. As áreas se sobrepõem e os lados seguem a visão do observador.

| Região | V7 | V8 |
| --- | ---: | ---: |
| Recorte nasal | 23,9 | 19,8 |
| Ponte | 31,2 | 18,9 |
| Narinas | 18,0 | 13,7 |
| Testa | 27,5 | 25,0 |
| Focinho | 18,5 | 16,1 |
| Lábio | 20,4 | 18,5 |
| Pálpebra E | 12,9 | 12,9 |
| Pálpebra D | 25,5 | 24,4 |
| Coroa | 23,1 | 23,6 |
| Rosto | 20,6 | 18,6 |

Na V8, a coroa ficou um pouco mais distante da arte nessa medição. Ainda há diferenças na sombra junto ao olho menor, na distribuição das escamas da testa e nos reflexos sobre o lábio. Os números incluem a iluminação e não medem a identidade do personagem.

### Pasqualin V7 · Pálpebras, coroa e focinho

| [Arte original](pasqualin/referencia.png) | [Render da V7](pasqualin/v7/Pasqualin.png) |
| --- | --- |
| ![Referência do Estúdio](pasqualin/referencia.png) | ![Pose da V7 na câmera 01](pasqualin/v7/Pasqualin.png) |

[Olhos](testes/telas/v7/olhos.png) · [Coroa](testes/telas/v7/coroa.png) · [Focinho](testes/telas/v7/focinho.png) · [V6 e V7 em argila](testes/telas/v7/relevo.png) · [Abrir no celular](#conferir-pelo-celular)

A V7 parte da [V6 preservada](pasqualin/v6/Pasqualin.blend). No olho maior, a esclera e as duas pálpebras acompanham a mesma curva na têmpora. Duas dobras mais estreitas se abrem em leque sob o olho menor. A coroa desce até a testa com escamas de alturas variadas. No Blender, luzes de recorte separam o brilho sobre o lábio da luz que atinge as pálpebras. O render usa Khronos PBR Neutral. O visualizador 3D usa uma luz pontual de curto alcance no focinho e simplifica os reflexos.

O [teste dos contornos](testes/olhar.py) mede o desvio vertical médio das bordas sobre o branco dos olhos, na escala da arte de 840 × 840. Na borda inferior à esquerda da imagem, o desvio caiu de 4,01 para 0,48 pixel. À direita, caiu de 1,43 para 0,23 pixel. A medida cobre trechos das pálpebras e varia com a sombra. O centro da pupila à esquerda passou de 0,6 para 0,4 pixel de distância da referência. À direita, passou de 1,0 para 1,4 pixel.

O [teste de cor](testes/comparar_v7.py) usa as mesmas regiões nas duas versões, sem reposicionar o personagem. Cada valor é a diferença média absoluta por canal RGB em relação à arte, de 0 a 255. Valores menores indicam cores mais próximas nesses recortes, que incluem as sombras e parte do fundo.

| Região | V6 | V7 |
| --- | ---: | ---: |
| Rosto | 25,0 | 20,6 |
| Coroa | 27,1 | 23,1 |
| Topo da coroa | 23,3 | 20,7 |
| Pálpebra E | 15,5 | 12,9 |
| Pálpebra D | 36,6 | 25,5 |
| Focinho | 26,0 | 18,5 |
| Lábio | 26,5 | 20,4 |

A coroa ainda tem uma sequência mais regular de pontas. A mudança de luz e de cor também afeta o corpo. No recorte das patas usado na V6, a diferença média passou de 21,8 para 22,5. A arte tem vincos mais finos sob o olho menor e reflexos mais localizados na borda da boca.

[Blender V7](pasqualin/v7/Pasqualin.blend) · [Modelo GLB](pasqualin/v7/Pasqualin.glb) · [Receita](pasqualin/v7/pasqualin.py) · [Galeria](GALERIA.md)

### Pasqualin V6 · Silhueta e olhar

| [Arte original](pasqualin/referencia.png) | [Render da V6](pasqualin/v6/Pasqualin.png) |
| --- | --- |
| ![Pose original](pasqualin/referencia.png) | ![Mesma pose na câmera 01 do Blender](pasqualin/v6/Pasqualin.png) |

[Olhos e coroa](testes/telas/v6/olhos.png) · [Focinho](testes/telas/v6/focinho.png) · [V5 e V6 em argila](testes/telas/v6/relevo.png) · [Girar o modelo no celular](#conferir-pelo-celular)

A [V6](pasqualin/v6/pasqualin.py) parte da V5. A base da coroa se funde à testa. As arcadas acompanham a ponte do focinho e as pálpebras se curvam sobre o globo. O queixo recua junto ao pescoço. Cada pata tem três dedos que se abrem de acordo com o apoio. A cauda afina a cada volta. A luz lateral realça o relevo das escamas.

O [teste de comparação](testes/comparar_v6.py) mede a diferença média absoluta entre os canais RGB da arte e dos retratos na mesma pose. A escala vai de 0 a 255. Cada recorte inclui luz, sombra e parte do fundo. A medida ajuda a localizar diferenças visuais e não representa uma porcentagem de semelhança. Abaixo estão os resultados dos arquivos publicados.

| Área comparada | V5 | V6 |
| --- | ---: | ---: |
| Pose | 30,8 | 20,2 |
| Rosto | 29,4 | 25,0 |
| Olhos | 30,6 | 25,3 |
| Coroa | 35,0 | 27,1 |
| Queixo | 24,6 | 16,4 |
| Cauda | 34,4 | 26,5 |
| Patas | 39,3 | 21,8 |
| Pescoço | 30,3 | 18,6 |

O [teste do olhar](testes/olhar.py) mede o centro de cada área escura da pupila na escala da referência de 840 × 840. Da esquerda para a direita da imagem, os desvios passaram de 6,1 e 2,9 pixels na V5 para 0,6 e 1,0 pixel na V6. A pálpebra inferior próxima ainda difere cerca de 4 pixels em média no trecho medido. O reflexo azul do olho distante é um pouco maior e as dobras estão mais marcadas. O brilho nos lábios e a silhueta da coroa também diferem da arte.

[Blender V6](pasqualin/v6/Pasqualin.blend) · [Modelo GLB](pasqualin/v6/Pasqualin.glb) · [Galeria de ângulos e expressões](GALERIA.md)

### Pasqualin V5 · Escamas e focinho

[![Focinho na arte original em cima e na V5 embaixo](testes/telas/v5/focinho.png)](pasqualin/v5/Pasqualin.png)

[Olhos e supercílios](testes/telas/v5/olhos.png) · [Focinho na V4.4 e na V5](testes/telas/v5/focinho-v44.png) · [Relevo em argila](testes/telas/v5/relevo.png) · [Rosto em 3D](testes/telas/v5/rosto.png) · [Galeria](GALERIA.md)

A [escultura da V5](pasqualin/v5/pasqualin.py) aproxima as narinas e os cantos da boca da posição que ocupam na [arte original](pasqualin/referencia.png). Pequenas placas acompanham o lábio superior. A base dos supercílios se funde à testa, com a borda interna mais perto das pálpebras. Ao sorrir, a dobra inferior do olho mais próximo da câmera se recolhe para a bochecha subir.

No Blender, o atributo `Posição da pele` guarda as coordenadas de repouso. O material usa essas coordenadas para manter as escamas no mesmo lugar durante as expressões. O relevo é menor nas pálpebras, nos lábios e no queixo. No navegador, [o material do visualizador](escamas.js) cria uma aproximação das escamas sobre o GLB. Outros leitores do GLB mostram a geometria e a cor dos vértices, sem esse acabamento procedural.

O [teste do Blender](testes/validar_v4.py) mede as narinas na câmera 01. Em uma imagem de 840 × 840, os centros na V5 ficaram a cerca de um pixel das marcações manuais da arte em (387, 353) e (452, 338). Essas medidas valem para a pose de referência. O queixo ainda é mais cheio e os vincos sob o olho à direita da imagem são mais marcados.

### Pasqualin V4.4 · Coroa e pálpebras

[![Arte original em cima e V4.4 embaixo](testes/telas/v4.4/olhos.png)](pasqualin/v4.4/Pasqualin.png)

[Comparar V4.3 e V4.4 em argila](testes/telas/v4.4/relevo.png) · [Comparar em cores](testes/telas/v4.4/evolucao.png) · [Rosto no celular](testes/telas/v4.4/rosto.png) · [Galeria](GALERIA.md)

Na [receita da escultura](pasqualin/v4.4/pasqualin.py), a coroa tem uma base larga que se funde à testa e se estende até a nuca. O topo segue a silhueta da [arte original](pasqualin/referencia.png). A profundidade e a inclinação vistas de costas são uma interpretação. Os dentes dos supercílios ficaram mais baixos e arredondados, sobre o relevo contínuo que vem das narinas.

A pálpebra inferior esquerda do Pasqualin fica à direita na imagem. No Blender, os controles seguem a vista do observador. Use `Piscar.D` nesse olho. As duas dobras agora convergem junto ao focinho e acompanham o movimento da pálpebra. No outro olho, a borda inferior ganhou volume.

O [teste no Blender](testes/validar_v4.py) confere a ligação da coroa com os arcos e o focinho na mesma superfície de 205.056 vértices. Na projeção da câmera 01, a maior mudança de direção entre segmentos consecutivos da borda inferior, no trecho do canto interno até a íris, passou de 27,4° na V4.3 para 11,4° na V4.4. O teste também verifica o encaixe das pálpebras no fim do piscar.

### Pasqualin V4.3 · Das narinas aos supercílios

[![V4.2 em cima e V4.3 embaixo, em argila](testes/telas/v4.3/relevo.png)](testes/telas/v4.3/argila.png)

[Comparar com a arte original](testes/telas/v4.3/olhos.png) · [V4.2 e V4.3 em cores](testes/telas/v4.3/evolucao.png) · [Rosto no celular](testes/telas/v4.3/rosto.png) · [Galeria](GALERIA.md)

Na V4.2, a borda do supercílio terminava acima do canto interno do olho. Na V4.3, a [receita](pasqualin/v4.3/pasqualin.py) traça uma crista a partir de cada narina. A base se alarga na ponte do focinho, contorna a órbita e afina na têmpora. Os dentes nascem do próprio relevo. A borda em contato com a pálpebra permanece lisa.

A escultura segue a [pose original](pasqualin/referencia.png) e a [arte da cabeça](../../jogos/Casual-e-Simulacao/Teste-de-movimentacao-2/arte/pecas/cabeca.png). A profundidade dos dentes é uma interpretação dessas vistas. Os olhos, as pálpebras e os reflexos mantêm as coordenadas da V4.2.

O [teste no Blender](testes/validar_v4.py) percorre as arestas a partir do focinho e verifica se alcançam pontos nas duas cristas. O arquivo editável contém uma superfície contínua de 202.056 vértices na cabeça. O GLB simplificado mantém os 23 alvos de expressão. O [Godot](testes/godot.gd) importou e reexportou o modelo na versão 4.7.2.

### Pasqualin V4.2 · Pálpebras e reflexos

[![Arte original em cima e V4.2 embaixo](testes/telas/v4.2/olhos.png)](testes/telas/v4.2/olhos-original.png)

[Comparar a V4.1 com a V4.2](testes/telas/v4.2/evolucao.png) · [Expressões no Blender](GALERIA.md) · [Abrir o retrato inteiro](pasqualin/v4.2/Pasqualin.png)

A V4.2 mantém o corpo e os controles da V4.1. À esquerda da tela, a pálpebra superior acompanha a íris quase em linha reta. À direita, a abertura se inclina mais e a dobra inferior sobe em direção à têmpora. Cada olho tem dois reflexos modelados sobre a córnea, com bordas suaves e tamanhos próprios. Os reflexos giram com o olhar e somem sob a pálpebra na piscada. A iluminação do visualizador difere da do Blender.

O [teste do olhar](testes/olhar.py) mede a distância vertical média entre a arte e o render nas bordas visíveis sobre a parte clara dos olhos. O teste usa 20 colunas à esquerda e 11 à direita na escala da referência de 840 × 840 pixels. A última coluna de cada lado compara a área com predominância de azul com a área correspondente na arte. As medidas dependem da luz, da resolução e dos limites de cor. Elas cobrem apenas os trechos amostrados.

| Lado na tela | Versão | Borda superior | Borda inferior | Área azul |
| --- | --- | ---: | ---: | ---: |
| Esquerdo | Arte | — | — | 105,0 px² |
| Esquerdo | V4.1 | 2,92 px | 7,28 px | 119,8 px² |
| Esquerdo | V4.2 | 1,38 px | 4,79 px | 102,8 px² |
| Direito | Arte | — | — | 23,0 px² |
| Direito | V4.1 | 1,71 px | 1,61 px | 94,3 px² |
| Direito | V4.2 | 0,41 px | 0,53 px | 36,8 px² |

### Pasqualin V4.1 · Estudo do olhar

A receita parte da V3 e preserva a pose, a mandíbula, o corpo, a pele e as luzes dessa versão. As órbitas e os arcos acompanham os olhos reposicionados. A íris tem fibras em tons de oliva, um aro escuro e âmbar junto à pupila. Os reflexos seguem a curva da córnea. Abertura dos olhos, piscada e sorriso usam os controles da V4.

[Comparação no celular](testes/telas/v4.1/olhos-original.png) · [V3 e V4.1](testes/telas/v4.1/olhos-v3.png) · [Referência](pasqualin/referencia.png)

O [teste do olhar](testes/olhar.py) localiza o centro da maior região escura em cada janela dos olhos na pose principal. Ele converte as coordenadas para o quadro original de 840 × 840 pixels e mede a distância até a mesma região na arte. A luz e a parte da pupila coberta pela pálpebra influenciam o resultado. Essa medida ajuda a conferir a direção do olhar. A expressão e a semelhança ainda precisam de avaliação visual.

| Distância até a arte em pixels | V3 | V4.1 |
| --- | ---: | ---: |
| Olho à esquerda na tela | 29,3 | 6,4 |
| Olho à direita na tela | 23,3 | 3,9 |

| [Desconfiado](pasqualin/v4.1/desconfiado.png) | [Curioso](pasqualin/v4.1/curioso.png) | [Sorriso](pasqualin/v4.1/sorriso.png) |
| --- | --- | --- |
| ![Olhar de lado](pasqualin/v4.1/desconfiado.png) | ![Pálpebras abertas](pasqualin/v4.1/curioso.png) | ![Bochechas erguidas](pasqualin/v4.1/sorriso.png) |

[Ver a escultura em argila](pasqualin/v4.1/argila.png) · [Corpo inteiro](pasqualin/v4.1/Pasqualin.png) · [Comparar o olhar com a arte original](GALERIA.md)

## Conferir pelo celular

Para ver o modelo em 3D, abra o link **Abrir V9.1 no celular** na [página da revisão](https://github.com/talesjacob-gif/projetos/pull/144). Se o RawGitHack mostrar **One more step**, toque em **Open the page**. No Safari, use Compartilhar → Adicionar à Tela de Início para guardar o atalho dessa versão. Para ver as imagens direto no GitHub, abra a [galeria](GALERIA.md).

1. Em **V9.1 → 3D**, use **← Perfil**, **Costas**, **Perfil →** e **Frente** para alinhar a cabeça ao corpo. **Pose** recupera o retrato. Toque em **Rosto** e experimente **Desconfiado**, **Curioso** e **Sorriso**. Toque em **Corpo** para voltar. Arraste para girar e abra dois dedos para ampliar. A seta circular restaura a vista.
2. Toque em **Seguir o dedo** e deslize sobre o personagem. Toque de novo para voltar ao giro. **Piscar** aciona as quatro pálpebras. A preferência do sistema de reduzir movimento desativa as piscadas espontâneas.
3. Use `#luz` para comparar a iluminação do focinho com a V9 e `#nuca` para ver a continuidade das escamas de costas. As duas comparações abrem sem carregar o GLB. Em **Comparar → Perfis**, toque em **Outro lado** para ver o segundo perfil. O final `#perfil` abre a comparação sem carregar o modelo. Use `#giro` para ir direto ao perfil em 3D. Em **Comparar → Olhos**, a arte original aparece em cima e a versão selecionada embaixo, na mesma escala. Toque em **Coroa** para ampliar a crista ou em **Focinho** para ver as narinas e a boca. Em **Nariz**, deslize a divisória para comparar a ponte ampliada ou toque em **Lado a lado** para conferir as duas imagens inteiras do recorte. Troque a referência pela V9 ou por outra versão na lista. **Argila** mostra o relevo de duas versões sem pintura e está disponível a partir da V4. Escolha **Corpo** e arraste a divisória para ver a pose inteira. Use `#nariz`, `#corpo`, `#olhos`, `#coroa`, `#focinho` ou `#relevo` no fim do endereço para abrir a comparação desejada.
4. Em **Imagens**, use as setas para conferir as vistas do Blender. A partir da V9 há mais dois perfis com a cabeça alinhada ao tronco. A partir da V4, avance para os três retratos e para o estudo em argila. São a alternativa para aparelhos sem WebGL 2.
5. Em **Arquivos**, baixe a versão selecionada. No computador, abra o arquivo editável no Blender 5.3.1. Os materiais procedurais da pele aparecem com F12.

## Acervo do Estúdio

Em **Acervo**, busque por nome ou projeto e filtre pelo tipo. O Pasqualin e o [Pinguim](pinguim/README.md) usam o mesmo [visualizador](visualizador.js). Arraste para girar, abra dois dedos para ampliar e toque em **Seguir o dedo** para guiar o olhar. As versões têm controles próprios para os movimentos disponíveis.

Abra **Pinguim** para ver o filhote E. Pause a marcha, confira os dois perfis e toque em **Ver as 8 · 30 s** para assistir às expressões. **C · Estudo anterior** abre o [modelo C](acervo/pinguim.glb) com seus três clipes. **Comparar** reúne os dois estudos, a arte e o E anterior.

As fichas narrativas usam a capa do projeto como referência. Chefes e alvos dividem dois arquivos de imagem e aparecem individualmente no aplicativo.

Na Central atualizada, acesse **Oficina → Personagens**. O Laboratório e a Oficina usam o mesmo [catálogo](catalogo.json). Ao criar um personagem, adicione a imagem local em `acervo/` e uma entrada com identificador único, nome, tipo, origem, caminho da fonte, imagem e legenda. A atualização do aplicativo e da Central deve incluir a nova versão do catálogo. O cadastro é manual.

<details>
<summary>Abrir as 33 fichas e suas fontes</summary>

| Ficha ou referência | Tipo | Projeto |
| --- | --- | --- |
| [Pasqualin](acervo/pasqualin-v91.png) | 3D | [Camaleão interativo](../../aplicativos/Laboratorio-de-Avatares-3D/pasqualin) |
| [Pinguim](acervo/pinguim-e.png) | 3D | [Casa de gelo](pinguim/README.md) |
| [Pipa](acervo/pipa.png) | 2D | [Estúdio de Personagens](../../ferramentas/estudio-personagens/personagens/pipa.projeto.json) |
| [Fagulha](acervo/fagulha.svg) | 2D | [Fagulha](../../jogos/Acao/Fagulha) |
| [Mosca](acervo/mosca.svg) | 2D | [Pasqualin](../../jogos/Casual-e-Simulacao/Teste-de-movimentacao-2/godot/casa.gd) |
| [Faroleiro](acervo/o-faroleiro-godot.svg) | Narrativa | [O Faroleiro · Godot](../../jogos/Testes/O-Faroleiro-Godot) |
| [Marta](acervo/o-faroleiro-godot.svg) | Narrativa | [O Faroleiro · Godot](../../jogos/Testes/O-Faroleiro-Godot) |
| [Tomé](acervo/o-faroleiro-godot.svg) | Narrativa | [O Faroleiro · Godot](../../jogos/Testes/O-Faroleiro-Godot) |
| [Lia](acervo/o-faroleiro-de-vela-alta.svg) | Narrativa | [O Faroleiro de Vela Alta](../../jogos/Aventura-e-RPG/O-Faroleiro-de-Vela-Alta) |
| [Davi](acervo/o-faroleiro-de-vela-alta.svg) | Narrativa | [O Faroleiro de Vela Alta](../../jogos/Aventura-e-RPG/O-Faroleiro-de-Vela-Alta) |
| [Iara](acervo/o-faroleiro-de-vela-alta.svg) | Narrativa | [O Faroleiro de Vela Alta](../../jogos/Aventura-e-RPG/O-Faroleiro-de-Vela-Alta) |
| [Faroleiro · Vela Alta](acervo/o-faroleiro-de-vela-alta.svg) | Narrativa | [O Faroleiro de Vela Alta](../../jogos/Aventura-e-RPG/O-Faroleiro-de-Vela-Alta) |
| [Senhora](acervo/balcao-nove.svg) | Narrativa | [Balcão Nove](../../jogos/Aventura-e-RPG/Balcao-Nove) |
| [Mulher com pressa](acervo/balcao-nove.svg) | Narrativa | [Balcão Nove](../../jogos/Aventura-e-RPG/Balcao-Nove) |
| [Moça](acervo/balcao-nove.svg) | Narrativa | [Balcão Nove](../../jogos/Aventura-e-RPG/Balcao-Nove) |
| [Menina](acervo/balcao-nove.svg) | Narrativa | [Balcão Nove](../../jogos/Aventura-e-RPG/Balcao-Nove) |
| [Atendente](acervo/balcao-nove.svg) | Narrativa | [Balcão Nove](../../jogos/Aventura-e-RPG/Balcao-Nove) |
| [Protagonista](acervo/meta.svg) | 2D | [Metalepsis](../../jogos/Quebra-cabeca/Metalepsis/godot/personagem.gd) |
| [Pastor e ovelhas](acervo/pastor-de-nuvens.svg) | Capa | [Pastor de Nuvens](../../jogos/Testes/Pastor-de-Nuvens) |
| [Pipa de papel](acervo/pipa-no-vento.svg) | Capa | [Pipa no Vento](../../jogos/Testes/Pipa-no-vento) |
| [Vagalume](acervo/trilha-dos-vagalumes.svg) | Capa | [Trilha dos Vagalumes](../../jogos/Testes/Trilha-dos-vagalumes) |
| [Barcos na neblina](acervo/farol-de-ecos.svg) | Capa | [Farol de Ecos](../../jogos/Testes/Farol-de-Ecos) |
| [Viajante](acervo/pontes-de-sombra.svg) | Capa | [Pontes de Sombra](../../jogos/Testes/Pontes-de-Sombra) |
| [Coroa de Gelo](acervo/chefes.png) | Chefe | [Dedo de Mago](../../jogos/Acao/Dedo-de-Mago/godot/arte/chefes.png) |
| [Colosso de Ferro](acervo/chefes.png) | Chefe | [Dedo de Mago](../../jogos/Acao/Dedo-de-Mago/godot/arte/chefes.png) |
| [Fornalha](acervo/chefes.png) | Chefe | [Dedo de Mago](../../jogos/Acao/Dedo-de-Mago/godot/arte/chefes.png) |
| [Caldeirão](acervo/chefes.png) | Chefe | [Dedo de Mago](../../jogos/Acao/Dedo-de-Mago/godot/arte/chefes.png) |
| [Grimório](acervo/chefes.png) | Chefe | [Dedo de Mago](../../jogos/Acao/Dedo-de-Mago/godot/arte/chefes.png) |
| [Cristal](acervo/alvos.png) | Alvo | [Dedo de Mago](../../jogos/Acao/Dedo-de-Mago/godot/arte/alvos.png) |
| [Sombra](acervo/alvos.png) | Alvo | [Dedo de Mago](../../jogos/Acao/Dedo-de-Mago/godot/arte/alvos.png) |
| [Elmo](acervo/alvos.png) | Alvo | [Dedo de Mago](../../jogos/Acao/Dedo-de-Mago/godot/arte/alvos.png) |
| [Brasa](acervo/alvos.png) | Alvo | [Dedo de Mago](../../jogos/Acao/Dedo-de-Mago/godot/arte/alvos.png) |
| [Nuvem](acervo/alvos.png) | Alvo | [Dedo de Mago](../../jogos/Acao/Dedo-de-Mago/godot/arte/alvos.png) |

</details>

## Histórico de entregas

| Versão | Modelo editável | Modelo para visualização | Receita | Triângulos no GLB |
| --- | --- | --- | --- | ---: |
| V1 · Pose inicial | [Blender](pasqualin/v1/Pasqualin.blend) | [GLB](pasqualin/v1/Pasqualin.glb) | [Python](pasqualin/v1/pasqualin.py) | 36.174 |
| V2 · Expressão | [Blender](pasqualin/v2/Pasqualin.blend) | [GLB](pasqualin/v2/Pasqualin.glb) | [Python](pasqualin/v2/pasqualin.py) | 39.678 |
| V3 · Reconstrução | [Blender](pasqualin/v3/Pasqualin.blend) | [GLB](pasqualin/v3/Pasqualin.glb) | [Python](pasqualin/v3/pasqualin.py) | 42.464 |
| V4 · Rosto e expressão | [Blender](pasqualin/v4/Pasqualin.blend) | [GLB](pasqualin/v4/Pasqualin.glb) | [Python](pasqualin/v4/pasqualin.py) | 47.279 |
| V4.1 · Estudo do olhar | [Blender](pasqualin/v4.1/Pasqualin.blend) | [GLB](pasqualin/v4.1/Pasqualin.glb) | [Python](pasqualin/v4.1/pasqualin.py) | 48.112 |
| V4.2 · Pálpebras e reflexos | [Blender](pasqualin/v4.2/Pasqualin.blend) | [GLB](pasqualin/v4.2/Pasqualin.glb) | [Python](pasqualin/v4.2/pasqualin.py) | 49.456 |
| V4.3 · Das narinas aos supercílios | [Blender](pasqualin/v4.3/Pasqualin.blend) | [GLB](pasqualin/v4.3/Pasqualin.glb) | [Python](pasqualin/v4.3/pasqualin.py) | 49.456 |
| V4.4 · Coroa e pálpebras | [Blender](pasqualin/v4.4/Pasqualin.blend) | [GLB](pasqualin/v4.4/Pasqualin.glb) | [Python](pasqualin/v4.4/pasqualin.py) | 49.606 |
| V5 · Escamas e focinho | [Blender](pasqualin/v5/Pasqualin.blend) | [GLB](pasqualin/v5/Pasqualin.glb) | [Python](pasqualin/v5/pasqualin.py) | 49.606 |
| V6 · Silhueta e olhar | [Blender](pasqualin/v6/Pasqualin.blend) | [GLB](pasqualin/v6/Pasqualin.glb) | [Python](pasqualin/v6/pasqualin.py) | 49.834 |
| V7 · Pálpebras, coroa e focinho | [Blender](pasqualin/v7/Pasqualin.blend) | [GLB](pasqualin/v7/Pasqualin.glb) | [Python](pasqualin/v7/pasqualin.py) | 49.888 |
| V8 · Do supercílio às narinas | [Blender](pasqualin/v8/Pasqualin.blend) | [GLB](pasqualin/v8/Pasqualin.glb) | [Python](pasqualin/v8/pasqualin.py) | 49.888 |
| V9 · Anatomia em 360° | [Blender](pasqualin/v9/Pasqualin.blend) | [GLB](pasqualin/v9/Pasqualin.glb) | [Python](pasqualin/v9/pasqualin.py) | 49.584 |
| V9.1 · Luz e nuca | [Blender](pasqualin/v9.1/Pasqualin.blend) | [GLB](pasqualin/v9.1/Pasqualin.glb) | [Python](pasqualin/v9.1/pasqualin.py) | 49.584 |

| Aberto | Primeiro terço | Segundo terço | Fechado |
| --- | --- | --- | --- |
| ![](pasqualin/v9.1/olhar0.png) | ![](pasqualin/v9.1/olhar1.png) | ![](pasqualin/v9.1/olhar2.png) | ![](pasqualin/v9.1/olhar3.png) |

O GLB da V4 pesa 1.734.884 bytes, o da V4.1 pesa 1.701.452 bytes, o da V4.2 pesa 1.728.484 bytes, o da V4.3 pesa 1.718.532 bytes, o da V4.4 pesa 1.733.480 bytes, o da V5 pesa 1.738.840 bytes, o da V6 pesa 1.741.804 bytes, o da V7 pesa 1.747.828 bytes, o da V8 pesa 1.752.988 bytes, o da V9 pesa 1.730.892 bytes e o da V9.1 pesa 1.729.504 bytes. Os onze modelos têm 23 alvos de deformação cada. Vinte controlam as quatro pálpebras, dois movem o rosto e um acompanha o vinco da boca. No Blender, selecione `Cabeça  |  inclinar` e ajuste as propriedades personalizadas `Curioso`, `Sorriso`, `Piscar.E` e `Piscar.D` entre 0 e 1. Para reproduzir cada retrato, deixe apenas o controle desejado em 1. Todos em 0 dão a expressão desconfiada. A câmera 05 enquadra o rosto.

Os GLBs da V2 e V3 preservam dois pivôs de olhar e três alvos de deformação por pálpebra. O código em [app.js](app.js) controla a expressão em tempo real. O movimento depende do visualizador. O GLB não traz um clipe pronto, e o corpo continua sem esqueleto completo. O visualizador usa cores nos vértices e luzes próprias. Na V3, o GLB inclui sombreamento nas cores dos vértices. O visualizador reproduz o relevo com [um shader de pele](escamas.js). O Blender possui seus próprios materiais procedurais.

A [referência](pasqualin/referencia.png) é um recorte quadrado da pose aprovada do Estúdio no [projeto original](https://github.com/talesjacob-gif/projetos/tree/main/jogos/Casual-e-Simulacao/Teste-de-movimentacao-2/arte). As regiões ocultas e o perfil foram estimados a partir das peças e das reações. O [visualizador da V1](historico/visualizador-v1.html) foi preservado com os caminhos relativos atualizados. A distribuição local de Three.js vem do Estúdio de Personagens e mantém a [licença MIT](vendor/LICENSE-three.txt).

## Testar e reconstruir

Na pasta do Laboratório, execute `python -m http.server 3000 --bind 127.0.0.1` e abra `http://127.0.0.1:3000/` no mesmo computador. Para testar fora do ambiente hospedado, sirva esta pasta em uma origem HTTPS. O aplicativo não precisa de credenciais de API nem de bibliotecas externas em tempo de execução.

Use Python 3.13 com bpy 5.3.1 para validar os arquivos. Para regenerar a V9.1, copie a receita para uma pasta separada. Ela cria uma cena nova e substitui os arquivos de mesmo nome ao seu lado.

```sh
python testes/validar.py
python testes/validar_v4.py
python testes/validar_v4.py v4.1
python testes/validar_v4.py v4.2
python testes/validar_v4.py v4.3
python testes/validar_v4.py v4.4
python testes/validar_v4.py v5
python testes/validar_v4.py v6
python testes/validar_v4.py v7
python testes/validar_v4.py v8
python testes/validar_v4.py v9
python testes/validar_v4.py v9.1
python testes/nuca.py
# Para comparar a pose, use Python com Pillow e NumPy
python testes/comparar_v6.py
python testes/comparar_v7.py
python testes/comparar_v8.py
python testes/comparar_v9.py
python testes/comparar_v91.py
# Para medir o olhar, use Python com Pillow
python testes/olhar.py
# Gerar novamente os perfis de controle com a V8 e a V9 em pastas vizinhas
python pasqualin/v9/perfis_v8.py
# Depois, na pasta separada com a receita da V9.1
python pasqualin.py retrato
python pasqualin.py galeria
python pasqualin.py glb
```

O teste `python testes/celular.py http://127.0.0.1:3000/` usa Playwright e Chromium. O teste [Godot](testes/godot.gd) importa e reexporta um GLB em um projeto temporário. Os testes verificaram as malhas, os controles, a troca de versões, a seleção de ângulo e o comparador. No Godot 4.7.2, a V2 preservou os 12 alvos de expressão. A V4, a V4.1 e a V4.2 mantiveram os 23 alvos na importação e foram reexportadas no Godot 4.7.2. No Chromium, o teste cobriu a [tela inicial](testes/telas/v4/inicio.png), o [olhar curioso](testes/telas/v4/curioso.png), o [sorriso](testes/telas/v4/sorriso.png), a [comparação](testes/telas/v4/versoes.png) e a galeria sem WebGL 2. Os testes da V4.1 incluem a [tela inicial](testes/telas/v4.1/inicio.png), o [olhar curioso](testes/telas/v4.1/curioso.png), o [sorriso](testes/telas/v4.1/sorriso.png), a comparação em dois enquadramentos e a galeria sem WebGL. Veja também a V4.2 na [tela inicial](testes/telas/v4.2/inicio.png), no [detalhe do rosto](testes/telas/v4.2/rosto.png), com [curiosidade](testes/telas/v4.2/curioso.png), com [sorriso](testes/telas/v4.2/sorriso.png) e na [comparação com a V4.1](testes/telas/v4.2/olhos-v41.png). Na V4.3, o [teste em telas simuladas](testes/celular.py) cobre a [tela inicial](testes/telas/v4.3/inicio.png), as expressões [Desconfiado](testes/telas/v4.3/desconfiado.png), [Curioso](testes/telas/v4.3/curioso.png) e [Sorriso](testes/telas/v4.3/sorriso.png), o [modo Argila](testes/telas/v4.3/argila.png) e a navegação entre versões.

Na V4.4, o teste cobre a [tela inicial](testes/telas/v4.4/inicio.png), [Desconfiado](testes/telas/v4.4/desconfiado.png), [Curioso](testes/telas/v4.4/curioso.png), [Sorriso](testes/telas/v4.4/sorriso.png), [Argila](testes/telas/v4.4/argila.png) e a [comparação com a V4.3](testes/telas/v4.4/olhos-v43.png). O Godot 4.7.2 importou e reexportou o GLB com 23 alvos de expressão.

Na V5, veja a [tela inicial](testes/telas/v5/inicio.png), as expressões [Desconfiado](testes/telas/v5/desconfiado.png), [Curioso](testes/telas/v5/curioso.png) e [Sorriso](testes/telas/v5/sorriso.png) e as comparações [com a V4.4](testes/telas/v5/olhos-v44.png) e [com a arte original](testes/telas/v5/focinho-original.png). O teste confere se as narinas e os cantos da boca cabem no novo recorte e se o link abre sem carregar o GLB. O Godot 4.7.2 importou e reexportou o modelo com 23 alvos. O desempenho e a instalação no iPhone físico continuam pendentes.

Na V6, o Godot 4.7.2 importou e reexportou o modelo com os 23 alvos. O teste do Blender verifica a continuidade do corpo, o contato das quatro patas com o chão, a separação das garras na pose e a posição das narinas. O teste de celular simula telas de 320 a 430 pixels de largura, tablet e computador. Confira a [tela inicial](testes/telas/v6/inicio.png), o [rosto em 3D](testes/telas/v6/rosto.png) e a [divisória de corpo inteiro](testes/telas/v6/corpo.png).

Na V7, o [teste de celular](testes/celular.py) verifica a abertura direta da [coroa](testes/telas/v7/coroa.png), a troca para a V6, os controles e os enquadramentos. Veja a [tela inicial](testes/telas/v7/inicio.png), o [rosto em 3D](testes/telas/v7/rosto.png) e o [sorriso](testes/telas/v7/sorriso.png). O teste usa Chromium em telas simuladas. O Godot 4.7.2 importou e reexportou o GLB com os 23 alvos.

Para uma próxima versão, mantenha as pastas anteriores, salve os arquivos em uma nova pasta, registre as mudanças e atualize os seletores e testes. A receita de reconstrução da V3 e a [validação dos arquivos](testes/validar.py) seguem a configuração do [GitHub Actions](../../.github/workflows/pasqualin-v3.yml).

Na V8, o teste abre o [detalhe do nariz](testes/telas/v8/nariz.png) sem baixar o GLB e confere os enquadramentos com a divisória e [lado a lado](testes/telas/v8/ponte.png). Veja também o [rosto em 3D](testes/telas/v8/rosto.png) e a [tela inicial](testes/telas/v8/inicio.png). Os testes usam Chromium com telas simuladas. O Godot 4.7.2 importou e reexportou o GLB com os 23 alvos.

Na V9, o [teste de celular](testes/celular.py) confere a [pose original](testes/telas/v9/inicio.png), os dois [perfis](testes/telas/v9/perfil0.png), as [costas](testes/telas/v9/costas.png), a [frente](testes/telas/v9/frente.png) e a troca de versões. O Blender confere os quatro apoios e a divisão dos vinte dedos. O Godot 4.7.2 importou e reexportou a V9 com 23 alvos de expressão. As telas são simulações no Chromium. O desempenho em um iPhone físico ainda precisa ser medido.

Na V9.1, o teste em telas simuladas verifica os atalhos [Focinho](testes/telas/v9.1/luz.png) e [Nuca](testes/telas/v9.1/nuca.png), as versões anteriores e a troca de ângulo. O Godot 4.7.2 importou e reexportou o GLB com os 23 alvos de expressão. Ainda falta testar em um iPhone físico.
