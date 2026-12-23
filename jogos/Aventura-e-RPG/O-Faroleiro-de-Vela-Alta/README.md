# O Faroleiro de Vela Alta

**[Jogar](https://talesjacob-gif.github.io/projetos/jogos/Aventura-e-RPG/O-Faroleiro-de-Vela-Alta/)**

**[Pedir ajuste](https://github.com/talesjacob-gif/projetos/issues/43)**

Aventura narrativa instalável para iPhone. Em três noites, visite o porto, a vila e o farol, converse com Lia e Davi, examine a pista de cada noite e escolha um rumo para a ilha. Depois, leia a placa dos baús, use V e M como anotações opcionais, selecione **um** baú e confirme. Um erro piora a tempestade e custa óleo, mas não bloqueia o fim. Suas escolhas determinam qual dos dois finais acontece. O tempo pretendido é de 10 a 15 minutos; **não foi medido**.

## Arquivos da entrega

- `index.html`: jogo completo, incluindo narrativa, três cenas desenhadas em canvas, enigmas calculados, interface, áudio sintetizado, salvamento e pausa.
- `manifest.webmanifest`: metadados para instalação e abertura independente do navegador.
- `sw.js`: cache offline limitado ao escopo e ao identificador exclusivos deste jogo; não apaga caches de outros jogos.
- `icon.svg`: ícone original do farol; a página também gera um ícone PNG para o link de ícone da Tela de Início quando o navegador permite.
- `README.md`: instruções, decisões de produção, referências recebidas e estado da verificação.

## Como jogar e instalar

Abra o endereço publicado da pasta deste jogo em **Safari** no iPhone. Toque em **Compartilhar** → **Adicionar à Tela de Início** → **Adicionar**. Abra o ícone criado. O endereço público será fornecido pela publicação do repositório; este arquivo não inventa um link de implantação. O primeiro carregamento e a instalação exigem acesso ao endereço hospedado; depois, o service worker foi preparado para servir os arquivos essenciais offline. A instalação e o funcionamento offline ainda precisam de verificação no iPhone.

Toque nas três abas para viajar; os cartões na paisagem representam pessoas e objetos. O botão ☷ traz instruções, estado da confiança e opção de recomeçar. ♫ controla o som. O áudio começa após uma interação permitida pelo navegador. Fechar e voltar deve restaurar a cena salva; ao alternar aplicativos a partida deve pedir para continuar.

## Decisões de design

- **Experiência:** curiosidade e responsabilidade, não apenas acertar a resposta. Dois moradores querem coisas incompatíveis da mesma luz. Três escolhas de rumo, uma por noite, definem o desfecho; os enigmas não votam.
- **Ritmo:** primeira noite apresenta pessoas e inscrições; a segunda revela por que a torre apagou; a terceira revela a autora e resolve o destino da luz. Em todas: explorar → ouvir → descobrir → decidir → deduzir → observar consequência.
- **Controles:** navegação por botões, hotspots e cartões de baú separados em marcação e seleção. Áreas principais têm dimensão CSS mínima de 44 px; equivalência em pontos e ergonomia requerem aferição no iPhone.
- **Arte e áudio:** mar azul profundo, silhuetas e janelas âmbar; neblina, chuva, ondas e feixe desenhados no canvas. Ruídos filtrados e notas sintetizadas no Web Audio, sem arquivos externos. Preferência do sistema por movimento reduzido é respeitada na animação. Efeitos visuais e textuais também comunicam os eventos sem depender do som.
- **Integridade:** as três localizações candidatas são avaliadas contra a contagem de verdades de cada placa; exige-se solução única. Salvamento usa chave própria `estudio-tales:O-Faroleiro-de-Vela-Alta:save:v1`; o cache usa prefixo próprio e escopo `./`. Não há exclusão de dados de outros jogos. Novo jogo substitui apenas a partida deste jogo.

## Arquivos de orientação recebidos e aplicação

- `agents` (regras de trabalho): jogo isolado em pasta própria, entrega PWA e escopo de dados/cache separado; abertura do PR e comentário na issue ficam com a automação.
- `readme` (regras do repositório): categoria, histórico da issue e trabalho circunscrito a este jogo.
- `modelos/MANUAL.md` (versão 1.0): conceito, ciclo, narrativa com consequências, arte, controles, ritmo e acabamento orientararam o escopo.
- `modelos/QUALIDADE.md`: tabela de verificação abaixo; sem prova, estado pendente.
- `modelos/APPLE-DEVELOPER.md` (23/12/2026): áreas de toque, legibilidade, retomada, som acionado por gesto e não prometer validação em dispositivo.
- `modelos/biblioteca/LEIA-ME.md` (23/12/2026): separar evidência técnica de observação de jogadores; fontes externas não foram abertas nesta entrega.
- `modelos/biblioteca/01-criacao-e-diversao.md`: escolhas com consequências, progressão curta e necessidade de validação real de diversão.
- `modelos/biblioteca/02-narrativa-e-arte.md`: estados narrativos explícitos, cenas identificáveis e duas resoluções sem beco sem saída.
- `modelos/biblioteca/03-jogabilidade-e-controles.md`: respostas imediatas ao toque, seleção distinta de anotações e confirmação antes de abrir.
- `modelos/biblioteca/04-audio-animacao-e-efeitos.md`: sons diferentes associados a ação, erro, acerto e luz; pausa de áudio.
- `modelos/biblioteca/05-programacao-e-desempenho.md`: fases separadas, salvamento por cena e cache com identificador exclusivo.
- `modelos/biblioteca/fontes/ink/WritingWithInk.md`, seções *Choices*, *Branching The Flow* e *Global Variables*: ramificações e consequências de estado como referência conceitual; nenhuma biblioteca ink foi incorporada.
- `modelos/README.md`: mencionado nas instruções, **não foi incluído** entre os arquivos fornecidos; suas indicações específicas não puderam ser verificadas. Foram usados os guias efetivamente enviados acima. Nenhuma URL de fonte externa foi consultada nesta entrega.

## Qualidade — estado desta entrega

**Não houve execução registrada, playtest, captura nem teste em iPhone nesta entrega.** A existência de código não é prova de funcionamento ou diversão. Os itens abaixo ficam pendentes até serem conferidos com evidências reais; anotar dispositivo, versão, percurso e resultado na issue quando houver verificação.

| Item de `QUALIDADE.md` | Estado | Prova ainda necessária |
| --- | --- | --- |
| Primeira partida | Pendente | Relato de jogador novo. |
| Resposta de ação | Pendente | Registro audiovisual no iPhone. |
| Resultado claro | Pendente | Vídeo de acerto, erro e ambos os finais. |
| Dificuldade e progressão | Pendente | Percurso completo comentado. |
| Diversão observada | Pendente | Relato de vontade de repetir e por quê. |
| Controles no iPhone | Pendente | Captura e toque em aparelho físico. |
| Legibilidade de tela | Pendente | Capturas nos extremos de tamanho previstos. |
| Movimento e colisão | Pendente | Registro das interações críticas. |
| Fluidez percebida | Pendente | Medição e observação em aparelho identificado. |
| Interrupção e retorno | Pendente | Alternar aplicativos durante diálogo e enigma. |
| Progresso e integridade | Pendente | Fechar/reabrir, errar e reiniciar com estado registrado. |
| Instalação web app | Pendente | Instalar no iPhone, usar offline e comparar com outro jogo instalado. |
| Ajustes sem regressão | Pendente | Reexecução após correções, se ocorrerem. |

Em especial, Safari pode variar no suporte a ícone SVG e a ícones de toque gerados em `data:`; conferir o ícone instalado em dispositivo real. A implementação é uma entrega de código, não uma alegação de aprovação nesses critérios.