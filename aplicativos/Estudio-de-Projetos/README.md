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
