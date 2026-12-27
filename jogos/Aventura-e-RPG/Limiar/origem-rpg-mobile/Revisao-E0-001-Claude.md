# Relatório de verificação · Limiar · E0-001

- **Revisor** — Claude, em sessão separada
- **Data** — 2026-12-16
- **Revisão em análise** — `9b6f94b8efcbbcb823599a7ba26acaec7d36868f`
- **Modo** — somente leitura durante a verificação. Os documentos foram lidos direto da revisão com `git show`. Nenhum arquivo existente foi alterado. Este relatório é um arquivo novo, ainda fora do Git (sem commit), para o autor decidir como incorporá-lo.

## 1. Revisão conferida

| Item | Resultado |
| --- | --- |
| Revisão pedida | `9b6f94b8efcbbcb823599a7ba26acaec7d36868f` |
| `HEAD` local (`main`) | Igual à revisão pedida ✔ |
| Árvore de trabalho | Limpa. O único arquivo fora do Git era `RETOMADA-RPG-Mobile.md`, que o `.gitignore` exclui de propósito |
| Histórico | `563689c` cria a estrutura do estúdio e `9b6f94b` registra a verificação local, alterando só `Entrada.md` (+9/−1). Os dois commits são de 16/12/2026, entre 21h11 e 21h13 |
| Integridade (`git fsck`) | Sem erros ✔ |
| Exportação vs. Plano | `RETOMADA-RPG-Mobile.md` é idêntico a `docs/00-Gestao/Plano.md`, com o mesmo SHA-256 (`afe33557da773682a914d15b433d4b8ee4754a4cc13ba2e4ef50694dedd3d7f8`) ✔ |
| Remoto | `origin` = `https://github.com/talesjacob-gif/RPG-mobile.git`. O `origin/main` local aponta para `9b6f94b`, e o reflog registra "update by push" |

## 2. Caminho percorrido

1. `CLAUDE.md` importa `AGENTS.md` e manda retomar pela entrada de trabalho.
2. `AGENTS.md` traz o protocolo e pede a leitura de README, Plano, Decisões e Entrada.
3. `README.md` informa a Etapa 0 e a retomada pela tarefa E0-001.
4. `docs/00-Gestao/Entrada.md`, na tarefa E0-001, indica a DEC-002 como decisão de teste.
5. `docs/Indice.md` leva a "Decisões" (`00-Gestao/Decisoes.md`).
6. `Decisoes.md`, na seção DEC-002, tem o link "Origem" para `Plano.md#primeira-investigação-comercial`.
7. Em `Plano.md`, a seção "Primeira investigação comercial" bate com a DEC-002.

Os links internos usados nesse caminho e as âncoras do Índice existem e apontam para títulos reais.

## 3. Conteúdo da DEC-002

- **Estado:** aprovada em 16/12/2026.
- **Mercado:** Brasil primeiro. A expansão internacional só será avaliada depois da validação comercial no Brasil.
- **Idioma:** português brasileiro, com os textos separados do código desde o início para facilitar traduções.
- **Onde começa a pesquisa comercial:** pelas lojas brasileiras de aplicativos. A comparação cobre tempo até o primeiro ponto de pausa, idioma, controles, preço, cobranças e críticas recorrentes, registrando fontes e datas e separando dados públicos de estimativas.
- **Consistência:** a DEC-002, o Plano (seção comercial e aceite da Etapa 0), o README e o AGENTS.md dizem a mesma coisa. Não há conflito de conteúdo.

## 4. Divergências encontradas

