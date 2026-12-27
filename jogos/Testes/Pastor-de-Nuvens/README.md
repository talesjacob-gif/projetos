# Pastor de Nuvens

**[Jogar](https://talesjacob-gif.github.io/projetos/jogos/Testes/Pastor-de-Nuvens/)**

Jogo pequeno para iPhone: você é o vento de um vale. Sem história com escolhas. Três dias com limites de 60, 65 e 70 segundos. No primeiro, aprenda a regar; no segundo, escolha a ordem das hortas; no terceiro, afaste a tempestade antes de regar. Cada nuvem de chuva entrega uma gota. A horta marcada com ⌛ tem prazo menor.

## Como jogar

Abra o link **Jogar** e toque em **Começar**. Passe o dedo na direção da horta mostrada. Gestos mais longos empurram mais; gestos curtos podem ser repetidos. Quando a nuvem alcança uma horta que precisa de água, ela **para e chove imediatamente**, mesmo se o gesto continuaria além dela. No dia 3, sopre primeiro a nuvem escura para a esquerda, para longe da casa. O botão **♫** liga/desliga o som; **Ⅱ** pausa. Ao voltar ao aplicativo, toque em **Continuar**. Se perder, toque em **Recomeçar**. Dias liberados e partida pausada são guardados no armazenamento local, quando disponível.

## Arquivos recebidos e aplicação

- `modelos/MANUAL.md`: orientou o ciclo de soprar → chover → crescer, a progressão em três dias e a identidade acolhedora.
- `modelos/QUALIDADE.md`: serviu de checklist; a situação de cada critério está registrada abaixo, sem presumir aprovação.
- `modelos/biblioteca/LEIA-ME.md`: orientou a separação entre implementação e evidência obtida em aparelho real.
- `modelos/APPLE-DEVELOPER.md`: orientou áreas de toque, margens seguras, pausa e feedback visual além do som.
- `modelos/biblioteca/01-criacao-e-diversao.md`: orientou objetivo claro, decisões de prioridade e sessão curta.
- `modelos/biblioteca/02-narrativa-e-arte.md`: orientou a arte própria em cores, silhuetas e sinais visuais de perigo e crescimento.
- `modelos/biblioteca/03-jogabilidade-e-controles.md`: orientou o gesto único, a detecção de passagem pela horta e o tratamento de interrupções.
- `modelos/biblioteca/04-audio-animacao-e-efeitos.md`: orientou sons sintetizados distintos para vento, chuva, perigo e resultado, acionados junto aos eventos.
- `modelos/biblioteca/05-programacao-e-desempenho.md`: orientou estados de partida, tempo independente dos quadros, salvamento e cache de escopo próprio.
- `modelos/README.md`: citado no pedido, **não foi enviado**; não foi possível consultar suas indicações adicionais.

Os links para fontes originais mencionados nos modelos não foram abertos nesta entrega. Não foram incorporadas bibliotecas nem obras externas.

## Qualidade — situação desta entrega

Nenhum teste em aparelho, instalação, execução de percurso completo ou sessão com jogadores foi realizado nesta entrega. Implementação não constitui prova de aprovação. Todos os critérios a seguir permanecem **pendentes**.

| Critério de `QUALIDADE.md` | Estado | Evidência necessária |
| --- | --- | --- |
| Primeira partida | Pendente | Observar alguém começar sem explicação externa. |
| Resposta de ação | Pendente | Registrar gesto, chuva, crescimento e sons no iPhone. |
| Resultado claro | Pendente | Registrar vitória e derrotas com som desligado. |
| Dificuldade e progressão | Pendente | Percorrer os três dias e observar os prazos. |
| Diversão observada | Pendente | Registrar vontade de repetir e justificativa de jogador. |
| Controles no iPhone | Pendente | Medir áreas de toque e verificar ausência de rolagem no aparelho. |
| Legibilidade de tela | Pendente | Capturar menor e maior iPhone previstos. |
| Movimento e colisão | Pendente | Verificar gestos curtos, longos e passagem pelas hortas. |
| Fluidez percebida | Pendente | Medir e observar o percurso em aparelho identificado. |
| Interrupção e retorno | Pendente | Sair e voltar durante partida, chuva e tempestade. |
| Progresso e integridade | Pendente | Fechar/reabrir e conferir gotas, dia e ausência de duplicação. |
| Instalação web app | Pendente | Instalar no iPhone, testar ícone e offline junto a outro jogo. |
| Ajustes sem regressão | Pendente | Reexecutar percurso e defeitos após correções futuras. |

## Instalação e limites conhecidos

Sirva os quatro arquivos no **mesmo diretório**, por HTTPS. O service worker guarda somente recursos sob o escopo desta pasta e só remove versões antigas do cache com prefixo `pastor-de-nuvens-offline-`; os dados usam a chave `pastor-de-nuvens:save:v1`. Não há servidor, serviço pago nem dependência externa. O som usa Web Audio e precisa de interação do usuário para iniciar. A compatibilidade do ícone SVG como ícone da Tela de Início, o funcionamento offline e a instalação em tela cheia **precisam ser verificados no Safari do iPhone**; não há PNG alternativo nesta entrega. Em navegação privada ou com armazenamento indisponível, o progresso pode não persistir. `file://` não permite verificar corretamente instalação e service worker.
