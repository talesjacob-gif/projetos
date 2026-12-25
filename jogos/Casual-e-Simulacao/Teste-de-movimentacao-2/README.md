# Pasqualin · Camaleão interativo

[Issue #86 e links de teste](https://github.com/talesjacob-gif/projetos/issues/86) · [Jogar a versão publicada](https://talesjacob-gif.github.io/projetos/jogos/Casual-e-Simulacao/Teste-de-movimentacao-2/) · [Referências e jogo lado a lado](validacao/referencia-jogo.jpg)

Faça carinho na testa ou toque nela três vezes para provocar um resmungo. Arraste o dedo no cenário para guiar o olhar. O primeiro toque habilita o áudio.

## Cócegas

Toque na barriga. Pasqualin abre um sorriso, aperta os olhos, senta e leva as duas patas dianteiras à barriga. A cabeça e o queixo acompanham as risadinhas. Ele volta a apoiar as patas quando a risada termina.

[Vídeo com som](validacao/risada.mp4) · [Quadros da risada](validacao/risada.jpg) · [Pose aprovada](arte/poses-de-reacao/rindo-olhos-fechados.png)

## Reação da cauda

No primeiro toque, Pasqualin olha para a cauda e reclama. Se você insistir, ele vira de frente, dobra as pernas, infla as bochechas e fica vermelho. A reação chega ao máximo com quatro toques seguidos, com até 1,25 segundo entre eles. Faça uma pausa para vê-lo voltar ao normal.

[Vídeo com som](validacao/cauda.mp4) · [Quadros da raiva](validacao/cauda.jpg) · [Pose aprovada](arte/pose-raiva.png)

## Captura da mosca

Espere a mosca aparecer. Ela tem olhos vermelhos, corpo escuro e duas asas translúcidas. O camaleão a acompanha com os olhos e espera você **tocar diretamente na mosca**. Aproveite as pequenas pausas no voo para acertá-la. Toques no cenário deixam a mosca voar e tocar no camaleão a espanta.

Ao acertar, a língua dispara em direção à mosca. Ouça o lançamento, o contato, a engolida e o suspiro de satisfação.

[Vídeo com som](validacao/captura.mp4) · [Quadros da captura](validacao/mosca.jpg)

## Jogar e instalar

Abra o link de teste da issue no Safari. Acrescente `?fps` ao endereço para exibir a taxa de quadros e o maior tempo de quadro do intervalo. Para instalar, use o link definitivo depois da publicação, toque em **Compartilhar**, escolha **Adicionar à Tela de Início** e confirme em **Adicionar**.

## Projeto

Abra [godot/project.godot](godot/project.godot) no Godot 4.8 estável. A cena principal é `casa.tscn`. O projeto usa o renderizador de compatibilidade e a exportação Web sem threads. O repositório gera os arquivos de navegador na raiz desta pasta. Para reproduzir a exportação a partir daqui, instale os modelos Web 4.8 e execute os comandos abaixo.

```sh
godot --headless --path godot --import
godot --headless --path godot --export-release Web ../index.html
python3 -m http.server 3000 --bind 127.0.0.1
```

Abra [a versão local](http://127.0.0.1:3000/index.html). O projeto usa a [arte aprovada](arte/referencia.png) da issue, com malha contínua, controles separados para olhos e pálpebras e uma malha própria para a língua. Os onze efeitos do ElevenLabs ficam em [godot/sfx](godot/sfx). O jogo funciona sem credenciais e sem acesso ao microfone.

As malhas em [poses.gd](godot/poses.gd) usam pontos correspondentes das pinturas em repouso, rindo e com raiva. O [shader](godot/rosto.gdshader) move as articulações, com uma pintura do personagem por quadro. A máscara dos antebraços permite que as mãos girem a partir dos cotovelos.

Após importar o projeto, execute os testes na pasta do jogo. Eles cobrem a reação da cauda, as poses, a interrupção por cócegas, 30 segundos de voo sem acerto, toques fora da mosca e a sequência de captura.

```sh
godot --headless --path godot --script ../validacao/teste_cauda.gd
godot --headless --path godot --script ../validacao/teste_poses.gd
```

## Revisão visual

Na coluna esquerda estão as pinturas aprovadas. À direita estão quadros do Godot durante a risada e o inchaço.

![Risada e raiva na referência e no jogo](validacao/referencia-jogo.jpg)

[Pose aprovada e jogo](validacao/comparacao.jpg) · [Expressões da primeira versão](validacao/reacoes.jpg) · [Dedos e sombras](validacao/dedos.jpg)

Nos três vídeos da revisão, o círculo branco indica o local do toque simulado. Os vídeos foram renderizados com passo fixo a 60 quadros por segundo. A taxa real de quadros, o áudio e a instalação no Safari ainda precisam de validação em um iPhone.

[Licença do Godot e avisos de terceiros](https://godotengine.org/license/)
