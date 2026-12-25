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

O repouso começa ao carregar e continua durante a reação. O jogo escolhe quando chamar `reagir()` para disparar a primeira reação ou `reagir("Toque na cauda")` para especificar o nome exato. O retorno é falso se a reação não existe ou o toque está desativado. Ao repetir o toque, o reprodutor mistura a nova reação com a pose atual por até 140 ms, mantendo a respiração em andamento. Para centralizar, escalar ou capturar o mouse, veja [o exemplo completo](modelo/jogo.gd).

## Formato 2

O reprodutor também aceita pacotes válidos da versão 1. Projetos antigos continuam tratando poses ausentes como neutras em cada instante. Na versão 2 cada parte interpola somente entre as suas próprias chaves. Ao importar um projeto antigo no editor, são adicionadas chaves explícitas onde for necessário preservar os retornos ao neutro. O editor grava na versão 2. Substitua `personagem.gd` e `malha.gdshader` juntos ao atualizar uma integração.

O pacote JSON é independente do editor. Os arquivos de projeto também guardam `referencia` em PNG. As medidas de tempo dos ciclos são segundos e as coordenadas partem do canto superior esquerdo.

| Campo | Uso |
| --- | --- |
| `versao`, `nome` | Número 2 e nome de exibição |
| `imagens` | Identificador de camada para PNG de 750 × 800 em data URL base64 |
| `partes` | Ordem das pinturas do fundo para frente. Cada parte tem um identificador único, `pai` opcional, `papel`, `ativa`, pivô `x,y`, deslocamento `dx,dy`, escala percentual, ângulo em graus, dobra e atraso em ms |
| `area` da parte | Valor nulo para pintura ou vetor com centro X, centro Y, raio X e raio Y para uma região. Regiões deformam a pintura ancestral mais próxima. O olho aceita uma inclinação opcional |
| `movimentos` | Chaves booleanas respirar, piscar, olhar, balancar e toque |
| `intensidade`, `elasticidade`, `alcance` | Ajustes globais de 0 a 100 |
| `ciclos` | Repouso no índice zero e uma ou mais reações. Cada ciclo tem nome único, duração e poses ordenadas pelo instante normalizado `t` entre 0 e 1 |
| `ajustes` da pose | Por identificador, vetor de deslocamentos X e Y, rotação em graus, escala percentual e curvatura. Padrão `[0,0,0,100,0]` |
| `balanco`, `pele` da parte | Ângulo máximo do balanço da cauda em graus e coordenadas opcionais da amostra de pálpebra em pixels |
| `expressoes` do ciclo | Sequência opcional de vetores com instante normalizado, direção X e Y do olhar, peso dessa direção, elevação das pálpebras, contração das sobrancelhas e abertura da boca |
| `boca` da pintura | Textura opcional do interior, perfil de 20 alturas e vetor com origem X, largura, abertura máxima e fração da abertura acima do lábio |

## Reproduzir os dois projetos de teste

Use Bash, Godot 4.8 e modelos Web da mesma versão. Na pasta do editor, escolha um diretório de saída novo e execute o comando abaixo. A variável GODOT permite indicar o caminho do executável. O segundo argumento opcional é o caminho absoluto de outro pacote.

```sh
./integracao/gerar.sh /tmp/estudio-testes
godot --headless --path /tmp/estudio-testes/Jardim --script "$PWD/validacao/reacoes.gd"
```

O script cria Jardim e Luar, cada um com seus próprios recursos e projeto Godot. Importa, abre sem interface e gera dois pacotes PCK. Para atualizar os exemplos Web, copie os dois PCK para `exemplos/`. A página usa o mesmo executável Web 4.8 nos dois casos. Os arquivos em `exemplos/motor/` vêm de `web_nothreads_release.zip` nos modelos oficiais. A versão de revisão usa o [pacote de Pasqualin](../exemplos/pasqualin.json).

O editor usa a mesma função de deformação de [malha.gdshader](malha.gdshader). Ao alterar o formato, mantenha [motor.js](../motor.js) e [personagem.gd](personagem.gd) em sincronia e valide os dois projetos.
