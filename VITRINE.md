# Vitrine do Estúdio

A vitrine é a página da raiz deste repositório (`index.html`), aberta pelo ícone
na Tela de Início do iPhone. Ela lista os jogos que estão em `jogos.json`.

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

A cada merge que muda `jogos/`, a automação
[Atualizar a vitrine](.github/workflows/vitrine.yml) lê a ficha de cada pasta que
tem `index.html` e refaz `jogos.json`. O jogo aparece alguns minutos depois. Para
mudar nome ou capa de um jogo, edite a ficha/capa na pasta dele. **Não edite
`jogos.json` à mão**, nem o inclua no pull request de um jogo.

Se um jogo não tiver ficha, ou ela tiver erro, ele aparece com o nome da pasta e a
logo do Estúdio. Se `jogos.json` não abrir, a vitrine usa a lista de reserva
embutida no `index.html`, sem quebrar.
