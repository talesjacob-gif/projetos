# biblioteca
Manual, guias e exemplos para produzir os jogos do estúdio.
# Manual criativo de produção de jogos

**Estúdio | Manual de trabalho | Versão 1.0**

Guia para criar jogos originais, do primeiro conceito à versão final, com uma equipe organizada no GitHub. Aplica-se a jogos 2D e 3D, independentemente da plataforma e do motor utilizado.

## 1. A ideia — definir a experiência

Comece pelo que o jogador fará e sentirá. Uma boa ideia de jogo pode ser explicada em poucas frases e demonstrada em uma pequena experiência jogável.

- Defina o público, a plataforma e o gênero.
- Escolha a emoção principal que deseja provocar (curiosidade, tensão, alegria, descoberta, domínio de uma habilidade, tranquilidade ou outra).
- Imagine três maneiras diferentes de realizar essa experiência. Compare originalidade, viabilidade e potencial de diversão.
- Analise referências e identifique o motivo pelo qual suas mecânicas funcionam. Use esse aprendizado para criar soluções próprias.
- Estabeleça até três pilares criativos que orientarão as decisões de produção. Os pilares aprovados ficam na issue do jogo, e as paradas do jogo grande seguem o [README](../README.md).
- Delimite o conteúdo da primeira versão de acordo com a capacidade da equipe.

**Exemplo original** — O jogador cultiva um jardim suspenso em uma cidade acima das nuvens. A chuva é escassa e precisa ser distribuída entre plantas que oferecem benefícios diferentes. A experiência pretende combinar tranquilidade, descoberta e decisões de planejamento.

**Entrega:** conceito de uma página, com público, experiência desejada, ação principal, diferencial e escopo inicial.

**Critério de qualidade:** a equipe consegue explicar a proposta de maneira consistente e identificar o que torna o jogo interessante de jogar.

