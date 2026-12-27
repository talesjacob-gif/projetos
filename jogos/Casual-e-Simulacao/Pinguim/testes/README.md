# Verificação de Pinguim

Versão de produção da [#112](https://github.com/talesjacob-gif/projetos/issues/112), no [PR #113](https://github.com/talesjacob-gif/projetos/pull/113). Godot 4.8 estável, exportação Web sem threads e Chromium com WebGL 2 no Linux.

## Arte e movimento

| Evidência | Como ler |
| --- | --- |
| [Montagem parada](montagem.jpg) | À esquerda, a pintura da ficha. À direita, a montagem das peças da mesma pintura antes de animar. A sombra de chão é separada no jogo. |
| [Jogo aberto](casa.jpg) | Captura em 390 × 844. A janela, a lamparina e o nicho das pedras vêm do cenário 3. |
| [Salto](movimento.jpg) | Da esquerda para a direita, de cima para baixo. Doze amostras do ciclo de 1,27 s a intervalos de cerca de 98 ms. |
| [Reações](reacoes.jpg) | Cada linha acompanha um gesto. Cócegas, escorregão, banho e presente. |
| [Expressões](expressoes.jpg) | Alegria, surpresa, irritação, sono, vergonha, tontura, paixão e nojo. |
| [Telas](telas.jpg) | Jogo em 320 × 568 e 440 × 956, ajustes e coleção. |

As sequências foram extraídas da área de jogo renderizada pelo Godot em uma cópia de teste da exportação. O relógio do personagem avançou em intervalos controlados, com captura depois de cada desenho. O recorte deixa a interface de fora. Isso permite conferir as poses intermediárias, sem medir a taxa de quadros do aparelho.

A revisão dos quadros levou a três ajustes nas linhas do tempo. A espiral passou a caber no enquadramento durante a risada, a queda deixou livre o espaço da dica e as nadadeiras sobem até os olhos na reação de vergonha. As penas das sobrancelhas reforçam a cara de bravo. O cenário do projeto e a referência escolhida foram conferidos byte a byte, assim como o reprodutor e o shader da integração da #109.

## Teste de lógica

No Linux, abra a pasta do jogo e execute com o Godot 4.8 no PATH. O teste usa uma pasta temporária vazia para proteger os dados de quem joga.

```sh
godot --headless --path godot --import
XDG_DATA_HOME="$(mktemp -d)" godot --headless --path godot --script ../testes/testar.gd
```

| Verificação | Resultado |
| --- | --- |
| Importação, carregamento e exportação | Passou. Pacote v2 reaberto e exportado pelo editor. Os 20 ciclos foram acionados no Godot, incluindo o repouso inicial. |
| Toques e interrupções | Passou. Sete regiões, deslize, reação iniciada durante outra, peixe, limão, banho, sono, despertar, pausa e retorno simulados. |
| Som e voz | Passou no Chromium com microfone simulado. Gravação, parada, imitação e recusa de permissão. O teste de lógica conferiu som ligado, silêncio e pausa da música. |
| [Voz e retorno offline](voz.jpg) | Passou no Chromium. A recarga rápida revelou uma perda intermitente do último cuidado. Após salvar também uma cópia local imediata, a coleção manteve uma pedra antes e depois da recarga offline. A saudação tocou e foi possível apagar o nome. |
| Presente e plumagem | Passou. Três cuidados distintos, sem duplicação, troca de dia, ausência longa, três marcos de plumagem e volta ao filhote. |
| Legibilidade e gestos | Passou nos tamanhos simulados. Foram testados toques, inclinação simulada, ajustes e coleção. |
| Resultado da partida e dificuldade | Não se aplica. O ciclo é aberto, sem vitória, derrota ou fases. |
| Primeira experiência e vontade de repetir | Pendente com jogadores na versão final. O protótipo teve aprovação do Tales. |
| iPhone físico | Pendente. Verificar 60 quadros por segundo, conforto dos toques, sensor, saída e retorno ao app, microfone e mixagem no Safari. Instalar pelo endereço definitivo e conferir também com outro jogo do Estúdio instalado. |

## Roteiro de regressão no navegador

1. Inicie com os dados do site vazios. Em ajustes, ligue música e inclinação. Grave o nome e toque no botão de fechar.
2. Incline o aparelho, dê banho e ofereça o peixe. Confira a primeira pedrinha e os três cuidados marcados.
3. Depois do primeiro carregamento completo, desconecte a rede e recarregue a página. Confira a coleção antes e depois do primeiro toque. A saudação deve tocar uma vez.
4. Confira as preferências, apague o nome e negue o microfone em **Falar**. A mensagem de permissão deve aparecer e os demais controles devem continuar funcionando.
5. Repita o cuidado e confira que a coleção continua com uma única pedra nesse dia.
