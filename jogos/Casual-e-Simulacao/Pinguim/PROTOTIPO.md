# Protótipo para aprovação do Tales

**Pergunta para a primeira sessão** — Depois de descobrir uma reação, dá vontade de tocar em outro lugar ou falar de novo?

Para quem quer passar alguns minutos cuidando de um filhote no celular. O teste compara o toque direto, a escolha de um cuidado e a imitação da voz. A prioridade é reconhecer a reação pelo gesto, mesmo com o som desligado. As barras e a meta diária de três cuidados são ajustes provisórios. Não há fases, derrota nem perda da coleção.

A etapa termina aqui. As formas simples servem só para testar a interação. A pose principal aprovada continua na [ficha](https://github.com/talesjacob-gif/projetos/issues/112). Após a aprovação do protótipo e a escolha do cenário pelo Tales, a produção deverá conferir as peças transparentes contra a referência, refinar as oito expressões e provar a fluidez da pintura. Crescimento, nome do jogador, sensor de inclinação, coleção detalhada e música ficam para essa etapa. O escorregão já pode ser testado pelo gesto lateral ou por **Brincar**.

## Verificação

| Critério | Resultado e evidência |
| --- | --- |
| Primeira partida e diversão | Pendente. Falta observar uma pessoa jogando sem instruções. |
| Resposta e interrupção | Passou no teste local de lógica com Godot 4.8. Cinco regiões, troca rápida de reação, dois alimentos, sono, susto, pausa e retorno em [testar.gd](testes/testar.gd). Percepção e áudio no iPhone pendentes. |
| Resultado, dificuldade e progressão por fases | Não se aplica ao cuidado livre. O teste verifica a condição da recompensa. |
| Progresso e integridade | Passou localmente. Reabertura, limite diário, novo dia e ausência longa simulada. A contagem também persistiu na recarga offline do Chromium. |
| Legibilidade | Passou nas [telas simuladas](testes/telas.jpg). Controles por toque e áreas seguras no iPhone físico pendentes. |
| Movimento e fluidez | [Capturas da versão Web](testes/reacoes.jpg). Pendente medir 60 fps e conferir continuidade no Safari. Não há colisões de fase. |
| Instalação e retorno | Web sem threads, manifesto em retrato e cache próprio. Reabertura offline testada em localhost no Chromium. A imagem de abertura do modelo Web (index.png) não entrou no cache do Godot. Mesmo sem ela, o jogo abriu. Instalação, alternância de apps e convivência com outra instalação pendentes no iPhone. |
| Ajustes sem regressão | Repetido no Chromium após corrigir o enquadramento das nadadeiras e o preenchimento do cache. O microfone simulado passou de captura para imitação e retornou ao repouso. A recusa simulada mostrou o aviso de permissão e permitiu continuar com o limão. Escuta da voz real pendente. |
