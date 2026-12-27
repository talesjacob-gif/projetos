# Central do Estúdio Tales

A vitrine continua no Pages. A Central é outro serviço, de uso individual, com a mesma marca e um atalho para a vitrine. Nunca configure o Pages como servidor da Central. O repositório continua público, e os endereços da vitrine e dos jogos não mudaram. O Estúdio Play hospeda as versões públicas de teste.

## Usar

Com Python 3.11 ou mais recente, na raiz de projetos, rode `python3 central/servidor.py --dados ../dados-estudio`. Abra http://127.0.0.1:3000 e toque em ↻. A consulta pública feita no navegador dura só a sessão e está sujeita à cota do GitHub. O servidor também aceita uma cópia de pedidos em `pedidos.json` produzida por `dados.sincronizar()` no diretório de dados. Sempre confira o horário da cópia, o link e a versão antes de decidir.

- **Hoje** reúne as issues abertas e propostas sem pedido aberto. **Projetos** associa PRs pelas linhas iniciais de Closes e Refs. Em **Hoje → Testar agora**, toque em **Jogar** para abrir a última versão conferida. Na ficha do projeto, **Jogar prévia** e **Copiar link** usam o mesmo endereço. A versão indicada é a da exportação, que pode ser anterior ao último commit.
- **Equipe** guarda rascunhos por projeto e canal. Compartilhar prepara o texto, os links e as decisões para um app escolhido no aparelho. Reunião é uma pauta manual. Decisões são o registro interno do diretor, sem aprovação, envio de trabalho ou merge automático.
- **Oficina** lê o catálogo de ferramentas em `central/ferramentas.json`. No editor aberto pela Central, toque no nome do personagem e em **Guardar versão na Central**. A Oficina reabre versões sem substituir as anteriores. Salvar continua baixando o arquivo. A busca geral do editor ainda usa o GitHub público. A revisão integrada lê projetos da pasta personagens do editor em PRs abertos da cópia do servidor.
- **Arte** compara as rodadas e prepara comandos. Confira na issue a rodada mais recente antes de colar. Texto adicional com número pede uma alteração paga. O simples número escolhe sem gerar. O custo indicado é qualitativo. **Financeiro** registra lançamentos manuais em reais, separados por projeto ou gerais.
- A API do servidor nunca executa código retornado pelos modelos. Todo modelo pode errar. Somente uma alteração revista no GitHub modifica um jogo.

## Dados privados e integrações opcionais

Um usuário por servidor. SQLite, cache e cópias de segurança devem ficar fora de qualquer repositório e de qualquer raiz pública. Use diretório exclusivo com acesso só do operador. O banco local não oferece criptografia própria. Em nuvem use disco protegido e backup. O servidor de desenvolvimento escuta em loopback. O modo de prévia é exclusivo do portal autenticado do Codex Cloud. A conta do portal protege o acesso, sem login próprio do aplicativo. O ambiente pode expirar. Para produção, instalar em origem separada dos jogos com HTTPS, autenticação obrigatória na entrada e armazenamento persistente. Não expor diretamente a porta nem reutilizar a sessão em uma origem que sirva jogos ou código de PR.

Variáveis de ambiente opcionais, sempre no serviço e nunca no código ou navegador:

- `ESTUDIO_GITHUB` permite sincronizar no servidor com token restrito a projetos, para ler conteúdo, issues e PRs. ↻ substitui a cópia apenas depois de uma consulta completa. Depois da migração esta integração é necessária para os dados privados.
- `ESTUDIO_ARTE` é opcional e distinto. Com o token de leitura configurado, permite confirmar um comentário de arte. Restringir a escrita a issues de projetos. A conta precisa ser autorizada pela automação de arte. A geração usa os créditos do segredo que já está no GitHub. A confirmação publica o texto na issue. Se houver falha de rede, confira o histórico antes de repetir.
- `ESTUDIO_MODELO_CLAUDE` e `ESTUDIO_CHAVE_CLAUDE` habilitam a API de mensagens da Anthropic. `ESTUDIO_MODELO_CODEX` e `ESTUDIO_CHAVE_CODEX` habilitam um modelo compatível com a API Responses da OpenAI. Cada envio pede confirmação e indica o modelo. Inclui até 12 mensagens anteriores do canal, o número do projeto e até oito decisões. Não importa sessões, assinaturas, acesso ao código ou agentes dos apps. Muse continua manual até validar a integração. Não há custo de modelo em modo rascunho.

## Prévias no Estúdio Play

O [fluxo do Estúdio Play](https://github.com/talesjacob-gif/estudio-play/actions/workflows/previas.yml) consulta as entregas públicas de projetos a cada 20 minutos. O GitHub pode atrasar as execuções. Para antecipar, abra o fluxo e escolha **Run workflow** em **main**. A Central lê o [catálogo confirmado](https://github.com/talesjacob-gif/estudio-play/blob/main/previas.json) ao abrir e ao tocar em ↻. O botão atualiza a consulta, sem disparar a publicação. Atualize para receber projetos e PRs abertos depois da cópia.

- Um PR aberto, do próprio repositório e fora de rascunho, precisa começar com `Closes #número`. A pasta deve ter o nome da issue aberta. Só vale a última exportação anunciada pelo GitHub Actions na issue com SHA completo do PR. PRs do editor e links de usuários não acionam a publicação.
- O Estúdio Play copia os 15 arquivos Web permitidos para uma pasta por conteúdo em `gh-pages`. O índice em `main` só muda após a conferência dos arquivos por HTTPS. A Central confere o número do PR e monta o endereço a partir do código da pasta. O link do histórico continua disponível enquanto uma nova versão aguarda validação. Quando o catálogo falha, a Central usa a última consulta da sessão, a chave opcional `previas` da cópia de pedidos ou o link da equipe.
- O fluxo **Conferir exportação Web sem publicar** em projetos é opcional e apenas verifica o pacote. A publicação automática em estudio-play independe desse fluxo e não requer token pessoal. A vitrine continua com seu próprio processo de publicação.
- Os testes são públicos. Quem encontra o repositório pode baixar o jogo, scripts exportados, artes, sons e textos incluídos no PCK. Não inclua segredos nos recursos. Para teste confidencial, use hospedagem autenticada. Antes de retirar versões, confira o tamanho do Pages e os links antigos. Cópias podem permanecer no histórico e em caches.

## Antes de mudar a visibilidade

A automação atual depende de projetos público e interrompe a sincronização se perder acesso. Antes de tornar a origem privada, preparar um processo de envio autorizado a partir do repositório privado. Migrar também a vitrine e os jogos publicados, substituir URLs fixas, busca do editor, imagens de issues e links antigos. Testar acesso da equipe, custos do Actions, exportação completa e instalação no iPhone. A alteração de visibilidade requer uma decisão separada do Tales.

## Verificação local

Rode `python3 central/testes/test_central.py`, `node central/testes/projetos.test.mjs` e `node ferramentas/estudio-personagens/validacao/motor.test.mjs`. Para testar sem enviar nada, rode `python3 central/publicar.py SHA jogos/Categoria/Nome ../saida-vazia`. Sirva só essa saída em localhost, em porta separada, e passe a URL com barra final para `node central/testes/jogar.cjs URL`. O teste móvel `node central/testes/celular.cjs` usa um servidor descartável na porta 3402 com a cópia dos pilotos #112 e #115, o catálogo confirmado na chave `previas` de `pedidos.json` e os respectivos commits disponíveis localmente. Requer Playwright e Chromium. Não use o banco de trabalho nos testes.
