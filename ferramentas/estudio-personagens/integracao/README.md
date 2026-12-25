# Usar um personagem no Godot 4.8

1. No editor, clique em **Exportar**. Copie o pacote JSON e os arquivos [personagem.gd](personagem.gd) e [malha.gdshader](malha.gdshader) para a mesma pasta do seu jogo. No exemplo abaixo, os três ficam na raiz e o pacote se chama `ator.json`.
2. Nas opções de exportação, inclua `*.json` no filtro dos arquivos adicionais. Para navegador, use Compatibilidade e Web sem threads.
3. Instancie o reprodutor e chame as funções a partir dos eventos do jogo. Passe a posição do dedo nas coordenadas locais da prancheta de 750 × 800. Use pacotes gerados pelo editor e validados pelo desenvolvedor do jogo.

```gdscript
extends Node2D

const Ator = preload("res://personagem.gd")
var ator := Ator.new()

func _ready() -> void:
    add_child(ator)
    if not ator.carregar("res://ator.json"):
        push_error("Falha ao carregar personagem")

func _input(evento: InputEvent) -> void:
    if evento is InputEventScreenDrag:
        ator.seguir(ator.to_local(evento.position))
    if evento is InputEventScreenTouch and evento.pressed:
        ator.reagir()
```

O repouso começa ao carregar e continua durante a reação. O reprodutor ignora um novo disparo até o término do anterior. O jogo escolhe qual evento deve chamar `reagir()`. Para centralizar, escalar ou capturar o mouse, veja [o exemplo completo](modelo/jogo.gd).

## Formato 1

O pacote JSON é independente do editor. Os arquivos de projeto também guardam `referencia` em PNG. As medidas de tempo dos ciclos são segundos e as coordenadas partem do canto superior esquerdo.

| Campo | Uso |
| --- | --- |
| `versao`, `nome` | Número 1 e nome de exibição |
| `imagens` | Identificador de camada para PNG de 750 × 800 em data URL base64 |
| `partes` | Ordem das pinturas do fundo para frente. Cada parte tem um identificador único, `pai` opcional, `papel`, `ativa`, pivô `x,y`, deslocamento `dx,dy`, escala percentual, ângulo em graus, dobra e atraso em ms |
| `area` da parte | Valor nulo para pintura ou vetor com centro X, centro Y, raio X e raio Y para uma região. Regiões deformam a pintura ancestral mais próxima. O olho aceita uma inclinação opcional |
| `movimentos` | Chaves booleanas respirar, piscar, olhar e toque |
| `intensidade`, `elasticidade`, `alcance` | Ajustes globais de 0 a 100 |
| `ciclos` | Repouso e reação, nessa ordem. Cada ciclo tem nome, duração e poses ordenadas pelo instante normalizado `t` entre 0 e 1 |
| `ajustes` da pose | Por identificador, vetor de deslocamentos X e Y, rotação em graus, escala percentual e curvatura. Padrão `[0,0,0,100,0]` |

## Reproduzir os dois projetos de teste

Use Bash, Godot 4.8 e modelos Web da mesma versão. Na pasta do editor, escolha um diretório de saída novo e execute o comando abaixo. A variável GODOT permite indicar o caminho do executável. O segundo argumento opcional é o caminho absoluto de outro pacote.

```sh
./integracao/gerar.sh /tmp/estudio-testes
```

O script cria Jardim e Luar, cada um com seus próprios recursos e projeto Godot. Importa, abre sem interface e gera dois pacotes PCK. Para atualizar os exemplos Web, copie os dois PCK para `exemplos/`. A página usa o mesmo executável Web 4.8 nos dois casos. Os arquivos em `exemplos/motor/` vêm de `web_nothreads_release.zip` nos modelos oficiais. A versão de revisão usa o [pacote de Pasqualin](../exemplos/pasqualin.json).

O editor usa a mesma função de deformação de [malha.gdshader](malha.gdshader). Ao alterar o formato, mantenha [motor.js](../motor.js) e [personagem.gd](personagem.gd) em sincronia e valide os dois projetos.
