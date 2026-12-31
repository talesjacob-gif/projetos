# Qualidade mensurável para jogos do Estúdio

Este guia complementa o [MANUAL](MANUAL.md), o [APPLE-DEVELOPER](APPLE-DEVELOPER.md) e os [guias de produção](guias/LEIA-ME.md). O objetivo é definir como verificar qualidade com evidência real, sem inventar resultado e sem transformar revisão de código em prova de diversão.

Preencher cada item como: **passou**, **falhou**, **pendente** ou **não se aplica** (com motivo). Sem prova, o item fica pendente.

Falha crítica (perda de dados, cobrança errada, exposição indevida) ou alta (impede o uso ou contraria as três palavras ou o Reprova se) bloqueia a entrega. Falha média só avança com impacto, responsável e data de reavaliação registrados.

| Item | Passa quando | Prova mínima |
|---|---|---|
| Primeira partida | Quem nunca viu o jogo entende o objetivo e começa sem explicação externa. | Relato curto de quem jogou e ponto onde entendeu o objetivo. |
| Leitura da ação | O jogador identifica a peça, o destino e o sinal de conclusão. Consegue retomar depois de uma primeira tentativa sem efeito. | Primeira ação sem instrução, tentativa seguinte e relato do que a pessoa esperava. |
| Controle por gesto | Com a mesma trajetória e duração, variar a frequência dos eventos preserva o resultado e respeita a tolerância definida para a ação. | [Repetição do gesto](guias/03-jogabilidade-e-controles.md#repetir-um-gesto) com cadências, distância residual e resultado registrados. |
| Limites e assistência | O jogo distingue aproximação, bloqueio e acerto, inclusive sem som. Uma ajuda respeita todas as condições da jogada e deixa o jogador voltar atrás. | Tentativas logo dentro e fora do limite, uma bloqueada e uma interrompida. Conferir que só a válida conclui a ação. |
| Resposta de ação | Cada ação importante tem reação visível imediata e, com som ligado, audível no mesmo evento. | Vídeo no aparelho-alvo ou registro de teste equivalente. |
| Resultado claro | Vitória e derrota ficam claras sem depender de áudio; recompensa não duplica. | Vídeo com os dois resultados. |
| Dificuldade e progressão | O desafio cresce de forma perceptível e ainda pode ser vencido. | Percurso completo com observações de onde a exigência aumenta. |
| Decisão e precisão | A dificuldade corresponde às três palavras. Quando o desafio é escolher, uma escolha válida continua executável na tela mais cheia. | Comparar a primeira fase, a introdução de cada regra e uma fase densa. Distinguir escolha errada, toque na peça errada e falha de execução. |
| Diversão observada | Quem jogou demonstra vontade de repetir e explica por quê. | Relato do teste, sem tratar como prova de mercado. |
| Controles no iPhone | Áreas de toque principais têm pelo menos 44 x 44 pt, ficam acessíveis e não causam rolagem da página. | Captura + teste no iPhone. |
| Legibilidade de tela | Conteúdo essencial não fica cortado nem encoberto no menor e no maior iPhone previstos. | Capturas dos extremos previstos. |
| Movimento e colisão | Personagens/objetos não deslizam sem intenção, não atravessam barreiras nem ficam presos. | Vídeo de situações críticas. |
| Fluidez percebida | Não há engasgo perceptível no percurso principal; meta inicial de 30 fps pode ser ajustada por jogo. | Medição com aparelho identificado + observação do percurso. |
| Interrupção e retorno | Sair/voltar pausa corretamente e não duplica áudio ou lógica. | Teste no aparelho com alternância de app. |
| Progresso e integridade | Fechar/reabrir não perde nem duplica progresso/itens/estado, inclusive interrompendo durante o salvamento. | Antes e depois do teste com registro da versão. |
| Direção criativa | A [ideia central](DIRECAO-CRIATIVA.md#4-qualidade-continua-fiel) aparece na tela, no som e no ícone, e nada do que não pode parecer entrou. | Capturas ao lado do caminho escolhido, com a ideia central escrita. |
| Ícone do projeto | A primeira versão tem [ícone próprio](IDENTIDADE.md#ícones-de-projeto) reconhecível a 48 px, matriz opaca de 1024 px e variantes derivadas para a Central e o aparelho. | Caminho da matriz, verificação dos tamanhos e miniatura em fundo claro e escuro. |
| Instalação web app | Abre em tela cheia, com ícone, retoma offline e não interfere no cache ou nos dados de outro jogo. | No iPhone, abrir com cache novo, jogar e fechar. Reabrir sem rede antes de qualquer outra visita online. Conferir a fase salva e uma segunda instalação. |
| Ajustes sem regressão | Após correção, o percurso principal e defeitos antigos são conferidos de novo. | Reexecução registrada (o que foi retestado e resultado). |

## Como registrar um teste

| Versão e ambiente | Ação e condição | Resultado esperado | Resultado observado e prova | Situação |
|---|---|---|---|---|
| Código ou pacote, aparelho ou simulação | Estado inicial, gesto e variação | Limite definido antes de medir | Medida, captura ou relato com o ponto da partida | Passou, falhou, pendente ou não se aplica |

Uma simulação pode aprovar a repetição de um gesto. A compreensão da primeira partida e o conforto no aparelho continuam pendentes até serem observados. Em jogos sem derrota, confira também a recuperação de uma tentativa inválida.

### Exemplo de aplicação

No [estudo de Molho de Chaves](https://github.com/talesjacob-gif/projetos/issues/99#issuecomment-8119445368), a versão `84bb6bb` completava as 12 fases. Mesmo assim, uma jogada próxima ao encaixe mudou de resultado ao variar os eventos de toque. O [teste do gesto](../jogos/Quebra-cabeca/Molho-de-Chaves/godot/teste_gesto.gd) preserva esse caso junto do percurso completo. Os ângulos, tempos e metas de jogadores do estudo são próprios desse jogo.

## Ajuste por porte, sem reduzir acabamento

- Jogo pequeno: foco em uma ideia central muito bem resolvida, com verificação completa dos itens aplicáveis.
- Jogo médio: integra mais sistemas e exige conferência de interação entre eles no meio do desenvolvimento.
- Todo jogo novo: exige amostra jogável aprovada (incluindo itens críticos) antes de ampliar conteúdo.

Escopo muda por porte. Padrão de qualidade não.

## Aprendizados reaproveitados de protótipos

### Comprovado
- Revisão técnica e experiência de jogador são evidências diferentes; uma não substitui a outra.
- Som ligado ao evento errado (por exemplo, pontuação tardia) quebra percepção de resposta, mesmo com lógica correta.

### Feedback real de jogador
- Concluir o percurso não prova diversão; é preciso observar se há progressão de desafio e vontade de repetir.
- Quando alguém precisa explicar como jogar ou para que serve um item essencial, a primeira partida falhou.
- Pouca resposta visual/sonora e movimento imperceptível reduzem controle percebido e engajamento.
- Em 3D, fluidez, colisão e câmera estável vêm antes de ampliar cenário ou realismo.

### Hipótese de trabalho (a validar)
- Mostrar imagem da cena-alvo no pedido pode reduzir diferença entre expectativa e entrega.

## Uso na issue do jogo

- Registrar somente o que foi realmente testado.
- Separar fato observado, hipótese e sugestão.
- Declarar limitações de acesso, de aparelho ou de tempo quando existirem.

## Registrar a revisão no Painel

Na etapa Qualidade, quem revisa termina o parecer, num comentário da issue, com o bloco abaixo. A automação passa cada linha para o [Painel do Estúdio](https://talesjacob-gif.github.io/projetos/aplicativos/Painel-do-Estudio/index.html) e responde na issue se registrou. Se algo estiver errado, ela diz o quê e não muda nada.

```markdown
### Painel: revisão
**Revisor:** Codex
**Produtor:** Claude
**Resultado:** reprovado

| Subetapa | Situação | Motivo |
| --- | --- | --- |
| Quem nunca jogou entende sozinho | Pronto | O que foi visto, em uma frase. |
| Cada ação tem resposta, na tela e no som | Reprovado | O que falhou e em que situação. |
```

- **Subetapas:** todas as da Qualidade, com o mesmo nome do Painel, menos **Teste no iPhone**, que é do Tales.
- **Situação:** Pronto, Reprovado, Não tem, Testando, Fazendo ou A fazer. O que não foi possível verificar fica **A fazer**, com o motivo. Nunca marque Pronto sem prova.
- **Resultado:** `reprovado` se houver uma subetapa reprovada, e o projeto volta para a Produção. Senão, `passou`, e ele continua na Qualidade.
- **Aprovar é só do Tales.** Quem produziu não registra a própria revisão. Uma revisão nova troca o motivo da anterior.

Nomes em jogo: Quem nunca jogou entende sozinho; Cada ação tem resposta, na tela e no som; Vitória e derrota ficam claras; A dificuldade cresce, mas dá para vencer; Continua fiel à direção criativa; Outra IA revisa; Conferir o Reprova se; se falhar, volta para a Produção.

Nomes em aplicativo: Quem nunca usou entende sozinho; Cada ação tem resposta; O erro é claro e dá para voltar; Os dados não se perdem nem duplicam; Continua fiel à direção criativa; Outra IA revisa; Conferir o Reprova se; se falhar, volta para a Produção; Publicação em loja, só se o pedido falar.

## Em aplicativo

Valem as regras de registro e de gravidade acima. No lugar da tabela de jogo, usar:

| Item | Passa quando | Prova mínima |
|---|---|---|
| Primeiro uso | Quem nunca viu chega ao resultado sem explicação. | Relato de quem usou e onde travou. |
| Resposta de ação | Todo toque mostra que foi recebido; espera tem aviso. | Vídeo no iPhone. |
| Erro e volta | O erro diz o que fazer e não apaga o que foi digitado. | Um erro provocado e a recuperação. |
| Dados | Fechar e reabrir não perde nem duplica. | Antes e depois. |
| Cálculos e regras | Os exemplos do pedido dão o resultado esperado. | Entradas e saídas anotadas. |
| Sem internet | Funciona ou avisa, como foi definido. | Teste em modo avião. |
| Privacidade | Só guarda o necessário; nada pessoal ou senha no repositório. | Lista do que é guardado e onde. |
| Direção criativa | A [ideia central](DIRECAO-CRIATIVA.md#4-qualidade-continua-fiel) aparece nas telas e no ícone, e nada do que não pode parecer entrou. | Capturas ao lado do caminho escolhido, com a ideia central escrita. |
| Telas no iPhone | Toque de pelo menos 44 x 44 pt e nada cortado. | Capturas. |
| Ícone | Segue os [ícones de projeto](IDENTIDADE.md#ícones-de-projeto). | Matriz e miniatura. |
