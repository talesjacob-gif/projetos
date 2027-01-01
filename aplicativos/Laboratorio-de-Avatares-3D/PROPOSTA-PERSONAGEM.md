# De uma foto a um personagem que se lembra

**[Laboratório de Avatares 3D · #143](https://github.com/talesjacob-gif/projetos/issues/143)** · Planejamento inicial. Proposta em revisão, anterior ao plano de implantação. Nenhum recurso novo foi entregue ou testado. Valem [a etapa, as três palavras e o Reprova se do Painel](https://github.com/talesjacob-gif/projetos/issues/143#issuecomment-8225038960).

A prova que queremos fazer é simples de contar. Tales coloca uma única foto de um cachorro, testa o animal em movimento no iPhone e oferece uma bola. Quando reabre a mesma partida, o cachorro se lembra da brincadeira. Outra partida começa com a mesma aparência e uma história própria.

## O que Tales vê

Hoje, a foto vira um [retrato na ficha](editor.js). Os modelos, poses e clipes do [acervo](movimentos/README.md) já permitem comparar versões. Falta transformar a foto em um corpo animável e ligar a atuação ao que o personagem viveu.

Três ideias de direção, para Tales escolher ou combinar. São alternativas para a experiência principal, mantendo **Comparação, Expressividade e Preservação**.

- **Retrato vivo.** Na mesma pose, a fotografia dá lugar ao personagem. Arrastar o divisor revela o que veio da foto e o que precisou ser imaginado.
- **Teste de elenco.** Duas interpretações da mesma cena, lado a lado. Um cachorro corre até a bola, outro observa e só se aproxima depois de ganhar confiança.
- **História interativa.** Voltar a um encontro e experimentar outra escolha exigiria ramificar a partida em uma cópia independente, além da memória mínima proposta.

### Uma entrada, dois editores

**Proposta de fluxo** · Estúdio → Produção → Personagens → Criar ou abrir. Hoje o Painel orienta a produção e o Laboratório edita o retrato. A ligação direta e o comando **Criar por foto** ainda precisam ser construídos.

| Quando usar | Ferramenta e resultado esperado |
| --- | --- |
| Preservar a pintura, animar retratos, recortes e personagens planos | Manter o [editor 2D](../../ferramentas/estudio-personagens/README.md). Camadas, articulações e deformações viram um [pacote JSON para o Godot](../../ferramentas/estudio-personagens/integracao/README.md). A coruja Pipa é referência de seis camadas com repouso e toque. |
| Girar, mudar de câmera, iluminar volumes ou reconstruir uma foto em 3D | Manter o Laboratório 3D com Blender e GLB. Pode também produzir imagens para um jogo 2D. Essas imagens não recuperam as camadas de uma pintura original. |

A escolha é por personagem. Um mesmo jogo pode combinar os dois. A ficha compartilhada liga identidade, história, personalidade e ações ao recurso visual. O gesto “observar” pode mover camadas em 2D ou ossos em 3D. Cada editor mantém o próprio original e sinaliza gestos ausentes. O descarte de um personagem não implica retirar seu editor. Nenhum arquivo será apagado por esta proposta.

No caminho 3D, selecionar a foto abre uma cópia de trabalho privada. Voltar ao Estúdio recupera o mesmo projeto, personagem e versão. Acervo, movimentos e comportamentos continuam acessíveis sem refazer o cadastro.

**Gerar, comparar, testar, aprovar** são ações distintas. A tela mostra o que falta, permite cancelar e conserva a última versão boa. Uma imagem insuficiente gera um motivo e a opção de tentar de novo. O teste usa uma cena isolada. Adicionar ao jogo entrega um pacote para importação explícita pelo responsável, sem escrever no jogo, publicar ou incluir o Laboratório na vitrine.

## O que significa “completo”

Uma foto é a única entrada visual obrigatória. Recorte, marcações, limpeza, ossos, texturas, ajustes de clipes e escolha da tentativa fazem parte da conta. Sinalizar no giro o que foi inferido. Uma única vista permite avaliar semelhança visível e plausibilidade das regiões ocultas. Para medir o erro dessas regiões, reservar fotos autorizadas de outros ângulos só para avaliação, inacessíveis à geração e à seleção.

| Classificação do resultado | Intervenção após escolher a foto |
| --- | --- |
| Automático | Até três tentativas previstas de antemão, com seleção pelo sistema e sem intervenção por animal. A aprovação final vem depois da medição. |
| Assistido | Alguém orientou, recortou, marcou pontos, pediu nova tentativa ou escolheu entre resultados. |
| Corrigido à mão | Houve edição de geometria, material, rig, clipe ou código específico para o animal. Prevalece sobre assistido. |

Registrar falhas, número de tentativas, responsável pela seleção e minutos de trabalho por foto. O preparo comum da matriz é investimento inicial separado. Sem uma matriz adequada, a comparação está pendente.

| Capacidade | Evidência que Tales deve poder examinar |
| --- | --- |
| Corpo e anatomia | Recorte, escala e apoios. Comparar reconstrução livre com adaptação de uma matriz compatível à mesma foto. Ver a argila em oito ângulos, os sinais de identidade e as partes inventadas. |
| Aparência | Malha limpa, textura, materiais e luz comparáveis entre foto, visor e exportação. Aproximar olhos, focinho e articulações. |
| Movimento e expressão | Esqueleto, pesos e controles faciais compatíveis. Respirar, piscar, olhar, caminhar, interromper uma ação e retomar sem pés deslizando, partes soltas ou deformação visível. |
| Uso no jogo | Reabrir o Blender editável e importar o GLB com clipes e materiais no Godot. Comparar repouso e duas reações na exportação Web, inclusive no iPhone físico. Registrar tamanho, tempo de abertura, memória, fluidez e aparelho. |

**Limite verificado no acervo.** Em 8878f2b, a leitura dos 976 GLBs principais das [seis coleções CC0](PACOTES.md) mostrou 459 com clipes. Só nove continham `skins` e atributos de juntas e pesos, cinco aventureiros e quatro esqueletos. Os 450 da fauna não têm `skins`. Cachorro-vinagre e cachorro-do-mato-de-orelhas-curtas animam cinco partes em repouso e caminhada. Servem para estudar proporção e ritmo. Falta obter ou criar uma matriz canina deformável, com controles de cabeça, boca, cauda e pálpebras, registrando origem, licença e custo.

A biblioteca de anatomias proposta distingue humanos, humanoides, quadrúpedes, aves, répteis, peixes, insetos, criaturas fantásticas, robôs e objetos animados. Conferir juntas, limites, apoio e ações antes de transferir movimentos. Preservar Pasqualin V9.1 como matriz e V10 como estudo de gestos, sem caminhada. Guardar as versões anteriores.

## O que faz o personagem decidir

O computador de produção prepara o corpo, os clipes, a voz opcional, as falas e a ficha editável. A história e o papel orientam os traços. Uma foto não determina temperamento, conhecimentos ou personalidade real.

**Contrato proposto.** Um manifesto identifica projeto, personagem, ficha, visual, comportamento e versão do executor. Registra a combinação aprovada e o SHA-256 de cada arquivo para comparar com a cópia entregue. O pacote leva um recurso visual 2D ou 3D, clipes, sons autorizados e um JSON de comportamento versionado com traços, ações permitidas, conhecimentos, objetivos e falas. Um único executor no Godot 4.8 interpreta os dados também na cena de teste. O visor Web continua servindo à comparação visual. Materiais, luz e expressões que dependam do visor precisam de equivalência na exportação. A receita e os originais editáveis ficam no acervo autorizado.

**Ligação com o corpo.** O executor pede uma ação por nome e identificador, uma vez ou em ciclo. O visual confirma o início ou informa que a ação está indisponível. O executor registra um único desfecho por pedido com o mesmo identificador, “concluída”, “interrompida” ou “falhou”. A ficha define os prazos de início, conclusão e parada. Em ciclo, a ação pode continuar até o pedido de parada. Se faltar confirmação no prazo ou a ação estiver indisponível, o executor registra “falhou”, cancela o gesto e reavalia a decisão. Respostas atrasadas ou repetidas não alteram outra ação nem criam lembranças.

Faltam os dois adaptadores que ligam o executor aos visuais. O [reprodutor 2D atual](../../ferramentas/estudio-personagens/integracao/personagem.gd) oferece repouso contínuo, olhar e reação pontual. Ainda precisa sinalizar interrupção e término. No Laboratório 3D, os scripts do Godot verificam modelos e movimentos em testes. A integração com o executor continua por construir.

A prova comum seria repetir o encontro com Pipa 2D e o cachorro 3D em partidas independentes, usando o mesmo evento “brincou” e a mesma decisão “cumprimentar”. A Pipa move as asas e o cão abana a cauda. Interromper o gesto a meio caminho deve cancelar apenas aquela execução. Em testes separados, omitir a resposta ou enviá-la após o prazo. Cada teste deve registrar uma só falha e permitir que o personagem volte a agir. Só o jogo confirma a brincadeira, uma única vez.

- **Personalidade e emoção.** Coragem e curiosidade mudam pouco. Medo e cansaço mudam durante a cena. Confiança é específica de cada relação. O jogo traduz esses valores em postura, distância, olhar e voz.
- **Decisão.** A IA de utilidade escolhe entre ações permitidas. O planejamento por objetivos (GOAP) encadeia ações. A árvore de comportamento executa, interrompe e reavalia. Um obstáculo pode impedir que o cachorro alcance a bola. Ele deve procurar uma alternativa possível.
- **Memória.** Separar contexto imediato, episódios, conhecimento, relações e hábitos aprendidos. Guardar evento, origem, importância e efeito. Resumir ocorrências repetidas, esquecer detalhes de baixo valor e preservar marcos. Uma lembrança só nasce do que o personagem presenciou ou soube no jogo.
- **Diálogo.** Falas pré-geradas e frases montadas por regras atendem a intenções conhecidas. Um modelo de linguagem local é opcional em aparelhos compatíveis. Recebe só memórias pertinentes e propõe falas. Apenas o jogo valida fatos e ações. Sem modelo, continuam disponíveis as decisões, os gestos e o diálogo básico.

**Prova mínima de comportamento.** Uma decisão por utilidade, uma sequência simples, um episódio e um valor de confiança bastam para a bola. GOAP entra quando houver um problema de planejamento. Os demais tipos de memória e o diálogo generativo são capacidades futuras. O cachorro não exige voz ou modelo de linguagem.

A memória local é separada por perfil, partida e personagem e contém a versão do pacote e os identificadores dos eventos já aplicados. Partidas antigas mantêm o pacote anterior até migração testada. Se ele faltar, informar e oferecer restauração, sem sobrescrever. Oferecer exportação, recuperação e exclusão. Uma gravação local no navegador não substitui uma cópia de segurança.

## Limites e prova de viabilidade

- **Custo e rede.** Zero consulta remota de IA por interação. Com o pacote instalado e sem modelo opcional, testar tudo em modo avião. Repetir com rede e medir todas as solicitações, incluindo o próprio domínio. Exigir zero tráfego causado por ações, decisões, falas e gravações locais, sem recurso a IA remota. Separar custo de preparo, geração por personagem (inclusive falhas) e operação por partida. Energia, hospedagem e distribuição não são gratuitas.
- **Privacidade nos dois editores.** Usar apenas material fictício ou liberado para publicação nos editores atuais. O [projeto 2D](../../ferramentas/estudio-personagens/README.md) incorpora referências e imagens e tem rascunho automático. O 3D replica a foto em versões e exportações. Fotos privadas ficam fora de ambos até que os controles propostos para o 3D sejam implementados e verificados em cada formato, incluindo rascunhos, camadas, versões e exportações. Hoje essa restrição depende de quem opera os editores.
- **Acesso às provas.** Dados privados exigem ambiente autenticado e acesso temporário, limitado a Tales, revisores e observadores da prova de identidade designados e autorizados. Até lá, usar apenas dados fictícios ou liberados para publicação. No iPhone, a prova privada também exige ambiente restrito. O botão **Testar** do Painel e as prévias públicas ficam fora desse fluxo, inclusive para derivados. Painel, issue, GitHub e diagnósticos recebem apenas resultados sem dados identificáveis.
- **Autorizações.** Registrar na ficha privada da referência a autorização do titular dos direitos da foto e de cada pessoa identificável ou de seu responsável legal. Anotar quem autorizou, os usos e destinatários permitidos e a validade. Antes de transferir a um computador de produção, informar destino, finalidade e retenção e obter autorização. Remover metadados e apagar temporários ao concluir, cancelar ou falhar. Adicionar um derivado identificável ao jogo exige permissão específica de uso e distribuição. A publicação depende de autorização separada.
- **Histórico.** O editor atual replica a foto nas versões e na exportação. Propor `estudio.ficha.2` com referência privada única, exportação sem foto por padrão e leitura do formato 1. Migrar cópias antigas com verificação e consentimento, remover incorporações depois da conferência. Recusar versão desconhecida sem descartar campos silenciosamente.
- **Exclusão.** Antes de confirmar, listar o alcance em origens, versões, derivados, jogos, partidas e cópias externas conhecidas. Explicar o que não poderá ser retirado. Apagar só a origem elimina foto e miniaturas das versões controladas, inclusive antigas, substituindo referências por “foto removida”. Derivados mantidos podem identificar o retratado. A exclusão completa inclui os derivados e cópias controladas selecionadas. Verificar rascunhos e avisar sobre cópias externas e falhas pendentes. A distinção entre exclusão solicitada e perda de versões depende da decisão de Tales. Nunca apagar o jogo ou outra ficha por efeito colateral.
- **Comparação honesta.** Usar as mesmas fotos autorizadas nas duas abordagens. Registrar inclusive falhas, intervenção humana, tempo e custo por resultado aproveitável. Comparar a mesma cena com e sem lembrança, mantendo os demais fatores iguais. Verificar isolamento entre partidas e recuperação após interrupção. Teste simulado e teste físico recebem registros distintos.

### Provas propostas para discussão

Valores iniciais para comparar resultados, subordinados ao Reprova se oficial. Registrar o modelo de iPhone físico, iOS e Safari antes da medição. Sem aparelho definido e testado, a prova física fica pendente. A amostra é exploratória.

| Prova | Passa quando | Reprova ou fica pendente quando |
| --- | --- | --- |
| Identidade | Três cães, uma foto de entrada e três traços registrados antes por cão. Para cada método e cão, três observadores independentes comparam com a foto três clipes em ordem sorteada, com a mesma câmera, luz e acabamento. Pelo menos dois identificam o candidato e apontam no clipe dois traços registrados. | Usar a cor ou o acabamento como pista, revelar a resposta, aproveitar fotos reservadas ou falhar com um cão. Distratores são a matriz só recolorida e um cão semelhante da mesma cor. Sem vistas de controle, fidelidade oculta fica pendente. A amostra não prova generalização. |
| Ação e aparência | Na exportação, buscar a bola, parar a meio caminho e retomar. Rever em câmera lenta os apoios e duas expressões, com luz e enquadramento fixos. Um clipe adulterado com pata deslizando e uma pele sem pigmentação precisam falhar. | Passar um defeito conhecido, perder a expressão ou apenas reabrir o GLB. O [teste de clipes](testes/movimentos.gd) sozinho não mede a atuação. |
| Aparelho | GLB até 5 MB e cena até 50 mil triângulos. Três aberturas a frio com pacote instalado, cada uma jogável em até 5 s. Após cada abertura, jogar a cena da bola por 60 s. Pelo menos 95% dos intervalos entre quadros devem durar até 20 ms e nenhum pode ultrapassar 100 ms. Somados, os intervalos acima de 20 ms podem ocupar até 1 s por execução. Pico adicional de até 150 MiB no processo de conteúdo em relação à mesma cena vazia. | Reprovar se qualquer limite for excedido em uma execução. Sem medição no processo correto, registrar pendência. Simulação não comprova desempenho físico. |
| Lembrança | Para cada semente fixa (7, 19, 43), criar o episódio “brincou” jogando e comparar com uma partida de controle sem o episódio. Nos dois casos, fechar o jogo por completo e reabrir a respectiva partida antes de observar o reencontro. Só com o episódio o cão traz a bola. Remover o episódio e seus efeitos derivados deve restaurar a resposta inicial de observar após nova reabertura. Repetir o cumprimento nos dois formatos. | Falha se o episódio se perder ao reabrir, se uma segunda partida no mesmo perfil, outro personagem na mesma partida ou outro perfil herdar a lembrança, se repetir o evento duplicar o efeito ou se o sorteio explicar a diferença. |
| Autonomia e dados | Após instalar, abrir a frio em modo avião, jogar, fechar e reabrir. Repetir com rede e exigir zero solicitações provocadas pela interação, inclusive ao próprio domínio. Recuperar uma cópia exportada após limpar os dados do Safari. | Reprovar se uma interação gerar tráfego ou se, ao faltar espaço ou interromper uma gravação, o jogo perder o estado anterior ou confirmar uma gravação inexistente. |

Enquanto faltar a matriz canina, uma forma 3D simples pode substituir o cão na prova de decisão e memória no Godot. Usar, por exemplo, uma inclinação para indicar o cumprimento. Isso permite testar a lembrança nos dois formatos e deixa em aberto a atuação do cachorro. Apenas a prova conjunta na versão exportada sustenta a promessa de um personagem completo.

### Referências para a revisão

| Referência | O que investigar | Limite |
| --- | --- | --- |
| [TripoSR](https://github.com/VAST-AI-Research/TripoSR) e [TRELLIS.2](https://github.com/microsoft/TRELLIS.2) | Geometria por imagem e materiais | MIT nos projetos. Conferir dependências separadamente. Os autores indicam cerca de 6 GB de memória de vídeo no primeiro e ao menos 24 GB no segundo. |
| [SAM 3D Body](https://github.com/facebookresearch/sam-3d-body) | Estrutura humana em uma foto | Licença SAM. Não é referência para o cachorro. |
| [UniRig](https://github.com/VAST-AI-Research/UniRig) | Esqueleto e pesos | Código MIT. Conferir pesos e dependências. Não garante expressões nem caminhada. |
| [llama.cpp](https://github.com/ggml-org/llama.cpp) | Fala gerada no aparelho | Motor MIT. Cada modelo tem licença própria. Desempenho no navegador do iPhone em aberto. |

### Decisões de Tales

1. **Direção criativa.** Escolher ou combinar as ideias propostas. A sugestão é juntar Retrato vivo e Teste de elenco.
2. **Guia do Blender.** Esclarecer se a restrição do [guia](../../biblioteca/BLENDER.md) sobre fidelidade a uma pintura se estende à fotografia. A sugestão é um estudo isolado com até três tentativas automáticas por foto e por método, sem alterar a regra geral.
3. **Imagens e acesso.** Definir quais referências podem ser usadas e quem poderá vê-las. Para a primeira prova, preferir material liberado para publicação.
4. **Matriz canina.** Escolher entre criar ou obter uma matriz depois de conferir origem, licença e custo.
5. **Preservação.** Confirmar como tratar uma exclusão deliberada e autorizada diante do primeiro item do Reprova se. A troca de versão deve sempre preservar os arquivos anteriores.

Até a decisão sobre o guia, limitar o estudo por foto à avaliação documental. Continuam valendo a [comparação no jogo](../../biblioteca/AVATARES-3D.md) e a preservação da matriz. Esta proposta não autoriza incorporação de tecnologias, gastos, GPU paga ou publicação.

Antes de propor a implantação, a revisão deve distinguir o que já é reproduzível do que é hipótese, identificar as lacunas de fidelidade, autonomia e privacidade e avaliar se os testes podem expor um resultado ruim. A aprovação de etapa continua com Tales.
