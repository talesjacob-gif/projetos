# Guia do Godot

Vale para todo jogo do Estúdio feito no Godot, para que qualquer IA trabalhe do mesmo jeito. Todo jogo novo é feito nele. Para começar um, copiar os arquivos de [godot-base](godot-base) para a pasta `godot/` do jogo.

## 1. Versão

- **Godot 4.8**, com GDScript. Não usar C#, que não exporta para navegador.
- Não usar código do Godot 3. Na dúvida, consultar a [documentação oficial](https://docs.godotengine.org/en/stable/) da versão 4.8.
- Trocar de versão é decisão do Tales. Muda aqui e em `.github/actions/godot/action.yml`, juntos.

## 2. Pastas

```
jogos/Categoria/Nome-do-Jogo/
  README.md      link para jogar e link da issue
  godot/         o projeto; é aqui que se trabalha
    project.godot
    export_presets.cfg
  index.*        gerados pela automação; nunca editar à mão
```

Em jogo pequeno, os arquivos ficam direto em `godot/`. Quando crescer, separar em `cenas/`, `scripts/`, `arte/` e `sons/`.

## 3. Configuração obrigatória

- Renderizador **Compatibilidade** (`gl_compatibility`), também no celular. É o que abre no Safari.
- Exportação chamada **Web**, para `../index.html`, sem threads, com o aplicativo instalável (PWA) ligado e ícones de 144, 180 e 512.
- Os arquivos de `godot-base` já vêm assim. Trocar o nome, a cor de fundo e a orientação, e criar os ícones `icone.png` (512), `icone-180.png` e `icone-144.png`.
- Nome do jogo único em `config/name`. Ele separa os dados e o cache de um jogo dos outros.

## 4. Nomes e código

- Nomes em português, sem acento: arquivos e variáveis em `letras_minusculas`, nós em `PrimeiraMaiuscula`, constantes em `MAIUSCULAS`.
- Textos que o jogador lê, com acento.
- Declarar os tipos (`var pontos: int`, `-> void`).
- Números de ajuste, como velocidade e dificuldade, em constantes no começo do arquivo.
- Uma cena para cada coisa que se repete ou tem vida própria: personagem, inimigo, tela.
- Movimento sempre multiplicado por `delta`, em `_physics_process`.
- Comentar só o que não é óbvio, em linguagem simples.

## 5. iPhone

- Tudo funciona com o dedo. O teclado é um extra para testar no Mac.
- Botões com pelo menos 44 x 44 pontos na tela do celular e longe das bordas.
- Ao sair do jogo e voltar, a partida pausa e retoma sem susto.
- O som só começa depois do primeiro toque; é regra do Safari.

## 6. Como produzir

1. O pedido começa quando o Tales comenta `@claude` ou `@codex` na issue do jogo.
2. Quem foi chamado trabalha em uma cópia separada e muda só a pasta do jogo.
3. O pull request é aberto com `Closes #número`: pela automação, quando é o Claude, ou pelo Codex. A automação do Godot gera o jogo e comenta o link na issue.
4. O Tales joga e faz o merge, que publica, ou pede ajuste na mesma issue.

Quem produzir de outro jeito, como numa conversa com o Claude, abre o próprio pull request com `Closes #número`. O resto acontece igual.

## 7. Antes de entregar

- O projeto abre e exporta sem erro.
- Uma partida foi do começo ao fim, com vitória e derrota.
- Toque, arraste e reinício foram conferidos.
- Dizer com clareza o que foi testado e o que não foi, principalmente no iPhone de verdade.
