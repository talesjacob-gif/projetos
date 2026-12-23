# Áudio, animações e efeitos

## Estudo
- [Apple — Designing Audio-Haptic Experiences (WWDC)](https://developer.apple.com/videos/play/wwdc2019/810/): vídeo, slides e exemplos oficiais.
- [Apple — Explore immersive sound design (WWDC)](https://developer.apple.com/videos/play/wwdc2023/10271/).
- [Godot — Audio buses (original)](fontes/godot/audio_buses.rst): roteamento, níveis e processamento.
- [Apple — Games, áudio e interação](https://developer.apple.com/games/get-started/).

## Oficina
Criar mapa audiovisual de eventos: entrada, interação, impactos, coleta, erros, vitória e derrota. Definir camadas de música, ambiente, efeitos e voz separadas. O áudio de uma ação deve coincidir com o evento visível que o jogador percebe, não com pontuação posterior, fim de animação ou outro evento indireto. Efeitos visuais devem diferenciar importância sem encobrir o jogo. Dar previsibilidade com antecipação, ação e recuperação, evitando atrasar o comando.

Exemplo: acertar um alvo dispara no instante do impacto um efeito sonoro curto, pequena reação de escala e alteração de pontuação; erro tem feedback distinto. Uma celebração pode durar mais sem impedir reinício. Oferecer redução de efeitos intensos e opções de volume.

## Verificação
Começar por toque quando a web exigir desbloqueio de áudio; testar silêncio, interrupção, alternância de aplicativos, retomada, repetição rápida e volumes. Evitar trilhas duplicadas, efeitos cortados e atraso perceptível. Não substituir teste auditivo no iPhone por arquivo existente ou relatório do simulador. Vibração depende de suporte real da plataforma.
