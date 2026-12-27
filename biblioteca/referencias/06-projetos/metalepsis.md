# Metalepsis · Como saber se o jogador entendeu?

[Estudos do Estúdio](README.md) · [Expressões e personalidade](../05-expressoes/README.md) · [Qualidade mensurável](../../QUALIDADE.md)

**Tales chegou ao fim do protótipo A sem entender como venceu.** A [comparação](https://github.com/talesjacob-gif/projetos/issues/127#issuecomment-8121479992) pedia que o jogador conseguisse explicar por que a quarta luz não acendia. O teste automático confirmava que a câmera se afastava no fim. Faltou testar se alguém conseguia chegar lá seguindo apenas os destaques da tela.

## Roteiro para a próxima produção

Antes de ampliar a primeira cena jogável, escolha uma descoberta central. Descreva o que o jogador pode observar, o que pode tentar e como vai saber se sua ideia funcionou. Compare duas maneiras de mostrar essa relação e escolha a que melhor atende ao pilar do jogo.

| Quando testar | O que experimentar | O que registrar |
| --- | --- | --- |
| Primeira interação | Jogar no tamanho de tela previsto. Observar o que o personagem faz antes e depois do toque. | Duas capturas. O que se perde se o personagem ficar imóvel? |
| Primeira tentativa errada | Mudar uma coisa de cada vez e repetir a ação. | Que pista sobra na cena para comparar as tentativas? |
| Caminhos inesperados | Repetir um gesto, percorrer os controles em ordem e seguir só o que brilha. Testar também uma hipótese errada plausível. | Qual caminho permite avançar sem usar a ideia central? Se uma surpresa iniciar a descoberta, ainda dá para investigar o que aconteceu? |
| Som e ritmo | Ouvir a versão exportada durante a ação e na volta da trilha ao início. Repetir em volume baixo e sem som. | Aparelho, trecho, sons encobertos pelos efeitos e sinais visuais que continuam legíveis. |
| Primeira partida sem ajuda | Observar a pessoa autorizada a testar, sem dar pistas. Depois da tentativa, ouvir a explicação dela. | Anotar separadamente o que ela fez, o que entendeu e se quis continuar. Sem relato, compreensão e interesse ficam pendentes. |

**Pergunta para depois da tentativa**

> O que mudou depois da sua última ação e o que você tentaria agora para conferir?

## O que aconteceu na comparação

| Campo | Registro |
| --- | --- |
| Pergunta | Como distinguir uma descoberta de um avanço por tentativa e erro, mantendo o mistério da sala? |
| Fontes | Projetos do Estúdio Tales. [Relato de Tales](https://github.com/talesjacob-gif/projetos/issues/127#issuecomment-8122789870) e [parecer de Muse](https://github.com/talesjacob-gif/projetos/issues/127#issuecomment-8122793886). A ficha usa observações e links, sem redistribuir imagens ou sons. |
| Trecho | Da terceira luz até a primeira resposta, com o celular em pé. Os dois protótipos partiram de [8bd252f](https://github.com/talesjacob-gif/projetos/commit/8bd252f55accaf6ff04b873b3de2419e82fcab91). |
| Observação | No A, a fita era apagada a cada luz acesa. No B, a impressora guardava as peças e o resultado de cada tentativa. Ao mudar uma peça, era possível comparar duas linhas e ver qual metade da luz havia mudado. |
| Comparação | Tales preferiu o B e destacou o mistério, a trilha e a impressora. Também achou difícil explicar como a comunicação começava. Ao jogar o B depois da escolha, o Codex deduziu a contradição da luz e consultou o roteiro de testes para reproduzir a conversa. |
| Ambiente | O Codex usou Chromium com toque simulado. O ensaio da regra isolada usou Godot 4.8 estável, sem interface. O Codex não mediu som ou fluidez em iPhone físico. |
| Decisão | Preservar evidências das tentativas e dar ao jogador uma oportunidade de testar sua explicação antes da transição final. |

### Personagem e som

No A, o personagem permanecia no centro enquanto o jogador operava o painel. No B, caminhava até a alavanca e voltava à impressora. Esse movimento ajudava a ligar a ação ao lugar onde aparecia o resultado. A escala dos controles e o contato das mãos com as peças ainda incomodaram Tales.

Tales percebeu o A como um jogo sem trilha. O teste do navegador detectou áudio na saída. Ao medir os temas de sala separadamente com os ganhos configurados para a exploração, o Codex encontrou **−47,4 LUFS no A e −33,6 LUFS no B**. A medição indica uma diferença de volume entre as faixas. A experiência no alto-falante do celular depende também da mistura com os efeitos e do aparelho.

## Como repetir o teste da quarta luz

<details>
<summary>Ver a regra do protótipo A e os resultados com cada tamanho de fita. Contém a solução.</summary>

O painel pedia duas saídas ao mesmo tempo, mas a corrente só percorria um caminho por vez. Ao gravar triângulo e quadrado, em qualquer ordem, o [botão de reprodução brilhava](https://github.com/talesjacob-gif/projetos/blob/01c128eb2a3e499812a33b0f5e2ceda5d073d27e/jogos/Quebra-cabeca/Metalepsis/godot/jogo.gd#L553-L568). Tocar nele iniciava o contato mesmo com a quarta luz apagada.

**Teste simples** · Depois da terceira luz, envie um sinal a cada saída, da esquerda para a direita. Reproduza a fita. O contato começa. É um caminho possível. Não sabemos se foi o caminho de Tales.

**Teste isolado** · Use a [regra do A no commit da comparação](https://github.com/talesjacob-gif/projetos/blob/01c128eb2a3e499812a33b0f5e2ceda5d073d27e/jogos/Quebra-cabeca/Metalepsis/godot/circuito.gd#L55-L88). As saídas de 0 a 3 representam círculo, triângulo, losango e quadrado.

1. Para cada sequência, crie uma instância nova. Passe as saídas `0, 1, 0, 1, 2, 3, 0, 2`, uma por vez, para `executar(saida, false)`. Confira três luzes acesas, fita vazia e ausência de contato.
2. Envie da mesma forma a sequência do teste. Confirme que ainda não houve contato.
3. Chame `executar(-1, true)` uma vez e consulte `contato`. Repita com todas as sequências de um a quatro sinais, incluindo repetições.

| Sinais na fita | Sequências testadas | Iniciaram contato |
| ---: | ---: | ---: |
| 1 | 4 | 0 |
| 2 | 16 | 2 |
| 3 | 64 | 18 |
| 4 | 256 | 110 |

A contagem mede quais sequências a regra aceita. Ela não estima a probabilidade de alguém terminar por acaso. O ensaio começa nas saídas do circuito e não inclui os gestos necessários para montar cada caminho.

</details>

## Histórico

| Versão | Resultado | Decisão para novos protótipos |
| --- | --- | --- |
| [A · Codex · 01c128e](https://github.com/talesjacob-gif/projetos/tree/01c128eb2a3e499812a33b0f5e2ceda5d073d27e/jogos/Quebra-cabeca/Metalepsis/godot) | O contato podia começar ao explorar os controles em ordem. | Acrescentar esse percurso aos testes da solução esperada. |
| [B · Claude · a5e3418](https://github.com/talesjacob-gif/projetos/tree/a5e34181b94ffa0838477952a1670e7266961b1d/jogos/Quebra-cabeca/Metalepsis/godot) | O papel permitia comparar tentativas. A causa do primeiro contato continuou pouco clara. | Testar separadamente a descoberta da regra e o início da comunicação. |

**Experimento em aberto** · Os protótipos diferem em vários aspectos. Para investigar o efeito do histórico, mantenha a mesma cena e varie apenas a permanência dos registros. Observe se a pessoa consegue prever o efeito da próxima ação. Registre à parte as partidas de quem já conhece o enigma.
