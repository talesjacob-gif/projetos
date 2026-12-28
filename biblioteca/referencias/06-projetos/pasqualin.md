# Pasqualin · Da arte ao jogo

[Guia](../../AVATARES-3D.md) · [Referências de camaleões](../01-animais/README.md#camaleões) · [Histórico](../../../aplicativos/Laboratorio-de-Avatares-3D/README.md) · [Fase jogável](https://github.com/talesjacob-gif/projetos/pull/151)

| Campo | Registro |
| --- | --- |
| Pergunta | Como manter o olhar frontal e ainda reconhecer um camaleão de perfil? |
| Fonte | Arte do Estúdio, relatos do Tales na ficha #143 e referências anatômicas da área de animais. |
| Trecho | Retrato de 840 × 840, duas laterais, costas e oito capturas do modelo com intervalo de 45°. Estudos de imagem estática, sem estimativa de velocidade. |
| Observação | A frente escondia a falta de projeção do focinho e o encontro abrupto da coroa com a nuca. O arco deve sair das narinas e acompanhar a órbita. |
| Comparação | Desligar materiais, preservar câmera e comparar argila, render, visor e cena do jogo. Medir as pupilas e a região nasal separadamente. |
| Aparelho | Chromium móvel simulado a 390 × 844, Godot local 4.7.2 e exportação Web 4.8. Faltam medições de desempenho no iPhone físico. |
| Decisão | Preservar a V9.1 como matriz do Estúdio e usar a cópia de jogo sem alterar os arquivos editáveis. |

| Versão | Problema | Mudança e resultado | Decisão |
| --- | --- | --- | --- |
| V4, 10560bd | A forma se afastou da V3 ao ganhar expressões | A V4.1 recuperou a base da V3 mantendo os controles | Tratar a base aprovada e as novas expressões como testes separados |
| V8, d849ac3 | A semelhança frontal escondia o perfil | Na V9, c97e169, conferir focinho, crista, dedos e espiral em ambos os lados | Iniciar o próximo personagem pelo giro em argila |
| V9 → [V9.1](https://github.com/talesjacob-gif/projetos/commit/4cf46c6603d9b73e9ac14e23ae1dbd0e94b39bce) | Luz no focinho e transição para a nuca | O erro absoluto médio RGB no focinho caiu de 19,21 para 15,90. A distância das pupilas à referência ficou em 1,1 e 1,7 px. O perfil medido se manteve | Preservar o recorte de luz e a passagem contínua da crista. Essas medidas locais não provam identidade em todos os ângulos |
| [Caça à Mosquinha](https://github.com/talesjacob-gif/projetos/issues/150) | A partida pontuava mesmo com o modelo encoberto. Depois apareceu sem pigmentação | Separar o modelo em camada transparente e ativar as cores dos vértices no Godot | Conferir pixels da pele na captura, além dos estados da partida |
| V9.1 no [Godot](https://github.com/talesjacob-gif/projetos/pull/151), 9d4a9b2 → 4d6d5b3 | Com o mesmo GLB, a pele perdeu relevo e o olhar seguia a mosca logo na abertura | Recriar materiais, luz e reflexos do visor e preservar a expressão desconfiada inicial. Com pose e câmera fixas, o erro absoluto médio por canal RGB de 0 a 255 caiu de 36,26 para 2,92 no corpo. A captura da exportação Web atual mediu 2,76 em 390 × 780 | Verificar também cada olho, o focinho e a coroa. Comparar a cena publicada e as reações com o [roteiro de fidelidade](../../AVATARES-3D.md#fidelidade-entre-visor-e-jogo) |
