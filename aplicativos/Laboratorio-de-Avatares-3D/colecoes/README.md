# Coleções 3D do Estúdio

No Laboratório, abra **Coleções 3D**. Pesquise pelo nome, pela espécie ou por uma categoria. Toque em **Animados** para ver só modelos com clipes. A busca também aceita os identificadores originais em inglês. Feche o modelo para voltar aos filtros e à página da lista.

- Arraste para girar. Use a pinça ou os botões de zoom. O botão central restaura a câmera.
- Selecione um movimento, mude a velocidade ou deslize a barra para examinar uma pose. Com movimento reduzido, toque em reproduzir. O endereço aponta para o modelo e o clipe escolhidos.
- Nos aventureiros, marque os equipamentos que quer ver. As opções de visualização não alteram os arquivos originais.
- **Baixar GLB** inclui a geometria, os materiais e todos os clipes disponíveis. A fauna também oferece **GLB estático**. A prévia e o download continuam disponíveis se o navegador não puder abrir o 3D.

## Origem e escopo

| Coleção | Modelos | Com animação | Conteúdo |
| --- | ---: | ---: | --- |
| [Fauna brasileira](fauna) | 450 | 450 | Repouso e uma ação por espécie. Há também 450 arquivos estáticos. |
| [Aventureiros](aventureiros) | 32 | 5 | 76 clipes por personagem, incluindo a variante com capuz. Outros 27 itens são equipamentos. |
| [Masmorras](masmorras) | 203 | 0 | Cenários e objetos |
| [Esqueletos](esqueletos) | 17 | 4 | 95 clipes por personagem e 13 equipamentos |
| [Mobiliário](moveis) | 53 | 0 | Móveis e decoração |
| [Mundo medieval](medieval) | 221 | 0 | Terrenos, construções e natureza |
| **Total** | **976** | **459** | **1.426 arquivos GLB** |

Os [repositórios de Kayquer e Kay Lousberg](../PACOTES.md) estão fixados por revisão no importador. Cada pasta preserva a licença CC0 do pacote. O catálogo inclui as cenas GLB e glTF dos seis pacotes gratuitos. As cenas glTF viraram GLB com os dados e as texturas incorporados. Componentes de uma cena, como a tampa de um baú, continuam juntos. Não repetimos OBJ, FBX ou projetos de demonstração. As miniaturas foram renderizadas a partir dos GLBs. Os [15 modelos da Kenney](../movimentos/kenney) já disponíveis ficam em Movimentos.

## Como reproduzir

Na pasta do Laboratório, com Git, Python 3, Playwright e Chromium instalados, use uma pasta de fontes fora do repositório. O importador verifica o commit e se cada cópia está limpa.

```sh
python3 colecoes/importar.py /tmp/fontes-colecoes --baixar
python3 -m http.server 8000 --bind 127.0.0.1
```

Em outro terminal, ainda na pasta do Laboratório, gere as prévias e rode os testes.

```sh
python3 colecoes/miniaturas.py http://127.0.0.1:8000/ --refazer
python3 testes/catalogo.py
python3 testes/colecoes_3d.py http://127.0.0.1:8000/
```

Sem `--refazer`, o gerador cria apenas as miniaturas ausentes. Para abrir a galeria no computador, visite [a página local](http://127.0.0.1:8000/colecoes.html).
