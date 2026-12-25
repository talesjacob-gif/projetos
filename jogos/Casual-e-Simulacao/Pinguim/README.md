# Pinguim

[Pedido #112](https://github.com/talesjacob-gif/projetos/issues/112) · [Jogar o protótipo](https://raw.githack.com/talesjacob-gif/projetos/codex/pinguim-prototipo-112/jogos/Casual-e-Simulacao/Pinguim/index.html) · [Escopo e testes](PROTOTIPO.md)

Toque na barriga, na cabeça, nas nadadeiras e nos pés. Arraste o dedo para guiar o olhar ou deslize para o lado para brincar. Em **Comer**, experimente o peixe e depois o limão. Ponha o filhote para dormir e toque nele para acordá-lo.

No navegador, toque em **Falar**, permita o microfone e diga uma frase curta. Toque em **Parar** ou aguarde 4,5 segundos. A gravação só é usada em memória para a resposta. Sair da página ou desligar o som cancela a captura. Sem permissão, o restante continua disponível.

As barras mostram alimentação, banho, descanso e diversão. Fazer três desses cuidados num dia rende uma pedrinha. Toque na pedra no alto para ver quanto falta. O relógio é o do aparelho. A ausência reduz cada barra até um mínimo de 28%. As pedras ficam guardadas no navegador.

## Executar

Abra `godot/project.godot` no Godot 4.8. A voz precisa da exportação Web em HTTPS ou localhost. Para executar o teste isolado no Linux, rode na pasta do jogo com o Godot 4.8 no PATH.

```sh
godot --headless --path godot --import
XDG_DATA_HOME="$(mktemp -d)" godot --headless --path godot --script ../testes/testar.gd
```

O preset Web exporta para `../index.html` a partir de `godot/`. A automação do PR gera o aplicativo de teste. Use o link com o hash publicado na issue para ver uma versão específica. A instalação na Tela de Início deve usar o endereço definitivo após publicação.

## Personagem

O [Estúdio de Personagens da #109](https://github.com/talesjacob-gif/projetos/tree/94e99d51bca0b65834e63af499fbb73f975855fb/ferramentas/estudio-personagens) exportou `pinguim.json` no formato 1. O pacote tem dez camadas PNG provisórias, dois controles de olho, hierarquia de juntas sem cauda, repouso e carinho. Abra o JSON em **Abrir arquivo salvo** no editor. `personagem.gd` e `malha.gdshader` são os arquivos originais da integração, sem alterações. `otimizar.gd` retira a margem transparente da grade de cada camada ao carregar e corrige as cores das bordas.

A versão 1 só comporta uma reação além do repouso. Cada entrada de `reacoes.json` é um ciclo do editor. Para editar uma reação, coloque o valor dessa entrada em `ciclos[1]` numa cópia do pacote e abra a cópia no editor. Exporte e devolva o novo ciclo à mesma chave. O jogo escolhe o ciclo pelos eventos e usa a interpolação do reprodutor para preservar a pose de partida quando há interrupção. O editor não precisa estar aberto.

O projeto usa a base Godot e a marca oficial do Estúdio Tales. Os símbolos, as formas e os efeitos sonoros provisórios são próprios. [Godot e licenças de terceiros](https://godotengine.org/license/).
