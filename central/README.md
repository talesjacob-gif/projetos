# Central do Estúdio Tales

A [vitrine](https://talesjacob-gif.github.io/projetos/) e os jogos são públicos. A Central é um serviço individual e precisa de uma origem separada. Guarde os dados da Central privada fora do repositório público.

## Usar

Com Python 3.11 ou mais recente e GitHub CLI autenticado, rode `python3 central/servidor.py --dados ../dados-estudio --github-cli` na raiz de projetos. Abra http://127.0.0.1:3000 e toque em ↻. Em instalação permanente prefira a credencial de leitura dedicada `ESTUDIO_GITHUB` sem a opção `--github-cli`. As credenciais ficam no servidor. Sem acesso autenticado, use uma cópia privada de `pedidos.json` no diretório de dados. A consulta direta pelo navegador só funciona enquanto a origem é pública.

- **Hoje** reúne as versões em teste, as issues abertas e propostas sem pedido aberto. **Projetos** associa PRs pelas linhas iniciais de Closes e Refs e separa:
  - **Em teste:** jogos e aplicativos dos PRs abertos, inclusive em rascunho, sem precisar de merge. A cada ↻ vale o último commit. Usa a prévia do Pages quando ela é dessa mesma versão. Senão, abre pelo RawGitHack, que pode mostrar um aviso antes: toque em **Open the page**. Protótipos que já estão em main também ficam aqui.
  - **Prontos:** o que está em main sem `PROTOTIPO.md`.
  - **Ainda não dá para abrir:** PR de projeto sem versão para abrir, com o motivo.
- Em **Em teste**, toque em **Jogar** ou **Abrir**. Na ficha do projeto, **Jogar prévia** e **Copiar link** usam o mesmo endereço. A versão indicada é a da exportação, que pode ser anterior ao último commit.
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

## Publicação em projetos

O Pages usa a raiz da branch `main` de `projetos`. Os jogos publicados continuam em `jogos/` e as prévias em `testes/<código>/`. Os catálogos `catalogo.json` e `previas.json` ficam junto da vitrine. A Central usa esses dois índices e as issues e PRs do GitHub.

- O [fluxo de distribuição](../.github/workflows/play.yml) roda após cada exportação bem-sucedida do Godot ou mudança de jogos na main. Também pode ser executado manualmente em main. Usa o token temporário do próprio repositório.
- A [vitrine](../VITRINE.md) usa as fichas aprovadas. As prévias exigem PR aberto da mesma origem para main, fora de rascunho, com `Closes #número` na primeira linha, título da issue igual ao nome da pasta, sem contar espaços, hífens e acentos, e aviso do bot para a revisão atual. A issue pode estar fechada, como na revisão de um jogo já publicado.
- Cada prévia copia 15 arquivos de execução a partir de objetos Git. Os arquivos antigos permanecem intactos. Acima de 950 MB, a geração para e pede revisão da retenção. Qualquer visitante pode baixar os recursos de uma prévia, inclusive o PCK.
- Se a revisão mudar durante a geração, repita o fluxo em main. A publicação preserva as branches de trabalho. O histórico de mensagens e links do Godot nas issues continua disponível.
- [Conferir links](../.github/workflows/conferir-links.yml) confere conteúdo, MIME do WebAssembly e endereços de pastas. A opção de legado também compara os caminhos do antigo Estúdio Play. Conserve o site antigo enquanto houver endereços distribuídos que dependam dele.

O `_config.yml` do Pages mantém o Laboratório de Avatares 3D fora do site de jogos. Os arquivos editáveis permanecem no Git. A Central e os links da revisão no GitHub continuam usando os originais.

Nesta fase, o repositório público utiliza executores padrão gratuitos. Antes de mudar a visibilidade ou a hospedagem, reavalie custos e migre os endereços existentes. A exportação isolada de `central/vitrine.py` continua disponível para uma futura distribuição separada.

## Verificação local

Rode `python3 -m unittest discover -s central/testes`, `node central/testes/projetos.test.mjs` e `node ferramentas/estudio-personagens/validacao/motor.test.mjs`. Para testar sem enviar nada, rode `python3 central/publicar.py SHA jogos/Categoria/Nome ../saida-vazia`. Sirva só essa saída em localhost, em porta separada, e passe a URL com barra final para `node central/testes/jogar.cjs URL`. Para validar a vitrine, rode `python3 central/vitrine.py ../site-vazio` e `node central/testes/vitrine.cjs URL` com apenas esse destino servido. O teste móvel `node central/testes/celular.cjs` usa um servidor descartável na porta 3402 com a cópia dos pilotos #112 e #115, o catálogo confirmado na chave `previas` de `pedidos.json` e os respectivos commits disponíveis localmente. Requer Playwright e Chromium. Não use o banco de trabalho nos testes.

## Laboratório de Avatares 3D

Em **Oficina → Laboratório de Avatares 3D**, toque para abrir o Pasqualin. Em **Personagens**, use **Editar** para abrir o editor de fichas e retratos. Salve a versão no navegador e exporte a ficha para transferir a outro aparelho. Para escolher uma pose, abra um dos dois visores 3D e toque em **Editar pose**. No catálogo, deslize para ver as fichas ou toque em **Acervo** para buscar por projeto e tipo. Quando a instalação não contém o catálogo, o atalho aponta para a revisão pública indicada em [ferramentas.json](ferramentas.json). Atualize esse endereço após conferir uma nova revisão pública. O servidor lê [o mesmo catálogo do aplicativo](../aplicativos/Laboratorio-de-Avatares-3D/catalogo.json) a cada carregamento do painel e serve o Laboratório em `/laboratorio/`. A instalação precisa incluir essa pasta do aplicativo. A Central continua funcionando sem a pasta. O Laboratório não consulta o banco de dados privado.
