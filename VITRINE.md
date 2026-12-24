# Vitrine do Estúdio

A vitrine é a página da raiz deste repositório (`index.html`), aberta pelo ícone
na Tela de Início do iPhone. Ela lista os jogos buscando as pastas dentro de
`jogos/<categoria>/`.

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

2. `capa.svg` — a imagem de capa do jogo (quadrada). O campo `capa` da ficha é
   o nome do arquivo dentro da própria pasta do jogo.

Ao abrir, a vitrine lê a ficha de cada pasta e mostra nome, tag, frase e capa
de lá. Para mudar nome ou capa de um jogo, edite a ficha/capa na pasta dele.

Se um jogo não tiver ficha, ou a leitura falhar, a vitrine usa a lista de
reserva embutida no `index.html` (nome da pasta e logo do Estúdio), sem quebrar.
