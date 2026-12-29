# Vitrine

A [vitrine](https://talesjacob-gif.github.io/projetos/) lê `catalogo.json` para jogos e `aplicativos.json` para aplicativos. Compartilhar usa a pasta da página de cada item. No iPhone, abra no Safari e escolha Compartilhar → Adicionar à Tela de Início.

## Aplicativos

Inclua em `aplicativos.json` a pasta pública com `index.html`, o nome, a frase, a capa de `capas/` e o indicador `prototipo`. Use letras sem acento, números, traços ou sublinhados no nome da pasta. Protótipo novo não entra na vitrine: fica no pull request aberto e aparece em Em teste na Central, sem merge. O indicador `prototipo` como `true`, junto de `PROTOTIPO.md`, vale só para os que já estão publicados. Não cadastre ferramentas internas ou aplicativos sem versão web. A Central usa o mesmo cadastro e confere o arquivo de entrada no GitHub.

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

Depois do aceite e do merge, o [fluxo de publicação](central/README.md#publicação-em-projetos) usa `central/vitrine.py` para validar a exportação Godot. A lista de arquivos HTML antigos é fechada. A geração de prévias copia somente os 15 arquivos de execução. Um projeto sem ficha, com `PROTOTIPO.md` fica fora do catálogo de jogos.

Retirar a ficha retira a entrada na próxima geração. Arquivos já publicados continuam acessíveis pelo endereço. Para retirá-los, revise os links antigos e o histórico público separadamente.
