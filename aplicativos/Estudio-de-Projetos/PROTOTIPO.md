# Protótipo A

Este aplicativo está em protótipo. Ele para aqui até o Tales comparar com o Protótipo B, na [issue 152](https://github.com/talesjacob-gif/projetos/issues/152).

## Criação: o caminho novo, mais simples

Em `criacao/`, três salas com um jogo só, a Caça à Mosquinha: Game Design, Personagens e Cenários. O Tales vai dizer se agrada antes de fazer as outras.

- As salas ficam lado a lado: Game Design na esquerda, Personagens no centro e Cenários na direita. Embaixo, o jogo que elas formam.
- Cada sala mostra a peça de verdade, no lugar de textos sobre ela: a partida rodando, o Pasqualin em 3D e a mosquinha, a clareira em camadas.
- Dá para mexer na peça, sentir na hora e abrir o jogo de verdade com as mudanças, ao lado de como ele é hoje.
- Dá para comentar tocando no ponto da peça. Mudanças e comentários viram um pedido pronto para colar na issue do jogo.
- Nada é gravado no jogo. Tudo fica no aparelho até o pedido ser enviado.

Limites desta amostra: um jogo só, com a cópia da versão `4d6d5b3` do pull request #151. Ela não acompanha versões novas sozinha. O envio do pedido ainda precisa de copiar e colar. Tarde, noite, cores da mosquinha e caras em outros momentos são opções novas, criadas para testar a sala, e não estão no jogo original.

## O que já tem o Protótipo A completo

- Planta 2.5D com os 11 setores abertos ao mesmo tempo, a mesa do projeto e a Biblioteca no centro.
- Setores reunidos em 4 categorias, cada uma com sua cor e sua área na planta: Ideia e regras, Arte e som, Construção, Teste e entrega. É só organização: nenhuma espera a outra.
- Painel com todos os projetos, por categoria e por setor, com os que precisam de revisão no topo.
- Setor que não se aplica fica com a sala apagada e diz o motivo, tirado da ficha. Também dá para marcar à mão. Essa marca vale só no aparelho e some quando chega material.
- Todos os projetos na lista: publicados, em protótipo, em pull request aberto e os que ainda são só ideia. Cada um abre na versão mais recente e diz qual é.
- Material de verdade nas telas e nos quadros de cada sala: imagens, código, sons, modelos 3D e trechos da ficha.
- "Precisa revisar" com o motivo, o que mudou e o botão para marcar como conferido.
- Pedido de evolução que vira texto. O Tales confere e publica.
- Trecho de treino simulado e jogável: um problema, duas saídas, a resposta dos setores e o resultado comparado.
- Leitura ao vivo do repositório público, sem chave, sem servidor e sem gravar nada.

## O que falta conferir

- iPhone de verdade: fluidez da planta, toque, som, instalação e jogos abertos dentro do estúdio. Até aqui só houve teste em navegador de computador simulando o iPhone 13.
- Sons em OGG, que alguns iPhones não tocam. O aplicativo avisa quando isso acontece.
- Molho de Chaves, Metalepsis e Atlas foram conferidos sala por sala. Os outros abrem todos, mas a divisão dos arquivos por setor pode ter erro.

## O que é cálculo ou simulação

- A divisão dos arquivos entre os setores segue o nome e a pasta de cada arquivo (`src/setores.js`).
- "Precisa revisar" aparece quando um setor mudou no pull request e o vizinho que usa o material não mudou junto. Não é a opinião de uma IA.
- Os especialistas se mexem para ilustrar. Não mostram uma IA trabalhando.
- As respostas dos setores só existem no trecho de treino.

## O que ficou fora

- Criar projeto novo do zero, gravar no GitHub, editar os cadernos e o histórico completo de versões.
- As ferramentas marcadas como "em breve".
- Abrir sem internet e a integração com a Central.
