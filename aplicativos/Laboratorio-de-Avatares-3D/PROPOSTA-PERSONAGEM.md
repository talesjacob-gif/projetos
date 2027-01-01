# De uma foto a um personagem que se lembra

**[Laboratório de Avatares 3D · #143](https://github.com/talesjacob-gif/projetos/issues/143)** · Planejamento inicial. Proposta em revisão, anterior ao plano de implantação. Nenhum recurso novo foi entregue ou testado. Valem [a etapa, as três palavras e o Reprova se do Painel](https://github.com/talesjacob-gif/projetos/issues/143#issuecomment-8225038960).

A prova que queremos fazer é simples de contar. Tales coloca uma única foto de um cachorro, testa o animal em movimento no iPhone e oferece uma bola. Quando reabre a mesma partida, o cachorro se lembra da brincadeira. Outra partida começa com a mesma aparência e uma história própria.

## O que Tales vê

Hoje, a foto vira um [retrato na ficha](editor.js). Os modelos, poses e clipes do [acervo](movimentos/README.md) já permitem comparar versões. Falta transformar a foto em um corpo animável e ligar a atuação ao que o personagem viveu.

Três ideias de direção, para Tales escolher ou combinar. São alternativas para a experiência principal, mantendo **Comparação, Expressividade e Preservação**.

- **Retrato vivo.** Na mesma pose, a fotografia dá lugar ao personagem. Arrastar o divisor revela o que veio da foto e o que precisou ser imaginado.
- **Teste de elenco.** Duas interpretações da mesma cena, lado a lado. Um cachorro corre até a bola, outro observa e só se aproxima depois de ganhar confiança.
- **História interativa.** Uma linha do tempo permite voltar a um encontro e experimentar outra escolha. A nova lembrança muda o reencontro sem apagar a partida original.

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
| Automático | Processo fixo, inclusive seleção da saída, sem intervenção por animal. A aprovação final vem depois da medição. |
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

- **Personalidade e emoção.** Coragem e curiosidade mudam pouco. Medo e cansaço mudam durante a cena. Confiança é específica de cada relação. O jogo traduz esses valores em postura, distância, olhar e voz.
- **Decisão.** A IA de utilidade escolhe entre ações permitidas. O planejamento por objetivos (GOAP) encadeia ações. A árvore de comportamento executa, interrompe e reavalia. Um obstáculo pode impedir que o cachorro alcance a bola. Ele deve procurar uma alternativa possível.
- **Memória.** Separar contexto imediato, episódios, conhecimento, relações e hábitos aprendidos. Guardar evento, origem, importância e efeito. Resumir ocorrências repetidas, esquecer detalhes de baixo valor e preservar marcos. Uma lembrança só nasce do que o personagem presenciou ou soube no jogo.
- **Diálogo.** Falas pré-geradas e frases montadas por regras atendem a intenções conhecidas. Um modelo de linguagem local é opcional em aparelhos compatíveis. Recebe só memórias pertinentes e propõe falas. Apenas o jogo valida fatos e ações. Sem modelo, continuam disponíveis as decisões, os gestos e o diálogo básico.

**Prova mínima de comportamento.** Uma decisão por utilidade, uma sequência simples, um episódio e um valor de confiança bastam para a bola. GOAP entra quando houver um problema de planejamento. Os demais tipos de memória e o diálogo generativo são capacidades futuras. O cachorro não exige voz ou modelo de linguagem.

A memória local é separada por perfil, partida e personagem e contém a versão do pacote e os identificadores dos eventos já aplicados. Partidas antigas mantêm o pacote anterior até migração testada. Se ele faltar, informar e oferecer restauração, sem sobrescrever. Oferecer exportação, recuperação e exclusão. Uma gravação local no navegador não substitui uma cópia de segurança.

## Limites e prova de viabilidade

- **Sem API por interação.** Com os recursos instalados, repetir o encontro em modo avião, encerrar, reabrir e observar o efeito da memória. Repetir com rede e inspecionar as solicitações para detectar chamadas indevidas. Sem substituição automática por IA remota. Medir separadamente equipamento, energia, hospedagem e geração.
- **Privacidade.** Foto privada só em ambiente próprio com acesso restrito. O endereço público atual é inadequado. Antes de enviar a um computador de produção, pedir autorização e mostrar destino, uso e retenção. Remover metadados. Excluir temporários ao terminar, cancelar ou falhar. GitHub, prévias públicas e registros de diagnóstico ficam sem retratos privados, derivados identificáveis, memórias ou chaves.
- **Histórico.** O editor atual replica a foto nas versões e na exportação. Propor `estudio.ficha.2` com referência privada única, exportação sem foto por padrão e leitura do formato 1. Migrar cópias antigas com verificação e consentimento, remover incorporações depois da conferência. Recusar versão desconhecida sem descartar campos silenciosamente.
- **Exclusão.** Apagar só a origem remove a foto e miniaturas em todas as versões sob gestão do Estúdio, inclusive as antigas. As referências viram “foto removida”. Mostrar antes de confirmar quais derivados continuam identificáveis. Oferecer exclusão completa também de modelo, texturas, provas, versões e cópias controladas. Indicar falhas pendentes e limites sobre exportações externas. Jamais apagar um projeto ou jogo por efeito colateral.
- **Comparação honesta.** Usar as mesmas fotos autorizadas nas duas abordagens. Registrar inclusive falhas, intervenção humana, tempo e custo por resultado aproveitável. Comparar a mesma cena com e sem lembrança, mantendo os demais fatores iguais. Verificar isolamento entre partidas e recuperação após interrupção. Teste simulado e teste físico recebem registros distintos.

### Provas propostas para discussão

Valores iniciais para comparar resultados, subordinados ao Reprova se oficial. Registrar o modelo de iPhone físico, iOS e Safari antes da medição. Sem aparelho definido e testado, a prova física fica pendente. A amostra é exploratória.

| Prova | Passa quando | Reprova ou fica pendente quando |
| --- | --- | --- |
| Identidade | Três cães de pelagens distintas, uma foto de entrada por cão, três sinais visíveis anotados antes por animal. Para cada cão, dois de três observadores identificam o modelo em movimento entre a versão adaptada, a matriz sem ajuste e um cão semelhante. Registrar também o resultado da reconstrução livre. | Confundir a matriz genérica com o indivíduo ou usar fotos reservadas para gerar. Sem vistas reservadas, fidelidade oculta fica sem comprovação. |
| Ação e aparência | Na exportação, buscar a bola, parar a meio caminho e retomar. Rever em câmera lenta os apoios e duas expressões, com luz e enquadramento fixos. Um clipe adulterado com pata deslizando e uma pele sem pigmentação precisam falhar. | Passar um defeito conhecido, perder a expressão ou apenas reabrir o GLB. O [teste de clipes](testes/movimentos.gd) sozinho não mede a atuação. |
| Aparelho | Referência proposta de GLB até 5 MB, cena até 50 mil triângulos e pelo menos 95% dos intervalos entre quadros até 20 ms durante 60 s de movimento, visando 60 quadros/s. | Exceder um limite exige rever a proposta. Simulação de tela não confirma a medição. |
| Lembrança | Com uma semente fixa e demais condições iguais, no reencontro o cachorro que brincou traz a bola. Sem o episódio ele apenas observa. Trocar de perfil não transfere a relação. | Repetir o evento duplica o efeito, a resposta muda por sorte ou depende de rede. |
| Autonomia e dados | Após instalar, abrir a frio em modo avião, jogar, fechar e reabrir. Com rede, verificar ausência de chamadas externas da interação. Recuperar uma cópia exportada após limpar os dados do Safari. | Ao faltar espaço ou interromper uma gravação, perder o estado anterior, confirmar gravação inexistente ou recorrer a uma API. |

### Referências para a revisão

| Referência | O que investigar | Limite |
| --- | --- | --- |
| [TripoSR](https://github.com/VAST-AI-Research/TripoSR) e [TRELLIS.2](https://github.com/microsoft/TRELLIS.2) | Geometria por imagem e materiais | MIT nos projetos. Conferir dependências separadamente. Os autores indicam cerca de 6 GB de memória de vídeo no primeiro e ao menos 24 GB no segundo. |
| [SAM 3D Body](https://github.com/facebookresearch/sam-3d-body) | Estrutura humana em uma foto | Licença SAM. Não é referência para o cachorro. |
| [UniRig](https://github.com/VAST-AI-Research/UniRig) | Esqueleto e pesos | Código MIT. Conferir pesos e dependências. Não garante expressões nem caminhada. |
| [llama.cpp](https://github.com/ggml-org/llama.cpp) | Fala gerada no aparelho | Motor MIT. Cada modelo tem licença própria. Desempenho no navegador do iPhone em aberto. |

**Decisões de Tales.** Escolher ou combinar as ideias de direção e esclarecer se a restrição do [guia do Blender](../../biblioteca/BLENDER.md) para fidelidade a uma pintura se estende à fotografia. Sugestão para deliberação futura, um estudo isolado com até três tentativas automáticas por foto e por método, sem alterar a regra geral. Até essa decisão, limitar o trabalho à avaliação documental. Continuam valendo a [comparação no jogo](../../biblioteca/AVATARES-3D.md) e a preservação da matriz. Sem incorporação de tecnologias, autorização de gasto, GPU paga ou publicação.

Antes de propor a implantação, a revisão deve distinguir o que já é reproduzível do que é hipótese, identificar as lacunas de fidelidade, autonomia e privacidade e avaliar se os testes podem expor um resultado ruim. A aprovação de etapa continua com Tales.
