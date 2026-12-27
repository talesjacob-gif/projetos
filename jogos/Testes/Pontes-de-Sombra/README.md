# Pontes de Sombra

**[Jogar](https://talesjacob-gif.github.io/projetos/jogos/Testes/Pontes-de-Sombra/)**

Aventura de quebra-cabecas para Safari no iPhone em formato PWA.

## Como jogar
- Arraste o dedo perto da luz para girar a lanterna e projetar sombras.
- Toque em um trecho de sombra conectado ao caminho atual para caminhar.
- Toque na luz para alternar fonte nas fases com farol.
- Use `Pausar` e `Reiniciar fase` para controle rapido.

## Estrutura
- `index.html`: shell da interface e canvas.
- `styles.css`: identidade visual noturna e layout mobile.
- `game.js`: cinco fases, progressao, controles de toque, audio sintetico e salvamento local.
- `manifest.webmanifest`: configuracao de instalacao PWA.
- `sw.js`: cache offline basico dos arquivos do jogo.
- `icons/`: icones do app.

## Evidencias e limites de validacao
- Testes realizados neste ambiente:
  - Verificacao de sintaxe JavaScript com `node --check game.js`.
  - Revisao manual do fluxo de fases, validacao de travessia somente em ponte conectada, alternancia de luz e salvamento local via leitura do codigo e execucao local.
- Limitacao:
  - Nao houve validacao fisica em iPhone real neste ambiente; essa confirmacao final depende de teste no aparelho pelo Tales.
