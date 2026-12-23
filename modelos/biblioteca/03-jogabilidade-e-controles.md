# Jogabilidade e controles

## Estudo
- [Apple — Game controls](https://developer.apple.com/design/human-interface-guidelines/game-controls): ergonomia, gestos e retorno ao toque.
- [Designing Game Feel](https://arxiv.org/abs/2011.09201): fundamentação para resposta e percepção.
- [Godot — Input examples (original)](fontes/godot/input_examples.rst): entradas e comandos, condicionado à versão do motor.
- [Apple — Accessibility](https://developer.apple.com/documentation/accessibility/).

## Oficina
Mapear toque, gesto, movimento, câmera, alcance e interação. Ajustar aceleração, desaceleração, zonas de tolerância, colisão e feedback; evitar que o comportamento dependa da taxa de atualização. Para cada ação importante descrever entrada, estado válido, efeito, confirmação, resultado e recuperação.

Exemplo original: toque em alavanca → botão reage imediatamente → alavanca anima → ponte muda de estado → som confirma → objetivo atualizado. Caso inválido: informar que a ponte está travada, sem descontar recurso ou repetir recompensa.

## Verificação
Observar toque breve, longo, rápido, arraste saindo do controle, multitoque, interrupção do sistema, reinício e bordas da tela. Conferir que vitória/falha são inequívocas; recompensa só uma vez; estados de pausa e retorno não travam. Testar no alvo físico e registrar limitações quando indisponível.
