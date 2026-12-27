# 05 · Expressões e personalidade

[Seis áreas](../../REFERENCIAS.md) · [Medições do olhar](../06-projetos/pinguim-e.md#olhar) · [Guia de arte e fluidez](../../ARTE.md)

## O filhote parece curioso?

A intenção é que o olhar encontre o alvo e a cabeça o acompanhe, com uma pequena transferência de peso. O [controle do Pinguim E](../../../ferramentas/estudio-personagens/pinguim-e/web/movimento.js) permite separar a resposta dos olhos, do pescoço e do tronco.

| Gesto no [teste isolado](../../../ferramentas/estudio-personagens/pinguim-e/README.md) | O que anotar |
| --- | --- |
| Mover o dedo do centro para um lado e manter | Qual parte reage primeiro? O tronco continua oscilando depois que o olhar para? |
| Inverter a direção e soltar | O olhar volta de forma suave? O pescoço dá um tranco? |
| Repetir andando | A cabeça ainda acompanha o alvo durante a troca de apoio? |
| Tocar na cabeça e depois na barriga | Pálpebras, bico e inclinação deixam as duas reações distinguíveis? |

Primeiro assista a 1× e descreva a intenção percebida sem sugerir uma emoção ao observador. Depois reveja a 0,25× para localizar o gesto responsável. Compare duas versões na mesma câmera, mudando apenas um tempo de resposta. Guarde a descrição espontânea e a medição em campos separados. Um atraso calculado no código, sozinho, não demonstra que alguém percebeu curiosidade.

## Oito reações do Pinguim E

O [histórico visual](../../../ferramentas/estudio-personagens/pinguim-e/historico/README.md) permite alternar o primeiro ensaio, a versão redonda, o primeiro rosto articulado e a atuação acentuada. A direção do Estúdio pediu uma caricatura mais expressiva e um corpo gordinho proporcional à cabeça. A preferência das crianças ainda precisa ser observada.

| Gesto | Pista para observar no rosto | O que o corpo acrescenta |
| --- | --- | --- |
| Feliz | Olhos em arco e três gargalhadas com pausas desiguais | As nadadeiras se abrem e a cabeça acompanha a risada |
| Surpreso | Uma piscada rápida precede os olhos bem abertos e as pupilas menores | Peito e topete sobem juntos e o corpo recua |
| Bravo | Sobrancelhas inclinadas, bico apertado | O filhote se encolhe e bufa duas vezes |
| Sono | Pálpebras pesam em tempos diferentes durante o bocejo | A cabeça tomba e uma bolha cresce e diminui |
| Vergonha | Bochechas coradas e um olho espiando | As nadadeiras cobrem o rosto e uma delas baixa primeiro |
| Tonto | O olhar perde o foco e uma pálpebra desce antes da outra | O tronco vacila e os braços buscam equilíbrio |
| Apaixonado | As pupilas crescem quando ele olha para quem vai receber a pedra | As duas pontas se juntam para oferecer o presente |
| Nojo | Um olho apertado e a língua para fora | A cabeça se afasta e vira de lado |

### O que se move além dos olhos e do bico?

No [comparativo de rosto](../../../ferramentas/estudio-personagens/pinguim-e/historico/README.md#o-rosto-acompanha-o-gesto), observe uma área de cada vez. Use o modo `?rosto` em pausa para girar o modelo sem mudar a pose. A máscara branca precisa acompanhar o gesto também de lado.

| Reação | Onde procurar a intenção |
| --- | --- |
| Riso e susto | As maçãs sobem em direção às pálpebras no riso. No susto a testa se eleva enquanto o queixo desce. |
| Braveza e sono | A testa pesa sobre os olhos na braveza. As bochechas enchem antes do bufo. No sono elas cedem depois do bocejo. |
| Vergonha e nojo | Na vergonha, um lado relaxa para espiar. No nojo, a contração maior de um lado também puxa o canto do bico. |
| Tontura e oferta | Na tontura a contração alterna entre os lados. Na oferta as duas maçãs se erguem quando ele volta a olhar para a pessoa. |

O [teste da máscara](../../../ferramentas/estudio-personagens/pinguim-e/ensaio.test.mjs) desconta o movimento da cabeça e mede a deformação de pontos da própria malha. Isso verifica a articulação. O reconhecimento da emoção requer observação do público.

### Teste de leitura

No comparador, toque em **Ocultar nomes** e mostre um gesto por vez, em ordem variada. Pergunte “O que aconteceu com ele?” e depois “O que você viu que te fez pensar nisso?”. Registre a interpretação espontânea, a pista citada e o gesto confundido, sem identificar a criança. Evite corrigir a resposta entre tentativas.

Para distinguir vergonha e sono, observe se a criança percebe a espiada. Para distinguir susto e alegria, verifique se ela cita o recuo ou a risada. Se apenas o símbolo for citado, use **Com efeitos** no 3D para desligá-lo e rever a mesma pose. Repita a 1× no tamanho previsto no jogo.

| Versão e tamanho de tela | Gesto exibido | Leitura espontânea | Pista citada | Próxima mudança a testar |
| --- | --- | --- | --- | --- |
| A preencher | | | | |

## Para onde o personagem olha depois do toque?

No [estudo de Metalepsis](../06-projetos/metalepsis.md#personagem-e-som), o personagem se desloca entre a alavanca e a impressora. Compare o instante da ação com o momento em que o resultado aparece. Antes de explicar a cena, observe se quem joga acompanha o movimento e encontra o registro da tentativa.
