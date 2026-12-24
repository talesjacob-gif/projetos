# Ferramentas de recorte

Scripts em Python (OpenCV) que tiram as peças do jogo do próprio pacote de arte aprovado, sem redesenhar nada:

1. `fundo2.py`: casinha sem o personagem e sem a sombra (`/tmp/trab/fundo.png`).
2. `sombra2.py`: sombra da pose principal, para ela acompanhar o personagem.
3. `build.py <pasta godot/arte>`: recorta a pose principal e as poses de reação, separa as íris e gera ícones.
4. `malha.py <pasta godot/arte>`: malha e pesos dos ossos (cabeça, peito, quadril, cauda e chão).
5. `montagem.py <pasta godot/arte> <saida.jpg>`: teste de montagem, lado a lado com a pose aprovada.

Os scripts esperam rodar a partir de `/tmp/trab`, com os outros arquivos desta pasta ao lado.
