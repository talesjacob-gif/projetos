# Guia do Blender

O Blender cria os modelos 3D que entram no Godot. Vale para qualquer IA. É uma ferramenta de apoio: o jogo continua sendo feito no [Godot](GODOT.md), e a arte continua seguindo o [guia de arte](ARTE.md).

## 1. Quando usar

A regra é uma só: **usar o Blender apenas quando o jogador vai notar a diferença no celular.**

| Situação | O que usar |
| --- | --- |
| Jogo em 2D com imagem aprovada | A própria imagem. Sem Blender |
| Animar personagem 2D | [Estúdio de Personagens](../ferramentas/estudio-personagens/README.md) |
| Protótipo de jogo Grande | Formas simples do Godot. Sem Blender |
| Peça 3D simples, ou que aparece pequena na tela | Formas do Godot, por código |
| Forma que o jogo calcula, como um aro que abre de tamanhos diferentes | Código do Godot |
| Objeto ou cenário 3D com detalhe, visto de perto, girado ou em destaque | **Blender** |
| Vários ângulos do mesmo objeto para um jogo 2D, com a mesma luz e proporção | **Blender**, se o pedido permitir imagem feita em 3D |
| Personagem 3D simples, de formas geométricas na própria arte aprovada | **Blender**, com o teste da seção 4 antes de seguir |
| Personagem 3D expressivo, fiel a uma pintura | Parar e avisar o Tales. Ver seção 5 |

Antes de abrir o Blender, responder às três perguntas. Se alguma resposta for não, não usar:

1. A issue pede 3D, ou o Tales aprovou o uso de 3D?
2. No tamanho em que a peça aparece no iPhone, dá para ver o detalhe a mais?
3. O Godot sozinho não resolve com qualidade parecida?

Num jogo que já existe, trocar uma peça por modelo do Blender é mudança de visual. Só com o ok do Tales.

## 2. Como trabalhar

O Tales não precisa abrir o Blender. A IA escreve uma **receita**, que é um arquivo Python que constrói o modelo do zero, e o Tales aprova imagens.

1. Abrir `arte/referencia.jpg` e listar as peças 3D, com o tamanho em que cada uma aparece na tela.
2. Escrever a receita. Medidas e cores ficam em constantes, com nomes em português, como manda o guia do Godot.
3. Rodar a receita. Ela gera o `.glb`, que é o formato que o Godot abre.
4. Pôr o modelo no jogo e conferir como manda a seção 4.
5. Ajustar pela receita e gerar de novo. Não corrigir o `.glb` à mão.

**Versão: Blender 5.3.1.** Trocar de versão é decisão do Tales, aqui e em `claude.yml`, juntos.

- **Na automação do GitHub:** o comando `blender receita.py` já existe. Ele baixa o Blender no primeiro uso, cerca de 430 MB, e as próximas vezes na mesma rodada são imediatas. Jogo que não usa não baixa nada.
- **Em outro computador:** com Python 3.13, `pip install bpy==5.3.1` e depois `python receita.py`. O Blender instalado também serve: `blender --background --python receita.py`.

Se o Blender não instalar, avisar na issue. Não trocar o modelo por formas básicas sem dizer.

Começar pelo [exemplo da chave](exemplos/modelo_blender), que traz uma receita completa e testada.

## 3. Arquivos e regras do modelo

```
jogos/Categoria/Nome-do-Jogo/
  modelos-3d/          fora da pasta godot/
    chave.py           a receita, sempre guardada
  godot/
    modelos/chave.glb  o que o jogo usa
```

- **Nunca pôr arquivo `.blend` dentro de `godot/`.** O Godot tenta abrir esse arquivo com um Blender instalado e pode falhar ao importar.
- Guardar o `.blend` em `modelos-3d/` só se alguém tiver editado o modelo à mão. Senão, a receita basta. Não guardar `.blend1`, que é cópia automática.
- **Leve para o iPhone.** Ponto de partida: até 10 mil triângulos num objeto de destaque, 2 mil num objeto comum e 50 mil na tela toda. São limites de trabalho do Estúdio, ainda não medidos no aparelho. Passar deles só com motivo e teste.
- Uma malha e um material por objeto, sempre que der. Peças que se mexem separadas ficam em objetos separados, com o ponto de giro no lugar certo.
- Texturas de até 1024 pixels, em **Lossless**, como no guia do Godot. Preferir cor e sombra gravadas nos vértices, que quase não pesam.
- Exportar **sem compressão Draco nem Meshopt**, para o arquivo abrir em qualquer lugar.
- Escala e rotação aplicadas antes de exportar, com a frente e o tamanho já certos para o jogo.
- Luz e reflexo do Blender não vão para o jogo. O que vale é como a peça aparece no Godot, no renderizador Compatibilidade.
- Num quebra-cabeça de encaixe, as medidas que o jogo usa para jogar não mudam. O modelo novo respeita as antigas.

## 4. Conferir antes de entregar

- Comparar, lado a lado, o modelo com a imagem aprovada **no tamanho em que ele aparece no jogo**, e não só de perto.
- Se estiver substituindo uma peça, comparar também com a antiga. Se de longe ficarem iguais, manter a antiga.
- Girar o modelo. Procurar buraco, ponta cortada, face virada, emenda e sombra manchada.
- Contar os triângulos e ver o tamanho do `.glb`. Anotar os dois na resposta da issue.
- Importar e exportar no Godot sem erro.
- Dizer o que falta conferir no iPhone.

Três versões sem chegar perto da imagem aprovada: parar e avisar, com as opções. Não insistir gastando crédito.

## 5. Personagens, modelos prontos e licença

**Personagem fiel a uma pintura é o ponto fraco da receita por código.** Rosto, expressão e tecido raramente saem bem. Nesse caso, parar antes de produzir e oferecer ao Tales:

- A. Fazer o jogo em 2D, com a própria pintura.
- B. Contratar um artista 3D.
- C. Usar um modelo pronto, com licença que permita vender o jogo.

O Blender é gratuito, e o que se cria nele pode ser vendido. Modelo, textura ou complemento de outra pessoa tem licença própria: conferir se permite uso comercial, guardar a licença na pasta do jogo e citar a origem no README dele. Na dúvida, não usar.

## 6. O que o primeiro teste ensinou

Em 27/12/2026, o primeiro estudo da chave do Molho de Chaves no Blender foi comparado com a versão feita por código.

- De perto, a diferença era clara. No tamanho do jogo, quase sumia. Esse primeiro estudo ficou fora do jogo.
- O peso ficou parecido, perto de 8 mil triângulos, com um arquivo de 184 KB.
- Foram três versões até o desenho ficar bom: a primeira tinha o miolo embolado, e a segunda, pontas que pareciam quebradas. Olhar a imagem a cada versão foi o que resolveu.
- A comparação inicial usou uma página de teste com o mesmo cálculo de metal do jogo.

Depois, o [PR #122](https://github.com/talesjacob-gif/projetos/pull/122) incorporou ao jogo uma nova chave com 6.268 triângulos. A [comparação nas fases 1 e 12](../jogos/Quebra-cabeca/Molho-de-Chaves/provas/chaves.jpg) mostra os vãos do trevo e os dentes. O encaixe foi testado no Godot e a imagem conferida no Chromium. Ainda falta avaliar o resultado no iPhone físico. Veja a [ficha de Molho de Chaves](referencias/06-projetos/molho-de-chaves.md).
