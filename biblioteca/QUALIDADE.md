# Qualidade mensurável para jogos do Estúdio

Este guia complementa o [MANUAL](MANUAL.md), o [APPLE-DEVELOPER](APPLE-DEVELOPER.md) e os [guias de produção](guias/LEIA-ME.md). O objetivo é definir como verificar qualidade com evidência real, sem inventar resultado e sem transformar revisão de código em prova de diversão.

Preencher cada item como: **passou**, **falhou**, **pendente** ou **não se aplica** (com motivo). Sem prova, o item fica pendente.

| Item | Passa quando | Prova mínima |
|---|---|---|
| Primeira partida | Quem nunca viu o jogo entende o objetivo e começa sem explicação externa. | Relato curto de quem jogou e ponto onde entendeu o objetivo. |
| Resposta de ação | Cada ação importante tem reação visível imediata e, com som ligado, audível no mesmo evento. | Vídeo no aparelho-alvo ou registro de teste equivalente. |
| Resultado claro | Vitória e derrota ficam claras sem depender de áudio; recompensa não duplica. | Vídeo com os dois resultados. |
| Dificuldade e progressão | O desafio cresce de forma perceptível e ainda pode ser vencido. | Percurso completo com observações de onde a exigência aumenta. |
| Diversão observada | Quem jogou demonstra vontade de repetir e explica por quê. | Relato do teste, sem tratar como prova de mercado. |
| Controles no iPhone | Áreas de toque principais têm pelo menos 44 x 44 pt, ficam acessíveis e não causam rolagem da página. | Captura + teste no iPhone. |
| Legibilidade de tela | Conteúdo essencial não fica cortado nem encoberto no menor e no maior iPhone previstos. | Capturas dos extremos previstos. |
| Movimento e colisão | Personagens/objetos não deslizam sem intenção, não atravessam barreiras nem ficam presos. | Vídeo de situações críticas. |
| Fluidez percebida | Não há engasgo perceptível no percurso principal; meta inicial de 30 fps pode ser ajustada por jogo. | Medição com aparelho identificado + observação do percurso. |
| Interrupção e retorno | Sair/voltar pausa corretamente e não duplica áudio ou lógica. | Teste no aparelho com alternância de app. |
| Progresso e integridade | Fechar/reabrir não perde nem duplica progresso/itens/estado. | Antes e depois do teste com registro da versão. |
| Instalação web app | Abre em tela cheia, com ícone, funciona offline e não interfere no cache/dados de outro jogo. | Teste no iPhone com duas instalações diferentes. |
| Ajustes sem regressão | Após correção, o percurso principal e defeitos antigos são conferidos de novo. | Reexecução registrada (o que foi retestado e resultado). |

## Ajuste por porte, sem reduzir acabamento

- Jogo pequeno: foco em uma ideia central muito bem resolvida, com verificação completa dos itens aplicáveis.
- Jogo médio: integra mais sistemas e exige conferência de interação entre eles no meio do desenvolvimento.
- Jogo grande: exige amostra jogável aprovada (incluindo itens críticos) antes de ampliar conteúdo.

Escopo muda por porte. Padrão de qualidade não.

## Aprendizados reaproveitados de protótipos

### Comprovado
- Revisão técnica e experiência de jogador são evidências diferentes; uma não substitui a outra.
- Som ligado ao evento errado (por exemplo, pontuação tardia) quebra percepção de resposta, mesmo com lógica correta.

### Feedback real de jogador
- Concluir o percurso não prova diversão; é preciso observar se há progressão de desafio e vontade de repetir.
- Quando alguém precisa explicar como jogar ou para que serve um item essencial, a primeira partida falhou.
- Pouca resposta visual/sonora e movimento imperceptível reduzem controle percebido e engajamento.
- Em 3D, fluidez, colisão e câmera estável vêm antes de ampliar cenário ou realismo.

### Hipótese de trabalho (a validar)
- Mostrar imagem da cena-alvo no pedido pode reduzir diferença entre expectativa e entrega.

## Uso na issue do jogo

- Registrar somente o que foi realmente testado.
- Separar fato observado, hipótese e sugestão.
- Declarar limitações de acesso, de aparelho ou de tempo quando existirem.
