# Teste de movimentação 2

Pedido: [issue #86](https://github.com/talesjacob-gif/projetos/issues/86). Categoria Casual e Simulação, por decisão do Tales em 24/12/2026.

Link para jogar: chega na issue quando a automação publicar o pull request.

Um camaleão numa casinha verde clarinha. Só personagem, movimentação e reações. Não é jogo: não tem fase, ponto nem menu.

## Como mexer com ele

- **Tocar nele:** ele amassa, estica e ri.
- **Segurar o dedo nele:** fica bravo, incha e fica vermelho. Ao soltar, ele murcha balançando e volta à cor dele.
- **Cutucar 5 vezes seguidas:** fica bravo sozinho e depois murcha.
- **Arrastar e soltar:** ele é levantado, cai assustado e amassa no chão como gelatina. Solto de lado com força, ele rola.
- **Inclinar o celular:** ele pende e escorrega para o lado mais baixo. Inclinado demais, ele tomba e rola. Quando o celular volta a ficar reto, ele se levanta.
- **Sacudir o celular:** ele pula e cai.
- **Tocar fora dele:** troca de cor.
- **Mosquinha:** voa pela casinha. Quando chega perto, ele pega com a língua. Tocar na mosquinha faz ele tentar pegar na hora.
- Os olhos seguem o dedo e, de vez em quando, giram cada um para um lado.

Contador de quadros por segundo: ponha `?fps` no fim do link. Ele mostra a média e o quadro mais lento do último meio segundo. Sem `?fps`, nada aparece.

No computador: setas para os lados imitam a inclinação e a barra de espaço imita a sacudida.

## Como foi feito (caminho B, aprovado pelo Tales)

- A pose principal aprovada foi recortada e presa numa malha com ossos (cabeça, peito, quadril, cauda e chão). A pintura dobra nas juntas: ele respira, balança o peso, mexe a cabeça e a cauda, e os pés ficam no chão.
- As íris foram tiradas da própria pose. Elas se mexem por baixo das pálpebras, e a pele de cima desce para piscar.
- Todas as reações saem da mesma pintura na malha, sem trocar de imagem (opção 1A, aprovada pelo Tales em 24/12/2026). Rindo, ele fecha os olhos e sacode a cabeça. Bravo, incha e fica vermelho. No ar, estica, deixa as pernas penduradas e debate a cauda. Amassado, achata como gelatina e aperta os olhos. Rolando, fica mais redondo e gira inteiro. Cada reação entra e sai com mola, a partir de onde o corpo está.
- A pose de raiva e as 4 poses de reação continuam em `arte/` como referência, mas não aparecem no jogo, para nunca haver uma imagem por cima da outra.
- A casinha é o próprio fundo das poses, com o personagem e a sombra tirados. A sombra também é da pose principal e acompanha o personagem.
- A língua é a peça aprovada, esticada da boca até a mosquinha.
- O pacote não tem mosquinha. Ela é um pontinho desenhado no Godot (corpo escuro e asas claras).

## Arquivos

- `arte/`: pacote aprovado pelo Tales, com nomes legíveis; `teste-de-montagem-recorte.jpg` (o recorte montado ao lado da pose aprovada); `comparacao-captura-parado.jpg` (captura do jogo parado ao lado da pose aprovada); `quadros-*.jpg` (sequências de quadros do toque, da raiva, do murchar, da queda, do rolar e da língua).
- `ferramentas/`: scripts que tiram as peças do pacote de arte.
- `godot/`: o projeto (Godot 4.8, renderizador Compatibilidade).

Testes automáticos: `godot --path godot -- --roteiro=parado` (com `--fps` mostra o contador), `--roteiro=tudo` ou `--roteiro=lingua`. Eles salvam as capturas na pasta de dados do usuário.
