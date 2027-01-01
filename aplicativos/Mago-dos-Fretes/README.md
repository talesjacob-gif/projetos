# Mago dos Fretes

[Pedido #197](https://github.com/talesjacob-gif/projetos/issues/197)

Dois aplicativos web: o **agenciador** publica o frete e aprova o motorista; o celular dos **motoristas** mais indicados toca, o primeiro aceita e carimba até a entrega.

- `index.html`: escolha de qual testar, só na demo.
- `agenciador.html` e `motorista.html`: as telas.
- `src/regras.js`: as regras, sem tela e sem armazenamento.
- `src/cidades.js`: cidades da demo e distância aproximada.
- `src/dados.js`: onde os dados ficam. Hoje, no navegador; é o arquivo que muda quando houver servidor.
- `marca/`: o logo da empresa em vetor.
- `amostra.html`, `src/papel.js`, `src/papel.css`: a tela de amostra do visual escolhido.
- `src/estilo.css`: as telas dos dois aplicativos, sobre o `papel.css`.
- `src/toque.js`, `sons/`: o toque da chamada.
- `fontes/`: letras livres, com a licença.
- `fundo.jpg`: imagem do projeto no Painel. Fonte em `caminhos/fundo.svg`.
- `arte.md`: identidade. `audio.md`: som. `demo.md`: o que a demo faz. `PROTOTIPO.md`: o que falta.

Testes: `node --test testes/regras.test.mjs` e `node testes/tela.cjs`, este e `testes/amostra.cjs` com Playwright.
