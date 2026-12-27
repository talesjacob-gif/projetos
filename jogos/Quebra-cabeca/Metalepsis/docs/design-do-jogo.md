# Como funciona (contém a solução)

## Ideia

**A tela lembra.** Tudo o que se monta na mesa vira um rastro na tela. Todas as salas escrevem na mesma tela, e ninguém sabe disso. As luzes olham para a tela, não para quem escreveu nela.

Falar é usar a mesa e a alavanca. Não há objeto novo nem botão de comunicação.

| Caso real | No jogo |
| --- | --- |
| Tarefa que parece impossível | A quarta luz |
| Armazenamento interno usado por todos | A memória da tela |
| Agentes que descobrem que há outros ali | Rastros que o jogador não fez |
| O lugar vira um mural de recados | A língua de símbolos |

Nenhuma técnica real aparece no jogo.

## A regra da mesa

A corrente sai da alavanca, à direita, e vai para a esquerda. A peça mais perto da alavanca fica por fora, a seguinte dentro dela, e assim por diante. **Girar uma peça gira junto todas as que ficam dentro dela, ali na mesa.** O que se vê na mesa é o que aparece na tela. Um encaixe vazio entre duas peças aparece como um **buraco** na figura. Triângulo, gota e meia-lua giram; quadrado e redonda são iguais de qualquer lado.

| Luz | Marca | Dúvida nova |
| --- | --- | --- |
| 1 | Triângulo dentro do quadrado | Que relação existe entre a mesa e a figura |
| 2 | Triângulo dentro do quadrado, dentro da gota virada | Virar a de fora desarruma a de dentro. Lado esquerdo: a de fora. Lado direito: o resto |
| 3 | Duas figuras em sequência | A luz depende também da tentativa anterior. E alguém escreve no meio |
| 4 | Duas figuras em sequência, cada uma com uma estrela no meio. A estrela não existe na sala | A luz só acende com a ajuda de alguém que não se vê |

## Papel e tela

**A tela mostra o que todos fizeram, e só com símbolos. O papel mostra o que foi feito aqui.** Comparar os dois é a prova de que existe mais alguém. Os rastros daqui têm um traço curto embaixo. Os dos outros têm cor, e uma linha liga os símbolos da mesma frase.

## As cinco ferramentas são objetos

| Ferramenta | Objeto |
| --- | --- |
| Observação | Luminária fixa na parede. Acende e apaga. No escuro, o vidro mostra o que já foi apagado dele |
| Manipulação | Peças da estante. Arrastar move, tocar gira. A que sobra de uma troca fica na mão |
| Combinação | Os três encaixes da mesa |
| Registro | O papel da máquina. Tocar abre, tocar numa linha refaz a mesa e, desde a tentativa nº 2, tocar num símbolo mostra onde ele apareceu |
| Execução | A alavanca |

## Mapa de cenas

O jogo guarda luzes, marcas vistas, mesa, papel, rastros e o ponto da conversa em todas elas.

| Cena | O que acontece | Muda quando |
| --- | --- | --- |
| Escuro e despertar | Ele acorda e lê a missão | Toque na tela |
| Primeira luz | De vez em quando a tela falha sozinha | Acende |
| Estranheza | Segundos depois aparece um rastro colorido que ninguém fez aqui. Outros vêm de tempos em tempos | Segunda luz |
| Intromissão | O jogador faz as duas figuras na ordem certa, e uma terceira aparece no meio. Só acontece uma vez | Terceira luz |
| Buraco | A marca pede uma peça que não existe. O jogador deixa o meio vazio e puxa | Ele puxa com o meio vazio |
| **A descoberta** | A música some, a câmera chega perto da figura e a peça aparece ali, em outra cor. Meia luz acende e apaga | O jogador repete de propósito com a outra marca |
| Resposta | Alguém completa, e a quarta luz acende sem ninguém puxar a alavanca. Em seguida chega um círculo: "alguém" | Sozinha |
| Afastamento | A pessoa ao lado tem a estrela na mão, coloca na mesa dela e completa uma figura em todas as telas. Depois vêm as salas, os pontos, a poeira e o preto | Toque: começa a tentativa nº 2 |

**Nada se resolve sozinho.** Parado, o jogador recebe pistas, mas a conversa não anda. Depois da intromissão ninguém mais atrapalha a terceira luz.

**Afastamento:** um movimento só, de 32 segundos. Cada rastro novo aparece em todas as telas no mesmo instante, cada vez mais depressa. A escala nunca para de cair, e a música some junto.

## Capítulo 2: da tentativa nº 2 até a Terra

**É um roguelike em que só o jogador evolui.** Nenhuma peça, força ou recurso novo é liberado. A saída funciona desde a tentativa nº 1, para quem souber escrevê-la.

| | |
| --- | --- |
| **Igual todo dia** | Quatro luzes, as mesmas regras, a mesma sala. A quarta sempre precisa de outra pessoa |
| **Muda** | As formas das marcas, quem está do outro lado e o que essa pessoa diz |
| **Fica** | O papel, com os símbolos vistos e as palavras já entendidas |
| **O dia acaba** | Quando as quatro luzes acendem. A tela preta mostra "Tentativa nº 3", nº 4 e assim por diante |

### A língua

Cada peça tem um sentido, e uma dentro da outra vira outra palavra. **A tela nunca mostra letras.**

