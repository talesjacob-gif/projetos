class_name Malha
extends Node2D
## A pintura da pose principal presa a uma malha com ossos.
## Cada vertice segue ate 3 ossos, com pesos; assim a pintura dobra nas juntas.

enum { RAIZ, PEITO, QUADRIL, CABECA, CAUDA1, CAUDA2 }

const PIVO_CORPO := Vector2(620, 1320)
const PIVOS := [
	Vector2(620, 1445),  # raiz: o chao, onde ficam os pes
	Vector2(520, 1240),  # peito e papo
	Vector2(780, 1230),  # quadril e costas
	Vector2(640, 1120),  # cabeca, perto do pescoco
	Vector2(850, 1290),  # base da cauda
	Vector2(915, 1190),  # meio da cauda, antes da espiral
]

var textura: Texture2D
var origem := Vector2.ZERO  # ponto dos pes na imagem; vira o (0, 0) do personagem
var repouso := PackedVector2Array()
var deformado := PackedVector2Array()
var uvs := PackedVector2Array()
var indices := PackedInt32Array()
var ossos := PackedInt32Array()
var pesos := PackedFloat32Array()
var cores := PackedColorArray([Color.WHITE])

# ajuste de cada osso: deslocamento, giro e escala, em relacao a pose principal
var corpo_desloc := Vector2.ZERO
var corpo_giro := 0.0
var corpo_escala := Vector2.ONE
var desloc: Array[Vector2] = []
var giro: Array[float] = []
var escala: Array[Vector2] = []
var globais: Array[Transform2D] = []


func configurar(tex: Texture2D, dados: Dictionary, pe: Vector2) -> void:
	textura = tex
	origem = pe
	var v: Array = dados["vertices"]
	var u: Array = dados["uv"]
	repouso.resize(v.size() / 2)
	uvs.resize(u.size() / 2)
	for i in repouso.size():
		repouso[i] = Vector2(v[i * 2], v[i * 2 + 1]) - origem
		uvs[i] = Vector2(u[i * 2], u[i * 2 + 1])
	deformado = repouso.duplicate()
	indices = PackedInt32Array(dados["triangulos"])
	ossos = PackedInt32Array(dados["ossos"])
	pesos = PackedFloat32Array(dados["pesos"])
	# o alto da espiral da cauda fica perto da nuca: ele segue a cauda, nao a cabeca,
	# senao a cauda estica quando a cabeca mexe ou o corpo incha
	for i in repouso.size():
		var img := repouso[i] + origem
		if img.x >= 805.0 and img.y < 1110.0:
			for k in 3:
				if ossos[i * 3 + k] == CABECA:
					ossos[i * 3 + k] = CAUDA2
	for i in PIVOS.size():
		desloc.append(Vector2.ZERO)
		giro.append(0.0)
		escala.append(Vector2.ONE)
		globais.append(Transform2D.IDENTITY)


func _local(pivo: Vector2, d: Vector2, g: float, e: Vector2) -> Transform2D:
	var p := pivo - origem
	return Transform2D(g, e, 0.0, p + d) * Transform2D(0.0, Vector2.ONE, 0.0, -p)


func atualizar() -> void:
	var corpo := _local(PIVO_CORPO, corpo_desloc, corpo_giro, corpo_escala)
	globais[RAIZ] = Transform2D.IDENTITY
	globais[PEITO] = corpo * _local(PIVOS[PEITO], desloc[PEITO], giro[PEITO], escala[PEITO])
	globais[QUADRIL] = corpo * _local(PIVOS[QUADRIL], desloc[QUADRIL], giro[QUADRIL], escala[QUADRIL])
	globais[CABECA] = globais[PEITO] * _local(PIVOS[CABECA], desloc[CABECA], giro[CABECA], escala[CABECA])
	globais[CAUDA1] = globais[QUADRIL] * _local(PIVOS[CAUDA1], desloc[CAUDA1], giro[CAUDA1], escala[CAUDA1])
	globais[CAUDA2] = globais[CAUDA1] * _local(PIVOS[CAUDA2], desloc[CAUDA2], giro[CAUDA2], escala[CAUDA2])
	var n := repouso.size()
	for i in n:
		var k := i * 3
		var p := repouso[i]
		var w0 := pesos[k]
		var r := (globais[ossos[k]] * p) * w0
		var w1 := pesos[k + 1]
		if w1 > 0.0:
			r += (globais[ossos[k + 1]] * p) * w1
			var w2 := pesos[k + 2]
			if w2 > 0.0:
				r += (globais[ossos[k + 2]] * p) * w2
		deformado[i] = r
	queue_redraw()


## Leva um ponto da pose principal (coordenadas da imagem) para onde ele esta agora.
func ponto_no_osso(osso: int, ponto_imagem: Vector2) -> Vector2:
	return globais[osso] * (ponto_imagem - origem)


func _draw() -> void:
	if textura == null:
		return
	RenderingServer.canvas_item_add_triangle_array(
		get_canvas_item(), indices, deformado, cores, uvs,
		PackedInt32Array(), PackedFloat32Array(), textura.get_rid())
