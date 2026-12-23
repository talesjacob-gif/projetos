# Engenharia e desempenho

## Estudo
- [Godot — Scene organization (original)](fontes/godot/scene_organization.rst): composição e responsabilidades.
- [Godot — General optimization tips (original)](fontes/godot/general_optimization.rst): identificar gargalo, medir, otimizar e medir de novo.
- [Apple — Improving your game's graphics performance and settings](https://developer.apple.com/documentation/Metal/improving-your-games-graphics-performance-and-settings).
- [Apple — Metal sample code library](https://developer.apple.com/documentation/metal/metal-sample-code-library): exemplos disponíveis na fonte, conferir licença individual.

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
Executar início a fim, repetir ação/resultado, reiniciar e interromper sessão. Quando há progresso, verificar salvamento e recuperação; testar versão integrada. Em jogos web instaláveis, validar cache offline e dados salvos com identificador próprio do jogo (nome da pasta/versão) para evitar conflito com outras instalações. Documentar falhas, reproduzir e corrigir sem alterar outros jogos. Registrar licenças de dependências e recursos; não tornar o motor sugerido obrigatório.
