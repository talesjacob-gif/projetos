# Estúdio de Personagens

[Pedido #109](https://github.com/talesjacob-gif/projetos/issues/109) · [Editor](index.html) · [Exemplos Godot](exemplos/index.html) · [Integração](integracao/README.md) · [Pinguim em 3D](comparar/README.md)

Ferramenta 2D para navegador com WebGL 2. Todo o trabalho de edição acontece no aparelho. O editor e cada exemplo podem rodar sem as pastas dos jogos.

## Usar no iPhone

Abra [o Estúdio no GitHub Pages](https://talesjacob-gif.github.io/projetos/ferramentas/estudio-personagens/) diretamente no Safari. Toque em **Compartilhar → Adicionar à Tela de Início**, ative **Abrir como App** se essa opção aparecer e toque em **Adicionar**. O ícone abre o editor em tela cheia. É preciso conexão para carregar os arquivos do aplicativo.

Antes de trocar de endereço, navegador ou abrir pelo ícone pela primeira vez, toque em **Salvar**. Para continuar a edição, toque no nome do personagem e escolha **Abrir projeto salvo**. Selecione o arquivo `.projeto.json` em Arquivos. O rascunho local pode ficar separado entre a aba e o ícone.

## Trabalhar com os arquivos do repositório

[Pasqualin](personagens/pasqualin.projeto.json), [Pipa](personagens/pipa.projeto.json) e [Pinguim](personagens/pinguim.projeto.json) são os arquivos editáveis que o menu de projetos abre. Cada um guarda a referência, as imagens, as partes e os movimentos. A [receita dos recortes](arte/preparar.js) permite reproduzir as pinturas de Pasqualin e Pipa. O pacote de Pasqualin em `exemplos/` é uma exportação para o Godot, sem a referência.

- Para adicionar uma imagem existente, toque em **Camadas → + → Buscar no GitHub**. Digite **cauda** e selecione `cauda.png` para experimentar em um projeto vazio.
- Para abrir um personagem completo, toque no nome do projeto e em **Buscar no GitHub**. A busca também reconhece arquivos `.projeto.json` e `.personagem.json`. Abrir um projeto substitui a montagem atual. Uma imagem entra como camada.
- A busca consulta a versão `main` pública de `talesjacob-gif/projetos` nas pastas `jogos/`, `personagens/` e `ferramentas/estudio-personagens/`. Alterações em um pull request ainda aberto aparecem na prévia correspondente, antes de entrarem em `main`.
- A busca é opcional e só faz leitura. **Salvar** baixa uma cópia local. Para compartilhar uma nova versão no repositório, inclua o arquivo salvo em um pull request. O repositório é público. Mantenha imagens privadas no aparelho.

## Guardar versões na Central

Aberto pela **Oficina** da [Central do Estúdio](../../central/README.md), o editor ganha mais uma opção. Toque no nome do personagem e em **Guardar versão na Central**. Cada gravação cria uma versão nova, sem substituir as anteriores, e a Oficina reabre qualquer uma delas. **Voltar à Oficina** fica no mesmo menu.

- As versões ficam nos dados privados da Central, fora do repositório. **Salvar** continua baixando o arquivo e serve de cópia se a Central não confirmar a gravação.
- No endereço do GitHub Pages essa opção não aparece. Lá, use **Salvar**.

## Revisar uma alteração antes de aprovar

No menu do nome do personagem, escolha **Revisar PR**, informe o número do pull request de `talesjacob-gif/projetos` e toque em **Ver personagens**. Escolha um arquivo `.projeto.json`. O Estúdio mostra a versão de origem no menu do nome. Abra o PR de novo para carregar uma correção mais recente. Um link com `?pr=111` também abre a lista, se não houver um rascunho local à espera de decisão.

A revisão mostra os personagens da versão do PR, inclusive os que não mudaram. O editor só lê dados de projetos do próprio repositório. Para testar mudanças na interface ou no motor do editor, use a prévia daquela versão do aplicativo. A aprovação e a publicação continuam no GitHub.

## Experimentar o pinguim

O [estudo E em 3D](pinguim-e/README.md) roda em uma página própria. Compare a caminhada, os ombros e o olhar com o [teste C](comparar/README.md). O editor e o jogo continuam independentes desse experimento.

No menu do nome, toque em **Pinguim · Filhote**. Arraste o dedo para guiar o olhar. Toque em **Testar** para fazer carinho. Na aba **Tempo**, escolha **pulo**, **risada**, **vergonha** ou **presente** e experimente a velocidade de 0,25×. Em **Camadas**, selecione uma nadadeira, a cabeça ou o topete para editar as poses.

O projeto usa a [pose aprovada](https://github.com/talesjacob-gif/projetos/issues/112) e as 15 camadas, cinco regiões e 20 ciclos do [pacote do jogo](https://github.com/talesjacob-gif/projetos/blob/fed454fafad36f138734934643b70159dd3dbd9f/jogos/Casual-e-Simulacao/Pinguim/godot/pinguim.json). As coordenadas foram adaptadas à prancheta de 750 × 800 com escala de 86% em torno dos pés, para mostrar o salto inteiro. Os nomes dos ciclos, os tempos e os vínculos permanecem iguais. O arquivo é independente do jogo. Se for substituir o pacote no jogo, confira as posições de toque e dos objetos em cena.

[Comparar a referência com a montagem](validacao/pinguim-montagem.jpg) · [Ver os 20 ciclos](validacao/pinguim-ciclos.jpg)

## Comece com Pasqualin

1. Arraste o dedo para guiar o olhar. Toque no palco ou em **Testar** para ver a cauda reagir. A reação se soma à respiração. No celular, alterne entre **Camadas**, **Ajustes** e **Tempo**.
2. Selecione **Cauda**. Mude o atraso e o ângulo do balanço. Você também pode desativar o balanço em **Movimentos**. O atraso vale para a parte selecionada. Respiração, duração do ciclo, elasticidade e alcance do olhar valem para o personagem ou ciclo inteiro.
3. Escolha **Toque na cauda** na linha do tempo para examinar só a reação. Passe para 0,25×, pause e use os botões de quadro anterior e seguinte. Cada passo representa 1/60 s.
4. Selecione o instante e a parte desejados, toque em **Pose**, ajuste a rotação e conclua. Os losangos abrem poses existentes. O controle de instante muda a posição de uma pose intermediária da parte selecionada. Se duas partes tiverem poses no mesmo instante, você pode mover ou excluir cada uma de forma independente. Os extremos da reação preservam o repouso.
5. Use o ícone de tela dividida para sobrepor a referência. Ajuste a transparência ou abra a comparação lado a lado em repouso.
6. **Salvar** baixa um arquivo editável com a referência. Guarde o arquivo antes de fechar. Para reabrir, toque no nome do personagem e escolha **Abrir projeto salvo**. Os exemplos iniciais permanecem disponíveis no mesmo menu.
7. **Exportar** baixa o pacote para o jogo. Leve o arquivo e o [reprodutor](integracao/README.md) para o projeto escolhido.

## Rascunhos e reações

O editor tenta guardar um rascunho automático das alterações pendentes no armazenamento local do navegador (IndexedDB). Se a aba fechar antes de salvar, volte ao mesmo endereço no mesmo navegador e escolha **Recuperar rascunho**. Salvar o projeto em arquivo ou confirmar a troca de projeto limpa esse rascunho. Existe um rascunho por origem do navegador. Trabalhe em uma aba por vez. O navegador pode apagar dados locais ou impedir a gravação no modo privado. Use **Salvar** para guardar uma cópia permanente.

Em **Tempo**, abra a lista de movimentos, selecione **Nova reação**, escolha um nome e insira poses. Cada reação tem duração e trilhas próprias. Para mudar o nome ou excluir, selecione uma reação e escolha **Editar reação**. A primeira reação é a padrão do botão **Testar** durante o repouso. Se você já selecionou outra, o botão dispara a selecionada. Um novo toque interrompe a reação atual com uma transição a partir da pose em exibição.

## Crie outro personagem

No menu do nome, escolha **Novo projeto**. Toque em **Importar primeira imagem**. Para adicionar mais peças, use **Camadas → + → Importar imagem**. Prefira PNGs transparentes. Se um visualizador embutido não abrir o seletor do sistema, abra o link no Safari ou copie a imagem em Fotos e use **Colar imagem**. Permita a colagem se o navegador solicitar.

A tela mede 750 × 800 unidades. Peças menores ficam centralizadas no tamanho original. Imagens que ultrapassam a tela são reduzidas proporcionalmente. Para facilitar o alinhamento, prepare todas as peças com a mesma margem transparente.

- Use **+** para adicionar uma pintura independente ou uma região deformável na pintura selecionada. As setas mudam a ordem das pinturas. O ícone de olho liga ou desliga a imagem ou a influência da região.
- Em **Montagem**, indique a função, o vínculo com outra parte, a posição e a escala. A cruz move a parte. O osso mostra os pivôs que você pode arrastar. O retângulo indica a área de influência da região. Posicione os limites sobre as juntas e ajuste a curvatura aos poucos.
- Para piscar e seguir o dedo, crie uma região com a função **Olho** para cada olho pintado. Ajuste o centro e os raios sobre a abertura. A pálpebra usa por padrão a pintura logo acima. Para escolher outra amostra de pele, ajuste **Origem X** e **Origem Y** em **Montagem**. As piscadas seguem intervalos variados, independentes da duração do repouso. Para respirar, escolha **Corpo** e posicione o pivô perto dos pés.
- Para reaproveitar um ciclo, abra a Pipa, escolha **Repouso** ou **Toque**, use **Trazer movimento de outro projeto** no menu do nome e escolha o arquivo salvo de Pasqualin. Confira as correspondências antes de aplicar. O editor associa por função e nome, depois por função em ordem de montagem. Partes livres exigem nomes iguais. Partes ausentes ficam de fora. A transferência substitui só o ciclo escolhido. É possível desfazer.

## O que foi conferido

- [Referência e montagem em repouso](validacao/comparacao.png) com a pintura aprovada da [#86](https://github.com/talesjacob-gif/projetos/issues/86). A silhueta foi recortada com uma máscara vetorial. Uma malha contínua liga corpo, cabeça, olhos e cauda. A reação de 1,82 s adapta as curvas da versão publicada. Inclui o olhar em direção à cauda, o movimento das pálpebras, o franzir dos olhos e a abertura da boca com a pintura original. As curvas de expressão ficam nos dados do personagem. A interface de poses edita as transformações das partes. Os ajustes de risada e raiva seguem na #86.
- [Sete quadros de cada personagem](validacao/quadros.jpg) com reação, retorno e piscada. Pipa é uma coruja original sem cauda que usa o mesmo reprodutor para respirar, piscar, olhar e reagir.
- [Jardim](validacao/jardim.png) e [Luar](validacao/luar.png) carregaram o mesmo pacote em projetos separados no Godot 4.8 e na exportação Web do Chromium. O editor foi testado com mouse e toque simulado.
- **Ainda falta** testar no Safari de um iPhone físico, incluindo a meta de 60 quadros por segundo, gestos, arquivos e retorno do segundo plano. A execução por software no ambiente de testes não comprova a taxa no aparelho.

## Rodar e testar localmente

Sirva esta pasta por HTTP, sem instalar dependências no editor.

```sh
python3 -m http.server 8731 --bind 127.0.0.1
```

Abra [o editor local](http://127.0.0.1:8731/). Em outro terminal, rode os testes com Node 22 ou superior. Para o segundo comando, use Playwright com Chromium instalado ou defina a variável CHROMIUM com o caminho do navegador.

```sh
node validacao/motor.test.mjs
node validacao/navegador.cjs
```

## Escopo da versão 2

O editor abre projetos válidos da versão 1 e grava na versão 2. Para usar esses pacotes em jogos, atualize juntos o script e o shader do reprodutor. Cada personagem aceita um repouso, várias reações nomeadas, até 24 partes e quatro regiões de olhos por pintura. As poses são 2D e a deformação é limitada à pintura disponível. Grandes rotações podem exigir novas peças. Cada jogo controla suas interações. Os exemplos demonstram reprodução e toque, sem incorporar a lógica do jogo do Pasqualin.

A arte de Pasqualin vem do projeto do Estúdio Tales. Ícones de interface sob a [licença do Lucide](arte/LICENCA-lucide.txt). Os exemplos incluem os arquivos oficiais Web sem threads do [Godot 4.8 e licenças de terceiros](https://godotengine.org/license/).
