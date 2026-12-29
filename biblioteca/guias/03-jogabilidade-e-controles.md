# Jogabilidade e controles

## Estudo
- [Apple — Game controls](https://developer.apple.com/design/human-interface-guidelines/game-controls): ergonomia, gestos e retorno ao toque.
- [Designing Game Feel](https://arxiv.org/abs/2011.09201): fundamentação para resposta e percepção.
- [Godot — Input examples (original)](fontes/godot/input_examples.rst): entradas e comandos, condicionado à versão do motor.
- [Apple — Accessibility](https://developer.apple.com/documentation/accessibility/).

## Partir do pedido e da demo

- Ler o `demo.md`: o que o jogador faz, com quais gestos, e o que acontece quando erra.
- Conferir as **três palavras** da ficha: o ritmo da resposta, o tamanho do gesto e o custo do erro reforçam cada uma.
- Seguir a identidade do jogo no `arte.md` em menus, botões e avisos ([guia de arte](../ARTE.md)).

## Interface na tela

- Botões de ação ao alcance do polegar, na posição de celular definida no `arte.md`.
- Área de toque de pelo menos 44 × 44 pontos, longe das bordas e áreas reservadas do sistema.
- Durante a partida, fica visível só o que o jogador precisa para decidir: objetivo, estado e a próxima ação possível.
- Cada botão mostra que foi tocado e quando não pode ser usado.
- Sempre há como pausar, voltar e recomeçar, sem disparar ação por engano.

## Ensinar o primeiro gesto

A primeira fase ensina jogando: pouco texto, um gesto novo de cada vez e um lugar seguro para errar. Se quem joga pela primeira vez não descobre o que fazer, ajuste a cena antes de acrescentar explicação.

## Oficina
Mapear toque, gesto, movimento, câmera, alcance e interação. Ajustar aceleração, desaceleração, zonas de tolerância, colisão e feedback; evitar que o comportamento dependa da taxa de atualização. Para cada ação importante descrever entrada, estado válido, efeito, confirmação, resultado e recuperação.

Exemplo original: toque em alavanca → botão reage imediatamente → alavanca anima → ponte muda de estado → som confirma → objetivo atualizado. Caso inválido: informar que a ponte está travada, sem descontar recurso ou repetir recompensa.

## Verificação
Observar toque breve, longo, rápido, arraste saindo do controle, multitoque, interrupção do sistema, reinício e bordas da tela. Conferir que vitória/falha são inequívocas; recompensa só uma vez; estados de pausa e retorno não travam. Testar no alvo físico e registrar limitações quando indisponível.

## Repetir um gesto

Guarde a posição em função do tempo. Reproduza o mesmo caminho com a mesma duração e a física fixa, variando apenas quantas posições chegam por segundo. Por exemplo, teste 30, 60 e 120 eventos por segundo. Depois varie a frequência da simulação separadamente. Eventos de toque, passos da física e quadros exibidos são medidas diferentes.

Quando há inércia, estime a velocidade pela distância ou pelo ângulo percorrido em um intervalo conhecido. Acumule os eventos que chegam juntos. Inclua instantes sem movimento para que segurar a peça freie o deslize. Meça perto de uma decisão real do jogo, onde uma diferença pequena pode mudar o resultado.

| Tentativa | O que verificar |
| --- | --- |
| Soltar em movimento e repetir com uma pausa | Medir quanto a peça ainda anda em cada caso. Comparar as cadências dentro de cada caso. |
| Soltar logo antes do alvo | Se houver assistência, definir seu alcance na escala da tela. Testar dos dois lados e fora do alcance. |
| Alinhar só parte da peça | Conferir cada obstáculo. O encaixe exige que todas as condições estejam satisfeitas ao mesmo tempo. |
| Encostar em um limite e inverter | O movimento de volta começa no mesmo gesto, sem salto nem impulso antigo. |
| Tocar sem arrastar, cancelar ou sair do aplicativo | Conferir que nenhum comando antigo, assistência ou prêmio dispara ao voltar. |

Repita no meio da partida depois que peças ou regras mudarem. Em ações de precisão, registre a margem real e se basta atravessá-la ou se o dedo precisa terminar nela. Defina a tolerância pelo objetivo do jogo antes da comparação.

## Antes de entregar e aprovação

1. Conferir o **Reprova se** da ficha, item por item.
2. Enviar o link. O Tales joga no iPhone e aprova ou diz o que mudar: se entendeu sem explicação, se o toque responde como esperado e se os controles passam as três palavras.

## Em aplicativo

No lugar do `demo.md` e das fases, partir do fluxo principal ([Telas, fluxo e dados](08-aplicativos-telas-fluxo-e-dados.md)). Valem a interface na tela e a verificação de toques. O primeiro uso ensina pela própria tela, com rótulos claros. Na aprovação, o Tales faz o fluxo no iPhone, no lugar de jogar.
