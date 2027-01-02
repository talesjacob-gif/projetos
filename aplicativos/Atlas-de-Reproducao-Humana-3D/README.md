# Atlas de Reprodução Humana em 3D

Atlas de consulta para profissional de saúde. A tela inicial tem duas entradas, Feminino e Masculino. Do corpo, a pessoa mergulha num órgão e chega às células, uma tela por etapa. Está em fase de [protótipo](PROTOTIPO.md).

## Como usar

- Um dedo gira, dois dedos aproximam, um toque na estrutura abre a ficha. Tocar de novo na aba aberta volta ao enquadramento inicial.
- Os círculos sobre os órgãos mergulham no microscópico: testículo (o órgão em corte, depois o túbulo seminífero e o espermatozoide), ovário (o órgão em corte, depois o folículo maduro e o ovócito). Na tuba uterina, o órgão aberto, a parede cortada e as células do epitélio. No útero, o órgão em corte, o endométrio e as células dele. O caminho no alto à esquerda volta a qualquer camada já atravessada. O aparelho só desenha a etapa aberta.
- No corpo feminino, Primeiros dias abre a linha do tempo, separada do mergulho: toca um filme de cerca de 25 segundos: o folículo, a ovulação, a fecundação, as divisões e a implantação, numa imagem contínua. A barra vai a qualquer dia, o desenho da etapa acende conforme o filme anda, tocar numa estrutura pausa e abre a ficha, e o mapa pequeno mostra o lugar no corpo.
- No túbulo seminífero, Isolar tira tudo em volta e abre só o espermatozoide.
- Na barra do alto, com Inteiro e Cortes, Formação no embrião começa pelo embrião inteiro, abre as camadas até as gônadas e os ductos, e mostra como eles seguem para menino ou menina, da semana 6 à 12. A outra aba mostra o outro sexo desde o começo da linha do tempo. A ficha do órgão adulto leva à estrutura que o originou, e a da estrutura leva ao órgão.
- A ficha traz função, vascularização, inervação e correlação clínica, cada campo com a fonte. Fechar volta ao mesmo ponto de vista.
- No espermatozoide e no ovócito, o zoom é contínuo, na mesma imagem. No primeiro, abrem a peça intermediária, a mitocôndria e a cauda. No segundo, a metade da frente se abre e mostra o fuso, os grânulos corticais, as microvilosidades e as mitocôndrias. Afastar fecha. O botão Ver por dentro, na ficha, leva a câmera até a parte.
- No corpo, Cortes (De lado e De frente) abre o corpo, desenha a parede e a textura de cada parte cortada (ilustrativas, com a pele transparente e, na ficha, o campo No corte com a fonte das camadas) e escreve o nome de cada estrutura, ligado por uma linha. Tocar no nome abre a ficha, e Ocultar nomes deixa a imagem limpa. A barra ao lado leva o corte a outro ponto. Trocar de aba mantém o corte, para comparar os dois corpos. Inteiro devolve as camadas de antes.
- São seis camadas no corpo: pele, músculos, ossos, órgãos reprodutores, vias urinárias e reto, vasos e ligamentos. Com o corpo inteiro, a pele é transparente.
- Aproximar, Isolar e Ocultar ficam na ficha. As camadas, partes e etapas ficam embaixo, todas à vista. A lupa busca por nome em português, latim ou inglês.

- No microscópico, o botão Nave liga o voo livre. O manche acelera, Subir e Descer movem na vertical, arrastar a tela olha em volta, e a nave freia sozinha quando o manche é solto. A membrana deixa passar; o tecido sólido segura. O som dos propulsores tem botão para desligar.

## Sem internet e Tela de Início

Depois da primeira abertura completa, o atlas abre sem rede. No iPhone, abra no Safari, toque em Compartilhar e em Adicionar à Tela de Início. Com internet, a rede vale primeiro, e a versão nova chega sozinha. `sw.js` tem a lista dos arquivos guardados: arquivo novo do aplicativo entra nela.

O ícone está em `icone/`. A fonte é `icone.svg`, e as reduções saem de `python3 central/icones.py aplicativos/Atlas-de-Reproducao-Humana-3D`, na raiz do repositório.

## Aparência

Tema próprio, separado da identidade do Estúdio, por decisão do Tales em 28/12/2026: na época de fundo preto. Na Produção, o Tales escolheu o visual claro e quente descrito em [arte.md](arte.md). As cores e as letras ficam no começo de `src/estilo.css`.

## Como rodar

Página estática, sem instalação e sem compilar. Na pasta do aplicativo:

```
python3 -m http.server 8000
```

Abrir `http://localhost:8000`. O teste de tela usa Playwright: `node testes/tela.cjs [pasta das capturas]`. Ele inclui `testes/volumes.js`, que confere se algum volume das células e do embrião atravessa outro.

## Onde fica cada coisa

| Pasta | Conteúdo |
|---|---|
| `src/` | Tela, câmera, materiais e os modelos de células, feitos por código. `nave.js` é o voo e `som.js`, o som dos propulsores, gerado pelo aparelho, sem arquivo de áudio. `testiculo.js` é o testículo em corte, `ovario.js`, o ovário em corte e o folículo maduro, `tuba.js` e `utero.js`, as três camadas da tuba e do útero, `formas.js`, as peças comuns a esses cortes, `tubulo.js` é o túbulo seminífero, `formacao.js`, a formação dos órgãos no embrião, e `filme.js`, o filme da ovulação à implantação. `corte.js` é o corte do corpo e a escolha dos nomes à vista. O mergulho fica em `app.js` |
| `fontes/`, `img/` | As letras (Sora e Fraunces) e a imagem da tela inicial |
| `modelos/` | Os dois corpos e o embrião, em GLB, gerados pela receita |
| `dados/fichas.json` | Textos e fontes, gerados pela receita. Não editar à mão |
| `receita/fichas.py` | Onde os textos e as fontes são editados, e onde se diz de que órgão sai cada cena (`LUGARES` e `ORGAO`), os textos das linhas do tempo (`SEMANAS` e `DIAS`) e a ligação entre embrião e adulto (`ADULTO` e `ORIGEM`). Falha se um campo clínico ficar sem fonte ou se uma ficha do corpo não tiver as quatro seções. O que não se aplica ou está pendente precisa ser declarado |
| `painel/` | O que o Tales vê no Painel: todas as telas (`visual.html`), o vídeo e os sons. `node painel/capturar.cjs` refaz as telas e o vídeo; rode depois de mudar o visual |
| `receita/preparar_modelos.py` | Baixa as peças dos acervos e monta os modelos. Pede `numpy scipy trimesh fast-simplification rtree scikit-image` |
| `receita/embriao.py` | Modela o embrião da 6ª semana, por fora e por dentro, e grava `modelos/embriao.glb` |
| `receita/pasta_de_teste.py` | Monta a pasta do link privado de teste |
| `bibliotecas/three/` | three.js 0.180 |

Origem e licença dos modelos: [LICENCAS.md](LICENCAS.md).
