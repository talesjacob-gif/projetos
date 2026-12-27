# Exemplos prontos do Godot

Peças para consultar e reaproveitar, quase todas de outros autores. **Não ler tudo:** achar na tabela o que o jogo precisa e abrir só aquela pasta.

| Pasta | Para que serve | Abrir quando o jogo tiver |
| --- | --- | --- |
| [rpg_por_turnos](rpg_por_turnos) | Andar em mapa quadriculado, conversar e lutar por turno | RPG, exploração em 2D ou batalha por turno |
| [personagem_com_ossos](personagem_com_ossos) | Personagem 2D cortado em partes, que se mexe com ossos | Desenho que precisa respirar, andar ou gesticular |
| [efeitos_no_personagem](efeitos_no_personagem) | Contorno, brilho, desfoque, silhueta e dissolver | Destaque, dano ou sumiço de personagem |
| [luz_e_sombra_2d](luz_e_sombra_2d) | Luzes que projetam sombra em cenário 2D | Noite, lampião, clima de mistério |
| [movimento_suave](movimento_suave) | Mover, girar, crescer e piscar com suavidade | Botões, cartas, menus e transições |
| [efeitos_2d](efeitos_2d) | Sete efeitos soltos: água, nuvens, onda de choque, contorno, dissolver, troca de cores e desfoque | Cenário vivo ou golpe com impacto |
| [plataforma_3d](plataforma_3d) | Jogo 3D pequeno e completo, com câmera, pulo, moedas e modelos | 3D simples e colorido |
| [modelo_blender](modelo_blender) | Receita que constrói uma chave no Blender e gera o `.glb` | Objeto 3D com detalhe, como manda o [guia do Blender](../BLENDER.md) |

## Como usar

- Copiar só o pedaço útil para a pasta `godot/` do jogo e adaptar. Nunca editar aqui nem entregar o exemplo como se fosse o jogo.
- Os exemplos usam teclado. No jogo, tudo precisa funcionar com o dedo, como manda o [guia do Godot](../GODOT.md).
- A imagem escolhida pelo Tales manda no visual. A arte dos exemplos é só para entender como funciona.
- Ao usar código daqui, copiar junto o `LICENSE.md` da pasta e citar a origem no README do jogo.

## Origem e licença

| Pasta | Origem | Licença |
| --- | --- | --- |
| `rpg_por_turnos`, `personagem_com_ossos`, `efeitos_no_personagem`, `luz_e_sombra_2d`, `movimento_suave` | [godot-demo-projects](https://github.com/godotengine/godot-demo-projects), do Godot, `64e8cd6`: pastas `role_playing_game`, `skeleton`, `sprite_shaders`, `lights_and_shadows` e `tween`, em `2d` | MIT |
| `plataforma_3d` | [Starter-Kit-3D-Platformer](https://github.com/KenneyNL/Starter-Kit-3D-Platformer), da Kenney, `3fa8a04` | Código MIT; imagens, modelos e sons CC0; fonte Lilita One, OFL |
| `modelo_blender` | Do próprio Estúdio | Uso livre nos jogos do Estúdio |
| `efeitos_2d` | [godot-shaders](https://github.com/gdquest-demos/godot-shaders), do GDQuest, `158a490` | Código MIT |

**Cuidado com o GDQuest:** a arte do `godot-shaders` proíbe uso comercial. Aqui entrou só o código. Não baixar as imagens nem os modelos de lá.

Todas essas licenças permitem jogo vendido. As capturas de tela foram retiradas. O `plataforma_3d` foi ajustado para o Godot 4.8, o modo Compatibilidade e o navegador; os outros não foram alterados.

## Testado em 24/12/2026

Vale para os projetos de Godot. O `modelo_blender` foi gerado no Blender 5.3.1 em 27/12/2026 e ainda não foi testado no Godot.

Os seis projetos abriram no Godot 4.8 e na versão de navegador, no Chrome, sem erro. Os sete efeitos de `efeitos_2d` compilaram no modo Compatibilidade. **Falta testar** no iPhone.
