# Decisões

Tales aprova as decisões de produto. Cada registro documenta seu identificador, data, estado, decisão, motivo e impacto. Estados possíveis: ideia, aprovada, incorporada e substituída.

## DEC-001 · Organizar o estúdio na Etapa 0

- **Data** — 2026-12-16
- **Estado** — aprovada
- **Decisão** — estruturar o estúdio no Mac antes de iniciar a produção. Tales decide. ChatGPT e Claude alternam autoria e revisão conforme os acessos. Usar `~/Documents/Limiar` como ambiente local oficial, conforme definido na primeira sessão no Mac. A pasta mudou depois pela DEC-003.
- **Atualização** — a pasta local mudou para `~/Projetos/Limiar` pela [DEC-003](#dec-003--tirar-a-pasta-do-projeto-do-icloud).
- **Motivo** — reduzir perda de contexto, retrabalho e regressões observados na Mesa de Arvend.
- **Impacto** — demonstrar a transferência de uma decisão entre sessões, a revisão independente e a recuperação de uma versão antes de avançar.
- **Origem** — [Prioridade zero no plano](Plano.md#decisão-aprovada-em-16122026--prioridade-zero) e sessão de abertura do workspace.

## DEC-002 · Lançar primeiro no Brasil

- **Data** — 2026-12-16
- **Estado** — aprovada
- **Decisão** — lançar primeiro no Brasil em português brasileiro. Manter os textos separados do código desde o início para facilitar traduções.
- **Motivo** — validar comercialmente o jogo no Brasil antes de avaliar a expansão internacional.
- **Impacto** — iniciar a pesquisa pelas lojas brasileiras e considerar a localização na arquitetura do jogo.
- **Origem** — Primeira investigação comercial ([Obsidian](Plano.md#Primeira%20investiga%C3%A7%C3%A3o%20comercial) · [GitHub](Plano.md#primeira-investigação-comercial)).

## DEC-003 · Tirar a pasta do projeto do iCloud

- **Data** — 2026-12-17
- **Estado** — incorporada
- **Decisão** — mover a pasta local do Limiar de `~/Documents/Limiar` para `~/Projetos/Limiar`, fora das pastas copiadas pelo iCloud. O GitHub continua sendo a cópia oficial.
- **Motivo** — a verificação de sincronização de 17 de dezembro mostrou que o iCloud copiava a pasta Documentos. Duas cópias automáticas ao mesmo tempo podem gerar versões em conflito. Tales aprovou a mudança.
- **Impacto** — assistentes e ferramentas passam a usar `~/Projetos/Limiar`. No Obsidian, o cofre deve ser aberto a partir de `~/Projetos/Limiar/docs`. O script de verificação de sincronização usa a pasta nova por padrão desde 17 de dezembro de 2026. A checagem do iCloud foi feita: a pasta nova fica fora dele.
- **Origem** — [Revisão da Etapa 0](Revisao-E0-001-Claude.md), observação 4, e a verificação de sincronização de 17 de dezembro de 2026.

## DEC-004 · Leitura do histórico do Correio

- **Data e estado** — 2026-12-18. Correção autorizada na [proposta nº 28](https://github.com/talesjacob-gif/RPG-mobile/pull/28). Leitor ativado na versão de trabalho da tarefa #18, aguardando revisão e integração.
- **Decisão técnica** — reunir as páginas e converter cada comentário uma única vez, preservando a ordem de chegada.
- **Motivo** — a conversão repetida interrompe a leitura do ChatGPT a partir do comentário 101.
- **Impacto** — muda apenas a preparação do histórico. Permanecem a aprovação do escopo, a reserva única, a revisão da versão exata e o controle de avisos. [Ativação e testes da tarefa 18](Entrada.md#ativação-na-versão-de-trabalho).

## DEC-007 · Pendências atuais na Central

- **Data e estado** — 18/12/2026. Escopo autorizado na proposta #52. Implementação em revisão, sem ativação.
- **Decisão** — recalcular a lista por tarefa, etapa e versão. Exibir a última verificação quando a consulta falhar.
- **Motivo** — um aviso atrasado pode pedir uma decisão já registrada.
- **Impacto** — a [visão da tarefa #51](Central-Agora.md) complementa a #48 e mantém o histórico no acompanhamento. A aprovação nativa e a reserva continuam obrigatórias.

## DEC-005 · Central de Aprovações privada

- **Data e estado** — 18 de dezembro de 2026, formato escolhido por Tales; implementação em revisão.
- **Decisão** — manter a Central no GitHub privado, com lista simples de decisões e acesso direto à revisão nativa para aprovar ou solicitar alterações.
- **Motivo** — preservar a identidade e a aprovação da versão exata que foram verificadas no teste final do Correio.
- **Impacto** — cada pedido novo da caixa coletiva ganha sua própria issue; um painel apartado acompanha o andamento. O supervisor registra bloqueios e avisos com recibo.
- **Origem** — [tarefa 18](https://github.com/talesjacob-gif/RPG-mobile/issues/18).

## DEC-006 · Separar início e aceite no Correio

- **Data e estado** — 18/12/2026. Escopo autorizado na proposta #49. Ajustes da revisão de `de8307c` autorizados por Tales, em nova revisão.
- **Decisão** — identificar tarefa e etapa, oferecer as duas escolhas com igual destaque e confirmar a decisão da versão atual.
- **Motivo** — permitir decidir pelo celular sem procurar a tarefa nos painéis ou confundir autorização, aceite e integração.
- **Impacto** — [tarefa 48](Decisoes-Correio.md). A Central já está publicada; a mudança de destino das notificações e a validação das duas escolhas continuam pendentes. A DEC-005 continua vigente.

## DEC-008 · Estados reais no painel de acompanhamento

- **Data e estado** — 18/12/2026. Melhoria autorizada por Tales no Mac, em revisão independente.
- **Decisão** — contar como execução somente execução confirmada em andamento. Distinguir fila, revisão, evidência, integração, validação, encerramento, ajustes e bloqueio; manter tarefas concluídas e canceladas no histórico.
- **Motivo** — quatro tarefas apareciam como em andamento sem execução ativa. O parecer negativo da #48 não tinha recibo de aviso porque não dependia de decisão de Tales.
- **Impacto** — exibir o próximo passo e o responsável; reconhecer pareceres negativos estritamente vinculados à versão, sem conceder aprovação. Testes cujo escopo exclui integração aguardam encerramento. A Central #39 continua dedicada às decisões pendentes.

## DEC-009 · Retomada após a entrega

- **19/12/2026 · Em revisão** — [proposta #70](https://github.com/talesjacob-gif/RPG-mobile/pull/70), sem ativação.
- **Decisão técnica proposta** — reler os registros de cada entrega por evento e periodicamente. Registrar a tentativa antes de enviar. Repetir somente falhas confirmadas antes do início, até três tentativas por ação e versão.
- **Motivo** — uma resposta automática não chama o executor. O recibo de aviso só existe quando há uma ação de Tales.
- **Impacto** — preservar a reserva, exigir autorização específica para corrigir e bloquear envios incertos. [Limites e evidências](Continuidade-Correio.md).

## DEC-010 · Aceite delegado de entregas no GitHub CLI

- **Data e estado** — 19/12/2026, autorização explícita de Tales via chat Codex, [registrada na #18](https://github.com/talesjacob-gif/RPG-mobile/issues/18#issuecomment-7869454306): "Autorizar automaticamente todas as entregas revisadas e testadas, inclusive de outros projetos".
- **Decisão** — registrar automaticamente o aceite das entregas autorizadas em nome de Tales, após parecer independente favorável e check de testes bem-sucedido da versão exata. Não pedir novo aceite manual a cada entrega elegível.
- **Limites** — proposta inicial, ampliação do escopo, voto contrário/retirado na versão vigente, conflito, autoria divergente, falta de prova e escolha humana de ensaio ficam fora do aceite delegado. A integração continua verificada. Um voto contrário da versão anterior só deixa de impedir o novo aceite após nova versão revisada e testada. O job periódico exclui mudanças de regras ou arquivos protegidos; o agente no Mac confere individualmente o escopo já autorizado e registra o aceite pelo CLI. A implementação inicial será aceita pelo agente no Mac, mediante autorização explícita de Tales, somente após revisão e testes, antes de instalar o job.
- **Implementação** — [aceitar_entregas_mac.py](../../ferramentas/aceitar_entregas_mac.py) usa GitHub CLI autenticado como proprietário e registra o evento nativo APPROVED com hash e motivo. A configuração explícita de repositórios permite incluir os futuros projetos quando existirem. O Mac precisa estar disponível para o aceite delegado por CLI; a credencial pessoal permanece local. A retomada e a integração na nuvem continuam independentes do Mac após o aceite.

## DEC-011 · Aceite delegado pelo supervisor na nuvem

- **Data e estado** — 19/12/2026, autorizado por Tales e ativado pelo PR #81. A autorização permanente e a extensão à nuvem estão registradas na [tarefa #18](https://github.com/talesjacob-gif/RPG-mobile/issues/18#issuecomment-7869805236).
- **Decisão** — o supervisor usa o token do GitHub Actions e registra no próprio PR o aceite delegado, a versão exata, o parecer independente e a autorização de Tales. Reconfere a elegibilidade antes de integrar. O CLI pessoal permanece local para conferências protegidas e contingência.
- **Evidência real** — [PR #87](https://github.com/talesjacob-gif/RPG-mobile/pull/87) integrado por `github-actions[bot]` sem voto nativo de Tales, com [recibo delegado](https://github.com/talesjacob-gif/RPG-mobile/pull/87#issuecomment-7870366498) para `270d3004d5958afcaf8216e2a4620621ff7957ed`. O job periódico no Mac estava desativado.
- **Limites** — autorização inicial, alterações de escopo, escolha humana explícita, testes sem integração e arquivos protegidos continuam sujeitos à conferência individual. A regra exige configuração do supervisor próprio nos projetos futuros cadastrados. O Mac não é necessário para o aceite e integração de entregas elegíveis do Limiar.
- **Reversão** — Tales pode suspender o aceite na nuvem com um comentário próprio na tarefa #18 contendo apenas o marcador `<!-- limiar-aceite-nuvem:revogado -->` em uma linha. O agente local está desativado de forma persistente, com o arquivo de configuração preservado para contingência. Sua reativação depende da escolha de Tales e do Mac disponível.

## DEC-012 · Retomada supervisionada do Estúdio

- **Data e estado** — 19/12/2026, pedido #94 autorizado por Tales na #95, implementação parcial em revisão pendente.
- **Decisão** — preservar a reserva da #72 e os votos da #91. O acompanhamento complementar da #94 não é pré-requisito do Estúdio. A segunda frente pode avançar durante a implementação.
- **Motivo e impacto** — uma tentativa concluída pode ficar sem entrega. Conferir as evidências antes de repetir qualquer efeito. Manter uma única autoridade de execução até validar a migração e a reversão. Permanecem as restrições da DEC-011.

### #97 · 19/12/2026 · Via de manutenção protegida

Pedido aprovado por Tales na proposta #98. Ativação pendente. O publicador local exige ramo existente e a correção comum recusa arquivos protegidos. A manutenção deve ter publicação isolada, aprovação individual de alterações sensíveis e revisão independente da versão entregue. Permanecem os bloqueios comuns e a reserva da #72. A #97 não é pré-requisito de encerramento para a #72. Ver [procedimento de instalação](Continuidade-Correio.md#instalação-da-manutenção-97).

## DEC-013 · Recuperar eventos do Correio sem duplicar a execução

- **Data e estado** — 19/12/2026, escopo da #91 aprovado na #92. Implementação parcial em revisão.
- **Decisão** — usar o supervisor serializado para recuperar leituras e envios perdidos. Revalidar a aprovação nativa e manter a reserva única. Quando já houver reserva, exigir a retomada supervisionada vigente.
- **Motivo** — a execução 50512384373 da #72 encerrou sem entrega segundo a #91. O resultado técnico isolado não prova conclusão nem ausência de efeitos.
- **Impacto** — recibos por comentário e por tentativa, espera progressiva e bloqueio de envios incertos. A ativação completa depende de [manutenção protegida](Continuidade-Correio.md#leitura-periódica-e-retomada-da-72).

## DEC-014 · Continuidade da #97 por evento

- **Data e estado** — 19/12/2026. Pedido #105 autorizado na proposta #106. Em revisão, sem ativação.
- **Decisão** — reutilizar a fila da Central para conferir a #72 a cada evento relevante. Manter o agendamento para recuperação.
- **Motivo** — a condição exclusiva de horário atrasava a retomada mesmo com os requisitos cumpridos.
- **Impacto** — preservar a reserva, impedir envio duplicado e exigir revisão do Claude e voto pessoal de Tales para a manutenção. [Instalação e evidências](Continuidade-Correio.md#continuidade-da-97-por-evento--105).
