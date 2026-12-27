# Metalepsis

[Pedido único 127](https://github.com/talesjacob-gif/projetos/issues/127) · [Escopo da comparação](PROTOTIPO.md) · [Origem e licença dos sons](SONS.md)

Protótipo para navegador em celular na vertical. O nome interno é `Metalepsis A`. O progresso usa `user://Metalepsis A.save` e o cache Web tem prefixo próprio. O teste é pelo Safari. A instalação fica para a versão escolhida por Tales.

## Validação técnica

Na pasta `godot`, com o Godot 4.8 estável e os modelos Web instalados, executar em uma cópia de teste com dados separados.

```sh
godot --headless --import
godot --headless --script teste.gd
godot --headless --export-release Web ../index.html
```

O teste cancela se o arquivo de progresso existir. A exportação gera um pacote de navegador sem threads. Usar HTTP em ambiente de desenvolvimento local ou HTTPS para entrega. Evitar abrir diretamente pelo sistema de arquivos.

As fontes indicadas abaixo são as da biblioteca do commit `8bd252f55accaf6ff04b873b3de2419e82fcab91`. Os trechos consultados das referências em inglês estão identificados em cada item.

## Biblioteca aplicada

- `biblioteca/README.md` — seleção para quebra-cabeça, narrativa com escolhas, Godot e verificação de gestos.
- `biblioteca/MANUAL.md` — uma sala jogável, decisões pelas ações e progressão sem tutorial.
- `biblioteca/QUALIDADE.md` — resultados verificáveis separados das hipóteses de compreensão, duração e vontade de continuar.
- `biblioteca/guias/LEIA-ME.md` — separação entre teste técnico e observação no aparelho.
- `biblioteca/APPLE-DEVELOPER.md` — alvos grandes, retomada do primeiro plano e redundância entre sinais visuais e sonoros.
- `biblioteca/IDENTIDADE.md` — linguagem visual sóbria e ícone próprio, sem alterar a identidade do Estúdio.
- `biblioteca/guias/01-criacao-e-diversao.md` — progressão por experimentação e teste inicial sem orientação.
- `biblioteca/guias/02-narrativa-e-arte.md` — pensamentos breves relacionados ao estado da sala.
- `biblioteca/guias/03-jogabilidade-e-controles.md` — cancelamento, multitoque, margens e repetição do gesto a 30, 60 e 120 eventos por segundo.
- `biblioteca/guias/04-audio-animacao-e-efeitos.md` — emissão de som por evento e sinal visível mesmo com áudio desligado.
- `biblioteca/guias/05-programacao-e-desempenho.md` — regras separadas da apresentação, cenário estático reutilizado e medição do navegador.
- `biblioteca/guias/fontes/ink/WritingWithInk.md` — Choices, Conditional Choices, Global Variables e Conditional blocks orientaram as reações condicionais em GDScript. Não há dependência de ink.
- `biblioteca/GODOT.md` — modelo do Estúdio, Godot 4.8, renderizador Compatibilidade, exportação Web, ícones e progresso isolado.
- `biblioteca/guias/fontes/godot/scene_organization.rst` — relações entre nós e dependências mediadas pela cena principal.
- `biblioteca/guias/fontes/godot/input_examples.rst` — Events versus polling e Touch events, identificação do toque ativo e do arraste.
- `biblioteca/guias/fontes/godot/audio_buses.rst` — níveis do Master e limites do modo Sample no navegador. Ganhos definidos por fonte.
- `biblioteca/guias/fontes/godot/general_optimization.rst` — Measuring performance e Hypothesis testing, conferência do comportamento durante o zoom.
- `biblioteca/exemplos/README.md` — seleção de exemplos 2D sem copiar recursos.
- `biblioteca/exemplos/luz_e_sombra_2d/README.md` — iluminação 2D avaliada, com halos simples no protótipo.
- `biblioteca/exemplos/movimento_suave/README.md` — transições avaliadas, com interpolação por tempo no afastamento da câmera.
- `biblioteca/REFERENCIAS.md` — origem e direitos documentados separadamente.
- `biblioteca/referencias/06-projetos/pinguim-e.md` — seção Teste no iPhone, distinção entre navegador simulado e aparelho físico.
