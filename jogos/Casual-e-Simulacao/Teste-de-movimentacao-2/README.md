# Camaleão interativo · v1

[Issue #86 e links de teste](https://github.com/talesjacob-gif/projetos/issues/86) · [Jogar após a publicação](https://talesjacob-gif.github.io/projetos/jogos/Casual-e-Simulacao/Teste-de-movimentacao-2/) · [Demonstração com áudio](validacao/Camaleao.mp4)

O camaleão mantém os pés no chão. Faça carinho na testa, toque três vezes para provocar um resmungo ou faça cócegas na barriga. Toque na espiral da cauda para chamar a atenção dele. Arraste o dedo no cenário para guiar o olhar e aguarde a mosquinha aparecer. O primeiro toque habilita o áudio.

## Jogar e instalar

Abra o link de teste da issue no Safari. Acrescente `?fps` ao endereço para exibir a taxa de quadros e o maior tempo de quadro do intervalo. Para instalar, use o link definitivo depois da publicação, toque em **Compartilhar**, escolha **Adicionar à Tela de Início** e confirme em **Adicionar**.

## Projeto

Abra [godot/project.godot](godot/project.godot) no Godot 4.8 estável. A cena principal é `casa.tscn`. O projeto usa o renderizador de compatibilidade e a exportação Web sem threads. O repositório gera os arquivos de navegador na raiz desta pasta. Para reproduzir a exportação a partir daqui, instale os modelos Web 4.8 e execute os comandos abaixo.

```sh
godot --headless --path godot --import
godot --headless --path godot --export-release Web ../index.html
python3 -m http.server 3000 --bind 127.0.0.1
```

Abra [a versão local](http://127.0.0.1:3000/index.html). O projeto usa a [arte aprovada](arte/referencia.png) da issue, com malha contínua, controles separados para olhos e pálpebras e uma malha própria para a língua. Os dez efeitos do ElevenLabs ficam em [godot/sfx](godot/sfx). O jogo funciona sem credenciais e sem acesso ao microfone.

## Revisão visual

[Pose aprovada e jogo](validacao/comparacao.jpg) · [Expressões](validacao/reacoes.jpg) · [Dedos e sombras](validacao/dedos.jpg) · [Captura da mosca](validacao/mosca.jpg)

O vídeo foi renderizado com passo fixo a 60 quadros por segundo. A taxa real de quadros, o áudio e a instalação no Safari ainda precisam de validação em um iPhone.

[Licença do Godot e avisos de terceiros](https://godotengine.org/license/)