*Estudo de apoio — [MIT, Where Do Game Ideas Come From?](https://www.ocw.mit.edu/courses/cms-608-game-design-fall-2010/resources/mitcms_608f10lec03_mp4/), [Hunicke, LeBlanc e Zubek, MDA (2004)](https://www.cs.northwestern.edu/~hunicke/pubs/MDA.pdf).*

## 2. A diversão — criar a jogabilidade

O modelo MDA relaciona três aspectos do design. As **mecânicas** são as ações e regras disponíveis. As **dinâmicas** são as situações produzidas pela interação entre jogador e regras. A **estética**, nesse modelo, é a experiência emocional resultante.

Trabalhe a partir da emoção desejada e descubra quais ações e regras podem produzi-la.

1. Escolha os principais verbos do jogador: saltar, combinar, explorar, negociar, construir ou outros.
2. Desenhe o ciclo principal (*core loop*): perceber uma oportunidade → decidir → agir → receber resposta → avançar.
3. Defina objetivos, obstáculos, recursos, consequências, recompensas e condições de sucesso ou falha.
4. Crie escolhas com resultados diferentes. Evite uma estratégia que torne todas as outras inúteis.
5. Faça um protótipo jogável pequeno. Use formas simples e arte provisória para experimentar as mecânicas.
6. Coloque o protótipo nas mãos de pessoas do público pretendido. Observe onde se envolvem, hesitam, aprendem e desistem. Ajuste e repita.

**Exemplo** — Observar a previsão de chuva → escolher quais plantas regar → distribuir água → acompanhar o crescimento → desbloquear novas opções para o jardim.

A progressão deve aprofundar as decisões, introduzindo combinações, desafios ou possibilidades. A quantidade de conteúdo só deve aumentar quando a atividade central já sustenta o interesse pretendido.

**Entrega:** versão jogável do ciclo principal, regras documentadas e resultados das sessões de jogo.

**Critério de qualidade:** jogadores conseguem aprender a ação central, fazer escolhas com consequências compreensíveis e demonstrar o tipo de envolvimento desejado.

*Estudo de apoio — [MDA](https://www.cs.northwestern.edu/~hunicke/pubs/MDA.pdf), [MIT, Prototyping (transcrição)](https://ocw.mit.edu/courses/cms-608-game-design-spring-2014/7d16a5af1975391ad8abc6c27d2e7fe9_1506650.pdf), [MIT, Altering Rules & Playtesting (transcrição)](https://ocw.mit.edu/courses/cms-608-game-design-spring-2014/FC_eWZp7a4E_transcript.pdf).*

## 3. A história — dar significado às ações

Escolha a quantidade de narrativa adequada ao jogo. Uma premissa breve pode sustentar um jogo abstrato. Uma aventura narrativa exige personagens, conflito e transformação mais desenvolvidos.

- Defina quem é o jogador, seu objetivo, o que está em jogo e o tom do mundo.
- Organize a evolução da história em acontecimentos ligados às ações do jogador.
- Use cenários, objetos, mudanças do ambiente, sons e comportamentos dos personagens para comunicar acontecimentos.
- Quando houver decisões narrativas, defina como elas afetam o mundo, os personagens ou o desfecho.
- Distribua informações essenciais pelos momentos em que serão necessárias. Guarde detalhes complementares para quem deseja explorar mais.
- Crie uma conclusão ou resolução compatível com os objetivos apresentados.

**Exemplo** — À medida que o jardim cresce, os habitantes passam a frequentá-lo, deixam objetos e recuperam espaços abandonados. A transformação do cenário conta parte da história.

**Entrega:** premissa, personagens relevantes, regras do mundo e sequência dos acontecimentos ou situações narrativas principais.

**Critério de qualidade:** o jogador entende seu papel e percebe significado nas ações, nas mudanças do mundo e no resultado, na medida pretendida pelo projeto.

*Estudo de apoio — [Henry Jenkins, Game Design as Narrative Architecture (2004)](https://paas.org.pl/wp-content/uploads/2012/12/09.-Henry-Jenkins-Game-Design-As-Narrative-Architecture.pdf), [MIT, Clara Fernández-Vara, Fiction and Stories in Games (aula e materiais)](https://ocw.mit.edu/courses/cms-608-game-design-fall-2010/resources/mitcms_608f10lec25_mp4/).*

## 4. O visual — definir uma identidade

Crie uma direção de arte que traduza a emoção do jogo e auxilie a leitura da jogabilidade.

- Escolha um estilo visual realizável e forme um painel de referências com justificativas.
- Defina cores, silhuetas, proporções, iluminação, materiais, tipografia e linguagem da interface.
- Desenhe exemplos de personagens, objetos, cenários e telas antes de produzir grandes quantidades de arte.
- Estabeleça uma hierarquia de atenção. Objetivo, personagem, perigos e objetos interativos precisam se destacar quando relevantes.
- Combine forma, ícones, texto e contraste para comunicar estados importantes. Evite depender exclusivamente da cor.
- Observe os elementos em movimento, dentro do cenário e na tela do aparelho-alvo. Ajuste a arte conforme sua função e sua coerência com o restante do jogo.

**Quadro de cena (preencher para cenas-chave):**

| Item | Descrição objetiva |
| --- | --- |
| Estado inicial | O que já aconteceu e o que o jogador precisa agora. |
| Câmera | Enquadramento, distância, foco e movimento esperados. |
| Luz | Clima, direção principal e contraste necessário para leitura. |
| Movimento | Quais elementos se movem e com que intenção perceptível. |
| Ação do jogador | Entrada principal esperada nesse momento. |
| Resposta visual e sonora | O que confirma acerto, erro, risco e progresso. |
| Transição | Como a cena muda para o próximo estado. |
| Resultado | Consequência da ação e novo objetivo percebido. |

**Entrega:** guia visual curto, imagens de referência comentadas e uma cena jogável representativa da identidade artística.

**Critério de qualidade:** o conjunto tem personalidade e consistência. Durante a partida, o jogador consegue localizar elementos importantes e interpretar o que está acontecendo.

*Estudo de apoio — [Ricky Baba, Art Direction in Video Games](https://www.gamedeveloper.com/art/art-direction-in-video-games-a-roadmap-for-finishing-your-projects), [Riot Games, Clarity in League](https://www.leagueoflegends.com/en-us/news/dev/clarity-in-league/), [Xbox Accessibility Guidelines](https://learn.microsoft.com/en-us/xbox/accessibility/guidelines).*

## 5. Os controles — tornar cada ação satisfatória

O *game feel* é a sensação produzida ao interagir com o jogo. Ele depende da resposta dos controles, do comportamento dos objetos e da confirmação perceptível das ações.

- Faça um mapa de comandos por plataforma e priorize as ações utilizadas com maior frequência.
- Ajuste velocidade, aceleração, frenagem, alcance, colisão e câmera de acordo com a experiência pretendida.
- Garanta que comandos válidos sejam reconhecidos de maneira consistente. Use tolerâncias ou assistência de entrada quando favorecerem a intenção do jogador.
- Mantenha a câmera confortável e os elementos necessários visíveis. No celular, posicione os controles considerando os dedos e a área útil de jogo.
- Comunique cada ação importante por animação, som ou outro retorno adequado. Diferencie sucessos, impactos, erros e ações indisponíveis.
- Preveja alternativas de comandos, sensibilidade ou outras opções de acessibilidade adequadas ao jogo.

**Entrega:** protótipo de controle no aparelho-alvo, mapa de comandos e valores de ajuste das ações principais.

**Critério de qualidade:** o jogador consegue dirigir as ações com intenção, compreender seus resultados e desenvolver habilidade pela prática. Entradas imprecisas, câmera e interface causam o mínimo possível de erros involuntários.

*Estudo de apoio — [Steve Swink, Principles of Virtual Sensation](https://www.gamedeveloper.com/design/principles-of-virtual-sensation), [Pichlmair e Johansen, Designing Game Feel: A Survey (2021)](https://arxiv.org/abs/2011.09201), [Xbox Accessibility Guideline 107 — Input](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/107).*

## 6. O ritmo — conduzir a experiência

Planeje o que acontece ao longo de cada partida, fase ou sessão e varie a intensidade de acordo com o gênero.

| Momento | Função |
| --- | --- |
| Introdução | Apresentar objetivo e permitir que o jogador aprenda uma ação em uma situação clara. |
| Desenvolvimento | Introduzir obstáculos, escolhas e variações da mecânica. |
| Intensificação | Combinar habilidades e criar uma situação de maior exigência ou interesse. |
| Resolução | Mostrar consequências, recompensar progresso e permitir recuperação ou reflexão. |
| Transição | Dar sentido à próxima etapa ou concluir a experiência. |

- Apresente uma dificuldade quando o jogador já dispõe das informações e habilidades necessárias para enfrentá-la.
- Em cada fase ou momento, compare o que o jogador já sabe com o que o jogo exige. Ansiedade indica difícil demais; tédio indica fácil demais.
- Dê um objetivo claro e uma resposta imediata a cada ação.
- Confira se cada fase reforça as três palavras da ficha.
- Alterne momentos de atividade intensa com períodos compatíveis de descanso, contemplação ou planejamento.
- Distribua novidades ao longo do jogo e reutilize mecânicas conhecidas em situações diferentes.
- Permita que erros ensinem algo e ofereça uma recuperação adequada ao gênero.
- Observe repetições excessivas, esperas, picos inesperados de dificuldade e pontos de abandono. Ajuste espaços, duração, frequência e ordem dos acontecimentos.

**Entrega:** mapa de fases ou sessões (ou de momentos, em jogo sem fases), indicando o que o jogador já sabe, o que o jogo exige, objetivo, novidade, intensidade, duração estimada e resultado de cada trecho.

**Critério de qualidade:** a experiência apresenta evolução compreensível, variedade e momentos de destaque. O desafio e as pausas têm duração e intensidade adequadas ao público.

*Estudo de apoio — [Michael Booth, Valve, The AI Systems of Left 4 Dead (2009), seção sobre ritmo dramático](https://valvearchive.com/Presentations/AIIDE%202009/ai_systems_of_l4d_mike_booth.pdf). A aplicação da alternância de intensidade depende do gênero.*

## 7. O acabamento — alcançar qualidade de experiência

Reserve tempo de produção para refinar o jogo inteiro depois que a jogabilidade estiver estabelecida. Cada detalhe deve ter um propósito perceptível.

- Refine animações, antecipação de ações, impactos, transições e reações dos objetos.
- Ajuste a duração e a intensidade dos efeitos conforme a importância do acontecimento. Controle o excesso de partículas, flashes, movimento de câmera e ruído.
- Dê identidade sonora ao mundo. Use efeitos para comunicar ações, perigos e conquistas, música para sustentar emoções e silêncio quando fizer sentido.
- Equilibre o volume de música, efeitos e voz. Mantenha informações essenciais disponíveis por meios alternativos.
- Finalize menus, ícones, instruções, textos, estados de vitória e derrota, pausa, reinício e salvamento, quando aplicáveis.
- Jogue do início ao fim no dispositivo-alvo. Observe interrupções, legibilidade, resposta, áudio, estabilidade, desempenho e coerência entre todas as cenas.

**Entrega:** versão completa com recursos finais, ajustes de qualidade e acabamento em todo o percurso.

**Critério de qualidade:** o jogo apresenta uma identidade coesa. A interação, o visual, o som e as transições mantêm o padrão demonstrado na amostra de produção.

*Estudo de apoio — [Pichlmair e Johansen, Designing Game Feel: A Survey](https://arxiv.org/abs/2011.09201), [Painting the Scene with Sound](https://www.gamedeveloper.com/audio/painting-the-scene-with-sound-four-tips-for-amazing-audio-design), [Xbox Accessibility Guidelines](https://learn.microsoft.com/en-us/xbox/accessibility/guidelines).*

## 8. Ordem de produção

| Etapa | Resultado esperado |
| --- | --- |
| Conceito | Visão criativa, público, pilares e escopo definidos. |
| Protótipo | Mecânica central jogável, controles básicos e aprendizado a partir de sessões de jogo. |
| Amostra de produção (*vertical slice*) | Pequena seção integrada com jogabilidade, arte, interface, som e ritmo próximos ao resultado final. |
| Produção | Expansão das mecânicas e criação das fases, cenas, personagens e recursos previstos. |
| Refinamento | Jogo completo, correções de problemas e ajustes de diversão, ritmo, equilíbrio e apresentação. |
| Versão final | Experiência integral disponível, com limitações conhecidas registradas e critérios de qualidade atendidos. |

Em um jogo pequeno, as etapas podem ser breves e parcialmente simultâneas. Use a amostra de produção para definir o padrão de qualidade e estimar o esforço necessário antes de multiplicar o conteúdo.

Escala recomendada, sem reduzir acabamento:
- **Pequeno:** uma ideia principal bem acabada, com percurso completo e validação no aparelho-alvo.
- **Médio:** integração de sistemas (jogabilidade, arte, áudio, progressão) com testes intermediários planejados.
- **Grande:** amostra jogável aprovada com qualidade antes de ampliar mapas, capítulos ou modos.

O que muda é o escopo. O nível de acabamento exigido permanece o mesmo.

*Estudo de apoio — [Ball State University, CS390 — Deliverables, sections Game Design Document and Vertical Slice](https://www.cs.bsu.edu/~pvgestwicki/courses/cs390Sp26/deliverables/).*

### Como aprender com cada versão jogável

- Defina a dúvida que a sessão precisa esclarecer.
- Convide jogadores representativos do público. Primeiro observe sem orientar, salvo quando necessário.
- Anote ações, dúvidas, erros, reações espontâneas, escolhas e momentos de desinteresse.
- Pergunte como interpretaram o jogo e quais momentos gostaram de experimentar.
- Relacione cada problema observado à hipótese de mudança. Experimente ajustes pequenos e compare as versões seguintes.

Guarde a versão jogada e os resultados. Uma opinião isolada é um indício; procure recorrência e contexto antes de transformar uma preferência em requisito.

*Estudo de apoio — [MIT, Assessment Design — documentação de mudanças e feedback](https://ocw.mit.edu/courses/cms-608-game-design-spring-2014/pages/instructor-insights/assessment-design/).*

## 9. Organizar o trabalho no GitHub

Adapte o trabalho ao repositório e ao quadro de produção existentes no Estúdio. Mantenha uma visão criativa compartilhada e versionada.

Os registros do jogo devem ficar dentro da pasta do próprio jogo no repositório, para preservar histórico e contexto no mesmo lugar da entrega.

| Registro sugerido (na pasta do jogo) | Conteúdo |
| --- | --- |
| `docs/design-do-jogo.md` | Documento de design (GDD) com conceito, pilares, regras, ciclo principal, narrativa, controles e progressão. |
| `docs/direcao-de-arte.md` | Diretrizes visuais e sonoras, imagens de referência e exemplos da identidade. |
| `docs/playtests.md` | Resultados de sessões, versões jogadas, observações e decisões. |
| Issue única do jogo | Objetivo, aprovações, ajustes, impedimentos e resultados ao longo da produção. |
| Pull request do jogo | Entrega vinculada à issue, com mudanças, evidências e versão jogável quando aplicável. |

Use GitHub Projects para acompanhar o estado das issues e entregas, se já fizer parte da organização do Estúdio. Preserve as decisões criativas no repositório e atualize os registros conforme o jogo evolui.

**Modelo de issue criativa**

```markdown
## Objetivo
Qual experiência ou problema do jogador esta tarefa atende?

## Entrega
O que deve ser criado ou alterado?

## Critérios de conclusão
Quais comportamentos ou resultados serão observáveis no jogo?

## Referências e dependências
Quais documentos, recursos e outras tarefas precisam ser considerados?

## Evidência
Qual versão jogável, captura, vídeo ou relato demonstra o resultado?
```

*Documentação de apoio — [GitHub Docs, About Projects](https://docs.github.com/en/issues/planning-and-tracking-with-projects/learning-about-projects/about-projects), [About milestones](https://docs.github.com/en/issues/using-labels-and-milestones-to-track-work/about-milestones).*

## 10. Conferência final da qualidade criativa

Antes de considerar a versão pronta, aplique os critérios do [QUALIDADE.md](QUALIDADE.md) e registre evidências reais de teste.

Neste manual, a conferência final deve apenas garantir aderência criativa ao conceito:
- [ ] A proposta original continua reconhecível na versão jogável.
- [ ] As escolhas de mecânica, narrativa, arte, ritmo e acabamento permanecem coerentes entre si.
- [ ] O que não se aplica foi marcado com justificativa explícita.

As referências estão indicadas junto aos temas estudados. Os procedimentos e exemplos deste manual constituem uma síntese prática original para o Estúdio.
