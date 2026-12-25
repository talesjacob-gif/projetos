# Pinguim

[Pedido e link de teste](https://github.com/talesjacob-gif/projetos/issues/112) · [Jogar após publicação](https://talesjacob-gif.github.io/projetos/jogos/Casual-e-Simulacao/Pinguim/index.html) · [Testes e capturas](testes/README.md)

<img src="testes/casa.jpg" alt="Filhote de pinguim na casa de gelo com a aurora na janela" width="310">

## Brinque com o filhote

Passe o dedo pela tela para ele acompanhar com os olhos. Toque na cabeça, na barriga, no bico, nas bochechas, nas nadadeiras e nos pés. Toque na neve para ele andar. Para escorregar, deslize para o lado, toque em **Brincar** ou ative **Brincar ao inclinar** nos ajustes. Se o navegador pedir, permita o sensor.

- Em **Comer**, ofereça peixe. Experimente também o limão.
- Dê um **Banho** de neve e veja a sacudida. Toque em **Dormir** e depois no filhote para acordá-lo.
- Toque em **Falar** e permita o microfone. Diga uma frase curta. Toque em **Parar** ou espere 4,5 segundos. Ele responde com a voz mais aguda.
- Nos **Ajustes**, no alto à direita, use **Ensinar meu nome** para gravar até dois segundos. Ao reabrir o jogo com o som ligado, o primeiro toque libera a saudação. Ali também dá para apagar a gravação e ligar a música.

As quatro barras mostram alimentação, banho, descanso e diversão. Três cuidados diferentes no mesmo dia rendem uma pedrinha. Toque na pedra no alto para ver a coleção. Os dias seguem o relógio do aparelho. O filhote muda de plumagem com 3, 7 e 14 pedras. Desligar **Troca de plumagem** preserva a aparência inicial e a coleção. Ausências reduzem as barras até o mínimo de 28%. Nenhum presente se perde por ficar longe.

## Instalação e dados

Quando o jogo estiver publicado, abra o endereço definitivo no Safari, toque em **Compartilhar**, **Adicionar à Tela de Início** e **Adicionar**. Aguarde o primeiro carregamento online. O endereço temporário na issue serve para testar antes da publicação.

As frases comuns passam pela memória do aparelho e são descartadas. Só a gravação de nome é guardada, por escolha do jogador. O jogo não envia gravações a um servidor. O navegador guarda o progresso e as preferências neste aparelho. Limpar os dados do site apaga esses registros. A versão temporária e a definitiva ficam em sites diferentes.

## Produção

Abra [godot/project.godot](godot/project.godot) no Godot 4.8. Exporte com **Web** para `../index.html` a partir de `godot/`. Para testar microfone, sensor, coleção, ajustes e instalação, use a versão Web em HTTPS ou localhost. A automação do PR gera os arquivos `index.*`.

A [pose aprovada](arte/pose-principal.jpg) vem da imagem incorporada ao SVG da ficha. As [peças transparentes](arte/pecas/) têm margem nas articulações. O cenário é a [imagem 3](arte/referencia.jpg), preservada em `godot/casa.jpg`. A interface respeita a identidade do Estúdio. O chamado, as demais vocalizações e a música ambiente usam áudio original produzido com Sound. Os efeitos de neve e bolha são gerados no jogo.

Abra [pinguim.json](godot/pinguim.json) em **Abrir arquivo salvo** no [Estúdio de Personagens da #109](https://github.com/talesjacob-gif/projetos/tree/02b9da4414fe260b8c25b8b6adcff12136c40de6/ferramentas/estudio-personagens). O pacote v2 leva 15 camadas, cinco regiões de deformação, o interior do bico e 20 ciclos com suas linhas do tempo. Depois de editar, exporte o pacote novamente. O jogo funciona sem o editor.

A integração `personagem.gd` e `malha.gdshader` é a do PR #111. As malhas interpolam as poses e retomam a posição visível quando um gesto interrompe outro. O jogo seleciona as reações e sincroniza áudio, comida, partículas e presentes. `otimizar.gd` descarta áreas transparentes da grade. `plumagem.gd` altera os tons do peito e das nadadeiras nos marcos de crescimento, sobre as mesmas peças.

[Godot e licenças de terceiros](https://godotengine.org/license/)
