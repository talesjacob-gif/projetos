# Automações

O que cada arquivo desta pasta faz. As regras estão no [README principal](../../README.md). **Criou, mudou ou apagou uma automação? Atualize esta lista no mesmo pull request.**

| Automação | Quando roda | O que faz | Gasta |
| --- | --- | --- | --- |
| [Claude](claude.yml) | `@claude` numa issue, ou chamada por outra automação | Produz ou ajusta o jogo, abre o pull request e chama o Godot. Com `@claude review` no começo do comentário, só dá um parecer, sem mudar arquivos | Franquia do Claude |
| [Feedback do Tales](feedback.yml) | Comentário na issue que começa com `Feedback` | Chama o Claude para responder só com sugestões | Franquia do Claude |
| [Arte](arte.yml) | `/arte` numa issue, toque na caixinha de uma imagem ou aprovação do protótipo | Gera três imagens, refaz uma ou guarda a escolhida. Abrir a issue não gera nada | Crédito da OpenAI ao gerar. Escolher não gasta |
| [Gerar jogo do Godot](gerar-jogo-godot.yml) | Pull request que muda a pasta `godot` de um jogo, ou chamada pelo Claude | Exporta o jogo para o navegador e manda o link de teste na issue | Nada de IA |
| [Revisão do Codex](revisao.yml) | O Codex termina uma revisão pedida com `@codex review` no pull request | Avisa na issue e, se houver erro, chama o Claude para corrigir | Franquia do Claude, se houver erro |
| [Avisar o link do jogo](avisar-link-do-jogo.yml) | Merge que muda um jogo | Espera o site publicar e manda na issue o link para instalar | Nada de IA |
| [Atualizar vitrine e prévias](play.yml) | Após exportação Godot, alterações em jogos na main ou execução manual | Atualiza o catálogo e as prévias no próprio projetos | Executor padrão gratuito na origem pública |
| [Conferir links](conferir-links.yml) | Manual ou ao alterar a conferência | Compara páginas e recursos por HTTPS. A opção de legado verifica também o Play | Executor padrão gratuito na origem pública |
| [Conferir exportação Web sem publicar](previa-web.yml) | À mão, pelo Tales, na página Actions | Confere o pacote de uma versão. Não publica | Nada de IA |

**Leitura da biblioteca:** o `claude.yml` comenta na primeira entrega quais guias o Claude abriu, pelo registro da rodada. O `gerar-jogo-godot.yml` avisa junto com o link quando falta o bloco [Biblioteca aplicada](../../biblioteca/README.md#biblioteca-aplicada), seja qual for a IA. Nenhum dos dois barra a entrega nem gasta IA.

A publicação usa o token temporário do fluxo no próprio repositório. A Central consulta os dois índices públicos do GitHub Pages.

Consulte as [regras de distribuição](../../central/README.md#publicação-em-projetos).

O `claude.yml` também deixa pronto o comando `blender`, para modelos 3D. O programa só é baixado se o Claude usar o comando. Quando usar está no [guia do Blender](../../biblioteca/BLENDER.md).
