# Central do Estúdio Tales

A [vitrine](https://talesjacob-gif.github.io/estudio-play/) e os jogos são públicos. A Central é um serviço individual e precisa de uma origem separada. Nunca sirva a raiz deste repositório no Pages.

## Usar

Com Python 3.11 ou mais recente e GitHub CLI autenticado, rode `python3 central/servidor.py --dados ../dados-estudio --github-cli` na raiz de projetos. Abra http://127.0.0.1:3000 e toque em ↻. Em instalação permanente prefira a credencial de leitura dedicada `ESTUDIO_GITHUB` sem a opção `--github-cli`. As credenciais ficam no servidor. Sem acesso autenticado, use uma cópia privada de `pedidos.json` no diretório de dados. A consulta direta pelo navegador só funciona enquanto a origem é pública.

- **Hoje** reúne as issues abertas e propostas sem pedido aberto. **Projetos** associa PRs pelas linhas iniciais de Closes e Refs. Em **Hoje → Testar agora**, toque em **Jogar** para abrir a última versão conferida. Na ficha do projeto, **Jogar prévia** e **Copiar link** usam o mesmo endereço. A versão indicada é a da exportação, que pode ser anterior ao último commit.
- **Equipe** guarda rascunhos por projeto e canal. Compartilhar prepara o texto, os links e as decisões para um app escolhido no aparelho. Reunião é uma pauta manual. Decisões são o registro interno do diretor, sem aprovação, envio de trabalho ou merge automático.
- **Oficina** lê o catálogo de ferramentas em `central/ferramentas.json`. No editor aberto pela Central, toque no nome do personagem e em **Guardar versão na Central**. A Oficina reabre versões sem substituir as anteriores. Salvar continua baixando o arquivo. A busca geral do editor consulta a versão principal pelo servidor da Central. A revisão integrada lê projetos da pasta personagens do editor em PRs abertos da cópia do servidor.
- **Arte** compara as rodadas e prepara comandos. Confira na issue a rodada mais recente antes de colar. Texto adicional com número pede uma alteração paga. O simples número escolhe sem gerar. O custo indicado é qualitativo. **Financeiro** registra lançamentos manuais em reais, separados por projeto ou gerais.
- A API do servidor nunca executa código retornado pelos modelos. Todo modelo pode errar. Somente uma alteração revista no GitHub modifica um jogo.

## Dados privados e integrações opcionais

Um usuário por servidor. SQLite, cache e cópias de segurança devem ficar fora de qualquer repositório e de qualquer raiz pública. Use diretório exclusivo com acesso só do operador. O banco local não oferece criptografia própria. Em nuvem use disco protegido e backup. O servidor de desenvolvimento escuta em loopback. O modo de prévia é exclusivo do portal autenticado do Codex Cloud. A conta do portal protege o acesso, sem login próprio do aplicativo. O ambiente pode expirar. Para produção, instalar em origem separada dos jogos com HTTPS, autenticação obrigatória na entrada e armazenamento persistente. Não expor diretamente a porta nem reutilizar a sessão em uma origem que sirva jogos ou código de PR.

Variáveis de ambiente opcionais, sempre no serviço e nunca no código ou navegador:

- `ESTUDIO_GITHUB` permite sincronizar no servidor com token restrito a projetos, para ler conteúdo, issues e PRs. ↻ substitui a cópia apenas depois de uma consulta completa. O modo local com GitHub CLI também suporta a leitura autenticada.
- `ESTUDIO_ARTE` é opcional e distinto. Com o token de leitura configurado, permite confirmar um comentário de arte. Restringir a escrita a issues de projetos. A conta precisa ser autorizada pela automação de arte. A geração usa os créditos do segredo que já está no GitHub. A confirmação publica o texto na issue. Se houver falha de rede, confira o histórico antes de repetir.
- `ESTUDIO_MODELO_CLAUDE` e `ESTUDIO_CHAVE_CLAUDE` habilitam a API de mensagens da Anthropic. `ESTUDIO_MODELO_CODEX` e `ESTUDIO_CHAVE_CODEX` habilitam um modelo compatível com a API Responses da OpenAI. Cada envio pede confirmação e indica o modelo. Inclui até 12 mensagens anteriores do canal, o número do projeto e até oito decisões. Não importa sessões, assinaturas, acesso ao código ou agentes dos apps. Muse continua manual até validar a integração. Não há custo de modelo em modo rascunho.

## Publicação no Estúdio Play

O [fluxo de envio](https://github.com/talesjacob-gif/projetos/actions/workflows/play.yml) roda a partir de main. A origem privada envia apenas a vitrine e os pacotes para a ramificação `gh-pages` de `estudio-play`. Nenhuma credencial do Estúdio fica no Play. O servidor da Central pode estar desligado durante a publicação.

- Para a vitrine, valem as [regras de publicação](../VITRINE.md).
- Para uma prévia, o PR precisa estar aberto, fora de rascunho, com base main, no próprio repositório e com `Closes #número` na primeira linha. A pasta deve ter o nome da issue aberta. A automação exige um aviso do Godot pelo GitHub Actions com o número do PR e o SHA atual do PR. Ajustes depois da exportação podem exigir gerar novamente.
- A automação lê 15 arquivos pelo Git, preserva pastas de prévias anteriores e interrompe novos envios acima de 950 MB no site. Só anuncia o link na issue depois de verificar os arquivos por HTTPS. A Central lê as confirmações do bot, mantendo compatibilidade com o [catálogo anterior](https://github.com/talesjacob-gif/estudio-play/blob/main/previas.json). As novas associações de issue e PR ficam em projetos.
- Os jogos de teste são públicos. Qualquer pessoa pode baixar o JavaScript, os recursos e scripts exportados no PCK. Para um teste confidencial, use hospedagem autenticada. Não coloque segredos em nenhum arquivo de jogo.
- O fluxo `previa-web.yml` continua disponível para validar um pacote sem publicar.

## Mudança de visibilidade

1. Em projetos, configure o segredo do Actions `ESTUDIO_PLAY` com token de acesso específico limitado a `talesjacob-gif/estudio-play`, permissão Contents de leitura e escrita. Não conceda acesso à origem. Programe a renovação antes do vencimento. Restrinja a edição de workflows a pessoas de confiança.
2. Execute **Enviar jogos ao Estúdio Play** em main. Confira que a etapa de publicação rodou. Sem segredo e com a origem pública, o fluxo apenas simula. Confira a [verificação HTTPS](https://github.com/talesjacob-gif/estudio-play/actions/workflows/conferir.yml), a vitrine, a instalação no iPhone e a sincronização autenticada. Confira o acesso da equipe e os minutos disponíveis do Actions para repositórios privados.
3. No Pages de projetos selecione somente `links-publicos` na raiz ou desative o site antigo. A ramificação contém redirecionamentos da vitrine e dos 14 jogos migrados. Em planos sem Pages privado esses atalhos podem sair do ar. Atualize favoritos e atalhos para o Play. Guarde os rascunhos locais do editor antes de trocar de endereço.
4. Mude projetos para privado. Confirme que a raiz de main não é servida, que a consulta anônima não lê arquivos nem issues e que a Central autenticada continua atualizando. Teste a próxima entrega autorizada e confira o link na issue. Após a transição desative a sincronização antiga no Play. Em caso de falha, preserve a visibilidade privada e repita o envio após corrigir o acesso.

A visibilidade do GitHub não migra o banco da Central. Guarde dados, cópias e endereços privados fora dos repositórios. A instalação permanente é tratada separadamente na [issue 135](https://github.com/talesjacob-gif/projetos/issues/135).

## Verificação local

Rode `python3 -m unittest discover -s central/testes`, `node central/testes/projetos.test.mjs` e `node ferramentas/estudio-personagens/validacao/motor.test.mjs`. Para testar sem enviar nada, rode `python3 central/publicar.py SHA jogos/Categoria/Nome ../saida-vazia`. Sirva só essa saída em localhost, em porta separada, e passe a URL com barra final para `node central/testes/jogar.cjs URL`. Para validar a vitrine, rode `python3 central/vitrine.py ../site-vazio` e `node central/testes/vitrine.cjs URL` com apenas esse destino servido. O teste móvel `node central/testes/celular.cjs` usa um servidor descartável na porta 3402 com a cópia dos pilotos #112 e #115, o catálogo confirmado na chave `previas` de `pedidos.json` e os respectivos commits disponíveis localmente. Requer Playwright e Chromium. Não use o banco de trabalho nos testes.

## Laboratório de Avatares 3D

Em **Oficina → Laboratório de Avatares 3D**, toque para abrir o Pasqualin. Em **Personagens**, use **Editar** para abrir o editor de fichas e retratos. Salve a versão no navegador e exporte a ficha para transferir a outro aparelho. Para escolher uma pose, abra um dos dois visores 3D e toque em **Editar pose**. No catálogo, deslize para ver as fichas ou toque em **Acervo** para buscar por projeto e tipo. Quando a instalação não contém o catálogo, o atalho aponta para a revisão pública indicada em [ferramentas.json](ferramentas.json). Atualize esse endereço após conferir uma nova revisão pública. O servidor lê [o mesmo catálogo do aplicativo](../aplicativos/Laboratorio-de-Avatares-3D/catalogo.json) a cada carregamento do painel e serve o Laboratório em `/laboratorio/`. A instalação precisa incluir essa pasta do aplicativo. A Central continua funcionando sem a pasta. O Laboratório não consulta o banco de dados privado.
