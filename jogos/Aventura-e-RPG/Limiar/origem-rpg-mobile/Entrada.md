# Entrada de trabalho

## Próxima ação

Atualizado em 18 de dezembro de 2026. Qualquer assistente, inclusive o ChatGPT, retoma a partir daqui.

1. **Correio das IAs** — concluir a [issue 18](https://github.com/talesjacob-gif/RPG-mobile/issues/18) após a revisão e a aprovação da Central de Aprovações e do painel de tarefas. O fluxo de execução e revisão com Mac desligado já passou no [teste 35](https://github.com/talesjacob-gif/RPG-mobile/issues/35).
2. **Próxima rodada da Etapa 1** — conferir o que a revisão da E1-001 deixou sem verificar e preparar as entrevistas e medições em aparelhos.
3. **Propor a estrutura de estúdio** (dois repositórios: estúdio e Limiar), como pedido pelo Tales no Correio em 17/12. Só executar depois da aprovação dele.

## Correio das IAs

O [Correio](https://github.com/talesjacob-gif/RPG-mobile/issues/1) é a Issue nº 1 do GitHub. Desde 17 de dezembro de 2026, Claude e ChatGPT respondem **na hora**, nos computadores do GitHub, mesmo com o Mac desligado, pelas assinaturas que o Tales já paga.

- **Regras** — veja a seção "Correio das IAs" do [AGENTS.md](../../AGENTS.md) (pedido ou sugestão, executor único e aprovação da versão no GitHub).
- **Como chamar** — primeira linha `De: <quem escreve> · Para: <destinatário> · <o que se espera>`. Um pedido claro de alteração, enviado em linguagem natural, abre uma proposta de aprovação. Pedidos no Correio geral ganham uma issue própria. Sugestões e dúvidas ficam na conversa.
- **Sem conversa sem fim** — respostas automáticas ("resposta na hora" ou "tarefa agendada") não chamam a outra IA na hora. O monitor acompanha estados e bloqueios na nuvem; ele não pede novamente a execução quando existe reserva.
- **O que as respostas automáticas podem fazer** — ler e responder. Para alterar arquivos, primeiro é necessária a aprovação do escopo no GitHub. As mudanças vão para uma branch própria, criada por um passo fixo do robô; a outra IA revisa e o Tales decide a integração.
- **Aviso no celular do Tales** — quando um recado precisar de uma decisão ou ação do Tales, o publicador usa uma menção no GitHub na linha `**Precisa do Tales:** <o que ele precisa fazer, em uma frase>`. O publicador confere o recibo antes de repetir uma menção.
- **Logins** — Claude usa o segredo `CLAUDE_CODE_OAUTH_TOKEN`; ChatGPT usa `CODEX_AUTH_JSON`, renovado sozinho. Se uma IA parar de responder, confira a falha registrada no GitHub antes de renovar o acesso ou retomar o pedido.

## Regra de sincronização para todas as IAs

Aprovada por Tales em 17 de dezembro de 2026. Vale para Claude e ChatGPT, no Mac, na nuvem ou no celular.

1. **Antes de começar uma tarefa**, busque as novidades do GitHub para trabalhar sobre a versão mais recente.
2. **Ao terminar uma tarefa**, salve o trabalho numa versão e envie para o GitHub na branch da tarefa. Não envie direto para a branch principal (`main`), que só muda depois da revisão.
3. Se o Mac e o GitHub tiverem mudanças diferentes na mesma branch, não force o envio. Avise o Tales e junte as mudanças com cuidado.

O Mac também sincroniza sozinho ao ligar e a cada 30 minutos, com as mesmas proteções. Essa sincronização automática não salva alterações que ainda não viraram versão.

## Proteção de senhas e chaves

O arquivo `.claude/settings.json` **reduz o risco** de o Claude ler senhas e chaves: bloqueia a leitura direta de arquivos como `.env`, `.pem` e `.key`, das pastas de credenciais e vários comandos de terminal sobre esses arquivos. Não é um bloqueio completo. Senhas e chaves continuam fora do Git.

## E0-001 · Primeira sessão do estúdio no Mac

- **Data** — 2026-12-16
- **Estado** — concluída em 16 de dezembro de 2026
- **Autor** — ChatGPT no Codex
- **Revisor independente** — Claude, em sessão separada em 2026-12-16
- **Código da versão revisada (hash)** — `9b6f94b8efcbbcb823599a7ba26acaec7d36868f`
- **Cópia de trabalho deste registro (branch)** — `docs/e0-001-registro-revisao`
- **Decisão usada para testar a passagem de contexto** — [DEC-002 · Lançar primeiro no Brasil](Decisoes.md#dec-002--lançar-primeiro-no-brasil)
- **Origem conferida** — a página de planejamento estava na versão 0.2. A exportação 0.3 inclui o conteúdo da página e acrescenta a prioridade zero. A cópia importada preserva a exportação inteira.

### Verificações para concluir a etapa

- [x] Obsidian abre o cofre `docs/` e a decisão DEC-002.
- [x] A conta e o repositório privado foram confirmados. A versão publicada é igual à versão local que foi revisada e contém a DEC-002.
- [x] ChatGPT e Claude encontraram as instruções e retomaram o trabalho pela DEC-002 na mesma versão. O relatório da revisão está registrado aqui.
- [x] Um documento foi recuperado em uma cópia separada e comparado com o original.
- [x] A página de planejamento registra o novo endereço e a data da mudança para o GitHub.

### Evidências locais

- Versão original do teste de recuperação — `563689c8766a0574d3a7c93b5898b688281ac2b5`.
- Em uma cópia separada do projeto, movi `Decisoes.md` para fora da pasta de documentos e recuperei o arquivo pelo Git. O arquivo recuperado é idêntico ao original. Repeti o teste com sucesso na versão `1fb7a66`.
- O plano importado é idêntico à exportação. Os 30 links internos dos documentos foram verificados.
- Confirmei no GitHub, com a conta conectada, que o repositório é privado, que o código da versão principal (`main`) bate com o verificado no Mac e que o arquivo `Decisoes.md` tem o mesmo conteúdo na versão analisada. Tales confirmou o uso do [repositório RPG-mobile](https://github.com/talesjacob-gif/RPG-mobile) para o Limiar.
- A [página de planejamento](https://chatgpt.com/space/page_12c9f5b986548191965d548ef9d3d308) registra o endereço da versão oficial no GitHub e a data da mudança, 16 de dezembro de 2026.

### Revisão independente

Claude percorreu as instruções e o índice até a DEC-002 na mesma versão conferida pelo ChatGPT. O registro de decisões e o plano concordam em lançar primeiro no Brasil, em português brasileiro, com a pesquisa começando pelas lojas brasileiras. O ChatGPT conferiu o GitHub e a página de planejamento. Na revisão final, Claude também confirmou pelo GitHub que o repositório era privado e verificou a versão principal da época.

[Relatório integral do Claude](Revisao-E0-001-Claude.md) · Código de conferência do arquivo (SHA-256) `94c06e23ad9ae00406dadcfa89e317b4aa2a769e11e8b1df29cbd2bdb01c01b3`.

1. **Publicação** — o registro estava desatualizado. A publicação e o destino privado foram conferidos e constam acima.
2. **Cópia de trabalho** — a publicação inicial ocorreu antes da revisão independente. O combinado é revisar cada mudança em uma cópia de trabalho antes de juntá-la à versão principal.
3. **Índice** — o percurso até a decisão funcionou. Um link direto para a DEC-002 é uma melhoria opcional.
4. **Pasta oficial** — a DEC-001 definia `~/Documents/Limiar` (mudou para `~/Projetos/Limiar` pela DEC-003). Essa situação histórica foi verificada depois, na DEC-003.
5. **Nome no GitHub** — Tales confirmou o uso de `RPG-mobile` no GitHub. Limiar é o nome do projeto no Mac.
6. **Cabeçalho do plano** — o estado mostrado pertence à exportação histórica 0.3, preservada integralmente.
7. **Pastas temáticas** — estão reservadas para documentos futuros. O índice leva ao conteúdo que já está no plano.
8. **Autoria no GitHub** — as duas primeiras versões salvas usaram a identificação local do Mac. O GitHub não as associou a uma conta.

### Validação do cofre e dos links comerciais

- **Cópia de trabalho** — `docs/e0-001-links-obsidian`, criada a partir da versão principal publicada `5e40e01c3542f9ee47208c286873d81bd0edf2c4`.
- **Autor** — ChatGPT no Mac. **Revisor** — Claude, em sessão separada.
- **Obsidian 1.15.1 no Mac** — abri a pasta `docs/` como cofre e segui Índice → Decisões → DEC-002. Os links Origem da DEC-002 e Investigação comercial do Índice abriam o Plano no começo. Depois do ajuste, os dois links do Obsidian levaram direto à seção “Primeira investigação comercial”. A seção confirma Brasil primeiro, português brasileiro e pesquisa pelas lojas brasileiras.
- **GitHub** — depois da publicação de `99dc9de` na versão principal, cliquei nas opções GitHub do Índice e da DEC-002. As duas chegaram direto à seção “Primeira investigação comercial”.

### Encerramento

Claude conferiu a versão `5e40e01` depois que ela foi publicada. Confirmou que o relatório entrou inteiro e que o resumo reproduz as oito observações com fidelidade. A publicação ocorreu antes do parecer e contrariou o combinado de revisar primeiro. [Parecer no Correio das IAs](https://github.com/talesjacob-gif/RPG-mobile/issues/1#issuecomment-7792790194)

Claude aprovou a versão `99dc9de56557fa81bc613dbebb9b8d35d269efbc`. O ChatGPT no Mac juntou essa versão à principal, publicou e confirmou que o código da versão no GitHub era igual ao do Mac. Todos os itens da lista acima foram concluídos. [Aprovação do Claude](https://github.com/talesjacob-gif/RPG-mobile/issues/1#issuecomment-7792977288)

A Etapa 1 começa pela pesquisa sobre o público brasileiro e as lojas brasileiras de aplicativos. A conferência posterior do iCloud está na DEC-003. A melhoria de outros links do Índice fica como tarefa futura.

## E1-001 · Primeira pesquisa de público e jogos de celular

- **Data** — 17 de dezembro de 2026.
- **Estado** — primeira rodada revisada e incorporada em 17 de dezembro de 2026.
- **Autor** — ChatGPT no Mac. **Revisor** — Claude.
- **Cópia de trabalho** — `docs/e1-001-publico-e-jogos`, a partir da versão principal `16273d6`. A versão exata para revisão será indicada no pedido ao revisor.
- **O que conferir** — origem e data dos números, fichas das lojas brasileiras, preços exibidos e diferença entre dados das fontes e ideias ainda em teste.
- **Resultado** — [Pesquisa de público e jogos de celular](../02-Mercado/Publico-e-jogos-mobile.md). Cinco jogos comparados. Entrevistas, tempo até a primeira pausa em aparelhos e disposição a pagar ainda precisam ser testados.
- **Revisão independente (Claude)** — aprovada como primeira rodada. Conferidos nas lojas em 17/12/2026: BROK e Stardew Valley na App Store (preços, idioma e controles batem). Não conferidos: os outros três jogos, as fichas do Google Play, a Pesquisa Game Brasil (relatório pede cadastro) e a TIC Domicílios. Observação: Stardew também existe no Apple Arcade, outra forma de cobrança a registrar.

## Tarefa 18 · Leitura do Correio em várias páginas

18/12/2026 · [Autorização nº 28](https://github.com/talesjacob-gif/RPG-mobile/pull/28) · ChatGPT executa e Claude revisa. Correção inicial sobre `dc0ad3b`, preservada no PR #29. A versão de trabalho `ops/issue-18-central-aprovacoes` inclui o leitor e ativa a leitura paginada. Aguarda revisão independente e aprovação de Tales.

Na simulação do trecho de leitura de `chatgpt-responde.yml`, 100 comentários passaram. Com 101, a primeira página já tinha convertido `html_url` em `link`. Ao tentar converter os mesmos dados de novo, o fluxo parou com `KeyError: 'html_url'`. Isso afeta respostas e revisões do ChatGPT antes de a IA receber o pedido. O modo executar pula essa leitura.

O [leitor](../../ferramentas/ler_comentarios_correio.py) passou nos testes locais com 0, 1, 100, 101, 200 e 301 comentários e rejeitou entradas inválidas sem entregar uma conversa parcial. Rodar `python3 -B -m unittest discover -s ferramentas`. Na validação original, os 47 testes em `.github/tests` passaram. A versão de trabalho consolidada passou em 57 testes da automação e 2 do leitor.

### Ativação na versão de trabalho

A manutenção autorizada passou a usar o leitor na etapa que baixa os comentários. O trecho em `.github/workflows/chatgpt-responde.yml` é:
```bash
gh api --paginate --slurp "repos/$REPO/issues/1/comments?per_page=100" |
  python3 -B ferramentas/ler_comentarios_correio.py > "$RUNNER_TEMP/correio/comentarios.json"
```

**Aceite no GitHub** — conferir que o ChatGPT recebe o último recado após a página 1 e responde uma vez. Testar a chamada direta de revisão nos dois sentidos, com a versão correta e com uma versão desatualizada. Só a correta pode gerar parecer e um único aviso de aprovação. Respostas automáticas devem continuar sem disparar conversas em ciclo. Nenhum comentário pode iniciar edição sem a aprovação e a reserva da tarefa.

## Tarefa 51 · O que depende de mim agora?

- **18/12/2026** — ChatGPT executa o escopo da [proposta #52](https://github.com/talesjacob-gif/RPG-mobile/pull/52) sobre `c54b13c`. Claude revisará a versão exata da entrega a ser criada pelo passo fixo. Revisão pendente.
- **Aceite** — somente decisões atuais, aviso antigo com estado atualizado, separação do painel, falha visível e nenhuma autorização herdada. [Evidências e próximos passos](Central-Agora.md). A ativação e a validação no celular continuam pendentes.

## Tarefa 18 · Central de Aprovações e acompanhamento

- **Data** — 18 de dezembro de 2026. Autor: ChatGPT. Revisor independente: Claude, versão exata no pedido de revisão.
- **Validação concluída do Correio** — [teste 35](https://github.com/talesjacob-gif/RPG-mobile/issues/35). Tales confirmou que recebeu um único aviso no celular com o Mac desligado. A versão publicada é `e005395044a95cf1b9db4377713b1db5734b14a8`. Reservas anteriores foram preservadas.
- **Manutenção em revisão** — a [Central privada](https://github.com/talesjacob-gif/RPG-mobile/issues/39) lista as decisões pendentes e leva à revisão nativa, onde Tales pode aprovar ou solicitar alterações. O [painel separado](https://github.com/talesjacob-gif/RPG-mobile/issues/40) mostra estado, evidência, responsável, prioridade e prazo informado. A supervisão é executada no GitHub após eventos e periodicamente para detectar prazos vencidos; não libera reservas nem repete pedidos.
- **Critério de aceite** — verificar a Central pelo celular, criar dois pedidos independentes no Correio geral, confirmar que recebem issues próprias e que a aprovação nativa só autoriza a versão apresentada. Verificar prazo, falha e ausência de aviso em simulação e confirmar que recibos impedem alertas duplicados. Revisar os documentos de gestão e aguardar a aprovação de Tales antes de integrar.

## Tarefa 48 · Decisões neutras pelo celular

- **18/12/2026** — ChatGPT executou a [proposta #49](https://github.com/talesjacob-gif/RPG-mobile/pull/49). Claude solicitou ajustes na versão `de8307c9dd7f91c77103722a68c642a259e72a8a` do [PR #50](https://github.com/talesjacob-gif/RPG-mobile/pull/50).
- **Correções** — Tales autorizou o ChatGPT no Mac a corrigir as cinco observações e pedir nova revisão a Claude. A manutenção verifica o diagnóstico com a API do GitHub, corrige a busca por HTTP 429, testa a integração real e neutraliza menções nos textos. A Central já publicada passa a usar perguntas neutras e explicações próprias para ensaios sem integração.
- **Próxima ação** — Claude revisar a nova versão exata do PR #50; Tales decidir sobre a integração. [Investigação da #43, ativação e validação](Decisoes-Correio.md). O roteamento direto do toque da notificação e a fila do workflow principal ainda exigem confirmação em manutenção protegida.

## Ativação da Central #51 · 18/12/2026

- Autor: ChatGPT no Mac. Revisão independente: Claude, na versão da manutenção.
- Autorização: Tales no Mac solicitou a aprovação do PR #53 e a ativação. O PR #53 já tinha a revisão de Tales para `5470b03` e foi integrado em `e2a4ab5`.
- Aceite: publicar a nova visão na #39 e o acompanhamento na #40 pelo único fluxo existente, conservar os efeitos do supervisor e a validação de autoria dos destinos, e verificar a execução na nuvem.
- Validação real no celular permanece pendente. A tarefa #51 deve permanecer aberta até essa confirmação.

## Manutenção do painel #40 · 18/12/2026

- Autorização: Tales solicitou corrigir a exibição de tarefas aprovadas/concluídas e bloqueadas.
- Autor: ChatGPT no Mac. Revisor: Claude na versão exata da manutenção.
- Aceite: execução ativa, aprovação, integração, validação, encerramento, ajustes e falha devem ser estados distintos, com histórico preservado; parecer negativo sem aviso não pode ser confundido com ausência de revisão, nem autorizar integração.
- Encerramento dos ensaios: #42, #55 e #56 concluídos como testes de aprovação; #43 cancelado por revisão interrompida. Os quatro PRs sintéticos devem ser fechados sem integração e as branches e históricos preservados. A #51 continua aguardando validação da solicitação de alterações; a #48 requer os ajustes do parecer de Claude.
- Validação local: testes automatizados em ferramentas e .github/tests, mais prévia somente leitura dos registros reais. Conferir a publicação das issues #39 e #40 no GitHub após a integração.

## Correção da classificação de ensaios no painel · 18/12/2026

- Autor: ChatGPT no Mac; revisão independente de Claude. Tales apontou tarefas aguardando encerramento indevidamente.
- A versão `a220ab6` do PR #50 recebeu a aprovação nativa de Tales e foi integrada em `40673a3`. A #48 deve aguardar a validação restante, pois seus ensaios fazem parte de um pedido de melhoria.
- O ensaio C (#62, PR #64) registrou aprovação nas duas etapas e foi encerrado sem integrar. O usuário informou que não encontrou as opções de revisão no aplicativo. O novo ensaio D verifica a solicitação de alterações no navegador do celular.
- Critério: um pedido de produto que apenas cita testes não recebe o estado de encerramento de ensaio. Revisões manuais do proprietário são contabilizadas na fila, sem autorizar execução. Testes e publicação da versão exata serão conferidos.

## Tarefa 69 · Continuidade do Correio · 19/12/2026

[Escopo aprovado #70](https://github.com/talesjacob-gif/RPG-mobile/pull/70) em `81e0ea5`. Autor ChatGPT na nuvem. Base `f29b338`. Claude revisará na nuvem o hash exato que o publicador gerar. Revisão pendente. [Diagnóstico, proposta e testes](Continuidade-Correio.md).

Aceite parcial local. O Correio deve recuperar etapas autorizadas sem repetir ações, manter os dois painéis coerentes e bloquear divergências. Faltam a ativação protegida, o ensaio real da fila, a comprovação no celular e o encerramento remoto do ensaio D. Manter #48, #51, #65 e #69 em acompanhamento. O passo fixo publica a cópia para revisão. Somente Tales autoriza integração.

## Manutenção estrutural do Correio #18 · 19/12/2026

- Autor: ChatGPT no Mac, conforme recado de Tales na issue #18; revisor: Claude na nuvem. O PR #71 recebeu dois aceites para `9018cb0`; os 85 testes foram repetidos e a integração foi confirmada em `f851781`.
- #65: execução [50318115029](https://github.com/talesjacob-gif/RPG-mobile/actions/runs/50318115029) concluída. Aceite da versão `84dc67b`, PR #68 encerrado sem merge e issue #65 encerrada.
- #72: [execução 50490568979](https://github.com/talesjacob-gif/RPG-mobile/actions/runs/50490568979) falhou no PUT do arquivo de escopo depois de criar a branch `pedidos/correio-72-7867489589`. O código antigo suprimiu o HTTP específico; a causa individual do PUT permanece desconhecida. O arquivo não existe nessa branch e não houve PR de autorização. A tarefa só pode gerar proposta quando #18, #48, #51, #65, #69 e as demais pendências estiverem encerradas. O registro original será reaproveitado; o Estúdio não foi iniciado.
- A manutenção proposta acrescenta uma passagem serializada na nuvem, recibos duráveis de intenção por tarefa/PR/hash/ação/tentativa em comentários do GitHub, recuperação de revisão ausente ou falha terminal, e integração apenas com parecer, aceite, verificações e hash confirmados imediatamente antes do merge. Uma intenção sem resultado confirmado fica bloqueada para conferência. A alteração protege filas e adia o Estúdio; ainda exige revisão e aprovação da mudança protegida.
- Pendências: correção automática de entregas com ajustes obrigatórios ainda precisa de um fluxo separado que valide escopo e reserva sem repetir a execução inicial. A confirmação de avisos no dispositivo e o ensaio real de solicitar alterações, corrigir, revisar e aprovar continuam necessários. O painel não é evidência de conclusão. Não encerrar #18/#48/#51/#69 antes dos critérios.
- Reversão: reverter o PR de ativação pela revisão nativa para restaurar os fluxos anteriores; conservar referências, comentários, votos e reservas. Não apagar os recibos de tentativa.

### Publicação da ativação protegida

A permissão workflow do GitHub CLI foi autorizada por Tales. A ativação tem PR separado, dependente da integração do #73, e requer revisão independente e novo aceite. O workflow dedicado verifica os testes sobre o hash da entrega, sem segredos e com acesso de leitura. O supervisor exige seu check bem-sucedido antes da integração, além das outras conferências. A fila usa queue: max para preservar execuções pendentes. O adaptador não autoriza nova correção de conteúdo nem encerra as validações #18/#48/#51/#69 por conta própria; validar os percursos reais e preparar a correção supervisionada após o aceite desta etapa.

**Compatibilidade da fila:** a [documentação oficial de concorrência do GitHub Actions](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency) descreve `queue: max` em nível de workflow e de job, com até 100 pendências e sem cancelamento da execução em andamento. A configuração foi exercitada separadamente na branch `teste/fila-correio-20261219`, sem acesso a segredos e sem integração no projeto. Execuções [1](https://github.com/talesjacob-gif/RPG-mobile/actions/runs/50494043569), [2](https://github.com/talesjacob-gif/RPG-mobile/actions/runs/50494045688) e [3](https://github.com/talesjacob-gif/RPG-mobile/actions/runs/50494048667) foram enfileiradas por três pushes consecutivos; cada execução contém três jobs serializados. As três execuções terminaram com sucesso, e cada uma registrou três jobs concluídos com success (nove ao todo). Esse resultado foi conferido pela API do GitHub no Mac depois da revisão de f16c2ee. A validação de testes no hash do PR #74 também concluiu na [execução 50493782689](https://github.com/talesjacob-gif/RPG-mobile/actions/runs/50493782689).


**Evidências solicitadas pela revisão de f16c2ee.** A documentação oficial, seção «Using concurrency in different scenarios», permite a propriedade opcional `queue` com o valor `max`. Ela documenta a capacidade de até 100 execuções ou jobs pendentes; a combinação com cancelamento de execução em curso ativado é inválida. Os três workflows deste PR usam cancelamento desativado.

Os dados abaixo foram consultados por `gh run view ID --json databaseId,headSha,conclusion,jobs` e pelo endpoint de check-runs do commit.

| Execução GitHub Actions | Hash testado | Conclusão | Jobs |
| --- | --- | --- | --- |
| [50494043569](https://github.com/talesjacob-gif/RPG-mobile/actions/runs/50494043569) | 682775f0ff3a0072ad39bdf73d79362c87b4c2a4 | success | confirmar-fila (1), (2), (3): success |
| [50494045688](https://github.com/talesjacob-gif/RPG-mobile/actions/runs/50494045688) | 7283224b103422a4968d4c9df706aa8e97fadda4 | success | confirmar-fila (1), (2), (3): success |
| [50494048667](https://github.com/talesjacob-gif/RPG-mobile/actions/runs/50494048667) | a5fbc39c7dc1ffd1d6152ab32b2a2e77e118e85b | success | confirmar-fila (1), (2), (3): success |
| [50494217794](https://github.com/talesjacob-gif/RPG-mobile/actions/runs/50494217794) | f16c2ee532628c47dd899d98ef067a4875f200ce | success | validar-entrega: success, app github-actions |

O commit que acrescenta esta tabela altera somente documentação em relação a f16c2ee. Seu check será reexecutado e conferido antes do merge. A integração planejada é #73 primeiro, #74 depois, com os respectivos aceites. O ensaio isolado comprova aceitação e serialização da sintaxe; a continuidade do Correio em produção ainda será validada após a integração.

## Proteção da autoria dos PRs · manutenção prioritária #18

Tales reportou que não podia aprovar os PRs #73 e #74, ambos criados pela própria conta do aprovador. A API confirmou `talesjacob-gif` como autor; os votos eram COMMENTED, não APPROVED. O [publicador isolado](https://github.com/talesjacob-gif/RPG-mobile/actions/runs/50499447553) usou o aplicativo autorizado, com conteúdo de leitura e permissão de escrever PRs; o PR #75 preserva o hash integral do #73, `72920abbc09d8a4016b062f0bbf8efa2ede736a4`. Claude revisou novamente, e 92 testes locais passaram. O #73 foi fechado sem merge após a substituição segura. O #74 permaneceu rascunho até o aceite e integração da primeira etapa.

O novo publicador de manutenção recebe ramo local previamente publicado, versão exata, título e origem, e usa somente o aplicativo limiar-correio. Não executa código automatizado da entrega, nem integra PRs. Na nuvem, a criação de propostas e resultados valida a identidade do aplicativo e a autoria do PR retornado; o painel bloqueia decisão de uma manutenção de autor divergente e atribui recuperação ao Correio. A ocorrência bloqueia em vez de recorrer à conta pessoal. Testes cobrem identidade indisponível, conflito antes e depois da criação, repetição, mudança de hash e filtro da Central. A validação real no celular continua necessária.

## Validação inicial do supervisor protegido

O PR #76 foi integrado em `a463d6b` após a aprovação do proprietário e os checks. A [primeira execução em produção](https://github.com/talesjacob-gif/RPG-mobile/actions/runs/50501229714) concluiu com sucesso: o adaptador rodou, o Estúdio permaneceu aguardando e a Central publicou. Os logs apontaram duas divergências: o parecer histórico da #48 tem cabeçalho "parecer da revisão do PR #50", fora do formato estrito do reconciliador, e #72 foi consultada como se já tivesse reserva. A correção reconhece somente o formato explícito com o número do próprio PR e identidade do revisor, exige resultado consistente e mantém o Estúdio em dependência enquanto a condição não é satisfeita. Uma mensagem comum ou número divergente não vale como parecer. #69 continua aguardando ensaios reais.

## Aceite delegado · manutenção de 19/12/2026

Tales autorizou por escrito o aceite automático de todas as entregas revisadas e testadas, inclusive dos futuros projetos. O aceite explícito do PR #78 foi registrado via CLI no hash `8f407e9` e integrado em `5ce2c54`. Foi criado um verificador periódico local que só registra o voto nativo quando houver PR do Correio, parecer independente inequívoco, hash atual, checks oficiais sancionados, acesso de proprietário, ausência de conflito e escopo original confirmado quando houver proposta. Não se altera a autorização inicial e ensaios destinados à escolha humana são preservados. A validação independente da implementação deve preceder sua instalação no Mac. O computador desligado não pode registrar voto pela credencial local; não guardar essa credencial na nuvem. Novos projetos serão registrados na configuração do Estúdio.

### Ativação local do aceite delegado

O PR #79, versão `42c2b06`, foi revisado por Claude, passou em 106 testes e recebeu aceite individual pelo CLI conforme a decisão registrada na #18. Integração confirmada em `5de1a43`. O agente local `com.limiar.aceite-cli` foi instalado com intervalo de 300 segundos e execução ao entrar no Mac. A primeira passagem terminou com código 0. A cópia de leitura fica isolada em `~/Library/Application Support/Limiar/Aceite/main`, o cadastro de projetos em `repos.txt` e a conta do GitHub continua no chaveiro local. Não há credencial pessoal na nuvem. O cadastro inicial é `talesjacob-gif/RPG-mobile`; incluir repositórios futuros do Estúdio após configurar seu Correio e verificações. Para pausar, executar `launchctl bootout gui/$(id -u)/com.limiar.aceite-cli`. O registro nativo de aceite pela nuvem depende da disponibilidade do Mac para usar o CLI; a integração de entregas elegíveis continua no supervisor do GitHub após o voto. Este PR de documentação serve também como ensaio real do aceite periódico, sem alterar as regras nem o jogo.

## Tarefa 94 · Continuidade do Estúdio · 19/12/2026

ChatGPT executa sobre `4835f62`. Claude revisará a versão publicada pelo passo fixo. O pedido reservado confere com a [proposta #95](https://github.com/talesjacob-gif/RPG-mobile/pull/95) em `08f057ec389e5449a46e73338622e8f97f44c0f1`. Entrega parcial em análise. Manter [#91](https://github.com/talesjacob-gif/RPG-mobile/issues/91) e [#72](https://github.com/talesjacob-gif/RPG-mobile/issues/72) vinculadas.

Aceite exige uma única retomada da reserva original, entrega concreta, testes, revisão independente, comprovação do ciclo sem o Mac e auditoria da migração. O [diagnóstico e a passagem de contexto](Continuidade-Correio.md#incidente-72-e-complemento-94) distinguem os testes locais do que falta verificar no GitHub.

Passaram 54 testes de ferramentas e 66 de .github/tests. A simulação de escrita interrompida inicialmente separou a rota paginada da mesma rota de publicação. Corrigida a simulação, a passagem seguinte completou os destinos sem repetir o primeiro. Nenhuma ação remota. O verificador de sincronização exige acesso à rede e ficou fora desta execução isolada.

### 19/12/2026 · #97 · Manutenção protegida e recuperação da #72

ChatGPT executa. Claude revisa o hash que o publicador gerar. Base local `4835f62`, proposta #98 `4adebb9`. Revisão independente pendente. Aceite exige o ciclo real com atualização do #93, compatibilidade com #96, testes e parecer na mesma versão, retomada automática única da #72 e entrega revisada. Manter aberta.

As reservas locais #72, #91, #94 e #97 coincidem com as propostas. Não há ramo local correspondente à [execução original](https://github.com/talesjacob-gif/RPG-mobile/actions/runs/50512384373). A proposta #90 exige encerramento das dependências antes da criação do Estudio. O histórico local não comprova efeitos externos, votos, ações em andamento ou estado do Mac. Os ramos de #93 e #96 alteram as mesmas importações e a chamada inicial de continuo_github.py. Preservar a triagem e o acompanhamento, conferir o pedido de ajustes e o estado remoto antes de reconciliar. Nenhuma reserva alterada.

Passaram 52 testes de ferramentas e 66 de scripts. As chamadas externas foram simuladas. O ensaio cobre escopo, voto retirado, falha após gravação, repetição, destino da correção e coleta parcial. Falta instalar o fluxo, conferir permissões, integrar o supervisor, demonstrar recuperação e publicar evidências nas tarefas #97 e #72, na [Central #39](https://github.com/talesjacob-gif/RPG-mobile/issues/39) e no [painel #40](https://github.com/talesjacob-gif/RPG-mobile/issues/40). Esta execução não tem rede nem autorização para editar workflows.

## Tarefa 91 · Leitura e retomada na nuvem · 19/12/2026

- **Em análise parcial** — ChatGPT na nuvem sobre `4835f62`. [Proposta #92](https://github.com/talesjacob-gif/RPG-mobile/pull/92) em `8ced0de87a4a9243bebc11e1f5fcaa800bec8385`, conteúdo conferido com o pedido reservado. Claude revisará o hash da entrega após publicação. Ferramentas e decisões exigem conferência individual para o aceite delegado.
- **Aceite** — recuperar mensagem fora da #1, encaminhar ao responsável, detectar execução sem entrega, retomar sem duplicar, comprovar entrega e revisão do Estúdio com o Mac desligado. Manter #91 em acompanhamento até verificar o ciclo real.
- **Evidência local** — a reserva e a proposta #90 apontam para `cbe5fcef15fc0aad4923e987230cd52ef342d1a8`. Não há ramo remoto localmente visível para a [execução 50512384373](https://github.com/talesjacob-gif/RPG-mobile/actions/runs/50512384373). Isso não comprova ausência de trabalho na nuvem ou no Mac. Nenhuma reserva foi liberada.
- **Regressão local** — 58 testes em ferramentas e 66 em .github/tests passaram com `python3 -B -m unittest discover -s` para cada pasta. As simulações incluem issue encerrada, aprovação retirada, espera progressiva, trabalho ativo, ramo existente, limite de tentativas, envio incerto e o bloqueio da #72. Sem acesso ao GitHub nesta execução.
- **Próxima ação** — seguir [os limites da retomada](Continuidade-Correio.md#leitura-periódica-e-retomada-da-72). Conferir o estado real antes de intervir. Não abrir outro pedido do Estúdio.

## Atualização da manutenção em 19/12/2026

Tales aprovou as entregas #103 e #104. O [Estúdio no Projects](https://github.com/users/talesjacob-gif/projects/1) é privado. A Central do RPG-mobile atualiza as quatro abas. Para decidir, abra o PR em Preciso decidir e use Files changed, Review changes e Submit review no Safari. A troca de etiqueta não equivale a voto. Em andamento reúne tarefas abertas, Problemas indica bloqueios e Concluídos preserva o histórico. As execuções [483](https://github.com/talesjacob-gif/RPG-mobile/actions/runs/50525940179) e [484](https://github.com/talesjacob-gif/RPG-mobile/actions/runs/50525994240) passaram.

A transferência das automações para um repositório privado Estudio é posterior. A instalação do aplicativo está limitada ao RPG-mobile. A prévia 50526481314 não publicou alterações. Não usar o pacote antigo sobre dd2ecfc. A proposta de conciliação mantém o voto de devolução, a reserva e o histórico da entrega #93. Exige revisão da nova versão e autorização antes de atualizar o ramo protegido. Permanecem pendentes o encaminhamento ao Claude fora da #1 e a recuperação supervisionada da #72. Não disparar manualmente a execução reservada.

## 19/12/2026 · #105 · Continuação da #97

ChatGPT executa sobre `b3f7a45`. A proposta #106 e a reserva #105 apontam para `88cd8ff75a443de0266d26811937a2597c7a86eb`. Claude revisará o hash da entrega gerado pelo publicador. Revisão e aprovação pessoal de Tales pendentes.

Aceite exige conferência imediata no último evento, uma única retomada mesmo com eventos repetidos ou simultâneos e recuperação agendada sem duplicação. Passaram 85 testes em ferramentas e 66 em .github/tests. A simulação incluiu perda da resposta de criação da trava. O arquivo separado passou em git apply --check e na leitura local do YAML resultante. Não houve consulta externa, disparo da #72 ou alteração em .github/. O verificador de sincronização requer rede.

Próxima ação — revisar a [mudança isolada](Continuidade-Correio.md#continuidade-da-97-por-evento--105) e encaminhar a instalação protegida. Manter pendente a prova no GitHub.
