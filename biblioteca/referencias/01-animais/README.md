# 01 · Anatomia e comportamento animal

[Seis áreas](../../REFERENCIAS.md) · [Medições do Pinguim E](../06-projetos/pinguim-e.md)

## Quanto tempo a pata fica no chão?

O primeiro estudo procura um filhote de pinguim-imperador (*Aptenodytes forsteri*) andando em piso plano. Idade, velocidade e tipo de piso afetam a comparação. Separe caminhada normal, corrida, escorregão e parada.

### AnimalTrack

O [catálogo de Hao Zhai no fork do Estúdio](https://github.com/talesjacob-gif/awesome-behavior-datasets/blob/db359f7227caf29e7f393ab3f9af6515aa049924/README.md#animaltrack) cita pinguins. A [página de acesso do AnimalTrack](https://hengfan2010.github.io/projects/AnimalTrack/download.html) lista a categoria *Penguin*. O conjunto acompanha indivíduos por caixas e identificadores. Isso permite localizar uma ave no quadro, mas uma caixa em torno do corpo não informa quando os dedos saem do chão. Espécie, idade e visibilidade das patas ainda precisam de confirmação.

**Uso no Estúdio** · Apenas uma pista de pesquisa. [Zhang e colaboradores](https://hengfan2010.github.io/projects/AnimalTrack/) indicam CC BY 4.0 para as anotações e oferecem o conjunto para pesquisa não comercial. Os direitos das filmagens pertencem a terceiros. Nenhum vídeo ou anotação foi incorporado. Procure uma gravação própria ou com autorização compatível antes de calibrar a marcha para o jogo.

## Como observar uma gravação autorizada

O [leitor do Estúdio](../../../ferramentas/estudio-personagens/pinguim-e/README.md#medir-a-marcha-em-vídeo) calcula a fração de apoio pelas marcações manuais sem enviar o vídeo.

1. Busque dois trechos contínuos de 10 a 30 segundos a 1×, um de perfil e outro de frente. Registre a procedência, as permissões, a taxa de quadros e o piso. Evite cortes, câmera lenta sem a velocidade original e patas ocultas.
2. De perfil, escolha uma pata. Marque o primeiro quadro de contato **C**, o primeiro fora do chão **S** e o próximo contato **R** da mesma pata. Se o evento estiver encoberto, descarte o ciclo. Para vídeo com taxa variável, use os tempos de apresentação.
3. Calcule a fração em apoio com `100 × (S − C) / (R − C)`. Registre pelo menos três ciclos por pata e indique a faixa encontrada. Compare com o [estudo do filhote](../06-projetos/pinguim-e.md#marcha) em ritmo semelhante.
4. De frente, observe onde o peito está em relação às patas no meio do apoio. Marque a direção da inclinação, o atraso da cabeça e a abertura das nadadeiras. Compare a largura do deslocamento com a largura do peito no mesmo plano.

| Trecho e lado | C | S | R | Apoio (%) | Piso, ritmo e visibilidade |
| --- | --- | --- | --- | --- | --- |
| A preencher com filmagem autorizada | — | — | — | — | — |

Para investigar outras espécies, consulte também o [Animal Kingdom](https://github.com/sutdcv/Animal-Kingdom). Verifique a espécie no material e os termos do formulário de acesso antes de selecionar os trechos.
