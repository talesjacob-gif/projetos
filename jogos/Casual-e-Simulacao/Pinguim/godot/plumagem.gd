extends RefCounted
## A troca de plumagem acontece só nos marcos de cuidado. As máscaras
## seguem a própria penugem e preservam seus detalhes, juntas e transparência.
const Ator := preload("res://personagem.gd")
const TONS := [0.0, 0.24, 0.60, 1.0]
var fase := 0

func vestir(ator: Ator, nova: int) -> void:
	if fase == nova:
		return
	fase = nova
	for camada in ator.camadas:
		var id: String = camada.juntas[0].id
		if id not in ["corpo","esq","dir"]:
			continue
		var png: String = ator.dados.imagens[id].get_slice(",",1)
		var pintura := Image.new()
		pintura.load_png_from_buffer(Marshalls.base64_to_raw(png))
		if fase:
			_colorir(pintura,id,TONS[fase])
		pintura.fix_alpha_edges()
		camada.no.texture.update(pintura)

func _colorir(pintura: Image, id: String, peso: float) -> void:
	var area := pintura.get_used_rect()
	for y in range(area.position.y,area.end.y):
		var colo := exp(-pow((y-307.0)/61,2))
		for x in range(area.position.x,area.end.x):
			var cor := pintura.get_pixel(x,y)
			if cor.a == 0:
				continue
			var novo := cor * Color(0.21,0.26,0.34)
			if id == "corpo":
				var distancia := absf(x-384)
				var peito := 1.0 - smoothstep(98,183,distancia+colo*42)
				var claro := cor.lerp(Color("fffdf2"),0.58)
				claro = claro.lerp(Color("ffbb54"),colo*0.88)
				novo = novo.lerp(claro,peito*smoothstep(241,305,y))
			novo.a = cor.a
			pintura.set_pixel(x,y,cor.lerp(novo,peso))
