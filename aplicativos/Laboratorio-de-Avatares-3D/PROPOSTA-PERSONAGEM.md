# De uma foto a um personagem que se lembra

**[Laboratório de Avatares 3D · #143](https://github.com/talesjacob-gif/projetos/issues/143)** · Planejamento inicial. Proposta em revisão, anterior ao plano de implantação. Nenhum recurso novo foi entregue ou testado. Valem [a etapa, as três palavras e o Reprova se do Painel](https://github.com/talesjacob-gif/projetos/issues/143#issuecomment-8225038960).

A prova que queremos fazer é simples de contar. Tales coloca uma única foto de um cachorro, testa o animal em movimento no iPhone e oferece uma bola. Quando reabre a mesma partida, o cachorro se lembra da brincadeira. Outra partida começa com a mesma aparência e uma história própria.

## O que Tales vê

Hoje, a foto vira um [retrato na ficha](editor.js). Os modelos, poses e clipes do [acervo](movimentos/README.md) já permitem comparar versões. Falta transformar a foto em um corpo animável e ligar a atuação ao que o personagem viveu.

Três experiências possíveis para Tales avaliar e combinar, mantendo a identidade atual.

- **Comparação** — arrastar o divisor entre foto, versão aprovada e proposta. Virar para o perfil revela quais formas a máquina precisou imaginar.
- **Expressividade** — oferecer a mesma bola a dois cachorros. Um corre para buscar, outro observa e só se aproxima depois de ganhar confiança.
- **Preservação** — voltar a um encontro salvo, trocar apenas um traço da ficha e repetir a cena sem apagar a história original.

A proposta reúne as três na ficha. **Estúdio → Produção → Personagens → Criar por foto** abre o Laboratório no projeto certo. Escolher a imagem inicia uma cópia de trabalho. O retorno mostra o mesmo personagem, versão e projeto. Continuam disponíveis o Acervo, as bibliotecas de movimentos e comportamentos e o editor 2D independente.

**Gerar, comparar, testar, aprovar** são ações distintas. A tela mostra o que falta, permite cancelar e conserva a última versão boa. Uma imagem insuficiente gera um motivo e a opção de tentar de novo. O teste usa uma cena isolada. Adicionar ao jogo entrega um pacote para importação explícita pelo responsável, sem escrever no jogo, publicar ou incluir o Laboratório na vitrine.

## O que significa “completo”

Uma foto é a única entrada visual obrigatória. Uma tentativa automática conta como tal só se chegar ao teste sem escultura, pintura ou ajuste manual de ossos. Mostrar em separado os resultados corrigidos à mão. Identificar as regiões ocultas como hipóteses, inclusive quando parecem convincentes.

| Capacidade | Evidência que Tales deve poder examinar |
| --- | --- |
| Corpo e anatomia | Recorte, escala e apoios. Comparar reconstrução livre com adaptação de uma matriz compatível à mesma foto. Ver a argila em oito ângulos, os sinais de identidade e as partes inventadas. |
| Aparência | Malha limpa, textura, materiais e luz comparáveis entre foto, visor e exportação. Aproximar olhos, focinho e articulações. |
| Movimento e expressão | Esqueleto, pesos e controles faciais compatíveis. Respirar, piscar, olhar, caminhar, interromper uma ação e retomar sem pés deslizando, partes soltas ou deformação visível. |
| Uso no jogo | Reabrir o Blender editável e importar o GLB com clipes e materiais no Godot. Comparar repouso e duas reações na exportação Web, inclusive no iPhone físico. Registrar tamanho, tempo de abertura, memória, fluidez e aparelho. |

A biblioteca de anatomias distingue humanos, humanoides, quadrúpedes, aves, répteis, peixes, insetos, criaturas fantásticas, robôs e objetos animados. Compatibilidade depende das juntas, limites, apoio e ações. Os [976 modelos CC0, 459 animados](PACOTES.md) são candidatos. Uma peça de cenário ou um clipe de outra espécie não garante uma matriz útil. Reaproveitar tempos de gestos quando os ossos divergem. Preservar Pasqualin V9.1 como matriz, V10 como estudo e todas as versões anteriores.

## O que faz o personagem decidir

O computador de produção prepara o corpo, os clipes, a voz opcional, as falas e a ficha editável. A história e o papel orientam os traços. Uma foto não determina temperamento, conhecimentos ou personalidade real.

O pacote aprovado tem identificador e versão, GLB, gestos, sons autorizados, regras, conhecimentos iniciais, objetivos e repertório de falas. A receita, o arquivo editável e as provas ficam no acervo autorizado. O jogador recebe apenas o necessário à partida.

- **Personalidade e emoção.** Coragem e curiosidade mudam pouco. Medo e cansaço mudam durante a cena. Confiança é específica de cada relação. O jogo traduz esses valores em postura, distância, olhar e voz.
- **Decisão.** A IA de utilidade escolhe entre ações permitidas. O planejamento por objetivos (GOAP) encadeia ações. A árvore de comportamento executa, interrompe e reavalia. Um obstáculo pode impedir que o cachorro alcance a bola. Ele deve procurar uma alternativa possível.
- **Memória.** Separar contexto imediato, episódios, conhecimento, relações e hábitos aprendidos. Guardar evento, origem, importância e efeito. Resumir ocorrências repetidas, esquecer detalhes de baixo valor e preservar marcos. Uma lembrança só nasce do que o personagem presenciou ou soube no jogo.
- **Diálogo.** Falas pré-geradas e frases montadas por regras atendem a intenções conhecidas. Um modelo de linguagem local é opcional em aparelhos compatíveis. Recebe só memórias pertinentes e propõe falas. Apenas o jogo valida fatos e ações. Sem modelo, continuam disponíveis as decisões, os gestos e o diálogo básico.

A memória pertence ao perfil, à partida e ao personagem, separada da ficha original. Oferecer exportação, recuperação e exclusão. Detectar falha de armazenamento, avisar sobre perda possível no navegador e preservar a última gravação íntegra. Uma ficha nova não apaga partidas nem migra memórias sem compatibilidade verificada.

## Limites e prova de viabilidade

- **Sem API por interação.** Com os recursos instalados, repetir o encontro em modo avião, encerrar, reabrir e observar o efeito da memória. Repetir com rede e inspecionar as solicitações para detectar chamadas indevidas. Sem substituição automática por IA remota. Medir separadamente equipamento, energia, hospedagem e geração.
- **Privacidade.** Usar referências autorizadas. Antes de transferir a foto, mostrar ao autor destino, finalidade e retenção. Processar em ambiente privado, retirar metadados, apagar temporários inclusive em falha e permitir excluir a origem. Não enviar fotos privadas, fichas com retrato incorporado, memórias ou chaves para GitHub, prévias públicas ou registros de diagnóstico.
- **Comparação honesta.** Usar as mesmas fotos autorizadas nas duas abordagens. Registrar inclusive falhas, intervenção humana, tempo e custo por resultado aproveitável. Comparar a mesma cena com e sem lembrança, mantendo os demais fatores iguais. Verificar isolamento entre partidas e recuperação após interrupção. Teste simulado e teste físico recebem registros distintos.

### Referências para a revisão

| Referência | O que investigar | Limite |
| --- | --- | --- |
| [TripoSR](https://github.com/VAST-AI-Research/TripoSR) e [TRELLIS.2](https://github.com/microsoft/TRELLIS.2) | Geometria por imagem e materiais | MIT nos projetos. Conferir dependências separadamente. Os autores indicam cerca de 6 GB de memória de vídeo no primeiro e ao menos 24 GB no segundo. |
| [SAM 3D Body](https://github.com/facebookresearch/sam-3d-body) | Estrutura humana em uma foto | Licença SAM. Não é referência para o cachorro. |
| [UniRig](https://github.com/VAST-AI-Research/UniRig) | Esqueleto e pesos | Código MIT. Conferir pesos e dependências. Não garante expressões nem caminhada. |
| [llama.cpp](https://github.com/ggml-org/llama.cpp) | Fala gerada no aparelho | Motor MIT. Cada modelo tem licença própria. Desempenho no navegador do iPhone em aberto. |

Nenhuma tecnologia foi incorporada. O [guia do Blender](../../biblioteca/BLENDER.md) ainda exige parar e avisar diante de personagem expressivo fiel a uma pintura. A [comparação no jogo](../../biblioteca/AVATARES-3D.md) permanece obrigatória. O estudo não altera essas regras ou autoriza gasto, contratação, uso de GPU paga ou publicação.

Antes de propor a implantação, a revisão deve distinguir o que já é reproduzível do que é hipótese, identificar as lacunas de fidelidade, autonomia e privacidade e avaliar se os testes podem expor um resultado ruim. A aprovação de etapa continua com Tales.
