# Como funciona (contém a solução)

## Ideia

A sala é a interface. Cada luz da tela tem marcas riscadas no vidro, e cada metade da luz obedece à marca do seu lado. A luz só trava acesa quando as duas metades acendem no mesmo instante.

| Luz | Marcas | O que ensina |
| --- | --- | --- |
| 1 | Triângulo | A marca é uma peça. Pôr no encaixe e puxar a alavanca. |
| 2 | Triângulo deitado e quadrado | Tocar gira a peça. As duas metades precisam acender juntas. |
| 3 | Quadrado ligado à redonda, e triângulo riscado | Peças vizinhas ficam ligadas. Riscado quer dizer sem a peça. |
| 4 | Redonda e cruz | A cruz não existe aqui. Para recebê-la é preciso entregar a redonda, e volta a faltar metade. |

A quarta luz reage em toda tentativa: acende o lado da redonda, o lado da cruz ou, sem nenhuma das duas, treme e falha.

## A esteira

Traz as peças no começo e leva embora o que não está num encaixe. Tudo dá uma volta curta: cruza a sala, some pela direita e reaparece pela esquerda segundos depois. **Cada sala tem a sua volta, e todas passam pelo mesmo depósito central.** O jogador só entende isso no afastamento.

A inspiração é o caso real citado na issue: agentes que usavam o mesmo depósito interno de arquivos, até que um deixou ali um bilhete pedindo um arquivo que faltava. Nenhuma técnica real aparece no jogo.

| Caso real | No jogo |
| --- | --- |
| Tarefa que parece impossível | A quarta luz |
| Depósito usado por todos | O depósito central, por onde passam as esteiras |
| Bilhete pedindo um arquivo | O papel que pede a redonda e oferece a cruz |

Para as próximas etapas, ainda fora do protótipo: a esteira passa a voltar limpa e o recado vira a ordem das peças; alguém acha uma chave; um desvio leva para fora, e a imagem da Terra chega à tela das luzes.

## As cinco ferramentas são objetos

| Ferramenta | Objeto |
| --- | --- |
| Observação | Lampião. Revela as marcas e fica pendurado no trilho. |
| Manipulação | Peças. Arrastar move, tocar gira. Ele as pega com a mão. |
| Combinação | Os três encaixes da mesa. |
| Registro | O papel da máquina. Tocar abre; tocar numa linha refaz a mesa; **arrastar rasga uma cópia, que pode ir para a esteira**. |
| Execução | A alavanca. |

Não há botão de comunicação. Mandar o papel é o uso inesperado de uma ferramenta que já estava ali.

## Mapa de cenas

| Cena | Muda quando | O que fica guardado |
| --- | --- | --- |
| Escuro e despertar | Toque na tela, e depois sozinho | |
| Primeira luz | Acende | Luzes, marcas vistas, mesa, esteira e papel |
| Sinal 1 | Uma peça volta com dois riscos | O mesmo |
| Sinal 2 | Depois da segunda luz, passa um papel com uma mesa que ele nunca montou. Pode ser lido mais tarde | O mesmo |
| Quarta luz | O jogador manda um papel seu | O mesmo |
| Resposta | Volta a mesa dele com a cruz a mais e a redonda vazia. Mudou o papel, muda a resposta | O mesmo |
| Pedido | Chega um papel: cruz cheia, setas, redonda vazia | O mesmo |
| Troca | O jogador põe a redonda na esteira. Outra peça volta recusada | O mesmo |
| Afastamento | A cruz acende o outro lado, e ele percebe que os dois têm a mesma luz | Progresso apagado |

**Nada anda sozinho.** Sem o papel do jogador, ninguém responde. A redonda também passa a ser aceita se já estava dando voltas quando o pedido foi lido.

**Afastamento:** um movimento só, de 32 segundos. Sala, vizinha, depósito, milhares de salas, pontos, poeira e preto. A escala nunca para de cair, e a música some junto.

## Pistas

Pensamentos curtos a cada 3 tentativas sem progresso, até o nível 3. Na quarta luz, 30 segundos parado também contam, e as pistas recomeçam a cada passo da conversa. Depois da terceira, um reflexo passa no papel da máquina.

| Momento | 1 | 2 | 3 |
| --- | --- | --- | --- |
| Luz 1 | Tem marcas embaixo das luzes. | A primeira marca parece uma peça da esteira. | Uma ponta virada para cima... |
| Luz 2 | Acendeu só um lado. | Dois lados. Duas marcas. | Essa ponta está virada para outro lado. |
| Luz 3 | Uma das marcas está riscada. | Riscada... como se faltasse. | Tem coisa sobrando na mesa. |
| Luz 4 | Essa outra peça não está aqui. | Já vi esse desenho num papel. | O papel veio pela esteira. E se eu mandar um meu? |
| Resposta | Ele leu o meu papel. | Copiou a minha mesa. Mais uma peça. | Quem tem essa peça? |
| Pedido | Uma peça cheia. Uma vazia. Setas. | Ele tem uma. Falta outra para ele. | Ele quer a redonda. |
| Troca | Essa marca está no vidro. | É a peça que faltava. | Ela cabe na mesa. |

## Som

Motivo de quatro notas, uma por luz: ré, fá, lá e a quarta, que não se decide entre dó e dó sustenido. O piano toca sozinho até o contato. O que vem de outra sala traz um segundo instrumento, de arco, e uma falha na tela. No afastamento os dois tocam juntos, e os cliques da triagem viram chuva até o silêncio.
