# Central do Estúdio Tales

A vitrine continua no Pages. A Central é outro serviço, de uso individual, com a mesma marca e um atalho para a vitrine. Nunca configure o Pages como servidor da Central. Este PR mantém a visibilidade e os endereços atuais. A configuração pública nova é opcional e fica desativada por padrão.

## Usar

Com Python 3.11 ou mais recente, na raiz de projetos, rode `python3 central/servidor.py --dados ../dados-estudio`. Abra http://127.0.0.1:3000 e toque em ↻. A consulta pública feita no navegador dura só a sessão e está sujeita à cota do GitHub. O servidor também aceita uma cópia de pedidos em `pedidos.json` produzida por `dados.sincronizar()` no diretório de dados. Sempre confira o horário da cópia, o link e a versão antes de decidir.

- **Hoje** reúne as issues abertas e propostas sem pedido aberto. **Projetos** associa PRs pelas linhas iniciais de Closes e Refs. As prévias vêm dos comentários da equipe. O último link pode ser de uma versão anterior ao último commit.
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

## Separação de projetos e prévias

1. Manter `projetos` público durante o piloto. Não clonar o histórico em outro repositório público. Criar, quando autorizado, um repositório **novo** `talesjacob-gif/estudio-play` com main inicializada, Pages na raiz de main e sem segredos do Estúdio. Só o fluxo que roda em projetos precisa de `ESTUDIO_PLAY_TOKEN` com escrita de conteúdo apenas em estudio-play. O destino nunca lê a fonte.
2. Revisar o projeto e a exportação. A pasta Godot pode conter recursos incluídos no PCK. Quem encontra o repositório pode baixar o jogo, scripts exportados, artes, sons e textos. Um endereço sem nome não restringe acesso. Evitar segredos em qualquer recurso. A lista de nomes não analisa o conteúdo semântico de JS e PCK. Para teste confidencial, usar hospedagem autenticada.
3. Executar **Prévia Web separada** manualmente em main, informando o SHA completo que já contém a exportação e a pasta, por exemplo `jogos/Acao/Dedo-de-Mago`. O padrão só verifica. O processo lê blobs da versão e nunca executa scripts do ramo indicado. Com autorização de publicação marcada, só envia os 15 arquivos permitidos e o marcador .nojekyll. A rota deriva do conteúdo. Só mostra o link no resumo do Actions depois de conferir os 15 arquivos via HTTPS. O diretor pode adicionar esse link à issue. Se o Pages atrasar, repetir a mesma versão reaproveita a pasta.
4. Validar links no Safari, áudio, gestos, carregamento e atualização. Retirar uma pasta não apaga o histórico e caches públicos. Planejar retenção e tamanho do Pages. Não usar este fluxo para jogos HTML legados ou materiais do editor.
5. Antes de mudar a visibilidade, migrar também a vitrine e os jogos publicados para uma origem pública com catálogo próprio. Substituir URLs fixas, busca do editor, imagens de issues e links antigos. Testar credenciais, acesso da equipe, franquia do Actions privado e exportação real de ponta a ponta. Obter autorização explícita para a mudança. Links anteriores podem parar de funcionar e cópias já públicas podem permanecer. A migração e o redirecionamento não são feitos por este PR.

## Verificação local

Rode `python3 central/testes/test_central.py`, `node central/testes/projetos.test.mjs` e `node ferramentas/estudio-personagens/validacao/motor.test.mjs`. Para testar sem enviar nada, rode `python3 central/publicar.py SHA jogos/Categoria/Nome ../saida-vazia`. Sirva só essa saída em localhost, em porta separada, e passe a URL com barra final para `node central/testes/jogar.cjs URL`. O teste móvel `node central/testes/celular.cjs` usa um servidor descartável na porta 3402 com a cópia dos pilotos #112 e #115 e os respectivos commits disponíveis localmente. Requer Playwright e Chromium. Não use o banco de trabalho nos testes.
