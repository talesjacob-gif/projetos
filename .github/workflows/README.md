# Automações

O que cada arquivo desta pasta faz. As regras estão no [README principal](../../README.md). **Criou, mudou ou apagou uma automação? Atualize esta lista no mesmo pull request.**

| Automação | Quando roda | O que faz | Gasta |
| --- | --- | --- | --- |
| [Claude](claude.yml) | `@claude` numa issue, ou chamada por outra automação | Produz ou ajusta o jogo, abre o pull request e chama o Godot. Com `@claude review` no começo do comentário, só dá um parecer, sem mudar arquivos | Franquia do Claude |
| [Feedback do Tales](feedback.yml) | Comentário na issue que começa com `Feedback` | Chama o Claude para responder só com sugestões | Franquia do Claude |
| [Gerar jogo do Godot](gerar-jogo-godot.yml) | Pull request que muda a pasta `godot` de um jogo, ou chamada pelo Claude | Exporta o jogo para o navegador e manda o link de teste na issue | Nada de IA |
| [Revisão do Codex](revisao.yml) | O Codex termina uma revisão pedida com `@codex review` no pull request | Avisa na issue e, se houver erro, chama o Claude para corrigir | Franquia do Claude, se houver erro |
| [Registrar no Painel](registrar-no-painel.yml) | Comentário na issue com o bloco `Painel: andamento` ou `Painel: revisão` | Passa a situação de cada item para o [Painel](../../biblioteca/PAINEL.md). Nunca aprova nem avança etapa | Nada de IA |
| [Avisar o link do projeto](avisar-link-do-jogo.yml) | Merge que muda um jogo ou aplicativo | Espera o site publicar e manda na issue o link para instalar | Nada de IA |
| [Atualizar o catálogo e as prévias](atualizar-previas.yml) | Depois da exportação do Godot, em mudança de jogo ou de protótipo na `main`, ou à mão | Atualiza as listas que o Painel lê e as prévias do botão Testar | Nada de IA |
| [Conferir links](conferir-links.yml) | À mão ou ao mudar a pasta `publicacao` | Abre cada endereço do site e compara com o repositório | Nada de IA |
| [Conferir exportação Web sem publicar](previa-web.yml) | À mão, pelo Tales, na página Actions | Confere o pacote de uma versão. Não publica | Nada de IA |
| [Testar o Painel](testar-painel.yml) | Pull request que muda o Painel do Estúdio | Abre o Painel num navegador, com dados fictícios, e repete os casos dos pareceres de Qualidade | Nada de IA |
| [Testar o Laboratório](laboratorio-celular.yml) e [Reconstruir Pasqualin V3](pasqualin-v3.yml) | Só no ramo `ficha/Laboratorio-de-Avatares-3D` | Testam o Laboratório no celular simulado e refazem o modelo 3D | Nada de IA |

**Leitura da biblioteca:** o `claude.yml` comenta na primeira entrega quais guias o Claude abriu, pelo registro da rodada. O `gerar-jogo-godot.yml` avisa junto com o link quando falta o bloco [Biblioteca aplicada](../../biblioteca/README.md#biblioteca-aplicada), seja qual for a IA. Nenhum dos dois barra a entrega nem gasta IA.

A publicação usa o token temporário do fluxo no próprio repositório. As listas, as prévias e os limites estão em [Publicação](../../publicacao/README.md).

O `claude.yml` também deixa pronto o comando `blender`, para modelos 3D. O programa só é baixado se o Claude usar o comando. Quando usar está no [guia do Blender](../../biblioteca/BLENDER.md).
