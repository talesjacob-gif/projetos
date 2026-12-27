# Sincronização entre o Mac e o GitHub

O GitHub guarda a versão oficial do Limiar. A pasta `~/Projetos/Limiar` no Mac (fora do iCloud, [DEC-003](Decisoes.md)) é onde se trabalha. Este procedimento garante que nada aprovado fique só no Mac.

## Procedimento obrigatório ao fim de cada sessão

Quem trabalhou no Mac (pessoa ou IA) faz estes passos antes de encerrar:

1. **Verificar.** No Terminal, dentro da pasta do projeto:
   `bash ferramentas/verificar-sincronizacao.sh`
   O script só lê. Não altera, não publica e não apaga nada.
2. **Resolver cada aviso ⚠️:**
   - **Arquivo novo ou alterado que é trabalho do projeto** (documento, plano, decisão, relatório, código, arte) — salve numa versão (commit) na sua cópia de trabalho (branch) e publique a branch no GitHub (push).
   - **Arquivo pessoal, temporário ou cache** — acrescente ao `.gitignore`, numa mudança revisada.
   - **Possível credencial** — não publique. Retire a chave do arquivo e avise o Tales.
   - **Branch só no Mac** — publique no GitHub. Se já estiver dentro da principal, o Tales decide se apaga.
3. **Seguir a ordem de revisão.** Só entra na versão principal (`main`) o que foi aprovado pelo revisor independente e autorizado pelo Tales. Mudança ainda sem revisão fica publicada na sua branch, com pedido de revisão no [Correio das IAs](https://github.com/talesjacob-gif/RPG-mobile/issues/1).
4. **Depois de juntar à principal,** rode o script de novo. O resultado esperado é **"Tudo sincronizado"**.
5. **Registrar** na [entrada de trabalho](Entrada.md): o resultado do script, a versão publicada (hash) e as pendências que ficaram.

Se o resultado tiver pendências que não puderem ser resolvidas na sessão, registre cada uma na entrada de trabalho com o motivo. A sessão não termina com trabalho aprovado fora do GitHub.

## O que fica fora do GitHub, de propósito

Está na lista do [`.gitignore`](../../.gitignore):

- ajustes pessoais do Obsidian (`.obsidian/`) e a lixeira dele (`.trash/`);
- arquivos do sistema do Mac (`.DS_Store`);
- credenciais e chaves (`.env`, `*.pem`, `*.key`, `*.p12`);
- temporários e caches;
- a pasta do executor do GitHub no Mac, caso seja instalada dentro do projeto;
- a exportação histórica `RETOMADA-RPG-Mobile.md`, guardada só na raiz do Mac.

## Sessões na nuvem

Claude e ChatGPT nas execuções do Correio rodam na nuvem e não veem o Mac. Ele confere só o lado do GitHub: branches não juntadas, pedidos de revisão parados e se o que foi aprovado já está na principal. A verificação da pasta local é sempre feita no Mac.
