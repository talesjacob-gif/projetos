# Exemplo de modelo feito no Blender

Uma chave antiga construída por receita, sem abrir o programa. Serve de ponto de partida para outros objetos. Quando usar o Blender está no [guia](../../BLENDER.md).

![A chave atual e a do Blender, de perto à esquerda e no tamanho do jogo à direita](comparacao.jpg)

| Arquivo | O que é |
| --- | --- |
| [chave.py](chave.py) | A receita. `blender chave.py` gera o modelo em poucos segundos |
| [chave.glb](chave.glb) | O modelo pronto, com 8.288 triângulos |

O que dá para aproveitar da receita:

- `tubo` faz curvas e arabescos, `torno` faz peças torneadas e `placa` faz chapas recortadas, com bordas chanfradas.
- A cabeça junta várias peças numa só, com emendas macias (`REMESH`), e depois fica leve (`DECIMATE`).
- A sombra dos cantos vai gravada nos vértices, na cor do modelo. Para aparecer, o material do Godot precisa usar a cor do vértice (`COLOR`).

O modelo usa as medidas e o eixo do Molho de Chaves, com o Y para cima. Por isso exporta com `export_yup=False`. Num modelo feito do jeito normal do Blender, com o Z para cima, deixar `export_yup=True`.

Feito pelo Estúdio. A chave não entrou no jogo.