| # | Divergência | Onde | Gravidade |
| --- | --- | --- | --- |
| 1 | **A publicação não foi registrada.** O reflog mostra que esta revisão foi enviada para `talesjacob-gif/RPG-mobile`, mas a E0-001 ainda diz que a conta e a autenticação "precisam ser confirmadas", e o critério de publicação está desmarcado | `Entrada.md` | Média |
| 2 | **Não há branch de trabalho.** O protocolo pede autoria numa branch própria com revisão antes de integrar. Os dois commits foram feitos direto na `main`, que já está publicada | `AGENTS.md` vs. histórico | Média |
| 3 | **O Índice não leva direto à DEC-002.** Ele aponta só para `Decisoes.md`. As linhas 02-Mercado e 09-Comercial levam à seção comercial do Plano, não à decisão | `Indice.md` | Baixa |
| 4 | **A pasta oficial difere da recomendada no Plano.** O passo 2 sugere `~/Projetos/rpg-mobile`, fora de pastas sincronizadas. A DEC-001 adotou `~/Documents/Limiar`. No Mac, `~/Documents` costuma ser sincronizada pelo iCloud, o que contraria a orientação do Plano. Não verifiquei se essa sincronização está ligada | `Plano.md` vs. DEC-001 | Média (risco de conflito de sincronização) |
| 5 | **O nome do repositório difere do projeto.** O remoto se chama `RPG-mobile`, e o projeto e a pasta se chamam Limiar. Não está registrado se isso foi intencional | Remoto vs. README | Baixa |
| 6 | **O cabeçalho do Plano está desatualizado.** Ainda diz "Etapa 0 pendente de execução no Mac". É herança da exportação 0.3 e é aceitável por se tratar de cópia histórica | `Plano.md` | Baixa |
| 7 | **As pastas temáticas estão vazias.** De 01 a 10 só há `.gitkeep`, e o Índice aponta para seções do Plano. Isso segue a regra de "criar conforme surgir conteúdo" | `docs/` | Informativa |
| 8 | **O autor dos commits é uma identidade local.** Os commits saíram como `talesfalquetto@MacBook-Air-de-Tales.local`, não com um e-mail ligado à conta do GitHub. Isso pode afetar a atribuição dos commits no site | Configuração do Git | Baixa |

## 5. Acessos que impediram a verificação

| Verificação | Bloqueio | Consequência |
| --- | --- | --- |
| Comparar a revisão publicada com a local | `git ls-remote origin` falhou porque não há credencial do GitHub na sessão do Claude | Não dá para confirmar que o GitHub contém `9b6f94b` nem que o repositório é privado. O reflog local é só um indício |
| Página de origem no ChatGPT | O Claude não tem acesso a ela | Não confirmei a comparação entre a versão 0.2 e a exportação 0.3 nem o registro da transição |
| Obsidian | Não testei | Não verifiquei se o cofre `docs/` abre nem se os links com âncora funcionam no Obsidian. A própria E0-001 já registra essa pendência |
| Registro da revisão na E0-001 | A verificação foi só em leitura, por instrução | Esta revisão ainda precisa ser registrada em `Entrada.md` por quem tem escrita |

## 6. Situação dos critérios de aceite da E0-001

| Critério | Situação após esta revisão |
| --- | --- |
| Obsidian abre o cofre e a DEC-002 | ⬜ Pendente, sem verificação |
| Conta e destino privado confirmados, publicação igual à local e com a DEC-002 | ⬜ Pendente. Há indício de envio, mas falta confirmar no GitHub |
| ChatGPT e Claude retomam a partir da DEC-002 na mesma revisão, com revisão independente registrada | 🟨 Parcial. O Claude localizou as instruções e a DEC-002 em `9b6f94b`, mas a revisão ainda não foi registrada em `Entrada.md` |
| Recuperação em cópia separada | ✅ Já marcado pelo autor. Não refiz o teste |
| Página de origem registra a transição | ⬜ Pendente, sem acesso |

## 7. Próximas ações sugeridas, sem execução

1. Confirmar no GitHub que `talesjacob-gif/RPG-mobile` é privado e que a `main` está em `9b6f94b`.
2. Registrar este relatório na E0-001, numa branch de trabalho, indicando revisor, revisão, resultado e divergências.
3. Decidir se `~/Documents/Limiar` fica fora da sincronização do iCloud ou se o projeto muda de pasta, e registrar a decisão.
4. Opcional: incluir no Índice um link direto para a DEC-002 e ajustar o e-mail do Git para o da conta do GitHub.
5. Abrir o cofre `docs/` no Obsidian e testar os links com âncora.
