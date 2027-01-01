# Engenharia e desempenho

## Estudo
- [Godot — Scene organization (original)](fontes/godot/scene_organization.rst): composição e responsabilidades.
- [Godot — General optimization tips (original)](fontes/godot/general_optimization.rst): identificar gargalo, medir, otimizar e medir de novo.
- [Apple — Improving your game's graphics performance and settings](https://developer.apple.com/documentation/Metal/improving-your-games-graphics-performance-and-settings).
- [Apple — Metal sample code library](https://developer.apple.com/documentation/metal/metal-sample-code-library): exemplos disponíveis na fonte, conferir licença individual.

## Antes de programar
Jogo novo é feito no Godot, conforme o [guia do Godot](../GODOT.md). Partir do [projeto base](../godot-base/) e consultar os [exemplos](../exemplos/) antes de escrever do zero.

## Mecânicas e sistemas
Antes do código, responder cada item em uma frase, a partir da ficha e do `demo.md`:

| Item | No código, conferir |
| --- | --- |
| **Espaço** | Onde se joga, limites e câmera. |
| **Objetos, atributos e estados** | O que existe, o que cada coisa guarda e em que estados fica. |
| **Ações e reações** | Cada ação tem resposta na tela e no som. |
| **Regras** | Como se ganha, se perde e o que não pode. |
| **Habilidade** | O que o jogador melhora com a prática. |
| **Chance** | O que é sorteado. Permitir repetir o sorteio nos testes. |

## Oficina
Separar entrada, estado do jogo, simulação, visual e áudio sem fragmentar demais um protótipo simples. Usar máquina de estados quando houver menu, partida, pausa e resultado. Evitar atualizar pontuação acidentalmente em todo quadro. Separar tempo de simulação e apresentação; definir metas compatíveis com dispositivo, gênero e complexidade. Manter um percurso reproduzível para comparar versões.

Exemplo conceitual de estado original:
```
menu -> jogando
jogando -> pausa -> jogando
jogando -> resultado (somente uma vez)
resultado -> jogando (novo estado limpo)
qualquer estado -> menu (encerrar sessão)
```

Ao encontrar travamento, medir duração de quadros e separar carregamento, simulação, CPU/GPU e memória conforme ferramentas disponíveis. Comparar antes/depois na mesma cena e aparelho. Não confundir FPS médio com ausência de engasgos; informar meta, período, dispositivo e percentis ou distribuição quando medidos.

## Verificação
Antes de entregar, conferir a lista **Reprova se** da issue, item por item.

Executar início a fim, repetir ação/resultado, reiniciar e interromper sessão. Quando há progresso, verificar salvamento e recuperação; testar versão integrada. Em jogos web instaláveis, validar cache offline e dados salvos com identificador próprio do jogo (nome da pasta/versão) para evitar conflito com outras instalações. Documentar falhas, reproduzir e corrigir sem alterar outros jogos. Registrar licenças de dependências e recursos.

## Em aplicativo

A tecnologia é a da ficha; Godot só se ela disser. No lugar das mecânicas, responder antes do código, a partir de [Telas, fluxo e dados](08-aplicativos-telas-fluxo-e-dados.md): telas e estados (vazia, carregando, erro, concluído), dados guardados, regras e cálculos, e o que acontece sem internet. Separar tela, regras e dados. Conferir os cálculos com exemplos, a gravação interrompida e a atualização sem perder dados antigos.
