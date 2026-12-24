# Pasqualin · Camaleão interativo

[Issue #86 e links de teste](https://github.com/talesjacob-gif/projetos/issues/86) · [Jogar a versão publicada](https://talesjacob-gif.github.io/projetos/jogos/Casual-e-Simulacao/Teste-de-movimentacao-2/) · [Reação da cauda com áudio](validacao/cauda.mp4)

O camaleão mantém os pés no chão. Faça carinho na testa, toque três vezes para provocar um resmungo ou faça cócegas na barriga. Arraste o dedo no cenário para guiar o olhar e aguarde a mosquinha aparecer. O primeiro toque habilita o áudio.

## Reação da cauda

No primeiro toque, Pasqualin olha para a cauda e reclama. Se você insistir, ele franze a testa, incha e fica vermelho. A reação chega ao máximo com quatro toques seguidos, com até 1,25 segundo entre eles. Dê uma pausa para vê-lo voltar ao normal.

A [pose de raiva aprovada](arte/pose-raiva.png) orienta as cores e a expressão. A espiral inteira gira ao redor do mesmo ponto. A flexão fica na base e as patas continuam apoiadas.

[Sequência da reação e recuperação](validacao/cauda.jpg) · [Vídeo da primeira versão](validacao/Camaleao.mp4)

## Captura da mosca

Toque na tela para liberar o som e espere sem tocar no camaleão. A mosca tem olhos vermelhos, corpo escuro e duas asas translúcidas. Quando a língua acerta a mosca, as asas se recolhem. Ouça o lançamento, o contato e a engolida. A garganta se move, ele fecha os olhos e solta um suspiro satisfeito.

[Captura com áudio](validacao/captura.mp4) · [Sequência de quadros](validacao/mosca.jpg)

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

Para conferir a reação isolada, os quatro níveis, os toques rápidos, a recuperação e a interrupção por cócegas, execute este teste a partir da pasta do jogo após importar o projeto.

```sh
godot --headless --path godot --script ../validacao/teste_cauda.gd
```

## Revisão visual

[Pose aprovada e jogo](validacao/comparacao.jpg) · [Expressões da primeira versão](validacao/reacoes.jpg) · [Dedos e sombras](validacao/dedos.jpg)

Os vídeos foram renderizados com passo fixo a 60 quadros por segundo. A taxa real de quadros, o áudio e a instalação no Safari ainda precisam de validação em um iPhone.

[Licença do Godot e avisos de terceiros](https://godotengine.org/license/)
