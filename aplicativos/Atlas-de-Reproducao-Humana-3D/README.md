# Atlas de Reprodução Humana em 3D

Atlas de consulta para profissional de saúde. A tela inicial tem duas entradas, Feminino e Masculino. Do corpo, a pessoa mergulha num órgão e chega às células, uma tela por etapa. Está em fase de [protótipo](PROTOTIPO.md).

## Como usar

- Um dedo gira, dois dedos aproximam, um toque na estrutura abre a ficha. Tocar de novo na aba aberta volta ao enquadramento inicial.
- Os círculos azuis sobre os órgãos mergulham no microscópico: testículo (túbulo seminífero), epidídimo (espermatozoide), ovário (ovócito), tuba (fecundação) e útero (blastocisto). O nome no alto à esquerda sobe um degrau. O aparelho só desenha a etapa aberta.
- A ficha traz função, vascularização, inervação e correlação clínica, cada campo com a fonte. Fechar volta ao mesmo ponto de vista.
- No espermatozoide e no ovócito, o zoom é contínuo, na mesma imagem. No primeiro, abrem a peça intermediária, a mitocôndria e a cauda. No segundo, a metade da frente se abre e mostra o fuso, os grânulos corticais, as microvilosidades e as mitocôndrias. Afastar fecha. O botão Ver por dentro, na ficha, leva a câmera até a parte.
- Aproximar, Isolar e Ocultar ficam na ficha. As camadas, partes e etapas ficam embaixo, todas à vista. A lupa busca por nome em português, latim ou inglês.

- No microscópico, o botão Nave liga o voo livre. O manche acelera, Subir e Descer movem na vertical, Frear para, e arrastar a tela olha em volta. Sem frear, a nave segue no embalo. A membrana deixa passar; o tecido sólido segura. O som dos propulsores tem botão para desligar.

## Aparência

Tema próprio, separado da identidade do Estúdio, por decisão do Tales em 28/12/2026: fundo preto, cinzas neutros e um azul claro. As cores ficam no começo de `src/estilo.css`.

## Como rodar

Página estática, sem instalação e sem compilar. Na pasta do aplicativo:

```
python3 -m http.server 8000
```

Abrir `http://localhost:8000`. O teste de tela usa Playwright: `node testes/tela.cjs [pasta das capturas]`. Ele inclui `testes/volumes.js`, que confere se algum volume das células e do embrião atravessa outro.

## Onde fica cada coisa

| Pasta | Conteúdo |
|---|---|
| `src/` | Tela, câmera, materiais e os modelos de células, feitos por código. `viagem.js` é a cena da tela inicial, `prumo.js` lê a inclinação do aparelho para ela, `nave.js` é o voo e `som.js`, o som dos propulsores, gerado pelo aparelho, sem arquivo de áudio. `tubulo.js` é o túbulo seminífero. O mergulho fica em `app.js` |
| `modelos/` | Os dois corpos, em GLB, gerados pela receita |
| `dados/fichas.json` | Textos e fontes, gerados pela receita. Não editar à mão |
| `receita/fichas.py` | Onde os textos e as fontes são editados, e onde se diz de que órgão sai cada cena (`LUGARES` e `ORGAO`). Falha se um campo clínico ficar sem fonte ou se uma ficha do corpo não tiver as quatro seções. O que não se aplica ou está pendente precisa ser declarado |
| `receita/preparar_modelos.py` | Baixa as peças dos acervos e monta os modelos. Pede `numpy scipy trimesh fast-simplification rtree scikit-image` |
| `receita/pasta_de_teste.py` | Monta a pasta do link privado de teste |
| `bibliotecas/three/` | three.js 0.180 |

Origem e licença dos modelos: [LICENCAS.md](LICENCAS.md).
