# Painel do Estúdio

[Pedido #166](https://github.com/talesjacob-gif/projetos/issues/166) · [Abrir o Painel](https://talesjacob-gif.github.io/projetos/aplicativos/Painel-do-Estudio/index.html)

O único lugar de gestão do Estúdio. Na tela, o aplicativo se chama **Estúdio de criação**. Cada jogo e aplicativo passa aqui por quatro etapas: Planejamento inicial, Pré-produção, Produção e Qualidade. O Tales preenche, vê o material, testa e aprova. As IAs só avisam o que fizeram.

## Como um projeto anda

1. O pedido é aberto com a [ficha](../../.github/ISSUE_TEMPLATE/ficha-de-pedido.yml) e aparece no Painel.
2. O Painel preenche o Planejamento inicial com o texto da ficha. O Tales abre o projeto, confere e toca em **Salvar**. O Painel grava tudo em um comentário da issue, que começa com `<!-- painel -->`. Esse comentário diz a etapa oficial. Nenhuma IA o edita.
3. Quem produz publica o bloco de [andamento](../../biblioteca/PAINEL.md) na issue, com o material para ver e ouvir.
4. O Tales testa pelo botão **Testar**, toca em **Gostei** ou **Pedir mudança** e aprova a etapa.
5. Na Qualidade, outra IA publica o bloco de [revisão](../../biblioteca/QUALIDADE.md#registrar-a-revisão-no-painel). Reprovou, o projeto volta para a Produção. Aprovou, o Tales faz o merge.

## De onde vêm os dados

| O que aparece | De onde vem |
| --- | --- |
| Projetos em andamento | As issues abertas do repositório |
| Textos do Planejamento inicial | A ficha do pedido, pelos [rótulos](../../.github/modelo-da-ficha/README.md#rótulos-que-o-painel-lê). Entram só nos itens em que ninguém mexeu, como Testando. Nada é salvo nem aprovado sem o Tales |
| Projetos prontos | `catalogo.json` e `aplicativos.json`, mantidos pela [publicação](../../publicacao/README.md) |
| Botão Testar | O pull request aberto do projeto e as prévias em `previas.json` |
| Imagem e ícone | `fundo.jpg` e a pasta `icone/` de cada projeto |
| Situação dos itens que a IA mudou | O bloco na issue, passado pela automação [Registrar no Painel](../../.github/workflows/registrar-no-painel.yml) |

A chave do GitHub fica só no aparelho do Tales. Nunca vai para o repositório, a issue ou uma conversa.

## Arquivos

- `index.html`: o aplicativo inteiro, com a lista das etapas e dos itens. Mudou um item? Mude também em [Andamento no Painel](../../biblioteca/PAINEL.md) ou em [Qualidade](../../biblioteca/QUALIDADE.md).
- `sw.js`: abre o Painel sem internet e avisa quando há versão nova.
- `automacao/registrar.mjs`: lê o bloco da issue com as mesmas regras do aplicativo. Teste: `node --test aplicativos/Painel-do-Estudio/automacao/registrar.test.mjs`.
- `testes/aplicativo.test.mjs`: abre o Painel num navegador, com GitHub simulado, e repete os casos dos pareceres de Qualidade. Rode antes de publicar qualquer mudança no `index.html`. Precisa do Playwright com o Chromium. Falha nova apontada num parecer vira um teste aqui, antes da correção. Roda sozinho em todo [pull request do Painel](../../.github/workflows/testar-painel.yml). Teste: `node --test aplicativos/Painel-do-Estudio/testes/aplicativo.test.mjs`.
- `arte.md`: a identidade visual aprovada.
- `LETRA.txt` e `DESENHOS.txt`: as licenças da letra e dos desenhos.
