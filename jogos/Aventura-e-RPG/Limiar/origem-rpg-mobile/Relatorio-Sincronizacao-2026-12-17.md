# Relatório de sincronização · 17 de dezembro de 2026

- **Autor** — Claude, sessão na nuvem pedida pelo Tales.
- **Revisor previsto** — ChatGPT no Mac.
- **Cópia de trabalho (branch)** — `ops/sincronizacao-mac-github`, a partir da principal `16273d6`.
- **Limite** — esta sessão vê o GitHub, mas não vê o Mac. A parte local precisa ser feita no Mac com o script abaixo.

## Lado do GitHub — verificado

| Item | Resultado |
| --- | --- |
| Versão principal (`main`) | `16273d6` · encerramento da Etapa 0 |
| Arquivos na principal | 19: instruções, README, plano, decisões, entrada, revisão da E0-001, índice e pastas reservadas |
| `.gitignore` | Protege ajustes do Obsidian, arquivos do Mac, credenciais, temporários e a exportação histórica |
| Credenciais na principal | Nenhuma chave ou senha reconhecível |
| `docs/e0-001-links-obsidian` | Já está toda dentro da principal. Pode ser apagada se o Tales quiser |
| `docs/e1-001-publico-e-jogos` | **Fora da principal.** Pesquisa da E1-001 (1 versão, `4a6e124`). Revisão do Claude ainda não pedida no Correio |
| `ops/avisos-correio-revisao` | **Fora da principal.** Executor de avisos do Correio (1 versão, `bd36d66`). Em teste |
| `docs/e0-001-registro-revisao` | Citada na entrada E0-001, mas **não existe no GitHub**. Se ainda existir no Mac, o script vai mostrar |

## Lado do Mac — a fazer no Mac

Rodar `bash ferramentas/verificar-sincronizacao.sh` em `~/Projetos/Limiar` (pasta oficial desde a DEC-003; este relatório foi feito antes, em `~/Documents/Limiar`). O script mostra:

1. se a principal do Mac é igual à do GitHub;
2. branches só no Mac ou com versões não publicadas, e alterações guardadas à parte;
3. arquivos alterados e não salvos numa versão;
4. arquivos novos fora do Git;
5. arquivos ignorados, separando os esperados dos que parecem documento ou código;
6. possíveis credenciais (sem mostrar o conteúdo);
7. sinal de cópia da pasta Documentos pelo iCloud.

O script foi testado numa cópia do projeto com uma alteração, dois arquivos novos e uma chave falsa. Acusou os três problemas e terminou com o código 1 (pendências).

## Mudanças desta branch

- `ferramentas/verificar-sincronizacao.sh` — o script de verificação, somente leitura.
- [Sincronização](Sincronizacao.md) — procedimento obrigatório ao fim de cada sessão.
- `AGENTS.md` — uma linha que torna o procedimento obrigatório.
- `.gitignore` — acrescenta certificados (`*.p12`, `*.mobileprovision`), ajustes locais do Claude e a pasta do executor do GitHub.
- `docs/Indice.md` — link para o procedimento.

A entrada de trabalho (`Entrada.md`) não foi alterada para não conflitar com a branch da E1-001, que mexe no mesmo arquivo. O registro entra lá quando as duas forem juntadas.
