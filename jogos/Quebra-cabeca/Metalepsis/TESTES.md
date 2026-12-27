# Verificação técnica

Godot 4.8 estável 6b1d9928d em Linux. Chromium 156.0.8078.79 com WebGL 2, SwiftShader e toque emulado no Playwright. Sessão de desenvolvimento de 27/12/2026. O roteiro de máquina conhece os estados esperados. Os resultados não medem a experiência de Tales.

| Situação | Verificação | Observação |
| --- | --- | --- |
| Passou | Importar e exportar Web | Sem erros de script. 15 arquivos, manifesto vertical e cache próprio. Nenhuma tela de rotação. |
| Passou | Rodar `teste.gd` | 132 verificações. Inclui caminho interrompido, trocas, conservação do progresso, contato e reinício. |
| Passou | Soltar a peça nos dois lados da margem | Mesmo trajeto de um segundo com 30, 60 e 120 eventos simulados. A 30 unidades lógicas do centro entra no destino. A 32 fica fora. A borda fica a 31. Não há inércia. Cancelar preserva a disposição. |
| Passou | Interrupção e outro dedo | Teste de foco e multitoque por eventos do motor. Nenhuma ação pendente no retorno. |
| Passou | Quarta luz | Enviar pelo mecanismo ou reproduzir a fita conta como tentativa. O painel reage mesmo sem trajeto. Verificadas as pistas em 3, 6 e 9 tentativas consecutivas sem progresso, limite de 3 e reinício da contagem ao avançar. |
| Passou | Navegador | 390 × 780 até a primeira luz e recarga com progresso. 360 × 650 e 320 × 468 até o zoom. A última exportação foi percorrida do início ao reinício em 375 × 667. Não apareceu erro de script no console. |
| Passou | Alvos em simulação | Com escala mínima de 0,8 nos tamanhos testados, o menor lado de 56 unidades tem 44,8 pontos CSS. O encaixe usa a posição final, sem exigir precisão de pixel. |
| Passou | Áudio Web | Contexto de áudio ativo depois do toque. O navegador executou os dois trechos instrumentais e os efeitos. Foi detectado sinal na saída. Não se mediu latência no aparelho. |
| Abaixo da meta em simulação | Fluidez | Em 375 × 667, medianas de cerca de 67 ms entre callbacks de animação em duas janelas de 60 amostras, no meio e após o zoom. Cerca de 15 quadros/s no navegador com renderização por software. A meta inicial é 30. A medição inclui a carga da automação. |
| Pendente | Safari e iPhone real | Testar gestos, áudio, legibilidade, calor, fluidez e interrupções em aparelho físico. O WebKit do Playwright não estava disponível. |
| Pendente | Primeira e segunda partidas de Tales | Duração de 5 a 7 minutos, compreensão, explicação sobre a quarta luz, curiosidade, fidelidade, fluidez e som. |
| Não se aplica nesta rodada | Instalação, avaliação offline como app, vitória e derrota | A instalação ficou reservada ao escolhido. O recorte termina no primeiro contato. |
