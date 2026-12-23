# Jogo de damas

Link para testar no celular:

https://talesjacob-gif.github.io/projetos/jogos/Testes/damas/

## Descricao

Jogo de damas 8x8 para dois jogadores no mesmo aparelho, com controles de toque, captura obrigatoria, promocao a dama e fim de partida com vitoria ou empate.

## Como jogar

1. Toque em uma peca da cor do turno para selecionar.
2. Toque em uma casa marcada para mover.
3. Se houver captura disponivel para sua cor, apenas jogadas de captura sao permitidas.
4. Quando uma peca comum chega a ultima linha do adversario, ela vira dama (marcada com "K").
5. A partida termina quando um lado fica sem pecas, sem movimentos validos, ou quando 40 turnos seguidos ocorrem sem captura nem promocao (empate).

## Regras adotadas

- Tabuleiro 8x8 com movimento diagonal em casas escuras.
- Peca comum anda 1 casa para frente e captura saltando 1 peca adversaria.
- Dama anda 1 casa em qualquer diagonal e tambem captura por salto de 2 casas.
- Em capturas multiplas, a mesma peca deve continuar capturando enquanto houver captura disponivel para ela.
- Se uma peca comum for promovida durante uma captura, a sequencia encerra e o turno passa.

## Como foi testado

- Execucao local abrindo `jogos/Testes/damas/index.html` no navegador.
- Testes manuais de selecao por toque/clique, destaque de jogadas validas e bloqueio de jogadas invalidas.
- Testes manuais de captura simples e captura multipla obrigatoria.
- Testes manuais de promocao para dama e movimentos de dama em ambos os sentidos.
- Testes manuais de fim de jogo por falta de pecas, falta de movimentos e empate por 40 turnos sem progresso.
- Teste de responsividade em viewport mobile (simulacao 390x844) e desktop.
- Verificacao de instalacao PWA com `manifest.webmanifest` e `sw.js`.