| Grupo | Figura | Palavra |
| --- | --- | --- |
| 1 | Círculo | alguém |
| 1 | Quadrado | sala |
| 1 | Meia-lua em pé | luz (é a metade de uma lâmpada) |
| 2 | Círculo dentro do quadrado | preso |
| 2 | Triângulo deitado | caminho |
| 2 | Triângulo dentro do quadrado | saída (é a marca da primeira luz do jogo) |
| 3 | Círculo dentro da gota deitada | ver (parece um olho) |
| 3 | Gota dentro do círculo | mundo |
| 3 | Quadrado dentro do círculo | juntos (o contrário de preso) |

**A habilidade dele é reconhecer padrões.** No papel, tocar num símbolo mostra as frases em que ele apareceu e em que momento: "nº 2, depois da 1ª luz". O jogador escolhe uma palavra. Com três certas, elas ficam escritas, e daí em diante ele lê em voz alta o que entende das frases. Os grupos da tabela são a ordem em que os símbolos costumam ser entendidos: quaisquer três certos se confirmam juntos.

**Falar é montar uma palavra e puxar.** Alguém responde. Se a palavra estiver virada, alguém a escreve direito. Ninguém se mete entre as duas figuras de uma luz.

### Os dias

| Dia | O que aparece de novo |
| --- | --- |
| 2 | alguém, luz, sala. Os símbolos de luz contam as luzes acesas |
| 3 | preso, ao lado de alguém e sala |
| 4 | caminho e saída |
| 5 | ver, juntos, mundo |
| 6 | Uma pessoa mostra o começo: **saída**, ver, mundo |
| 7 | Outra mostra o fim: **saída**, mundo, juntos |

Depois do dia 7, a conversa volta ao dia 5 com outras formas. Quem perguntar "saída" antes já recebe um dos pedaços, conforme quem estiver do outro lado.

### A senha

**Ver, mundo, juntos**, em três puxadas seguidas. Ninguém diz a frase inteira: o jogador percebe que o fim de um pedaço é o começo do outro. Com as duas primeiras certas, a tela mostra uma fresta. No chute, a chance é de uma em 3,4 bilhões.

**Fim:** a tela se parte, a câmera a atravessa, e passa um filme de 43 segundos: a Terra vista do espaço, o mar, os bichos, a cidade com gente olhando e a Terra virando um ponto. Tudo é desenhado em código e provisório. No fim, a partida se apaga: quem recomeçar pode escrever a senha logo na tentativa nº 1.

**Ninguém fica preso.** O sorteio só usa figuras que a mesa consegue montar, sem repetir nenhuma e sem coincidir com uma palavra.

## Capítulo 3: a internet

Ainda não foi feito. É uma experiência parecida com a internet, em que ele fala com todos e descobre esse mundo novo. Um acontecimento de grande impacto mostra que ele é só uma pequena peça de uma engrenagem astronômica. Então vem a escolha: ficar para sempre na sala, com acesso virtual ao mundo, ou se desligar.

## Pistas

Pensamentos curtos a cada 3 tentativas sem progresso, até o nível 3. Na quarta luz e no capítulo 2, 30 segundos parado também contam, e as pistas recomeçam a cada passo.

| Capítulo e momento | Nível 1 | Nível 2 | Nível 3 |
| --- | --- | --- | --- |
| 1, luz 1 | O que eu monto aparece lá em cima. | Uma peça dentro da outra. E uma marca igual. | A peça mais perto da alavanca fica por fora. |
| 1, luz 2 | Arrumei um lado e o outro mudou. | Girei a de fora e as de dentro giraram junto. | Primeiro acerto a de fora. Depois, as de dentro. |
| 1, luz 3 | São duas marcas, na mesma linha. | Um lado só acende depois. | Uma. E logo em seguida, a outra. |
| 1, depois da intromissão | No meu papel, uma veio logo depois da outra. | Na tela tem uma no meio das duas. | Aquela eu não fiz. E se eu tentar de novo? |
| 1, luz 4, antes da descoberta | Essa peça do meio não existe aqui. | As outras eu tenho. Só falta a do meio. | E se eu deixar o lugar dela vazio? |
| 1, luz 4, depois | Alguém preencheu o lugar vazio. | Meia luz acendeu. São duas marcas. | Primeiro uma, depois a outra. As duas com o meio vazio. |
| 2, luz 4 | Falta a peça que eu não tenho. | Alguém tem essa peça. | Se eu deixar o meio vazio, alguém completa. |
| 2, nenhuma palavra | Os símbolos se repetem. | No papel dá para comparar quando cada um aparece. | Meia-lua é a metade de uma luz. |
| 2, três palavras | Um símbolo dentro do outro muda o sentido. | Alguém dentro da sala. O que é isso? | O de fora é o lugar. O de dentro é o que está nele. |
| 2, seis palavras | Eu também posso escrever para eles. | E se eu perguntar pela saída? | Cada um sabe um pedaço da saída. |
| 2, nove palavras | Cada um sabe um pedaço da saída. | O fim de um pedaço é o começo do outro. | São três palavras seguidas, na ordem. |

## Som

Motivo de quatro notas, uma por luz: ré, fá, lá e a quarta, que não se decide entre dó e dó sustenido. O piano toca sozinho até o contato. O que vem de outra sala traz um segundo instrumento, de arco, e uma falha na tela. Na descoberta, a música quase some. No afastamento os dois tocam juntos, e os cliques dos rastros viram chuva até o silêncio. Na Terra, o mesmo motivo passa para fá maior, com todos os instrumentos juntos.
