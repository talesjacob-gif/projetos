# Apple Developer — referências para jogos e aplicativos

**Estúdio Tales • 23/12/2026**

Complemento ao [Manual criativo](MANUAL.md), voltado especialmente a iPhone e iPad. Este arquivo reúne referências oficiais gratuitas para estudo e uma síntese prática original do Estúdio. Não é uma publicação da Apple nem uma cópia integral dos seus materiais. Os links apontam para as versões oficiais; vídeos, slides, ferramentas e exemplos com download disponível devem ser obtidos na fonte, respeitando as respectivas licenças. Não é necessário adotar uma tecnologia específica apenas por estar citada aqui.

## 1. Cursos, tutoriais e exemplos
- [Apple Developer — Learn](https://developer.apple.com/learn/): aulas, vídeos e atividades.
- [Pathways](https://developer.apple.com/pathways/): trilhas Games, Design, iOS, App Store, Swift e SwiftUI.
- [Trilha inicial para desenvolvedores](https://developer.apple.com/pathways/developer/): ferramentas e primeiros protótipos.
- [Games — visão geral](https://developer.apple.com/games/).
- [Games — primeiros passos](https://developer.apple.com/games/get-started/): roteiro técnico, vídeos, áudio, gráficos, comandos, acessibilidade e motores.
- [Swift Playgrounds](https://developer.apple.com/documentation/swift-playgrounds): aprendizagem interativa em Mac e iPad.
- [SpriteKit](https://developer.apple.com/documentation/SpriteKit): jogos 2D.
- [Metal — galeria de exemplos](https://developer.apple.com/documentation/metal/metal-sample-code-library): exemplos com código para download; conferir a licença de cada pacote.

## 2. Design, controles e acessibilidade
- [Designing for games](https://developer.apple.com/design/human-interface-guidelines/designing-for-games/).
- [Game controls](https://developer.apple.com/design/human-interface-guidelines/game-controls).
- [Apple Design Resources](https://developer.apple.com/design/resources/): materiais e modelos visuais disponíveis para download conforme os termos de cada recurso.
- [Accessibility](https://developer.apple.com/documentation/accessibility/).

Aplicação no Estúdio: comandos compreensíveis e alcançáveis com os dedos; interface que não invade áreas reservadas do sistema; resposta perceptível ao toque; comunicação que não depende exclusivamente de cor ou som; objetivo inicial compreensível sem assistência externa.

## 3. Som, vibração e animações
- [Designing Audio-Haptic Experiences — WWDC19](https://developer.apple.com/videos/play/wwdc2019/810/): vídeo, slides PDF e exemplos disponíveis na página.
- [Explore immersive sound design — WWDC23](https://developer.apple.com/videos/play/wwdc2023/10271/).
- [Games — primeiros passos, seções de áudio e interação](https://developer.apple.com/games/get-started/).
- [SpriteKit — animações e física 2D](https://developer.apple.com/documentation/SpriteKit).

Aplicação no Estúdio: sons associados ao instante da ação, efeitos diferentes para acerto e erro, confirmação visual, volume equilibrado e vibração quando apropriada e suportada. Verificar tudo no iPhone real. Em protótipos web, verificar as limitações do navegador e não prometer vibração nativa sem suporte.

## 4. Desempenho, estabilidade e bateria
- [Improving your game’s graphics performance and settings](https://developer.apple.com/documentation/Metal/improving-your-games-graphics-performance-and-settings).
- [Games — primeiros passos, seção Go further](https://developer.apple.com/games/get-started/): análise gráfica, memória e ferramentas de desempenho.
- [Metal — exemplos para download](https://developer.apple.com/documentation/metal/metal-sample-code-library).

Aplicação no Estúdio: definir aparelhos-alvo e meta de fluidez conforme escala do jogo; medir travamentos, carregamento, uso de memória, aquecimento e consumo durante sessões representativas; ajustar efeitos e resolução quando necessário. Registrar o aparelho e versão testados, distinguindo observação de medição.

## 5. Conquistas, rankings e recursos sociais
- [Game Center](https://developer.apple.com/game-center/).
- [Games — visão geral](https://developer.apple.com/games/).

Aplicação no Estúdio: conquistas e ranking apenas quando contribuírem para a experiência; o ciclo principal deve ser divertido independentemente deles. Integrações on-line são opcionais conforme o escopo; validar requisitos da conta e compatibilidade antes de implementá-las.

## 6. Testes e publicação
- [Apple Developer Program — inscrição](https://developer.apple.com/br/help/account/membership/program-enrollment/).
- [TestFlight](https://developer.apple.com/testflight/).
- [App Store Connect](https://developer.apple.com/app-store-connect/).
- [Preparação para envio](https://developer.apple.com/app-store/submitting/).
- [Diretrizes de revisão — português](https://developer.apple.com/app-store/review/guidelines/pt/).
- [App Review](https://developer.apple.com/app-store/review/).

Aplicação no Estúdio: verificar regras vigentes antes do envio; entregar jogo funcional e completo; preparar informações de privacidade, classificação etária, imagens reais do jogo, descrição, ícone, suporte e direitos sobre todos os recursos utilizados. Não publicar protótipos como produtos completos. TestFlight e distribuição pública exigem conta de desenvolvedor elegível; protótipos web podem ser testados sem contratar essa assinatura.

## 7. Checklist de referência para o iPhone

Usar os itens relevantes em conjunto com o manual criativo existente, sem criar um fluxo de aprovação adicional. Marcar não aplicável com justificativa.

- [ ] A primeira interação orienta o jogador e permite começar rapidamente.
- [ ] Objetivos, comandos, estados de sucesso e falha estão claros.
- [ ] Ações importantes têm confirmação perceptível e sincronizada.
- [ ] O layout funciona em tela real, inclusive perto das bordas e áreas do sistema.
- [ ] Áudio, animações e controles foram experimentados no aparelho-alvo.
- [ ] Dificuldade, variedade e recompensas correspondem à experiência proposta.
- [ ] O jogo não apresenta interrupções que prejudiquem a sessão.
- [ ] Pausa, retomada e progresso funcionam conforme a proposta.
- [ ] Acessibilidade e alternativas de feedback foram consideradas.
- [ ] Para publicação, foram revisados os requisitos oficiais atuais da Apple.

**Manutenção:** consultar as páginas originais ao planejar recursos ou enviar versões à App Store. A curadoria cobre os temas relevantes discutidos, não é uma reprodução de todo o catálogo Apple Developer. Nenhum SDK, vídeo, PDF ou exemplo de código de terceiros foi incorporado ao repositório público; os respectivos downloads permanecem nos sites oficiais.
