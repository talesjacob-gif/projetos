# Podcast de Notícias

Guia de produção do pedido da [issue 132](https://github.com/talesjacob-gif/projetos/issues/132). Ainda não há episódio produzido. A ficha da issue manda: se algo aqui for diferente dela, vale a ficha.

- **Regra da ficha:** já aprovada pelo Tales.
- **Proposta:** sugestão para completar a ficha. Só vira regra quando o Tales aprovar na issue.

## O que ler antes de produzir

Este projeto é um aplicativo, não um jogo, e não tem versão web. Leia:

1. A issue 132 inteira, com os comentários.
2. [AGENTS.md](../../AGENTS.md) e o [processo de aplicativos](../../biblioteca/PROCESSO-APLICATIVOS.md).
3. [Identidade visual](../../biblioteca/IDENTIDADE.md), só se houver capa ou tela.

Não se aplicam: Godot, Blender, controles de jogo e publicação no site.

## Decisões que são do Tales

| Decisão | Situação | Sugestão para o teste |
| --- | --- | --- |
| Quem produz | Em aberto | Codex, pelo aplicativo |
| Onde postar | Em aberto | Link não listado |
| Duração | Em aberto | 3 a 5 minutos, com 4 ou 5 notícias |
| Frequência | Em aberto | Um episódio só, depois decidir |
| Voz | Em aberto | Ouvir 2 ou 3 vozes com o [texto de teste](#texto-para-comparar-vozes) |
| Vinheta e sinal entre editorias | Em aberto | Primeiro teste sem eles |

A busca, a síntese e o roteiro dependem de quem produz e da duração. A narração depende da voz. A postagem depende do local.

## Fonte citada

**Regra da ficha:** toda notícia tem fonte citada no roteiro e na descrição do episódio. Fato sem fonte não entra. Não copiar texto de portal.

**Proposta de como conferir:**

- Cada notícia registra veículo, título, link, data da publicação e data da consulta.
- Abrir a página original. Resultado de busca ou resumo de outra IA não serve como fonte.
- Conferir na página cada número, nome, cargo, data e fala. O que não estiver lá sai do roteiro.
- Política, saúde, polícia, morte e acusação pedem duas fontes independentes. Dois portais que repetem a mesma agência contam como uma.
- Acusação não vira fato: dizer quem acusa, a situação do caso e a resposta do acusado, quando houver.
- Se as fontes discordarem, dizer isso no episódio ou deixar a notícia de fora.
- Escrever com palavras próprias, sem opinião nem adjetivo que tome partido.

## Aprovações

**Regra da ficha:** nada é narrado nem postado sem o Tales aprovar o roteiro, e ele também aprova o áudio.

**Proposta de como registrar:**

1. O roteiro vai para a issue com um número de versão. O Tales comenta `Roteiro 1 aprovado`.
2. Só então o texto é narrado, sem mudar nenhuma palavra.
3. O áudio recebe um número. O Tales ouve e comenta `Áudio 1 aprovado`.
4. Só então o episódio é postado, e o link vai para a issue.

Mudou o texto depois da aprovação? O roteiro ganha outro número e volta para o passo 1. Silêncio, reação ou caixa marcada na ficha não valem como aprovação do episódio.

## Modelo do roteiro

```text
Episódio de teste, roteiro 1
Data das notícias:
Duração estimada:

ABERTURA
[nome do podcast, data e aviso de IA]

NOTÍCIA 1, editoria:
Texto para narrar, com o nome do veículo dito na fala:
Fontes (veículo, título, link, publicada em, consultada em):
Conferido na página original (números, nomes, datas, falas):

FECHAMENTO
[onde encontrar as fontes]

DESCRIÇÃO DO EPISÓDIO
[título, resumo, uma linha de fonte por notícia e aviso de IA]
```

**Proposta de aviso de IA, na abertura e na descrição:** "Este episódio foi pesquisado, resumido e narrado com inteligência artificial. O roteiro foi aprovado por uma pessoa antes da narração."

## Texto para comparar vozes

O texto é inventado só para testar a voz. Use o mesmo texto e os mesmos ajustes em todas.

> Bom dia. Hoje é terça-feira, 3 de março. Este é um texto de teste, sem notícia real. Na economia, um índice fictício subiu 2,7 por cento e chegou a 1.248 pontos. No futebol, o time da casa venceu por 3 a 1, com dois gols no segundo tempo. E atenção ao horário: a reunião começa às 14h30, em Brasília. As fontes estão na descrição.

Conferir: números e horas corretos, sotaque, pausas, finais de palavra e naturalidade.

## Conferência antes de entregar

Marcar **passou**, **falhou** ou **pendente**, com a prova. Item sem prova fica pendente.

| Reprova se | Origem |
| --- | --- |
| Alguma notícia está sem fonte citada no roteiro ou na descrição | Ficha |
| Há fato inventado ou distorcido | Ficha |
| O roteiro foi narrado ou postado sem aprovação do Tales | Ficha |
| A voz corta, atropela ou come palavras | Ficha |
| O áudio foi postado sem aprovação do Tales | Fluxo da ficha |
| O áudio diz algo diferente do roteiro aprovado | Proposta |
| Falta o aviso de IA | Proposta |

## Erro descoberto depois de postar

**Proposta:**

1. Quem descobrir avisa na issue, com o trecho e a fonte certa.
2. Erro de fato: tirar o episódio do ar assim que for possível e avisar o Tales.
3. Corrigir o roteiro e repetir as duas aprovações.
4. Postar de novo com uma nota de correção na descrição, dizendo o que mudou.
5. Se o erro puder prejudicar alguém, abrir também o episódio seguinte com a correção.

## Quando discutir a publicação automática

**Regra da ficha:** só com decisão nova do Tales, depois que a síntese provar que acerta.

**Proposta de medida:** 10 episódios seguidos sem erro de fato, contando os erros achados na revisão do roteiro e depois de postar. Um erro zera a contagem. Chegar a 10 permite discutir o assunto, mas não liga nada sozinho.

## Chave, custo e direitos

- **Regra da ficha:** a chave do ElevenLabs nunca vai para a issue, o repositório, o registro ou uma captura de tela. O repositório é público.
- **Regra da ficha:** declarar o custo de cada episódio. Anotar plano, caracteres narrados, créditos gastos, inclusive nas tentativas, e valor.
- **Pendente antes de narrar:** conferir no site oficial do ElevenLabs o preço atual, se o plano permite publicar e se exige crédito ao serviço.
- **Pendente antes de postar:** conferir as regras do local escolhido sobre conteúdo e voz de IA.
- Usar só voz permitida pelo serviço. Não imitar pessoa real sem autorização dela.
- Vinheta e sinais só com licença de uso anotada.

## Cuidados com a automação deste repositório

A automação foi feita para jogos. Até ser adaptada:

- O Claude chamado pela issue recebe instruções de jogo, não recebe a chave do ElevenLabs e não teve acesso à internet na rodada de 27/12/2026. Por isso, não consegue buscar notícias nem narrar por esse caminho.
- Um aviso de que "ainda não há jogo" não indica defeito neste projeto.
- O merge de um pull request com `Closes #132` fecha a issue. Fazer só depois de o episódio estar postado, com o link nos comentários.
