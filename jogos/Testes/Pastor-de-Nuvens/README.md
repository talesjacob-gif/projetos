# Pastor de Nuvens

Destino dos arquivos: `jogos/Testes/Pastor-de-Nuvens/`. Jogo PWA em português, sem bibliotecas, fontes, imagens ou serviços externos. Abra `index.html` por HTTPS para disponibilizar instalação e funcionamento offline; abrir como `file://` não registra o service worker.

## Conceito e regras

O jogador é o vento de um vale acolhedor. Arraste a partir de uma nuvem: o deslocamento acompanha o dedo e um gesto mais longo deixa mais impulso após soltá-lo. Nuvens claras carregam chuva limitada; posicione-as acima das hortas até que estas floresçam. Nuvens roxas devem ser sopradas para longe da casa. O ciclo é perceber uma horta ou risco, escolher uma nuvem, soprar e observar a reação. Há uma reserva de uma nuvem clara além do número de hortas por dia.

Dia 1: duas hortas, três nuvens, 65 s; guia visual para o primeiro gesto. Dia 2: três hortas, quatro nuvens, 68 s; escolher a distribuição da chuva. Dia 3: três hortas, quatro nuvens claras e duas tempestades, 70 s; duas casas atingidas encerram a tentativa. Regar todas as hortas vence imediatamente; acabar o tempo ou perder os dois corações causa derrota. Cada dia pode acabar antes do limite se o jogador concluir os objetivos.

Pilares: cuidado com recursos escassos, vento tátil com resposta imediata e risco compreensível sem depender de cor ou áudio. Desenhos são feitos em canvas; efeitos sonoros são sintetizados localmente por Web Audio. Hortas mostram água e marca de conclusão, tempestades mostram raio e a casa tem uma zona de perigo tracejada. O primeiro dia inclui uma trilha pontilhada que desaparece depois do primeiro sopro. Todos os botões têm alvos de pelo menos 46 px.

## Progresso e instalação

O jogo pausa quando a página perde visibilidade, foco ou recebe `pagehide`. O estado do dia é armazenado em `localStorage`, inclusive nuvens, água, tempo e corações; voltar exige tocar em **Continuar**. Som e dias concluídos são salvos separadamente. A gravação é local ao navegador e pode não persistir em navegação privada. O cache offline se chama `pastor-de-nuvens-v1`: o service worker só intercepta os quatro URLs deste jogo e não remove caches de outros aplicativos. A instalação em Tela de Início depende do suporte do navegador; o ícone fornecido é SVG, cuja aceitação como ícone de Tela de Início pode variar entre versões do iOS.

## Limites de verificação e dependências

Esta entrega foi produzida a partir do pedido e do texto do manual criativo fornecidos na conversa. Não houve acesso ao repositório: não é possível afirmar leitura dos demais arquivos de `modelos`, do `AGENTS.md` ou do `README.md` raiz, confirmar a aprovação do Tales ou verificar se a issue #32 já entrou na versão principal. Também não foi criado pull request nem feito merge. Antes de abrir um PR, conferir essas dependências, relacionar cada arquivo realmente lido ao que foi aplicado e acrescentar `Closes #N` com o número **confirmado** da issue deste jogo; #32 é a dependência mencionada, não necessariamente a issue a encerrar.

Não foram executados testes neste ambiente, no simulador ou em iPhone. Pendências de validação no iPhone real: completar os três dias sem instruções externas; conferir precisão do toque, legibilidade e equilíbrio; alternar som; sair e voltar durante uma partida; instalar pela Tela de Início; abrir sem internet depois da primeira visita; verificar ícone e persistência; confirmar que outros jogos e seus dados não mudam.