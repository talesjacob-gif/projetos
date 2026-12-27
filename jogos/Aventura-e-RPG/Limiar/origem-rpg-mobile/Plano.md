# RPG mobile — Conceito e plano de desenvolvimento

[Página de origem no ChatGPT](https://chatgpt.com/space/page_12c9f5b986548191965d548ef9d3d308)

**Versão histórica 0.3 · 16 de dezembro de 2026 · Etapa 0 pendente na data da exportação**

A Etapa 0 foi concluída. O ambiente, o Correio e os papéis atuais estão em [Decisões](Decisoes.md), [Entrada](Entrada.md) e [AGENTS.md](../../AGENTS.md). As instruções originais abaixo preservam o planejamento daquela data.
Tales Jacob dirige o projeto. Título provisório de trabalho — RPG mobile. Este documento contém o contexto necessário para retomar sem o histórico do chat.


## Ficha do Limiar · limite financeiro

| Campo | Registro |
|---|---|
| Etapa coberta | Produção até o prólogo jogável |
| Teto de referência para planejamento | Cerca de **R$ 5.000** para a etapa inteira |
| Origem | [Referência no rascunho 1.0, seção 6](https://github.com/talesjacob-gif/RPG-mobile/blob/8ee7001761f1ae9e608dc21d9976f27b695072ee/LIVRO-DE-REGRAS.md) e [parecer do Claude, item 5](https://github.com/talesjacob-gif/RPG-mobile/issues/1#issuecomment-7923603485) |
| Autorização de despesa | Esta ficha não libera pagamentos. Confirmar na decisão específica de Tales o valor exato, o prazo e a finalidade antes de comprometer recursos. |
| Saldo | Não apurado nesta ficha. Conferir gastos realizados e reservas vigentes antes de estimar disponibilidade. |
| Fase seguinte | Depende de novo limite aprovado. A referência não se renova automaticamente. |

## Decisão aprovada em 16/12/2026 — prioridade zero

Organizar o estúdio na primeira sessão no Mac. A experiência da Mesa de Arvend mostrou três riscos — perda de contexto, retrabalho e regressões. Demonstrar a transferência de uma decisão entre sessões, a revisão independente e a recuperação de uma versão antes da produção. Tales mantém a palavra final. ChatGPT e Claude alternam autoria e revisão conforme os acessos. Não assumir comunicação automática. Usar raciocínio avançado nas decisões complexas e registrar divergências e evidências dos testes.

Manter uma bíblia criativa no Obsidian com identidade, filosofia, universo, referências e princípios. GitHub será a fonte central após configuração. Avaliar Figma para telas, Godot como candidato a motor e Blender se houver 3D. Nenhuma escolha de motor foi fechada.

Após os protótipos simples e antes de ampliar a produção, fazer uma amostra jogável de cerca de cinco minutos no celular com qualidade final de arte, música, ambientação, diálogo, movimento e uma escolha com consequência perceptível. Observar se jogadores externos entendem a consequência e querem continuar sem orientação. Registrar falhas, desempenho e custo antes de aprovar novos capítulos.

## Etapa 0 — Primeira abertura no Mac

**Para Claude ou ChatGPT ao receber este arquivo.** Leia até o fim. Se tiver acesso ao Mac, comece pela inspeção abaixo e execute a preparação autorizada. Se estiver apenas no chat, indique qual acesso falta e guie a configuração. Informe o estado encontrado antes de propor mudanças. Não iniciar o jogo, escolher engine ou produzir diálogos nesta etapa.

1. **Verificar o ambiente.** Localizar uma pasta do projeto, repositório existente, alterações locais, instruções dos agentes e remotos. Verificar Git, Obsidian, GitHub Desktop e autenticação na conta correta. Nunca solicitar senhas ou tokens no chat. Preservar arquivos locais. Se já houver projeto, comparar o histórico e retomar da versão vigente sem reinicializar ou sobrescrever.

2. **Centralizar o projeto.** Para um projeto novo, sugerir a pasta local `~/Projetos/rpg-mobile` fora de pastas sincronizadas e um repositório privado próprio no GitHub. Confirmar conta e destino antes da primeira publicação. Usar GitHub Desktop para quem preferir interface gráfica. Não misturar com a Mesa de Arvend.

3. **Abrir os mesmos documentos.** Usar `docs/` como cofre do Obsidian dentro do repositório. Importar este documento uma vez como `docs/00-Gestao/Plano.md`. Manter ajustes pessoais do Obsidian, credenciais, arquivos temporários e caches fora do Git. Evitar sincronização paralela da mesma pasta por iCloud ou Obsidian Sync.

4. **Criar a estrutura.** Dentro de `docs/`, organizar 00-Gestao, 01-Conceito, 02-Mercado, 03-Universo, 04-Narrativa, 05-Mecanicas, 06-Arte-e-Audio, 07-Engenharia, 08-Testes, 09-Comercial e 10-Ideias. Usar um índice com links para as seções existentes. Criar documentos temáticos conforme surgir conteúdo, evitando cópias.

5. **Preparar a retomada.** Na raiz, criar `README.md` com etapa, última tarefa, pendências, próximo passo e caminhos. Em 00-Gestao, criar `Decisoes.md` e `Entrada.md`. Registrar o lançamento no Brasil e a Etapa 0 como decisões aprovadas. Criar `AGENTS.md` com o protocolo abaixo e `CLAUDE.md` apontando para ele. Verificar que ambos os assistentes conseguem localizar e ler as instruções.

6. **Verificar a primeira versão.** Revisar os arquivos incluídos, fazer o primeiro commit e enviar ao remoto privado autorizado. Conferir que a revisão local corresponde à remota e que o cofre abre corretamente. Testar em uma cópia separada a recuperação de um documento. Relatar pasta, URL privada, revisão, testes e qualquer acesso pendente.

## Protocolo de colaboração

**Fonte oficial.** Até a migração, vale a página de planejamento no ChatGPT. Verificar alterações posteriores a esta exportação antes de importar. Após a migração, vale a versão aprovada na branch principal do repositório. Registrar na página o endereço e a data da transição. Este arquivo de transferência passa a ser histórico.

**No celular.** Discutir ideias com Tales. Ao encerrar uma decisão, registrar data, identificador, estado (ideia, aprovada, incorporada ou substituída), texto, motivo e impacto. Se houver acesso de escrita ao projeto, enviar para revisão. Caso contrário, reunir as decisões em um único bloco de transferência na conversa ou página. Não declarar sincronização sem verificar a revisão remota.

**No Mac.** Conferir alterações locais antes de atualizar a branch principal. Ler README, instruções, decisões e entradas pendentes. Se o chat do celular estiver inacessível, importar apenas o bloco de novidades enviado por Tales. Comparar os identificadores para evitar duplicatas. Em caso de conflito de intenção, preservar as duas versões e pedir decisão a Tales.

**Divisão de trabalho.** Registrar quem executa e quem revisa por tarefa. Um assistente modifica uma branch de trabalho. O outro revisa a mesma revisão, compara com os critérios de aceite e testa. Não presumir acesso automático entre assistentes. Evitar edições simultâneas nos mesmos arquivos. Se faltar revisão independente, registrar a pendência.

**Encerramento.** Atualizar o documento afetado e o registro de decisões. Após revisão, integrar e enviar ao GitHub. Verificar a revisão publicada antes de marcar a entrada como incorporada. Deixar resumo do que mudou, testes executados, falhas e próxima ação. Preservar o histórico e evitar substituições forçadas.

**Aceite da Etapa 0.** Demonstrar o percurso completo com uma decisão já tomada, como o lançamento brasileiro. Localizar a decisão no Obsidian, confirmar o mesmo conteúdo no GitHub e verificar se ambos os assistentes conseguem retomar do mesmo ponto. Identificar separadamente o que ainda depende de transferência manual. Depois, iniciar a Etapa 1 pela validação do público brasileiro.

> Se você pudesse construir uma vida extraordinária na outra realidade, ainda teria motivos para voltar à sua vida comum?

## Direção aprovada

**Profundidade narrativa com simplicidade mecânica.** Um RPG solo de fantasia sombria contemporânea. O jogador controla apenas o protagonista. As escolhas mudam relações, poderes e desfechos. Nenhum final recebe o selo de resposta correta.

**Vida cotidiana.** Uma cidade universitária fictícia entre montanhas, cortada por um rio, mistura arquitetura europeia e influências brasileiras. Amizade, humor, romance e pequenas alegrias dão motivos para voltar. Predominam suspense existencial e drama filosófico, com fantasia sombria e doses menores de terror psicológico.

**Protagonista.** Universitário de 20 a 24 anos com passado e vínculos predefinidos. O jogador molda personalidade, convicções e destino. Física, Filosofia, Psicologia, Medicina e História oferecem perspectivas próprias. A disciplina Fundamentos da Realidade reúne os personagens. Ainda precisamos dimensionar o conteúdo exclusivo de cada curso.

**Filosofia.** Começar pela arché, a pergunta pelo princípio das coisas. Os desafios dão forma concreta às perguntas discutidas no cotidiano. A complexidade cresce até envolver identidade, liberdade e a própria realidade. Distinguir as teorias físicas que inspiram a história das leis inventadas para o jogo.

**Travessias.** Rupturas aparentemente espontâneas dependem de condições físicas que a tecnologia consegue detectar ou provocar. Poucos atravessam por conta própria. Outros podem ser arrastados. O protagonista é uma exceção até entre os que atravessam. Sua singularidade permanece em aberto. A aventura sobrenatural é solitária.

**Smartphone.** Mensagens, rede social e galeria. O algoritmo fictício influencia a interpretação dos acontecimentos. O jogador pode desconfiar, confrontar fontes e resistir. A interferência entre mundos cresce até comprometer a confiança em memórias e registros.

**Referências criativas.** Persona inspira o cotidiano e os vínculos, Alice in Borderland inspira a tensão dos desafios, Clair Obscur inspira a força emocional das revelações e Dungeons & Dragons inspira a liberdade de interpretação. Universo, personagens e regras serão próprios.

## Como se joga

**Celular primeiro.** Tela vertical, uso com uma mão, sessões de 10 a 15 minutos e salvamento automático. Exploração livre em terceira pessoa dentro de áreas pequenas conectadas pelo mapa. A arte da torre invertida é uma referência visual. A técnica de produção continua aberta.

**Combate híbrido.** O jogador se move livremente e seleciona o inimigo para ataques básicos automáticos. Abrir o menu reduz a velocidade para cerca de 10%, com pausa total opcional. Começar com duas habilidades ativas e chegar a quatro equipadas. Este modelo substitui a proposta anterior de turnos.

**Progressão.** Capítulos concedem avanços, descobertas abrem possibilidades e convicções influenciam especializações sem placar moral. Evitar repetição obrigatória para ganhar experiência. O prólogo permite experimentar poderes e escolher livremente, mesmo contra a afinidade sugerida.

**Limites iniciais.** Três classes sobrenaturais e três espaços para equipamentos. Escolher três entre espaço, tempo, matéria, entropia, probabilidade e consciência. Objetos cotidianos podem mudar conforme seu significado afetivo. A outra realidade também guarda artefatos próprios.

## Hipóteses e pendências

**Ciclo a testar.** Viver uma situação social, perceber uma anomalia, atravessar, resolver um desafio solo e voltar para observar uma consequência. Verificar se o jogador deseja retornar pelos vínculos que criou e se consegue interromper e retomar a sessão.

**Prólogo provisório.** Uma ideia do protagonista passa despercebida no trabalho em grupo. Mais tarde, a câmera revela uma torre invertida no pátio. Após a travessia e o primeiro combate, um fragmento permanece em sua mão. Falta ligar a arché a uma ação do jogador e decidir o que a primeira escolha altera.

**Em aberto.** Origem e segredo dos mundos, custo da travessia, derrota e morte, antagonismo, finais, duração, controles, direção visual, áudio, aparelhos mínimos, motor, orçamento detalhado e monetização. PC e consoles são possibilidades futuras. As classes restantes ficam em reserva.

## Etapas e critérios propostos para avançar

1. **Viabilidade.** Definir público e mercado, comparar concorrentes, investigar disposição a pagar e confrontar custos com orçamento e tempo disponíveis.

2. **Experiência.** Descrever uma sessão completa, o motivo para voltar e o que ficará fora da primeira versão.

3. **Narrativa.** Definir segredo central, regras dos mundos, consequências e finais. Conferir se as pistas permitem reconstruir a revelação.

4. **Mecânicas.** Especificar ações, limites, vitória, derrota, salvamento e balanceamento com exemplos verificáveis.

5. **Arte e som.** Comparar soluções visuais pelo custo, legibilidade em tela pequena e esforço de animação.

6. **Engenharia.** Escolher motor, definir dispositivos de teste e preparar repositório, responsabilidades, testes e recuperação de versões.

7. **Validação.** Testar câmera e combate isoladamente. Depois demonstrar uma sessão completa no celular, do encontro social à consequência do retorno. Observar jogadores externos sem orientá-los.

8. **Produção.** Ampliar por capítulos após validar diversão, estabilidade e custo. Planejar publicação, divulgação e manutenção.

## Primeira investigação comercial

**Hipótese de público.** Pessoas que gostam de RPGs narrativos e querem concluir uma cena significativa em uma pausa curta. Investigar se valorizam mais os vínculos e o mistério ou a exploração e o combate.

**Mercado aprovado em 16/12/2026.** Lançar primeiro no Brasil em português brasileiro. Separar os textos do código desde o início para facilitar traduções. Avaliar expansão internacional após validação comercial no Brasil. A pesquisa começa pelas lojas brasileiras. Comparar jogos por duração até o primeiro ponto de pausa, idioma, controles, preço, cobranças e críticas recorrentes. Registrar fontes e datas. Separar dados públicos de estimativas.

**Decisão de negócio.** Comparar compra única, prólogo gratuito com desbloqueio e venda por capítulos. Antes de estimar retorno, levantar tempo semanal, teto de investimento, custo de arte e animação, testes em aparelhos e aquisição de jogadores. Viabilidade ainda sem validação.

## Controle de mudanças

Tales aprova as decisões de produto. Registrar data, motivo, impacto e decisão substituída em cada revisão. Quando houver repositório, levar o registro ao GitHub e apontar para a versão vigente. Na implementação, separar autoria e revisão entre ChatGPT e Claude conforme os acessos disponíveis. Conferir a versão revisada, anexar resultados dos testes, rever funções anteriores e manter uma versão recuperável. Documentar o que ficou sem teste.
