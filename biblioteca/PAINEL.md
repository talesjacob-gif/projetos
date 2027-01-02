# Andamento no Painel

Quem produz, seja qual for a IA, avisa o [Painel do Estúdio](https://talesjacob-gif.github.io/projetos/aplicativos/Painel-do-Estudio/index.html) a cada parte que começa, vai para teste ou termina. Basta publicar na issue do projeto um comentário com o bloco abaixo. A automação atualiza os itens e deixa um 👍 no comentário. Se algo estiver errado, ela responde o quê e não muda nada.

```markdown
### Painel: andamento
**Produtor:** Codex
**Etapa:** Produção

| Item | Situação | O que foi feito |
| --- | --- | --- |
| Programar o que foi definido na Pré-produção | Pronto | O que foi feito e onde ver a prova, em uma frase. |
| Menus, botões e informações na tela | Testando | A tela inicial e o som do botão, para o Tales ver. |

| Item | Material | Quando ou onde | Arquivo |
| --- | --- | --- | --- |
| Menus, botões e informações na tela | Tela inicial | Ao abrir o jogo | https://github.com/talesjacob-gif/projetos/blob/0123456789abcdef0123456789abcdef01234567/jogos/Acao/Exemplo/telas/inicio.png |
| Menus, botões e informações na tela | Som do botão | Ao tocar em Jogar | https://github.com/talesjacob-gif/projetos/blob/0123456789abcdef0123456789abcdef01234567/jogos/Acao/Exemplo/sons/botao.mp3 |
```

- **Só o que mudou.** Item fora da tabela continua como está. A explicação da IA aparece separada do texto do Tales, que nunca é tocado.
- **Etapa:** a que o projeto está no Painel, Pré-produção ou Produção. O Planejamento inicial é do Tales. Na Qualidade vale o [bloco de revisão](QUALIDADE.md#registrar-a-revisão-no-painel), de quem revisa.
- **Situação:** A fazer, Fazendo, Testando, Pronto ou Não tem. **Pronto** e **Não tem** pedem a explicação. Nunca marque Pronto sem prova.
- **Itens do Tales:** a IA vai no máximo até Testando. Pronto e Não tem é ele quem marca.
- **Aprovar é só do Tales.** Com tudo pronto, o projeto continua na mesma etapa até ele aprovar.
- **Projeto que nunca foi salvo no Painel:** o Tales abre o projeto, toca em **Salvar**, e então o bloco funciona.

## Material para o Tales ver

A segunda tabela é obrigatória quando o item tem algo para ver, ouvir ou testar: imagem de personagem, cena, tela, som, música, vídeo de um movimento, protótipo. No Painel, o Tales abre cada peça e toca em **Gostei** ou **Pedir mudança**. Se o item não tem nada assim, deixe a tabela de fora.

- **Arquivo:** o link dele no GitHub, com o **número completo do envio** (commit), nunca com o nome do ramo. Envie antes de publicar o bloco. Vale mesmo sem merge.
- **Tipos:** imagem (png, jpg, webp, gif, svg), som (mp3 ou wav; ogg pode não tocar em iPhone antigo), vídeo curto (mp4) e página (o `index.html` do protótipo ou da demo).
- **Compare antes de publicar.** Cada peça que se vê ou se ouve passa antes pela [conferência da direção criativa](DIRECAO-CRIATIVA.md#3-produção-conferir-antes-de-mostrar).
- **Use o arquivo que já está no projeto.** Não faça cópia só para o Painel. Se faltar uma imagem ou um vídeo para mostrar o resultado, crie um leve, na pasta do projeto.
- **Nome e quando ou onde:** curtos e em português simples, como o Tales chamaria. Um som diz quando toca; uma tela, onde aparece.
- **Peça refeita:** publique de novo com o mesmo nome e o link do envio novo. Ela volta a esperar o Tales.
- **Peça que saiu do projeto:** escreva `Retirar` no lugar do arquivo.
- **Peça por ver não fecha o item:** se o bloco disser Pronto, o Painel mostra Testando até o Tales decidir. Ao gostar de tudo, o item vira Pronto. Com mudança pedida, o item fica em Fazendo até você enviar a peça refeita ou escrever `Retirar`. Se não sobrar nada por ver nem por mudar, o item que estava em Testando antes do pedido vira Pronto, mesmo sem peça nenhuma. Item de escolha continua aberto. Retirar a opção que o Tales escolheu reabre o item.
- **Item de escolha:** em "Três caminhos para o visual e o ícone", publique uma imagem por caminho. O Tales escolhe uma, e o item fecha. O escolhido aparece no comentário do Painel. Só então monte a tela de amostra.
- **Antes de continuar, leia as mudanças pedidas.** Elas aparecem no comentário do Painel, na issue, como "Mudança pedida em", embaixo de cada item.
- **Jogo grande:** cabem cerca de 150 peças por projeto. Junte as parecidas, como os quadros de uma mesma animação em um vídeo.

Use os nomes dos itens exatamente como estão abaixo.

## Itens da Pré-produção de jogo

- O que o jogador faz o tempo todo, e com qual gesto
- O que acontece no acerto e no erro
- Específico
- Rápido
- Barato e simples
- Descartável
- Entrega: protótipo pronto, com link, para o Tales testar **(do Tales)**
- Aprovado o protótipo: segue para as Mecânicas e sistemas, a Direção de arte e a Direção de áudio **(do Tales)**
- Espaço
- Objetos, atributos e estados
- Ações e reações
- Regras
- Habilidade
- Chance
- Três caminhos para o visual e o ícone, para o Tales escolher **(do Tales)**
- Definir a identidade visual do jogo, proposta já no protótipo
- Definir a identidade sonora
- Pedaço do jogo pronto

## Itens da Pré-produção de aplicativo

- O que o usuário faz mais vezes
- O que acontece quando dá certo e quando dá errado
- Específico
- Rápido
- Barato e simples
- Descartável
- Entrega: protótipo com link ou passo de teste, para o Tales testar **(do Tales)**
- O que é guardado, onde e quem acessa
- Cálculos e regras
- O que acontece sem internet e no erro
- Privacidade
- Três caminhos para o visual e o ícone, para o Tales escolher **(do Tales)**
- Identidade própria do aplicativo e ícone
- Som do aplicativo
- O fluxo principal funcionando

## Itens da Produção de jogo

- Programar o que foi definido na Pré-produção
- Pedir: descrever e mandar uma imagem de referência
- Testar: ver o personagem se mexendo no celular **(do Tales)**
- Aprovar ou dizer o que mudar (até três rodadas; depois, muda a abordagem) **(do Tales)**
- A IA faz a base: modela, colore e anima
- O Tales faz o ajuste fino no final **(do Tales)**
- Cada fase precisa de um propósito
- Pesquisar antes de desenhar
- Escolher o formato da fase
- Usar marcos
- Cada fase única
- Iteração (ajustar e testar)
- A IA monta as fases; o Tales joga e diz o que mudar **(do Tales)**
- Bonito não é o mesmo que bom
- O estilo segue a experiência
- Desenhe antes de produzir
- Responde às ações
- Avisa perigo
- Cria o clima
- Chama a atenção sem olhar
- Menus, botões e informações na tela
- Versão Beta

## Itens da Produção de aplicativo

- Programar o que foi definido na Pré-produção
- Identidade aplicada em todas as telas
- Ícone e imagem do projeto
- Movimento e acabamento
- Telas, menus, botões e formulários
- Textos e avisos claros
- Versão Beta
