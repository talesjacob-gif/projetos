# Publicação

Os programas que publicam os jogos e aplicativos no site e mantêm as listas que o [Painel do Estúdio](https://talesjacob-gif.github.io/projetos/aplicativos/Painel-do-Estudio/index.html) lê. Rodam sozinhos, pelas [automações](../.github/workflows/README.md). Não usam IA.

O GitHub Pages serve a raiz da branch `main`. Quem abre o [endereço do site](https://talesjacob-gif.github.io/projetos/) vai direto para o Painel.

| Arquivo na raiz | O que guarda | Quem atualiza |
| --- | --- | --- |
| `catalogo.json` | Os jogos prontos | A automação |
| `aplicativos.json` | Os aplicativos prontos ou em protótipo | A pasta e o nome, quem produz. O `prototipo`, a automação |
| `previas.json` e `testes/` | As versões em teste dos jogos do Godot | A automação |

## Quando um projeto fica pronto

Antes do merge, quem produz deixa a entrada do projeto no mesmo pull request:

- **Jogo:** o arquivo `vitrine.json` na pasta do jogo, com `nome` e `frase`, que o Painel mostra. O nome do arquivo é antigo e ficou para não quebrar nada.
- **Aplicativo com versão web:** uma linha em `aplicativos.json` com a pasta, o nome e a frase. Letras sem acento, números, traços ou sublinhados no nome da pasta.

Enquanto houver `PROTOTIPO.md` na pasta, o jogo fica fora do catálogo e o aplicativo aparece como protótipo.

## Prévias dos jogos

- Aparecem no botão **Testar** do Painel. Valem para pull request aberto deste repositório, fora de rascunho, com `Closes #número` na primeira linha, título da issue igual ao nome da pasta (sem contar espaços, hífens e acentos) e aviso da automação do Godot para a versão atual.
- Cada prévia copia só os 15 arquivos de execução. As antigas continuam abrindo, para não quebrar links já enviados.
- O site tem limite de 950 MB. Ao passar disso, a geração para e pede para rever as prévias antigas.
- Tudo o que está no site é público, inclusive os arquivos de uma prévia.
- O `_config.yml` deixa o Laboratório de Avatares 3D fora do site, pelo tamanho. Ele abre pelos links do GitHub.

## Programas

| Programa | O que faz |
| --- | --- |
| [catalogo.py](catalogo.py) | Monta as listas e confere os arquivos públicos de cada projeto |
| [entregas.py](entregas.py) | Atualiza as listas e acrescenta as prévias |
| [publicar.py](publicar.py) | Confere o pacote de uma versão do Godot |
| [conferir.py](conferir.py) | Abre cada endereço do site e compara com o repositório |
| [icones.py](icones.py) | Gera e confere as reduções do [ícone do projeto](../biblioteca/IDENTIDADE.md#ícones-de-projeto) |

## Testar no computador

```sh
python3 -m unittest discover -s publicacao/testes
python3 publicacao/publicar.py SHA jogos/Categoria/Nome ../saida-vazia
```

Para jogar a saída, sirva só essa pasta em localhost e rode `node publicacao/testes/jogar.cjs URL`, com barra no fim. Requer Playwright e Chromium.
