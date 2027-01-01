# Áudio, animações e efeitos

## Estudo
- [Apple — Designing Audio-Haptic Experiences (WWDC)](https://developer.apple.com/videos/play/wwdc2019/810/): vídeo, slides e exemplos oficiais.
- [Apple — Explore immersive sound design (WWDC)](https://developer.apple.com/videos/play/wwdc2023/10271/).
- [Godot — Audio buses (original)](fontes/godot/audio_buses.rst): roteamento, níveis e processamento.
- [Apple — Games, áudio e interação](https://developer.apple.com/games/get-started/).

## Guia de áudio de cada jogo (`audio.md`)
Na pasta do jogo, com frases curtas:

- **Identidade sonora:** uma frase, ligada às três palavras da ficha.
- **Música:** onde toca e que sensação passa.
- **Sons:** uma linha por momento (entrada, ação, acerto, erro, vitória, derrota) com o que se ouve.

**Como fazer:** usar bibliotecas livres para uso comercial (como as da Kenney e os sons CC0 do Freesound), registrando a origem e a licença, ou gerar os sons por código, como os [geradores do Balcão Nove](../../jogos/Aventura-e-RPG/Balcao-Nove/godot/ferramentas/gerar_sons.py), do [Metalepsis](../../jogos/Quebra-cabeca/Metalepsis/receitas/gerar_sons.py) e do [O Faroleiro](../../jogos/Testes/O-Faroleiro-Godot/godot/ferramentas/gerar_sons.gd).

Em produção mais elaborada, o ElevenLabs (pago) é uma opção: só com o ok do Tales, plano que permita uso comercial e a chave fora do repositório.

**Como o Tales aprova:** ele ouve pelo link, no celular, e aprova ou comenta. Cada música e som precisa reforçar as três palavras.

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
