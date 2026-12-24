# O Faroleiro (versão Godot)

**[Jogar](https://talesjacob-gif.github.io/projetos/jogos/Testes/O-Faroleiro-Godot/)** · **[Pedir ajuste](https://github.com/talesjacob-gif/projetos/issues/50)**

O Faroleiro de Vela Alta refeito do zero no Godot 4.8, para comparar com a [versão em HTML](https://talesjacob-gif.github.io/projetos/jogos/Aventura-e-RPG/O-Faroleiro-de-Vela-Alta/). Pela ordem de trabalho da issue, esta entrega traz **só a primeira noite**, já com qualidade final. A segunda e a terceira noite e os dois finais vêm depois da aprovação.

## Como jogar

- **Andar:** toque no chão. O faroleiro anda até lá.
- **Conversar, olhar, usar:** toque nas pessoas e nas coisas que têm um sinal redondo em cima (balão = conversar, olho = olhar, seta = ir para outro lugar, cadeado = usar).
- **Falas:** toque em qualquer lugar da tela para passar.
- **Baús:** toque nas frases para marcar V (verdade) ou M (mentira), se quiser. Toque em um baú para escolher e depois em **Abrir o baú**. Só abre depois dessa confirmação.
- **Errar o baú** piora a noite: a tempestade engrossa, a lanterna perde uma gota de óleo e Tomé aparece para comentar. A peça é encontrada de outro jeito e a noite continua. Ninguém fica preso.
- **Botões no alto, à direita:** pausa e som.
- O jogo salva sozinho. Fechar e abrir de novo mostra **Continuar**.

### Instalar no iPhone

1. Abra o link **Jogar** no Safari.
2. Toque no botão **Compartilhar** (o quadrado com a seta para cima).
3. Toque em **Adicionar à Tela de Início** e depois em **Adicionar**.
4. Abra pelo ícone do farol. O jogo abre em tela cheia, deitado, e funciona sem internet depois da primeira vez.

## O que tem na primeira noite

- **Três lugares para andar:** o porto (trapiche, barco da Marta, sino, bote virado), a vila (casas, varal, fumaça das chaminés, gato no telhado, venda do Tomé) e o farol (penhasco, âncora, torre). Dentro da torre fica a sala dos baús; no alto, a lanterna.
- **Dois moradores com corpo e gesto próprios:** Marta, alta, de casaco comprido e chapéu de aba larga, quer o farol aceso já; Tomé, baixo e redondo, de boina, cachecol e bengala, quer a torre no escuro. Cada um cruza os braços, aponta, ri, se assusta, acena e fica triste conforme a fala.
- **Clima em movimento:** chuva com respingos, neblina, ondas, nuvens, vento nas roupas e relâmpagos que clareiam a cena. O erro no baú deixa tudo mais forte.
- **A luz do farol muda a cena:** quando a chama acende, o feixe gira e ilumina a ilha de verdade.
- **Escolha da noite:** dar o clarão que Marta pediu ou guardar o segredo que Tomé pediu. Cada escolha tem uma cena própria e muda a confiança dos dois, mostrada no fim da noite.
- **Baús:** tremor, fechadura, tampa rangendo, luz e brilho quando acerta; poeira e mariposas quando erra. Depois de abrir, uma frase explica por que aquele era o baú certo. A resposta é calculada pelo código, testando a peça em cada baú contra a placa.
- **Som:** mar, chuva, vento, tema musical e efeitos ligados ao instante de cada ação (passos, vozes das falas, sino, baú, trovão, luz). Tudo composto por código no próprio projeto.

## Arquivos do projeto

- `godot/project.godot` e `godot/export_presets.cfg`: configuração do Godot 4.8, renderizador de compatibilidade, exportação Web sem threads, aplicativo instalável com ícones de 144, 180 e 512.
- `godot/cenas/`: a cena do jogo e a cena de personagem (usada pelos três).
- `godot/scripts/jogo.gd`: roteiro, conversas, escolhas, salvamento e pausa.
- `godot/scripts/lugar.gd`: desenho dos lugares em camadas, luzes e feixe do farol.
- `godot/scripts/personagem.gd`: corpo, gestos e andar dos personagens.
- `godot/scripts/clima.gd`: chuva, neblina e clarão do relâmpago.
- `godot/scripts/baus.gd` e `godot/scripts/historia.gd`: baús, enigmas e a conta da resposta.
- `godot/scripts/interface.gd`: falas, escolhas, objetivo, óleo, botões, título e pausa.
- `godot/scripts/som.gd`: música, ambiente e efeitos.
- `godot/sons/`: sons gerados por `godot/ferramentas/gerar_sons.gd`.
- `godot/ferramentas/`: geradores de sons e ícones e o teste automático. Não entram no jogo publicado.

## Arquivos de orientação lidos e o que foi aplicado

- `AGENTS.md`: pasta própria, só esta pasta mudada, app instalável em tela cheia.
- `modelos/README.md`: guias de Testes, história com escolhas e jogo feito no Godot.
- `modelos/GODOT.md`: Godot 4.8 com GDScript, base `godot-base`, compatibilidade, nomes em português, botões grandes, pausa ao sair, som só depois do primeiro toque.
- `modelos/MANUAL.md`: uma ideia central bem resolvida (cuidar de uma luz que duas pessoas querem de jeitos opostos), com começo, escolha, consequência e conclusão.
- `modelos/QUALIDADE.md`: tabela abaixo, com pendente em tudo o que não foi visto no iPhone.
- `modelos/APPLE-DEVELOPER.md`: botões de 88 pontos de jogo (perto de 48 pontos no iPhone), nada colado nas bordas, retorno visual e sonoro no mesmo instante.
- `modelos/biblioteca/01-criacao-e-diversao.md`: a escolha muda a cena e a confiança de forma visível.
- `modelos/biblioteca/02-narrativa-e-arte.md`: fatos guardados (escolhas, confiança) separados do estado da cena; silhuetas diferentes; paleta azul e âmbar.
- `modelos/biblioteca/03-jogabilidade-e-controles.md`: toque leva a uma ação clara; baú tem estado escolhido e confirmação; erro não trava.
- `modelos/biblioteca/04-audio-animacao-e-efeitos.md`: barramentos separados de música, ambiente e efeitos; som no instante da ação; acerto e erro diferentes.
- `modelos/biblioteca/05-programacao-e-desempenho.md`: etapas da noite em sequência; salvamento com chave só deste jogo; percurso testado do começo ao fim.
- `modelos/biblioteca/fontes/ink/WritingWithInk.md`: escolhas com consequência guardada para as próximas noites (ideia, sem usar a biblioteca ink).
- Guias do Godot em `modelos/biblioteca/fontes/godot/`: uma cena por personagem, entradas por toque, barramentos de áudio e desenho estático guardado para pesar pouco.

## Qualidade (modelos/QUALIDADE.md)

| Item | Estado | O que foi visto |
| --- | --- | --- |
| Primeira partida | Pendente | Precisa de alguém que nunca jogou. |
| Resposta de ação | Pendente | No computador, cada toque tem reação e som no mesmo instante. Falta o iPhone. |
| Resultado claro | Pendente | Acerto e erro no baú e as duas escolhas foram jogados no teste automático, com fotos. Falta o iPhone. |
| Dificuldade e progressão | Não se aplica ainda | Só a primeira noite existe. |
| Diversão observada | Pendente | Falta o Tales jogar. |
| Controles no iPhone | Pendente | Botões com 88 pontos de jogo; testado com toque simulado no Chromium em tela de iPhone deitado. Falta o aparelho. |
| Legibilidade de tela | Pendente | Fotos em 1280 x 720 e 1560 x 720 (formato de iPhone atual) sem nada cortado. Falta o aparelho. |
| Movimento e colisão | Pendente | O faroleiro para onde foi tocado e não sai do cenário. Falta o aparelho. |
| Fluidez percebida | Pendente | Não medida em celular. |
| Interrupção e retorno | Pendente | No navegador do computador, esconder a página pausa o jogo e Continuar volta. Falta o iPhone. |
| Progresso e integridade | Pendente | No navegador do computador, recarregar a página volta com Continuar na mesma etapa. Falta o iPhone. |
| Instalação web app | Pendente | Ainda não instalado no iPhone. |
| Ajustes sem regressão | Pendente | Primeira entrega. |
