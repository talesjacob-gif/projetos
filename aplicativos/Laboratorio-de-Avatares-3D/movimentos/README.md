# Biblioteca 3D do Estúdio

No Laboratório, escolha **Acervo → Biblioteca 3D**. Use **Pasqualin**, **Pinguim** ou **Kenney**. Toque em um movimento, pause, arraste o tempo e gire o modelo. O seletor de velocidade vai de ¼× a 1,5×. A preferência de movimento reduzido inicia a reprodução pausada. O endereço acompanha o modelo e o clipe. **Baixar GLB** inclui todos os clipes daquele modelo.

## O que está no repositório

| Origem | Material | Onde aproveitar |
| --- | --- | --- |
| [Pasqualin V10](../pasqualin/v10) | Observação, respiração, captura, surpresa, frustração e comemoração | Teste de atuação do Estúdio. A [V9.1](../pasqualin/v9.1) continua sendo a matriz e a versão da partida. |
| [Pinguim C](../acervo/pinguim.glb) | Respiração e olhar, vergonha, pulo | Os três clipes usam o esqueleto C. A marcha do [estudo E](../pinguim/web/movimento.js) tem controles próprios. |
| [Kenney](kenney) | 15 modelos CC0 com a textura incorporada | O personagem tem repouso, caminhada e salto. A pose técnica `static` permanece no GLB. Os outros 14 arquivos são objetos ou peças de cenário. |
| [Seis coleções CC0](../colecoes) | 976 modelos de Kayquer e Kay Lousberg | Toque em **Explorar 6 coleções** para buscar, girar e baixar as peças. 459 têm animações. |
| [Comportamento animal](https://github.com/talesjacob-gif/awesome-behavior-datasets) | Índice de gravações e dados de pesquisa | Use para estudar postura e ritmo. Confira a licença e os direitos de cada fonte antes de utilizar material no projeto. |

## Reutilizar um gesto

1. Para usar o mesmo personagem, importe o GLB no Godot e encontre o `AnimationPlayer` da cena importada. Use `play("observar")` ou `play("capturar")` no Pasqualin. Marque os ciclos contínuos como repetição na importação. Dispare reações uma vez e retorne ao repouso. Se o motor controlar o olhar em tempo real, retire as trilhas dos olhos do clipe concorrente.
2. Para outra anatomia, parta de [gestos.json](gestos.json). Cada gesto tem duração em segundos e pares `[fase, intensidade]`. As fases 0 e 1 representam a pose de repouso. O trecho entre duas chaves acelera e desacelera de maneira suave. Conserve os tempos relativos e atribua os canais às articulações e formas do novo modelo. Calibre o limite de cada movimento. Um quadrúpede precisa de apoios diferentes dos de um bípede.
3. Na [receita](animar.py), `curva` calcula o ritmo. A classe `Pasqualin` associa esse ritmo às pálpebras, ao olhar independente, à mandíbula, ao papo, à língua, à cabeça, ao tronco e à cauda. As patas flexionam com a transferência de peso e os dedos mantêm contato. A captura tem uma trajetória definida no clipe. Para atingir um alvo móvel na partida, o jogo precisará calcular a direção e o alcance a cada ataque. A V10 ainda não tem caminhada.
4. Compare o repouso com o visor aprovado. Pause na preparação, no alcance máximo e na volta do movimento. Confira os dois perfis, os apoios e as emendas. Repita o [controle de fidelidade](../../../biblioteca/AVATARES-3D.md#fidelidade-entre-visor-e-jogo) no jogo exportado antes de substituir a versão aprovada.

## Reproduzir os arquivos

Na pasta do Laboratório, em um checkout completo, use Python com NumPy, Blender 5.3.1 e um projeto Godot temporário. A receita de animação parte do GLB exportado pela [receita V9.1 do Blender](../pasqualin/v9.1/pasqualin.py). A cópia editável é uma importação do GLB animado. Para editar o material original do Blender, conserve a matriz V9.1.

```sh
python3 movimentos/glb.py
python3 movimentos/animar.py
blender --background --factory-startup --python movimentos/blender.py
mkdir -p /tmp/ensaio-3d
printf 'config_version=5\n' > /tmp/ensaio-3d/project.godot
godot --headless --path /tmp/ensaio-3d --script "$PWD/testes/movimentos.gd" -- "$PWD"
```

Em um servidor local do Laboratório, rode `python3 testes/biblioteca_3d.py http://127.0.0.1:8000/` com Playwright e Chromium. O teste compara o repouso da V10 com a V9.1, verifica o retorno dos gestos à pose inicial, os 15 arquivos da Kenney, a troca de personagem, o controle do tempo e o download. A V10 tem 49.964 triângulos, incluindo a língua. Falta medir o desempenho no iPhone físico.
