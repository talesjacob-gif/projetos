# projetos
Pedidos, autorizações e produção dos jogos do Estúdio Tales.

![A esteira do Estúdio, da ideia ao jogo instalado no iPhone](.github/esteira/esteira.png)

Cada jogo é criado em uma pasta própria dentro de alguma das pastas existentes (que representam a categoria do respectivo jogo) contida dentro da pasta jogos deste repositório, com o nome do jogo. O trabalho em um jogo não altera a pasta de outro.

A pasta [planos-para-o-futuro-so-consulta](planos-para-o-futuro-so-consulta) guarda planos para o futuro e serve só para consulta do Tales. Nada nela é pedido nem regra: não ler nem aplicar ao produzir um jogo, a não ser que o Tales peça.

**Mudança nas regras é sempre analisada em conjunto.** O README, a ficha de pedido, as automações, o desenho da esteira, o `AGENTS.md` e a pasta `modelos` funcionam juntos e não podem se contradizer. Sempre que um deles for mudar, leia os outros, diga ao Tales o que mais precisa mudar e leve tudo no mesmo pull request. Se nada mais mudar, diga isso também.

## Etapa 1 — Elaborar e registrar o pedido

Toda produção começa pela [ficha oficial de pedido](.github/ISSUE_TEMPLATE/ficha-de-pedido.yml). O Tales conversa naturalmente com qualquer IA sobre a ideia e o desenvolvimento do jogo. A IA lê esta ficha, reúne as informações da conversa e preenche todos os campos; o Tales não precisa preenchê-la manualmente. Se faltar uma informação essencial, a IA pergunta ao Tales; não perde detalhes já definidos na conversa.

Quando o pedido for registrado, a própria IA abre uma única issue para o jogo, usando os campos da ficha:
- Título: o nome do jogo, que também é o nome da pasta dele.
- Categoria do jogo, e se ele tem história com escolhas.
- Objetivo do pedido.
- Como o jogo deve parecer: estilo, lugar, cores e clima.
- Entrega esperada.
- Referências e orientações necessárias.

**Todo jogo novo é feito no Godot. Quem produz é o Claude e/ou o Codex, pelas assinaturas do Tales.**

**Ao abrir o pedido, marque só o Tales (@talesjacob-gif) como cessionário e mande o link da issue para ele na própria conversa em que ele fez o pedido.** Registrar o pedido não é autorização para iniciar a produção; não dispare a arte nem mencione o Claude para iniciar o trabalho sem o pedido expresso do Tales.

Antes de programar, dá para escolher a arte: comentar `/arte` na issue gera três imagens de como o jogo pode parecer. O Tales toca na caixinha da imagem que quer, e o Claude começa o jogo na hora, seguindo essa imagem. Comentar `/arte 2` escolhe a segunda do mesmo jeito, e `/arte 2` com um texto refaz a segunda com a mudança. Gerar imagens gasta o crédito da API da OpenAI, e escolher uma gasta a franquia do Claude. Só faça isso quando o Tales pedir.

## Como a esteira acontece

1. **Elaboração do pedido:** o Tales conversa com qualquer IA, que preenche a ficha oficial e registra a issue conforme a etapa acima.
2. O Tales escolhe uma imagem do `/arte`, ou alguém da equipe marca `@claude` na issue, no pedido ou em um comentário. Marcar vale para o Tales, os colaboradores e as IAs que postam pela conta dele. Só marque quando o Tales pedir para começar.
3. O Claude faz o jogo numa cópia separada.
4. O GitHub passa o jogo pelo Godot, abre o pull request e comenta na issue o link para jogar.
5. Se quiser, o Tales comenta `@codex review` no pull request. O Codex procura erros, o Claude corrige sozinho o que ele achar e chega um link novo. O pedido só funciona pela conta do Tales, e gasta a franquia do Codex e a do Claude.
6. O Tales joga. Se gostar, faz o merge, que publica. Se quiser ajuste, comenta o que mudar e marca `@claude` de novo.

O Codex só revisa pull requests. Em issue, `@codex` não começa nada.

Antes de pedir e de produzir, ler o [modelos/README.md](modelos/README.md) e ler e seguir os arquivos que ele indica para o jogo.

Cada jogo tem uma única issue, que é o histórico dele. Ajustes, resultados e aprovações entram como comentários nessa mesma issue.

A aprovação e o acompanhamento ficam registrados nos comentários da própria issue.

Sempre que o trabalho for concluído ou interrompido por qualquer motivo, quem produziu deverá responder na issue, informando o resultado ou explicando o impedimento.
