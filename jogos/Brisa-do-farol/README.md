# Brisa-do-farol

Link para testar no celular:

https://talesjacob-gif.github.io/projetos/jogos/Brisa-do-farol/

## Descricao

Brisa do Farol e um jogo curto de toque em que voce guia um barquinho em mar aberto para recolher 10 brisas douradas antes do tempo acabar. Se tocar em 3 ondas escuras, a partida termina.

## Como jogar

1. Toque em **Comecar travessia**.
2. Use os botoes **<** e **>** para mover o barco.
3. Colete 10 brisas douradas.
4. Evite as ondas escuras.
5. Vence ao completar 10/10 brisas antes de 45 segundos.

## Como foi testado

- Abertura local do `index.html` em navegador Chromium.
- Inicio de partida, movimentacao pelos botoes de toque e atualizacao de placar/tempo.
- Fluxo de derrota por tempo e por colisao com ondas.
- Fluxo de vitoria ao atingir 10 brisas e reinicio por botao de replay.
- Verificacao de metadados para instalacao web app (manifest, service worker e tags Apple web app para tela cheia no iPhone).
