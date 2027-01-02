# Protótipo

O protótipo foi testado pelo Tales e deu lugar à [tela de amostra](arte.md#tela-de-amostra), que é o `index.html`. Ele está guardado em `prototipo.html`, só para consulta.

## O que é simulação na tela de amostra

- **Usar no jogo** não grava nada e não muda nenhum jogo. Fechar o aplicativo apaga a escolha.
- A entrada pelo Painel ainda não existe. O teste abre pelo botão Testar.
- Sem internet, a tela avisa, mas ainda não guarda os personagens no aparelho.
- Falta conferir no iPhone real a fluidez, os sons e o ícone na Tela de Início. Teste automático: `testes/teste.cjs`.

O resto desta página fala do protótipo.

**Pergunta do teste:** ver as duas versões atuando juntas ajuda a escolher? O Tales testou no iPhone em janeiro de 2027: ajudou.

## O que já tem

- Duas versões do mesmo figurante fazem a mesma cena, lado a lado, no mesmo instante, com a mesma luz, o mesmo ângulo e a mesma distância. Só a atuação muda. O centro da câmera acompanha o personagem de cada lado, a pedido do Tales.
- Rodar de novo, pausar, girar com um dedo, aproximar com dois e centralizar. Vale sempre para as duas.
- Escolher pelo toque no personagem ou no nome, **Usar no jogo** e **Desfazer**.
- Rascunho do guia **Como usar**: abre na primeira vez e pelo botão.
- Se uma versão não abre, a tela avisa, oferece **Tentar de novo** e a outra continua.

## O que é simulação

- **Usar no jogo** não grava nada e não muda nenhum jogo. Fechar o aplicativo apaga a escolha.
- A entrada pelo Painel (Produção → Personagens) ainda não existe. O teste abre pelo botão Testar.

## O que falta conferir

- No iPhone real: a câmera que acompanha o personagem, feita depois do primeiro teste. A fluidez não foi medida.
- O figurante tem rosto fixo: não pisca nem muda de expressão. Esse ponto do Reprova se será testado com um personagem próprio.

## Peças

- `prototipo.html`, `elenco.js`, `elenco.css`, `elenco.webmanifest` e `icone/`: o protótipo.
- Figurante e baú: [KayKit](PACOTES.md), CC0, sem alteração nos arquivos.
- `vendor/three-elenco.js`: Three.js 0.180.0, licença MIT, só com as partes usadas.
- `visor-anterior.html`: a tela inicial do Laboratório anterior, guardada sem mudança. Neste ramo, os links das outras páginas antigas para `index.html` abrem a tela de amostra.
- Teste automático: `testes/elenco.cjs`.
