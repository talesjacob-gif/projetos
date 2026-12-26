# Dedo-de-Mago

[Pedido e link de teste nos comentários da issue #115](https://github.com/talesjacob-gif/projetos/issues/115) · [Escopo e testes](PROTOTIPO.md)

Protótipo de ação para celular em pé. Ligue os pontos do livro, levante o dedo, arraste a magia até o alvo e solte. No computador, segure o botão esquerdo do mouse em cada gesto.

## Desenvolvimento

Abra `godot/project.godot` no Godot 4.8 com GDScript. Para importar e reproduzir o teste da partida, execute a partir desta pasta com o Godot 4.8 no caminho de comandos.

```sh
cd godot
godot --headless --import
godot --headless --script ../testes/partida.gd
```

O preset Web usa Compatibilidade, sem threads, com orientação vertical e PWA. O GitHub gera os arquivos de navegador no pull request. O link de teste serve para jogar antes da publicação. Depois da publicação, o [endereço definitivo](https://talesjacob-gif.github.io/projetos/jogos/Acao/Dedo-de-Mago/) poderá ser adicionado à Tela de Início pelo Safari.

As formas provisórias, o ícone e os efeitos sonoros são originais. O projeto não carrega recursos externos.
