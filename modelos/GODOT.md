# Guia do Godot

Vale para todo jogo do Estúdio feito no Godot, para que qualquer IA trabalhe do mesmo jeito. O exemplo a seguir é o jogo `jogos/Testes/Pong-contra-IA`.

## 1. Versão

- **Godot 4.8**, com GDScript. Não usar C#, que não exporta para navegador.
- Não usar código do Godot 3. Na dúvida, consultar a [documentação oficial](https://docs.godotengine.org/en/stable/) da versão 4.8.
- Trocar de versão é decisão do Tales. Muda aqui e na automação `gerar-jogo-godot.yml`, juntas.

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
- Copiar o `export_presets.cfg` do jogo de exemplo e trocar ícones, cor de fundo e orientação.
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

1. Trabalhar em um ramo separado e mudar só a pasta do jogo.
2. Abrir o pull request com `Closes #número` da issue do jogo.
3. A automação gera o jogo e comenta o link de teste na issue. Se der erro, corrigir antes de chamar o Tales.
4. O Tales joga e faz o merge, que publica.

A produção pela API (`APROVADO API`) só faz jogos em HTML. **Não usar esse comentário em jogo do Godot.** Isso vale como exceção à regra do README.

## 7. Antes de entregar

- O projeto abre e exporta sem erro.
- Uma partida foi do começo ao fim, com vitória e derrota.
- Toque, arraste e reinício foram conferidos.
- Dizer com clareza o que foi testado e o que não foi, principalmente no iPhone de verdade.
