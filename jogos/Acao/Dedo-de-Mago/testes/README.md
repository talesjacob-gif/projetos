# Verificação do Dedo-de-Mago

## Como repetir

Use o Godot 4.8 estável. A partir da pasta do jogo, execute os comandos abaixo. O primeiro script usa um arquivo de teste separado, injeta toques e avança a simulação. O segundo compara ritmos de ataque na primeira fase. Confira a ausência de erros de script e de asserção no log.

```sh
cd godot
godot --headless --import
godot --headless --script ../testes/partida.gd
godot --headless --script ../testes/ritmo.gd
```

## Campanha sem compras

Percurso automatizado em 26/12/2026 com semente 115. Os intervalos contam tempo ativo do jogo e excluem as telas de cartas. A simulação escolhe a primeira carta e prioriza os alvos próximos e as interrupções com Água. Todas as fases tiveram 11 escolhas e terminaram com três estrelas.

| Fase | Tempo ativo | Pontos | Moedas |
| --- | ---: | ---: | ---: |
| Caminho de Pedra | 178,7 s | 30.600 | 30 |
| Arsenal | 194,4 s | 32.100 | 27 |
| Forja | 188,2 s | 31.350 | 39 |
| Pântano | 188,1 s | 32.100 | 28 |
| Biblioteca | 234,7 s | 44.850 | 51 |

A fase começa com alvos de um ponto de vida. A partir da segunda metade, eles ganham vida, chegam mais rápido e podem vir em pares. Na Torre, o mesmo teste passou pelos cinco lugares e completou o sexto andar antes de simular uma derrota. Obteve 132.750 pontos no nível 33. As compras da campanha estavam desativadas.

Amostra separada de 480 simulações da fase 1, com mira precisa, intervalos fixos e cartas aleatórias. Para um ataque a cada 3,2 s, foram 60 vitórias em 60 com críticos e 16 em 60 sem críticos. A 1,7 s por ataque com críticos, a média foi 145,8 s. Jogadores rápidos podem terminar em menos de três minutos.

## O que foi conferido

| Critério | Resultado |
| --- | --- |
| Ações e regressões | Passou no Godot. Cinco traços, mira, desistência, toque fora do jogo, segundo dedo, pausa, crítico, erro, ataque em grupo, espera das cartas e última joia da Coroa. |
| Resultados e dificuldade | Passou na simulação. Vitória, derrota, reinício, cinco chefes, estrelas, cinco supremas, dano secundário, troca de cartas e limite das melhorias. A clareza para quem joga pela primeira vez continua pendente. |
| Persistência | Passou no Godot. Compras, capas, saldo, estrelas, memória de gestos, recordes por fase e virada da semana na Torre. No Chromium, o recorde persistiu ao reabrir. |
| Arte e legibilidade | Comparei a primeira cena à imagem 1. Conferi os cenários, os cinco chefes, o mapa, a Loja e os resultados em uma cópia de teste com atalhos de cena. Os atalhos ficaram fora da entrega. Pendente verificar os extremos em iPhones reais. |
| Toque e interrupção | Passou na simulação de toque no Chromium em 375 × 553, 390 × 664 e 390 × 844, sem rolagem. Pausa manual e som desligado verificados no navegador. O teste Godot verificou pausa por perda de foco. |
| Instalação e funcionamento offline | Exportação Web passou. Com o servidor local desligado, o Chromium reabriu o mapa e iniciou uma fase após a primeira visita. O modelo Web do Godot ainda solicita a imagem auxiliar index.png sem rede. A abertura usa o ícone em cache. |
| Pendências no aparelho | Safari e instalação na Tela de Início, cache com dois jogos instalados, gestos das bordas, áudio e troca de aplicativo, colisões e fluidez a 60 quadros por segundo. |
| Primeira partida e diversão | Pendente observar alguém aprendendo sem explicação e se quer jogar outra vez. |
| Placar na internet | Aguarda conta do serviço, conforme a issue. Nenhum dado sai do aparelho para um placar. |

A versão anterior do [relatório do protótipo](https://github.com/talesjacob-gif/projetos/blob/63f865bed2e33e3d9a410116ff1aa76b27327869/jogos/Acao/Dedo-de-Mago/PROTOTIPO.md) contém os resultados e as revisões da primeira etapa.
