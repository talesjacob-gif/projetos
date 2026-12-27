# Pinguim E · estudo de movimento

[Histórico visual e quatro filmes](historico/README.md) · [Arquivos do teste](web/) · [Comparação A, B e C](../comparar/README.md) · [Pose aprovada e histórico](https://github.com/talesjacob-gif/projetos/issues/112) · [Biblioteca de referências](../../../biblioteca/REFERENCIAS.md)

Este é o filhote isolado que o Estúdio usou para estudar apoio, ombros e olhar. O navegador calcula a pose em tempo real com WebGL 2. A experiência funciona separadamente do jogo e do editor. A versão E conserva a identidade da pintura frontal. O perfil e o dorso são interpretações.

<img src="frente.png" alt="Filhote no teste vertical com comandos de movimento" width="216">
<img src="expressoes.png" alt="Riso com nadadeiras abertas na galeria de expressões" width="216">
<img src="ensaio.png" alt="Painel do teste de 30 segundos, com seleção da densidade de penugem" width="216">

## Expressões e silhueta

[Compare os ombros em repouso e três reações na mesma câmera](historico/README.md#ombros-e-intensidade-das-expressões). Observe a curva que desce de cada lado da cabeça. Acione **Feliz** para ver as nadadeiras subirem e **Vergonha** para vê-las contornar as bochechas. Em **Tonto**, confira se o olhar e o balanço já comunicam o desequilíbrio com os efeitos desligados.

Para ver de perto, abra [o rosto no servidor local](http://127.0.0.1:8731/web/?rosto) ou use `?rosto` no endereço do estudo. A tela abre sem corações, bolha de sono ou espirais de tontura. Toque em **Sem efeitos** para ativá-los e em **Com efeitos** para escondê-los. A troca funciona inclusive em pausa. Compare [a risada e a braveza antes e depois](historico/README.md#o-rosto-acompanha-o-gesto).

Abra **Expressões** no modo livre ou acrescente `?expressoes` ao endereço. A tela começa com o corpo inteiro. Arraste para girar, toque em **Ver rosto** para aproximar e em **Ver as 8 · 30 s** para acompanhar todas as reações. Cada botão individual repete um gesto, mesmo no meio do anterior. **Voltar** recupera o modo livre.

O [roteiro dos gestos](web/expressoes.js) controla o olhar, o bico, as sobrancelhas, o topete, o tronco e as nadadeiras. No filhote redondo, a cabeça se acomoda entre os ombros e as patas sobressaem sob o ventre. Verifique de lado o momento em que ele afasta a nadadeira para espiar e o instante em que oferece a pedrinha.

O [histórico visual](historico/README.md) guarda os desenhos intermediários e os filmes, fora do carregamento do 3D. O comparador permite esconder os nomes e alternar as versões no mesmo instante. A [ficha de expressões](../../../biblioteca/referencias/05-expressoes/README.md#oito-reações-do-pinguim-e) descreve como avaliar a leitura de cada gesto. A proposta infantil ainda precisa de avaliação no iPhone e com o público.

## Pintura da penugem

| Antes | Agora |
| --- | --- |
| <img src="penugem-antes.png" width="300" alt="Faixa preta sob o queixo e peito quase uniforme"> | <img src="penugem-agora.png" width="300" alt="Nuca sombreada, peito com tufos prateados e pontas claras na nadadeira"> |

As duas capturas usam a mesma pose, a mesma câmera a 65° e a mesma luz. Amplie a nuca para ver como o preto da cabeça passa ao cinza. Compare também o brilho das bochechas e a variação dos fios no peito. A [nota de modelagem](../../../biblioteca/referencias/04-modelagem/README.md#penugem-do-filhote) explica o que veio da observação e o que é escolha de pintura.

O navegador [colore a superfície e os fios](web/plumagem.js) ao carregar a malha. A [ponta de cada fio](web/pele.vert) clareia em relação à raiz conforme o tom escolhido. Nesta etapa anterior às expressões, a pintura manteve a malha, as poses e os dois ritmos. As capturas desta página ficam fora do carregamento do 3D.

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

## Teste de 30 segundos

No modo livre em reprodução, toque em **Teste 30 s** (**30 s** em tela pequena). Escolha **Completa** e toque em **Iniciar teste**. O [roteiro automático](web/ensaio.js) começa do repouso e usa a mesma câmera e as mesmas poses nas duas passagens.

| Tempo | O que observar |
| --- | --- |
| 0–10 s | Transferência de peso de frente, contato dos dedos de perfil e parada |
| 10–20 s | Dobra das nadadeiras de frente e de costas |
| 20–30 s | Resposta a um alvo simulado de um lado para o outro, em repouso e andando |

Ao final, toque em **Comparar outra densidade** e depois em **Iniciar teste**. A primeira passagem desenha 94 mil fios e a leve, 47 mil. A malha, os materiais e a resolução de desenho permanecem iguais. O ajuste automático de qualidade continua disponível no modo livre. O tempo em segundo plano fica fora da amostra. Girar o aparelho durante a passagem muda a resolução e interrompe a comparação.

O relatório mostra a média de quadros por segundo, o percentil 95 do intervalo entre quadros e a contagem de intervalos acima de 50 ms. Cada intervalo pertence à etapa em que começou. Os dados vêm do relógio de `requestAnimationFrame`. Eles ajudam a encontrar engasgos no navegador, sem medir diretamente o tempo de GPU ou a latência física do toque. A simulação avança a 60 Hz mesmo quando há menos desenhos por segundo.

Toque em **Copiar resultado**. Acrescente modelo do aparelho, versão do iOS e onde percebeu uma perda de detalhe ou um tranco. O resumo anterior só aparece quando muda a densidade na mesma resolução. O histórico fica na memória desta página.

## Comparar passos

Em **Teste 30 s**, escolha uma densidade de penugem e toque em **Comparar passos**. Para abrir o painel com essa opção em destaque, acrescente `?passos` ao endereço do estudo.

1. **A · 0–15 s**. Observe a marcha atual. De frente, veja como o peito passa de uma pata à outra. De perfil, acompanhe os dedos em relação às marcas do piso.
2. **B · 15–30 s**. A câmera repete o percurso com uma passada mais rápida. Observe se o corpo ainda parece ter peso quando a pata toca o chão.
3. Copie o resultado e inclua qual ritmo pareceu mais natural. O histórico compara somente passagens do mesmo roteiro. Ao fechar o painel, o modo livre continua com a marcha original.

A [ficha da comparação](../../../biblioteca/referencias/06-projetos/pinguim-e.md#comparação-de-dois-ritmos) distingue a cadência aparente de um filhote seguindo um adulto dos passos simulados. A variante B altera o período de marcha, sem acelerar respiração ou piscadas. O teste funciona sem carregar a filmagem.

## Medir a marcha em vídeo

1. Em **Teste 30 s**, escolha **Medir a marcha em um vídeo** e selecione uma gravação autorizada de perfil. O leitor usa uma URL local e descarta o acesso ao fechar. Nenhum arquivo é enviado.
2. Acompanhe uma única pata. Veja o trecho a 0,25×, pause e ajuste a posição. Os botões deslocam o tempo em 20 ms. Vídeos com menos de 50 quadros por segundo podem mostrar o mesmo quadro em dois instantes próximos.
3. Marque o contato, a saída e o próximo contato. Esse retorno começa o ciclo seguinte. Mais duas duplas de saída e contato completam três ciclos. Quando a saída estiver oculta, selecione **Só pousos** antes de marcar e registre quatro contatos consecutivos da mesma pata. Para trocar de modo, use **Desfazer última marca** até zerar a contagem.
4. Após três ciclos, o leitor mostra a cadência. Só calcula o apoio quando há marcações de saída. Use um trecho contínuo em velocidade original, sem cortes nem ciclos omitidos. A reprodução a 0,25× no painel preserva os tempos usados no cálculo. Se a gravação já estiver em câmera lenta, a cadência pode ficar incorreta.
5. Copie as medições antes de voltar. Registre a fonte, a pata, o piso e a velocidade conforme o [protocolo de observação](../../../biblioteca/referencias/01-animais/README.md). A faixa do Pinguim E é uma referência da simulação, sem valor de norma biológica.

## Registro do estudo

A [ficha do Pinguim E](../../../biblioteca/referencias/06-projetos/pinguim-e.md) guarda os resultados por pata e os tempos do olhar. Para repetir as medições, execute `node medir.mjs` nesta pasta com Node.js 22 ou mais recente.

| Questão | O que está implementado | O que falta validar |
| --- | --- | --- |
| A pata desliza? | Os apoios ficam no chão enquanto a câmera acompanha o corpo. A parada termina o passo em curso. O teste numérico mede o deslocamento longitudinal do ponto de apoio. | Comparar a duração do apoio, o balanço lateral e a distância entre passos com um filhote real. |
| O ombro abre uma fresta? | A receita une as nadadeiras ao tronco por anéis de vértices e distribui os pesos até a ponta. O gerador verifica se cada aresta do conjunto tem duas faces. | Examinar a dobra e a sombra durante todo o giro. Uma malha fechada ainda pode se atravessar. |
| O filhote acompanha o dedo? | Olhos, pescoço e tronco respondem em tempos diferentes. O toque também aciona pálpebras e bico. | Conferir a latência e a expressão no aparelho, inclusive durante a caminhada. |
| Quanto custa o detalhe? | 52.182 vértices, 104.216 triângulos na malha, 25 ossos e até 94.000 triângulos adicionais de penugem. A página reduz a densidade dos fios se a taxa de quadros cair. | Medir no iPhone. A malha sozinha ultrapassa o ponto de partida de 50 mil triângulos por tela do [guia do Blender](../../../biblioteca/BLENDER.md). Comparar uma versão simplificada na mesma câmera antes de integrar. |

A [primeira observação de um filhote](../../../biblioteca/referencias/01-animais/README.md#filhote-acompanhando-um-adulto) permite estimar o ritmo. Para a próxima comparação, procure dois trechos de 10 a 30 segundos em velocidade normal, de frente e de perfil, com as patas visíveis. Marque o contato de uma pata, sua saída e o contato seguinte da mesma pata. Divida o tempo de apoio pelo tempo do ciclo. Repita em três ciclos e guarde o intervalo observado, a fonte e a versão do estudo usando a [ficha da biblioteca](../../../biblioteca/REFERENCIAS.md).

## Reproduzir o modelo

A [receita](filhote.py) original deste experimento foi executada com Blender 4.3.2. É um registro histórico do teste WebGL. O guia atual de produção do Estúdio indica 5.3.1 para modelos de jogo. A compatibilidade com essa versão e a importação no Godot ainda precisam ser avaliadas.

```sh
blender -b --factory-startup --python-exit-code 1 -P filhote.py
cmp gerado/malha.bin web/malha.bin
cmp gerado/ossos.json web/ossos.json
```

A receita salva o arquivo editável `gerado/Filhote-E.blend`, a malha e a ordem dos ossos em uma pasta ignorada pelo Git. A versão de comparação permanece em `web/`. O Blender abre com a cabeça ajustada à proporção infantil e uma chave de forma para a prévia das córneas em repouso. Limpar a pose restaura a geometria de base. O navegador aplica os adereços, as [curvas de movimento](web/movimento.js), o [desenho dos fios](web/render.js) e os [controles](web/main.js). O formato binário é próprio deste teste.

## Verificar mudanças

- Com Node.js 22 ou mais recente, execute `npm test`. Os [testes do roteiro](ensaio.test.mjs) conferem a largura dos dois ombros em quatro alturas, os momentos de maior intensidade das reações, o deslocamento dos vértices da testa e das bochechas em relação à cabeça, as trocas de pose, os percentis, os dois ritmos e o cálculo de apoio. O teste verifica o tamanho da malha, os índices e os pesos, depois simula quatro sequências de 650 quadros. Mede a folga nas bordas e a altura de uma amostra de vértices, sem os fios.
- Com Python, Playwright 1.45 ou mais recente e Chromium, execute `python3 navegador.py`. Se necessário, defina `CHROMIUM` com o caminho do executável. O teste abre um servidor local temporário, verifica o WebGL, o painel, as mudanças de orientação e o leitor com marcações sintéticas sobre um [vídeo do próprio Estúdio](../validacao/pinguim-3d.mp4). O relógio do Playwright avança até 1,22 s de cada reação da sequência de 30 s. O teste salva as oito poses e as capturas dos controles em `gerado/capturas/`. O Chromium com toques simulados não mede a fluidez no Safari do iPhone.

Para comparar duas revisões, mantenha a câmera, o gesto e a velocidade iguais e mude uma variável por vez. Registre a decisão e o motivo ao lado da medição.
