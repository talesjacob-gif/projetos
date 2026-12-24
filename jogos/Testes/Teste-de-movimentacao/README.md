# Teste de movimentação

**[Abrir o teste](https://talesjacob-gif.github.io/projetos/jogos/Testes/Teste-de-movimentacao/)** · **[Pedir ajuste](https://github.com/talesjacob-gif/projetos/issues/78)**

Não é jogo. É um camaleãozinho verde sozinho na casinha dele, para testar se conseguimos movimento fluido e reações bonitas no iPhone, como base para um futuro bichinho virtual.

## O que dá para fazer

- **Tocar nele:** ele amassa como gelatina, dá um pulinho, ri e troca de cor (verde, rosa choque, amarelo, azul, roxo e de volta ao verde).
- **Inclinar ou girar o celular:** a gravidade muda. Ele escorrega, rola, cai e amassa ao bater na parede, no chão ou no teto, sem se machucar, e ri quando a queda é forte. Se rolar muito, fica tontinho com os olhos rodando. A casinha fica parada; só o "para baixo" muda.
- **Arrastar o dedo na tela:** os olhinhos seguem o dedo.
- **Mosquinha:** de vez em quando aparece uma mosca. Um dos olhos fica de olho nela e o outro passeia. Depois de um tempo ele pega a mosca com a língua comprida. Tocar na mosca faz ele pegar na hora.
- **Sozinho, parado:** respira, pisca (cada olho com seu ritmo), gira cada olho para um lado, balança a cabeça, mexe a cauda enrolada e de vez em quando levanta uma patinha.

No iPhone, no primeiro toque o Safari pergunta se pode usar o **movimento e orientação**: toque em **Permitir**. Sem isso a gravidade fica sempre para baixo. Para ele cair ao girar o celular sem a tela virar junto, deixe ligado o **bloqueio de rotação** do iPhone (na Central de Controle).

## Como pôr na Tela de Início do iPhone

1. Abra o link acima no **Safari**.
2. Toque no botão **Compartilhar** (o quadrado com a seta para cima).
3. Escolha **Adicionar à Tela de Início** e toque em **Adicionar**.
4. Abra pelo ícone do camaleão: ele abre em tela cheia.

## Referências usadas

As três imagens aprovadas pelo Tales estão em `arte/`: `referencia-cena.webp` (ele no cenário mínimo, também em `referencia.jpg`), `referencia-poses.webp` (parado, piscando, caindo, amassado, rolando, rindo, língua na mosquinha e rosa choque) e `referencia-partes.webp` (corpo, cabeça, olhos, pálpebra, cauda, patinhas, língua e boca rindo). O ícone foi recortado da imagem da cena.

O camaleão foi montado em 3D de verdade no Godot, com uma peça para cada parte da folha de partes: corpo, cabeça com casco e crista serrilhada, dois olhos em torrezinhas com pálpebras, boca que abre, quatro patinhas com dedinhos, cauda em espiral e língua. Cada peça se mexe sozinha e todas juntas, com molas, para nada parar seco.

## Arquivos do projeto

- `godot/project.godot` e `godot/export_presets.cfg`: Godot 4.8, renderizador de compatibilidade, exportação Web para `../index.html`, sem threads, app instalável em pé com ícones de 144, 180 e 512.
- `godot/scripts/camaleao.gd`: as peças do camaleão, a queda, o amassa-e-estica, os olhos, a cauda, a língua, as cores e os sons.
- `godot/scripts/jogo.gd`: a casinha, a luz, a câmera parada, a gravidade pelo sensor do celular, o toque e a mosquinha.
- `godot/scripts/mosca.gd`: a mosquinha.
- `godot/scripts/pele.gdshader` e `godot/scripts/parede.gdshader`: a pele lisa com barriguinha clara e a parede de luz macia.
- `godot/sons/`: risadinhas, gelatina, toque, língua, engolir, gritinho de queda e zumbido, todos gerados por `godot/ferramentas/gerar_sons.py`.
- `godot/ferramentas/`: gerador de sons e ícones e o teste automático com fotos. Não entram no teste publicado.

## Guias lidos e o que foi aplicado

- `AGENTS.md` e `modelos/README.md`: pasta própria, guias de Testes e de jogo feito no Godot.
- `modelos/GODOT.md`: Godot 4.8 com GDScript, compatibilidade, nomes em português, ajustes em constantes no começo dos arquivos, movimento com `delta` em `_physics_process`, som só depois do primeiro toque, pausa ao sair.
- `modelos/MANUAL.md` e `modelos/QUALIDADE.md`: uma ideia só, bem acabada; a tabela abaixo diz o que foi visto e o que falta.
- `modelos/APPLE-DEVELOPER.md`: toque grande (o corpo todo dele é a área de toque), resposta visual e som no mesmo instante.
- `modelos/biblioteca/01` a `05`: antecipação, ação e recuperação nas reações (amassa antes de pular, prepara antes da língua); som no instante do evento; simulação separada da animação.
- Guias do Godot em `modelos/biblioteca/fontes/godot/`: entradas por toque e arraste, poucos sons ao mesmo tempo, cauda desenhada de uma vez só para pesar pouco.

## Qualidade (modelos/QUALIDADE.md)

| Item | Estado | O que foi visto |
| --- | --- | --- |
| Primeira partida | Pendente | Precisa de alguém que nunca viu. |
| Resposta de ação | Pendente | No computador, toque, queda e língua têm reação e som no mesmo instante. Falta o iPhone. |
| Resultado claro | Não se aplica | Não é jogo: não tem vitória nem derrota. |
| Dificuldade e progressão | Não se aplica | Não é jogo. |
| Diversão observada | Pendente | Falta o Tales experimentar. |
| Controles no iPhone | Pendente | Toque simulado no Chromium em tela de iPhone funcionou. Falta o aparelho. |
| Legibilidade de tela | Pendente | Fotos em tela de iPhone em pé (390 x 844). Falta o aparelho. |
| Movimento e colisão | Pendente | No teste automático ele escorrega, rola, cai no teto e volta ao chão sem atravessar a casinha. Falta o aparelho. |
| Fluidez percebida | Pendente | Não medida em celular; a máquina de teste não tem placa de vídeo. |
| Interrupção e retorno | Pendente | Ao sair do app, pausa; ao voltar, continua. Não testado no iPhone. |
| Progresso e integridade | Não se aplica | Não guarda nada. |
| Instalação web app | Pendente | Ainda não instalado no iPhone. |
| Ajustes sem regressão | Pendente | Primeira entrega. |
