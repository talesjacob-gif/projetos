# Mago dos Fretes

[Pedido #197](https://github.com/talesjacob-gif/projetos/issues/197)

Dois aplicativos web: o **agenciador** publica o frete e aprova o motorista; o **motorista** vê o frete, aceita e carimba até a entrega.

- `index.html`: escolha de qual testar, só no protótipo.
- `agenciador.html` e `motorista.html`: as telas.
- `src/regras.js`: as regras, sem tela e sem armazenamento.
- `src/dados.js`: onde os dados ficam. Hoje, no navegador; é o arquivo que muda quando houver servidor.
- `marca/`: o logo da empresa em vetor.
- `amostra.html`, `src/papel.js`, `src/papel.css`: a tela de amostra do visual escolhido.
- `fontes/`: letras livres, com a licença.
- `fundo.jpg`: imagem do projeto no Painel. Fonte em `caminhos/fundo.svg`.
- `arte.md`: proposta de identidade. `PROTOTIPO.md`: o que falta.

Testes: `node --test testes/regras.test.mjs` e `node testes/tela.cjs`, este e `testes/amostra.cjs` com Playwright.
