# Guia do Godot

Vale para todo jogo do Estúdio feito no Godot, para que qualquer IA trabalhe do mesmo jeito. Todo jogo novo é feito nele. Para começar um, copiar os arquivos de [godot-base](godot-base) para a pasta `godot/` do jogo.

## 1. Versão

- **Godot 4.8**, com GDScript. Não usar C#, que não exporta para navegador.
- Não usar código do Godot 3. Na dúvida, consultar a [documentação oficial](https://docs.godotengine.org/en/stable/) da versão 4.8.
- Trocar de versão é decisão do Tales. Muda aqui e nas automações `claude.yml` e `gerar-jogo-godot.yml`, juntos.

## 2. Pastas

```
jogos/Categoria/Nome-do-Jogo/
  README.md      link para jogar e link da issue
  fundo.jpg      imagem do projeto no Painel, da Direção de arte
  arte/
    referencia.jpg   imagem que o Tales escolheu; não mudar nem apagar
  godot/         o projeto; é aqui que se trabalha
    project.godot
    export_presets.cfg
  index.*        gerados pela automação; nunca editar à mão
```

Em jogo pequeno, os arquivos ficam direto em `godot/`. Quando crescer, separar em `cenas/`, `scripts/`, `arte/` e `sons/`.

Modelo 3D entra como `.glb`, em `godot/modelos/`. A receita que gera o modelo fica em `modelos-3d/`, ao lado de `godot/`, e nenhum arquivo `.blend` fica dentro de `godot/`. Ver o [guia do Blender](BLENDER.md).

## 3. Configuração obrigatória

- Renderizador **Compatibilidade** (`gl_compatibility`), também no celular. É o que abre no Safari.
- Exportação chamada **Web**, para `../index.html`, sem threads, com o aplicativo instalável (PWA) ligado e ícones de 144, 180 e 512.
- Use a [matriz do projeto](IDENTIDADE.md#ícones-de-projeto) para gerar os ícones da primeira exportação, inclusive em protótipos.
- Os arquivos de `godot-base` já vêm assim. Trocar o nome, a cor de fundo e a orientação, e criar os ícones `icone.png` (512), `icone-180.png` e `icone-144.png`.
- Imagens importadas com compressão **Lossless** (`compress/mode=0`). Com a compressão de vídeo (VRAM), elas somem no navegador.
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
- Jogo em que o personagem anda livre usa **joystick virtual visível**. O Godot 4.8 já traz um, o `VirtualJoystick`; não instalar complemento:

```gdscript
var joystick := VirtualJoystick.new()
joystick.joystick_mode = VirtualJoystick.JOYSTICK_DYNAMIC
joystick.action_left = "ui_left"
joystick.action_right = "ui_right"
joystick.action_up = "ui_up"
joystick.action_down = "ui_down"
joystick.set_anchors_preset(Control.PRESET_LEFT_WIDE)
joystick.anchor_right = 0.5
camada.add_child(joystick)  # dentro de um CanvasLayer
# Em _physics_process: Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
```

## 6. Como produzir

Este é o caminho quando o Claude produz. A diferença para o Codex está no fim desta parte.

1. A arte segue o `arte.md` do jogo. Jogos antigos podem ter uma imagem em `arte/referencia.jpg`.
2. Para começar ou seguir uma etapa, ou pedir ajuste, alguém da equipe marca `@claude` na mesma issue, quando o Tales mandar.
3. O Claude trabalha em uma cópia separada e muda só a pasta do jogo. Se houver imagem escolhida, abre antes de programar e usa a própria arte no jogo, como manda o [guia de arte](ARTE.md). Se não der para usar, para e avisa o Tales.
4. A automação passa o jogo pelo Godot e abre o pull request com `Closes #número`.
5. O Codex procura erros na Versão Beta, e o Claude corrige os que forem reais, sem mudar mais nada. O link da versão corrigida chega na issue, e a prévia aparece depois no [Painel](https://talesjacob-gif.github.io/projetos/aplicativos/Painel-do-Estudio/index.html), no botão **Testar**.
6. O Tales joga. Se quiser mudar algo, comenta na mesma issue começando com `Feedback`. O Claude responde com sugestões e só muda o jogo depois que o Tales aprovar, marcando `@claude`.
7. As rodadas se repetem até a versão definitiva. A do Tales é opcional. Ele aprova cada etapa no Painel e faz o merge, que publica, depois da Qualidade.

As três palavras ficam na issue do jogo, e as paradas seguem o [README](../README.md).

**Demo de cada jogo (`demo.md`, na pasta do jogo):** o que o jogador faz no começo, no meio e no fim, os gestos, o que acontece se errar, a duração e o que fica de fora.

A imagem vale só para aquele jogo. Sem imagem escolhida, seguir o que a issue descreve.

Quem produzir de outro jeito, como o Codex ou uma conversa com o Claude, abre o próprio pull request com `Closes #número`. O Godot roda e o link chega do mesmo jeito. Quem produz não revisa: em jogo do Codex, o parecer é do Claude, pedido com `@claude review` na issue, e o Codex corrige. Quando o Tales pedir ajuste marcando `@claude`, o Claude continua nesse mesmo pull request.

## 7. Antes de entregar

- O projeto abre e exporta sem erro.
- Uma partida foi do começo ao fim, com vitória e derrota.
- Toque, arraste e reinício foram conferidos.
- Uma captura do jogo foi comparada com `arte/referencia.jpg`, quando houver. O que ficou longe foi corrigido ou, se não deu, o trabalho parou e o Tales foi avisado, como manda o [guia de arte](ARTE.md).
- Dizer com clareza o que foi testado e o que não foi, principalmente no iPhone de verdade.
