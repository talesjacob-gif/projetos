# Estúdio de Personagens

[Pedido #109](https://github.com/talesjacob-gif/projetos/issues/109) · [Editor](index.html) · [Exemplos Godot](exemplos/index.html) · [Integração](integracao/README.md)

Ferramenta 2D para navegador com WebGL 2. Todo o trabalho de edição acontece no aparelho. O editor e cada exemplo podem rodar sem as pastas dos jogos.

## Comece com Pasqualin

1. Arraste o dedo para guiar o olhar. Toque no palco ou em **Testar** para ver a cauda reagir. A reação se soma à respiração. No celular, alterne entre **Camadas**, **Ajustes** e **Tempo**.
2. Selecione **Cauda**. Mude o atraso e a intensidade da respiração. O atraso vale para a parte selecionada. Respiração, duração do ciclo, elasticidade e alcance do olhar valem para o personagem ou ciclo inteiro.
3. Escolha **Toque na cauda** na linha do tempo para examinar só a reação. Passe para 0,25×, pause e use os botões de quadro anterior e seguinte. Cada passo representa 1/60 s.
4. Selecione o instante e a parte desejados, toque em **Pose**, ajuste a rotação e conclua. Os losangos abrem poses existentes. O controle de instante muda a posição de uma pose intermediária. Os extremos da reação preservam o repouso.
5. Use o ícone de tela dividida para sobrepor a referência. Ajuste a transparência ou abra a comparação lado a lado em repouso.
6. **Salvar** baixa um arquivo editável com a referência. Guarde o arquivo antes de fechar. Para reabrir, toque no nome do personagem e escolha **Abrir arquivo salvo**. Os exemplos iniciais permanecem disponíveis no mesmo menu.
7. **Exportar** baixa o pacote para o jogo. Leve o arquivo e o [reprodutor](integracao/README.md) para o projeto escolhido.

## Crie outro personagem

No menu do nome, escolha **Novo projeto**. Importe PNGs transparentes. A tela mede 750 × 800 unidades. Imagens menores são ajustadas proporcionalmente à tela. Para facilitar o alinhamento, prepare todas as peças com a mesma margem transparente.

- Use **+** para adicionar uma pintura independente ou uma região deformável na pintura selecionada. As setas mudam a ordem das pinturas. O ícone de olho liga ou desliga a imagem ou a influência da região.
- Em **Montagem**, indique a função, o vínculo com outra parte, a posição e a escala. A cruz move a parte. O osso mostra os pivôs que você pode arrastar. O retângulo indica a área de influência da região. Posicione os limites sobre as juntas e ajuste a curvatura aos poucos.
- Para piscar e seguir o dedo, crie uma região com a função **Olho** para cada olho pintado. Ajuste o centro e os raios sobre a abertura. A pálpebra usa a cor da pintura logo acima. Para respirar, escolha **Corpo** e posicione o pivô perto dos pés.
- Para reaproveitar um ciclo, abra a Pipa, escolha **Repouso** ou **Toque**, use **Trazer movimento de outro projeto** no menu do nome e escolha o arquivo salvo de Pasqualin. Confira as correspondências antes de aplicar. O editor associa por função e nome, depois por função em ordem de montagem. Partes livres exigem nomes iguais. Partes ausentes ficam de fora. A transferência substitui só o ciclo escolhido. É possível desfazer.

## O que foi conferido

- [Referência e montagem em repouso](validacao/comparacao.png) com a pintura aprovada da [#86](https://github.com/talesjacob-gif/projetos/issues/86). A silhueta foi recortada com uma máscara vetorial. Uma malha contínua liga corpo, cabeça, olhos e cauda. A reação usa uma adaptação editável da curva de toque da versão publicada. Os ajustes de risada e raiva seguem na #86.
- [Sete quadros de cada personagem](validacao/quadros.jpg) com reação, retorno e piscada. Pipa é uma coruja original sem cauda que usa o mesmo reprodutor para respirar, piscar, olhar e reagir.
- [Jardim](validacao/jardim.png) e [Luar](validacao/luar.png) carregaram o mesmo pacote em projetos separados no Godot 4.8 e na exportação Web do Chromium. O editor foi testado com mouse e toque simulado.
- **Ainda falta** testar no Safari de um iPhone físico, incluindo a meta de 60 quadros por segundo, gestos, arquivos e retorno do segundo plano. A execução por software no ambiente de testes não comprova a taxa no aparelho.

## Rodar e testar localmente

Sirva esta pasta por HTTP, sem instalar dependências no editor.

```sh
python3 -m http.server 8731 --bind 127.0.0.1
```

Abra [o editor local](http://127.0.0.1:8731/). Em outro terminal, rode os testes com Node 22 ou superior. Para o segundo comando, use Playwright com Chromium instalado ou defina a variável CHROMIUM com o caminho do navegador.

```sh
node validacao/motor.test.mjs
node validacao/navegador.cjs
```

## Escopo da versão 1

Dois ciclos por pacote, até 24 partes e quatro regiões de olhos por pintura. As poses são 2D e a deformação é limitada à pintura disponível. Grandes rotações podem exigir novas peças. Cada jogo controla suas interações. Os exemplos demonstram reprodução e toque, sem incorporar a lógica do jogo do Pasqualin.

A arte de Pasqualin vem do projeto do Estúdio Tales. Ícones de interface sob a [licença do Lucide](arte/LICENCA-lucide.txt). Os exemplos incluem os arquivos oficiais Web sem threads do [Godot 4.8 e licenças de terceiros](https://godotengine.org/license/).
