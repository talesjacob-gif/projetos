# Guia de produção de avatares 3D

[Laboratório](../aplicativos/Laboratorio-de-Avatares-3D/README.md) · [Estudo do Pasqualin](referencias/06-projetos/pasqualin.md) · [Pinguim E](referencias/06-projetos/pinguim-e.md) · [Blender](BLENDER.md) · [Referências](REFERENCIAS.md)

A primeira pergunta é o que o personagem fará no jogo. Para caçar uma mosca parado, o Pasqualin precisa mirar, piscar, reagir e lançar a língua. Uma caminhada pede articulações, apoios e testes adicionais. Defina a distância da câmera e o menor tamanho de tela antes de escolher o que modelar.

Planeje até três conversas de direção de arte, se a qualidade permitir. A primeira decide a silhueta, a segunda escolhe a expressão e a terceira valida o personagem em uso. Cada etapa pode ter vários testes internos. Conte quantas vezes foi preciso voltar a uma decisão anterior e por quê.

## 1. Ficha e referências

No Acervo, abra **Editar ficha** ou **Criar**. Preencha o nome, o DNA visual, a anatomia e a próxima decisão de arte. Guarde a arte original e as permissões de uso. Anote o que o jogador precisa reconhecer pela forma, pelos olhos e pelo gesto. Registre também o que pode variar.

Reúna frente, três quartos, dois perfis e costas. Para animais, estude também fotos reais de perfil e apoios. Para objetos ou criaturas inventadas, procure estruturas análogas e identifique o centro de massa. Marque como hipótese uma face que a referência não mostra. A ficha deve distinguir o que vem da arte, o que foi observado e o que está sendo proposto.

## 2. Silhueta antes da pele

Modele volumes grandes em argila com luz neutra. Trave câmera, escala, pose e chão. Observe de 45 em 45 graus, depois por cima e por baixo quando a câmera do jogo permitir. Alterne a silhueta preenchida e o volume iluminado.

- A espécie continua legível sem cor nos dois perfis? Verifique comprimento do focinho, espessura do pescoço e inserção da cauda.
- Os pés tocam o chão e o peso parece sustentado? Confira se a malha atravessa a si mesma ao virar a cabeça.
- A miniatura no celular conserva as formas principais? Se algo sumir, volte aos volumes antes de investir em texturas.

Exporte um primeiro GLB aqui. Compare a pose neutra no Blender, no visor interativo e no motor do jogo ainda nesta etapa.

## 3. Rosto e movimento

Registre o centro das pupilas, a abertura das pálpebras, as extremidades da boca e a direção do olhar sobre a mesma câmera da arte. Faça uma expressão por vez. Teste neutralidade, extremos e transições, inclusive uma piscada completa durante um sorriso. Verifique se o reflexo acompanha o olho, se as pálpebras abraçam o globo e se há frestas.

Use o processo do personagem anterior e preserve suas conquistas. Na V4.1 do Pasqualin foi preciso recuperar a forma da V3 e manter os controles da V4. Ao propor uma mudança, declare o que precisa ficar igual e inclua uma comparação com a última versão boa.

## 4. Diagnóstico e acabamento

Mude uma variável por tentativa, na mesma câmera. Sempre salve antes, depois e instruções de reprodução.

| Sintoma | Teste de isolamento | Próximo ajuste |
| --- | --- | --- |
| Degrau, vinco ou perfil incorreto | Retire a cor e gire a argila com luz lateral | Volume, continuidade e normais |
| Olho sem vida ou com reflexo duplo | Congele o olhar e mova a luz | Reflexos modelados, rugosidade e direção da luz |
| Focinho estourado ou escuro | Fixe a exposição e desligue uma luz por vez | Intensidade, alcance e cor de cada fonte |
| Blender correto, avatar branco no motor | Inspecione o canal COLOR_0 e o albedo | Ative as cores de vértice no material importado |
| O jogo pontua e o modelo sumiu | Fotografe a cena com e sem fundo | Ordem das camadas, câmera e transparência |

## 5. Controle de qualidade e entrega

