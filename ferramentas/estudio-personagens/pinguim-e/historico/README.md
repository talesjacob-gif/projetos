# Pinguim E · de uma referência real a um filhote de desenho

[Modelo e controles](../README.md) · [Ensaio de movimento e medições](../../../../biblioteca/referencias/06-projetos/pinguim-e.md) · [Oito expressões](../../../../biblioteca/referencias/05-expressoes/README.md) · [Pedido original](https://github.com/talesjacob-gif/projetos/issues/112)

**Em avaliação pelo Estúdio.** A meta é reconhecer um filhote carinhoso mesmo parado e entender a reação dele numa tela pequena. A filmagem orientou os pés e a penugem. Para o rosto e o corpo, a direção de arte passou a privilegiar a caricatura infantil. O estudo continua separado do jogo.

## Ombros e intensidade das expressões

O Estúdio apontou dois problemas na versão anterior. Havia uma quina onde a nadadeira encontrava o peito e as reações ainda eram discretas. Na primeira faixa, olhe a saída do ombro sob a cabeça. Nas seguintes, observe a gargalhada, o susto e a tontura sem adereços. Cada par usa a mesma pose inicial, câmera, luz e tempo de atuação.

<img src="05-comparacao.jpg" width="600" alt="Antes e agora. A curva dos dois ombros desce sem degrau. O sorriso se abre, as pupilas diminuem no susto e os olhos perdem o foco na tontura.">

Alongamos a união das nadadeiras ao tórax. Na primeira tentativa, o contorno em repouso melhorou, mas a abertura criou um segundo pico acima da asa. Distribuir a rotação pela dobra e deixar a base descer enquanto a ponta sobe suavizou o gesto. O [teste de contorno](../ensaio.test.mjs) mede a largura em quatro alturas da malha sem fios. A inspeção de perfil continua importante quando a ponta cobre o olho ou toca a pedra.

A risada tem três pulsos e a braveza tem dois bufos. A boca mais aberta revelou a bochecha entre as duas partes do bico. O forro passou a seguir as mesmas seções da borda. As pupilas se contraem no susto e aumentam na oferta da pedra. No modo 3D sem símbolos, observe o desencontro das pálpebras e das nadadeiras na tontura.

## O rosto acompanha o gesto

A direção do Estúdio percebeu que olhos e bico pareciam peças coladas. Na versão redonda, o olho inteiro encolhia na piscada e o bico abria sobre uma máscara quase imóvel. Para conferir a diferença, veja o repouso, a risada e a braveza com o mesmo enquadramento e nos mesmos instantes.

<img src="04-comparacao.jpg" width="600" alt="À esquerda, as peças da versão redonda. À direita, órbitas modeladas na face, bochechas altas no sorriso e testa contraída na braveza.">

No [modelo com atuação facial](https://github.com/talesjacob-gif/projetos/tree/6f63252e22cfbbe09e88fd4b208d15576826d365/ferramentas/estudio-personagens/pinguim-e), a órbita, a testa e a bochecha de cada lado movem uma única malha com sua penugem. A cor da íris acompanha a superfície curva. A pálpebra passa sobre a íris. A base do bico fica dentro da ponte de penas, os cantos se movem com as maçãs e o queixo cede quando a mandíbula abre.

Ao conferir a vergonha em três quartos, vimos que o novo volume escondia parte das nadadeiras. O gesto foi ajustado para levar os dois cotovelos à frente antes da espiada. O teste em `?rosto` abre em close sem os símbolos. A pedrinha continua nas nadadeiras para preservar a ação de oferecer.

## A proporção mudou a leitura

| Primeiro desenho caricato | Nova proporção | Perfil novo |
| --- | --- | --- |
| ![Olhos grandes, corpo mais comprido](02-primeira-caricatura.png) | ![Cabeça grande apoiada nos ombros, barriga cheia e pés para fora](03-redondo.png) | ![Barriga em curva até os dedos, bochecha e bico de perfil](03-perfil.png) |

As duas vistas frontais usam o mesmo instante de repouso, câmera, escala e luz. O raio lateral máximo definido para o ventre passou de 1,407 para 1,728 unidades do modelo, cerca de 23% a mais. O raio de frente para trás passou de 1,116 para 1,491. A cabeça cresceu e desceu entre os ombros. Observe a [vista em três quartos](03-tres-quartos.png) para conferir o volume. A máscara branca, o bico escuro e a espiral identificam o personagem nas duas versões.

O corpo maior mudou o caminho das nadadeiras. Na vergonha elas precisam alcançar os olhos. Ao oferecer a pedra, precisam contornar a barriga e encostar no presente. Reposicionamos os ombros, aumentamos a curva para dentro e trouxemos a pedra para a frente. Os dedos ficaram mais largos para continuarem visíveis sob o ventre.

## Quatro filmes de 30 segundos

**Atual · ombros arredondados e atuação acentuada** · [Ver ou baixar o MP4](05-ombros.mp4) · [Código desta versão](https://github.com/talesjacob-gif/projetos/tree/f622c56c3db177b30b1094b1ac8362f9ca7ad405/ferramentas/estudio-personagens/pinguim-e)

![Oito gestos da nova versão, da gargalhada até a careta de nojo](05-ombros.jpg)

**Anterior · rosto inteiro em movimento** · [Ver ou baixar o MP4](04-rosto.mp4) · [Código desta versão](https://github.com/talesjacob-gif/projetos/tree/6f63252e22cfbbe09e88fd4b208d15576826d365/ferramentas/estudio-personagens/pinguim-e)

![Oito reações com a testa, os olhos, as bochechas e o queixo em movimento](04-rosto.jpg)

**Filhote redondo** · [Ver ou baixar o MP4](03-redondo.mp4) · [Código desta versão](https://github.com/talesjacob-gif/projetos/tree/b5e96d8f0558c665d19b47c675a73bc8e922cd24/ferramentas/estudio-personagens/pinguim-e)

![Riso com olhos em arco, susto, braveza, sono, vergonha, tontura, oferta da pedra e nojo com a língua para fora](03-redondo.jpg)

**Primeiro ensaio** · [Ver ou baixar o MP4](01-naturalista.mp4) · [Código desta versão](https://github.com/talesjacob-gif/projetos/tree/f3b7a9311c76dc409a54e051c44c04c40e1388bc/ferramentas/estudio-personagens/pinguim-e)

![Mesmos oito instantes, com olhos menores, gestos mais contidos e perfil esguio](01-naturalista.jpg)

Cada trecho dura 3,75 segundos. Os painéis usam os quadros 39, 137, 264, 406, 508, 616, 733 e 827 dos filmes a 30 quadros por segundo, contando do zero. Os filmes **Atual**, **Anterior** e **Redondo** têm os mesmos movimentos de câmera. O enquadramento do primeiro ensaio foi adaptado à silhueta daquela versão. A comparação mostra o efeito conjunto de desenho, câmera e atuação. Para isolar a mudança de proporção, use as vistas frontais acima.

Para comparar no navegador, sirva a [pasta do estudo](../README.md#abrir-e-comparar) e abra [o comparador local](http://127.0.0.1:8731/historico/). Toque em uma reação, pause e alterne as versões no mesmo instante. **Ocultar nomes** cobre as legendas e substitui os botões por números. Os arquivos MP4 avulsos mantêm as legendas.

## Caminho das decisões

| Evidência ou pergunta | Decisão e motivo | Versão para consultar |
| --- | --- | --- |
| Como preservar a pintura ao virar o personagem? | Comparamos os ciclos originais, uma malha 2D e o volume 3D. A versão C foi escolhida na etapa inicial. O giro limitado deixava o perfil em aberto. | [A, B e C, arte e vídeos](../../comparar/README.md) |
| O que muda ao reconstruir o filhote inteiro? | Modelamos o corpo e as nadadeiras em continuidade no Blender. Separar a posição dos apoios do balanço do tronco permitiu avaliar o peso da passada. | [Primeiro E](https://github.com/talesjacob-gif/projetos/commit/7027c0fc5fa074710ed30c248521e9d4afc93242) |
| Como reaproveitar o que aprendemos? | Distribuímos referências, critérios e medições por seis áreas. Criamos um ensaio de passos, ombros e olhar que cabe em 30 segundos. | [Biblioteca](../../../../biblioteca/REFERENCIAS.md) · [Roteiro](https://github.com/talesjacob-gif/projetos/commit/7932159e64737df9898d6dce33e0a6795171725b) |
| Quanto custava a penugem no iPhone? | O primeiro teste completo chegou a 58,7 FPS, P95 de 20 ms e nenhum intervalo acima de 50 ms. Conservamos a opção leve para comparação. Esses números antecedem as mudanças de rosto e corpo. | [Resultados e limites da amostra](../../../../biblioteca/referencias/06-projetos/pinguim-e.md#resultado-enviado-pelo-estúdio) |
| O filhote real andava mais rápido? | Seguindo um adulto, estimamos 183,7 passos/min na reprodução. Mantivemos A para andar livremente e B para uma passada apressada. A simulação do comparativo mede 137,7 e 183,9 passos/min. | [Observação da tomada](../../../../biblioteca/referencias/01-animais/README.md#filhote-acompanhando-um-adulto) · [Duas marchas](https://github.com/talesjacob-gif/projetos/commit/5b79ed38b9a64da0340a6a57b7fde6fd1005a713) |
| Como dar textura à penugem? | Suavizamos a faixa sob o queixo e agrupamos fios de grafite e prata, evitando manchas escuras nas bochechas. | [Antes e depois](../README.md#pintura-da-penugem) · [Pintura](https://github.com/talesjacob-gif/projetos/commit/c651d27fc37bafde649e0f45ddeacbb39a7c3307) |
| O realismo ajudou a contar o que ele sente? | A direção do Estúdio considerou o primeiro ensaio contido demais para crianças. Preservamos o filme para rever a diferença. | [Rosto naturalista](https://github.com/talesjacob-gif/projetos/commit/f3b7a9311c76dc409a54e051c44c04c40e1388bc) |
| Bastava ampliar os olhos? | O rosto ganhou expressividade, mas o corpo ainda parecia comprido. Experimentamos íris âmbar, sobrancelhas móveis, bico flexível e poses mais abertas. | [Primeira caricatura](https://github.com/talesjacob-gif/projetos/commit/70bfa57deffdb22d21e529cef219754425e78958) |
| Como deixá-lo mais gordinho e fofo? | Encaixamos a cabeça no corpo redondo e verificamos pés, nadadeiras e adereços em diferentes ângulos. Falta avaliar essa proposta com o público. | [Nova silhueta](https://github.com/talesjacob-gif/projetos/commit/b5e96d8f0558c665d19b47c675a73bc8e922cd24) |
| Por que o rosto parecia montado com peças? | A máscara pouco acompanhava as expressões. Passamos a animar os volumes dos dois lados, inclusive sob os olhos e o bico. O teste sem símbolos permite avaliar a leitura do gesto. | [Antes e depois da atuação facial](#o-rosto-acompanha-o-gesto) |
| Como exagerar o gesto sem endurecer os ombros? | Distribuímos a dobra pelo tórax e variamos os tempos do olhar, da cabeça e das duas nadadeiras. É preciso conferir se o público reconhece a intenção mesmo sem símbolos. | [Comparação das reações](#ombros-e-intensidade-das-expressões) |

## O que observar no próximo personagem

1. Desenhe a silhueta inteira de frente e de perfil antes de detalhar os fios. Confira se cabeça, barriga e pés ainda se distinguem em tamanho pequeno.
2. Escolha uma reação que recolhe o corpo e outra que o abre. Verifique de lado se as mãos ou nadadeiras chegam ao alvo e se os apoios continuam no chão.
3. Mostre os gestos sem nomes a 1×. Registre primeiro o que o observador percebeu e qual movimento deu a pista. Uma resposta como “ele quer me dar um presente” informa mais sobre o gesto do que a exigência de uma palavra exata.
4. Ao mudar a forma, repita o teste no aparelho. Registre versão, enquadramento, medida, retorno recebido e decisão. Guarde também a tentativa descartada.

Os filmes e imagens desta pasta mostram apenas o personagem do Estúdio. A filmagem de referência tem licença e velocidade original incertas. A biblioteca registra a fonte, os tempos e os limites da observação.
