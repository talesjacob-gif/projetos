# Estúdio de Projetos · Protótipo A

Um escritório em que o Tales entra nas salas dos setores, vê a versão atual de cada projeto e descobre quem precisa revisar. Pedido na [issue 152](https://github.com/talesjacob-gif/projetos/issues/152). O que está pronto e o que falta fica em [PROTOTIPO.md](PROTOTIPO.md).

Página estática instalável. Abra por um servidor local na raiz do repositório.

| Onde | O que é |
| --- | --- |
| `src/setores.js` | Setores, as 4 categorias, quem avisa quem, cadernos, ferramentas e a regra que divide os arquivos |
| `src/painel.js` | Painel com todos os projetos, por categoria e por setor |
| `src/estado.js` | Transforma arquivos, pull requests e issues em projetos com setores |
| `src/leitura.js` | Leitura do GitHub público, com cópia guardada por 10 minutos |
| `src/trecho.js`, `src/treino.js` | Física e telas do trecho simulado |
| `dados/copia.json` | Cópia de partida, para abrir antes da leitura ao vivo |
| `salas/`, `dados/cenas.json` | Imagens prontas e a posição de cada tela dentro delas |
| `receita/` | Como as imagens e a cópia foram feitas, em código, sem Blender |

## Criação

`criacao/` é a versão simples, com três salas e um jogo. Abra `criacao/index.html`.

| Onde | O que é |
| --- | --- |
| `criacao/src/regras.js` | Salas, peças e o que dá para mexer em cada uma, com o valor de hoje e o lugar no código do jogo |
| `criacao/src/pecas.js`, `partida.js`, `avatar.js` | Peças desenhadas com as contas do jogo, partida leve e o Pasqualin em 3D |
| `criacao/src/estado.js` | Mudanças, comentários e o texto do pedido |
| `criacao/jogo/` | O jogo de verdade, preparado para receber os valores das salas |
| `criacao/receita/` | Como o pacote do jogo, as salas e as fotos do Pasqualin foram feitos |

O motor do Godot vem de `jogos/Testes/O-Faroleiro-Godot`, porque é o mesmo arquivo em todos os jogos. O modelo, a luz e as escamas do Pasqualin vêm do Laboratório de Avatares.

```sh
cd aplicativos/Estudio-de-Projetos/criacao
python3 receita/preparar_jogo.py PASTA_DO_JOGO SAIDA_NOVA GODOT_4.8   # refaz jogo/jogo.pck; ajuste o tamanho em jogo/index.html
node receita/fotos.cjs                                                # fotos do Pasqualin
PAGINA=/criacao/salas.html node ../receita/escritorio/gerar.cjs PASTA_DO_THREE SAIDA trio 96 1 && python3 receita/trio.py SAIDA
node testes/partida.mjs && node testes/navegador.cjs
```

`testes/ajustes.gd` confere, no Godot, que os valores das salas chegam ao jogo.

## Refazer

```sh
node aplicativos/Estudio-de-Projetos/receita/gerar_copia.mjs
cd aplicativos/Estudio-de-Projetos/receita/escritorio
node gerar.cjs PASTA_DO_THREE SAIDA planta,arte 96 1      # imagens (three 0.170 do npm)
node gerar.cjs PASTA_DO_THREE SAIDA arte 96 1 10          # gestos das salas; na planta, 48 1 8
node mascaras.cjs PASTA_DO_THREE SAIDA arte 10            # na planta, 8
python3 montar.py SAIDA                                   # precisa dos 13 cenários na SAIDA
```

## Testar

```sh
node aplicativos/Estudio-de-Projetos/testes/trecho.mjs
node aplicativos/Estudio-de-Projetos/testes/navegador.cjs
```

three.js 0.170 (licença MIT) fica em `bibliotecas/three` e só carrega quando alguém abre um modelo 3D.
