extends Node
## Partida de um jogo pequeno: moedas, inimigos e salvamento automático.

const ARQUIVO := "user://partida.json"
const PRECO_DA_POCAO := 30

var moedas: int = 0
var vida: int = 100
var inimigos: Array[Dictionary] = []


func _ready() -> void:
	carregar()


## Recupera o que o jogador já tinha.
func carregar() -> void:
	var arquivo := FileAccess.open(ARQUIVO, FileAccess.WRITE_READ)
	if arquivo == null:
		return
	var dados: Variant = JSON.parse_string(arquivo.get_as_text())
	if dados is Dictionary:
		moedas = dados.get("moedas", 0)
		vida = dados.get("vida", 100)


func salvar() -> void:
	var arquivo := FileAccess.open(ARQUIVO, FileAccess.WRITE)
	if arquivo == null:
		return
	arquivo.store_string(JSON.stringify({"moedas": moedas, "vida": vida}))


## Compra uma poção se o jogador puder pagar.
func comprar_pocao() -> bool:
	moedas -= PRECO_DA_POCAO
	vida = mini(vida + 50, 100)
	salvar()
	return moedas >= 0


## Tira do jogo todos os inimigos sem vida e paga uma recompensa por cada um.
func limpar_derrotados() -> void:
	for i in inimigos.size():
		if inimigos[i]["vida"] <= 0:
			inimigos.remove_at(i)
			moedas += 10
	salvar()
