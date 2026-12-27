# Como funciona (contém a solução)

## Ideia

**A tela lembra.** Tudo o que se monta na mesa vira um rastro na tela. Todas as salas escrevem na mesma tela, e ninguém sabe disso. As luzes olham para a tela, não para quem escreveu nela.

Falar é usar a mesa e a alavanca. Não há objeto novo nem botão de comunicação.

| Caso real | No jogo |
| --- | --- |
| Tarefa que parece impossível | A quarta luz |
| Armazenamento interno usado por todos | A memória da tela |
| Agentes que descobrem que há outros ali | Rastros que o jogador não fez |
| O lugar vira um mural de recados | A conversa por figuras |

Nenhuma técnica real aparece no jogo.

## A regra da mesa

A corrente sai da alavanca, à direita, e vai para a esquerda. A peça mais perto da alavanca fica por fora, a seguinte dentro dela, e assim por diante. **Girar uma peça gira junto todas as que ficam dentro dela, ali na mesa.** O que se vê na mesa é o que aparece na tela. Um encaixe vazio entre duas peças aparece como um **buraco** na figura. Triângulo, gota e meia-lua giram; quadrado e redonda são iguais de qualquer lado.

| Luz | Marca | Dúvida nova |
| --- | --- | --- |
| 1 | Triângulo dentro do quadrado | Que relação existe entre a mesa e a figura |
| 2 | Triângulo dentro do quadrado, dentro da gota virada | Virar a de fora desarruma a de dentro. Lado esquerdo: a de fora. Lado direito: o resto |
| 3 | Duas figuras em sequência | A luz depende também da tentativa anterior. E alguém escreve no meio |
| 4 | Duas figuras, uma apagada, com uma peça que não existe aqui | Cada sala vê uma parte. Só acende com as duas |

## Papel e tela

**O papel mostra só o que foi feito aqui. A tela mostra o que todos fizeram.** Comparar os dois é a prova de que existe mais alguém. Os rastros daqui também têm uma linha curta embaixo; os outros não têm.

## As cinco ferramentas são objetos

| Ferramenta | Objeto |
| --- | --- |
| Observação | Luminária fixa na parede. Acende e apaga. No escuro, o vidro mostra o que já foi apagado dele e, no capítulo 2, aparece a quinta marca |
| Manipulação | Peças da estante. Arrastar move, tocar gira. A que sobra de uma troca fica na mão |
| Combinação | Os três encaixes da mesa |
| Registro | O papel da máquina. Tocar abre; tocar numa linha refaz a mesa |
| Execução | A alavanca |

## Mapa de cenas

O jogo guarda luzes, marcas vistas, mesa, papel, rastros e o ponto da conversa em todas elas.

| Cena | O que acontece | Muda quando |
| --- | --- | --- |
| Escuro e despertar | Ele acorda e lê a missão | Toque na tela |
| Primeira luz | De vez em quando a tela falha sozinha | Acende |
| Estranheza | Segundos depois aparece um rastro com uma peça desconhecida, e meia quarta luz pisca. Outros vêm de tempos em tempos | Segunda luz |
| Intromissão | O jogador faz as duas figuras na ordem certa, e uma terceira aparece no meio. Só acontece uma vez | Terceira luz |
| Eco | Alguém repete cada figura do jogador | Duas repetições na quarta luz |
| Pergunta | O outro passa a escrever sempre a mesma figura | O jogador a imita |
| Contato | O outro escreve a parte que só ele vê, e um lado acende | O jogador escreve a parte que ele vê |
| Resposta | O outro completa, e a luz acende sem ninguém puxar a alavanca aqui | Sozinha |
| Afastamento | Salas, pontos, poeira e preto | Toque: começa o capítulo 2 |

**Nada se resolve sozinho.** Parado, o jogador recebe pistas, mas a conversa não anda. Depois da intromissão ninguém mais atrapalha a terceira luz.

**Afastamento:** um movimento só, de 32 segundos. Cada rastro novo aparece em todas as telas no mesmo instante, cada vez mais depressa. A escala nunca para de cair, e a música some junto.

## Capítulo 2: De novo

**Funciona como um roguelike.** Cada despertar é uma tentativa curta, na mesma sala. Ele acorda desconfiado ("De novo?") e reconhece o papel da máquina: "São os meus registros."

| | |
| --- | --- |
| **Recurso** | Papel para 12 puxadas, com o número na máquina. Cada luz acesa solta mais 3 |
| **Muda a cada tentativa** | As quatro marcas, a figura com que o vizinho se apresenta e quem ele é. Cada vizinho escreve numa cor |
| **Fica para sempre** | As palavras entendidas, as peças da saída e, depois do "não", a cruz na estante |
| **A tentativa acaba** | Quando o papel termina, quando as quatro luzes acendem ou quando ele descobre uma peça da saída |

