# projetos
Pedidos, autorizações e produção dos jogos do Estúdio Tales.

Cada jogo é criado em uma pasta própria dentro de alguma das pastas existentes (que representam a categoria do respectivo jogo) contida dentro da pasta jogos deste repositório, com o nome do jogo. O trabalho em um jogo não altera a pasta de outro.

Cada novo pedido de produção deve ser registrado em uma issue, contendo:
- Título: o nome do jogo, que também é o nome da pasta dele.
- Categoria do jogo, e se ele tem história com escolhas.
- Objetivo do pedido.
- Entrega esperada.
- Referências e orientações necessárias.

**Todo jogo novo é feito no Godot. Quem produz é o Claude e/ou o Codex, pelas assinaturas do Tales.**

**Ao abrir o pedido, marque só o Tales (@talesjacob-gif) como cessionário e mande o link da issue para ele na própria conversa em que ele fez o pedido.**

Como a produção acontece:

1. O Tales comenta `@claude` ou `@codex` na issue, com o que quer. O Claude só atende a conta dele. Quando o Tales pedir na conversa para começar, o Claude pode fazer esse comentário por ele, uma vez para cada pedido ou ajuste.
2. Quem foi chamado produz o jogo numa cópia separada e abre o pull request com `Closes #número`. No caso do Claude, a automação abre.
3. O GitHub abre o Godot, gera o jogo e comenta na issue o link para jogar.
4. O Tales joga. Se gostar, faz o merge, que publica. Se quiser ajuste, comenta de novo.

Antes de pedir e de produzir, ler o [modelos/README.md](modelos/README.md) e ler e seguir os arquivos que ele indica para o jogo.

Cada jogo tem uma única issue, que é o histórico dele. Ajustes, resultados e aprovações entram como comentários nessa mesma issue.

A aprovação e o acompanhamento ficam registrados nos comentários da própria issue.

Sempre que o trabalho for concluído ou interrompido por qualquer motivo, quem produziu deverá responder na issue, informando o resultado ou explicando o impedimento.
