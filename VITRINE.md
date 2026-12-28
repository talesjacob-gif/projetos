# Vitrine do Estúdio

A [vitrine](https://talesjacob-gif.github.io/projetos/) lê o arquivo local `catalogo.json`. Compartilhar usa a pasta da página em que o jogo foi aberto. No iPhone, abra no Safari e escolha Compartilhar → Adicionar à Tela de Início.

## Como um jogo novo entra na vitrine

Não precisa editar a vitrine. Na pasta do jogo, coloque dois arquivos:

1. `vitrine.json` — a ficha do jogo na vitrine:

```json
{
  "nome": "Nome que aparece na vitrine",
  "tag": "Casual • Bichinho virtual",
  "frase": "Uma frase curta sobre o jogo.",
  "capa": "capa.svg"
}
```

2. `capa.svg` — capa quadrada, dentro da mesma pasta.

Depois do aceite e do merge, o [fluxo de publicação](central/README.md#publicação-em-projetos) usa `central/vitrine.py` para validar a exportação Godot. A lista de arquivos HTML antigos é fechada. A geração de prévias copia somente os 15 arquivos de execução. Um projeto sem ficha, com `PROTOTIPO.md` ou em `aplicativos/` fica fora do catálogo.

Retirar a ficha retira a entrada na próxima geração. Arquivos já publicados continuam acessíveis pelo endereço. Para retirá-los, revise os links antigos e o histórico público separadamente.