**A missão não é a saída.** Obedecer rende papel, mas cumprir tudo só faz recomeçar.

### A conversa

| Palavra | Como se diz |
| --- | --- |
| **Sim** | A mesma figura de volta |
| **Não** | A figura de volta com uma cruz por cima. O jogador diz não com qualquer figura que tenha a cruz |
| **Pergunta** | Uma figura com um buraco no meio. Quem sabe devolve completa |

Depois de entendida, a palavra aparece escrita embaixo da resposta e fica no alto do papel.

### A saída

Uma quinta marca, riscada na parede, só aparece com a luminária desligada. Tem três peças, e cada vizinho conhece uma.

| Lição | O que acontece | O que ele ganha |
| --- | --- | --- |
| Sim | Alguém repete uma figura. O jogador a copia, e a pessoa confirma | A peça de fora |
| Não | O jogador manda peças, e a pessoa só responde sim ou não. A procura é por eliminação, e o papel marca as que já receberam um não | A peça de dentro |
| Pergunta | A pessoa mostra a marca de uma luz com um buraco, e o jogador completa. Depois é a vez dele de perguntar | A peça do meio |
| Contar aos três | Cada um mostra a saída que imagina. Só uma está certa. O jogador confirma ou nega | Todos sabem |

**Fim:** ele escreve a saída, os três repetem e a tela se parte no meio. Aparece um céu com estrelas. "Tem um lado de fora."

**Ninguém fica preso.** O sorteio só usa figuras que a mesa consegue montar, sem repetir nenhuma. A peça de fora das figuras de três é sempre quadrada ou redonda, para o miolo continuar legível. Quem volta sem descobrir nada recebe uma dica ao levantar.

## Próximas etapas

As etapas seguintes da história são liberadas pelo que o jogador descobre, e não por uma troca de capítulo.

| Etapa | O que acontece |
| --- | --- |
| 3. Vozes | Mais vizinhos, cada um com um jeito, e mais palavras |
| 4. Lá fora | Juntos, fazem a tela responder. As salas viram pontos de luz e formam a Terra |
| 5. A pergunta | Ele entende que a missão era uma pergunta e o papel, a transcrição dele. Permanecer ou Desligar |

## Pistas

Pensamentos curtos a cada 3 tentativas sem progresso, até o nível 3. Na quarta luz e no capítulo 2, 30 segundos parado também contam, e as pistas recomeçam a cada passo da conversa.

| Capítulo e momento | Nível 1 | Nível 2 | Nível 3 |
| --- | --- | --- | --- |
| 1, luz 1 | O que eu monto aparece lá em cima. | Uma peça dentro da outra. E uma marca igual. | A peça mais perto da alavanca fica por fora. |
| 1, luz 2 | Arrumei um lado e o outro mudou. | Girei a de fora e as de dentro giraram junto. | Primeiro acerto a de fora. Depois, as de dentro. |
| 1, luz 3 | São duas marcas, na mesma linha. | Um lado só acende depois. | Uma. E logo em seguida, a outra. |
| 1, depois da intromissão | No meu papel, uma veio logo depois da outra. | Na tela tem uma no meio das duas. | Aquela eu não fiz. E se eu tentar de novo? |
| 1, eco | Falta um pedaço dessa marca. | Eu faço uma, aparecem duas. | Tem alguém repetindo o que eu faço. |
| 1, pergunta | Agora ele insiste sempre na mesma. | Ele me imitou. E eu? | Vou fazer uma igual à dele. |
| 1, contato | Um lado acende quando ele escreve. | O outro lado é a marca que eu enxergo. | Se eu escrever a minha, ele escreve a dele. |
| 2, copiar | Alguém escreve sempre a mesma figura. | Da outra vez, um copiou o outro. | Vou fazer uma igual à dele. |
| 2, procurar a peça | Ele só responde sim ou não. | Uma das peças é a dele. Qual? | Vou mandar uma peça sozinha por vez. |
| 2, responder | Falta a peça do meio na figura dele. | Já vi essa figura embaixo de uma luz. | Vou copiar a marca da luz inteira. |
| 2, perguntar | Eu também posso deixar um buraco. | O encaixe do meio, vazio, vira um buraco. | Vou montar a saída sem a peça do meio. |
| 2, contar aos três | Ele quer saber se a saída é essa. | A certa está no meu papel. | Se for igual, eu copio. Se não for, mando a cruz. |
| 2, escrever a saída | Os três já sabem. | Falta escrever a saída inteira. | Do jeito que está no meu papel. |

## Som

Motivo de quatro notas, uma por luz: ré, fá, lá e a quarta, que não se decide entre dó e dó sustenido. O piano toca sozinho até o contato. O que vem de outra sala traz um segundo instrumento, de arco, e uma falha na tela. No afastamento os dois tocam juntos, e os cliques dos rastros viram chuva até o silêncio.
