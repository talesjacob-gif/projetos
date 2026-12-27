# 01 · Anatomia e comportamento animal

[Seis áreas](../../REFERENCIAS.md) · [Medições do Pinguim E](../06-projetos/pinguim-e.md)

## Quanto tempo a pata fica no chão?

O primeiro estudo procura um filhote de pinguim-imperador (*Aptenodytes forsteri*) andando em piso plano. Idade, velocidade e tipo de piso afetam a comparação. Separe caminhada normal, corrida, escorregão e parada.

### Busca por filmagens do filhote

| Material | O que foi verificado | Como avaliar |
| --- | --- | --- |
| [Primeiros passos na natureza · vídeo indicado](https://www.youtube.com/watch?v=wCvWEY2h3o8) | A [página que incorpora o vídeo](https://github.com/yhtan-dev/webdeva2/blob/fecebb6d5c2d1755516db0a1e925d12d619e9a29/index.html#L124-L131) o descreve como os primeiros passos de um filhote de pinguim-imperador. Título oficial, autoria, imagens e licença ainda não foram confirmados. | Priorizar a inspeção de perfil. Separar desequilíbrios das primeiras tentativas e uma sequência de marcha sustentada. |
| [Life in the Colony · Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Life_in_the_Colony.ogv) | [Créditos de terceiros](https://github.com/freezer71/capy-motion/blob/52d1e6dcdeb7affe0cec3d0313515ff014d4bc54/showcase/CREDITS.md) citam Christopher Michel, uma colônia de pinguins-imperadores e CC BY 2.0. | Confirmar na fonte a licença e se um filhote anda com as patas visíveis. Uma vista geral da colônia pode ocultar o apoio. |
| [ASAC 1148 · catálogo do acervo australiano](https://github.com/opengeos/NASA-CMR-STAC/blob/48fda842c0c6fee9de14a5361aec16df719c8c04/datasets/ASAC_1148_video_audio_2.json) | O catálogo descreve gravações digitalizadas em 2021 e aponta para o [acervo de vídeo e áudio](https://data.aad.gov.au/eds/5251/download). O [estudo associado](https://github.com/opengeos/NASA-CMR-STAC/blob/48fda842c0c6fee9de14a5361aec16df719c8c04/datasets/heliemps_1.json) identifica filhotes da espécie e relata que 69% andaram ou correram quando um helicóptero se aproximou. | Identificar a tomada e as condições de uso. Procurar um trecho anterior à aproximação. Excluir fuga, corrida e agitação das nadadeiras induzida pelo ruído da referência de marcha tranquila. |

Esta triagem se baseia em descrições e registros de catálogo. Ainda não há um ciclo medido em filmagem real. Nenhum desses materiais foi incorporado ao personagem ou ao jogo.

### AnimalTrack

O [catálogo de Hao Zhai no fork do Estúdio](https://github.com/talesjacob-gif/awesome-behavior-datasets/blob/db359f7227caf29e7f393ab3f9af6515aa049924/README.md#animaltrack) cita pinguins. A [página de acesso do AnimalTrack](https://hengfan2010.github.io/projects/AnimalTrack/download.html) lista a categoria *Penguin*. O conjunto acompanha indivíduos por caixas e identificadores. Isso permite localizar uma ave no quadro, mas uma caixa em torno do corpo não informa quando os dedos saem do chão. Espécie, idade e visibilidade das patas ainda precisam de confirmação.

**Uso no Estúdio** · Apenas uma pista de pesquisa. [Zhang e colaboradores](https://hengfan2010.github.io/projects/AnimalTrack/) indicam CC BY 4.0 para as anotações e oferecem o conjunto para pesquisa não comercial. Os direitos das filmagens pertencem a terceiros. Nenhum vídeo ou anotação foi incorporado. Procure uma gravação própria ou com autorização compatível antes de calibrar a marcha para o jogo.

## Como observar uma gravação autorizada

O [leitor do Estúdio](../../../ferramentas/estudio-personagens/pinguim-e/README.md#medir-a-marcha-em-vídeo) calcula a fração de apoio pelas marcações manuais sem enviar o vídeo.

1. Busque dois trechos contínuos de 10 a 30 segundos a 1×, um de perfil e outro de frente. Registre a procedência, as permissões, a taxa de quadros e o piso. Evite cortes, câmera lenta sem a velocidade original e patas ocultas.
2. De perfil, escolha uma pata. Marque o primeiro quadro de contato **C**, o primeiro fora do chão **S** e o próximo contato **R** da mesma pata. Se o evento estiver encoberto, descarte o ciclo. Para vídeo com taxa variável, use os tempos de apresentação.
3. Calcule a fração em apoio com `100 × (S − C) / (R − C)`. Registre pelo menos três ciclos por pata e indique a faixa encontrada. Em uma sequência contínua, calcule a cadência em passos por minuto com `120 × número de ciclos / duração total em segundos`. Se houver uma interrupção ou um apoio oculto, comece uma sequência nova. Compare com o [estudo do filhote](../06-projetos/pinguim-e.md#marcha) em ritmo semelhante.
4. De frente, observe onde o peito está em relação às patas no meio do apoio. Marque a direção da inclinação, o atraso da cabeça e a abertura das nadadeiras. Compare a largura do deslocamento com a largura do peito no mesmo plano.

| Trecho e lado | C | S | R | Apoio (%) | Piso, ritmo e visibilidade |
| --- | --- | --- | --- | --- | --- |
| A preencher com filmagem autorizada | — | — | — | — | — |

Para investigar outras espécies, consulte também o [Animal Kingdom](https://github.com/sutdcv/Animal-Kingdom). Verifique a espécie no material e os termos do formulário de acesso antes de selecionar os trechos.