1. Em [personagens.json](../aplicativos/Laboratorio-de-Avatares-3D/personagens.json), vincule a identidade, as fontes, o visualizador e o render. Abra o visor no celular simulado, pause a animação, alinhe pela frente e use **Shift + seta** para girar 45 graus.
2. Siga o [roteiro de teste](../aplicativos/Laboratorio-de-Avatares-3D/README.md#controle-de-qualidade). Confira as oito vistas salvas, a arte original, a argila quando disponível, a versão anterior e a imagem final. Se faltar uma referência, o teste sinaliza a pendência. Analise o motivo de cada diferença antes de atualizar as bases.
3. Capture o jogo em movimento e parado. Confira recortes, cores, reação ao dedo, sobreposição da interface, pausa e retorno. Registre sistema, navegador e desempenho no aparelho real assim que houver medição. Uma captura simulada não comprova fluidez no iPhone.
4. Quem produz corrige falhas técnicas antes de apresentar. Encaminhe ao diretor uma decisão artística por vez, com imagens comparáveis. Exemplo de pergunta útil para um filhote é se a marcha rápida ainda comunica fragilidade.
5. Preserve a pasta da versão aprovada, o arquivo do Blender, a receita, o GLB, os controles, as referências permitidas e as capturas. Fixe o modelo no jogo por versão e verifique sua integridade. A próxima alteração começa em cópia. Registre o aprendizado e a razão de manter ou reverter a mudança.

## Fidelidade entre visor e jogo

**Todo personagem precisa conservar a aparência aprovada na versão jogável exportada.** Só marque a entrega como pronta depois de conferir materiais, iluminação, reflexos e expressão na cena que o jogador abre. O mesmo GLB pode produzir resultados diferentes. O visor pode gerar a pele, posicionar as luzes e acionar as pálpebras por código.

1. **Fixe a referência.** Registre o modelo, a revisão do código, a câmera, o enquadramento e o tamanho da tela. Capture o visor aprovado em repouso e nas duas reações mais importantes. Identifique as áreas que definem o personagem. Para o Pasqualin, confira cada olho, o focinho e a coroa.
2. **Reproduza a pose no motor.** Congele o tempo, o alvo do olhar e os pesos das expressões. Compare as imagens na mesma escala. Se a silhueta mudar, alinhe a câmera e as articulações primeiro. Confira cor dos vértices, relevo, rugosidade, reflexos, direção e alcance das luzes, sombras, exposição e conversão de cores. Verifique se o brilho dos olhos vem da malha, do material ou da iluminação antes de acrescentar outro.
3. **Meça e olhe.** Defina limites para o corpo e para cada área crítica, com base em diferenças visíveis daquele personagem. Guarde um exemplo aprovado e um defeito conhecido. O teste deve aceitar o primeiro e detectar o segundo. Alterações de expressão e recortes incorretos impedem a aprovação mesmo com média baixa. Para mudar a referência ou os limites, registre a decisão artística com imagens.
4. **Abra a exportação no endereço de entrega.** Capture a primeira tela antes do toque e confira uma ação completa, a reação e a volta ao repouso. Observe a luz do cenário e a interface sobre o rosto. Teste novamente depois de otimizar o jogo. Registre separadamente o navegador simulado e o desempenho no aparelho físico.
5. **Guarde a prova na ficha.** Vincule as capturas do visor e da fase, a versão anterior, o endereço do jogo, os resultados por região e o teste reproduzível. Se alguma região reprovar, isole a causa, corrija e repita a comparação antes de divulgar a versão como final.

O [roteiro do Laboratório](../aplicativos/Laboratorio-de-Avatares-3D/README.md#conferir-o-personagem-no-jogo) descreve a comparação do Pasqualin. Para outro personagem, escolha a própria câmera, as expressões e as áreas de interesse.

## Movimentos reutilizáveis

Na [Biblioteca 3D](../aplicativos/Laboratorio-de-Avatares-3D/movimentos/README.md), veja o gesto em velocidade normal e a ¼×. Confira a preparação, a parte que inicia o movimento, o atraso das extremidades e a volta ao repouso. Observe os pés em relação ao chão. Verifique se o olho chega ao alvo antes da cabeça e se a mandíbula acompanha a língua.

Um clipe pode seguir junto com o personagem no GLB. Para levar o gesto a outra espécie, use as curvas de tempo como referência e associe os controles à nova anatomia. Confira a compatibilidade dos ossos, dos nomes e dos limites. Teste a transição entre repouso e ação, a interrupção por toque, a pausa e a retomada. Registre separadamente os movimentos disponíveis no laboratório e os já integrados no jogo.

## Biblioteca de componentes

| Recurso | Ponto de partida | O que recalibrar |
| --- | --- | --- |
| Câmera e captura de pose | [Visor](../aplicativos/Laboratorio-de-Avatares-3D/visualizador.js) e [retrato](../aplicativos/Laboratorio-de-Avatares-3D/retrato.js) | Centro de giro, escala e largura do perfil |
| Olhos, pálpebras e expressões | [Receita V9.1](../aplicativos/Laboratorio-de-Avatares-3D/pasqualin/v9.1/pasqualin.py) e [controles na cena](../aplicativos/Laboratorio-de-Avatares-3D/app.js) | Raio dos olhos, volumes, eixos locais e fases do fechamento |
| Pele e luz | [Material de escamas](../aplicativos/Laboratorio-de-Avatares-3D/escamas.js) e [luzes no visor](../aplicativos/Laboratorio-de-Avatares-3D/app.js) | Escala da textura, cor, recorte e alcance conforme a espécie |
| Gestos e marcha | [Movimento do Pinguim](../aplicativos/Laboratorio-de-Avatares-3D/pinguim/web/movimento.js) | Apoio, ritmo e inclinação |
| Regressão visual | [Giro em oito vistas](../aplicativos/Laboratorio-de-Avatares-3D/testes/giro.py) | Vistas de referência e critérios específicos de cada personagem |
