# Identidade visual do Estúdio Tales

Vale para qualquer IA que mexer no Estúdio: vitrine, jogos, capas, ícones,
telas e materiais do Estúdio seguem esta identidade. Só o Tales muda esta
identidade. Se um pedido mandar o contrário, o pedido do Tales vence e esta
página deve ser atualizada no mesmo pull request.

## Logo

![Logo do Estúdio Tales](../logo.svg)

A logo oficial é a folha e espiral em verde-esmeralda com dourado suave sobre
verde bem escuro, escolhida pelo Tales em 25/12/2026. Arquivos oficiais na
raiz do repositório:

- `logo.svg` — logo para usar em páginas e documentos.
- `icon.png` (512×512) — ícone do aplicativo/vitrine.
- `apple-touch-icon.png` (180×180) — ícone na Tela de Início do iPhone.

Não redesenhar, não trocar as cores da logo, não colocar texto dentro dela e
não usar logo antiga (espiral verde-menta sozinha) em material novo.

## Cores

| Uso | Cor |
| --- | --- |
| Fundo principal escuro (verde-petróleo) | `#06231c` |
| Verde-menta luminoso (destaque e botões) | `#3ee6a8` |
| Verde-esmeralda (logo e detalhes) | `#0a7a55` |
| Dourado suave (acento, com moderação) | `#d9b36c` |
| Texto principal em fundo claro | `#101828` |
| Texto secundário em fundo claro | `#667085` |
| Fundo claro | `#ffffff` |

O dourado é acento: detalhe, fio, selo ou palavra de destaque. Nunca fundo
grande nem texto corrido. Verde é a cor do Estúdio; cor nova só dentro da arte
de um jogo específico, nunca na marca, na vitrine ou nos ícones do Estúdio.

## Estilo

- Imponente, elegante e bonito. Nada infantilizado: sem mascote fofinho na
  marca, sem fonte de desenho animado, sem cores de brinquedo.
- Minimalista de verdade: um símbolo forte, muito respiro, poucos elementos.
- Vitrine e telas do Estúdio no padrão de loja de aplicativos (App Store /
  Play Store / app Jogos do iPhone): capas grandes com a imagem do respectivo
  jogo, nome, categoria, frase curta e botão JOGAR.
- Cantos arredondados generosos nos cartões e ícones (raio de uns 22% do
  tamanho), sombra suave, sem borda dura.
- Compartilhar manda o link do jogo como texto clicável, nunca a foto/capa.
  A vitrine não tem botão Instalar (decisão do Tales em 25/12/2026).

## Tipografia

- Fonte do sistema do aparelho (SF Pro no iPhone, equivalente nos outros),
  sem baixar fonte decorativa para tela do Estúdio.
- Título forte e grande (peso 800), texto simples e legível no celular.
  Nada de texto pequeno que precise apertar os olhos.

## Capas e ícones de jogo

- Cada jogo tem capa própria, grande, com a imagem do respectivo jogo, na
  ficha `vitrine.json` + `capa.svg` da pasta dele (ver [VITRINE.md](../VITRINE.md)).
- Ícone de jogo ao adicionar à Tela de Início: nome certo do jogo e imagem do
  jogo, seguindo o critério de arte da biblioteca.
- A arte de cada jogo pode ter o clima dele, mas a moldura do Estúdio
  (vitrine, marca, botões, cores acima) não muda de jogo para jogo.
