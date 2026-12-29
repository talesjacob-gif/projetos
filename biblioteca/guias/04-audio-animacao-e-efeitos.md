# Áudio, animações e efeitos

## Estudo
- [Apple — Designing Audio-Haptic Experiences (WWDC)](https://developer.apple.com/videos/play/wwdc2019/810/): vídeo, slides e exemplos oficiais.
- [Apple — Explore immersive sound design (WWDC)](https://developer.apple.com/videos/play/wwdc2023/10271/).
- [Godot — Audio buses (original)](fontes/godot/audio_buses.rst): roteamento, níveis e processamento.
- [Apple — Games, áudio e interação](https://developer.apple.com/games/get-started/).

## Guia de áudio de cada jogo (`audio.md`)
Na pasta do jogo: a identidade sonora em uma frase, a música e o som de cada momento importante.

## Oficina
Criar mapa audiovisual de eventos: entrada, interação, impactos, coleta, erros, vitória e derrota. Definir camadas de música, ambiente, efeitos e voz separadas. O áudio de uma ação deve coincidir com o evento visível que o jogador percebe, não com pontuação posterior, fim de animação ou outro evento indireto. Efeitos visuais devem diferenciar importância sem encobrir o jogo. Dar previsibilidade com antecipação, ação e recuperação, evitando atrasar o comando.

Exemplo: acertar um alvo dispara no instante do impacto um efeito sonoro curto, pequena reação de escala e alteração de pontuação; erro tem feedback distinto. Uma celebração pode durar mais sem impedir reinício. Oferecer redução de efeitos intensos e opções de volume.

## Verificação
Começar por toque quando a web exigir desbloqueio de áudio; testar silêncio, interrupção, alternância de aplicativos, retomada, repetição rápida e volumes. Evitar trilhas duplicadas, efeitos cortados e atraso perceptível. Não substituir teste auditivo no iPhone por arquivo existente ou relatório do simulador. Vibração depende de suporte real da plataforma.

### Pistas durante o gesto

Compare quatro momentos com o som desligado e depois ligado.

- **Antes de tocar**, a pista liga a ação ao destino sem cobrir a região que precisa ser vista. Se a primeira tentativa falhar, dê oportunidade de rever a pista.
- **Durante o movimento**, o objeto acompanha o dedo e revela o que se move junto. Confira se a própria mão encobre a informação no aparelho.
- **No bloqueio**, sinalize o contato uma vez e permita recuar. Reserve os sinais de sucesso para ações disponíveis.
- **Ao concluir**, confirme o resultado onde aconteceu. Um reflexo curto e uma mudança da própria peça podem bastar. Confira que o efeito termina sem atrasar a próxima decisão.
