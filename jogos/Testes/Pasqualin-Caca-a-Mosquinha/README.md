# Pasqualin · Caça à Mosquinha

[Pedido e link da prévia no celular](https://github.com/talesjacob-gif/projetos/issues/150) · [Laboratório](https://github.com/talesjacob-gif/projetos/issues/143)

Toque na mosquinha dourada. A primeira captura inicia os 30 segundos para chegar a cinco. A velocidade sobe a cada acerto. Errar a mira custa o tempo da língua. O botão à direita pausa a partida. Ao voltar de outro aplicativo, toque em Continuar.

<img src="validacao/inicio.png" width="230" alt="Primeira mosquinha"> <img src="validacao/captura.png" width="230" alt="Língua projetada desde a boca"> <img src="validacao/vitoria.png" width="230" alt="Cinco acertos">

## Arquivos e direitos

- [Pasqualin V9.1, do Estúdio](https://github.com/talesjacob-gif/projetos/tree/4cf46c6603d9b73e9ac14e23ae1dbd0e94b39bce/aplicativos/Laboratorio-de-Avatares-3D/pasqualin/v9.1). O GLB é uma cópia inteira da versão final. SHA-256 `f6d89aa59ac1b4c848c8b12be3169c9af1760e6a424eaf3e9ae435736d7f05cd`. A malha usa cores por vértice. O Godot recebe o modelo numa camada transparente, move os olhos e a cabeça e aciona as formas do rosto. A língua é desenhada na tela a partir da posição projetada da boca. O [material do Godot](godot/acabamento.gdshader) recria o relevo das escamas, a rugosidade da ponte e os reflexos do [visor V9.1](https://github.com/talesjacob-gif/projetos/blob/62ed5924e04d88313ce2f71993f664aee81f113c/aplicativos/Laboratorio-de-Avatares-3D/escamas.js). O primeiro quadro preserva o olhar desconfiado. A mira acompanha a mosca na partida e o sorriso marca o acerto.
- Efeitos de língua e captura do [jogo anterior do Estúdio](../../Casual-e-Simulacao/Teste-de-movimentacao-2/godot/sfx), originalmente produzidos no ElevenLabs. Nenhum áudio novo ou música. [Godot e avisos de terceiros](https://godotengine.org/license/).
- [Mosquinha em SVG](icone/mosca.svg), ilustração original deste projeto do Estúdio. Exporte a matriz em PNG RGB de 1024 px e use `python3 ../../../central/icones.py .`. As imagens de 512, 180 e 144 px vão para o Godot. [Miniaturas](validacao/mini.png).

## Repetir o teste

Abra `godot/project.godot` no Godot 4.8 com renderizador Compatibilidade. A partir desta pasta, rode `godot --headless --path godot --import` e `godot --headless --path godot --script "$PWD/validacao/partida.gd"`. Para conferir também a pele e salvar as imagens, use uma tela gráfica, tire `--headless` da segunda chamada e defina `CAPTURAS` com uma pasta existente. O teste usa identificadores de toque 0, 7 e 12345, verifica a perda de foco e encurta o relógio no caso de derrota.

Para comparar com o Laboratório, execute `CAPTURAS=/caminho/da/pasta godot --path godot --script "$PWD/validacao/retrato.gd"` em uma tela gráfica. O teste captura o modelo real na câmera do jogo antes da composição com o cenário, nas expressões desconfiada, sorridente e curiosa. Compare os PNGs de 732 × 732 com os do visor pelo [guia do Estúdio](https://github.com/talesjacob-gif/projetos/blob/ficha/Laboratorio-de-Avatares-3D/biblioteca/AVATARES-3D.md). Valide também o jogo exportado, com o cenário visível.

A prévia Web é gerada pela automação do Estúdio. No Safari, use Compartilhar e Adicionar à Tela de Início. Teste o tamanho do alvo, a pausa ao sair, a retomada, o áudio e a fluidez em um iPhone físico antes de publicar.
