# Atlas de Reprodução Humana em 3D

Atlas de consulta para profissional de saúde. Mostra o sistema reprodutor feminino, o masculino e as etapas do espermatozoide e do ovócito até a implantação. Está em fase de [protótipo](PROTOTIPO.md).

## Como usar

- Um dedo gira, dois dedos aproximam, um toque na estrutura abre a ficha.
- A ficha traz função, vascularização, inervação e correlação clínica, cada campo com a fonte. Fechar volta ao mesmo ponto de vista.
- No espermatozoide e no ovócito, o zoom é contínuo, na mesma imagem. No primeiro, abrem a peça intermediária, a mitocôndria e a cauda. No segundo, a metade da frente se abre e mostra o fuso, os grânulos corticais, as microvilosidades e as mitocôndrias. Afastar fecha. O botão Ver por dentro, na ficha, leva a câmera até a parte.
- Aproximar, Isolar e Ocultar ficam na ficha. As camadas ficam embaixo. A lupa busca por nome em português, latim ou inglês.

## Como rodar

Página estática, sem instalação e sem compilar. Na pasta do aplicativo:

```
python3 -m http.server 8000
```

Abrir `http://localhost:8000`. O teste de tela usa Playwright: `node testes/tela.cjs [pasta das capturas]`. Ele inclui `testes/volumes.js`, que confere se algum volume das células e do embrião atravessa outro.

## Onde fica cada coisa

| Pasta | Conteúdo |
|---|---|
| `src/` | Tela, câmera, materiais e os modelos de células, feitos por código |
| `modelos/` | Os dois corpos, em GLB, gerados pela receita |
| `dados/fichas.json` | Textos e fontes, gerados pela receita. Não editar à mão |
| `receita/fichas.py` | Onde os textos e as fontes são editados. Falha se um campo clínico ficar sem fonte ou se uma ficha do corpo não tiver as quatro seções. O que não se aplica ou está pendente precisa ser declarado |
| `receita/preparar_modelos.py` | Baixa as peças dos acervos e monta os modelos. Pede `numpy scipy trimesh fast-simplification rtree scikit-image` |
| `receita/pasta_de_teste.py` | Monta a pasta do link privado de teste |
| `bibliotecas/three/` | three.js 0.180 |

Origem e licença dos modelos: [LICENCAS.md](LICENCAS.md).
