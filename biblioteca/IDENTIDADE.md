# Identidade visual do Estúdio Tales

A identidade desta página vale para a marca, a Central, a moldura da Vitrine
e os materiais institucionais do Estúdio. Só o Tales muda essa identidade.
Se o Tales pedir uma mudança, atualize esta página no mesmo pull request.

**Cada jogo tem identidade visual própria**, definida no `arte.md` conforme o
[guia de arte](ARTE.md#identidade-visual-de-cada-jogo). A paleta, a logo,
a tipografia e o estilo do Estúdio não são o padrão dos jogos. Para os ícones,
aplicam-se as [especificações técnicas](#ícones-de-projeto).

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
- Na Vitrine, a moldura e o botão de abrir seguem a marca do Estúdio.
  A capa, o ícone e tudo dentro do jogo, inclusive menus e botões, seguem
  a identidade do próprio jogo.

## Ícones de projeto

Todo jogo, aplicativo ou ferramenta novo recebe ícone próprio desde a criação. A regra se aplica também a protótipos e a recursos internos. Em projetos já iniciados, preserve o trabalho em andamento e adote o padrão na próxima revisão de identidade.

- **Pedido.** No `arte.md` do jogo (em aplicativo, nas orientações da ficha), descreva o símbolo, as cores e o vínculo com a proposta. A equipe que cria o projeto entrega a arte junto da primeira versão, mesmo que a arte das cenas venha depois.
- **Composição.** Um elemento central reconhecível, silhueta simples, bom contraste e fundo preenchido até as bordas. Mantenha os detalhes importantes na zona segura das máscaras. Evite siglas, texto miúdo, captura de tela, recorte automático da capa e ícone padrão do motor. A marca do Estúdio permanece reservada ao Estúdio.
- **Matriz.** Na raiz do projeto mantenha `icone/icone-1024.png`, 1024 × 1024 px, PNG RGB em sRGB, opaco, quadrado, sem cantos arredondados gravados. Guarde a fonte editável e os direitos de uso junto ao material de criação. A matriz deve ser original em alta resolução.
- **Central e instalação.** Exporte da matriz `icone/icone-512.png` para a Central e a web, `icone/icone-192.png` para a web e `icone/icone-180.png` para a Tela de Início do iPhone. Quando houver PWA, vincule as variantes ao manifesto e ao `apple-touch-icon`. Para Godot, derive também os arquivos de [exportação](GODOT.md), incluindo 144 px. Preserve os nomes exigidos pelo motor.
- **Verificação.** Mostre no PR a matriz, as reduções e uma miniatura a 48 px em fundo claro e escuro. Confira recortes, nitidez, legibilidade e o ícone instalado quando aplicável. Antes de enviar à App Store ou outra loja, confira as especificações vigentes da plataforma e prepare as variantes necessárias.

Para produzir as reduções com Pillow instalado, execute `python3 central/icones.py pasta/do/projeto`. Use `--verificar` para conferir o conjunto sem alterar arquivos. O script preserva a matriz.
